import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { RequestHandler } from 'express';
import { createApp } from '../src/app.js';
import type { ArtworkRepository, StoredArtworkFile } from '../src/repositories/artwork.repository.js';
import type { EnquiryRepository } from '../src/repositories/enquiry.repository.js';
import type { OrderRepository, StoredOrder } from '../src/repositories/order.repository.js';
import type { AppUser, UserRepository } from '../src/repositories/user.repository.js';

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

function makeAuthMock(role: 'customer' | 'admin') {
  const user: AppUser = {
    id: `user-${role}`,
    auth0Sub: `auth0|${role}`,
    email: `${role}@example.com`,
    name: role === 'admin' ? 'Studio Admin' : 'Regular Customer',
    phone: null,
    role,
    createdAt: new Date().toISOString(),
  };

  const verifier: RequestHandler = (req, _res, next) => {
    (req as unknown as { auth?: { payload?: Record<string, unknown> } }).auth = {
      payload: { sub: user.auth0Sub, email: user.email, name: user.name },
    };
    next();
  };

  const userRepo: UserRepository = {
    async upsertByAuth0Sub() {
      return user;
    },
    async listEnquiriesByUserId() {
      return [];
    },
  };

  return { user, verifier, userRepo };
}

test('GET /api/admin/overview rejects non-admin users with 403', async () => {
  const { verifier, userRepo } = makeAuthMock('customer');
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: userRepo,
    jwtVerifier: verifier,
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/admin/overview`);
    assert.equal(res.status, 403);
  });
});

test('Admin can create quote, approve artwork, update status, and customer can confirm order', async () => {
  const orders: StoredOrder[] = [];
  const artwork: StoredArtworkFile[] = [
    {
      id: 'art-1',
      userId: 'user-customer',
      enquiryId: '11111111-1111-4111-8111-111111111111',
      fileKey: 'artwork/user-customer/card.pdf',
      originalFilename: 'card.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
      productId: 'offset-400-thick',
      specSummary: null,
      status: 'uploaded',
      reviewNote: null,
      createdAt: new Date().toISOString(),
    },
  ];

  const mockOrderRepo: OrderRepository = {
    async createFromEnquiry(input) {
      const order: StoredOrder = {
        id: input.id,
        orderNumber: input.orderNumber,
        userId: 'user-customer',
        enquiryId: input.enquiryId,
        artworkFileId: 'art-1',
        title: 'Visiting cards',
        quantity: 500,
        quoteAmountInr: input.quoteAmountInr,
        gstAmountInr: input.gstAmountInr ?? null,
        turnaroundDays: input.turnaroundDays ?? null,
        adminNotes: input.adminNotes ?? null,
        trackingCode: null,
        status: 'quoted',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      orders.push(order);
      return order;
    },
    async listAllOrders() {
      return orders;
    },
    async listAllEnquiries() {
      return [];
    },
    async listOrdersByUserId(userId) {
      return orders.filter((o) => o.userId === userId);
    },
    async updateOrderStatus(id, patch) {
      const o = orders.find((x) => x.id === id);
      if (!o) return null;
      o.status = patch.status;
      if (patch.trackingCode !== undefined) o.trackingCode = patch.trackingCode;
      return o;
    },
    async confirmOrderByCustomer(id, userId) {
      const o = orders.find((x) => x.id === id && x.userId === userId && x.status === 'quoted');
      if (!o) return null;
      o.status = 'confirmed';
      return o;
    },
  };

  const mockArtworkRepo: ArtworkRepository = {
    async create(input) {
      return { ...artwork[0], ...input };
    },
    async listByUserId() {
      return artwork;
    },
    async listAll() {
      return artwork;
    },
    async findById(id) {
      return artwork.find((a) => a.id === id) ?? null;
    },
    async findByIdAndUser() {
      return null;
    },
    async linkToEnquiry() {},
    async updateReviewStatus(id, patch) {
      const a = artwork.find((x) => x.id === id);
      if (!a) return null;
      a.status = patch.status;
      a.reviewNote = patch.reviewNote ?? null;
      return a;
    },
  };

  const adminAuth = makeAuthMock('admin');
  const adminApp = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: adminAuth.userRepo,
    orderRepository: mockOrderRepo,
    artworkRepository: mockArtworkRepo,
    jwtVerifier: adminAuth.verifier,
  });

  let createdOrderId = '';
  await withServer(adminApp, async (baseUrl) => {
    const createRes = await fetch(`${baseUrl}/api/admin/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enquiryId: '11111111-1111-4111-8111-111111111111',
        quoteAmountInr: 1850,
        gstAmountInr: 333,
        turnaroundDays: 3,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as { data: { order: StoredOrder } };
    createdOrderId = created.data.order.id;
    assert.equal(created.data.order.status, 'quoted');

    const artRes = await fetch(`${baseUrl}/api/admin/artwork/art-1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved', reviewNote: 'Bleed looks clean.' }),
    });
    assert.equal(artRes.status, 200);
    const artBody = (await artRes.json()) as { data: { artwork: StoredArtworkFile } };
    assert.equal(artBody.data.artwork.status, 'approved');
  });

  const custAuth = makeAuthMock('customer');
  const custApp = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: custAuth.userRepo,
    orderRepository: mockOrderRepo,
    jwtVerifier: custAuth.verifier,
  });

  await withServer(custApp, async (baseUrl) => {
    const confirmRes = await fetch(`${baseUrl}/api/my/orders/${createdOrderId}/confirm`, {
      method: 'POST',
    });
    assert.equal(confirmRes.status, 200);
    const confirmBody = (await confirmRes.json()) as { data: { order: StoredOrder } };
    assert.equal(confirmBody.data.order.status, 'confirmed');
  });
});
