import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

/** Every service demo, in the order of the services list. */
export const DEMOS = [
  {
    path: '/bill-review',
    service: 'legal-bill-review',
    title: 'Legal bill review',
    kind: 'Demo',
    does: 'Review three sample invoices against carrier guidelines, as the payer or as the law firm before sending.',
    shows: 'Code checks, Claude judgment calls, your decisions, a reduction letter, a scorecard.',
  },
  {
    path: '/analytics',
    service: 'legal-operations-analytics',
    title: 'Legal ops analytics',
    kind: 'Demo',
    does: 'Explore 18 months of a fictional carrier\'s legal spend by firm, matter type and timekeeper.',
    shows: 'Rate creep, staffing mix, cycle time, review savings, and the one-page leadership report.',
  },
  {
    path: '/contract-review',
    service: 'contract-review-automation',
    title: 'Vendor and outside counsel agreements',
    kind: 'Demo',
    does: 'Check a vendor agreement, an outside counsel engagement letter, or an NDA against an editable playbook.',
    shows: 'Clause flags with the playbook line behind each, suggested redlines, and a summary for the business owner.',
  },
  {
    path: '/records',
    service: 'document-intelligence',
    title: 'Medical records to chronology',
    kind: 'Demo',
    does: 'Turn a synthetic workers\' comp medical packet into a chronology, in Kansas or Missouri terms.',
    shows: 'Every fact linked to its page, a low-confidence review queue, and accuracy against an answer key.',
  },
  {
    path: '/ask',
    service: 'legal-ai-systems',
    title: 'Answers from your own documents',
    kind: 'Demo',
    does: 'Ask a fictional carrier\'s claims manual and defense reports a question, and see the passages behind the answer.',
    shows: 'Retrieval, cited answers, a "the documents don\'t say" case, and three setups scored side by side.',
  },
  {
    path: '/small-firms',
    service: 'ai-setup-small-firms',
    title: 'AI setup for a small office',
    kind: 'Walkthrough',
    does: 'Pick a law firm or agency and its busiest work, and see the 30-day setup built around it.',
    shows: 'Three automations with before and after, where client information goes, and a starting AI use policy.',
  },
];

export default function DemosPage({ ready = DEMOS.map((d) => d.path) }) {
  const list = DEMOS.filter((d) => ready.includes(d.path));
  return (
    <div className="pb-20">
      <SEO
        title="Demos"
        description="Working demos of LexiMentis services: legal bill review, legal spend analytics, contract review, medical record chronologies, cited answers from documents, and small-office AI setup."
        canonical="/demos"
      />
      <section className="wrap pt-10 sm:pt-14">
        <h1 className="max-w-3xl text-4xl text-ink sm:text-5xl">See the work before the call</h1>
        <p className="mt-4 prose-measure text-lg text-ink-2">
          Each service has something you can use, not a video. All data is fictional. The code steps run in your browser; the AI steps run only
          on the built-in samples, and every demo is scored against an answer key written by hand.
        </p>
      </section>
      <section className="wrap mt-10">
        <ul className="border-t border-ink/40">
          {list.map((d) => (
            <li key={d.path} className="border-b border-rule">
              <Link to={d.path} className="group grid grid-cols-1 gap-2 py-6 md:grid-cols-[16rem_minmax(0,1fr)_8rem] md:gap-8">
                <span>
                  <span className="block text-sm text-muted">{d.kind}</span>
                  <span className="block font-serif text-xl font-semibold text-ink group-hover:underline group-hover:decoration-pen group-hover:decoration-2 group-hover:underline-offset-4">{d.title}</span>
                </span>
                <span className="text-[15px]">
                  <span className="block text-ink">{d.does}</span>
                  <span className="mt-1 block text-ink-2">{d.shows}</span>
                </span>
                <span className="text-sm font-semibold text-ink-2 group-hover:text-ink md:text-right">Open</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
