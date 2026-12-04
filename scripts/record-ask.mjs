#!/usr/bin/env node
/**
 * Record live answers to every preset question so the RAG demo opens on real runs.
 *
 *   ANTHROPIC_API_KEY=sk-ant-... node scripts/record-ask.mjs [q1 q2 ...]
 *
 * Writes src/rag/recorded.mjs. Commit it to update the site.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS } from '../src/rag/corpus.mjs';
import { claudeAnswer } from '../src/rag/claude.mjs';
import { DEFAULT_MODEL } from '../src/billreview/claude.mjs';

const key = process.env.ANTHROPIC_API_KEY;
if (!key) {
  console.error('Set ANTHROPIC_API_KEY first.');
  process.exit(1);
}
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outFile = path.join(root, 'src/rag/recorded.mjs');
const model = process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL;
let existing = {};
try {
  existing = (await import(outFile + `?t=${Date.now()}`)).RECORDED || {};
} catch (_) { /* first run */ }
const wanted = process.argv.slice(2);
let total = 0;
for (const q of QUESTIONS.filter((x) => !wanted.length || wanted.includes(x.id))) {
  const run = await claudeAnswer({ question: q, key, model });
  existing[q.id] = { mode: 'recorded', sample: q.id, ranAt: new Date().toISOString(), ...run };
  total += run.cost.usd;
  console.log(`${q.id}: ${run.claude.status}, cites ${run.claude.citations.join(', ') || 'nothing'}`);
}
fs.writeFileSync(outFile, '// Recorded live answers to the preset questions. Regenerate with scripts/record-ask.mjs.\n' + `export const RECORDED = ${JSON.stringify(existing, null, 1)};\n`);
console.log(`Wrote ${path.relative(root, outFile)}, $${total.toFixed(4)}`);
