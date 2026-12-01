import React from 'react';
import { Helmet } from 'react-helmet';

/**
 * Visible on Vercel preview/staging deployments only, so it is always obvious
 * you are not looking at the live site. Also tells search engines not to index
 * non-production copies. REACT_APP_VERCEL_ENV is set by the build script.
 */
const ENV = process.env.REACT_APP_VERCEL_ENV;
const BRANCH = process.env.REACT_APP_GIT_BRANCH;

const EnvironmentBanner = () => {
  if (ENV !== 'preview') return null;
  const label = BRANCH === 'staging' ? 'Staging' : 'Preview';

  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div
        role="status"
        className="fixed bottom-3 left-3 z-[60] flex items-center gap-3 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-semibold text-amber-950 shadow-lg sm:text-sm"
      >
        <span>
          {label}
          {BRANCH && BRANCH !== 'staging' ? ` · ${BRANCH}` : ''} · not the live site
        </span>
        <a href="https://www.leximentis.com" className="underline underline-offset-2 hover:no-underline">
          View live
        </a>
      </div>
    </>
  );
};

export default EnvironmentBanner;
