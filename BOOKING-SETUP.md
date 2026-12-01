# Booking & staging setup

The `/book` page is a custom scheduler. It reads free/busy times from your
Google Calendar and, when someone books, creates the event on your calendar
with a Google Meet link and emails the visitor an invitation. No Calendly.

## How it behaves on each deployment

| Where                         | Google keys set? | What happens                                                      |
|-------------------------------|------------------|-------------------------------------------------------------------|
| www.leximentis.com            | yes              | **Live**: real availability, real calendar events                  |
| www.leximentis.com            | no               | Booking panel shows "email instead"                                |
| staging / preview deployments | yes              | **Dry run**: real availability, but booking creates nothing        |
| staging / preview deployments | no               | **Demo**: sample times, booking creates nothing                    |

Non-production pages show an amber "Staging · not the live site" banner and
are marked `noindex`. To test real event creation on staging, add
`BOOKING_LIVE_IN_PREVIEW=1` to the Preview environment (remove it after).

Bookable hours, notice period, and buffer live in `api/_lib/schedule.js`
(`BOOKING_RULES`): weekdays 9:00–19:00 and Saturday 9:00–12:00 Central,
30-minute slots, 24 hours' notice, 3 weeks ahead, 15 minutes' buffer around
existing events.

## One-time Google setup (about 10 minutes)

Use the Google account whose calendar should receive bookings.

1. **Create a Google Cloud project** at <https://console.cloud.google.com/>
   (e.g. "LexiMentis Booking").
2. **Enable the Google Calendar API**: APIs & Services → Library → Google
   Calendar API → Enable.
3. **OAuth consent screen**: APIs & Services → OAuth consent screen.
   - User type: *External* (or *Internal* if you use Google Workspace).
   - Add your own email as a test user.
   - **Publish the app ("In production").** Apps left in *Testing* get
     refresh tokens that expire after 7 days, which would silently break
     booking. Google will show an "unverified app" warning when you sign in;
     that is expected for your own private app.
4. **Create credentials**: APIs & Services → Credentials → Create
   credentials → OAuth client ID → Application type **Desktop app**.
   Copy the client ID and client secret.
5. **Get the refresh token**, on your computer from the repo folder:

   ```bash
   GOOGLE_CLIENT_ID=xxx GOOGLE_CLIENT_SECRET=yyy node scripts/google-auth.js
   ```

   Sign in, approve, and copy the token printed in the terminal.
6. **Add environment variables in Vercel** (Project → Settings → Environment
   Variables), for **Production** and **Preview**:

   | Name                   | Value                                            |
   |------------------------|--------------------------------------------------|
   | `GOOGLE_CLIENT_ID`     | from step 4                                      |
   | `GOOGLE_CLIENT_SECRET` | from step 4                                      |
   | `GOOGLE_REFRESH_TOKEN` | from step 5                                      |
   | `GOOGLE_CALENDAR_ID`   | optional, defaults to `primary`                  |
   | `BUSY_CALENDAR_IDS`    | optional, extra calendars to block, comma-separated |

   Then redeploy.

**Work calendar conflicts:** if your SigmaSight calendar is on a different
Google account, share its free/busy with this account (Calendar settings →
Share with specific people → "See only free/busy") and add its address to
`BUSY_CALENDAR_IDS`. If the calendar can't be read, availability fails
closed (shows "email instead") rather than offering times you aren't free.

## Spam protection

The form has a hidden honeypot field, rejects submissions made within 3
seconds of opening, and throttles repeat attempts. For stronger protection,
add a Vercel Firewall rate-limit rule on `/api/book`.

## Local development

`npm start` serves the site only; the `/api` functions need `vercel dev`
(`npm i -g vercel`, then `vercel dev`). Without Google keys it runs in demo mode.
