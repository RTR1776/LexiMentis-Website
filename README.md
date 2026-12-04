# LexiMentis website

The site for LexiMentis LLC, a legal operations and legal AI consulting practice in Olathe, Kansas: [leximentis.com](https://www.leximentis.com/).

LexiMentis is a consulting firm, not a law firm, and does not give legal advice. Every demo on the site runs on fictional data.

## What's here

- **Pages:** home, services and service detail pages, about, and booking.
- **Demos:** bill review (`/bill-review`), spend analytics (`/analytics`), agreement review (`/contract-review`), records to chronology (`/records`), answers from documents (`/ask`), and the small-office AI setup walkthrough (`/small-firms`). The hub is `/demos`.
- **Serverless functions** in `api/`: booking availability and requests, and cached sample runs for the demos. Visitor text never reaches a model; the AI endpoints only replay fixed samples.

## Stack

React 18 (Create React App), React Router, Tailwind CSS, and Vercel for hosting and functions.

## Working on it

```bash
npm install
npm start            # local dev server
npm run test:demos   # checks each demo engine against its answer key
npm run record:demos # re-records the sample AI runs (needs an API key)
npm run build
```

Environment variables, booking setup and deployment notes are in [SETUP.md](SETUP.md).

## License

Proprietary. All rights reserved.
