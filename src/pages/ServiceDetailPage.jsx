import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import ServiceIcon from '../components/services/ServiceIcon';
import ServiceCard from '../components/services/ServiceCard';
import services, { getServiceBySlug } from '../data/services';
import NotFoundPage from './NotFoundPage';

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);

  if (!service) return <NotFoundPage />;

  const others = services.filter((s) => s.slug !== service.slug).slice(0, 3);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.metaDescription,
    provider: { '@type': 'Organization', name: 'LexiMentis LLC', url: 'https://www.leximentis.com' },
    areaServed: 'US',
  };

  const faqSchema = service.faqs?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: service.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      }
    : null;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-secondary-900">
      <SEO
        title={service.shortTitle}
        description={service.metaDescription}
        canonical={`/services/${service.slug}`}
        schema={faqSchema ? [schema, faqSchema] : schema}
      />

      {/* Hero */}
      <section className="bg-gradient-to-br from-accent-800 to-accent-900 pb-16 pt-32 text-white dark:to-secondary-900">
        <div className="mx-auto max-w-4xl px-6">
          <Link to="/services" className="mb-6 flex w-fit items-center text-accent-100 hover:text-white">
            <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
            All services
          </Link>
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-white/10">
            <ServiceIcon name={service.icon} className="h-7 w-7" />
          </div>
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">{service.title}</h1>
          <p className="mb-8 text-xl text-accent-100">{service.heroSubheading}</p>
          <Link to={`/book?service=${service.slug}`} className="btn btn-primary inline-flex items-center">
            <CalendarDays className="mr-2 h-5 w-5" aria-hidden="true" />
            Discuss this with L.J.
          </Link>
        </div>
      </section>

      {/* Overview + problems */}
      <section className="bg-white py-16 dark:bg-secondary-800">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 px-6 md:grid-cols-5">
          <div className="md:col-span-3">
            <h2 className="mb-4 text-2xl font-bold text-secondary-900 dark:text-white">Overview</h2>
            <p className="text-lg leading-relaxed text-secondary-700 dark:text-neutral-300">{service.overview}</p>
          </div>
          <aside className="rounded-xl bg-neutral-100 p-6 dark:bg-secondary-700 md:col-span-2">
            <h2 className="mb-4 text-lg font-bold text-secondary-900 dark:text-white">Sound familiar?</h2>
            <ul className="space-y-3">
              {service.problems.map((p) => (
                <li key={p} className="flex text-secondary-700 dark:text-neutral-300">
                  <span className="mr-2 mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary-500" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* Deliverables */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="mb-8 text-2xl font-bold text-secondary-900 dark:text-white">What you get</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {service.deliverables.map((d) => (
              <div key={d.title} className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
                <h3 className="mb-2 flex items-center text-lg font-bold text-secondary-900 dark:text-white">
                  <CheckCircle2 className="mr-2 h-5 w-5 flex-shrink-0 text-primary-500" aria-hidden="true" />
                  {d.title}
                </h3>
                <p className="text-secondary-600 dark:text-neutral-300">{d.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Track record */}
      {service.proof?.length > 0 && (
        <section className="bg-accent-800 py-16 text-white">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="mb-2 text-2xl font-bold">Relevant track record</h2>
            <p className="mb-8 text-accent-100">From L.J. Cox's current and prior roles.</p>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {service.proof.map((p) => (
                <li key={p} className="rounded-lg bg-white/10 p-4">{p}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQs */}
      {service.faqs?.length > 0 && (
        <section className="bg-white py-16 dark:bg-secondary-800">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="mb-8 text-2xl font-bold text-secondary-900 dark:text-white">Common questions</h2>
            <div className="divide-y divide-neutral-200 dark:divide-secondary-700">
              {service.faqs.map((f) => (
                <details key={f.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold text-secondary-900 dark:text-white">
                    {f.question}
                    <span className="ml-4 text-primary-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 text-secondary-600 dark:text-neutral-300">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA + related */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-16 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 p-10 text-center text-white">
            <h2 className="mb-3 text-3xl font-bold">Not sure where to start?</h2>
            <p className="mx-auto mb-6 max-w-2xl text-primary-50">
              A free 30-minute call is enough to tell whether this is worth pursuing, and what a first phase would look like.
            </p>
            <Link
              to={`/book?service=${service.slug}`}
              className="inline-flex items-center rounded-md bg-white px-6 py-3 font-semibold text-primary-700 transition hover:bg-primary-50"
            >
              <CalendarDays className="mr-2 h-5 w-5" aria-hidden="true" />
              Book a consultation
            </Link>
          </div>

          <h2 className="mb-6 text-2xl font-bold text-secondary-900 dark:text-white">Other services</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {others.map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServiceDetailPage;
