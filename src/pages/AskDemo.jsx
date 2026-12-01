import React, { useMemo, useState } from 'react';
import SEO from '../components/SEO';
import { ClosingCTA, DemoIntro, DemoTabs, Notice, RunNote, SourceBadge, useParamState, useSampleRun } from '../components/demo/kit';
import { CHUNKS, DOCS, QUESTIONS } from '../rag/corpus.mjs';
import { RECORDED } from '../rag/recorded.mjs';
import scores from '../rag/scores.json';
import { SETUPS, bm25Index, evaluate, metrics, rankings } from '../rag/engine.mjs';

const TABS = [
  { id: 'ask', label: 'Ask' },
  { id: 'eval', label: 'Evaluation' },
  { id: 'library', label: 'The documents' },
  { id: 'how', label: 'How it works' },
];
const byId = Object.fromEntries(CHUNKS.map((c) => [c.id, c]));
const pct = (x) => `${Math.round(x * 100)}%`;

/** Answer text with [M-2]-style citations turned into buttons. */
function Cited({ text, onCite, active }) {
  const parts = text.split(/(\[[A-Z]-[\d.]+\])/g);
  return (
    <p className="font-serif text-[18px] leading-relaxed text-ink">
      {parts.map((p, i) => {
        const m = /^\[([A-Z]-[\d.]+)\]$/.exec(p);
        if (!m) return <React.Fragment key={i}>{p}</React.Fragment>;
        return (
          <button key={i} type="button" onClick={() => onCite(m[1])}
            className={`mx-0.5 rounded px-1 align-baseline font-mono text-[13px] ${active === m[1] ? 'bg-ai text-paper' : 'bg-ai-soft text-ai hover:bg-ai/20'}`}>
            {m[1]}
          </button>
        );
      })}
    </p>
  );
}

