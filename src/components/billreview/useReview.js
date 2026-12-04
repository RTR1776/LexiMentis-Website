import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ISSUE_LABELS, RULEBOOKS, dollarsAtRisk, merge, runCodeChecks, score, sortFindings,
} from '../../billreview/engine.mjs';
import { GUIDELINES, SAMPLES } from '../../billreview/samples.mjs';
import { RECORDED } from '../../billreview/recorded.mjs';

export const findingKey = (f) => `${f.entry_id}|${f.issue_type}`;

/** Judgment items from the answer key, shown only when the AI step is offline and the visitor asks. */
function answerKeyFindings(sample, rulebook) {
  const out = [];
  for (const [id, labels] of Object.entries(sample.answerKey)) {
    for (const t of labels) {
      if (!rulebook.judgmentTypes.includes(t)) continue;
      out.push({
        entry_id: id,
        issue_type: t,
        guideline_ref: rulebook.judgmentRefs[t] || '',
        explanation: `A human reviewer flagged this entry as ${ISSUE_LABELS[t].toLowerCase()}. This is the answer key, not an AI result.`,
        suggested_narrative: '',
        action: 'review',
        confidence: 'key',
        sources: ['key'],
      });
    }
  }
  return out;
}

/**
 * All the review state for one sample invoice.
 * ai.status: loading | ready | offline
 * ai.origin: recorded | live
 */
export function useReview(sampleKey) {
  const sample = SAMPLES.find((s) => s.key === sampleKey) || SAMPLES[0];
  const rulebook = RULEBOOKS[sample.rulebook];
  const originalGuidelines = GUIDELINES[sample.rulebook];

  const [guidelines, setGuidelines] = useState(originalGuidelines);
  const [ai, setAi] = useState({ status: 'loading' });
  const [showKey, setShowKey] = useState(false);
  const [decisions, setDecisions] = useState({});
  const [edits, setEdits] = useState({});
  const request = useRef(0);

  const fetchLive = useCallback(async () => {
    const id = ++request.current;
    setAi((prev) => ({ ...prev, status: 'loading', reason: null }));
    try {
      const res = await fetch(`/api/review?sample=${encodeURIComponent(sample.key)}`, { headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (id !== request.current) return;
      if (res.ok && data.mode === 'live' && data.claude) setAi({ status: 'ready', origin: 'live', data });
      else setAi({ status: 'offline', reason: data.reason || data.error || 'The AI review step is not available right now.' });
    } catch (_) {
      if (id === request.current) setAi({ status: 'offline', reason: 'The AI review step could not be reached.' });
    }
  }, [sample.key]);

  // Reset when the sample changes.
  useEffect(() => {
    setGuidelines(originalGuidelines);
    setDecisions({});
    setEdits({});
    setShowKey(false);
    const recorded = RECORDED[sample.key];
    if (recorded) {
      request.current++;
      setAi({ status: 'ready', origin: 'recorded', data: recorded });
    } else {
      fetchLive();
    }
  }, [sample.key, originalGuidelines, fetchLive]);

  const code = useMemo(() => runCodeChecks(sample.entries, guidelines, rulebook), [sample.entries, guidelines, rulebook]);

  const aiFindings = useMemo(() => (ai.status === 'ready' ? ai.data.claude.findings : []), [ai]);
  const keyFindings = useMemo(
    () => (ai.status === 'offline' && showKey ? answerKeyFindings(sample, rulebook) : []),
    [ai.status, showKey, sample, rulebook]
  );

  const findings = useMemo(
    () => sortFindings(merge(code.ruleFindings, code.screen, aiFindings, keyFindings), sample.entries),
    [code, aiFindings, keyFindings, sample.entries]
  );

  const money = useMemo(() => dollarsAtRisk(sample.entries, findings, code.rules, rulebook), [sample.entries, findings, code.rules, rulebook]);

  const approvedMoney = useMemo(
    () => dollarsAtRisk(sample.entries, findings.filter((f) => decisions[findingKey(f)] === 'accept'), code.rules, rulebook),
    [sample.entries, findings, decisions, code.rules, rulebook]
  );

  // Dollar effect of each finding on its own.
  const impact = useMemo(() => {
    const out = {};
    for (const f of findings) {
      const m = dollarsAtRisk(sample.entries, [f], code.rules, rulebook);
      out[findingKey(f)] = { cut: m.per_entry[f.entry_id] || 0, held: m.held_lines.includes(f.entry_id), wholeInvoice: m.whole_invoice_held };
    }
    return out;
  }, [findings, sample.entries, code.rules, rulebook]);

  const scorecard = useMemo(
    () => score(findings.filter((f) => !f.sources.includes('key') || f.sources.length > 1), sample.answerKey, rulebook),
    [findings, sample.answerKey, rulebook]
  );

  const decide = useCallback((f, value) => {
    const k = findingKey(f);
    setDecisions((d) => ({ ...d, [k]: d[k] === value ? undefined : value }));
  }, []);

  const acceptConfident = useCallback(() => {
    setDecisions((d) => {
      const next = { ...d };
      for (const f of findings) {
        if (['certain', 'high'].includes(f.confidence) && !next[findingKey(f)]) next[findingKey(f)] = 'accept';
      }
      return next;
    });
  }, [findings]);

  const clearDecisions = useCallback(() => setDecisions({}), []);
  const editSuggestion = useCallback((f, text) => setEdits((e) => ({ ...e, [findingKey(f)]: text })), []);

  return {
    sample, rulebook, guidelines, setGuidelines, resetGuidelines: () => setGuidelines(originalGuidelines),
    guidelinesEdited: guidelines !== originalGuidelines,
    code, ai, fetchLive, showKey, setShowKey,
    findings, money, approvedMoney, impact, scorecard,
    decisions, decide, acceptConfident, clearDecisions, edits, editSuggestion,
  };
}
