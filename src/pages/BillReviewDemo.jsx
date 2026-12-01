import React, { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import { SAMPLES } from '../billreview/samples.mjs';
import { useReview } from '../components/billreview/useReview';
import { Pipeline, Tally } from '../components/billreview/ReviewSummary';
import { Notice, fmt } from '../components/billreview/bits';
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

const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (_) {
    return iso;
  }
};

export default function BillReviewDemo() {
  const [params, setParams] = useSearchParams();
  const sampleKey = SAMPLES.some((s) => s.key === params.get('invoice')) ? params.get('invoice') : SAMPLES[0].key;
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'review';
  const review = useReview(sampleKey);
  const { sample, ai, money, code } = review;
  const tabRefs = useRef({});

  const set = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => p.set(k, v));
    setParams(p, { replace: true });
  };

  const onTabKey = (e, i) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    const next = TABS[(i + dir + TABS.length) % TABS.length];
    set({ tab: next.id });
    tabRefs.current[next.id]?.focus();
  };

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

      <section className="wrap pt-10 sm:pt-14">
        <h1 className="max-w-3xl text-4xl text-ink sm:text-5xl">Legal bill review, run on a real pipeline</h1>
        <p className="mt-4 prose-measure text-lg text-ink-2">
          Pick a sample invoice. Code checks the math and the rules, Claude makes the judgment calls a carrier's auditor would, and you decide
          what sticks. The carriers, firms, and people are fictional; the review is not.
        </p>

        <fieldset className="mt-8">
          <legend className="sr-only">Sample invoice</legend>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {SAMPLES.map((s) => {
              const active = s.key === sampleKey;
              const billed = s.entries.reduce((a, e) => a + e.amount, 0);
              return (
                <label
                  key={s.key}
                  className={`relative cursor-pointer rounded-md border p-4 transition-colors ${
                    active ? 'border-ink bg-panel shadow-[inset_0_3px_0_rgb(var(--pen))]' : 'border-rule bg-paper hover:border-ink/40'
                  }`}
                >
                  <input type="radio" name="sample" value={s.key} checked={active} onChange={() => set({ invoice: s.key, tab })} className="sr-only" />
                  <span className="block text-sm text-muted">{s.kind}</span>
                  <span className="mt-0.5 block font-serif text-lg font-semibold text-ink">{s.title}</span>
                  <span className="mt-1 block text-sm text-ink-2">{s.blurb}</span>
                  <span className="num mt-2 block font-mono text-sm text-ink-2">
                    {s.entries.length} entries · {fmt(billed)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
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
          {ai.status === 'ready' && (
            <p className="text-sm text-muted">
              {ai.origin === 'recorded' ? 'Recorded live run' : 'Live run'} on {fmtDate(ai.data.ranAt)} with {ai.data.cost?.model_label || ai.data.model}.{' '}
              {ai.origin === 'recorded' && (
                <button type="button" onClick={review.fetchLive} className="link-ink font-normal">Run it again live</button>
              )}
              {ai.data.claude.notes?.length > 0 && <span className="block">Reviewer note: {ai.data.claude.notes[0]}</span>}
            </p>
          )}
          <p className="text-sm text-muted">
            The samples are seeded heavily so every issue type shows up. Real invoices usually run 3 to 6% in reductions.
          </p>
        </div>
      </section>

      <section className="wrap mt-10">
        <div role="tablist" aria-label="Demo sections" className="-mx-1 flex gap-1 overflow-x-auto border-b border-rule px-1">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => { tabRefs.current[t.id] = el; }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => set({ tab: t.id })}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] font-medium ${
                tab === t.id ? 'border-pen text-ink' : 'border-transparent text-ink-2 hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-6">
          {tab === 'review' && <ReviewTab review={review} />}
          {tab === 'guidelines' && <GuidelinesTab review={review} />}
          {tab === 'scorecard' && <ScorecardTab review={review} />}
          {tab === 'how' && <HowItWorksTab review={review} />}
          {tab === 'yours' && <TryYourOwnTab />}
        </div>
      </section>

      <section className="wrap mt-16">
        <div className="flex flex-col gap-4 border-t border-ink/40 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl font-serif text-2xl text-ink">
            Want to see what this would have caught on your own invoices?
          </p>
          <div className="flex gap-3">
            <Link to="/book?service=legal-bill-review" className="button-ink">Book a call</Link>
            <Link to="/services/legal-bill-review" className="button-line">How engagements work</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
