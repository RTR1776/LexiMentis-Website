/**
 * Booking mode, decided per deployment:
 *   live  - production with Google credentials: real availability, real events
 *   dry   - preview/staging with credentials: real availability, but booking
 *           does NOT create an event (set BOOKING_LIVE_IN_PREVIEW=1 to override)
 *   demo  - no credentials outside production: sample availability, no events
 *   off   - production without credentials: API reports unavailable
 */
const { hasCredentials } = require('./google');

function bookingMode() {
  const isProd = process.env.VERCEL_ENV === 'production';
  if (hasCredentials()) {
    if (isProd || process.env.BOOKING_LIVE_IN_PREVIEW === '1') return 'live';
    return 'dry';
  }
  return isProd ? 'off' : 'demo';
}

module.exports = { bookingMode };
