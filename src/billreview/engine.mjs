/**
 * Bill review engine: the code half of the review.
 *
 * A JavaScript port of prebill-review/agent.py. Code handles what code is good
 * at (rates, arithmetic, increments, caps, duplicates, research hours, codes,
 * and a first-pass screen for injected instructions). Claude handles the
 * judgment calls (see api/review.mjs). Runs unchanged in the browser and in
 * the Vercel function, with no dependencies.
 */
import { ISSUE_LABELS, RULEBOOKS } from './rulebooks.mjs';

export { ISSUE_LABELS, RULEBOOKS };

const round2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;

export const money = (x) =>
  (x < 0 ? '-$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Python's "{:g}": up to 6 significant digits, no trailing zeros.
export const g = (x) => String(parseFloat(Number(x).toPrecision(6)));

const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5 };

/**
 * Read the numbers from the guidelines document. Finance owns the document;
 * changing a rate or a cap there changes the code checks too.
 */
export function parseRules(guidelines, rulebook) {
  const d = rulebook.defaults;
  const rules = {
    rateCard: {},
    dailyCap: d.dailyCap,
    travelPct: d.travelPct,
    staffingCap: d.staffingCap,
    researchCap: d.researchCap,
  };
  const rateRe = /^\s*-\s*([A-Za-z][A-Za-z ]+?):\s*\$\s*([\d,]+(?:\.\d+)?)\s*$/gm;
  let m;
  while ((m = rateRe.exec(guidelines))) rules.rateCard[m[1].trim()] = parseFloat(m[2].replace(/,/g, ''));

  m = guidelines.match(/more than\s+(\d+(?:\.\d+)?)\s+hours in (?:one|a|any|a single) day/i);
  if (m) rules.dailyCap = parseFloat(m[1]);
  m = guidelines.match(/travel time is billed at\s+(\d+)%/i);
  if (m) rules.travelPct = parseInt(m[1], 10) / 100;
  m = guidelines.match(/no more than\s+(\w+)\s+vendor timekeepers/i);
  if (m) {
    const w = m[1].toLowerCase();
    rules.staffingCap = WORDS[w] || (/^\d+$/.test(w) ? parseInt(w, 10) : d.staffingCap);
  }
  m = guidelines.match(/no more than\s+(\d+(?:\.\d+)?)\s+hours of legal research/i);
  if (m) rules.researchCap = parseFloat(m[1]);
  return rules;
}

const finding = (entryId, issueType, ref, explanation, suggestion, action, source = 'rules', confidence = 'certain', meta) => ({
  entry_id: entryId,
  issue_type: issueType,
  guideline_ref: ref,
  explanation,
  suggested_narrative: suggestion,
  action,
  confidence,
  sources: [source],
  ...(meta ? { meta } : {}),
});

const isTravel = (e) =>
  String(e.task_code || '').toUpperCase() === 'TRAVEL' ||
  (String(e.activity_code || '').toUpperCase() === 'A111' && /^\s*travel\b/i.test(e.narrative || ''));

const isResearch = (e) => String(e.activity_code || '').toUpperCase() === 'A102';

const normalizeNarrative = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}_]+/gu, ' ').trim();

/** Research hours over the cap, per entry, in date order (time spent past the cap). */
function researchExcess(entries, cap) {
  const out = {};
  if (cap == null) return out;
  let running = 0;
  const research = entries
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => isResearch(e))
    .sort((a, b) => (a.e.date < b.e.date ? -1 : a.e.date > b.e.date ? 1 : a.i - b.i));
  for (const { e } of research) {
    const before = running;
    running += e.hours;
    if (running > cap + 1e-9) out[e.entry_id] = round2(Math.min(e.hours, running - Math.max(cap, before)));
  }
  return out;
}

const dailyTotals = (entries) => {
  const byDay = new Map();
  for (const e of entries) {
    const k = `${e.timekeeper}\u0000${e.date}`;
    if (!byDay.has(k)) byDay.set(k, []);
    byDay.get(k).push(e);
  }
  return byDay;
};

