/**
 * Answer step for the RAG demo: the hybrid + rerank top 5 passages go to
 * Claude with a fixed output format. Server-side only.
 */
import { callClaude, costOf, DEFAULT_MODEL } from '../billreview/claude.mjs';
import { CHUNKS } from './corpus.mjs';
import { ANSWER_SYSTEM, answerSchema, answerUser, bm25Index, rankings } from './engine.mjs';
import scores from './scores.json' with { type: 'json' };

const bm25 = bm25Index(CHUNKS);

export function topPassages(question, k = 5) {
  return rankings(CHUNKS, question, bm25, scores).hybrid.slice(0, k).map((r) => CHUNKS.find((c) => c.id === r.id));
}

export async function claudeAnswer({ question, key, model = DEFAULT_MODEL }) {
  const passages = topPassages(question);
  const t0 = Date.now();
  const res = await callClaude({
    system: ANSWER_SYSTEM,
    user: answerUser(question.q, passages),
    schema: answerSchema(passages.map((p) => p.id)),
    model,
    effort: 'low',
    key,
  });
  return {
    model: res.model,
    claude: { ...res.parsed, passages: passages.map((p) => p.id), elapsedS: (Date.now() - t0) / 1000 },
    cost: costOf(res.usage, model),
  };
}
