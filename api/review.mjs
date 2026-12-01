/**
 * GET /api/review?sample=<key>
 *
 * Runs Claude's judgment calls on one of the built-in sample invoices. The code
 * checks run in the visitor's browser (same engine), so this endpoint only
 * returns what needs the model. Cost controls live in _lib/sampleRun.mjs.
 *
 * Env: ANTHROPIC_API_KEY (required for live runs), BILL_REVIEW_MODEL (optional).
 */
import crypto from 'node:crypto';
import { RULEBOOKS } from '../src/billreview/engine.mjs';
import { SAMPLES, GUIDELINES } from '../src/billreview/samples.mjs';
import { claudeReview, costOf, DEFAULT_MODEL } from '../src/billreview/claude.mjs';
import { sampleRunHandler } from './_lib/sampleRun.mjs';

// Time limit is set in vercel.json (functions -> api/review.mjs).

export default sampleRunHandler({
  name: 'review',
  samples: SAMPLES,
  run: async (sample, key) => {
    const rulebook = RULEBOOKS[sample.rulebook];
    const guidelines = GUIDELINES[sample.rulebook];
    const model = process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL;
    const claude = await claudeReview({ entries: sample.entries, engagement: sample.engagement, guidelines, rulebook, key, model });
    return {
      model: claude.model,
      guidelinesHash: crypto.createHash('sha1').update(guidelines).digest('hex').slice(0, 10),
      claude: { findings: claude.findings, notes: claude.notes, calls: claude.calls, elapsedS: claude.elapsedS, maxLatencyS: claude.maxLatencyS },
      cost: costOf(claude.usage, model),
    };
  },
});
