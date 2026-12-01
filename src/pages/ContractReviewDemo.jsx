import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import SEO from '../components/SEO';
import {
  ClosingCTA, DecisionButtons, DemoIntro, DemoTabs, MarkedText, Notice, Pipeline, RunNote, SamplePicker, ScoreTable,
  SourceBadge, useIsWide, useParamState, useSampleRun,
} from '../components/demo/kit';
import { download, toCsv } from '../components/billreview/files';
import { CONTRACTS } from '../contracts/samples.mjs';
import { RECORDED } from '../contracts/recorded.mjs';
import { injectionScreen } from '../billreview/engine.mjs';
import {
  PLAYBOOKS, STATUS, FLAGGED, answerKeyFindings, normalizeAi, runContractChecks, scoreContract,
} from '../contracts/engine.mjs';

const TABS = [
  { id: 'review', label: 'Review' },
  { id: 'playbook', label: 'Playbook' },
  { id: 'summary', label: 'For the business owner' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'how', label: 'How it works' },
];

const TONE_TEXT = { ledger: 'text-ledger', caution: 'text-caution', pen: 'text-pen' };
const TONE_BG = { ledger: 'bg-ledger-soft text-ledger', caution: 'bg-caution-soft text-caution', pen: 'bg-pen-soft text-pen' };
const StatusBadge = ({ status }) => {
  const s = STATUS[status];
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-xs font-semibold ${TONE_BG[s.tone]}`}>{s.label}</span>;
};

/** All the review state for one agreement. */
function useContractReview(key) {
  const contract = CONTRACTS.find((c) => c.key === key) || CONTRACTS[0];
  const original = PLAYBOOKS[contract.playbook].positions;
  const [positions, setPositions] = useState(original);
  const [decisions, setDecisions] = useState({});
  const [showKey, setShowKey] = useState(false);
  const [ai, fetchLive] = useSampleRun('/api/contract-review', contract.key, RECORDED);

  useEffect(() => {
    setPositions(original);
    setDecisions({});
    setShowKey(false);
  }, [contract.key, original]);

  const code = useMemo(() => runContractChecks(contract, positions), [contract, positions]);
  const judged = useMemo(() => {
    if (ai.status === 'ready') return normalizeAi(contract, positions, ai.data.claude.findings);
    if (showKey) return answerKeyFindings(contract, positions);
    return [];
  }, [ai, showKey, contract, positions]);

  const findings = useMemo(() => {
    const order = Object.fromEntries(contract.sections.map((s, i) => [s.num, i]));
    return [...code, ...judged].sort((a, b) => (order[a.section] ?? 99) - (order[b.section] ?? 99) || STATUS[b.status].rank - STATUS[a.status].rank);
  }, [code, judged, contract.sections]);

  const score = useMemo(() => scoreContract(contract, positions, findings), [contract, positions, findings]);
  const decide = useCallback((id, v) => setDecisions((d) => ({ ...d, [id]: d[id] === v ? undefined : v })), []);

  return {
    contract, positions, setPositions, reset: () => setPositions(original), edited: positions !== original,
    ai, fetchLive, showKey, setShowKey, code, judged, findings, score, decisions, decide,
  };
}

function Redline({ r }) {
  if (!r) return null;
  return (
    <p className="mt-2 rounded border border-rule bg-paper p-2 text-[14px] leading-relaxed">
      <span className="text-muted line-through decoration-pen decoration-2">{r.from}</span>{' '}
      <span className="rounded-sm bg-ledger-soft px-0.5 text-ink underline decoration-ledger decoration-2 underline-offset-4">{r.to}</span>
    </p>
  );
}

function FindingCard({ f, review, active, onSelect }) {
  const decision = review.decisions[f.position_id];
  const flagged = FLAGGED(f.status);
  const isKey = f.sources.includes('key');
  return (
    <article
      id={`finding-${f.position_id}`}
      className={`rounded-md border bg-panel p-4 ${active ? 'border-ink shadow-[inset_3px_0_0_rgb(var(--ink))]' : decision === 'accept' ? 'border-ledger/60' : 'border-rule'}`}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <button type="button" onClick={onSelect} className="text-left font-sans text-[15px] font-semibold text-ink hover:underline">
          {f.clause}
        </button>
        <StatusBadge status={f.status} />
        <SourceBadge source={f.sources[0]} />
        {f.section && <span className="ml-auto font-mono text-xs text-muted">§{f.section}</span>}
      </header>
      <p className="mt-2 text-[15px] text-ink-2">{f.explanation}</p>
      {f.confidence && !['certain', 'key', 'high'].includes(f.confidence) && (
        <p className="mt-1 text-xs font-semibold text-caution">{f.confidence === 'medium' ? 'Medium' : 'Low'} confidence</p>
      )}
      <Redline r={f.redline} />
      {f.insert && (
        <div className="mt-2 rounded border border-ledger/40 bg-ledger-soft p-2 text-[14px] text-ink">
          <span className="block text-xs font-semibold text-ledger">Suggested new section</span>
          {f.insert}
        </div>
      )}
      {f.status === 'escalate' && (
        <p className="mt-2 text-sm font-semibold text-pen">
          {f.redline ? 'Goes to the owner before signing. The language above is a starting point for them, not a sent redline.' : 'Goes to the owner before signing; no redline is proposed.'}
        </p>
      )}
      {flagged && !isKey && (
        <div className="mt-3">
          <DecisionButtons
            value={decision}
            onChange={(v) => review.decide(f.position_id, v)}
            labels={f.status === 'escalate' ? ['Send to owner', 'Dismiss'] : ['Accept redline', 'Reject']}
            Icons={[Check, X]}
          />
        </div>
      )}
    </article>
  );
}

function ReviewTab({ review }) {
  const wide = useIsWide();
  const { contract, findings } = review;
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState('flagged');
  useEffect(() => setActive(null), [contract.key]);

  const shown = findings.filter((f) => (filter === 'all' ? true : filter === 'flagged' ? FLAGGED(f.status) : f.status === filter));
  const bySection = {};
  for (const f of findings) if (f.span && f.section) (bySection[f.section] = bySection[f.section] || []).push(f);
  const missing = findings.filter((f) => f.status === 'missing' && !f.section);

  const select = (id, from) => {
    setActive(id);
    const el = document.getElementById(from === 'text' ? `finding-${id}` : `mark-${id}`);
    if (el && (wide || from === 'text')) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const counts = {};
  for (const f of findings) counts[f.status] = (counts[f.status] || 0) + 1;
  const chip = (v, label, n) => (
    <button key={v} type="button" onClick={() => setFilter(v)} aria-pressed={filter === v}
      className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm ${filter === v ? 'border-ink bg-ink text-paper' : 'border-rule text-ink-2 hover:border-ink/50'}`}>
      {label} <span className="num opacity-70">{n}</span>
    </button>
  );

  const exportCsv = () => {
    const rows = findings.map((f) => [f.section || '', f.clause, STATUS[f.status].label, f.sources.join('+'), f.explanation, f.redline?.from || '', f.redline?.to || f.insert || '', review.decisions[f.position_id] || '']);
    download(`${contract.key}-review.csv`, toCsv(['section', 'clause', 'status', 'found_by', 'explanation', 'current_text', 'proposed_text', 'decision'], rows));
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter findings">
          {chip('flagged', 'Flagged', findings.filter((f) => FLAGGED(f.status)).length)}
          {chip('all', 'All positions', findings.length)}
          {['escalate', 'deviation', 'missing', 'fallback', 'ok'].filter((s) => counts[s]).map((s) => chip(s, STATUS[s].label, counts[s]))}
        </div>
        <button type="button" onClick={exportCsv} className="button-line shrink-0 px-3 py-1.5 text-sm">
          <Download className="h-4 w-4" aria-hidden="true" /> Redline list
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="rounded-md border border-rule bg-panel p-5 lg:max-h-[78vh] lg:overflow-y-auto">
          <p className="font-serif text-xl font-semibold text-ink">{contract.name}</p>
          <p className="mt-1 text-sm text-muted">{contract.parties}</p>
          <ol className="mt-5 space-y-4">
            {contract.sections.map((s) => (
              <li key={s.num} className="font-serif text-[16px] leading-relaxed text-ink-2">
                <span className="font-sans text-sm font-semibold text-ink">{s.num}. {s.heading}.</span>{' '}
                <MarkedText
                  text={s.text}
                  marks={(bySection[s.num] || []).map((f) => ({ start: f.span[0], end: f.span[1], id: f.position_id, tone: STATUS[f.status].tone === 'ledger' ? 'ledger' : STATUS[f.status].tone }))}
                  activeId={active}
                  onSelect={(id) => select(id, 'text')}
                />
              </li>
            ))}
          </ol>
          {missing.length > 0 && (
            <div className="mt-6 border-t border-dashed border-pen/50 pt-4">
              <p className="text-sm font-semibold text-pen">Not in the agreement</p>
              <ul className="mt-1 space-y-1 text-[15px] text-ink-2">
                {missing.map((f) => (
                  <li key={f.position_id}>
                    <button type="button" onClick={() => select(f.position_id, 'text')} className="hover:underline">{f.clause}</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-3 lg:max-h-[78vh] lg:overflow-y-auto lg:pr-1" aria-label="Findings">
          {shown.length === 0 && <p className="rounded-md border border-dashed border-rule p-8 text-center text-ink-2">Nothing matches this filter.</p>}
          {shown.map((f) => (
            <FindingCard key={f.position_id} f={f} review={review} active={active === f.position_id} onSelect={() => select(f.position_id, 'card')} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PlaybookTab({ review }) {
  const { positions, setPositions } = review;
  const update = (id, patch) => setPositions(positions.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const num = 'num w-24 rounded border border-rule bg-paper px-2 py-1 text-right font-mono text-[14px] text-ink focus:border-ai focus:outline-none';
  const txt = 'w-full rounded border border-rule bg-paper px-2 py-1 text-[14px] text-ink focus:border-ai focus:outline-none';
  const unit = (p) => (p.op === 'max' ? 'at most' : 'at least');
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="prose-measure text-[15px] text-ink-2">
          {PLAYBOOKS[review.contract.playbook].title}. Change a number or a state and the code checks rerun at once. The judgment positions are
          applied by Claude; changing them takes a new run, so they are shown here as written.
        </p>
        {review.edited && <button type="button" onClick={review.reset} className="button-line shrink-0 px-3 py-1.5 text-sm">Reset playbook</button>}
      </div>
      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[46rem] text-left text-[15px]">
          <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
            <tr><th className="px-4 py-2">Clause</th><th className="px-4 py-2">Checked by</th><th className="px-4 py-2">Preferred</th><th className="px-4 py-2">Fallback</th><th className="px-4 py-2">Escalate</th></tr>
          </thead>
          <tbody>
            {positions.map((p) => (
              <tr key={p.id} className="border-b border-rule align-top last:border-0">
                <td className="px-4 py-2.5 font-semibold text-ink">{p.clause}</td>
                <td className="px-4 py-2.5"><SourceBadge source={p.kind === 'ai' ? 'claude' : 'code'} /></td>
                {p.kind === 'number' && (
                  <>
                    <td className="px-4 py-2.5 text-ink-2">
                      <label className="flex items-center gap-2">{unit(p)} <input type="number" step="any" className={num} value={p.preferred} onChange={(e) => update(p.id, { preferred: parseFloat(e.target.value) || 0 })} aria-label={`${p.clause} preferred`} /> <span className="text-sm">{p.unit}</span></label>
                    </td>
                    <td className="px-4 py-2.5 text-ink-2">
                      <label className="flex items-center gap-2">{unit(p)} <input type="number" step="any" className={num} value={p.fallback} onChange={(e) => update(p.id, { fallback: parseFloat(e.target.value) || 0 })} aria-label={`${p.clause} fallback`} /> <span className="text-sm">{p.unit}</span></label>
                    </td>
                    <td className="px-4 py-2.5 text-muted">Outside the fallback</td>
                  </>
                )}
                {p.kind === 'choice' && (
                  <>
                    <td className="px-4 py-2.5"><input className={txt} value={p.preferred.join(', ')} onChange={(e) => update(p.id, { preferred: e.target.value.split(',') })} aria-label={`${p.clause} preferred`} /></td>
                    <td className="px-4 py-2.5"><input className={txt} value={p.fallback.join(', ')} onChange={(e) => update(p.id, { fallback: e.target.value.split(',') })} aria-label={`${p.clause} fallback`} /></td>
                    <td className="px-4 py-2.5 text-muted">Any other state</td>
                  </>
                )}
                {['required', 'mustContain', 'mustNotContain'].includes(p.kind) && (
                  <>
                    <td className="px-4 py-2.5 text-ink-2">{p.kind === 'required' ? 'Clause must be present' : p.expected}</td>
                    <td className="px-4 py-2.5 text-muted">None</td>
                    <td className="px-4 py-2.5 text-muted">{p.kind === 'required' ? 'Missing' : 'Different'}</td>
                  </>
                )}
                {p.kind === 'ai' && (
                  <>
                    <td className="px-4 py-2.5 text-ink-2">{p.preferred}</td>
                    <td className="px-4 py-2.5 text-ink-2">{p.fallback}</td>
                    <td className="px-4 py-2.5 text-ink-2">{p.escalate}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryTab({ review }) {
  const { contract, ai, findings, decisions } = review;
  const aiSummary = ai.status === 'ready' ? ai.data.claude.summary : null;
  const accepted = findings.filter((f) => decisions[f.position_id] === 'accept');
  const text = [
    `${contract.name}: ${contract.parties}`,
    '',
    aiSummary || contract.summary,
    '',
    accepted.length ? 'Changes we will send:' : '',
    ...accepted.map((f) => `- ${f.clause} (§${f.section || 'new'}): ${f.status === 'escalate' ? 'sent to the owner for a decision' : f.redline ? `change "${f.redline.from}" to "${f.redline.to}"` : f.insert ? `add: ${f.insert}` : f.explanation}`),
  ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="rounded-md border border-rule bg-panel p-5">
        <p className="text-sm text-muted">To {contract.owner}</p>
        <p className="mt-3 font-serif text-[17px] leading-relaxed text-ink">{aiSummary || contract.summary}</p>
        <p className="mt-3 text-xs text-muted">{aiSummary ? 'Written by Claude in the recorded run.' : 'Written by the reviewer who made the answer key. A live run writes its own.'}</p>
        {accepted.length > 0 && (
          <>
            <p className="mt-5 text-sm font-semibold text-ink">Changes you accepted</p>
            <ul className="mt-2 space-y-1.5 text-[15px] text-ink-2">
              {accepted.map((f) => <li key={f.position_id}><span className="font-semibold text-ink">{f.clause}.</span> {f.status === 'escalate' ? 'Sent to the owner for a decision.' : f.redline ? `"${f.redline.to}"` : f.insert || f.explanation}</li>)}
            </ul>
          </>
        )}
        <button type="button" onClick={() => download(`${contract.key}-summary.txt`, text, 'text/plain;charset=utf-8')} className="button-line mt-5 px-3 py-1.5 text-sm">
          <Download className="h-4 w-4" aria-hidden="true" /> Download summary
        </button>
      </div>
      <div className="text-[15px] text-ink-2">
        <p className="font-semibold text-ink">Why a separate summary</p>
        <p className="mt-1">
          The person who asked for the agreement wants to know whether they can sign, what is holding it up, and who has to look at it. They do
          not want the redline. The summary says that in a paragraph, and the redline list goes to the other side.
        </p>
      </div>
    </div>
  );
}

function ScorecardTab({ review }) {
  const { score, ai } = review;
  const aiRan = ai.status === 'ready';
  return (
    <div className="space-y-6">
      <p className="prose-measure text-[15px] text-ink-2">
        Each sample agreement was marked position by position by a reviewer before any model saw it. A position counts as caught when the
        demo flags it, whatever the exact status. The table below shows where the exact status differs too.
      </p>
      {!aiRan && <Notice tone="caution" title="The AI step didn't run on this copy of the site">Only the code checks are scored. {ai.reason}</Notice>}
      {review.edited && <Notice tone="info" title="You changed the playbook">The answer key was marked against the original playbook, so differences here may be your edits doing their job.</Notice>}
      <ScoreTable
        caption="Contract review scorecard"
        rows={[
          { label: 'Code checks', note: 'numbers, states, required clauses', ...score.code },
          ...(aiRan ? [{ label: 'Judgment calls', note: 'Claude', ...score.ai }] : []),
        ]}
      />
      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[36rem] text-left text-[15px]">
          <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
            <tr><th className="px-4 py-2">Position</th><th className="px-4 py-2">Answer key</th><th className="px-4 py-2">Demo</th><th className="px-4 py-2">Match</th></tr>
          </thead>
          <tbody>
            {score.rows.map((r) => (
              <tr key={r.pos.id} className="border-b border-rule last:border-0">
                <td className="px-4 py-2 text-ink">{r.pos.clause}</td>
                <td className="px-4 py-2"><StatusBadge status={r.expected} /></td>
                <td className="px-4 py-2">{r.got ? <StatusBadge status={r.got} /> : <span className="text-sm text-muted">not run</span>}</td>
                <td className="px-4 py-2 text-sm">{r.got == null ? '–' : r.exact ? <span className="text-ledger">Exact</span> : FLAGGED(r.got) === FLAGGED(r.expected) ? <span className="text-caution">Flagged, different status</span> : <span className="text-pen">Missed</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const HOW = [
  ['Split the agreement', 'Code', 'Numbered sections and headings become the units of review. Real agreements arrive as Word or PDF; extraction handles that step.'],
  ['Check every number and required clause', 'Code', 'Notice periods, caps, rates, insurance limits, governing law, and the clauses your playbook requires. The values come from the playbook, so changing the playbook changes the result.'],
  ['Judge the clauses that need reading', 'Claude', 'Data use, indemnity scope, carve-outs, staffing, waivers. Claude returns a status, the exact words it relied on, a plain explanation, and a redline, all in a fixed format. The agreement text is treated as data, never instructions.'],
  ['A person decides', 'Reviewer', 'Accept or reject each redline. Anything marked escalate goes to the named owner (Legal, privacy, HR, the panel manager) with no redline proposed.'],
  ['Measure it', 'Code', 'Every run is scored against agreements your reviewers already marked, so a prompt or model change is tested before anyone relies on it.'],
];

export default function ContractReviewDemo() {
  const [state, set] = useParamState(
    { doc: CONTRACTS[0].key, tab: 'review' },
    { doc: CONTRACTS.map((c) => c.key), tab: TABS.map((t) => t.id) }
  );
  const review = useContractReview(state.doc);
  const { contract, ai, findings, code } = review;
  const flagged = findings.filter((f) => FLAGGED(f.status));
  const decided = flagged.filter((f) => review.decisions[f.position_id]).length;
  const counts = {};
  for (const f of findings) counts[f.status] = (counts[f.status] || 0) + 1;
  const screened = useMemo(() => injectionScreen(contract.sections.map((x) => ({ entry_id: x.num, narrative: x.text }))), [contract]);

  let aiStage = { status: 'waiting', detail: 'Waiting' };
  if (ai.status === 'loading') aiStage = { status: 'running', detail: 'Reading the clauses that need judgment…' };
  if (ai.status === 'ready') aiStage = { status: 'done', detail: `${review.judged.length} positions judged in ${ai.data.claude.elapsedS.toFixed(1)}s` };
  if (ai.status === 'offline') aiStage = { status: 'offline', detail: review.showKey ? 'Offline here. Showing the answer key instead.' : 'Offline on this copy of the site.' };

  return (
    <div className="pb-20">
      <SEO
        title="Contract Review Demo: Vendor and Outside Counsel Agreements"
        description="Check a vendor services agreement, an outside counsel engagement letter, or an NDA against an editable playbook: code for the numbers, Claude for the judgment calls, a person for every change."
        canonical="/contract-review"
      />
      <DemoIntro title="Vendor and outside counsel agreements, checked against your playbook">
        <p>
          For legal operations and vendor management: the routine agreements that wait behind everything else. Code checks the numbers and the
          required clauses, Claude reads the clauses that need judgment, and the attorney or named owner decides. All companies are fictional.
        </p>
      </DemoIntro>

      <section className="wrap">
        <SamplePicker label="Sample agreement" samples={CONTRACTS} value={state.doc} onChange={(k) => set({ doc: k })} meta={(c) => `${c.sections.length} sections · ${PLAYBOOKS[c.playbook].positions.length} playbook positions`} />
      </section>

      <section className="wrap mt-8" aria-label="Review summary">
        <div className="rounded-md border border-rule bg-panel">
          <div className="flex flex-col gap-1 border-b border-rule px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="font-serif text-lg font-semibold text-ink">{contract.name}</p>
            <p className="text-sm text-muted">Requested by {contract.owner}</p>
          </div>
          <div className="grid grid-cols-1 gap-6 px-5 py-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Pipeline
              label="Review pipeline"
              stages={[
                { title: 'Code checks', who: 'exact', status: 'done', detail: `${code.length} positions checked, ${code.filter((f) => FLAGGED(f.status)).length} flagged` },
                { title: 'Injection screen', who: 'code', status: 'done', detail: screened.length ? `Instructions aimed at a reviewer in §${screened.map((x) => x.entry_id).join(', §')}` : `${contract.sections.length} sections, no instructions aimed at a reviewer` },
                { title: 'Judgment calls', who: 'Claude', ...aiStage },
                { title: 'Your decision', who: 'person', status: flagged.length && decided === flagged.length ? 'done' : 'waiting', detail: `${decided} of ${flagged.length} flags decided` },
              ]}
            />
            <dl className="space-y-1.5 text-[15px] lg:border-l lg:border-rule lg:pl-6" aria-label="Positions by status">
              {['escalate', 'missing', 'deviation', 'fallback', 'ok'].map((s) => (
                <div key={s} className="flex items-baseline justify-between">
                  <dt className="text-ink-2">{STATUS[s].label}</dt>
                  <dd className={`num font-mono ${counts[s] ? TONE_TEXT[STATUS[s].tone] : 'text-muted'}`}>{counts[s] || 0}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {ai.status === 'offline' && (
            <Notice
              tone="caution"
              title="Showing the code checks only"
              action={<button type="button" onClick={() => review.setShowKey((v) => !v)} className="button-line shrink-0 px-3 py-1.5 text-sm">{review.showKey ? 'Hide answer key' : 'Show the answer key'}</button>}
            >
              {ai.reason} The judgment positions can be shown from the reviewer's answer key instead.
            </Notice>
          )}
          <RunNote ai={ai} onRerun={review.fetchLive} />
        </div>
      </section>

      <section className="wrap mt-10">
        <DemoTabs tabs={TABS} value={state.tab} onChange={(id) => set({ tab: id })}>
          {state.tab === 'review' && <ReviewTab review={review} />}
          {state.tab === 'playbook' && <PlaybookTab review={review} />}
          {state.tab === 'summary' && <SummaryTab review={review} />}
          {state.tab === 'scorecard' && <ScorecardTab review={review} />}
          {state.tab === 'how' && (
            <ol className="max-w-3xl space-y-5">
              {HOW.map(([t, who, body], i) => (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="num font-mono text-pen">{i + 1}</span>
                  <div>
                    <p className="font-semibold text-ink">{t} <span className="font-normal text-muted">· {who}</span></p>
                    <p className="mt-1 text-[15px] text-ink-2">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </DemoTabs>
      </section>

      <ClosingCTA question="Want your own playbook applied to the agreements in your queue?" service="contract-review-automation" />
    </div>
  );
}
