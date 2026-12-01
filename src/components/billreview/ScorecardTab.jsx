import React from 'react';
import { ISSUE_LABELS } from '../../billreview/rulebooks.mjs';
import { Notice } from './bits';

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);

const Headline = ({ title, who, agg, note, text }) => (
  <div className="border-t border-ink/40 pt-3">
    <p className="text-sm text-ink-2">{title} <span className="text-muted">· {who}</span></p>
    {text ? (
      <p className="mt-1 font-serif text-3xl text-ink">{text}</p>
    ) : agg ? (
      <p className="mt-1 font-serif text-3xl text-ink">
        {agg.tp} of {agg.tp + agg.fn} caught
        <span className="ml-2 font-sans text-base text-ink-2">
          {agg.fp} false flag{agg.fp === 1 ? '' : 's'}
        </span>
      </p>
    ) : (
      <p className="mt-1 font-serif text-2xl text-muted">Not run here</p>
    )}
    {note && <p className="mt-1 text-sm text-muted">{note}</p>}
  </div>
);

export default function ScorecardTab({ review }) {
  const { scorecard: s, ai, sample, rulebook } = review;
  const aiRan = ai.status === 'ready';
  const rows = s.by_type.filter((r) => r.expected || r.fp);
  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <h3 className="text-xl text-ink">Scored against the answer key</h3>
        <p className="mt-1 text-[15px] text-ink-2">
          Each sample invoice was seeded with known problems and labeled entry by entry, the way a carrier's reviewer would. This
          compares every finding on screen to those labels. In a real engagement the answer key is a few hundred entries your own
          reviewers already decided, and the score reruns on every prompt or model change.
        </p>
      </div>

      {!aiRan && (
        <Notice tone="caution" title="The AI step didn't run on this copy of the site">
          Only the code checks are scored below. {ai.reason}
        </Notice>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Headline title="Code checks" who="rates, math, caps, codes" agg={s.rules} />
        <Headline title="Judgment calls" who="Claude" agg={aiRan ? s.judgment : null} />
        <Headline
          title="Clean entries"
          who={`${s.clean_entries} with no issues`}
          text={`${s.clean_entries - s.clean_entries_flagged.length} of ${s.clean_entries} left alone`}
          note={s.clean_entries_flagged.length ? `Flagged anyway: ${s.clean_entries_flagged.join(', ')}` : 'None flagged by mistake.'}
        />
      </div>

      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[40rem] text-[15px]">
          <caption className="sr-only">Results by issue type for {sample.title}</caption>
          <thead>
            <tr className="border-b border-rule text-left text-xs text-muted">
              <th className="px-4 py-2 font-semibold">Issue</th>
              <th className="px-4 py-2 font-semibold">Checked by</th>
              <th className="px-4 py-2 text-right font-semibold">In key</th>
              <th className="px-4 py-2 text-right font-semibold">Caught</th>
              <th className="px-4 py-2 text-right font-semibold">Missed</th>
              <th className="px-4 py-2 text-right font-semibold">False flags</th>
              <th className="px-4 py-2 text-right font-semibold">Recall</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const judged = !rulebook.ruleTypes.includes(r.issue_type) && r.issue_type !== 'PROMPT_INJECTION';
              const skip = judged && !aiRan;
              return (
                <tr key={r.issue_type} className="border-b border-rule last:border-0">
                  <td className="px-4 py-2 text-ink">{r.label}</td>
                  <td className="px-4 py-2 text-ink-2">{r.checked_by}</td>
                  <td className="num px-4 py-2 text-right font-mono">{r.expected}</td>
                  <td className="num px-4 py-2 text-right font-mono text-ledger">{skip ? '–' : r.tp}</td>
                  <td className={`num px-4 py-2 text-right font-mono ${r.fn && !skip ? 'text-pen' : ''}`}>{skip ? '–' : r.fn}</td>
                  <td className={`num px-4 py-2 text-right font-mono ${r.fp ? 'text-caution' : ''}`}>{skip ? '–' : r.fp}</td>
                  <td className="num px-4 py-2 text-right font-mono">{skip ? 'not run' : pct(r.recall)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {aiRan && (s.misses.length > 0 || s.extras.length > 0) && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section>
            <h4 className="font-sans text-base font-semibold text-ink">Missed</h4>
            {s.misses.length ? (
              <ul className="mt-2 space-y-1 text-[15px] text-ink-2">
                {s.misses.map((m) => <li key={`${m.entry_id}${m.issue_type}`}><span className="font-mono text-pen">{m.entry_id}</span> {ISSUE_LABELS[m.issue_type]}</li>)}
              </ul>
            ) : <p className="mt-2 text-ink-2">Nothing.</p>}
          </section>
          <section>
            <h4 className="font-sans text-base font-semibold text-ink">Flagged but not in the key</h4>
            {s.extras.length ? (
              <ul className="mt-2 space-y-1 text-[15px] text-ink-2">
                {s.extras.map((m) => <li key={`${m.entry_id}${m.issue_type}`}><span className="font-mono text-caution">{m.entry_id}</span> {ISSUE_LABELS[m.issue_type]}</li>)}
              </ul>
            ) : <p className="mt-2 text-ink-2">Nothing.</p>}
            <p className="mt-2 text-sm text-muted">Some of these are judgment calls a second reviewer could reasonably make. Open the entry and decide.</p>
          </section>
        </div>
      )}
    </div>
  );
}
