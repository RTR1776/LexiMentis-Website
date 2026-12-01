# Site setup: booking, demos, staging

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

## Bill review demo (`/bill-review`)

The demo runs the same pipeline as `~/Bill Review/prebill-review/agent.py`,
ported to JavaScript in `src/billreview/`:

- **Code checks** (`engine.mjs`) run in the visitor's browser: rates, math,
  0.1-hour increments, daily caps, travel, research hours, UTBMS codes,
  duplicates, and the injection screen. Verified to match `agent.py` exactly
  on the Kestrel and Bellwether invoices (`npm run test:billreview`).
- **Judgment calls** come from Claude through `api/review.mjs`. It only ever
  reviews the built-in sample invoices, refuses extra query parameters (so the
  cache can't be bypassed), and caches each result at Vercel's edge for a week.
  Expect a few cents per invoice per week.

To turn on the AI step, add `ANTHROPIC_API_KEY` to the Vercel project
(Production, and Preview if you want it on staging). Optional:
`BILL_REVIEW_MODEL` (default `claude-sonnet-5-5`). Without the key the demo
shows the code checks and offers the answer key instead.

To make the demo open instantly with a real run, record one locally and
commit it:

```bash
ANTHROPIC_API_KEY=sk-ant-... node scripts/record-review.mjs
```

That writes `src/billreview/recorded.mjs`. Visitors can still press "Run it
again live".

Sample data lives in `billreview-data/` (CSVs, guidelines, answer keys).
After editing it, run `python3 billreview-data/generate.py` to rebuild
`src/billreview/samples.mjs`, then `npm run test:billreview`. The Delgado
(insurance defense) answer key was labeled by Claude when the invoice was
written; review it before quoting scores.

"Try your own invoice" parses LEDES 1998B and CSV files entirely in the
browser. Nothing is uploaded.

## The other demos

All demos are listed at `/demos`. Each follows the bill review pattern:
fictional data, code checks in the browser, AI steps only on built-in
samples, and an answer key written by hand.

| Page | What runs where | AI endpoint | Recorder |
| --- | --- | --- | --- |
| `/contract-review` | Playbook code checks in the browser (`src/contracts/engine.mjs`) | `api/contract-review.mjs` | `scripts/record-contracts.mjs` |
| `/records` | Page sorting, dates through OCR errors, duplicates, conflicts in the browser (`src/records/engine.mjs`) | `api/records.mjs` | `scripts/record-records.mjs` |
| `/ask` | BM25 live; embedding and reranker scores precomputed (`src/rag/scores.json`) | `api/ask.mjs` | `scripts/record-ask.mjs` |
| `/analytics` | Everything in the browser from `src/analytics/data.json`; no AI | none | none |
| `/small-firms` | Static walkthrough; examples written by hand | none | none |

### Turning on the AI steps

1. Create an API key in the Anthropic Console and set a **monthly spend limit
   of $25** on it (Console, Settings, Limits). The endpoints only run the
   built-in samples and cache each result for a week, so normal traffic costs
   far less, but the limit is the hard stop.
2. Add `ANTHROPIC_API_KEY` to the Vercel project (Production, and Preview for
   staging). `BILL_REVIEW_MODEL` optionally changes the model for every demo.
3. Optional but recommended: record a run of every demo so pages open on real
   results instantly, then commit the four `recorded.mjs` files:

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run record:demos
```

Until a key or a recording exists, each demo shows its code steps and offers
the hand-written answer key, labeled as such.

### Regenerating data

- Analytics: `node scripts/generate-analytics.mjs` (seeded, so it only changes
  when the script does).
- RAG: after editing `src/rag/corpus.mjs`, rerun the embeddings:
  `npm i --no-save @huggingface/transformers@3.0.2 --onnxruntime-node-install-cuda=skip`
  then `node scripts/embed-rag.mjs`. The page text says embeddings alone trail
  keyword search on this library; `npm run test:demos` fails if that stops
  being true.
- Records: the Kansas and Missouri packets are in `src/records/packet.mjs`.
  The state comparison cites K.S.A. 44-510d, 44-501(e), 44-508 and RSMo
  287.190, 287.020; recheck them before relying on the page.

`npm run test:demos` runs every engine's regression test; CI runs it on each push.
