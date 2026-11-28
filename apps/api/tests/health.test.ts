import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { createApp } from '../src/app.js';

async function withServer(
  app: ReturnType<typeof createApp>,
  fn: (baseUrl: string) => Promise<void>,
) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

test('GET /api/health returns 200 when database is connected', async () => {
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    checkDb: async () => ({ connected: true }),
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');

    const body = (await res.json()) as {
      success: boolean;
      status: string;
      database: string;
    };
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
  });
});

test('GET /api/health returns 503 degraded when database is unavailable', async () => {
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    checkDb: async () => ({ connected: false, reason: 'Connection refused' }),
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 503);

    const body = (await res.json()) as {
      success: boolean;
      status: string;
      database: string;
    };
    assert.equal(body.success, false);
    assert.equal(body.status, 'degraded');
    assert.equal(body.database, 'unavailable');
  });
});

test('Unknown route returns 404 JSON without internal details', async () => {
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    checkDb: async () => ({ connected: true }),
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`);
    assert.equal(res.status, 404);

    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, 'Requested API route was not found.');
  });
});