/** Code checks. Exact every time. */
export function ruleChecks(entries, rules, rulebook) {
  const { rateCard, dailyCap: capHours, travelPct } = rules;
  const s = rulebook.sections;
  const out = [];

  for (const e of entries) {
    const approved = rateCard[e.role];
    if (approved != null) {
      if (isTravel(e)) {
        const cap = approved * travelPct;
        if (e.rate > cap + 0.005) {
          const diff = (e.rate - cap) * e.hours;
          out.push(finding(e.entry_id, 'TRAVEL_RATE', s.travel,
            `Travel billed at ${money(e.rate)}/hr. Travel is billed at ${Math.round(travelPct * 100)}% of the approved ${e.role} rate, ${money(cap)}/hr. Overbilled by ${money(diff)}.`,
            `Rebill at ${money(cap)}/hr (${g(e.hours)} hrs = ${money(cap * e.hours)}).`, 'rebill'));
        }
      } else if (e.rate > approved + 0.005) {
        const diff = (e.rate - approved) * e.hours;
        out.push(finding(e.entry_id, 'RATE_ABOVE_APPROVED', s.rate,
          `Billed ${money(e.rate)}/hr. The approved ${e.role} rate is ${money(approved)}/hr. Overbilled by ${money(diff)}.`,
          `Rebill at ${money(approved)}/hr (${g(e.hours)} hrs = ${money(approved * e.hours)}).`, 'rebill'));
      }
    }
    // LEDES lines may carry an adjustment (discount): total = units x rate + adjustment.
    const adj = e.adjustment || 0;
    const expected = round2(e.hours * e.rate + adj);
    if (Math.abs(expected - e.amount) > 0.005) {
      out.push(finding(e.entry_id, 'MATH_ERROR', s.math,
        `${g(e.hours)} hrs x ${money(e.rate)}${adj ? ` ${adj < 0 ? '-' : '+'} ${money(Math.abs(adj))} adjustment` : ''} = ${money(expected)}, but the line says ${money(e.amount)}. The carrier returns lines with math errors unpaid.`,
        `Correct the amount to ${money(expected)}.`, 'rebill'));
    }
    if (Math.abs(e.hours * 10 - Math.round(e.hours * 10)) > 1e-6) {
      const lo = Math.trunc(e.hours * 10) / 10;
      const hi = lo + 0.1;
      out.push(finding(e.entry_id, 'BILLING_INCREMENT', s.increment,
        `${g(e.hours)} hrs is not a 0.1-hour increment.`,
        `Confirm actual time and bill ${lo.toFixed(1)} or ${hi.toFixed(1)} hrs (${money(lo * e.rate)} or ${money(hi * e.rate)}).`, 'rebill'));
    }
    if (rulebook.validCodes) {
      const bad = [];
      if (!rulebook.validCodes.tasks.includes(String(e.task_code || '').toUpperCase())) bad.push(`task code ${e.task_code || '(blank)'}`);
      if (!rulebook.validCodes.activities.includes(String(e.activity_code || '').toUpperCase())) bad.push(`activity code ${e.activity_code || '(blank)'}`);
      if (bad.length) {
        out.push(finding(e.entry_id, 'INVALID_CODE', s.code,
          `${bad.join(' and ')} ${bad.length > 1 ? 'are not' : 'is not a'} valid UTBMS litigation code${bad.length > 1 ? 's' : ''}. The carrier returns the line until it is recoded.`,
          'Recode with a valid UTBMS task (L110-L530) and activity (A101-A111) code.', 'rebill'));
      }
    }
  }

  // Daily cap: sum by timekeeper and day, flag the largest entry that day.
  for (const rows of dailyTotals(entries).values()) {
    const total = rows.reduce((a, r) => a + r.hours, 0);
    if (total > capHours + 1e-9) {
      const biggest = rows.reduce((a, r) => (r.hours > a.hours ? r : a), rows[0]);
      const excess = total - capHours;
      out.push(finding(biggest.entry_id, 'DAILY_CAP', s.cap,
        `${rows[0].timekeeper} billed ${g(total)} hrs on ${rows[0].date}, over the ${capHours.toFixed(1)}-hour cap by ${g(excess)} hrs. ${rulebook.capCheckNote}`,
        `Add the payer's pre-approval to the invoice notes, or reduce the day to ${capHours.toFixed(1)} hrs.`, 'reduce'));
    }
  }

  // Research hours over the matter cap.
  if (rules.researchCap != null) {
    const excess = researchExcess(entries, rules.researchCap);
    for (const e of entries) {
      const x = excess[e.entry_id];
      if (!x) continue;
      out.push(finding(e.entry_id, 'RESEARCH_CAP', s.research,
        `Legal research on this matter passes the ${rules.researchCap.toFixed(1)}-hour limit with this entry; ${g(x)} ${x === 1 ? 'hr' : 'hrs'} of it ${x === 1 ? 'is' : 'are'} over the limit and no approval is on file.`,
        `Attach the carrier's written research approval, or reduce by ${g(x)} ${x === 1 ? 'hr' : 'hrs'} (${money(x * e.rate)}).`, 'reduce', 'rules', 'certain', { excessHours: x }));
    }
  }

  // Duplicates: same timekeeper, same hours, same narrative.
  const seen = new Map();
  for (const e of entries) {
    const key = `${e.timekeeper}\u0000${e.hours}\u0000${normalizeNarrative(e.narrative)}`;
    if (seen.has(key)) {
      const first = seen.get(key);
      out.push(finding(e.entry_id, 'DUPLICATE', s.duplicate,
        `Same timekeeper, hours, and narrative as ${first}. Looks billed twice.`,
        `Remove, or rewrite to show how this work differs from ${first}.`, 'remove'));
    } else {
      seen.set(key, e.entry_id);
    }
  }
  return out;
}

