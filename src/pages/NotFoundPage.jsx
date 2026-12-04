import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const NotFoundPage = () => (
  <div className="wrap py-24">
    <Helmet>
      <title>Page not found - LexiMentis</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <p className="font-mono text-sm text-pen">404</p>
    <h1 className="mt-2 text-4xl text-ink">This page doesn't exist</h1>
    <p className="mt-3 max-w-md text-lg text-ink-2">The link may be out of date. These are good places to start:</p>
    <div className="mt-8 flex flex-wrap gap-3">
      <Link to="/bill-review" className="button-ink">Bill review demo</Link>
      <Link to="/services" className="button-line">Services</Link>
      <Link to="/" className="button-line">Home</Link>
    </div>
  </div>
);

export default NotFoundPage;
