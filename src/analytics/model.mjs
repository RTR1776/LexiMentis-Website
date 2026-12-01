/**
 * Aggregations for the analytics demo. Pure functions over the synthetic
 * dataset, so the same numbers feed the charts, the tables, the report and
 * the test.
 *
 * facts:     [month, firm, type, class, hours, billed, cut]
 * firmMonth: [month, firm, invoices, lagDays, matters]
 */

export function applyFilter(data, { from = 0, to = data.months.length - 1, type = -1, firm = -1 } = {}) {
  const facts = data.facts.filter((r) => r[0] >= from && r[0] <= to && (type < 0 || r[2] === type) && (firm < 0 || r[1] === firm));
  const fm = data.firmMonth.filter((r) => r[0] >= from && r[0] <= to && (firm < 0 || r[1] === firm));
  return { facts, fm, from, to, type, firm };
}

const sum = (rows, i) => rows.reduce((a, r) => a + r[i], 0);

export function headline(sel) {
  const billed = sum(sel.facts, 5);
  const cut = sum(sel.facts, 6);
  const hours = sum(sel.facts, 4);
  const invoices = sum(sel.fm, 2);
  const lag = invoices ? sel.fm.reduce((a, r) => a + r[3] * r[2], 0) / invoices : 0;
  return { billed, cut, paid: billed - cut, savingsRate: billed ? cut / billed : 0, hours, blended: hours ? billed / hours : 0, invoices, lag };
}

export function byMonth(data, sel) {
  const out = [];
  for (let m = sel.from; m <= sel.to; m++) {
    const rows = sel.facts.filter((r) => r[0] === m);
    const billed = sum(rows, 5);
    const cut = sum(rows, 6);
    out.push({ m, label: data.months[m], billed, cut, paid: billed - cut, rate: billed ? cut / billed : 0 });
  }
  return out;
}

export function byFirm(data, sel) {
  const out = data.firms.map((name, f) => ({ f, name, billed: 0, cut: 0, hours: 0, partnerHours: 0, invoices: 0, lagW: 0, overPanel: 0 }));
  for (const r of sel.facts) {
    const o = out[r[1]];
    o.billed += r[5];
    o.cut += r[6];
    o.hours += r[4];
    if (r[3] === 0) o.partnerHours += r[4];
    o.overPanel += Math.max(0, r[5] - r[4] * data.panelRates[r[3]]);
  }
  for (const r of sel.fm) {
    out[r[1]].invoices += r[2];
    out[r[1]].lagW += r[2] * r[3];
  }
  return out
    .filter((o) => o.billed > 0)
    .map((o) => ({ ...o, partnerShare: o.hours ? o.partnerHours / o.hours : 0, lag: o.invoices ? o.lagW / o.invoices : 0, savingsRate: o.billed ? o.cut / o.billed : 0 }))
    .sort((a, b) => b.billed - a.billed);
}

export function byType(data, sel) {
  return data.types
    .map((name, t) => {
      const rows = sel.facts.filter((r) => r[2] === t);
      return { t, name, billed: sum(rows, 5), hours: sum(rows, 4) };
    })
    .filter((x) => x.billed > 0)
    .sort((a, b) => b.billed - a.billed);
}

/** Average billed hourly rate per class per month. */
export function ratesByMonth(data, sel) {
  return data.classes.map((name, c) => ({
    key: name,
    label: name,
    panel: data.panelRates[c],
    values: Array.from({ length: sel.to - sel.from + 1 }, (_, i) => {
      const rows = sel.facts.filter((r) => r[0] === sel.from + i && r[3] === c);
      const h = sum(rows, 4);
      return h ? sum(rows, 5) / h : null;
    }),
  }));
}

/** Plain-language findings written by code from the selection (no AI). */
export function findings(data, sel) {
  const firms = byFirm(data, sel);
  const h = headline(sel);
  const out = [];
  if (!firms.length) return out;
  const top = firms[0];
  if (sel.firm < 0) out.push(`${top.name} billed the most: ${pctS(top.billed / h.billed)} of spend in this view.`);
  const over = [...firms].sort((a, b) => b.overPanel - a.overPanel)[0];
  if (over.overPanel > 1000) out.push(`${over.name} billed ${money(over.overPanel)} above the approved panel rates.`);
  const avgShare = firms.reduce((a, f) => a + f.partnerHours, 0) / Math.max(1, firms.reduce((a, f) => a + f.hours, 0));
  const heavy = [...firms].sort((a, b) => b.partnerShare - a.partnerShare)[0];
  if (heavy.partnerShare > avgShare + 0.1) out.push(`${heavy.name} staffs partner-heavy: ${pctS(heavy.partnerShare)} of its hours are partner time, against ${pctS(avgShare)} across the panel.`);
  const slow = [...firms].sort((a, b) => b.lag - a.lag)[0];
  if (slow.lag > 60) out.push(`${slow.name} submits invoices ${Math.round(slow.lag)} days after the work on average, which delays reserves and review.`);
  const upd = data.months.indexOf(data.guidelineUpdate);
  if (upd > sel.from && upd <= sel.to) {
    const before = headline({ ...sel, facts: sel.facts.filter((r) => r[0] < upd), fm: [] });
    const after = headline({ ...sel, facts: sel.facts.filter((r) => r[0] >= upd), fm: [] });
    out.push(`Review savings went from ${pctS(before.savingsRate, 1)} to ${pctS(after.savingsRate, 1)} after the ${monthName(data.guidelineUpdate)} guideline update.`);
  }
  return out;
}

export const money = (x) => `$${Math.round(x).toLocaleString('en-US')}`;
export const moneyK = (x) => (Math.abs(x) >= 1e6 ? `$${(x / 1e6).toFixed(2)}M` : Math.abs(x) >= 1e3 ? `$${Math.round(x / 1e3)}K` : `$${Math.round(x)}`);
export const pctS = (x, d = 0) => `${(x * 100).toFixed(d)}%`;
export const monthName = (ym, long = true) =>
  new Date(`${ym}-15T12:00:00Z`).toLocaleDateString('en-US', { month: long ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' });
export const monthShort = (ym) => new Date(`${ym}-15T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
