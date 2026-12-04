import React, { useEffect, useMemo, useState } from 'react';
import { Check, Download, FileText, X } from 'lucide-react';
import { ISSUE_LABELS, UTBMS_NAMES } from '../../billreview/rulebooks.mjs';
import { Cite, Confidence, SourceBadge, fmt, fmtHours } from './bits';
import { findingKey } from './useReview';
import { download, toCsv } from './files';
import { useIsWide } from '../demo/kit';
import LetterDialog from './LetterDialog';

const EDITABLE = ['rewrite', 'split', 'redact', 'recode', 'escalate'];

function FindingCard({ f, review }) {
  const k = findingKey(f);
  const decision = review.decisions[k];
  const imp = review.impact[k] || {};
  const suggestion = review.edits[k] ?? f.suggested_narrative;
  const isKey = f.sources.length === 1 && f.sources[0] === 'key';

  let effect = null;
  if (imp.wholeInvoice) effect = <span className="text-caution">Holds the whole invoice until redacted</span>;
  else if (imp.held) effect = <span className="text-caution">Line held until corrected</span>;
  else if (imp.cut > 0) effect = <span className="num font-mono text-pen">{review.firm ? 'At risk ' : ''}-{fmt(imp.cut)}</span>;
  else if (f.issue_type === 'PROMPT_INJECTION') effect = <span className="text-pen">Sent to a person</span>;
  else effect = <span className="text-muted">No dollar change</span>;

  return (
    <article className={`rounded-md border bg-panel p-4 ${decision === 'accept' ? 'border-ledger/60' : decision === 'reject' ? 'border-rule opacity-70' : 'border-rule'}`}>
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h4 className="font-sans text-[15px] font-semibold text-ink">{ISSUE_LABELS[f.issue_type] || f.issue_type}</h4>
        <Cite refText={f.guideline_ref} />
        <span className="flex gap-1">{f.sources.map((s) => <SourceBadge key={s} source={s} />)}</span>
        <span className="ml-auto text-sm">{effect}</span>
      </header>
      <p className="mt-2 text-[15px] text-ink-2">{f.explanation}</p>
      <div className="mt-1"><Confidence value={f.confidence} /></div>

      {!isKey && suggestion && (
        <div className="mt-3">
          <label className="mb-1 block text-xs font-semibold text-muted" htmlFor={`sug-${k}`}>
            {EDITABLE.includes(f.action) ? 'Suggested fix (you can edit it)' : 'Suggested fix'}
          </label>
          {EDITABLE.includes(f.action) ? (
            <textarea
              id={`sug-${k}`}
              value={suggestion}
              onChange={(e) => review.editSuggestion(f, e.target.value)}
              rows={Math.min(6, Math.max(2, suggestion.split('\n').length + 1))}
              className="w-full resize-y rounded border border-rule bg-paper p-2 font-mono text-[13px] text-ink focus:border-ai focus:outline-none"
            />
          ) : (
            <p id={`sug-${k}`} className="rounded border border-rule bg-paper p-2 font-mono text-[13px] text-ink">{suggestion}</p>
          )}
        </div>
      )}

      {!isKey && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            aria-pressed={decision === 'accept'}
            onClick={() => review.decide(f, 'accept')}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-sm font-semibold ${decision === 'accept' ? 'border-ledger bg-ledger text-paper' : 'border-rule text-ink hover:border-ledger'}`}
          >
            <Check className="h-4 w-4" aria-hidden="true" /> {review.firm ? 'Fix it' : 'Accept'}
          </button>
          <button
            type="button"
            aria-pressed={decision === 'reject'}
            onClick={() => review.decide(f, 'reject')}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-sm font-semibold ${decision === 'reject' ? 'border-ink-2 bg-ink-2 text-paper' : 'border-rule text-ink hover:border-ink-2'}`}
          >
            <X className="h-4 w-4" aria-hidden="true" /> {review.firm ? 'Leave as is' : 'Reject'}
          </button>
        </div>
      )}
    </article>
  );
}

function EntryDetail({ entry, findings, review }) {
  const codeName = (c) => (UTBMS_NAMES[c] ? `${c} · ${UTBMS_NAMES[c]}` : c);
  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-sm text-muted">{entry.entry_id} · {entry.date}</p>
        <p className="mt-1 text-lg font-semibold text-ink">{entry.timekeeper} <span className="font-normal text-ink-2">· {entry.role}</span></p>
        <dl className="mt-2 grid grid-cols-3 gap-2 text-sm">
          <div><dt className="text-muted">Hours</dt><dd className="num font-mono text-ink">{fmtHours(entry.hours)}</dd></div>
          <div><dt className="text-muted">Rate</dt><dd className="num font-mono text-ink">{fmt(entry.rate)}</dd></div>
          <div><dt className="text-muted">Amount</dt><dd className="num font-mono text-ink">{fmt(entry.amount)}</dd></div>
        </dl>
        <p className="mt-2 text-sm text-muted">
          {codeName(entry.task_code)}
          {entry.activity_code ? ` / ${codeName(entry.activity_code)}` : ''}
        </p>
        <blockquote className="mt-3 border-l-2 border-rule pl-3 text-[15px] text-ink">{entry.narrative}</blockquote>
      </div>
      {findings.length ? (
        findings.map((f) => <FindingCard key={findingKey(f)} f={f} review={review} />)
      ) : (
        <p className="rounded-md border border-ledger/40 bg-ledger-soft px-4 py-3 text-[15px] text-ink">
          No issues. This entry names the task, its subject, and its purpose, and the numbers check out.
        </p>
      )}
    </div>
  );
}

