/**
 * Shared handler for the demo AI endpoints (bill review, contract review).
 *
 * Cost control, the same for every demo:
 *  - only the built-in samples can be run (no visitor text reaches the model);
 *  - any query parameter other than `sample` is refused, so the CDN cache can't be bypassed;
 *  - a successful run is cached at the edge for a week and in the warm instance for 6 hours;
 *  - set a monthly spend limit on the Anthropic key itself (SETUP.md suggests $25).
 *
 *   export default sampleRunHandler({ samples, run: async (sample, key) => body })
 */
const memo = new Map();
const MEMO_MS = 6 * 3600e3;
const CACHE = 'public, s-maxage=604800, stale-while-revalidate=86400';

export function sampleRunHandler({ name, samples, run }) {
  return async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const params = Object.keys(req.query || {});
    if (params.some((p) => p !== 'sample')) return res.status(400).json({ error: 'Only the sample parameter is accepted.' });
    const sample = samples.find((s) => s.key === req.query.sample);
    if (!sample) return res.status(404).json({ error: 'Unknown sample.' });

    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ mode: 'rules_only', sample: sample.key, reason: 'The AI step is not configured on this deployment.' });
    }

    const memoKey = `${name}:${sample.key}`;
    const hit = memo.get(memoKey);
    if (hit && Date.now() - hit.at < MEMO_MS) {
      res.setHeader('Cache-Control', CACHE);
      return res.status(200).json(hit.body);
    }

    try {
      const body = { mode: 'live', sample: sample.key, ranAt: new Date().toISOString(), ...(await run(sample, key)) };
      memo.set(memoKey, { at: Date.now(), body });
      res.setHeader('Cache-Control', CACHE);
      return res.status(200).json(body);
    } catch (err) {
      console.error(`[${name}]`, err);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ mode: 'failed', sample: sample.key, reason: 'The AI step did not finish. The code checks are still shown.' });
    }
  };
}
