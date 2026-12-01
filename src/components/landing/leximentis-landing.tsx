import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import './leximentis-landing.css';
import { useTheme } from '../../context/ThemeContext';
import Tagline from '../common/Tagline';
import SEO from '../SEO';
import ServiceCard from '../services/ServiceCard';
import services from '../../data/services';

// Every figure here comes from L.J.'s resume; keep it that way.
const credentials = [
  { value: '20+ yrs', label: 'Litigation, legal operations, and legal AI' },
  { value: '$500M+', label: 'Annual legal bills under review at AIG' },
  { value: '3% → 6%+', label: 'Invoice review savings raised at AIG' },
  { value: 'J.D.', label: 'Washington University in St. Louis' },
];

const LexiMentisLanding = () => {
  const { darkMode } = useTheme();

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'LexiMentis LLC',
    url: 'https://www.leximentis.com',
    description: 'Legal AI and legal operations consulting for legal departments, insurers, and claims organizations.',
    founder: { '@type': 'Person', name: 'L.J. Cox' },
    address: { '@type': 'PostalAddress', addressLocality: 'Olathe', addressRegion: 'KS', addressCountry: 'US' },
    areaServed: 'US',
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900">
      <SEO
        title="Legal AI & Legal Operations Consulting"
        description="LexiMentis builds practical legal AI systems and fixes legal spend and operations for legal departments, insurers, and claims organizations."
        canonical="/"
        schema={orgSchema}
      />

      {/* Hero */}
      <section className="flex min-h-[85vh] flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-28">
        <div className="animate-fadeIn flex w-full max-w-4xl flex-col items-center">
          <div className="mb-8 w-full" style={{ maxWidth: '900px', transform: 'translateX(55px)' }}>
            <img
              src="/LexiMentis-Logo.svg"
              alt="LexiMentis"
              className={`h-auto w-full ${darkMode ? 'leximentis-logo-dark' : ''}`}
            />
          </div>
          <div className="mb-8 w-full">
            <Tagline variant="default" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-3 text-base font-semibold text-white shadow-lg transition-all duration-300 hover:from-primary-600 hover:to-primary-700 hover:shadow-xl sm:text-lg"
            >
              Explore services
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              to="/book"
              className="inline-flex items-center justify-center rounded-lg border-2 border-secondary-800 px-8 py-3 text-base font-semibold text-secondary-900 transition hover:bg-secondary-800 hover:text-white dark:border-neutral-200 dark:text-white dark:hover:bg-white dark:hover:text-secondary-900 sm:text-lg"
            >
              <CalendarDays className="mr-2 h-5 w-5" aria-hidden="true" />
              Book a consultation
            </Link>
          </div>
        </div>
      </section>

      {/* Credentials */}
      <section className="bg-accent-800 py-10 text-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 md:grid-cols-4">
          {credentials.map((c) => (
            <div key={c.label} className="text-center">
              <dt className="sr-only">{c.label}</dt>
              <dd className="font-serif text-3xl font-bold">{c.value}</dd>
              <dd className="mt-1 text-sm text-accent-100">{c.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Services */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-secondary-900 dark:text-white md:text-4xl">What LexiMentis does</h2>
            <p className="text-lg text-secondary-600 dark:text-neutral-300">
              Most legal AI advice comes from technologists who have never reviewed a legal bill or tried a case.
              LexiMentis pairs two decades inside litigation and legal operations with hands-on AI engineering.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </div>
        </div>
      </section>

      {/* Showcase */}
      <section className="bg-white py-20 dark:bg-secondary-800">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">Showcase</p>
            <h2 className="mb-4 text-3xl font-bold text-secondary-900 dark:text-white">A workers' compensation AI assistant</h2>
            <p className="mb-6 text-secondary-600 dark:text-neutral-300">
              An example of the kind of system LexiMentis builds: document analysis, form handling, and jurisdiction-aware
              guidance for Kansas and Missouri workers' compensation, built on the Model Context Protocol.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/demo" className="btn btn-primary">Try the demo</Link>
              <Link to="/how-it-works" className="btn btn-secondary">How it works</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 dark:border-secondary-700 dark:bg-secondary-900">
            <ul className="space-y-4 text-secondary-700 dark:text-neutral-300">
              <li><span className="font-semibold text-secondary-900 dark:text-white">Grounded answers.</span> Responses come from the case file, with sources.</li>
              <li><span className="font-semibold text-secondary-900 dark:text-white">Structured extraction.</span> Medical and claim details pulled into usable fields.</li>
              <li><span className="font-semibold text-secondary-900 dark:text-white">Human in the loop.</span> The attorney or adjuster reviews and decides.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="mb-4 text-3xl font-bold text-secondary-900 dark:text-white">Have a problem worth solving?</h2>
          <p className="mb-8 text-lg text-secondary-600 dark:text-neutral-300">
            Book a free 30-minute call. You'll get a candid read on whether AI or a process change will actually pay off.
          </p>
          <Link to="/book" className="btn btn-primary inline-flex items-center text-lg">
            <CalendarDays className="mr-2 h-5 w-5" aria-hidden="true" />
            Book a consultation
          </Link>
        </div>
      </section>

      <style>{`
        .leximentis-logo-dark { filter: brightness(0) invert(1); }
      `}</style>
    </div>
  );
};

export default LexiMentisLanding;
