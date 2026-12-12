// Import Node's built-in test runner (`describe`, `it`, `before`, `after`) and strict assertion helpers.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
// Import Node's built-in http module to run our Express app on a temporary local port for testing.
const http = require('node:http');
// Import the Express app without starting server.js's main listener (thanks to `if (require.main === module)`).
const app = require('../server');

// Test suite verifying root/health endpoints, CORS origin filtering, and 404 JSON formatting without needing MongoDB.
describe('Backend deployment readiness', () => {
  let server;
  let baseUrl;
  // Save original CLIENT_URL so we can restore it cleanly after the test finishes.
  const originalClientUrl = process.env.CLIENT_URL;

  // Hook running once before all tests in this suite: configures test origins and binds Express to port 0 (random free port).
  before(async () => {
    process.env.CLIENT_URL = 'https://ecobasket-app.vercel.app/, https://preview.vercel.app';
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  // Hook running once after tests finish: restores CLIENT_URL and closes the temporary HTTP server.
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
    // Allowed origin #1 (note trailing slash in CLIENT_URL should still match cleanly).
    const allowedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://ecobasket-app.vercel.app' },
    });
    assert.equal(
      allowedRes.headers.get('access-control-allow-origin'),
      'https://ecobasket-app.vercel.app'
    );

    // Allowed origin #2 from the comma-separated list.
    const secondAllowedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://preview.vercel.app' },
    });
    assert.equal(
      secondAllowedRes.headers.get('access-control-allow-origin'),
      'https://preview.vercel.app'
    );

    // Unlisted origin should NOT receive an Access-Control-Allow-Origin header.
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
