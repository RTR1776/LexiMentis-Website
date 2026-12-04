/**
 * GET /api/ask?sample=<question id>
 *
 * Answers one of the preset questions from the fictional document library.
 * Retrieval is deterministic (hybrid + rerank, precomputed scores); Claude
 * writes the cited answer. Visitor text never reaches the model.
 */
import { QUESTIONS } from '../src/rag/corpus.mjs';
import { claudeAnswer } from '../src/rag/claude.mjs';
import { DEFAULT_MODEL } from '../src/billreview/claude.mjs';
import { sampleRunHandler } from './_lib/sampleRun.mjs';

export default sampleRunHandler({
  name: 'ask',
  samples: QUESTIONS.map((q) => ({ ...q, key: q.id })),
  run: (question, key) => claudeAnswer({ question, key, model: process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL }),
});
