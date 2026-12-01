const { BOOKING_RULES, candidateSlots, removeBusy } = require('./_lib/schedule');
const { freeBusy } = require('./_lib/google');
const { bookingMode } = require('./_lib/env');

// Sample "busy" pattern for demo mode so the picker looks realistic.
const demoBusy = (slots) =>
  slots
    .filter((s) => (s.start.getUTCHours() * 7 + s.start.getUTCDate() * 3) % 5 === 0)
    .map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() }));

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const mode = bookingMode();
  if (mode === 'off') {
    return res.status(503).json({ error: 'Online booking is not configured yet.', mode });
  }

  try {
    const now = new Date();
    const candidates = candidateSlots(now);
    let busy;
    if (mode === 'demo') {
      busy = demoBusy(candidates);
    } else {
      const timeMax = new Date(now.getTime() + (BOOKING_RULES.maxDaysAhead + 1) * 86400e3);
      busy = await freeBusy(now, timeMax);
    }
    const slots = removeBusy(candidates, busy).map((s) => s.start.toISOString());

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      mode,
      timeZone: BOOKING_RULES.timeZone,
      slotMinutes: BOOKING_RULES.slotMinutes,
      slots,
    });
  } catch (err) {
    console.error('[availability]', err);
    return res.status(502).json({ error: 'Could not load availability.', mode });
  }
};
