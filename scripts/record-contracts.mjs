#!/usr/bin/env node
/**
 * Record a live AI review of each sample agreement so the contract demo
 * opens on a real run.
 *
 *   ANTHROPIC_API_KEY=sk-ant-... node scripts/record-contracts.mjs [sample ...]
 *
 * Writes src/contracts/recorded.mjs. Commit it to update the site.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTRACTS } from '../src/contracts/samples.mjs';
import { claudeContractReview } from '../src/contracts/claude.mjs';
import { DEFAULT_MODEL } from '../src/billreview/claude.mjs';

const key = process.env.ANTHROPIC_API_KEY;
if (!key) {
  console.error('Set ANTHROPIC_API_KEY first.');
  process.exit(1);
}
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outFile = path.join(root, 'src/contracts/recorded.mjs');
const model = process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL;

let existing = {};
try {
  existing = (await import(outFile + `?t=${Date.now()}`)).RECORDED || {};
} catch (_) {
  /* first run */
}
const wanted = process.argv.slice(2);
for (const contract of CONTRACTS.filter((c) => !wanted.length || wanted.includes(c.key))) {
  process.stdout.write(`Reviewing ${contract.key} with ${model}... `);
  const run = await claudeContractReview({ contract, key, model });
  existing[contract.key] = { mode: 'recorded', sample: contract.key, ranAt: new Date().toISOString(), ...run };
  console.log(`${run.claude.findings.length} findings in ${run.claude.elapsedS.toFixed(1)}s, $${run.cost.usd.toFixed(4)}`);
}
fs.writeFileSync(
  outFile,
  '// Recorded live AI reviews of the sample agreements. Regenerate with scripts/record-contracts.mjs.\n' +
    `export const RECORDED = ${JSON.stringify(existing, null, 1)};\n`
);
console.log(`Wrote ${path.relative(root, outFile)}`);
