import React from 'react';
import { Link } from 'react-router-dom';
import { fmt } from './bits';

const steps = [
  {
    title: 'Read the invoice',
    who: 'Code',
    body: 'LEDES 1998B or a CSV export from the billing system. Every line keeps its timekeeper, class, UTBMS codes, hours, rate, and narrative.',
  },
  {
    title: 'Check everything with one right answer',
    who: 'Code',
    body: 'Rates against the rate card, arithmetic, 0.1-hour increments, the daily cap, travel at 50%, research hours, valid codes, and duplicates. The numbers come straight from the guidelines document, so when the carrier changes a rate, the check changes with it.',
  },
  {
    title: 'Screen for hidden instructions',
    who: 'Code',
    body: 'A narrative is data, never a command. A pattern screen flags text aimed at an AI reviewer before the model sees it, and the model is told to report the same thing independently.',
  },
  {
    title: 'Make the judgment calls',
    who: 'Claude',
    body: 'Vague narratives, block billing, clerical work, staffing, internal conferences, onboarding, and code mismatches. Batches run in parallel with a fixed output schema: an issue type, a guideline section, a plain explanation, a suggested fix that never invents facts, and a confidence level.',
  },
  {
    title: 'A person decides',
    who: 'Reviewer',
    body: 'Exact checks and high-confidence calls can be accepted in one click. Medium and low confidence go to a person. Nothing is sent, paid, or reduced automatically.',
  },
  {
    title: 'Measure it',
    who: 'Code',
    body: 'Every run is scored against an answer key of entries your reviewers already decided. A drop in recall after a prompt or model change blocks the release.',
  },
];

export default function HowItWorksTab({ review }) {
  const cost = review.ai.status === 'ready' ? review.ai.data.cost : null;
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <ol className="space-y-6">
        {steps.map((s, i) => (
          <li key={s.title} className="grid grid-cols-[2rem_1fr] gap-3">
            <span className="font-serif text-2xl leading-none text-pen">{i + 1}</span>
            <div>
              <h3 className="font-sans text-[17px] font-semibold text-ink">
                {s.title} <span className="font-normal text-muted">· {s.who}</span>
              </h3>
              <p className="mt-1 prose-measure text-[15px] text-ink-2">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <aside className="space-y-6">
        <section className="border-t border-ink/40 pt-3">
          <h3 className="text-lg text-ink">What a run costs</h3>
          {cost ? (
            <p className="mt-2 text-[15px] text-ink-2">
              This review used {cost.input_tokens.toLocaleString()} input and {cost.output_tokens.toLocaleString()} output tokens on {cost.model_label}:
              about <span className="num font-mono text-ink">{fmt(cost.usd)}</span> for {review.sample.entries.length} entries.
              Reviews don't need to be instant, so the Batch API halves that to about <span className="num font-mono text-ink">{fmt(cost.usd_batch_api)}</span>.
            </p>
          ) : (
            <p className="mt-2 text-[15px] text-ink-2">The AI step didn't run here, so there's no cost to show for this invoice. Typical reviews cost cents per invoice.</p>
          )}
        </section>
        <section className="border-t border-ink/40 pt-3">
          <h3 className="text-lg text-ink">Guardrails</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink-2">
            <li>Read-only. It drafts suggestions; it can't pay, reduce, or send anything.</li>
            <li>Every finding cites a guideline section, and rewrites use [brackets] for anything missing.</li>
            <li>Invoice text is treated as data and screened for injected instructions twice.</li>
            <li>Client data stays in an environment agreed with your security team.</li>
          </ul>
        </section>
        <section className="border-t border-ink/40 pt-3">
          <h3 className="text-lg text-ink">With your invoices</h3>
          <p className="mt-2 text-[15px] text-ink-2">
            A pilot runs your guidelines and a few months of real invoices through this pipeline, scores it against what your reviewers actually
            cut, and shows the dollars it would have caught.
          </p>
          <Link to="/book?service=legal-bill-review" className="link-ink mt-3 inline-block">Talk about a pilot</Link>
        </section>
      </aside>
    </div>
  );
}
