import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../SEO';
import MarkedInvoice from './MarkedInvoice';
import services from '../../data/services';
import profilePic from '../../assets/profilePic.jpg';

// Every figure here is from L.J.'s resume; keep it that way.
const RECORD = [
  {
    where: 'AIG',
    when: '2007 to 2022',
    what: 'Legal auditor, then Director of Legal Invoice Review. Directed review of $500M+ in legal bills a year and raised savings from 3% to over 6%.',
  },
  {
    where: 'EMC Insurance',
    when: '2022 to 2024',
    what: 'Ran claims legal spend for 500+ law firms and $50M+ a year. Took invoice review savings from under 1% to over 4%.',
  },
  {
    where: 'SigmaSight',
    when: 'Legal AI',
    what: 'Principal Legal AI Engineer. Built production agentic LLM systems that process thousands of insurance defense files.',
  },
  {
    where: 'Litigation practice',
    when: '2000 to 2007',
    what: 'Shook, Hardy & Bacon, then Rasmussen, Willis, Dickey & Moore: product liability and asbestos defense, including two tobacco trials. J.D., Washington University.',
  },
];

const BY_CODE = [
  'Rates above the rate card',
  'Arithmetic and 0.1-hour increments',
  'Daily hour caps',
  'Travel above 50%',
  'Research past the approved hours',
  'Missing or invalid UTBMS codes',
  'Duplicate entries',
];

const BY_AI = [
  'Vague narratives',
  'Block billing',
  'Clerical work billed as legal work',
  'Two attorneys at one deposition',
  'Internal conferences',
  'New-timekeeper file review',
  "Codes that don't match the work",
  'Instructions hidden for an AI reviewer',
];

const LexiMentisLanding: React.FC = () => {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'LexiMentis LLC',
    url: 'https://www.leximentis.com',
    description: 'Legal bill review and legal AI consulting for insurers, legal departments, and law firms.',
    founder: { '@type': 'Person', name: 'L.J. Cox', jobTitle: 'Legal AI engineer and legal operations consultant' },
    address: { '@type': 'PostalAddress', addressLocality: 'Olathe', addressRegion: 'KS', addressCountry: 'US' },
    areaServed: 'US',
  };

  return (
    <div>
      <SEO
        title="Legal Bill Review & Legal AI"
        description="Fifteen years auditing legal bills for AIG, now building the AI that does the first pass. Legal bill review, legal AI systems, and AI setup for small firms."
        canonical="/"
        schema={orgSchema}
      />

      {/* Hero */}
      <section className="wrap grid grid-cols-1 items-center gap-12 pb-16 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:pb-24">
        <div>
          <h1 className="text-[2.6rem] leading-[1.05] text-ink sm:text-6xl">
            Fifteen years cutting legal bills for an insurer. Now I build the AI that does the first pass.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-2">
            LexiMentis reviews outside counsel invoices against your billing guidelines, with code for the math and Claude for the judgment
            calls, and builds legal AI that claims and legal teams can actually audit.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/bill-review" className="button-ink">Try the bill review demo</Link>
            <Link to="/book" className="link-ink">Book a call with L.J.</Link>
          </div>
        </div>
        <MarkedInvoice />
      </section>

      {/* Record */}
      <section className="border-y border-rule bg-panel">
        <div className="wrap py-14">
          <h2 className="max-w-2xl text-3xl text-ink">Where the judgment comes from</h2>
          <ol className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {RECORD.map((r) => (
              <li key={r.where} className="border-t-2 border-ink pt-3">
                <p className="font-serif text-xl font-semibold text-ink">{r.where}</p>
                <p className="text-sm text-muted">{r.when}</p>
                <p className="mt-2 text-[15px] text-ink-2">{r.what}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What gets cut */}
      <section className="wrap py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="text-3xl text-ink sm:text-4xl">What a carrier's auditor cuts, and who catches it</h2>
            <p className="mt-4 max-w-md text-lg text-ink-2">
              Anything with one right answer goes to code, so it's exact every time. Anything that takes judgment goes to Claude, with a
              guideline citation on every call. A person approves every cut.
            </p>
            <Link to="/bill-review" className="button-line mt-6">Run it on a sample invoice</Link>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <h3 className="border-b border-rule pb-2 font-sans text-base font-semibold text-code">Checked by code</h3>
              <ul className="mt-3 space-y-2 text-[15px] text-ink-2">
                {BY_CODE.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="border-b border-rule pb-2 font-sans text-base font-semibold text-ai">Judged by Claude</h3>
              <ul className="mt-3 space-y-2 text-[15px] text-ink-2">
                {BY_AI.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="wrap pb-20">
        <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
          <h2 className="text-3xl text-ink">Services</h2>
          <Link to="/services" className="link-ink text-sm">All services</Link>
        </div>
        <ul>
          {services.map((s) => (
            <li key={s.slug} className="border-b border-rule">
              <Link
                to={`/services/${s.slug}`}
                className="group grid grid-cols-1 gap-1 py-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)_6.5rem] sm:items-baseline sm:gap-8"
              >
                <span className="font-serif text-xl font-semibold text-ink group-hover:underline group-hover:decoration-pen group-hover:decoration-2 group-hover:underline-offset-4">
                  {s.shortTitle}
                </span>
                <span className="text-[15px] text-ink-2">{s.summary}</span>
                <span className="hidden text-right text-sm font-semibold text-ink-2 group-hover:text-ink sm:block">{s.demo ? 'See the demo' : 'Details'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Kansas City small firms */}
      <section className="bg-band text-white">
        <div className="wrap grid grid-cols-1 gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-3xl text-white">For small law firms and insurance agencies around Kansas City</h2>
            <p className="mt-4 max-w-lg text-lg text-white/75">
              Training is free and everywhere. What small offices need is someone to set it up safely and make it stick.
            </p>
          </div>
          <div>
            <ul className="space-y-4 text-[15px] text-white/85">
              <li><span className="font-semibold text-white">A working setup in about 30 days.</span> Claude or Copilot configured for your office, with a written policy on client information.</li>
              <li><span className="font-semibold text-white">Three automations built with you.</span> Intake summaries, first-draft correspondence, renewal and claims follow-up, or whatever eats your week.</li>
              <li><span className="font-semibold text-white">Someone who knows privilege.</span> A former litigator, not a generalist, which matters when client files are involved.</li>
            </ul>
            <Link to="/services/ai-setup-small-firms" className="mt-6 inline-flex rounded-md border border-white/40 px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-white/10">
              How the setup works
            </Link>
          </div>
        </div>
      </section>

      {/* About + CTA */}
      <section className="wrap py-20">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[12rem_minmax(0,1fr)]">
          <img src={profilePic} alt="L.J. Cox" className="h-48 w-48 rounded-md object-cover" />
          <div>
            <h2 className="text-2xl text-ink">L.J. Cox</h2>
            <p className="mt-2 max-w-2xl text-lg text-ink-2">
              I've sat on the carrier's side of the desk deciding which entries get paid, and I've built the AI systems that read defense
              files at scale. LexiMentis puts the two together: AI that makes the calls a good auditor would, and shows its work.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              <Link to="/book" className="button-ink">Book a call</Link>
              <Link to="/about" className="link-ink self-center">More about L.J.</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LexiMentisLanding;
