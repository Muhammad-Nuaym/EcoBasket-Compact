/*
  Tests health endpoints, CORS origin rules, and 404 responses without MongoDB.

  | Package / Module   | Purpose |
  | node:test          | Runs test suites using Node's built-in test runner. |
  | node:assert/strict | Checks that actual responses match expected values. |
  | node:http          | Starts the Express app on a temporary local port. |
  | app                | Imports the configured Express server from `server.js`. |
*/
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../server');

describe('Backend deployment readiness', () => {
  let server;
  let baseUrl;
  const originalClientUrl = process.env.CLIENT_URL;

  // Start the app on a random free port with sample allowed frontend URLs.
  before(async () => {
    process.env.CLIENT_URL = 'https://ecobasket-app.vercel.app/, https://preview.vercel.app';
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  // Restore CLIENT_URL and stop the temporary server after tests finish.
  after(async () => {
    process.env.CLIENT_URL = originalClientUrl;
    await new Promise((resolve) => server.close(resolve));
  });

  it('responds on root / and /api/health', async () => {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    const rootJson = await rootRes.json();
    assert.equal(rootJson.success, true);

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(typeof healthJson.database, 'string');
  });

  it('allows configured comma-separated CORS origins and blocks unconfigured ones', async () => {
    const allowedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://ecobasket-app.vercel.app' },
    });
    assert.equal(
      allowedRes.headers.get('access-control-allow-origin'),
      'https://ecobasket-app.vercel.app'
    );

    const secondAllowedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://preview.vercel.app' },
    });
    assert.equal(
      secondAllowedRes.headers.get('access-control-allow-origin'),
      'https://preview.vercel.app'
    );

    const blockedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(blockedRes.headers.get('access-control-allow-origin'), null);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
  });
});