function EntryRow({ entry, findings, review, selected, onSelect }) {
  const perEntry = review.money.per_entry[entry.entry_id] || 0;
  const held = review.money.held_lines.includes(entry.entry_id);
  const flagged = findings.length > 0;
  const allDecided = flagged && findings.every((f) => review.decisions[findingKey(f)]);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-expanded={selected}
      className={`group grid w-full grid-cols-[4.5rem_1fr_auto] items-start gap-x-3 border-b border-rule px-3 py-3 text-left sm:grid-cols-[4.5rem_6.5rem_1fr_auto] ${
        selected ? 'bg-ai-soft' : 'hover:bg-ink/[0.03]'
      }`}
    >
      <span className={`relative font-mono text-[13px] ${flagged ? 'text-pen' : 'text-muted'}`}>
        {flagged && <span className="absolute -left-3 top-0 h-full w-0.5 bg-pen" aria-hidden="true" />}
        {entry.entry_id}
      </span>
      <span className="hidden text-sm text-ink-2 sm:block">
        {entry.timekeeper}
        <span className="block text-xs text-muted">{entry.date}</span>
      </span>
      <span className="min-w-0">
        <span className={`line-clamp-2 text-[15px] ${flagged ? 'text-ink' : 'text-ink-2'}`}>{entry.narrative}</span>
        {flagged && (
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
            {findings.map((f) => (
              <span key={f.issue_type} className="font-semibold text-pen">
                {ISSUE_LABELS[f.issue_type]}
                {review.decisions[findingKey(f)] === 'accept' && <span className="ml-1 text-ledger">✓</span>}
                {review.decisions[findingKey(f)] === 'reject' && <span className="ml-1 text-muted">(rejected)</span>}
              </span>
            ))}
            {allDecided && <span className="sr-only">All findings decided</span>}
          </span>
        )}
      </span>
      <span className="num text-right font-mono text-[14px]">
        <span className={perEntry > 0 ? 'text-muted line-through decoration-pen decoration-2' : held ? 'text-caution' : 'text-ink'}>{fmt(entry.amount)}</span>
        {perEntry > 0 && <span className="block text-pen">{fmt(entry.amount - perEntry)}</span>}
        {held && perEntry === 0 && <span className="block text-xs text-caution">held</span>}
        <span className="block text-xs text-muted">{fmtHours(entry.hours)} h</span>
      </span>
    </button>
  );
}

