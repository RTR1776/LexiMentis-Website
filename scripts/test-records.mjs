#!/usr/bin/env node
/** Regression test for the records engine on both state packets. */
import assert from 'node:assert/strict';
import { PACKETS, CLAIMANT } from '../src/records/packet.mjs';
import { runPipeline, scoreCode, recordsSystemPrompt } from '../src/records/engine.mjs';

for (const p of PACKETS) {
  const { read, queue } = runPipeline(p.pages, CLAIMANT.doi);
  const s = scoreCode(p.pages, read);
  assert.deepEqual(s.misses, [], `${p.key}: ${s.misses.join('; ')}`);
  assert.equal(s.dup, s.dupExpected, `${p.key}: duplicates`);
  const kinds = queue.map((q) => `${q.kind}:${q.page}`).sort();
  for (const want of ['Conflict:7', 'Duplicate:14', 'Before the injury:19', 'Hard to read:4', 'Hard to read:5', 'Hard to read:19'])
    assert.ok(kinds.includes(want), `${p.key}: review queue missing ${want} (${kinds.join(', ')})`);
  assert.ok(recordsSystemPrompt(p.key === 'ks' ? 'Kansas' : 'Missouri').length > 300);
  console.log(`ok  records ${p.key}: ${p.pages.length} pages, dates ${s.date}/${s.total}, types ${s.type}/${s.total}, ${queue.length} review items`);
}
console.log('records engine: all checks passed');
