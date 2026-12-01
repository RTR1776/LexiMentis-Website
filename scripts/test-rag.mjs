#!/usr/bin/env node
/** Regression test for the RAG demo: labels are valid and the measured ranking of setups holds. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHUNKS, QUESTIONS } from '../src/rag/corpus.mjs';
import { evaluate } from '../src/rag/engine.mjs';

const ids = new Set(CHUNKS.map((c) => c.id));
assert.equal(ids.size, CHUNKS.length, 'chunk ids are unique');
for (const q of QUESTIONS) for (const g of q.gold) assert.ok(ids.has(g), `${q.id}: unknown gold chunk ${g}`);
const scores = JSON.parse(fs.readFileSync(new URL('../src/rag/scores.json', import.meta.url)));
for (const q of QUESTIONS) assert.equal(scores.emb[q.id]?.length, CHUNKS.length, `${q.id}: embedding scores cover every chunk (rerun scripts/embed-rag.mjs after editing the corpus)`);
const ev = evaluate(CHUNKS, QUESTIONS, scores);
// The page text says embeddings alone trail keywords here and hybrid + rerank does best.
assert.ok(ev.embedding.recall < ev.keyword.recall, 'embedding trails keyword');
assert.ok(ev.hybrid.recall > ev.keyword.recall, 'hybrid beats keyword');
console.log(`ok  rag: ${CHUNKS.length} passages, ${QUESTIONS.length} questions; recall@5 keyword ${ev.keyword.recall.toFixed(2)}, embedding ${ev.embedding.recall.toFixed(2)}, hybrid ${ev.hybrid.recall.toFixed(2)}`);
