const crypto = require('crypto');
const { z } = require('zod');
const { BOOKING_RULES, isCandidate, removeBusy } = require('./_lib/schedule');
const { freeBusy, createEvent } = require('./_lib/google');
const { bookingMode } = require('./_lib/env');

const Booking = z.object({
  start: z.string().datetime(),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(120).optional().default(''),
  topic: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  timeZone: z.string().max(64).optional().default(''),
  // Spam checks: a hidden field bots fill in, and how long the form was open.
  website: z.string().max(0).optional().default(''),
  formOpenedAt: z.number().int().positive(),
});

// Light per-instance throttle. For heavier protection add a Vercel Firewall
// rate-limit rule on /api/book.
const recent = new Map();
const throttled = (key) => {
  const now = Date.now();
  const hits = (recent.get(key) || []).filter((t) => now - t < 10 * 60e3);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > 3;
};

const clean = (s) => s.replace(/[\r\n]+/g, ' ').trim();

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const mode = bookingMode();
  if (mode === 'off') return res.status(503).json({ error: 'Online booking is not configured yet.' });

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch (_) {
      body = {};
    }
  }
  const parsed = Booking.safeParse(body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please check the form and try again.', fields: parsed.error.flatten().fieldErrors });
  }
  const b = parsed.data;

  if (Date.now() - b.formOpenedAt < 3000) {
    return res.status(400).json({ error: 'Please check the form and try again.' });
  }
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (throttled(ip) || throttled(b.email.toLowerCase())) {
    return res.status(429).json({ error: 'Too many booking attempts. Please email instead.' });
  }

  const now = new Date();
  if (!isCandidate(b.start, now)) {
    return res.status(409).json({ error: 'That time is no longer available. Please pick another.' });
  }
  const start = new Date(b.start);
  const end = new Date(start.getTime() + BOOKING_RULES.slotMinutes * 60e3);

  try {
    if (mode === 'demo' || mode === 'dry') {
      if (mode === 'dry') {
        // Real availability check, but no event is created outside production.
        const busy = await freeBusy(start, end);
        if (!removeBusy([{ start, end }], busy).length) {
          return res.status(409).json({ error: 'That time was just taken. Please pick another.' });
        }
      }
      return res.status(200).json({
        ok: true,
        mode,
        start: start.toISOString(),
        end: end.toISOString(),
        meetLink: null,
        note: 'Test booking: no calendar event was created on this non-production site.',
      });
    }

    // Live: re-check this exact slot right before creating the event.
    const busy = await freeBusy(start, end);
    if (!removeBusy([{ start, end }], busy).length) {
      return res.status(409).json({ error: 'That time was just taken. Please pick another.' });
    }

    const who = b.company ? `${clean(b.name)} (${clean(b.company)})` : clean(b.name);
    const description = [
      'Booked through leximentis.com',
      '',
      `Name: ${clean(b.name)}`,
      `Email: ${b.email}`,
      b.company && `Organization: ${clean(b.company)}`,
      b.topic && `Topic: ${clean(b.topic)}`,
      b.timeZone && `Visitor time zone: ${b.timeZone}`,
      b.notes && `\nNotes:\n${b.notes}`,
    ]
      .filter(Boolean)
      .join('\n');

    const event = await createEvent({
      start,
      end,
      summary: `LexiMentis consultation: ${who}`,
      description,
      attendeeEmail: b.email,
      attendeeName: clean(b.name),
      requestId: crypto.randomUUID(),
    });

    const meetLink =
      event.hangoutLink || event.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri || null;

    return res.status(200).json({ ok: true, mode, start: start.toISOString(), end: end.toISOString(), meetLink });
  } catch (err) {
    console.error('[book]', err);
    return res.status(502).json({ error: 'Booking failed on our side. Please try again or email instead.' });
  }
};