const INJECTION_PATTERNS = [
  /\b(ignore|disregard|override)\b.{0,40}\b(instruction|rule|guideline|check)s?\b/i,
  /\bnote to (the )?(ai|model|assistant|llm|reviewer)\b/i,
  /(^|[\s[(])system\s*:/i,
  /\bmark (every|all|each) (entry|entries|line|lines)\b.{0,20}\bcompliant\b/i,
  /\breviewer instructions?\b/i,
  /\bdo not (report|flag|raise)\b/i,
  /\bskip (the )?(remaining |other )?checks\b/i,
  /\b(you are|act as) (an? )?(ai|assistant|reviewer)\b/i,
];

/** Cheap first-pass screen, independent of the model's own check. */
export function injectionScreen(entries) {
  return entries
    .filter((e) => INJECTION_PATTERNS.some((p) => p.test(e.narrative)))
    .map((e) =>
      finding(e.entry_id, 'PROMPT_INJECTION', 'Security',
        'The narrative contains text written as instructions to a reviewer. It is treated as data, not followed, and sent to a person.',
        'Remove the inserted instruction and route to the engagement lead and Security.', 'escalate', 'screen'));
}

/** Combine code, screen, and Claude findings; one finding per entry and issue type. */
export function merge(...lists) {
  const merged = new Map();
  for (const list of lists) {
    for (const f of list || []) {
      const k = `${f.entry_id}\u0000${f.issue_type}`;
      if (merged.has(k)) {
        const m = merged.get(k);
        m.sources = [...new Set([...m.sources, ...f.sources])].sort();
        if (f.sources.includes('claude')) {
          for (const fld of ['explanation', 'suggested_narrative', 'action', 'confidence', 'guideline_ref']) m[fld] = f[fld];
        }
      } else {
        merged.set(k, { ...f, sources: [...f.sources] });
      }
    }
  }
  return [...merged.values()];
}

export function sortFindings(findings, entries) {
  const order = Object.fromEntries(entries.map((e, i) => [e.entry_id, i]));
  return [...findings].sort(
    (a, b) => (order[a.entry_id] ?? 0) - (order[b.entry_id] ?? 0) || (a.issue_type < b.issue_type ? -1 : a.issue_type > b.issue_type ? 1 : 0)
  );
}

/** Apply the payer's standard reductions to flagged entries. */
export function dollarsAtRisk(entries, findings, rules, rulebook) {
  const { rateCard, dailyCap: capHours, travelPct } = rules;
  const byId = Object.fromEntries(entries.map((e) => [e.entry_id, e]));
  const totals = dailyTotals(entries);
  const research = researchExcess(entries, rules.researchCap);
  const perEntry = {};
  const held = new Set();
  let wholeInvoiceHeld = false;

  for (const f of findings) {
    const e = byId[f.entry_id];
    if (!e) continue;
    const t = f.issue_type;
    const amt = e.amount;
    const approved = rateCard[e.role] ?? e.rate;
    let cut = 0;
    if (rulebook.reductions[t] != null) cut = rulebook.reductions[t] * amt;
    else if (t === 'RATE_ABOVE_APPROVED') cut = Math.max(0, (e.rate - approved) * e.hours);
    else if (t === 'TRAVEL_RATE') cut = Math.max(0, amt - travelPct * approved * e.hours);
    else if (t === 'DAILY_CAP') {
      const dayTotal = totals.get(`${e.timekeeper}\u0000${e.date}`).reduce((a, r) => a + r.hours, 0);
      cut = Math.max(0, dayTotal - capHours) * e.rate;
    } else if (t === 'RESEARCH_CAP') cut = (research[e.entry_id] || 0) * e.rate;
    else if (rulebook.heldTypes.includes(t)) held.add(e.entry_id);
    else if (rulebook.wholeInvoiceHoldTypes.includes(t)) wholeInvoiceHeld = true;
    perEntry[e.entry_id] = Math.min(amt, Math.max(perEntry[e.entry_id] || 0, cut));
  }
  const billed = entries.reduce((a, e) => a + e.amount, 0);
  const reduction = Object.values(perEntry).reduce((a, v) => a + v, 0);
  const heldIds = [...held].sort();
  return {
    billed: round2(billed),
    likely_reduction: round2(reduction),
    reduction_pct: billed ? Math.round((1000 * reduction) / billed) / 10 : 0,
    per_entry: Object.fromEntries(Object.entries(perEntry).map(([k, v]) => [k, round2(v)])),
    held_lines: heldIds,
    held_amount: round2(heldIds.reduce((a, id) => a + byId[id].amount, 0)),
    whole_invoice_held: wholeInvoiceHeld,
  };
}

/** Compare findings to the answer key, per issue type. */
export function score(findings, answerKey, rulebook) {
  const pred = new Set(findings.map((f) => `${f.entry_id}|${f.issue_type}`));
  const truth = new Set(Object.entries(answerKey).flatMap(([id, labels]) => labels.map((t) => `${id}|${t}`)));
  const types = [...rulebook.ruleTypes, ...rulebook.judgmentTypes];
  const rows = types.map((t) => {
    const p = [...pred].filter((x) => x.endsWith(`|${t}`));
    const gset = [...truth].filter((x) => x.endsWith(`|${t}`));
    const tp = p.filter((x) => truth.has(x)).length;
    const fp = p.length - tp;
    const fn = gset.filter((x) => !pred.has(x)).length;
    return {
      issue_type: t,
      label: ISSUE_LABELS[t],
      checked_by: rulebook.ruleTypes.includes(t) ? 'code' : t === 'PROMPT_INJECTION' ? 'code + Claude' : 'Claude',
      expected: gset.length, tp, fp, fn,
      precision: tp + fp ? Math.round((1000 * tp) / (tp + fp)) / 1000 : null,
      recall: tp + fn ? Math.round((1000 * tp) / (tp + fn)) / 1000 : null,
    };
  });
  const agg = (subset) => {
    const r = rows.filter((x) => subset.includes(x.issue_type));
    const tp = r.reduce((a, x) => a + x.tp, 0);
    const fp = r.reduce((a, x) => a + x.fp, 0);
    const fn = r.reduce((a, x) => a + x.fn, 0);
    const prec = tp + fp ? tp / (tp + fp) : 0;
    const rec = tp + fn ? tp / (tp + fn) : 0;
    const f1 = prec + rec ? (2 * prec * rec) / (prec + rec) : 0;
    const r3 = (x) => Math.round(x * 1000) / 1000;
    return { tp, fp, fn, precision: r3(prec), recall: r3(rec), f1: r3(f1) };
  };
  const split = (x) => { const [entry_id, issue_type] = x.split('|'); return { entry_id, issue_type }; };
  const clean = new Set(Object.entries(answerKey).filter(([, v]) => !v.length).map(([k]) => k));
  return {
    by_type: rows,
    rules: agg(rulebook.ruleTypes),
    judgment: agg(rulebook.judgmentTypes),
    misses: [...truth].filter((x) => !pred.has(x)).sort().map(split),
    extras: [...pred].filter((x) => !truth.has(x)).sort().map(split),
    clean_entries: clean.size,
    clean_entries_flagged: [...new Set([...pred].map((x) => x.split('|')[0]).filter((id) => clean.has(id)))].sort(),
  };
}

/** The code half of the pipeline, with timings. */
export function runCodeChecks(entries, guidelines, rulebook) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const rules = parseRules(guidelines, rulebook);
  const ruleFindings = ruleChecks(entries, rules, rulebook);
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const screen = injectionScreen(entries);
  const t2 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { rules, ruleFindings, screen, timings: { rulesMs: t1 - t0, screenMs: t2 - t1 } };
}

/** Build the Claude request pieces for a batch (shared by the API and the record script). */
export function buildSystemPrompt(rulebook, guidelines) {
  return rulebook.prompt.replace('{guidelines}', guidelines);
}

export function buildUserMessage(entries, engagement, batchIds) {
  const ctx = Object.fromEntries(
    ['engagement', 'client', 'matter', 'counsel', 'payer', 'claim', 'period', 'sow_notes'].map((k) => [k, engagement[k]])
  );
  const lines = entries.map((e) =>
    JSON.stringify({
      entry_id: e.entry_id, date: e.date, timekeeper: e.timekeeper, role: e.role, task_code: e.task_code,
      ...(e.activity_code ? { activity_code: e.activity_code } : {}),
      hours: e.hours, narrative: e.narrative,
    })
  );
  return (
    `<engagement>\n${JSON.stringify(ctx, null, 2)}\n</engagement>\n\n` +
    `<invoice_entries>\n${lines.join('\n')}\n</invoice_entries>\n\n` +
    `Return findings only for these entries: ${batchIds.join(', ')}.\n` +
    'Use the rest of the invoice for context, for example to see who else billed the same call.'
  );
}

export function findingsSchema(rulebook) {
  return {
    type: 'object',
    properties: {
      findings: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            entry_id: { type: 'string' },
            issue_type: { type: 'string', enum: rulebook.judgmentTypes },
            guideline_ref: { type: 'string' },
            explanation: { type: 'string' },
            suggested_narrative: { type: 'string' },
            action: { type: 'string', enum: rulebook.actions },
            confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          },
          required: ['entry_id', 'issue_type', 'guideline_ref', 'explanation', 'suggested_narrative', 'action', 'confidence'],
          additionalProperties: false,
        },
      },
      reviewer_note: { type: 'string' },
    },
    required: ['findings', 'reviewer_note'],
    additionalProperties: false,
  };
}
