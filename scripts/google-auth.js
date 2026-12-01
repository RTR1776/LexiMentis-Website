#!/usr/bin/env node
/**
 * One-time helper: get a Google OAuth refresh token for the booking system.
 *
 * Usage (on your own computer, from the repo root):
 *   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-auth.js
 *
 * It opens Google's consent screen, catches the redirect on 127.0.0.1, and
 * prints the refresh token to paste into Vercel as GOOGLE_REFRESH_TOKEN.
 * Nothing is written to disk. See BOOKING-SETUP.md for the full steps.
 */
const http = require('http');
const { execFile } = require('child_process');

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first (see BOOKING-SETUP.md).');
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://127.0.0.1:${PORT}/callback`;
const scopes = [
  'https://www.googleapis.com/auth/calendar.events', // create the booking events
  'https://www.googleapis.com/auth/calendar.freebusy', // read busy times only, not event details
];

const authUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'offline',
    prompt: 'consent',
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get('code');
  const err = url.searchParams.get('error');
  if (!code) {
    res.end(`Authorization failed: ${err || 'no code'}. You can close this tab.`);
    console.error('Authorization failed:', err);
    server.close();
    process.exitCode = 1;
    return;
  }
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const data = await tokenRes.json();
    if (!data.refresh_token) throw new Error(JSON.stringify(data));
    res.end('Done. Return to the terminal for your refresh token. You can close this tab.');
    console.log('\nGOOGLE_REFRESH_TOKEN (add this to Vercel; keep it private):\n');
    console.log(data.refresh_token + '\n');
  } catch (e) {
    res.end('Token exchange failed. See the terminal.');
    console.error('Token exchange failed:', e.message);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Opening Google sign-in. If nothing opens, paste this URL into your browser:\n\n' + authUrl + '\n');
  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open';
  execFile(opener, [authUrl], () => {});
});
