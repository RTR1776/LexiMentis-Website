import React, { useMemo, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import SEO from '../components/SEO';
import {
  ClosingCTA, DecisionButtons, DemoIntro, DemoTabs, Figures, MarkedText, Notice, Pipeline, RunNote, SamplePicker, ScoreTable,
  SourceBadge, useParamState, useSampleRun,
} from '../components/demo/kit';
import { download, toCsv } from '../components/billreview/files';
import { CLAIMANT, PACKETS, STATES, STATE_NOTES } from '../records/packet.mjs';
import { RECORDED } from '../records/recorded.mjs';
import { fmtIso, runPipeline, scoreCode } from '../records/engine.mjs';

const TABS = [
  { id: 'chronology', label: 'Chronology' },
  { id: 'pages', label: 'Pages' },
  { id: 'queue', label: 'Review queue' },
  { id: 'states', label: 'Kansas and Missouri' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'how', label: 'How it works' },
];
const WEEKS = { ks: 200, mo: 160 };

/** Facts per page: Claude's extraction when it ran, the hand-checked key when the visitor asks. */
function factsFor(packet, ai, showKey) {
  const out = {};
  if (ai.status === 'ready') {
    for (const x of ai.data.claude.pages) {
      out[x.page] = {
        summary: x.summary, restriction: x.restriction, flag: x.flag, quote: x.quote, confidence: x.confidence,
        opinion: x.opinion_kind ? { kind: x.opinion_kind, text: x.opinion_text } : null,
        rating: x.rating_pct ? { pct: x.rating_pct, basis: x.rating_basis } : null,
        source: 'claude',
      };
    }
  } else if (showKey) {
    for (const p of packet.pages) {
      const k = p.key;
      out[p.n] = { summary: k.summary, restriction: k.restriction || '', flag: k.flag || '', opinion: k.opinion || null, rating: k.rating || null, source: 'key' };
    }
  }
  return out;
}

const Paper = ({ page, read, facts, focus }) => {
  const style = {
    clean: 'bg-white text-[#1d232c]',
    duplicate: 'bg-white text-[#1d232c]',
    scan: 'bg-[#eceae4] text-[#2b2f36] [filter:contrast(0.92)] -rotate-[0.6deg]',
    handwritten: 'bg-[#fbf8ef] text-[#253a6b] italic rotate-[0.4deg]',
  }[page.quality];
  const marks = [];
  if (read.date) marks.push({ start: read.date.start, end: read.date.end, id: 'date', tone: 'code' });
  for (const d of read.doi) marks.push({ start: d.start, end: d.end, id: `doi-${d.start}`, tone: d.iso === CLAIMANT.doi ? 'code' : 'caution' });
  if (facts?.quote) {
    const i = page.text.indexOf(facts.quote);
    if (i >= 0) marks.push({ start: i, end: i + facts.quote.length, id: 'quote', tone: 'ai' });
  }
  return (
    <div className={`overflow-x-auto rounded-sm border border-black/10 p-5 shadow-[0_1px_0_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.25)] ${style}`}>
      <pre className={`whitespace-pre-wrap font-mono text-[13px] leading-relaxed ${page.quality === 'handwritten' ? 'font-serif text-[16px]' : ''}`}>
        <MarkedText text={page.text} marks={marks} activeId={focus} />
      </pre>
      <p className="mt-4 border-t border-black/10 pt-2 text-right font-mono text-[11px] text-black/40">Page {page.n} of 20</p>
    </div>
  );
};

function ChronologyTab({ ctx, openPage }) {
  const { packet, read, facts, state } = ctx;
  const rows = packet.pages
    .map((p) => ({ p, r: read.find((x) => x.n === p.n), f: facts[p.n] }))
    .filter(({ r }) => !r.duplicateOf)
    .sort((a, b) => (a.r.date?.iso || '').localeCompare(b.r.date?.iso || '') || a.p.n - b.p.n);
  const opinions = rows.filter((x) => x.f?.opinion);
  const ratings = rows.filter((x) => x.f?.rating);
  const restrictions = rows.filter((x) => x.f?.restriction);
  const any = Object.keys(facts).length > 0;

  const exportCsv = () =>
    download(`records-${state}-chronology.csv`, toCsv(['date', 'type', 'provider', 'summary', 'restriction', 'opinion', 'page'],
      rows.map(({ p, r, f }) => [r.date ? fmtIso(r.date.iso) : '', r.type, [r.provider.org, r.provider.clinician].filter(Boolean).join(', '), f?.summary || '', f?.restriction || '', f?.opinion?.text || '', p.n])));

  return (
    <div className="space-y-6">
      {any && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="rounded-md border border-rule bg-panel p-4">
            <h3 className="font-sans text-[15px] font-semibold text-ink">Opinions</h3>
            <ul className="mt-2 space-y-2 text-[14px] text-ink-2">
              {opinions.map(({ p, f }) => (
                <li key={p.n}>
                  <span className="font-semibold text-ink">{f.opinion.kind}.</span> {f.opinion.text}{' '}
                  <button type="button" onClick={() => openPage(p.n)} className="font-mono text-xs text-ai hover:underline">p.{p.n}</button>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-md border border-rule bg-panel p-4">
            <h3 className="font-sans text-[15px] font-semibold text-ink">Permanent ratings</h3>
            <ul className="mt-2 space-y-2 text-[14px]">
              {ratings.map(({ p, r, f }) => (
                <li key={p.n} className="flex items-baseline justify-between gap-3">
                  <span className="text-ink-2">{r.type === 'IME' ? 'IME' : 'Treating physician'} <span className="text-muted">({f.rating.basis})</span></span>
                  <span className="num whitespace-nowrap font-mono text-ink">{f.rating.pct}% · {((f.rating.pct / 100) * WEEKS[state]).toFixed(1)} wk</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Weeks = rating × {WEEKS[state]}-week schedule, before any other adjustment. The weekly rate depends on wages and the injury date.</p>
          </section>
          <section className="rounded-md border border-rule bg-panel p-4">
            <h3 className="font-sans text-[15px] font-semibold text-ink">Work restrictions over time</h3>
            <ol className="mt-2 space-y-1.5 text-[14px]">
              {restrictions.map(({ p, r, f }) => (
                <li key={p.n} className="grid grid-cols-[5.5rem_1fr] gap-2">
                  <span className="num font-mono text-muted">{r.date ? fmtIso(r.date.iso) : ''}</span>
                  <span className="text-ink-2">{f.restriction}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      <div className="flex justify-end">
        <button type="button" onClick={exportCsv} className="button-line px-3 py-1.5 text-sm"><Download className="h-4 w-4" aria-hidden="true" /> Chronology CSV</button>
      </div>
      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[46rem] text-left text-[14px]">
          <caption className="sr-only">Medical chronology</caption>
          <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
            <tr><th className="px-3 py-2">Date</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Provider</th><th className="px-3 py-2">What it says</th><th className="px-3 py-2 text-right">Page</th></tr>
          </thead>
          <tbody>
            {rows.map(({ p, r, f }) => (
              <tr key={p.n} className={`border-b border-rule align-top last:border-0 ${r.date && r.date.iso < CLAIMANT.doi ? 'bg-caution-soft' : ''}`}>
                <td className="num whitespace-nowrap px-3 py-2.5 font-mono text-ink">{r.date ? fmtIso(r.date.iso) : '–'}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-ink-2">{r.type}</td>
                <td className="px-3 py-2.5 text-ink-2">{r.provider.org}{r.provider.clinician && <span className="block text-xs text-muted">{r.provider.clinician}</span>}</td>
                <td className="px-3 py-2.5 text-ink">
                  {f?.summary || <span className="text-muted">{any ? 'Nothing clinical.' : 'Summary comes from the AI step.'}</span>}
                  {f?.flag && <span className="mt-1 block text-[13px] font-semibold text-pen">{f.flag}</span>}
                </td>
                <td className="px-3 py-2.5 text-right"><button type="button" onClick={() => openPage(p.n)} className="font-mono text-ai hover:underline">{p.n}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">Dates, types and providers are read by code. Summaries, restrictions and opinions are {facts && Object.values(facts)[0]?.source === 'claude' ? 'from Claude' : 'from the hand-checked answer key'}. The duplicate page is left out.</p>
    </div>
  );
}

function PagesTab({ ctx, pageN, setPage }) {
  const { packet, read, facts } = ctx;
  const page = packet.pages.find((p) => p.n === pageN) || packet.pages[0];
  const r = read.find((x) => x.n === page.n);
  const f = facts[page.n];
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)_minmax(0,0.8fr)]">
      <nav aria-label="Pages" className="lg:max-h-[75vh] lg:overflow-y-auto">
        <ol className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
          {packet.pages.map((p) => {
            const rr = read.find((x) => x.n === p.n);
            return (
              <li key={p.n}>
                <button type="button" onClick={() => setPage(p.n)} aria-current={p.n === page.n ? 'page' : undefined}
                  className={`w-full rounded px-2 py-1.5 text-left text-[13px] ${p.n === page.n ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-ink/[0.05]'}`}>
                  <span className="num font-mono">{String(p.n).padStart(2, '0')}</span> {rr.type}
                  {p.quality !== 'clean' && <span className={`ml-1 text-[11px] ${p.n === page.n ? 'text-paper/70' : 'text-caution'}`}>{p.quality === 'duplicate' ? 'dup' : p.quality}</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div><Paper page={page} read={r} facts={f} /></div>
      <aside className="space-y-3 text-[14px]">
        <div className="rounded-md border border-rule bg-panel p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">Read by code <SourceBadge source="code" /></p>
          <dl className="mt-2 grid grid-cols-[6.5rem_1fr] gap-y-1 text-ink-2">
            <dt className="text-muted">Type</dt><dd>{r.type}</dd>
            <dt className="text-muted">Date</dt><dd>{r.date ? `${fmtIso(r.date.iso)}${r.date.fixed ? ' (OCR errors corrected)' : ''}${r.date.unlabeled ? ' (first date on page)' : ''}` : 'Not found'}</dd>
            <dt className="text-muted">Provider</dt><dd>{r.provider.org}{r.provider.clinician ? `, ${r.provider.clinician}` : ''}</dd>
            <dt className="text-muted">OCR</dt><dd className={r.ocr < 0.9 ? 'font-semibold text-caution' : ''}>{Math.round(r.ocr * 100)}% confidence</dd>
            {r.doi.length > 0 && <><dt className="text-muted">Injury date</dt><dd className={r.doi.some((d) => d.iso !== CLAIMANT.doi) ? 'font-semibold text-caution' : ''}>{r.doi.map((d) => fmtIso(d.iso)).join(', ')}</dd></>}
            {r.duplicateOf && <><dt className="text-muted">Duplicate</dt><dd>Same as page {r.duplicateOf}</dd></>}
          </dl>
        </div>
        <div className="rounded-md border border-rule bg-panel p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">Extracted facts {f && <SourceBadge source={f.source} />}</p>
          {f ? (
            <div className="mt-2 space-y-1.5 text-ink-2">
              {f.summary && <p>{f.summary}</p>}
              {f.restriction && <p><span className="text-muted">Restriction:</span> {f.restriction}</p>}
              {f.opinion && <p><span className="text-muted">{f.opinion.kind}:</span> {f.opinion.text}</p>}
              {f.flag && <p className="font-semibold text-pen">{f.flag}</p>}
            </div>
          ) : <p className="mt-2 text-muted">The AI step fills this in. It isn't running on this copy of the site; turn on the answer key above to see the hand-checked facts.</p>}
        </div>
        <p className="text-xs text-muted">
          <span className="rounded-sm bg-code-soft px-1">teal</span> read by code · <span className="rounded-sm bg-caution-soft px-1">amber</span> conflicting injury date · <span className="rounded-sm bg-ai-soft px-1">blue</span> the quote behind the AI's main fact
        </p>
      </aside>
    </div>
  );
}

function QueueTab({ ctx, openPage }) {
  const { queue, facts } = ctx;
  const [decisions, setDecisions] = useState({});
  const items = [
    ...queue,
    ...Object.entries(facts).filter(([, f]) => f.flag).map(([n, f]) => ({ id: `ai-${n}`, page: Number(n), kind: 'Flagged in reading', source: f.source, text: f.flag })),
  ].sort((a, b) => a.page - b.page);
  const done = items.filter((i) => decisions[i.id]).length;
  return (
    <div className="space-y-4">
      <p className="prose-measure text-[15px] text-ink-2">
        Everything a person should check before the chronology is relied on. Code raises the mechanical problems; the reading step raises the
        ones that need judgment. {done} of {items.length} checked.
      </p>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id} className={`flex flex-col gap-3 rounded-md border bg-panel p-4 sm:flex-row sm:items-center sm:justify-between ${decisions[i.id] ? 'border-ledger/50 opacity-80' : 'border-rule'}`}>
            <div>
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                {i.kind} <SourceBadge source={i.source} />
                <button type="button" onClick={() => openPage(i.page)} className="font-mono text-xs font-normal text-ai hover:underline">page {i.page}</button>
              </p>
              <p className="mt-1 text-[15px] text-ink-2">{i.text}</p>
            </div>
            <DecisionButtons value={decisions[i.id]} onChange={(v) => setDecisions((d) => ({ ...d, [i.id]: d[i.id] === v ? undefined : v }))} labels={['Checked', 'Not an issue']} Icons={[Check, X]} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatesTab({ state }) {
  const ks = PACKETS[0].pages;
  const mo = PACKETS[1].pages;
  const line = (pages, n, re) => (pages.find((p) => p.n === n).text.match(re) || [''])[0].replace(/\s*\n\s*/g, ' ');
  return (
    <div className="space-y-6">
      <p className="prose-measure text-[15px] text-ink-2">
        The same claim, written on each state's conventions. The extraction keeps each doctor's words and records what a rating is a percentage of,
        because the two states express ratings differently. This is a reference for reading records, not legal advice.
      </p>
      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[44rem] text-left text-[14px]">
          <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
            <tr><th className="px-4 py-2">Topic</th><th className={`px-4 py-2 ${state === 'ks' ? 'text-ink' : ''}`}>Kansas</th><th className={`px-4 py-2 ${state === 'mo' ? 'text-ink' : ''}`}>Missouri</th><th className="px-4 py-2">Sources</th></tr>
          </thead>
          <tbody>
            {STATE_NOTES.map((n) => (
              <tr key={n.topic} className="border-b border-rule align-top last:border-0">
                <td className="px-4 py-2.5 font-semibold text-ink">{n.topic}</td>
                <td className={`px-4 py-2.5 ${state === 'ks' ? 'text-ink' : 'text-ink-2'}`}>{n.ks}</td>
                <td className={`px-4 py-2.5 ${state === 'mo' ? 'text-ink' : 'text-ink-2'}`}>{n.mo}</td>
                <td className="px-4 py-2.5 text-[13px]">{n.sources.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer" className="block text-ai hover:underline">{label}</a>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[['Kansas', ks], ['Missouri', mo]].map(([label, pages]) => (
          <figure key={label} className="rounded-md border border-rule bg-panel p-4">
            <figcaption className="text-sm font-semibold text-ink">{label}: the treating physician's rating (page 16)</figcaption>
            <blockquote className="mt-2 border-l-2 border-ai pl-3 font-mono text-[13px] text-ink-2">{line(pages, 16, /(Impairment|Permanent partial disability):[\s\S]*?\.\s/)}</blockquote>
            <figcaption className="mt-3 text-sm font-semibold text-ink">{label}: the IME's rating (page 18)</figcaption>
            <blockquote className="mt-2 border-l-2 border-ai pl-3 font-mono text-[13px] text-ink-2">{line(pages, 18, /3\. [\s\S]*?\.\s*\n4/).replace(/ 4$/, '')}</blockquote>
          </figure>
        ))}
      </div>
    </div>
  );
}

function ScorecardTab({ ctx }) {
  const { packet, read, facts, ai } = ctx;
  const s = scoreCode(packet.pages, read);
  const rows = [
    { label: 'Dates of service', note: 'code, through OCR errors', tp: s.date, fp: 0, fn: s.total - s.date },
    { label: 'Page types', note: 'code', tp: s.type, fp: 0, fn: s.total - s.type },
    { label: 'Duplicates', note: 'code', tp: s.dup, fp: read.filter((r) => r.duplicateOf).length - s.dup, fn: s.dupExpected - s.dup },
  ];
  if (ai.status === 'ready') {
    const t = (pick) => {
      const r = { tp: 0, fp: 0, fn: 0 };
      for (const p of packet.pages) {
        const want = !!pick(p.key);
        const got = !!pick(facts[p.n] || {});
        if (want && got) r.tp++;
        else if (got) r.fp++;
        else if (want) r.fn++;
      }
      return r;
    };
    rows.push({ label: 'Work restrictions', note: 'Claude', ...t((x) => x.restriction) });
    rows.push({ label: 'Medical opinions', note: 'Claude', ...t((x) => x.opinion) });
    rows.push({ label: 'Review flags', note: 'Claude', ...t((x) => x.flag) });
  }
  return (
    <div className="space-y-4">
      <p className="prose-measure text-[15px] text-ink-2">Every page was checked by hand before any model read it. In an engagement the same check runs on a sample of your own files, and again after every change.</p>
      {ai.status !== 'ready' && <Notice tone="caution" title="The AI step didn't run on this copy of the site">Only the code steps are scored. {ai.reason}</Notice>}
      <ScoreTable caption="Records scorecard" rows={rows} />
      {s.misses.length > 0 && <ul className="text-sm text-pen">{s.misses.map((m) => <li key={m}>{m}</li>)}</ul>}
    </div>
  );
}

const HOW = [
  ['Read the text', 'Code', 'Scanned pages go through OCR, which reports a confidence for each page. In this demo the OCR step is simulated: the pages are written as text, with typical scan errors left in.'],
  ['Sort and date every page', 'Code', 'Page type from the document title, the date of service read through OCR errors, the provider, any date of injury, and duplicates found by comparing the text.'],
  ['Pull the facts', 'Claude', 'One pass over the packet returns, for each page, a short clinical summary, any restriction, any opinion on causation, MMI or rating, and the exact quote behind it, in a fixed format.'],
  ['Check the result', 'Code', 'Conflicting injury dates, records from before the injury, hard-to-read pages, and duplicates go to the review queue alongside anything the reading step flagged.'],
  ['A person confirms', 'Reviewer', 'Every fact links to its page. Low-confidence items are checked first, and accuracy is measured against a hand-checked sample.'],
];

export default function RecordsDemo() {
  const [st, set] = useParamState({ state: 'ks', tab: 'chronology', page: '1' }, { state: ['ks', 'mo'], tab: TABS.map((t) => t.id) });
  const packet = PACKETS.find((p) => p.key === st.state);
  const [ai, fetchLive] = useSampleRun('/api/records', packet.key, RECORDED);
  const [showKey, setShowKey] = useState(false);
  const { read, queue, ms } = useMemo(() => runPipeline(packet.pages, CLAIMANT.doi), [packet]);
  const facts = useMemo(() => factsFor(packet, ai, showKey), [packet, ai, showKey]);
  const ctx = { packet, read, queue, facts, ai, state: st.state };
  const openPage = (n) => set({ tab: 'pages', page: String(n) });
  const providers = new Set(read.filter((r) => !['Billing', 'Correspondence', 'Employer report'].includes(r.type)).map((r) => r.provider.org)).size;
  const flags = Object.values(facts).filter((f) => f.flag).length;

  let aiStage = { status: 'waiting', detail: 'Waiting' };
  if (ai.status === 'loading') aiStage = { status: 'running', detail: 'Reading 20 pages…' };
  if (ai.status === 'ready') aiStage = { status: 'done', detail: `${ai.data.claude.pages.length} pages read in ${ai.data.claude.elapsedS.toFixed(1)}s` };
  if (ai.status === 'offline') aiStage = { status: 'offline', detail: showKey ? 'Offline here. Showing the answer key instead.' : 'Offline on this copy of the site.' };

  return (
    <div className="pb-20">
      <SEO
        title="Medical Records to Chronology Demo"
        description="A synthetic workers' compensation medical packet turned into a chronology, in Kansas or Missouri terms: every fact linked to its page, a review queue, and accuracy against a hand-checked key."
        canonical="/records"
      />
      <DemoIntro title="Twenty pages of medical records, turned into a chronology you can check">
        <p>
          A synthetic workers' comp packet for a fictional claimant: a knee injury at a warehouse, surgery, therapy, a final rating, and a defense
          IME. Some pages are rough scans, one is handwritten, one is a duplicate, and one date is wrong. Pick the state and see what comes out.
        </p>
      </DemoIntro>

      <section className="wrap">
        <SamplePicker label="State" samples={PACKETS} value={st.state} onChange={(k) => set({ state: k })} meta={(p) => `${p.pages.length} pages · claim ${STATES[p.state].claim}`} />
      </section>

      <section className="wrap mt-8" aria-label="Pipeline summary">
        <div className="rounded-md border border-rule bg-panel">
          <div className="flex flex-col gap-1 border-b border-rule px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="font-serif text-lg font-semibold text-ink">{CLAIMANT.name}, right knee, injured {fmtIso(CLAIMANT.doi)}</p>
            <p className="text-sm text-muted">{CLAIMANT.employer} · {STATES[st.state].venue}</p>
          </div>
          <div className="grid grid-cols-1 gap-6 px-5 py-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Pipeline
              label="Records pipeline"
              stages={[
                { title: 'Sort and date pages', who: 'code', status: 'done', detail: (() => { const k = read.filter((r) => r.date?.fixed).length; return `20 pages in ${Math.max(ms, 0.1).toFixed(1)} ms; ${k} date${k === 1 ? '' : 's'} read through OCR errors`; })() },
                { title: 'Pull the facts', who: 'Claude', ...aiStage },
                { title: 'Check the result', who: 'code', status: 'done', detail: `${queue.length} items for review: conflicts, duplicates, rough scans, prior records` },
                { title: 'Confirm', who: 'person', status: 'waiting', detail: `${queue.length + flags} items in the review queue` },
              ]}
            />
            <div className="lg:border-l lg:border-rule lg:pl-6">
              <Figures items={[{ label: 'Pages', value: 20 }, { label: 'Providers', value: providers }, { label: 'To review', value: queue.length + flags, tone: 'caution' }, { label: 'Duplicates', value: read.filter((r) => r.duplicateOf).length }]} />
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {ai.status === 'offline' && (
            <Notice tone="caution" title="Showing the code steps only"
              action={<button type="button" onClick={() => setShowKey((v) => !v)} className="button-line shrink-0 px-3 py-1.5 text-sm">{showKey ? 'Hide answer key' : 'Show the answer key'}</button>}>
              {ai.reason} The summaries, restrictions and opinions can be shown from the hand-checked answer key instead.
            </Notice>
          )}
          <RunNote ai={ai} onRerun={fetchLive} />
        </div>
      </section>

      <section className="wrap mt-10">
        <DemoTabs tabs={TABS} value={st.tab} onChange={(id) => set({ tab: id })}>
          {st.tab === 'chronology' && <ChronologyTab ctx={ctx} openPage={openPage} />}
          {st.tab === 'pages' && <PagesTab ctx={ctx} pageN={Number(st.page) || 1} setPage={(n) => set({ page: String(n) })} />}
          {st.tab === 'queue' && <QueueTab key={st.state} ctx={ctx} openPage={openPage} />}
          {st.tab === 'states' && <StatesTab state={st.state} />}
          {st.tab === 'scorecard' && <ScorecardTab ctx={ctx} />}
          {st.tab === 'how' && (
            <ol className="max-w-3xl space-y-5">
              {HOW.map(([t, who, body], i) => (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="num font-mono text-pen">{i + 1}</span>
                  <div><p className="font-semibold text-ink">{t} <span className="font-normal text-muted">· {who}</span></p><p className="mt-1 text-[15px] text-ink-2">{body}</p></div>
                </li>
              ))}
              <li className="grid grid-cols-[2rem_1fr] gap-3">
                <span />
                <p className="text-[15px] text-ink-2">Real records carry protected health information. Hosting, vendor agreements, access and retention are agreed with your compliance team before any are processed, which is why this demo takes no uploads.</p>
              </li>
            </ol>
          )}
        </DemoTabs>
      </section>

      <ClosingCTA question="Want chronologies like this out of your own claim files, with every fact traceable to its page?" service="document-intelligence" />
    </div>
  );
}
