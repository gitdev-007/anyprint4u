import { createHmac, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';

export interface RazorpayOrderResult {
  id: string;
  amount: number;
  currency: string;
}

export interface PaymentGatewayService {
  isConfigured(): boolean;
  getPublicKeyId(): string;
  createOrder(input: {
    amountPaise: number;
    currency?: string;
    receipt: string;
  }): Promise<RazorpayOrderResult>;
  verifyCheckoutSignature(input: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): boolean;
  verifyWebhookSignature(rawBody: string | Buffer, signature: string): boolean;
}

let cachedRazorpay: Razorpay | null = null;

function getRazorpayClient(): Razorpay {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    throw new Error('Razorpay keys are not configured.');
  }
  if (!cachedRazorpay) {
    cachedRazorpay = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }
  return cachedRazorpay;
}

function safeEqualHex(expectedHex: string, actualHex: string): boolean {
  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(actualHex, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export const razorpayService: PaymentGatewayService = {
  isConfigured(): boolean {
    return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
  },

  getPublicKeyId(): string {
    return env.razorpayKeyId;
  },

  async createOrder(input): Promise<RazorpayOrderResult> {
    const client = getRazorpayClient();
    const order = await client.orders.create({
      amount: input.amountPaise,
      currency: input.currency ?? 'INR',
      receipt: input.receipt.slice(0, 40),
    });
    return {
      id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
    };
  },

  verifyCheckoutSignature(input): boolean {
    if (!env.razorpayKeySecret || !input.razorpaySignature) return false;
    const expected = createHmac('sha256', env.razorpayKeySecret)
      .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
      .digest('hex');
    return safeEqualHex(expected, input.razorpaySignature);
  },

  verifyWebhookSignature(rawBody, signature): boolean {
    if (!env.razorpayWebhookSecret || !signature) return false;
    const expected = createHmac('sha256', env.razorpayWebhookSecret)
      .update(rawBody)
      .digest('hex');
    return safeEqualHex(expected, signature);
  },
};
