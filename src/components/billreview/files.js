/**
 * Reading and writing invoice files in the browser. Nothing here sends data
 * anywhere: uploaded files are parsed in memory and discarded on reload.
 */

/** RFC 4180-style CSV parser (quotes, escaped quotes, newlines in quotes). */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let i = 0;
  let quoted = false;
  const src = text.replace(/^﻿/, '');
  while (i < src.length) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i += 2; continue; }
      if (c === '"') { quoted = false; i++; continue; }
      field += c; i++; continue;
    }
    if (c === '"') { quoted = true; i++; continue; }
    if (c === ',') { row.push(field); field = ''; i++; continue; }
    if (c === '\r') { i++; continue; }
    if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
    field += c; i++;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

const num = (v) => {
  const n = parseFloat(String(v ?? '').replace(/[$,\s]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

const HEADER_ALIASES = {
  entry_id: ['entry_id', 'id', 'line', 'line_item_number', 'line item', 'entry'],
  date: ['date', 'line_item_date', 'work date', 'service date'],
  timekeeper: ['timekeeper', 'timekeeper_name', 'name', 'attorney', 'biller'],
  role: ['role', 'class', 'classification', 'timekeeper_classification', 'title', 'level'],
  task_code: ['task_code', 'task', 'line_item_task_code', 'utbms task', 'phase'],
  activity_code: ['activity_code', 'activity', 'line_item_activity_code', 'utbms activity'],
  hours: ['hours', 'units', 'qty', 'quantity', 'line_item_number_of_units'],
  rate: ['rate', 'unit cost', 'line_item_unit_cost', 'hourly rate'],
  amount: ['amount', 'total', 'line_item_total', 'fees', 'line total'],
  adjustment: ['adjustment', 'line_item_adjustment_amount', 'discount'],
  narrative: ['narrative', 'description', 'line_item_description', 'task description', 'entry description'],
};

const canon = (h) => h.trim().toLowerCase().replace(/[_\s]+/g, ' ');

function mapHeaders(header) {
  const map = {};
  header.forEach((h, idx) => {
    const c = canon(h);
    for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
      if (map[field] == null && aliases.map(canon).includes(c)) map[field] = idx;
    }
  });
  return map;
}

const LEDES_CLASSES = {
  PT: 'Partner', PARTNR: 'Partner', PARTNER: 'Partner',
  AS: 'Associate', ASSOC: 'Associate', ASSOCIATE: 'Associate',
  OC: 'Of Counsel', OFCOUNSL: 'Of Counsel',
  LA: 'Paralegal', PARLEGAL: 'Paralegal', PARALEGAL: 'Paralegal', PARALGL: 'Paralegal',
  OT: 'Other',
};

const ledesDate = (d) => (/^\d{8}$/.test(d) ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : d);

/** Parse LEDES 1998B ("LEDES1998B[]" header, pipe-delimited, "[]" line ends). */
export function parseLedes(text) {
  const records = text
    .replace(/^﻿/, '')
    .split(/\[\]\s*/)
    .map((r) => r.replace(/^\s+/, ''))
    .filter(Boolean);
  if (!/^LEDES1998B/i.test(records[0] || '')) throw new Error('This file does not start with the LEDES1998B header.');
  const header = records[1].split('|').map((h) => h.trim().toUpperCase());
  const col = (row, name) => row[header.indexOf(name)] ?? '';
  const entries = [];
  const skipped = { expenses: 0, other: 0 };
  let meta = {};
  records.slice(2).forEach((rec, i) => {
    const row = rec.split('|');
    const type = col(row, 'EXP/FEE/INV_ADJ_TYPE').trim().toUpperCase();
    if (!meta.invoice) {
      meta = {
        invoice: col(row, 'INVOICE_NUMBER'),
        matter: col(row, 'CLIENT_MATTER_ID') || col(row, 'LAW_FIRM_MATTER_ID'),
        period: `${ledesDate(col(row, 'BILLING_START_DATE'))} to ${ledesDate(col(row, 'BILLING_END_DATE'))}`,
      };
    }
    if (type === 'E') { skipped.expenses++; return; }
    if (type !== 'F') { skipped.other++; return; }
    const cls = col(row, 'TIMEKEEPER_CLASSIFICATION').trim().toUpperCase();
    entries.push({
      entry_id: `L-${String(col(row, 'LINE_ITEM_NUMBER') || i + 1).padStart(3, '0')}`,
      date: ledesDate(col(row, 'LINE_ITEM_DATE').trim()),
      timekeeper: col(row, 'TIMEKEEPER_NAME').trim() || col(row, 'TIMEKEEPER_ID').trim() || 'Unknown',
      role: LEDES_CLASSES[cls] || cls || 'Unclassified',
      task_code: col(row, 'LINE_ITEM_TASK_CODE').trim(),
      activity_code: col(row, 'LINE_ITEM_ACTIVITY_CODE').trim(),
      hours: num(col(row, 'LINE_ITEM_NUMBER_OF_UNITS')),
      rate: num(col(row, 'LINE_ITEM_UNIT_COST')),
      amount: num(col(row, 'LINE_ITEM_TOTAL')),
      adjustment: num(col(row, 'LINE_ITEM_ADJUSTMENT_AMOUNT')) || 0,
      narrative: col(row, 'LINE_ITEM_DESCRIPTION').trim(),
    });
  });
  return { entries, skipped, meta, format: 'LEDES 1998B' };
}

/** Parse a CSV time export with flexible column names. */
export function parseInvoiceCsv(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error('The file has no time entries.');
  const map = mapHeaders(rows[0]);
  const missing = ['hours', 'rate', 'narrative'].filter((f) => map[f] == null);
  if (missing.length) throw new Error(`Couldn't find these columns: ${missing.join(', ')}. Download the template to see the expected layout.`);
  const get = (r, f) => (map[f] != null ? (r[map[f]] ?? '').trim() : '');
  const entries = rows.slice(1).map((r, i) => {
    const hours = num(get(r, 'hours'));
    const rate = num(get(r, 'rate'));
    const amountRaw = num(get(r, 'amount'));
    return {
      entry_id: get(r, 'entry_id') || `L-${String(i + 1).padStart(3, '0')}`,
      date: get(r, 'date'),
      timekeeper: get(r, 'timekeeper') || 'Unknown',
      role: get(r, 'role') || 'Unclassified',
      task_code: get(r, 'task_code'),
      activity_code: get(r, 'activity_code'),
      hours,
      rate,
      amount: Number.isFinite(amountRaw) ? amountRaw : Math.round(hours * rate * 100) / 100,
      adjustment: num(get(r, 'adjustment')) || 0,
      narrative: get(r, 'narrative'),
    };
  });
  return { entries, skipped: { expenses: 0, other: 0 }, meta: {}, format: 'CSV' };
}

export function parseInvoiceFile(name, text) {
  const isLedes = /^﻿?\s*LEDES1998B/i.test(text);
  const result = isLedes ? parseLedes(text) : parseInvoiceCsv(text);
  const bad = result.entries.filter((e) => !Number.isFinite(e.hours) || !Number.isFinite(e.rate) || !Number.isFinite(e.amount));
  if (bad.length) throw new Error(`${bad.length} line${bad.length > 1 ? 's have' : ' has'} missing or unreadable hours, rate, or amount (first: ${bad[0].entry_id}).`);
  if (!result.entries.length) throw new Error('No fee lines were found in the file.');
  if (result.entries.length > 2000) throw new Error('This demo checks up to 2,000 lines at a time.');
  return { ...result, name };
}

const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (header, rows) => [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';

export function download(filename, text, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A LEDES 1998B rendering of a sample invoice, for the "try your own" template. */
export function toLedes(sample) {
  const fields = ['INVOICE_DATE', 'INVOICE_NUMBER', 'CLIENT_ID', 'LAW_FIRM_MATTER_ID', 'INVOICE_TOTAL', 'BILLING_START_DATE', 'BILLING_END_DATE',
    'INVOICE_DESCRIPTION', 'LINE_ITEM_NUMBER', 'EXP/FEE/INV_ADJ_TYPE', 'LINE_ITEM_NUMBER_OF_UNITS', 'LINE_ITEM_ADJUSTMENT_AMOUNT', 'LINE_ITEM_TOTAL',
    'LINE_ITEM_DATE', 'LINE_ITEM_TASK_CODE', 'LINE_ITEM_EXPENSE_CODE', 'LINE_ITEM_ACTIVITY_CODE', 'TIMEKEEPER_ID', 'LINE_ITEM_DESCRIPTION', 'LAW_FIRM_ID',
    'LINE_ITEM_UNIT_COST', 'TIMEKEEPER_NAME', 'TIMEKEEPER_CLASSIFICATION', 'CLIENT_MATTER_ID'];
  const cls = { Partner: 'PT', Associate: 'AS', Paralegal: 'LA' };
  const d = (s) => s.replace(/-/g, '');
  const total = sample.entries.reduce((a, e) => a + e.amount, 0).toFixed(2);
  const dates = sample.entries.map((e) => e.date).sort();
  const lines = sample.entries.map((e, i) =>
    [d(dates[dates.length - 1]), sample.engagement.engagement, 'RMIC', sample.engagement.engagement, total, d(dates[0]), d(dates[dates.length - 1]),
      'For services rendered', i + 1, 'F', e.hours.toFixed(2), '0', e.amount.toFixed(2), d(e.date), e.task_code, '', e.activity_code || '',
      e.timekeeper.replace(/\W+/g, '').toUpperCase(), e.narrative.replace(/\|/g, '/'), '00-0000000', e.rate.toFixed(2), e.timekeeper,
      cls[e.role] || 'OT', sample.engagement.claim].join('|') + '[]'
  );
  return ['LEDES1998B[]', fields.join('|') + '[]', ...lines].join('\r\n') + '\r\n';
}
