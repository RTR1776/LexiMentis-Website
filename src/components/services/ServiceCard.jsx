import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ServiceIcon from './ServiceIcon';

const ServiceCard = ({ service }) => (
  <Link
    to={`/services/${service.slug}`}
    className="group flex h-full flex-col rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-secondary-700 dark:bg-secondary-800 dark:hover:border-primary-500"
  >
    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
      <ServiceIcon name={service.icon} />
    </div>
    <h3 className="mb-2 text-xl font-bold text-secondary-900 dark:text-white">{service.shortTitle}</h3>
    <p className="mb-6 flex-grow text-secondary-600 dark:text-neutral-300">{service.summary}</p>
    <span className="inline-flex items-center font-semibold text-primary-600 dark:text-primary-400">
      Learn more
      <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </span>
  </Link>
);

export default ServiceCard;
