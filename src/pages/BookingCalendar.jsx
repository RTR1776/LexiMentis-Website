import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { track } from '@vercel/analytics';
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Globe, Mail, Video } from 'lucide-react';
import SEO from '../components/SEO';
import services, { getServiceBySlug } from '../data/services';

const CONTACT_EMAIL = 'lj.cox@leximentis.com';
const OTHER_TOPIC = 'Something else';

const visitorTimeZone = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch (_) {
    return 'UTC';
  }
})();

const dayKey = (iso) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: visitorTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(iso)
  );
const fmtTime = (iso) =>
  new Intl.DateTimeFormat(undefined, { timeZone: visitorTimeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const fmtDay = (iso, opts) => new Intl.DateTimeFormat(undefined, { timeZone: visitorTimeZone, ...opts }).format(new Date(iso));
const fmtLong = (iso) =>
  fmtDay(iso, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' + fmtTime(iso);
const tzLabel = (() => {
  try {
    const name = new Intl.DateTimeFormat(undefined, { timeZoneName: 'long' })
      .formatToParts(new Date())
      .find((p) => p.type === 'timeZoneName')?.value;
    return name || visitorTimeZone;
  } catch (_) {
    return visitorTimeZone;
  }
})();

const expectations = [
  'A free 30-minute video call, no obligation',
  'We talk through your current workflow, data, and the problem you want solved',
  'You leave with a candid view of whether AI or process changes will pay off',
];

const inputClass =
  'w-full rounded-lg border border-neutral-300 bg-white p-2.5 text-secondary-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-secondary-600 dark:bg-secondary-900 dark:text-white';

const BookingCalendar = () => {
  const [searchParams] = useSearchParams();
  const presetService = getServiceBySlug(searchParams.get('service') || '');

  const [state, setState] = useState('loading'); // loading | ready | unavailable
  const [mode, setMode] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [step, setStep] = useState('pick'); // pick | details | done
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    topic: presetService?.shortTitle || '',
    notes: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const formOpenedAt = useRef(Date.now());

  const loadAvailability = useCallback(async () => {
    setState('loading');
    try {
      const res = await fetch('/api/availability', { headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.slots)) throw new Error(data.error || 'unavailable');
      setSlots(data.slots);
      setMode(data.mode);
      setState('ready');
    } catch (_) {
      setState('unavailable');
    }
  }, []);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const days = useMemo(() => {
    const map = new Map();
    for (const s of slots) {
      const k = dayKey(s);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(s);
    }
    return [...map.entries()].map(([key, list]) => ({ key, first: list[0], slots: list }));
  }, [slots]);

  useEffect(() => {
    if (days.length && !days.some((d) => d.key === selectedDay)) setSelectedDay(days[0].key);
  }, [days, selectedDay]);

  const daySlots = days.find((d) => d.key === selectedDay)?.slots || [];

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const chooseSlot = (s) => {
    setSelectedSlot(s);
    setError(null);
    setStep('details');
    formOpenedAt.current = Math.min(formOpenedAt.current, Date.now());
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          start: selectedSlot,
          timeZone: visitorTimeZone,
          formOpenedAt: formOpenedAt.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setError(data.error || 'That time is no longer available.');
        setStep('pick');
        setSelectedSlot(null);
        loadAvailability();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Booking failed. Please try again or email instead.');
      setResult(data);
      setStep('done');
      try {
        track('consultation_booked', { topic: form.topic || 'none', mode: data.mode });
      } catch (_) {
        /* analytics is best-effort */
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const googleCalUrl = (r) => {
    const z = (iso) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const p = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Consultation with L.J. Cox (LexiMentis)',
      dates: `${z(r.start)}/${z(r.end)}`,
      details: r.meetLink ? `Google Meet: ${r.meetLink}` : 'Details in your email invitation.',
    });
    return `https://calendar.google.com/calendar/render?${p}`;
  };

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
            {presetService
              ? `Let's talk about ${presetService.shortTitle} for your organization.`
              : 'Thirty minutes to talk through your legal operations or AI challenge and whether there is a practical fix.'}
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 lg:grid-cols-3">
          {/* Booking panel */}
          <div className="order-1 lg:order-2 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-secondary-700 dark:bg-secondary-800">
              {mode && mode !== 'live' && step !== 'done' && (
                <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-sm text-amber-900">
                  {mode === 'demo'
                    ? 'Test mode: sample times shown and nothing is booked on this site.'
                    : 'Test mode: real availability, but bookings here do not create calendar events.'}
                </div>
              )}

              {state === 'loading' && (
                <div className="flex h-80 items-center justify-center" aria-live="polite">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                  <span className="ml-3 text-secondary-600 dark:text-neutral-300">Loading available times…</span>
                </div>
              )}

              {state === 'unavailable' && (
                <div className="flex flex-col items-center px-6 py-16 text-center">
                  <CalendarDays className="mb-4 h-12 w-12 text-accent-600" aria-hidden="true" />
                  <h2 className="mb-2 text-xl font-bold text-secondary-900 dark:text-white">Online booking is unavailable right now</h2>
                  <p className="mb-6 max-w-md text-secondary-600 dark:text-neutral-300">
                    Email a few times that work for you and you'll get a calendar invitation back, usually the same day.
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Consultation request')}`}
                    className="btn btn-primary inline-flex items-center"
                  >
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                    Email {CONTACT_EMAIL}
                  </a>
                </div>
              )}

              {state === 'ready' && step === 'pick' && (
                <div className="p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Choose a time</h2>
                    <span className="inline-flex items-center text-sm text-secondary-500 dark:text-neutral-400">
                      <Globe className="mr-1 h-4 w-4" aria-hidden="true" />
                      Times in {tzLabel}
                    </span>
                  </div>

                  {error && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>
                  )}

                  {days.length === 0 ? (
                    <p className="py-10 text-center text-secondary-600 dark:text-neutral-300">
                      No openings in the next few weeks.{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary-600 underline">Email instead</a>.
                    </p>
                  ) : (
                    <>
                      <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2" role="listbox" aria-label="Available days">
                        {days.map((d) => {
                          const active = d.key === selectedDay;
                          return (
                            <button
                              key={d.key}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => setSelectedDay(d.key)}
                              className={`flex min-w-[4.5rem] flex-shrink-0 flex-col items-center rounded-lg border px-3 py-2 transition ${
                                active
                                  ? 'border-primary-500 bg-primary-500 text-white'
                                  : 'border-neutral-200 text-secondary-800 hover:border-primary-300 dark:border-secondary-600 dark:text-neutral-200'
                              }`}
                            >
                              <span className="text-xs uppercase">{fmtDay(d.first, { weekday: 'short' })}</span>
                              <span className="text-xl font-bold">{fmtDay(d.first, { day: 'numeric' })}</span>
                              <span className="text-xs">{fmtDay(d.first, { month: 'short' })}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {daySlots.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => chooseSlot(s)}
                            className="rounded-lg border border-neutral-200 py-2.5 font-medium text-secondary-800 transition hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700 dark:border-secondary-600 dark:text-neutral-200 dark:hover:bg-primary-900/30"
                          >
                            {fmtTime(s)}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {state === 'ready' && step === 'details' && selectedSlot && (
                <form className="p-6" onSubmit={submit} noValidate={false}>
                  <button
                    type="button"
                    onClick={() => setStep('pick')}
                    className="mb-4 inline-flex items-center text-sm font-medium text-secondary-600 hover:text-primary-600 dark:text-neutral-300"
                  >
                    <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                    Change time
                  </button>
                  <div className="mb-6 flex items-center rounded-lg bg-neutral-100 p-4 dark:bg-secondary-700">
                    <Clock className="mr-3 h-5 w-5 flex-shrink-0 text-primary-500" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-secondary-900 dark:text-white">{fmtLong(selectedSlot)}</p>
                      <p className="text-sm text-secondary-600 dark:text-neutral-300">30 minutes · Google Meet · {tzLabel}</p>
                    </div>
                  </div>

                  {error && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-secondary-700 dark:text-neutral-200">Name *</span>
                      <input name="name" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-secondary-700 dark:text-neutral-200">Work email *</span>
                      <input name="email" type="email" required maxLength={200} autoComplete="email" value={form.email} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-secondary-700 dark:text-neutral-200">Organization</span>
                      <input name="company" maxLength={120} autoComplete="organization" value={form.company} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-secondary-700 dark:text-neutral-200">Topic</span>
                      <select name="topic" value={form.topic} onChange={onChange} className={inputClass}>
                        <option value="">Choose one (optional)</option>
                        {services.map((s) => (
                          <option key={s.slug} value={s.shortTitle}>{s.shortTitle}</option>
                        ))}
                        <option value={OTHER_TOPIC}>{OTHER_TOPIC}</option>
                      </select>
                    </label>
                    <label className="block md:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-secondary-700 dark:text-neutral-200">What would you like to discuss?</span>
                      <textarea name="notes" rows={4} maxLength={2000} value={form.notes} onChange={onChange} className={inputClass} />
                      <span className="mt-1 block text-xs text-secondary-500 dark:text-neutral-400">
                        Please don't include confidential client information.
                      </span>
                    </label>
                    {/* Honeypot: hidden from people, filled in by bots */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label>
                        Website
                        <input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary mt-6 inline-flex w-full items-center justify-center disabled:opacity-60"
                  >
                    {submitting ? 'Booking…' : 'Confirm booking'}
                  </button>
                </form>
              )}

              {step === 'done' && result && (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <CheckCircle2 className="mb-4 h-14 w-14 text-green-600" aria-hidden="true" />
                  <h2 className="mb-2 text-2xl font-bold text-secondary-900 dark:text-white">You're booked</h2>
                  <p className="mb-1 font-semibold text-secondary-800 dark:text-neutral-100">{fmtLong(result.start)}</p>
                  <p className="mb-6 text-sm text-secondary-500 dark:text-neutral-400">{tzLabel}</p>
                  {result.mode === 'live' ? (
                    <p className="mb-6 max-w-md text-secondary-600 dark:text-neutral-300">
                      A calendar invitation with the meeting link is on its way to {form.email}.
                    </p>
                  ) : (
                    <p className="mb-6 max-w-md rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{result.note}</p>
                  )}
                  <div className="flex flex-wrap justify-center gap-3">
                    {result.meetLink && (
                      <a href={result.meetLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary inline-flex items-center">
                        <Video className="mr-2 h-4 w-4" aria-hidden="true" />
                        Meet link
                      </a>
                    )}
                    <a href={googleCalUrl(result)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary inline-flex items-center">
                      <CalendarDays className="mr-2 h-4 w-4" aria-hidden="true" />
                      Add to Google Calendar
                    </a>
                    <Link to="/services" className="btn border border-neutral-300 text-secondary-800 hover:bg-neutral-100 dark:border-secondary-600 dark:text-white dark:hover:bg-secondary-700">
                      Browse services
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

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
              </p>
              <p className="text-sm text-secondary-600 dark:text-neutral-400">
                Prefer email?{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary-600 hover:underline dark:text-primary-400">
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default BookingCalendar;
