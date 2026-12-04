#!/usr/bin/env node
/**
 * Record a live AI review of each sample invoice so the demo opens instantly
 * with a real run, even before anyone presses "Run it live".
 *
 * Usage (from the repo root, with your own key):
 *   ANTHROPIC_API_KEY=sk-ant-... node scripts/record-review.mjs [sample ...]
 *
 * Writes src/billreview/recorded.mjs. Commit it to update the site.
 * Each run costs a few cents per invoice (shown in the output).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { RULEBOOKS } from '../src/billreview/engine.mjs';
import { SAMPLES, GUIDELINES } from '../src/billreview/samples.mjs';
import { claudeReview, costOf, DEFAULT_MODEL } from '../src/billreview/claude.mjs';

const key = process.env.ANTHROPIC_API_KEY;
if (!key) {
  console.error('Set ANTHROPIC_API_KEY first.');
  process.exit(1);
}
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outFile = path.join(root, 'src/billreview/recorded.mjs');
const model = process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL;

let existing = {};
try {
  existing = (await import(outFile + `?t=${Date.now()}`)).RECORDED || {};
} catch (_) {
  /* first run */
}

const wanted = process.argv.slice(2);
const targets = SAMPLES.filter((s) => !wanted.length || wanted.includes(s.key));
for (const sample of targets) {
  const rulebook = RULEBOOKS[sample.rulebook];
  const guidelines = GUIDELINES[sample.rulebook];
  process.stdout.write(`Reviewing ${sample.key} (${sample.entries.length} entries) with ${model}... `);
  const claude = await claudeReview({ entries: sample.entries, engagement: sample.engagement, guidelines, rulebook, key, model });
  const cost = costOf(claude.usage, model);
  existing[sample.key] = {
    mode: 'recorded',
    sample: sample.key,
    model: claude.model,
    ranAt: new Date().toISOString(),
    guidelinesHash: crypto.createHash('sha1').update(guidelines).digest('hex').slice(0, 10),
    claude: { findings: claude.findings, notes: claude.notes, calls: claude.calls, elapsedS: claude.elapsedS, maxLatencyS: claude.maxLatencyS },
    cost,
  };
  console.log(`${claude.findings.length} findings in ${claude.elapsedS.toFixed(1)}s, $${cost.usd.toFixed(4)}`);
}

fs.writeFileSync(
  outFile,
  '// Recorded live AI reviews of the sample invoices. Regenerate with scripts/record-review.mjs.\n' +
    `export const RECORDED = ${JSON.stringify(existing, null, 1)};\n`
);
console.log(`Wrote ${path.relative(root, outFile)}`);
