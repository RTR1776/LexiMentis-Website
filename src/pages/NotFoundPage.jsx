import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-6 pt-24 dark:bg-secondary-900">
    <Helmet>
      <title>Page not found - LexiMentis</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <div className="max-w-md text-center">
      <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-primary-600">404</p>
      <h1 className="mb-4 text-3xl font-bold text-secondary-900 dark:text-white">This page doesn't exist</h1>
      <p className="mb-8 text-secondary-600 dark:text-neutral-300">
        The link may be out of date. Try the services overview or get in touch directly.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/services" className="btn btn-primary">View services</Link>
        <Link to="/" className="btn border border-neutral-300 text-secondary-800 hover:bg-neutral-100 dark:border-secondary-600 dark:text-white dark:hover:bg-secondary-800">
          Home
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
