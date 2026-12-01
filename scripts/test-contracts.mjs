#!/usr/bin/env node
/**
 * Regression test for the contract review engine: every code-checked
 * position must match the answer key exactly, editing the playbook must
 * change the result, and every answer-key quote must be found in its section.
 *
 *   npm run test:contracts
 */
import assert from 'node:assert/strict';
import { PLAYBOOKS, runContractChecks, answerKeyFindings, scoreContract, contractSchema, contractSystemPrompt } from '../src/contracts/engine.mjs';
import { CONTRACTS } from '../src/contracts/samples.mjs';

for (const c of CONTRACTS) {
  const positions = PLAYBOOKS[c.playbook].positions;
  // Every position has an answer-key entry and vice versa.
  assert.deepEqual(Object.keys(c.answerKey).sort(), positions.map((p) => p.id).sort(), `${c.key}: answer key covers every position`);

  const code = runContractChecks(c, positions);
  for (const f of code) assert.equal(f.status, c.answerKey[f.position_id].status, `${c.key}/${f.position_id}: code says ${f.status}`);
  for (const f of code) if (f.redline) assert.ok(c.sections.find((s) => s.num === f.section).text.includes(f.redline.from), `${c.key}/${f.position_id}: redline anchor`);

  const keyItems = answerKeyFindings(c, positions);
  for (const k of keyItems) if (k.quote) assert.ok(k.span, `${c.key}/${k.position_id}: quote "${k.quote}" not found in section ${k.section}`);

  const s = scoreContract(c, positions, code);
  assert.equal(s.code.fn + s.code.fp, 0, `${c.key}: code score`);

  // Loosen one number position and its flag goes away (or tighten and one appears).
  const num = positions.find((p) => p.kind === 'number' && c.answerKey[p.id].status !== 'ok');
  if (num) {
    const v = code.find((f) => f.position_id === num.id).value;
    const loose = positions.map((p) => (p.id === num.id ? { ...p, preferred: v, fallback: v } : p));
    assert.equal(runContractChecks(c, loose).find((f) => f.position_id === num.id).status, 'ok', `${c.key}: editing ${num.id} clears it`);
  }
  assert.ok(contractSystemPrompt(PLAYBOOKS[c.playbook]).length > 200);
  assert.ok(contractSchema(positions).properties.findings.items.properties.position_id.enum.length === keyItems.length);
  const flagged = Object.values(c.answerKey).filter((k) => k.status !== 'ok').length;
  console.log(`ok  ${c.key}: ${code.length} code checks match the key, ${keyItems.length} judgment items, ${flagged} of ${positions.length} positions flagged`);
}
console.log('contract engine: all checks passed');
