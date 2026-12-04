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
  'w-full rounded-md border border-rule bg-paper p-2.5 text-ink focus:border-ai focus:outline-none';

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
    <div className="pb-20">
      <SEO
        title="Book a Consultation"
        description="Schedule a free 30-minute consultation with L.J. Cox about legal AI, legal spend, or legal operations analytics."
        canonical="/book"
      />

      <section className="wrap pb-8 pt-10 sm:pt-16">
        <div>
          <h1 className="text-4xl text-ink sm:text-5xl">Book a call</h1>
          <p className="mt-4 prose-measure text-lg text-ink-2">
            {presetService
              ? `Let's talk about ${presetService.shortTitle} for your organization.`
              : 'Thirty minutes to talk through your legal operations or AI challenge and whether there is a practical fix.'}
          </p>
        </div>
      </section>

      <section>
        <div className="wrap grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Booking panel */}
          <div className="order-1 lg:order-2 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-rule bg-panel">
              {mode && mode !== 'live' && step !== 'done' && (
                <div className="border-b border-caution/30 bg-caution-soft px-6 py-2 text-sm text-ink">
                  {mode === 'demo'
                    ? 'Test mode: sample times shown and nothing is booked on this site.'
                    : 'Test mode: real availability, but bookings here do not create calendar events.'}
                </div>
              )}

              {state === 'loading' && (
                <div className="flex h-80 items-center justify-center" aria-live="polite">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-ai border-t-transparent" />
                  <span className="ml-3 text-ink-2">Loading available times…</span>
                </div>
              )}

              {state === 'unavailable' && (
                <div className="flex flex-col items-center px-6 py-16 text-center">
                  <CalendarDays className="mb-4 h-12 w-12 text-muted" aria-hidden="true" />
                  <h2 className="mb-2 text-xl text-ink">Online booking is unavailable right now</h2>
                  <p className="mb-6 max-w-md text-ink-2">
                    Email a few times that work for you and you'll get a calendar invitation back, usually the same day.
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Consultation request')}`}
                    className="button-ink"
                  >
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                    Email {CONTACT_EMAIL}
                  </a>
                </div>
              )}

              {state === 'ready' && step === 'pick' && (
                <div className="p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl text-ink">Choose a time</h2>
                    <span className="inline-flex items-center text-sm text-muted">
                      <Globe className="mr-1 h-4 w-4" aria-hidden="true" />
                      Times in {tzLabel}
                    </span>
                  </div>

                  {error && (
                    <p className="mb-4 rounded-md bg-pen-soft p-3 text-sm text-pen" role="alert">{error}</p>
                  )}

                  {days.length === 0 ? (
                    <p className="py-10 text-center text-ink-2">
                      No openings in the next few weeks.{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="link-ink">Email instead</a>.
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
                                  ? 'border-ink bg-ink text-paper'
                                  : 'border-rule text-ink hover:border-ink/50'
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
                            className="num rounded-md border border-rule py-2.5 font-medium text-ink transition hover:border-ai hover:bg-ai-soft"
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
                    className="mb-4 inline-flex items-center text-sm font-medium text-ink-2 hover:text-ink"
                  >
                    <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                    Change time
                  </button>
                  <div className="mb-6 flex items-center rounded-md bg-paper p-4">
                    <Clock className="mr-3 h-5 w-5 flex-shrink-0 text-pen" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">{fmtLong(selectedSlot)}</p>
                      <p className="text-sm text-ink-2">30 minutes · Google Meet · {tzLabel}</p>
                    </div>
                  </div>

                  {error && (
                    <p className="mb-4 rounded-md bg-pen-soft p-3 text-sm text-pen" role="alert">{error}</p>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-ink-2">Name *</span>
                      <input name="name" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-ink-2">Work email *</span>
                      <input name="email" type="email" required maxLength={200} autoComplete="email" value={form.email} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-ink-2">Organization</span>
                      <input name="company" maxLength={120} autoComplete="organization" value={form.company} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-ink-2">Topic</span>
                      <select name="topic" value={form.topic} onChange={onChange} className={inputClass}>
                        <option value="">Choose one (optional)</option>
                        {services.map((s) => (
                          <option key={s.slug} value={s.shortTitle}>{s.shortTitle}</option>
                        ))}
                        <option value={OTHER_TOPIC}>{OTHER_TOPIC}</option>
                      </select>
                    </label>
                    <label className="block md:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-ink-2">What would you like to discuss?</span>
                      <textarea name="notes" rows={4} maxLength={2000} value={form.notes} onChange={onChange} className={inputClass} />
                      <span className="mt-1 block text-xs text-muted">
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
                    className="button-ink mt-6 w-full disabled:opacity-60"
                  >
                    {submitting ? 'Booking…' : 'Confirm booking'}
                  </button>
                </form>
              )}

              {step === 'done' && result && (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <CheckCircle2 className="mb-4 h-14 w-14 text-ledger" aria-hidden="true" />
                  <h2 className="mb-2 text-2xl text-ink">You're booked</h2>
                  <p className="mb-1 font-semibold text-ink-2">{fmtLong(result.start)}</p>
                  <p className="mb-6 text-sm text-muted">{tzLabel}</p>
                  {result.mode === 'live' ? (
                    <p className="mb-6 max-w-md text-ink-2">
                      A calendar invitation with the meeting link is on its way to {form.email}.
                    </p>
                  ) : (
                    <p className="mb-6 max-w-md rounded-md bg-caution-soft p-3 text-sm text-ink">{result.note}</p>
                  )}
                  <div className="flex flex-wrap justify-center gap-3">
                    {result.meetLink && (
                      <a href={result.meetLink} target="_blank" rel="noopener noreferrer" className="button-ink">
                        <Video className="mr-2 h-4 w-4" aria-hidden="true" />
                        Meet link
                      </a>
                    )}
                    <a href={googleCalUrl(result)} target="_blank" rel="noopener noreferrer" className="button-line">
                      <CalendarDays className="mr-2 h-4 w-4" aria-hidden="true" />
                      Add to Google Calendar
                    </a>
                    <Link to="/services" className="button-line">
                      Browse services
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* What to expect */}
          <aside className="order-2 lg:order-1 lg:col-span-1">
            <div className="rounded-xl border border-rule bg-panel p-6">
              <h2 className="mb-4 text-xl text-ink">What to expect</h2>
              <ul className="mb-6 space-y-3">
                {expectations.map((item) => (
                  <li key={item} className="flex text-ink-2">
                    <CheckCircle2 className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-pen" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <h3 className="mb-2 font-semibold text-ink">Helpful to have ready</h3>
              <p className="mb-6 text-muted">
                A rough sense of document or invoice volumes, the systems you use today, and what success would look like.
              </p>
              <p className="text-sm text-muted">
                Prefer email?{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="link-ink">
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
