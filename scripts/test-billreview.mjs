#!/usr/bin/env node
/**
 * Regression test for the bill review engine. The expected values were
 * verified against prebill-review/agent.py (Kestrel, Bellwether) and the
 * Delgado answer key on Dec 1, 2026.
 *
 *   npm run test:billreview
 */
import assert from 'node:assert/strict';
import * as E from '../src/billreview/engine.mjs';
import { SAMPLES, GUIDELINES } from '../src/billreview/samples.mjs';

const expected = {
  kestrel: { codeFindings: 7, likely: 2130, held: ['A-022'], answerKeyLikely: 7867.5 },
  bellwether: { codeFindings: 6, likely: 1012.5, held: ['B-013'], answerKeyLikely: 3845 },
  delgado: { codeFindings: 10, likely: 1111, held: ['H-026', 'H-037'], answerKeyLikely: 4898.5 },
};

for (const sample of SAMPLES) {
  const rb = E.RULEBOOKS[sample.rulebook];
  const { rules, ruleFindings, screen } = E.runCodeChecks(sample.entries, GUIDELINES[sample.rulebook], rb);
  const findings = E.sortFindings(E.merge(ruleFindings, screen), sample.entries);
  const money = E.dollarsAtRisk(sample.entries, findings, rules, rb);
  const want = expected[sample.key];

  assert.equal(findings.length, want.codeFindings, `${sample.key}: code findings`);
  assert.equal(money.likely_reduction, want.likely, `${sample.key}: likely reduction`);
  assert.deepEqual(money.held_lines, want.held, `${sample.key}: held lines`);

  // The code checks must catch every code-type issue in the answer key, with no false flags.
  const s = E.score(findings, sample.answerKey, rb);
  assert.equal(s.rules.fn, 0, `${sample.key}: code checks missed ${JSON.stringify(s.misses)}`);
  assert.equal(s.rules.fp, 0, `${sample.key}: code checks false flags`);
  assert.deepEqual(s.clean_entries_flagged, [], `${sample.key}: clean entries flagged`);

  const keyFindings = Object.entries(sample.answerKey).flatMap(([id, ts]) => ts.map((t) => ({ entry_id: id, issue_type: t })));
  assert.equal(E.dollarsAtRisk(sample.entries, keyFindings, rules, rb).likely_reduction, want.answerKeyLikely, `${sample.key}: answer key dollars`);

  // Editing the document changes the checks: lower the daily cap and more days get flagged.
  const tighter = GUIDELINES[sample.rulebook].replace(/more than (\d+(?:\.\d+)?) hours in one day/, 'more than 6.0 hours in one day');
  const capped = E.runCodeChecks(sample.entries, tighter, rb).ruleFindings.filter((f) => f.issue_type === 'DAILY_CAP').length;
  assert.ok(capped > ruleFindings.filter((f) => f.issue_type === 'DAILY_CAP').length, `${sample.key}: cap edit should add flags`);

  console.log(`ok  ${sample.key}: ${findings.length} code findings, ${E.money(money.likely_reduction)} likely, answer key ${E.money(want.answerKeyLikely)}`);
}
console.log('bill review engine: all checks passed');
