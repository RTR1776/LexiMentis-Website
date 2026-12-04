/**
 * Claude half of the review: judgment calls in parallel batches, with
 * structured output so every finding has a fixed shape. Mirrors
 * claude_review() in prebill-review/agent.py. Server-side only (needs the key).
 */
import { buildSystemPrompt, buildUserMessage, findingsSchema } from './engine.mjs';

export const DEFAULT_MODEL = 'claude-sonnet-5-5';

// USD per million tokens: input, output, 5-minute cache write, cache read.
// From prebill-review/agent.py (checked Oct 31, 2026); recheck before quoting.
export const PRICING = {
  'claude-sonnet-5-5': { label: 'Claude Sonnet 5.5', in: 2.0, out: 10.0, cache_write: 2.5, cache_read: 0.1 },
  'claude-opus-5-5': { label: 'Claude Opus 5.5', in: 4.0, out: 20.0, cache_write: 5.0, cache_read: 0.2 },
  'claude-haiku-5-5': { label: 'Claude Haiku 5.5', in: 0.1, out: 0.5, cache_write: 0.125, cache_read: 0.01 },
};

const API_URL = 'https://api.anthropic.com/v1/messages';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function callClaude({ system, user, model, effort, key, schema }) {
  const body = {
    model,
    max_tokens: 16000,
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: user }],
    output_config: { format: { type: 'json_schema', schema }, ...(effort ? { effort } : {}) },
  };
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    const t0 = Date.now();
    let res;
    try {
      res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (err) {
      lastErr = `Network error: ${err.message}`;
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 600);
      lastErr = `HTTP ${res.status}: ${detail}`;
      if (res.status === 400 && detail.includes('effort') && body.output_config.effort) {
        delete body.output_config.effort; // model without effort support
        continue;
      }
      if ([429, 500, 502, 503, 529].includes(res.status)) {
        await sleep(2000 * (attempt + 1));
        continue;
      }
      throw new Error(lastErr);
    }
    const data = await res.json();
    if (data.stop_reason === 'refusal') throw new Error('Model declined this batch (stop_reason=refusal).');
    if (data.stop_reason === 'max_tokens') throw new Error('Output hit max_tokens before finishing.');
    const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      throw new Error(`Could not parse structured output: ${err.message}`);
    }
    return { parsed, usage: data.usage || {}, latencyS: (Date.now() - t0) / 1000, model: data.model || model };
  }
  throw new Error(lastErr || 'Claude call failed');
}

export async function claudeReview({ entries, engagement, guidelines, rulebook, key, model = DEFAULT_MODEL, effort = 'medium', batchSize = 12 }) {
  const system = buildSystemPrompt(rulebook, guidelines);
  const schema = findingsSchema(rulebook);
  const ids = entries.map((e) => e.entry_id);
  const batches = [];
  for (let i = 0; i < ids.length; i += batchSize) batches.push(ids.slice(i, i + batchSize));

  const t0 = Date.now();
  const results = await Promise.all(
    batches.map((batch) => callClaude({ system, user: buildUserMessage(entries, engagement, batch), model, effort, key, schema }).then((res) => ({ batch, res })))
  );

  const findings = [];
  const notes = [];
  const usage = {};
  let maxLatency = 0;
  for (const { batch, res } of results) {
    const allowed = new Set(batch);
    for (const f of res.parsed.findings || []) {
      if (allowed.has(f.entry_id) && rulebook.judgmentTypes.includes(f.issue_type)) findings.push({ ...f, sources: ['claude'] });
    }
    const note = (res.parsed.reviewer_note || '').trim();
    if (note && note.toLowerCase().replace(/\.$/, '') !== 'none') notes.push(note);
    for (const [k, v] of Object.entries(res.usage || {})) if (typeof v === 'number') usage[k] = (usage[k] || 0) + v;
    maxLatency = Math.max(maxLatency, res.latencyS);
  }
  return { findings, notes, usage, calls: batches.length, elapsedS: (Date.now() - t0) / 1000, maxLatencyS: maxLatency, model };
}

export function costOf(usage, model) {
  const p = PRICING[model] || PRICING[DEFAULT_MODEL];
  const i = usage.input_tokens || 0;
  const o = usage.output_tokens || 0;
  const cw = usage.cache_creation_input_tokens || 0;
  const cr = usage.cache_read_input_tokens || 0;
  const usd = (i * p.in + o * p.out + cw * p.cache_write + cr * p.cache_read) / 1e6;
  return {
    input_tokens: i, output_tokens: o, cache_write_tokens: cw, cache_read_tokens: cr,
    usd: Math.round(usd * 1e4) / 1e4, usd_batch_api: Math.round((usd / 2) * 1e4) / 1e4, model_label: p.label,
  };
}
