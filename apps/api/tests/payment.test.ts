import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { RequestHandler } from 'express';
import { createApp } from '../src/app.js';
import type { EnquiryRepository } from '../src/repositories/enquiry.repository.js';
import type { OrderRepository, StoredOrder } from '../src/repositories/order.repository.js';
import type { PaymentRepository, StoredPayment } from '../src/repositories/payment.repository.js';
import type { AppUser, UserRepository } from '../src/repositories/user.repository.js';
import type { PaymentGatewayService } from '../src/services/razorpay.service.js';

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

test('Payment creation, checkout verification, and Razorpay webhook update order to paid', async () => {
  const user: AppUser = {
    id: 'user-pay-1',
    auth0Sub: 'auth0|pay1',
    email: 'buyer@example.com',
    name: 'Buyer',
    phone: null,
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  const order: StoredOrder = {
    id: 'ord-1',
    orderNumber: 'SCP-2026-0001',
    userId: 'user-pay-1',
    enquiryId: 'enq-1',
    artworkFileId: null,
    title: 'Visiting Cards',
    quantity: 500,
    quoteAmountInr: 1000,
    gstAmountInr: 180,
    turnaroundDays: 3,
    adminNotes: null,
    trackingCode: null,
    status: 'quoted',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const payments: StoredPayment[] = [];
  const webhookSecret = 'whsec_test_123';
  const keySecret = 'rzp_sec_test_123';

  const mockOrderRepo: OrderRepository = {
    async createFromEnquiry() {
      return order;
    },
    async listAllOrders() {
      return [order];
    },
    async listAllEnquiries() {
      return [];
    },
    async listOrdersByUserId() {
      return [order];
    },
    async findOrderByIdAndUser(id, userId) {
      return id === order.id && userId === user.id ? order : null;
    },
    async updateOrderStatus() {
      return order;
    },
    async confirmOrderByCustomer() {
      return order;
    },
  };

  const mockPaymentRepo: PaymentRepository = {
    async create(input) {
      const p: StoredPayment = {
        id: input.id,
        orderId: input.orderId,
        userId: input.userId,
        razorpayOrderId: input.razorpayOrderId,
        razorpayPaymentId: null,
        amountPaise: input.amountPaise,
        currency: input.currency ?? 'INR',
        status: 'created',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      payments.push(p);
      return p;
    },
    async markCapturedByRazorpayOrderId(input) {
      const p = payments.find((x) => x.razorpayOrderId === input.razorpayOrderId);
      if (!p) return null;
      p.status = 'captured';
      p.razorpayPaymentId = input.razorpayPaymentId;
      order.status = 'paid';
      return p;
    },
  };

  const mockGateway: PaymentGatewayService = {
    isConfigured: () => true,
    getPublicKeyId: () => 'rzp_test_key',
    async createOrder(input) {
      return { id: 'order_rzp_123', amount: input.amountPaise, currency: 'INR' };
    },
    verifyCheckoutSignature(input) {
      const expected = createHmac('sha256', keySecret)
        .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
        .digest('hex');
      return expected === input.razorpaySignature;
    },
    verifyWebhookSignature(rawBody, signature) {
      const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
      return expected === signature;
    },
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

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: userRepo,
    orderRepository: mockOrderRepo,
    paymentRepository: mockPaymentRepo,
    paymentGateway: mockGateway,
    jwtVerifier: verifier,
  });

  await withServer(app, async (baseUrl) => {
    const payRes = await fetch(`${baseUrl}/api/my/orders/ord-1/pay`, { method: 'POST' });
    assert.equal(payRes.status, 201);
    const payBody = (await payRes.json()) as {
      data: { razorpayOrderId: string; amountPaise: number };
    };
    assert.equal(payBody.data.razorpayOrderId, 'order_rzp_123');
    assert.equal(payBody.data.amountPaise, 118000);

    // Bad signature rejected with 400
    const badRes = await fetch(`${baseUrl}/api/my/orders/ord-1/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpayOrderId: 'order_rzp_123',
        razorpayPaymentId: 'pay_rzp_456',
        razorpaySignature: 'tampered',
      }),
    });
    assert.equal(badRes.status, 400);

    // Valid signature marks order paid
    const validSig = createHmac('sha256', keySecret)
      .update('order_rzp_123|pay_rzp_456')
      .digest('hex');
    const okRes = await fetch(`${baseUrl}/api/my/orders/ord-1/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpayOrderId: 'order_rzp_123',
        razorpayPaymentId: 'pay_rzp_456',
        razorpaySignature: validSig,
      }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(order.status, 'paid');

    // Webhook with valid raw-body signature succeeds
    const whPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_rzp_456', order_id: 'order_rzp_123', amount: 118000 } } },
    });
    const whSig = createHmac('sha256', webhookSecret).update(whPayload).digest('hex');
    const whRes = await fetch(`${baseUrl}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': whSig },
      body: whPayload,
    });
    assert.equal(whRes.status, 200);
  });
});
