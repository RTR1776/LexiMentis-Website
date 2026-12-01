import React from 'react';
import SEO from '../components/SEO';
import { SAMPLES } from '../billreview/samples.mjs';
import { useReview } from '../components/billreview/useReview';
import { Pipeline, Tally } from '../components/billreview/ReviewSummary';
import { fmt } from '../components/billreview/bits';
import { ClosingCTA, DemoIntro, DemoTabs, Notice, RunNote, SamplePicker, useParamState } from '../components/demo/kit';
import ReviewTab from '../components/billreview/ReviewTab';
import GuidelinesTab from '../components/billreview/GuidelinesTab';
import ScorecardTab from '../components/billreview/ScorecardTab';
import HowItWorksTab from '../components/billreview/HowItWorksTab';
import TryYourOwnTab from '../components/billreview/TryYourOwnTab';

const TABS = [
  { id: 'review', label: 'Review' },
  { id: 'guidelines', label: 'Guidelines' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'how', label: 'How it works' },
  { id: 'yours', label: 'Try your own invoice' },
];

const VIEWS = [
  { id: 'payer', label: "Payer's reviewer", hint: 'Cut what the guidelines do not allow, and write the reduction letter.' },
  { id: 'firm', label: 'Law firm, before sending', hint: 'Find what the payer will cut, fix it first, and send a clean invoice.' },
];

export default function BillReviewDemo() {
  const [state, set] = useParamState(
    { invoice: SAMPLES[0].key, tab: 'review', view: 'payer' },
    { invoice: SAMPLES.map((s) => s.key), tab: TABS.map((t) => t.id), view: VIEWS.map((v) => v.id) }
  );
  const base = useReview(state.invoice);
  const firm = state.view === 'firm';
  const review = { ...base, firm };
  const { sample, ai, money, code } = review;

  const injection = code.screen.length > 0;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'LexiMentis legal bill review demo',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: 'Legal invoice review against carrier billing guidelines: code checks for rates, math, caps, and UTBMS codes; Claude for judgment calls; human approval.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  return (
    <div className="pb-20">
      <SEO
        title="Legal Bill Review Demo"
        description="Run an AI legal bill review on a sample insurance defense invoice: rate, math, cap, and UTBMS checks in code, judgment calls by Claude, and a scorecard against the answer key."
        canonical="/bill-review"
        schema={schema}
      />

      <DemoIntro title="Legal bill review, run on a real pipeline">
        <p>
          Pick a sample invoice. Code checks the math and the rules, Claude makes the judgment calls a carrier's auditor would, and you decide
          what sticks. The carriers, firms, and people are fictional; the review is not.
        </p>
      </DemoIntro>

      <section className="wrap">
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <span className="text-sm font-semibold text-ink">Review as</span>
          <div role="radiogroup" aria-label="Review as" className="inline-flex rounded-md border border-rule bg-panel p-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={state.view === v.id}
                onClick={() => set({ view: v.id })}
                className={`rounded px-3 py-1.5 text-sm font-semibold ${state.view === v.id ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <span className="text-sm text-ink-2">{VIEWS.find((v) => v.id === state.view).hint}</span>
        </div>

        <SamplePicker
          label="Sample invoice"
          samples={SAMPLES}
          value={state.invoice}
          onChange={(k) => set({ invoice: k })}
          meta={(s) => `${s.entries.length} entries · ${fmt(s.entries.reduce((a, e) => a + e.amount, 0))}`}
        />
      </section>

      <section className="wrap mt-8" aria-label="Review summary">
        <div className="rounded-md border border-rule bg-panel">
          <div className="border-b border-rule px-5 py-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="font-serif text-lg font-semibold text-ink">{sample.engagement.matter}</p>
              <p className="text-sm text-muted">
                {sample.engagement.counsel} to {sample.engagement.payer} · claim {sample.engagement.claim}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 px-5 py-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Pipeline review={review} />
            <div className="lg:border-l lg:border-rule lg:pl-6">
              <Tally review={review} />
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {injection && (
            <Notice tone="danger" title="Instructions to the reviewer were found inside a time entry">
              {code.screen.map((f) => f.entry_id).join(', ')} contains text telling an AI reviewer to approve the invoice. It was treated as data,
              the review kept going, and the entry was routed to a person.
            </Notice>
          )}
          {money.whole_invoice_held && (
            <Notice tone="caution" title="The whole invoice is held">
              A narrative discloses incident findings or personal information. The payer returns the invoice for redaction before paying any of it.
            </Notice>
          )}
          {ai.status === 'offline' && (
            <Notice
              tone="caution"
              title="Showing the code checks only"
              action={
                <button type="button" onClick={() => review.setShowKey((v) => !v)} className="button-line shrink-0 px-3 py-1.5 text-sm">
                  {review.showKey ? 'Hide answer key' : 'Show the answer key'}
                </button>
              }
            >
              {ai.reason} The judgment calls can be shown from the human-labeled answer key instead.
            </Notice>
          )}
          <RunNote ai={ai} onRerun={review.fetchLive} />
          {ai.status === 'ready' && ai.data.claude.notes?.length > 0 && <p className="text-sm text-muted">Reviewer note: {ai.data.claude.notes[0]}</p>}
          <p className="text-sm text-muted">
            The samples are seeded heavily so every issue type shows up. Real invoices usually run 3 to 6% in reductions.
          </p>
        </div>
      </section>

      <section className="wrap mt-10">
        <DemoTabs tabs={TABS} value={state.tab} onChange={(id) => set({ tab: id })}>
          {state.tab === 'review' && <ReviewTab review={review} />}
          {state.tab === 'guidelines' && <GuidelinesTab review={review} />}
          {state.tab === 'scorecard' && <ScorecardTab review={review} />}
          {state.tab === 'how' && <HowItWorksTab review={review} />}
          {state.tab === 'yours' && <TryYourOwnTab />}
        </DemoTabs>
      </section>

      <ClosingCTA
        question={firm ? 'Want every invoice checked against the payer\'s rules before it goes out?' : 'Want to see what this would have caught on your own invoices?'}
        service="legal-bill-review"
      />
    </div>
  );
}
