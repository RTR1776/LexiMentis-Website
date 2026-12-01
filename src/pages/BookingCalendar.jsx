import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { track } from '@vercel/analytics';
import { CalendarDays, CheckCircle2, ExternalLink, Mail } from 'lucide-react';
import SEO from '../components/SEO';
import { getCalendlyUrl } from '../utils/env';
import { getServiceBySlug } from '../data/services';

const CALENDLY_SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';
const CONTACT_EMAIL = 'lj.cox@leximentis.com';

// Load the Calendly widget script once per page session and reuse it on later visits.
let calendlyScriptPromise = null;
const loadCalendly = () => {
  if (window.Calendly) return Promise.resolve(window.Calendly);
  if (calendlyScriptPromise) return calendlyScriptPromise;

  calendlyScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CALENDLY_SCRIPT;
    script.async = true;
    script.onload = () => (window.Calendly ? resolve(window.Calendly) : reject(new Error('Calendly unavailable')));
    script.onerror = () => {
      calendlyScriptPromise = null; // allow a retry on the next visit
      script.remove();
      reject(new Error('Calendly script failed to load'));
    };
    document.body.appendChild(script);
  });
  return calendlyScriptPromise;
};

const isCalendlyEvent = (e) =>
  e.origin === 'https://calendly.com' && typeof e.data?.event === 'string' && e.data.event.startsWith('calendly.');

const expectations = [
  'A free 30-minute video call, no obligation',
  'We talk through your current workflow, data, and the problem you want solved',
  'You leave with a candid view of whether AI or process changes will pay off, and what a first phase could look like',
];

const BookingCalendar = () => {
  const [searchParams] = useSearchParams();
  const service = getServiceBySlug(searchParams.get('service') || '');
  const containerRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error | scheduled
  const calendlyUrl = getCalendlyUrl();

  useEffect(() => {
    let cancelled = false;

    loadCalendly()
      .then((Calendly) => {
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = ''; // guard against double init (React StrictMode)
        Calendly.initInlineWidget({
          url: `${calendlyUrl}?hide_gdpr_banner=1`,
          parentElement: containerRef.current,
          utm: {
            utmSource: 'leximentis.com',
            utmMedium: 'website',
            utmCampaign: 'consultation',
            utmContent: service?.slug || 'general',
          },
        });
      })
      .catch(() => !cancelled && setStatus('error'));

    const onMessage = (e) => {
      if (!isCalendlyEvent(e)) return;
      if (e.data.event === 'calendly.event_type_viewed') setStatus((s) => (s === 'loading' ? 'ready' : s));
      if (e.data.event === 'calendly.event_scheduled') {
        setStatus('scheduled');
        try {
          track('consultation_booked', { service: service?.slug || 'general' });
        } catch (_) {
          /* analytics is best-effort */
        }
      }
    };
    window.addEventListener('message', onMessage);

    // If the widget never reports in, show the fallback rather than a spinner forever.
    const timeout = setTimeout(() => !cancelled && setStatus((s) => (s === 'loading' ? 'error' : s)), 15000);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      window.removeEventListener('message', onMessage);
    };
  }, [calendlyUrl, service?.slug]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-secondary-900">
      <SEO
        title="Book a Consultation"
        description="Schedule a free 30-minute consultation with L.J. Cox about legal AI, legal spend, or legal operations analytics."
        canonical="/book"
      />

      <section className="bg-gradient-to-br from-accent-800 to-accent-900 pb-14 pt-32 text-white dark:to-secondary-900">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">Book a Free Consultation</h1>
          <p className="mx-auto max-w-2xl text-xl text-accent-100">
            {service
              ? `Let's talk about ${service.shortTitle} for your organization.`
              : 'Thirty minutes to talk through your legal operations or AI challenge and whether there is a practical fix.'}
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 lg:grid-cols-3">
          {/* What to expect */}
          <aside className="order-2 lg:order-1 lg:col-span-1">
            <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
              <h2 className="mb-4 text-xl font-bold text-secondary-900 dark:text-white">What to expect</h2>
              <ul className="mb-6 space-y-3">
                {expectations.map((item) => (
                  <li key={item} className="flex text-secondary-700 dark:text-neutral-300">
                    <CheckCircle2 className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-primary-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <h3 className="mb-2 font-semibold text-secondary-900 dark:text-white">Helpful to have ready</h3>
              <p className="mb-6 text-secondary-600 dark:text-neutral-400">
                A rough sense of document or invoice volumes, the systems you use today, and what success would look like.
                Please don't send confidential client information before we've agreed how it will be handled.
              </p>
              <p className="text-sm text-secondary-600 dark:text-neutral-400">
                Prefer email?{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary-600 hover:underline dark:text-primary-400">
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </aside>

          {/* Scheduler */}
          <div className="order-1 lg:order-2 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-secondary-700">
              {status === 'scheduled' ? (
                <div className="flex flex-col items-center px-6 py-16 text-center">
                  <CheckCircle2 className="mb-4 h-14 w-14 text-green-600" aria-hidden="true" />
                  <h2 className="mb-2 text-2xl font-bold text-secondary-900">You're booked</h2>
                  <p className="mb-8 max-w-md text-secondary-600">
                    A calendar invitation with the meeting link is on its way to your inbox. Looking forward to the conversation.
                  </p>
                  <Link to="/services" className="btn btn-primary">Browse services</Link>
                </div>
              ) : status === 'error' ? (
                <div className="flex flex-col items-center px-6 py-16 text-center">
                  <CalendarDays className="mb-4 h-12 w-12 text-accent-600" aria-hidden="true" />
                  <h2 className="mb-2 text-xl font-bold text-secondary-900">The scheduler didn't load here</h2>
                  <p className="mb-6 max-w-md text-secondary-600">
                    This is usually a browser extension or privacy setting blocking Calendly. You can book directly instead.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary inline-flex items-center">
                      Open scheduler
                      <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                    </a>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-secondary inline-flex items-center">
                      <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                      Email instead
                    </a>
                  </div>
                </div>
              ) : null}

              {/* The widget container stays mounted so Calendly can render into it */}
              <div className={status === 'scheduled' || status === 'error' ? 'hidden' : 'relative'}>
                {status === 'loading' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white" aria-live="polite">
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                    <span className="ml-3 text-secondary-600">Loading available times…</span>
                  </div>
                )}
                <div ref={containerRef} className="h-[720px] min-w-[320px]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BookingCalendar;
