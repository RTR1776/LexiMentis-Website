/**
 * Minimal Google Calendar client using a stored OAuth refresh token.
 * No SDK: plain fetch against the REST API keeps the function small.
 *
 * Required env vars (see BOOKING-SETUP.md):
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN
 * Optional:
 *   GOOGLE_CALENDAR_ID   calendar that receives bookings (default "primary")
 *   BUSY_CALENDAR_IDS    extra calendars to treat as busy, comma-separated
 *                        (e.g. a work calendar shared with this account)
 */

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://www.googleapis.com/calendar/v3';

let cached = { token: null, expires: 0 };

const hasCredentials = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

const bookingCalendarId = () => process.env.GOOGLE_CALENDAR_ID || 'primary';

const busyCalendarIds = () => {
  const extra = (process.env.BUSY_CALENDAR_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [bookingCalendarId(), ...extra];
};

async function accessToken() {
  if (cached.token && Date.now() < cached.expires - 60e3) return cached.token;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`Google token refresh failed (${res.status})`);
  const data = await res.json();
  cached = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

async function api(path, options = {}) {
  const token = await accessToken();
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Google Calendar ${path} failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return res.json();
}

/** Busy intervals across all busy calendars. */
async function freeBusy(timeMin, timeMax) {
  const ids = busyCalendarIds();
  const data = await api('/freeBusy', {
    method: 'POST',
    body: JSON.stringify({ timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), items: ids.map((id) => ({ id })) }),
  });
  const busy = [];
  for (const [id, cal] of Object.entries(data.calendars || {})) {
    if (cal.errors?.length) {
      // A calendar we cannot read is treated as an error rather than as "free".
      throw new Error(`Cannot read calendar ${id}: ${cal.errors.map((e) => e.reason).join(', ')}`);
    }
    busy.push(...(cal.busy || []));
  }
  return busy;
}

/** Create the consultation event with a Google Meet link and invite the visitor. */
async function createEvent({ start, end, summary, description, attendeeEmail, attendeeName, requestId }) {
  const cal = encodeURIComponent(bookingCalendarId());
  return api(`/calendars/${cal}/events?conferenceDataVersion=1&sendUpdates=all`, {
    method: 'POST',
    body: JSON.stringify({
      summary,
      description,
      start: { dateTime: start.toISOString() },
      end: { dateTime: end.toISOString() },
      attendees: [{ email: attendeeEmail, displayName: attendeeName }],
      conferenceData: {
        createRequest: { requestId, conferenceSolutionKey: { type: 'hangoutsMeet' } },
      },
      guestsCanModify: false,
      guestsCanSeeOtherGuests: false,
      extendedProperties: { private: { source: 'leximentis.com' } },
    }),
  });
}

module.exports = { hasCredentials, freeBusy, createEvent };