function AskTab({ qid, setQ }) {
  const question = QUESTIONS.find((q) => q.id === qid) || QUESTIONS[0];
  const [ai, fetchLive] = useSampleRun('/api/ask', question.id, RECORDED);
  const [setup, setSetup] = useState('hybrid');
  const [focus, setFocus] = useState(null);
  const bm25 = useMemo(() => bm25Index(CHUNKS), []);
  const r = useMemo(() => rankings(CHUNKS, question, bm25, scores), [question, bm25]);
  const ranking = r[setup] || r.keyword;
  const top = ranking.slice(0, 5);
  const m = metrics(ranking, question.gold);
  const live = ai.status === 'ready';
  const answer = live ? ai.data.claude.answer : `${question.answer}${question.gold.length ? ` ${question.gold.map((g) => `[${g}]`).join(' ')}` : ''}`;
  const notIn = live ? ai.data.claude.status === 'not_in_documents' : question.gold.length === 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <nav aria-label="Preset questions">
        <p className="mb-2 text-sm font-semibold text-ink">Pick a question</p>
        <ol className="space-y-1">
          {QUESTIONS.map((q) => (
            <li key={q.id}>
              <button type="button" onClick={() => { setQ(q.id); setFocus(null); }} aria-current={q.id === question.id ? 'true' : undefined}
                className={`w-full rounded px-2.5 py-2 text-left text-[14px] leading-snug ${q.id === question.id ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-ink/[0.05]'}`}>
                {q.q}
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted">Preset questions only, so no visitor text reaches the model.</p>
      </nav>

      <div className="min-w-0 space-y-5">
        <section className="rounded-md border border-rule bg-panel p-5">
          <p className="text-sm text-muted">Question</p>
          <p className="mt-1 text-lg font-semibold text-ink">{question.q}</p>
          <div className="mt-4 border-t border-rule pt-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Answer</span>
              <SourceBadge source={live ? 'claude' : 'key'} />
              {notIn && <span className="rounded bg-caution-soft px-1.5 py-0.5 text-xs font-semibold text-caution">Not in the documents</span>}
            </div>
            <Cited text={answer} onCite={(id) => { setFocus(id); if (!top.some((t) => t.id === id)) setSetup('hybrid'); }} active={focus} />
            {!live && (
              <p className="mt-3 text-sm text-muted">
                {ai.status === 'loading' ? 'Asking Claude…' : `This is the hand-written answer key. ${ai.reason || ''}`}
              </p>
            )}
            {live && <div className="mt-3"><RunNote ai={ai} onRerun={fetchLive} /></div>}
          </div>
        </section>

        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-sans text-[15px] font-semibold text-ink">Top 5 passages retrieved</h3>
            <div role="radiogroup" aria-label="Retrieval setup" className="inline-flex flex-wrap rounded-md border border-rule bg-panel p-1">
              {SETUPS.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={setup === s.id} onClick={() => setSetup(s.id)}
                  className={`rounded px-3 py-1.5 text-sm font-semibold ${setup === s.id ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 text-sm text-muted">
            {SETUPS.find((s) => s.id === setup).note}.{' '}
            {m ? `Found ${Math.round(m.recall * question.gold.length)} of ${question.gold.length} passage${question.gold.length === 1 ? '' : 's'} the answer key relies on.` : 'The answer key relies on no passage: the right answer is that the documents don\'t say.'}
          </p>
          <ol className="mt-3 space-y-2">
            {top.map((t, i) => {
              const c = byId[t.id];
              const gold = question.gold.includes(t.id);
              return (
                <li key={t.id} className={`rounded-md border bg-panel p-4 ${focus === t.id ? 'border-ai ring-1 ring-ai' : gold ? 'border-ledger/50' : 'border-rule'}`}>
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="num font-mono text-muted">#{i + 1}</span>
                    <span className="font-mono text-ai">{c.id}</span>
                    <span className="font-semibold text-ink">{c.heading}</span>
                    {gold && <span className="text-xs font-semibold text-ledger">Supports the answer</span>}
                    <span className="num ml-auto font-mono text-xs text-muted">score {t.score.toFixed(setup === 'keyword' ? 2 : 3)}</span>
                  </p>
                  <p className="mt-1.5 text-[15px] text-ink-2">{c.text}</p>
                  <p className="mt-1 text-xs text-muted">{DOCS.find((d) => d.id === c.doc).title}</p>
                </li>
              );
            })}
          </ol>
          {focus && !top.some((t) => t.id === focus) && (
            <p className="mt-2 text-sm text-caution">{focus} is cited but not in this setup's top 5. Switch to Hybrid + rerank, which the answer step uses.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function EvalTab() {
  const ev = useMemo(() => evaluate(CHUNKS, QUESTIONS, scores), []);
  const bm25 = useMemo(() => bm25Index(CHUNKS), []);
  const rows = QUESTIONS.filter((q) => q.gold.length).map((q) => ({ q, r: rankings(CHUNKS, q, bm25, scores) }));
  const answered = QUESTIONS.filter((q) => RECORDED[q.id]);
  const ansStats = answered.length
    ? {
      cites: answered.filter((q) => q.gold.length && RECORDED[q.id].claude.citations.some((c) => q.gold.includes(c))).length,
      citeN: answered.filter((q) => q.gold.length).length,
      abst: answered.filter((q) => !q.gold.length && RECORDED[q.id].claude.status === 'not_in_documents').length,
      abstN: answered.filter((q) => !q.gold.length).length,
    }
    : null;
  return (
    <div className="space-y-6">
      <p className="prose-measure text-[15px] text-ink-2">
        The same {rows.length} answerable questions, three ways of finding the passages. A question counts as found when a passage the answer key
        relies on is in the top 5. These numbers are computed in your browser from the real rankings, so they are what this setup actually does,
        including where it falls short.
      </p>
      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[34rem] text-left text-[15px]">
          <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
            <tr><th className="px-4 py-2">Setup</th><th className="px-4 py-2 text-right" title="Questions with at least one supporting passage in the top 5">Found in top 5</th><th className="px-4 py-2 text-right" title="Share of all supporting passages in the top 5">Passages found</th><th className="px-4 py-2 text-right" title="Mean reciprocal rank of the first supporting passage">Rank of first hit</th></tr>
          </thead>
          <tbody>
            {SETUPS.map((s) => (
              <tr key={s.id} className="border-b border-rule last:border-0">
                <td className="px-4 py-2.5 text-ink">{s.label}<span className="block text-xs text-muted">{s.note}</span></td>
                <td className="num px-4 py-2.5 text-right font-mono">{pct(ev[s.id].hit)}</td>
                <td className={`num px-4 py-2.5 text-right font-mono ${s.id === 'hybrid' ? 'font-semibold text-ink' : ''}`}>{pct(ev[s.id].recall)}</td>
                <td className="num px-4 py-2.5 text-right font-mono">{ev[s.id].rr.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="prose-measure text-sm text-muted">
        Embeddings alone did worse than keywords on this library, mostly on questions that list several matters. Combining both and reranking did
        best. On a client's documents the ranking can come out differently, which is the point of measuring before choosing.
      </p>

      {ansStats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-rule bg-panel p-4"><p className="text-sm text-muted">Answers citing a supporting passage</p><p className="num mt-1 font-mono text-2xl text-ink">{ansStats.cites} of {ansStats.citeN}</p></div>
          <div className="rounded-md border border-rule bg-panel p-4"><p className="text-sm text-muted">"Not in the documents" when it isn't</p><p className="num mt-1 font-mono text-2xl text-ink">{ansStats.abst} of {ansStats.abstN}</p></div>
        </div>
      ) : (
        <Notice tone="caution" title="Answer scores need recorded runs">Retrieval is scored above. Citation accuracy and correct "not in the documents" answers are scored once the answer step has run on every preset question.</Notice>
      )}

      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[40rem] text-left text-[14px]">
          <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
            <tr><th className="px-4 py-2">Question</th>{SETUPS.map((s) => <th key={s.id} className="px-4 py-2 text-right">{s.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(({ q, r }) => (
              <tr key={q.id} className="border-b border-rule last:border-0">
                <td className="px-4 py-2 text-ink-2">{q.q}</td>
                {SETUPS.map((s) => {
                  const m = metrics(r[s.id], q.gold);
                  const found = Math.round(m.recall * q.gold.length);
                  return <td key={s.id} className={`num px-4 py-2 text-right font-mono ${found === q.gold.length ? 'text-ledger' : found ? 'text-caution' : 'text-pen'}`}>{found}/{q.gold.length}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LibraryTab() {
  return (
    <div className="space-y-6">
      {DOCS.map((d) => (
        <section key={d.id}>
          <h3 className="text-xl text-ink">{d.title}</h3>
          <ul className="mt-2 divide-y divide-rule rounded-md border border-rule bg-panel">
            {CHUNKS.filter((c) => c.doc === d.id).map((c) => (
              <li key={c.id} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[5rem_1fr]">
                <span className="font-mono text-sm text-ai">{c.id}</span>
                <span><span className="block text-sm font-semibold text-ink">{c.heading}</span><span className="text-[15px] text-ink-2">{c.text}</span></span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const HOW = [
  ['Split the documents', 'Code', 'Manual sections, guideline rules, and report paragraphs each become one passage with its source and heading kept, so every answer can point back to it.'],
  ['Find the passages', 'Code and models', 'Keyword search and embedding search each rank every passage. The two rankings are fused, and a reranker re-scores the top 20. Embedding and reranker scores here were computed ahead of time with small open models.'],
  ['Write the answer', 'Claude', 'Only the top 5 passages go to the model, with instructions to cite a passage after every fact and to say "not in the documents" rather than guess.'],
  ['Measure it', 'Code', 'A question set drawn from real work, each labeled with the passages that answer it, is scored on every change: retrieval, citations, and correct refusals.'],
];

export default function AskDemo() {
  const [st, set] = useParamState({ tab: 'ask', q: QUESTIONS[0].id }, { tab: TABS.map((t) => t.id), q: QUESTIONS.map((q) => q.id) });
  return (
    <div className="pb-20">
      <SEO
        title="Answers From Your Own Documents: RAG Demo"
        description="Ask a fictional insurer's claims manual, billing guidelines, and defense reports a question: see the passages retrieved, a cited answer, and three retrieval setups scored side by side."
        canonical="/ask"
      />
      <DemoIntro title="Answers from your own documents, with the passages behind them">
        <p>
          A small library for Ridgeline Mutual, the fictional carrier in the other demos: its claims manual, its billing guidelines, and ten defense
          status reports. Pick a question, see which passages were found, and check how three ways of searching compare.
        </p>
      </DemoIntro>
      <section className="wrap mt-6">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {DOCS.map((d) => (
            <li key={d.id} className="rounded-md border border-rule bg-panel px-4 py-3">
              <span className="block text-sm text-muted">{d.kind}</span>
              <span className="block font-semibold text-ink">{d.title}</span>
              <span className="num font-mono text-sm text-ink-2">{CHUNKS.filter((c) => c.doc === d.id).length} passages</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="wrap mt-10">
        <DemoTabs tabs={TABS} value={st.tab} onChange={(id) => set({ tab: id })}>
          {st.tab === 'ask' && <AskTab qid={st.q} setQ={(q) => set({ q })} />}
          {st.tab === 'eval' && <EvalTab />}
          {st.tab === 'library' && <LibraryTab />}
          {st.tab === 'how' && (
            <ol className="max-w-3xl space-y-5">
              {HOW.map(([t, who, body], i) => (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="num font-mono text-pen">{i + 1}</span>
                  <div><p className="font-semibold text-ink">{t} <span className="font-normal text-muted">· {who}</span></p><p className="mt-1 text-[15px] text-ink-2">{body}</p></div>
                </li>
              ))}
            </ol>
          )}
        </DemoTabs>
      </section>
      <ClosingCTA question="Want this over your own manuals, guidelines, and claim files, measured before anyone relies on it?" service="legal-ai-systems" />
    </div>
  );
}
