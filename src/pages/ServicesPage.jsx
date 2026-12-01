import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import services from '../data/services';

const STEPS = [
  { title: 'A 30-minute call', body: 'Free. We talk through the problem, the data, and whether AI or a process change would actually pay off.' },
  { title: 'A short assessment', body: 'Fixed scope and price. It baselines where you are today and names the changes worth making first.' },
  { title: 'Build in phases', body: 'Working systems delivered in pieces you can test against your own work as they arrive.' },
  { title: 'Measure and hand off', body: 'Results compared to the baseline, with documentation and training so your team owns it.' },
];

const ServicesPage = () => (
  <div>
    <SEO
      title="Services"
      description="Legal bill review, legal AI systems, legal operations analytics, document extraction, contract review automation, and AI setup for small law firms and insurance agencies."
      canonical="/services"
    />

    <section className="wrap pb-12 pt-10 sm:pt-16">
      <h1 className="max-w-3xl text-4xl text-ink sm:text-5xl">Services</h1>
      <p className="mt-4 prose-measure text-lg text-ink-2">
        For claims organizations, legal departments, and law firms, plus a fixed-scope setup for small offices around Kansas City.
        Every engagement starts with your own documents and ends with a number you can check.
      </p>
    </section>

    <section className="wrap pb-20">
      <ul className="border-t-2 border-ink">
        {services.map((s) => (
          <li key={s.slug} className="border-b border-rule">
            <Link
              to={`/services/${s.slug}`}
              className="group grid grid-cols-1 gap-2 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-10"
            >
              <span>
                <span className="block font-serif text-2xl font-semibold text-ink group-hover:underline group-hover:decoration-pen group-hover:decoration-2 group-hover:underline-offset-4">
                  {s.title}
                </span>
                {s.demo && <span className="mt-1 block text-sm font-semibold text-pen">{s.demoKind || 'Interactive demo available'}</span>}
              </span>
              <span className="text-[16px] text-ink-2">{s.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>

    <section className="border-t border-rule bg-panel">
      <div className="wrap py-16">
        <h2 className="text-3xl text-ink">How an engagement runs</h2>
        <ol className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((st, i) => (
            <li key={st.title} className="border-t border-rule pt-3">
              <span className="font-serif text-2xl text-pen">{i + 1}</span>
              <h3 className="mt-1 font-sans text-[17px] font-semibold text-ink">{st.title}</h3>
              <p className="mt-1 text-[15px] text-ink-2">{st.body}</p>
            </li>
          ))}
        </ol>
        <Link to="/book" className="button-ink mt-10">Book the first call</Link>
      </div>
    </section>
  </div>
);

export default ServicesPage;
