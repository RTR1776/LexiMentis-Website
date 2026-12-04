import React from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import services, { getServiceBySlug } from '../data/services';
import NotFoundPage from './NotFoundPage';

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);
  if (!service) return <NotFoundPage />;

  const others = services.filter((s) => s.slug !== service.slug);

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      description: service.metaDescription,
      provider: { '@type': 'Organization', name: 'LexiMentis LLC', url: 'https://www.leximentis.com' },
      areaServed: 'US',
    },
    ...(service.faqs?.length
      ? [{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: service.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        }]
      : []),
  ];

  return (
    <div>
      <SEO title={service.shortTitle} description={service.metaDescription} canonical={`/services/${service.slug}`} schema={schema} />

      <section className="wrap pb-12 pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link to="/services" className="hover:text-ink">Services</Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink-2">{service.shortTitle}</span>
        </nav>
        <h1 className="mt-4 max-w-4xl text-4xl text-ink sm:text-5xl">{service.title}</h1>
        <p className="mt-4 prose-measure text-xl text-ink-2">{service.heroSubheading}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link to={`/book?service=${service.slug}`} className="button-ink">Talk it through with L.J.</Link>
          {service.demo && <Link to={service.demo} className="button-line">{service.demoLabel || 'Try the interactive demo'}</Link>}
        </div>
      </section>

      <section className="border-y border-rule bg-panel">
        <div className="wrap grid grid-cols-1 gap-10 py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-2xl text-ink">The work</h2>
            <p className="mt-3 prose-measure text-[17px] leading-relaxed text-ink-2">{service.overview}</p>
          </div>
          <aside>
            <h2 className="text-2xl text-ink">Sound familiar?</h2>
            <ul className="mt-3 space-y-3">
              {service.problems.map((p) => (
                <li key={p} className="border-l-2 border-pen pl-3 text-[15px] text-ink-2">{p}</li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="text-2xl text-ink">What you get</h2>
        <dl className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
          {service.deliverables.map((d) => (
            <div key={d.title} className="border-t border-rule pt-3">
              <dt className="font-sans text-[17px] font-semibold text-ink">{d.title}</dt>
              <dd className="mt-1 text-[15px] text-ink-2">{d.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      {service.proof?.length > 0 && (
        <section className="bg-band text-white">
          <div className="wrap py-14">
            <h2 className="text-2xl text-white">Track record</h2>
            <p className="mt-1 text-white/70">From L.J. Cox's current and prior roles, not client case studies.</p>
            <ul className="mt-6 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
              {service.proof.map((p) => (
                <li key={p} className="border-t border-white/25 pt-3 text-[16px] text-white/90">{p}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {service.faqs?.length > 0 && (
        <section className="wrap py-14">
          <h2 className="text-2xl text-ink">Questions</h2>
          <div className="mt-4 max-w-3xl divide-y divide-rule border-y border-rule">
            {service.faqs.map((f) => (
              <details key={f.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <span className="mt-0.5 font-mono text-pen transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-2 text-[15px] text-ink-2">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="wrap pb-20">
        <div className="flex flex-col gap-4 border-t-2 border-ink pt-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl font-serif text-2xl text-ink">A 30-minute call is enough to tell whether this is worth doing.</p>
          <Link to={`/book?service=${service.slug}`} className="button-ink">Book a call</Link>
        </div>
        <h2 className="mt-14 font-sans text-base font-semibold text-ink">Other services</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {others.map((s) => (
            <li key={s.slug}><Link to={`/services/${s.slug}`} className="link-ink font-normal">{s.shortTitle}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default ServiceDetailPage;
