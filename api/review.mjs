/**
 * GET /api/review?sample=<key>
 *
 * Runs Claude's judgment calls on one of the built-in sample invoices. The code
 * checks run in the visitor's browser (same engine), so this endpoint only
 * returns what needs the model.
 *
 * Cost control: only the fixed samples can be reviewed (no visitor text reaches
 * the model), unknown query parameters are refused so the CDN cache can't be
 * bypassed, and successful runs are cached at the edge for a week.
 *
 * Env: ANTHROPIC_API_KEY (required for live runs), BILL_REVIEW_MODEL (optional).
 */
import crypto from 'node:crypto';
import { RULEBOOKS } from '../src/billreview/engine.mjs';
import { SAMPLES, GUIDELINES } from '../src/billreview/samples.mjs';
import { claudeReview, costOf, DEFAULT_MODEL } from '../src/billreview/claude.mjs';

// Time limit is set in vercel.json (functions -> api/review.mjs).

const memo = new Map(); // warm-instance cache: sample -> { at, body }
const MEMO_MS = 6 * 3600e3;

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const params = Object.keys(req.query || {});
  if (params.some((p) => p !== 'sample')) return res.status(400).json({ error: 'Only the sample parameter is accepted.' });
  const sample = SAMPLES.find((s) => s.key === req.query.sample);
  if (!sample) return res.status(404).json({ error: 'Unknown sample invoice.' });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ mode: 'rules_only', sample: sample.key, reason: 'The AI review step is not configured on this deployment.' });
  }

  const hit = memo.get(sample.key);
  if (hit && Date.now() - hit.at < MEMO_MS) {
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
    return res.status(200).json(hit.body);
  }

  const rulebook = RULEBOOKS[sample.rulebook];
  const guidelines = GUIDELINES[sample.rulebook];
  const model = process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL;
  try {
    const claude = await claudeReview({ entries: sample.entries, engagement: sample.engagement, guidelines, rulebook, key, model });
    const body = {
      mode: 'live',
      sample: sample.key,
      model: claude.model,
      ranAt: new Date().toISOString(),
      guidelinesHash: crypto.createHash('sha1').update(guidelines).digest('hex').slice(0, 10),
      claude: { findings: claude.findings, notes: claude.notes, calls: claude.calls, elapsedS: claude.elapsedS, maxLatencyS: claude.maxLatencyS },
      cost: costOf(claude.usage, model),
    };
    memo.set(sample.key, { at: Date.now(), body });
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
    return res.status(200).json(body);
  } catch (err) {
    console.error('[review]', err);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ mode: 'failed', sample: sample.key, reason: 'The AI review step did not finish. The code checks are still shown.' });
  }
}
