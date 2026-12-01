#!/usr/bin/env node
/** Regression test for the analytics demo data and aggregations. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyFilter, byFirm, byMonth, byType, findings, headline } from '../src/analytics/model.mjs';

const data = JSON.parse(fs.readFileSync(new URL('../src/analytics/data.json', import.meta.url)));
const all = applyFilter(data);
const h = headline(all);
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1, `${msg}: ${a} vs ${b}`);
close(byMonth(data, all).reduce((a, m) => a + m.billed, 0), h.billed, 'months add up');
close(byFirm(data, all).reduce((a, f) => a + f.billed, 0), h.billed, 'firms add up');
close(byType(data, all).reduce((a, t) => a + t.billed, 0), h.billed, 'types add up');
assert.ok(h.cut < h.billed && h.cut > 0);

const notes = findings(data, all).join('\n');
for (const story of ['Harlan, Pruitt & Moss billed', 'Bramwell & Ode staffs partner-heavy', 'Fenwick Lacey submits invoices', 'Review savings went from'])
  assert.ok(notes.includes(story), `planted story missing: ${story}\n${notes}`);

const one = applyFilter(data, { firm: 0, type: 1, from: 6, to: 17 });
assert.ok(one.facts.every((r) => r[1] === 0 && r[2] === 1 && r[0] >= 6));
console.log(`ok  analytics: ${data.facts.length} rows, $${Math.round(h.billed).toLocaleString()} billed, ${notes.split('\n').length} findings`);
