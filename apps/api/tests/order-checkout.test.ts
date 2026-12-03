import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { RequestHandler } from 'express';
import { createApp } from '../src/app.js';
import type { EnquiryRepository } from '../src/repositories/enquiry.repository.js';
import type {
  CreateCheckoutOrderInput,
  OrderRepository,
  StoredOrder,
} from '../src/repositories/order.repository.js';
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

function makeSampleCheckoutBody() {
  return {
    name: 'Aarav Sharma',
    phone: '9876543210',
    email: 'aarav@example.com',
    deliveryAddress: 'MI Road, Jaipur 302001',
    items: [
      {
        productId: 'offset-500-ultra',
        title: 'Ultra Thick - Paper Card',
        serviceName: 'Visiting cards',
        finish: 'Velvet',
        quantityLabel: '500 Cards',
        quantityNumber: 500,
        printing: 'Front & Back (Both Sides)',
        spotUv: 'No Spot UV',
        foil: 'Gold Foil',
        cutting: 'Rounded Corners',
        designMode: 'upload',
        deliveryMode: 'delivery',
        estimatedSubtotalInr: 1850,
      },
    ],
  };
}

test('Guest can place order at checkout, and payment/claim require sign-in', async () => {
  const orders: StoredOrder[] = [];
  const signedInUser: AppUser = {
    id: 'user-checkout-1',
    auth0Sub: 'auth0|checkout1',
    email: 'aarav@example.com',
    name: 'Aarav Sharma',
    phone: '9876543210',
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  const mockOrderRepo: OrderRepository = {
    async createFromEnquiry() {
      throw new Error('Not used');
    },
    async createCheckoutOrder(input: CreateCheckoutOrderInput) {
      const created: StoredOrder = {
        id: input.orderId,
        orderNumber: input.orderNumber,
        userId: input.userId,
        enquiryId: input.enquiryId,
        artworkFileId: input.artworkFileId,
        title: input.title,
        quantity: input.quantity,
        quoteAmountInr: input.quoteAmountInr,
        gstAmountInr: input.gstAmountInr,
        turnaroundDays: input.turnaroundDays,
        adminNotes: input.adminNotes,
        trackingCode: null,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      orders.push(created);
      return created;
    },
    async claimGuestOrder(id, userId) {
      const found = orders.find((o) => o.id === id);
      if (!found) return null;
      if (found.userId === null) {
        found.userId = userId;
      }
      return found.userId === userId ? found : null;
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
    async findOrderByIdAndUser(id, userId) {
      return orders.find((o) => o.id === id && o.userId === userId) ?? null;
    },
    async updateOrderStatus() {
      return null;
    },
    async confirmOrderByCustomer() {
      return null;
    },
  };

  const mockUserRepo: UserRepository = {
    async upsertByAuth0Sub() {
      return signedInUser;
    },
    async listEnquiriesByUserId() {
      return [];
    },
  };

  const jwtVerifier: RequestHandler = (req, res, next) => {
    const auth = req.headers.authorization;
    if (auth === 'Bearer valid-token') {
      req.auth = {
        payload: {
          sub: signedInUser.auth0Sub,
          email: signedInUser.email,
          email_verified: true,
        },
        header: { alg: 'RS256', typ: 'JWT' },
        token: 'valid-token',
      };
      next();
      return;
    }
    res.status(401).json({ success: false, message: 'Unauthorized' });
  };

  const app = createApp({
    enquiryRepository: noopEnquiryRepo,
    orderRepository: mockOrderRepo,
    userRepository: mockUserRepo,
    jwtVerifier,
  });

  await withServer(app, async (baseUrl) => {
    // 1. Guest places order without token
    const guestRes = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(makeSampleCheckoutBody()),
    });
    assert.equal(guestRes.status, 201);
    const guestJson = (await guestRes.json()) as {
      success: boolean;
      data: {
        order: StoredOrder;
        claimToken: string;
        requiresAuthForPayment: boolean;
      };
    };
    assert.equal(guestJson.success, true);
    assert.equal(guestJson.data.order.userId, null);
    assert.equal(guestJson.data.order.status, 'confirmed');
    assert.equal(guestJson.data.order.quoteAmountInr, 1850);
    assert.equal(guestJson.data.order.gstAmountInr, 333);
    assert.equal(guestJson.data.requiresAuthForPayment, true);
    assert.ok(guestJson.data.claimToken.length >= 32);

    // 2. Guest cannot pay without signing in
    const unauthPayRes = await fetch(`${baseUrl}/api/my/orders/${guestJson.data.order.id}/pay`, {
      method: 'POST',
    });
    assert.equal(unauthPayRes.status, 401);

    // 3. Guest cannot upload document without signing in
    const unauthUploadRes = await fetch(`${baseUrl}/api/uploads`, {
      method: 'POST',
    });
    assert.equal(unauthUploadRes.status, 401);

    // 4. After signing in, user can claim the guest order
    const claimRes = await fetch(`${baseUrl}/api/my/orders/${guestJson.data.order.id}/claim`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({ claimToken: guestJson.data.claimToken }),
    });
    assert.equal(claimRes.status, 200);
    const claimJson = (await claimRes.json()) as {
      success: boolean;
      data: { order: StoredOrder };
    };
    assert.equal(claimJson.data.order.userId, signedInUser.id);

    // 5. Signed-in user can also place an order directly linked to their account
    const authCheckoutRes = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify(makeSampleCheckoutBody()),
    });
    assert.equal(authCheckoutRes.status, 201);
    const authCheckoutJson = (await authCheckoutRes.json()) as {
      data: { order: StoredOrder; requiresAuthForPayment: boolean };
    };
    assert.equal(authCheckoutJson.data.order.userId, signedInUser.id);
    assert.equal(authCheckoutJson.data.requiresAuthForPayment, false);
  });
});
