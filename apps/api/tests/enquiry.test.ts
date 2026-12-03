import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { createApp } from '../src/app.js';
import type { EnquiryRepository } from '../src/repositories/enquiry.repository.js';
import type { EmailService } from '../src/services/email.service.js';
import type { CreateEnquiryInput } from '../src/validators/enquiry.schema.js';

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

function createMemoryRepo(): {
  repo: EnquiryRepository;
  records: Array<{ id: string; input: CreateEnquiryInput }>;
} {
  const records: Array<{ id: string; input: CreateEnquiryInput }> = [];
  return {
    records,
    repo: {
      async create(id, input) {
        records.push({ id, input });
        return { id, createdAt: new Date().toISOString() };
      },
    },
  };
}

test('POST /api/enquiries validates, stores record, and returns 201 UUID', async () => {
  const { repo, records } = createMemoryRepo();
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: repo,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:4321',
      },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        phone: '+91 98290 12345',
        email: 'aarav@example.com',
        service: 'Visiting Cards',
        quantity: 500,
        message: 'Looking for matte textured visiting cards.',
        source: 'Shree Computers & Printers Website',
      }),
    });

    assert.equal(res.status, 201);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:4321');

    const body = (await res.json()) as {
      success: boolean;
      message: string;
      data: { id: string };
    };
    assert.equal(body.success, true);
    assert.ok(body.data.id.length > 10);
    assert.equal(records.length, 1);
    assert.equal(records[0].input.service, 'Visiting Cards');
    assert.equal(records[0].input.quantity, 500);
  });
});

test('POST /api/enquiries rejects invalid phone number with 400', async () => {
  const { repo } = createMemoryRepo();
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: repo,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        phone: '123',
        service: 'Visiting Cards',
        message: 'Need 500 cards.',
      }),
    });

    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, 'Please provide a valid phone number.');
  });
});

test('POST /api/enquiries rejects missing required fields with 400', async () => {
  const { repo } = createMemoryRepo();
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: repo,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav',
        phone: '9829012345',
      }),
    });

    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
  });
});

test('CORS rejects unauthorized frontend origins with 403', async () => {
  const { repo } = createMemoryRepo();
  const app = createApp({
    allowedOrigins: ['https://anyprint4ufrontend.vercel.app'],
    enquiryRepository: repo,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://untrusted-site.example.com',
      },
      body: JSON.stringify({
        name: 'Test User',
        phone: '9829012345',
        service: 'Packaging',
        message: 'Testing CORS policy enforcement.',
      }),
    });

    assert.equal(res.status, 403);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
  });
});

test('Rate limiter blocks excessive enquiry submissions with 429', async () => {
  const { repo } = createMemoryRepo();
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: repo,
    enquiryRateLimitMax: 2,
  });

  const payload = JSON.stringify({
    name: 'Test User',
    phone: '9829012345',
    service: 'Flyers & Brochures',
    email: 'test@example.com',
    quantity: 500,
    message: 'Need flyers for upcoming Jaipur showcase.',
  });

  await withServer(app, async (baseUrl) => {
    const r1 = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });
    const r2 = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });
    const r3 = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });

    assert.equal(r1.status, 201);
    assert.equal(r2.status, 201);
    assert.equal(r3.status, 429);
  });
});

test('Database failures do not leak internal error details to client', async () => {
  const failingRepo: EnquiryRepository = {
    async create() {
      throw new Error('FATAL: password authentication failed for user neondb_owner');
    },
  };

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: failingRepo,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        phone: '9829012345',
        email: 'test@example.com',
        quantity: 250,
        service: 'Corporate Gifting',
        message: 'Testing opaque database error handling.',
      }),
    });

    assert.equal(res.status, 500);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.ok(!body.message.includes('neondb_owner'));
    assert.ok(!body.message.includes('FATAL'));
  });
});

test('POST /api/enquiries triggers studio alert and customer confirmation emails', async () => {
  const { repo } = createMemoryRepo();
  const studioAlerts: Array<{ enquiryId: string; email?: string; service: string }> = [];
  const confirmations: Array<{ to: string; enquiryId: string; service: string }> = [];

  const mockEmailService: EmailService = {
    async sendNewEnquiryAlert(input) {
      studioAlerts.push({
        enquiryId: input.enquiryId,
        email: input.email,
        service: input.service,
      });
    },
    async sendEnquiryConfirmation(input) {
      confirmations.push({
        to: input.to,
        enquiryId: input.enquiryId,
        service: input.service,
      });
    },
    async sendOrderStatusEmail() {},
  };

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: repo,
    emailService: mockEmailService,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Meera Joshi',
        phone: '+91 98290 55555',
        email: 'meera@example.com',
        service: 'Packaging & labels',
        quantity: 1000,
        message: 'Custom printed mono cartons for skincare line.',
      }),
    });

    assert.equal(res.status, 201);
    const body = (await res.json()) as { success: boolean; data: { id: string } };
    assert.equal(body.success, true);

    assert.equal(studioAlerts.length, 1);
    assert.equal(studioAlerts[0].enquiryId, body.data.id);
    assert.equal(studioAlerts[0].email, 'meera@example.com');
    assert.equal(studioAlerts[0].service, 'Packaging & labels');

    assert.equal(confirmations.length, 1);
    assert.equal(confirmations[0].to, 'meera@example.com');
    assert.equal(confirmations[0].enquiryId, body.data.id);
    assert.equal(confirmations[0].service, 'Packaging & labels');
  });
});
