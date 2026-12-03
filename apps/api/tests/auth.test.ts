import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { RequestHandler } from 'express';
import { createApp } from '../src/app.js';
import type { AppUser, UserRepository } from '../src/repositories/user.repository.js';
import type { EnquiryRepository } from '../src/repositories/enquiry.repository.js';

async function withServer(
  app: ReturnType<typeof createApp>,
  run: (baseUrl: string) => Promise<void>,
) {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

const noopEnquiryRepo: EnquiryRepository = {
  async create(id) {
    return { id, createdAt: new Date().toISOString() };
  },
};

test('GET /api/me rejects unauthenticated requests with 401', async () => {
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/me`);
    assert.equal(res.status, 401);
  });
});

test('GET /api/me and GET /api/my/enquiries sync user and return enquiries for valid JWT', async () => {
  const mockUser: AppUser = {
    id: 'user-uuid-1',
    auth0Sub: 'auth0|test123',
    email: 'aarav@example.com',
    name: 'Aarav Sharma',
    phone: null,
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  const mockUserRepo: UserRepository = {
    async upsertByAuth0Sub(input) {
      assert.equal(input.auth0Sub, 'auth0|test123');
      return mockUser;
    },
    async listEnquiriesByUserId(userId) {
      assert.equal(userId, 'user-uuid-1');
      return [
        {
          id: 'enq-1',
          name: 'Aarav Sharma',
          phone: '9829012345',
          email: 'aarav@example.com',
          service: 'Visiting Cards',
          quantity: 500,
          message: 'Need 500 matte visiting cards.',
          status: 'new',
          createdAt: new Date().toISOString(),
        },
      ];
    },
  };

  const mockVerifier: RequestHandler = (req, _res, next) => {
    (req as unknown as { auth?: { payload?: Record<string, unknown> } }).auth = {
      payload: {
        sub: 'auth0|test123',
        email: 'aarav@example.com',
        name: 'Aarav Sharma',
      },
    };
    next();
  };

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: mockUserRepo,
    jwtVerifier: mockVerifier,
  });

  await withServer(app, async (baseUrl) => {
    const meRes = await fetch(`${baseUrl}/api/me`);
    assert.equal(meRes.status, 200);
    const meBody = (await meRes.json()) as { success: boolean; data: { user: AppUser } };
    assert.equal(meBody.success, true);
    assert.equal(meBody.data.user.auth0Sub, 'auth0|test123');

    const enqRes = await fetch(`${baseUrl}/api/my/enquiries`);
    assert.equal(enqRes.status, 200);
    const enqBody = (await enqRes.json()) as {
      success: boolean;
      data: { enquiries: Array<{ id: string; service: string }> };
    };
    assert.equal(enqBody.data.enquiries.length, 1);
    assert.equal(enqBody.data.enquiries[0].service, 'Visiting Cards');
  });
});

test('GET /api/me rejects unverified email tokens with 403', async () => {
  const unverifiedVerifier: RequestHandler = (req, _res, next) => {
    (req as unknown as { auth?: { payload?: Record<string, unknown> } }).auth = {
      payload: {
        sub: 'auth0|unverified',
        'https://shreeprinters.com/email_verified': false,
      },
    };
    next();
  };

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    jwtVerifier: unverifiedVerifier,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/me`);
    assert.equal(res.status, 403);
  });
});

test('PATCH /api/me updates user full name and phone', async () => {
  const user: AppUser = {
    id: 'user-uuid-profile',
    auth0Sub: 'auth0|profile1',
    email: 'buyer@example.com',
    name: null,
    phone: null,
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  const mockUserRepo: UserRepository = {
    async upsertByAuth0Sub() {
      return user;
    },
    async updateProfile(_id, input) {
      user.name = input.name;
      user.phone = input.phone ?? null;
      return user;
    },
    async listEnquiriesByUserId() {
      return [];
    },
  };

  const mockVerifier: RequestHandler = (req, _res, next) => {
    (req as unknown as { auth?: { payload?: Record<string, unknown> } }).auth = {
      payload: {
        sub: user.auth0Sub,
        'https://shreeprinters.com/email_verified': true,
      },
    };
    next();
  };

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: mockUserRepo,
    jwtVerifier: mockVerifier,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Aarav Sharma', phone: '9829012345' }),
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; data: { user: AppUser } };
    assert.equal(body.data.user.name, 'Aarav Sharma');
    assert.equal(body.data.user.phone, '9829012345');
  });
});
