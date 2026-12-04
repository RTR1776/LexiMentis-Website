#!/usr/bin/env node
/**
 * Precompute the embedding and reranker scores for the RAG demo's preset
 * questions, so the site can show three retrieval setups without running a
 * model in the visitor's browser.
 *
 *   npm i --no-save @huggingface/transformers@3.0.2 --onnxruntime-node-install-cuda=skip
 *   node scripts/embed-rag.mjs
 *
 * Models (downloaded from Hugging Face on first run):
 *   Xenova/all-MiniLM-L6-v2         sentence embeddings, mean pooled, normalized
 *   Xenova/ms-marco-MiniLM-L-6-v2   cross-encoder reranker
 * Writes src/rag/scores.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CHUNKS, QUESTIONS } from '../src/rag/corpus.mjs';
import { bm25Index, rankings } from '../src/rag/engine.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const lib = process.env.TRANSFORMERS_DIR
  ? await import(pathToFileURL(path.join(process.env.TRANSFORMERS_DIR, 'node_modules/@huggingface/transformers/dist/transformers.mjs')).href)
  : await import('@huggingface/transformers');
const { pipeline, AutoTokenizer, AutoModelForSequenceClassification } = lib;

const EMB = 'Xenova/all-MiniLM-L6-v2';
const RR = 'Xenova/ms-marco-MiniLM-L-6-v2';
const embed = await pipeline('feature-extraction', EMB);
const vec = async (t) => Array.from((await embed(t, { pooling: 'mean', normalize: true })).data);

const chunkVecs = [];
for (const c of CHUNKS) chunkVecs.push(await vec(`${c.heading}. ${c.text}`));
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

const emb = {};
for (const q of QUESTIONS) {
  const v = await vec(q.q);
  emb[q.id] = chunkVecs.map((cv) => Math.round(dot(v, cv) * 1e4) / 1e4);
}

const tok = await AutoTokenizer.from_pretrained(RR);
const model = await AutoModelForSequenceClassification.from_pretrained(RR);
const bm25 = bm25Index(CHUNKS);
const rerank = {};
for (const q of QUESTIONS) {
  const fused = rankings(CHUNKS, q, bm25, { emb }).hybrid.slice(0, 20);
  const docs = fused.map((r) => CHUNKS.find((c) => c.id === r.id)).map((c) => `${c.heading}. ${c.text}`);
  const inputs = tok(new Array(docs.length).fill(q.q), { text_pair: docs, padding: true, truncation: true });
  const { logits } = await model(inputs);
  const s = Array.from(logits.data);
  rerank[q.id] = Object.fromEntries(fused.map((r, i) => [r.id, Math.round(s[i] * 1e3) / 1e3]));
}

const out = { embeddingModel: EMB, rerankModel: RR, generatedAt: new Date().toISOString().slice(0, 10), emb, rerank };
fs.writeFileSync(path.join(root, 'src/rag/scores.mjs'), `// Precomputed embedding and reranker scores. Regenerate with scripts/embed-rag.mjs.\nconst scores = ${JSON.stringify(out)};\nexport default scores;\n`);
console.log(`Wrote src/rag/scores.mjs: ${QUESTIONS.length} questions x ${CHUNKS.length} chunks`);
