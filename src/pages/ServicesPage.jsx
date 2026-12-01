import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import SEO from '../components/SEO';
import ServiceCard from '../components/services/ServiceCard';
import services from '../data/services';

const engagementSteps = [
  {
    title: 'Discovery call',
    description: 'A free 30-minute conversation about your workflows, data, and goals.',
  },
  {
    title: 'Assessment',
    description: 'A short, fixed-scope review that baselines current performance and identifies the highest-value changes.',
  },
  {
    title: 'Build and implement',
    description: 'Working systems, configurations, and reports, delivered in phases you can evaluate along the way.',
  },
  {
    title: 'Measure and hand off',
    description: 'Results measured against the baseline, with documentation and training so your team owns it.',
  },
];

const ServicesPage = () => (
  <div className="min-h-screen bg-neutral-50 dark:bg-secondary-900">
    <SEO
      title="Services | Legal AI & Legal Operations Consulting"
      description="Legal AI systems, legal spend optimization, legal operations analytics, document extraction, and contract review automation for legal departments, insurers, and law firms."
      canonical="/services"
    />

    <section className="bg-gradient-to-br from-accent-800 to-accent-900 pb-16 pt-32 text-white dark:to-secondary-900">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <h1 className="mb-6 text-4xl font-bold md:text-5xl">Consulting Services</h1>
        <p className="text-xl text-accent-100">
          Practical AI and legal operations work for legal departments, insurers, and claims organizations,
          from someone who has practiced law, run legal spend programs, and builds production AI systems.
        </p>
      </div>
    </section>

    <section className="py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service.slug} service={service} />
        ))}
      </div>
    </section>

    <section className="bg-white py-16 dark:bg-secondary-800">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-10 text-center text-3xl font-bold text-secondary-900 dark:text-white">How engagements work</h2>
        <ol className="grid grid-cols-1 gap-6 md:grid-cols-4">
          {engagementSteps.map((step, i) => (
            <li key={step.title} className="rounded-xl border border-neutral-200 p-5 dark:border-secondary-700">
              <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mb-2 text-lg font-bold text-secondary-900 dark:text-white">{step.title}</h3>
              <p className="text-secondary-600 dark:text-neutral-300">{step.description}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <Link to="/book" className="btn btn-primary inline-flex items-center">
            <CalendarDays className="mr-2 h-5 w-5" aria-hidden="true" />
            Book a free consultation
          </Link>
        </div>
      </div>
    </section>
  </div>
);

export default ServicesPage;
