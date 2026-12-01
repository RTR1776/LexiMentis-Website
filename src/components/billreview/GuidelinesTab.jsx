import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Notice, fmt } from './bits';

export default function GuidelinesTab({ review }) {
  const { guidelines, setGuidelines, resetGuidelines, guidelinesEdited, code, rulebook, ai } = review;
  const r = code.rules;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-xl text-ink">{rulebook.payer} billing guidelines</h3>
            <p className="text-[15px] text-ink-2">Edit the document. The code checks reread it on every keystroke.</p>
          </div>
          {guidelinesEdited && (
            <button type="button" onClick={resetGuidelines} className="button-line px-3 py-1.5 text-sm">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore original
            </button>
          )}
        </div>
        {guidelinesEdited && ai.status === 'ready' && (
          <div className="mb-3">
            <Notice tone="caution" title="Code checks updated">
              The Claude judgment calls on screen were made against the original document. In production, a guideline change reruns
              them and the evaluation set before the new rules go live.
            </Notice>
          </div>
        )}
        <label htmlFor="guidelines" className="sr-only">Billing guidelines</label>
        <textarea
          id="guidelines"
          value={guidelines}
          onChange={(e) => setGuidelines(e.target.value)}
          spellCheck={false}
          className="h-[34rem] w-full resize-y rounded-md border border-rule bg-panel p-4 font-mono text-[13px] leading-relaxed text-ink focus:border-ai focus:outline-none"
        />
      </div>

      <aside className="space-y-6">
        <section>
          <h3 className="text-lg text-ink">What the code read from it</h3>
          <dl className="mt-3 divide-y divide-rule rounded-md border border-rule bg-panel text-[15px]">
            {Object.entries(r.rateCard).map(([role, rate]) => (
              <div key={role} className="flex justify-between px-4 py-2">
                <dt className="text-ink-2">{role}</dt>
                <dd className="num font-mono text-ink">{fmt(rate)}/hr</dd>
              </div>
            ))}
            <div className="flex justify-between px-4 py-2"><dt className="text-ink-2">Daily cap per timekeeper</dt><dd className="num font-mono text-ink">{r.dailyCap.toFixed(1)} hrs</dd></div>
            <div className="flex justify-between px-4 py-2"><dt className="text-ink-2">Travel billed at</dt><dd className="num font-mono text-ink">{Math.round(r.travelPct * 100)}%</dd></div>
            {r.researchCap != null && (
              <div className="flex justify-between px-4 py-2"><dt className="text-ink-2">Research without approval</dt><dd className="num font-mono text-ink">{r.researchCap.toFixed(1)} hrs</dd></div>
            )}
          </dl>
          <p className="mt-2 text-sm text-muted">Try it: change the daily cap or a rate, then check the Review tab and the totals.</p>
        </section>
        <section>
          <h3 className="text-lg text-ink">Who checks what</h3>
          <p className="mt-2 text-[15px] text-ink-2">
            <span className="font-semibold text-code">Code</span> handles anything with one right answer: rates, arithmetic, 0.1-hour increments,
            the daily cap, travel at 50%, research hours, valid UTBMS codes, and exact duplicates.
          </p>
          <p className="mt-2 text-[15px] text-ink-2">
            <span className="font-semibold text-ai">Claude</span> handles what takes judgment: vague narratives, block billing, clerical work,
            staffing, internal conferences, onboarding, and whether the codes fit the work. Each call cites a section of this document.
          </p>
        </section>
      </aside>
    </div>
  );
}