export default function ReviewTab({ review }) {
  const wide = useIsWide();
  const { sample, findings } = review;
  const [filter, setFilter] = useState('flagged');
  const [selected, setSelected] = useState(null);
  const [letterOpen, setLetterOpen] = useState(false);

  const byEntry = useMemo(() => {
    const m = {};
    for (const f of findings) (m[f.entry_id] = m[f.entry_id] || []).push(f);
    return m;
  }, [findings]);

  const typeCounts = useMemo(() => {
    const c = {};
    for (const f of findings) c[f.issue_type] = (c[f.issue_type] || 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [findings]);

  const shown = sample.entries.filter((e) => {
    if (filter === 'all') return true;
    if (filter === 'flagged') return byEntry[e.entry_id];
    if (filter === 'clean') return !byEntry[e.entry_id];
    return (byEntry[e.entry_id] || []).some((f) => f.issue_type === filter);
  });

  // Keep a sensible selection on wide screens.
  useEffect(() => {
    setSelected(null);
  }, [sample.key]);
  const activeId = selected ?? (wide ? shown[0]?.entry_id : null);
  const activeEntry = sample.entries.find((e) => e.entry_id === activeId);

  const exportReview = () => {
    const rows = findings.map((f) => {
      const k = findingKey(f);
      const imp = review.impact[k] || {};
      return [f.entry_id, ISSUE_LABELS[f.issue_type], f.guideline_ref, f.sources.join('+'), f.confidence, f.explanation,
        review.edits[k] ?? f.suggested_narrative, imp.cut ? imp.cut.toFixed(2) : '', imp.held ? 'held' : '', review.decisions[k] || 'undecided'];
    });
    download(`${sample.key}-review.csv`, toCsv(['entry_id', 'issue', 'guideline', 'found_by', 'confidence', 'explanation', 'suggested_fix', 'reduction', 'hold', 'decision'], rows));
  };

  const exportCorrected = () => {
    const accepted = findings.filter((f) => review.decisions[findingKey(f)] === 'accept');
    const rows = sample.entries.map((e) => {
      const fs = accepted.filter((f) => f.entry_id === e.entry_id);
      const cut = fs.reduce((a, f) => Math.max(a, review.impact[findingKey(f)]?.cut || 0), 0);
      const rewrite = fs.find((f) => ['rewrite', 'split', 'redact', 'recode', 'escalate'].includes(f.action));
      const removed = fs.some((f) => f.action === 'remove');
      return [e.entry_id, e.date, e.timekeeper, e.role, e.task_code, e.activity_code || '', e.hours, e.rate.toFixed(2), e.amount.toFixed(2),
        (removed ? 0 : e.amount - cut).toFixed(2), rewrite ? review.edits[findingKey(rewrite)] ?? rewrite.suggested_narrative : e.narrative,
        fs.map((f) => ISSUE_LABELS[f.issue_type]).join('; ')];
    });
    download(`${sample.key}-approved.csv`, toCsv(['entry_id', 'date', 'timekeeper', 'role', 'task_code', 'activity_code', 'hours', 'rate', 'billed', 'approved_amount', 'narrative', 'accepted_findings'], rows));
  };

  const chip = (value, label, count) => (
    <button
      key={value}
      type="button"
      onClick={() => setFilter(value)}
      aria-pressed={filter === value}
      className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm ${filter === value ? 'border-ink bg-ink text-paper' : 'border-rule text-ink-2 hover:border-ink/50'}`}
    >
      {label} <span className="num opacity-70">{count}</span>
    </button>
  );

  const flaggedCount = Object.keys(byEntry).length;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter entries">
          {chip('flagged', 'Flagged', flaggedCount)}
          {chip('all', 'All', sample.entries.length)}
          {chip('clean', 'Clean', sample.entries.length - flaggedCount)}
          {typeCounts.map(([t, n]) => chip(t, ISSUE_LABELS[t], n))}
        </div>
        <div className="flex flex-wrap gap-2 [&>button]:whitespace-nowrap">
          <button type="button" onClick={review.acceptConfident} className="button-line px-3 py-1.5 text-sm">
            {review.firm ? 'Fix exact and high-confidence' : 'Accept exact and high-confidence'}
          </button>
          <button type="button" onClick={() => setLetterOpen(true)} className="button-line px-3 py-1.5 text-sm">
            <FileText className="h-4 w-4" aria-hidden="true" /> {review.firm ? 'Pre-bill memo' : 'Reduction letter'}
          </button>
          <button type="button" onClick={exportReview} className="button-line px-3 py-1.5 text-sm" title="Every finding with its decision, as CSV">
            <Download className="h-4 w-4" aria-hidden="true" /> Findings
          </button>
          <button type="button" onClick={exportCorrected} className="button-line px-3 py-1.5 text-sm" title="Each line with the approved amount, as CSV">
            <Download className="h-4 w-4" aria-hidden="true" /> {review.firm ? 'Corrected invoice' : 'Approved invoice'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-md border border-rule bg-panel">
          <div className="hidden grid-cols-[4.5rem_6.5rem_1fr_auto] gap-x-3 border-b border-rule bg-paper px-3 py-2 text-xs font-semibold text-muted sm:grid">
            <span>Entry</span><span>Timekeeper</span><span>Narrative</span><span className="text-right">Amount</span>
          </div>
          {shown.length === 0 && <p className="px-4 py-10 text-center text-ink-2">No entries match this filter.</p>}
          {shown.map((e) => (
            <React.Fragment key={e.entry_id}>
              <EntryRow
                entry={e}
                findings={byEntry[e.entry_id] || []}
                review={review}
                selected={activeId === e.entry_id}
                onSelect={() => setSelected(activeId === e.entry_id && !wide ? '' : e.entry_id)}
              />
              {!wide && activeId === e.entry_id && (
                <div className="border-b border-rule bg-paper px-3 py-4">
                  <EntryDetail entry={e} findings={byEntry[e.entry_id] || []} review={review} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {wide && (
          <aside className="self-start lg:sticky lg:top-24" aria-label="Reviewer notes">
            {activeEntry ? (
              <EntryDetail entry={activeEntry} findings={byEntry[activeEntry.entry_id] || []} review={review} />
            ) : (
              <p className="rounded-md border border-dashed border-rule p-8 text-center text-ink-2">Select an entry to see the reviewer's notes.</p>
            )}
          </aside>
        )}
      </div>
      <LetterDialog open={letterOpen} onClose={() => setLetterOpen(false)} review={review} firm={review.firm} />
    </div>
  );
}
