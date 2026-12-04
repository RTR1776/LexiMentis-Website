/**
 * Booking rules and slot math. Pure functions, no network access.
 *
 * Edit BOOKING_RULES to change bookable hours. Times are wall-clock times in
 * BOOKING_RULES.timeZone; slots are returned as UTC ISO strings and the
 * browser shows them in the visitor's own time zone.
 */

const BOOKING_RULES = {
  timeZone: 'America/Chicago',
  slotMinutes: 30,
  minNoticeHours: 24,
  maxDaysAhead: 21,
  bufferMinutes: 15, // keep this much free time around existing calendar events
  // 0 = Sunday ... 6 = Saturday. Each window is [startHHMM, endHHMM).
  weeklyHours: {
    1: [['09:00', '19:00']],
    2: [['09:00', '19:00']],
    3: [['09:00', '19:00']],
    4: [['09:00', '19:00']],
    5: [['09:00', '19:00']],
    6: [['09:00', '12:00']],
  },
  // Dates (YYYY-MM-DD, in timeZone) with no bookings at all.
  blackoutDates: [],
};

// Offset (ms) between UTC and the given zone at a given instant.
function zoneOffsetMs(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second);
  return asUtc - date.getTime();
}

// Convert a wall-clock time in timeZone to a UTC Date (handles DST).
function zonedToUtc(year, month, day, hour, minute, timeZone) {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  let utc = guess - zoneOffsetMs(new Date(guess), timeZone);
  // second pass corrects for an offset change between guess and result
  utc = guess - zoneOffsetMs(new Date(utc), timeZone);
  return new Date(utc);
}

// Calendar date (y, m, d, weekday) of an instant in timeZone.
function zonedDateParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(date);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday);
  return { year: +v.year, month: +v.month, day: +v.day, weekday };
}

const pad = (n) => String(n).padStart(2, '0');

/** All candidate slots (ignoring the calendar) from now through maxDaysAhead. */
function candidateSlots(now = new Date(), rules = BOOKING_RULES) {
  const slots = [];
  const earliest = now.getTime() + rules.minNoticeHours * 3600e3;
  const slotMs = rules.slotMinutes * 60e3;

  const today = zonedDateParts(now, rules.timeZone);
  for (let i = 0; i <= rules.maxDaysAhead; i++) {
    // Walk calendar days in the booking zone with plain date arithmetic (DST-safe).
    const d = new Date(Date.UTC(today.year, today.month - 1, today.day + i));
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    const weekday = d.getUTCDay();
    const dateKey = `${year}-${pad(month)}-${pad(day)}`;
    if (rules.blackoutDates.includes(dateKey)) continue;

    for (const [from, to] of rules.weeklyHours[weekday] || []) {
      const [fh, fm] = from.split(':').map(Number);
      const [th, tm] = to.split(':').map(Number);
      const windowStart = zonedToUtc(year, month, day, fh, fm, rules.timeZone).getTime();
      const windowEnd = zonedToUtc(year, month, day, th, tm, rules.timeZone).getTime();
      for (let t = windowStart; t + slotMs <= windowEnd; t += slotMs) {
        if (t >= earliest) slots.push({ start: new Date(t), end: new Date(t + slotMs) });
      }
    }
  }
  return slots;
}

/** Remove slots that overlap a busy interval (with buffer). */
function removeBusy(slots, busy, rules = BOOKING_RULES) {
  const buf = rules.bufferMinutes * 60e3;
  const intervals = busy.map((b) => [new Date(b.start).getTime() - buf, new Date(b.end).getTime() + buf]);
  return slots.filter(({ start, end }) => {
    const s = start.getTime();
    const e = end.getTime();
    return !intervals.some(([bs, be]) => s < be && e > bs);
  });
}

/** Is this exact start time one of the bookable candidate slots? */
function isCandidate(startIso, now = new Date(), rules = BOOKING_RULES) {
  const t = new Date(startIso).getTime();
  if (Number.isNaN(t)) return false;
  return candidateSlots(now, rules).some((s) => s.start.getTime() === t);
}

module.exports = { BOOKING_RULES, candidateSlots, removeBusy, isCandidate, zonedToUtc };
