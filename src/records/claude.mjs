/**
 * Claude half of the records pipeline: one structured-output call over the
 * whole packet, returning one item per page. Server-side only.
 */
import { callClaude, costOf, DEFAULT_MODEL } from '../billreview/claude.mjs';
import { STATES } from './packet.mjs';
import { recordsSchema, recordsSystemPrompt, recordsUserMessage } from './engine.mjs';

export async function claudeRecords({ packet, key, model = DEFAULT_MODEL, effort = 'medium' }) {
  const t0 = Date.now();
  const res = await callClaude({
    system: recordsSystemPrompt(STATES[packet.state].label),
    user: recordsUserMessage(packet.pages),
    schema: recordsSchema,
    model,
    effort,
    key,
  });
  const valid = new Set(packet.pages.map((p) => p.n));
  const pages = (res.parsed.pages || []).filter((x) => valid.has(x.page));
  return { model: res.model, claude: { pages, calls: 1, elapsedS: (Date.now() - t0) / 1000 }, cost: costOf(res.usage, model) };
}
