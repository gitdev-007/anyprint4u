import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import type { RequestHandler } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import type { OrderRepository } from '../repositories/order.repository.js';
import { pgOrderRepository } from '../repositories/order.repository.js';
import type { PaymentRepository } from '../repositories/payment.repository.js';
import { pgPaymentRepository } from '../repositories/payment.repository.js';
import type { EmailService } from '../services/email.service.js';
import { resendEmailService } from '../services/email.service.js';
import type { PaymentGatewayService } from '../services/razorpay.service.js';
import { razorpayService } from '../services/razorpay.service.js';

const verifyCheckoutSchema = z.object({
  razorpayOrderId: z.string().trim().min(1),
  razorpayPaymentId: z.string().trim().min(1),
  razorpaySignature: z.string().trim().min(1),
});

export interface PaymentRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  orderRepository?: OrderRepository;
  paymentRepository?: PaymentRepository;
  paymentGateway?: PaymentGatewayService;
  emailService?: EmailService;
}

export function createPaymentRouter(options: PaymentRouterOptions): Router {
  const router = Router();
  const orderRepo = options.orderRepository ?? pgOrderRepository;
  const paymentRepo = options.paymentRepository ?? pgPaymentRepository;
  const gateway = options.paymentGateway ?? razorpayService;
  const mailer = options.emailService ?? resendEmailService;

  router.post(
    '/my/orders/:id/pay',
    options.requireAuth,
    options.attachUser,
    async (req, res, next) => {
      try {
        const user = req.appUser;
        if (!user) {
          res.status(401).json({ success: false, message: 'Authentication required.' });
          return;
        }
        if (!gateway.isConfigured()) {
          res.status(503).json({
            success: false,
            message: 'Online payments are not configured yet. Please contact studio desk.',
          });
          return;
        }

        const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const order = await orderRepo.findOrderByIdAndUser(orderId ?? '', user.id);
        if (!order || (order.status !== 'quoted' && order.status !== 'confirmed')) {
          res.status(404).json({
            success: false,
            message: 'Payable quote or confirmed order not found.',
          });
          return;
        }

        const totalInr = (order.quoteAmountInr ?? 0) + (order.gstAmountInr ?? 0);
        const amountPaise = Math.round(totalInr * 100);
        if (amountPaise <= 0) {
          res.status(400).json({ success: false, message: 'Order quote amount must be positive.' });
          return;
        }

        const rzpOrder = await gateway.createOrder({
          amountPaise,
          currency: 'INR',
          receipt: order.orderNumber,
        });

        await paymentRepo.create({
          id: randomUUID(),
          orderId: order.id,
          userId: user.id,
          razorpayOrderId: rzpOrder.id,
          amountPaise,
          currency: rzpOrder.currency,
        });

        res.status(201).json({
          success: true,
          data: {
            razorpayOrderId: rzpOrder.id,
            amountPaise,
            currency: rzpOrder.currency,
            keyId: gateway.getPublicKeyId(),
            orderNumber: order.orderNumber,
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    '/my/orders/:id/verify-payment',
    options.requireAuth,
    options.attachUser,
    async (req, res, next) => {
      try {
        const user = req.appUser;
        if (!user) {
          res.status(401).json({ success: false, message: 'Authentication required.' });
          return;
        }
        const parsed = verifyCheckoutSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ success: false, message: 'Invalid payment verification payload.' });
          return;
        }

        const valid = gateway.verifyCheckoutSignature(parsed.data);
        if (!valid) {
          res.status(400).json({ success: false, message: 'Invalid payment signature.' });
          return;
        }

        const captured = await paymentRepo.markCapturedByRazorpayOrderId({
          razorpayOrderId: parsed.data.razorpayOrderId,
          razorpayPaymentId: parsed.data.razorpayPaymentId,
        });

        if (!captured) {
          res.status(404).json({ success: false, message: 'Payment record not found.' });
          return;
        }

        const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const updatedOrder = await orderRepo.findOrderByIdAndUser(orderId ?? '', user.id);

        if (user.email) {
          void mailer.sendOrderStatusEmail({
            to: user.email,
            subject: `Payment Received — ${updatedOrder?.orderNumber ?? 'Shree Printers Order'}`,
            heading: 'Thank you! Your payment has been confirmed.',
            bodyText: `Payment ID: ${parsed.data.razorpayPaymentId}\nAmount: ₹${(captured.amountPaise / 100).toLocaleString('en-IN')}\nYour print job is now moving into production.`,
          });
        }
        if (env.studioAlertEmail) {
          void mailer.sendOrderStatusEmail({
            to: env.studioAlertEmail,
            subject: `[Payment Captured] ${updatedOrder?.orderNumber ?? captured.orderId}`,
            heading: 'Customer payment captured via Razorpay',
            bodyText: `Order: ${updatedOrder?.orderNumber ?? captured.orderId}\nPayment ID: ${parsed.data.razorpayPaymentId}\nAmount: ₹${(captured.amountPaise / 100).toLocaleString('en-IN')}`,
          });
        }

        res.json({
          success: true,
          message: 'Payment verified and order marked as paid.',
          data: { payment: captured, order: updatedOrder },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}

export interface WebhookRouterOptions {
  paymentRepository?: PaymentRepository;
  paymentGateway?: PaymentGatewayService;
  emailService?: EmailService;
}

export function createWebhookRouter(options: WebhookRouterOptions = {}): Router {
  const router = Router();
  const paymentRepo = options.paymentRepository ?? pgPaymentRepository;
  const gateway = options.paymentGateway ?? razorpayService;
  const mailer = options.emailService ?? resendEmailService;

  router.post('/razorpay', async (req, res, next) => {
    try {
      const signature = String(req.headers['x-razorpay-signature'] ?? '');
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body ?? {}));

      if (!gateway.verifyWebhookSignature(rawBody, signature)) {
        res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
        return;
      }

      const event = JSON.parse(rawBody.toString('utf8')) as {
        event?: string;
        payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number } } };
      };

      if (event.event === 'payment.captured') {
        const entity = event.payload?.payment?.entity;
        if (entity?.order_id && entity?.id) {
          const captured = await paymentRepo.markCapturedByRazorpayOrderId({
            razorpayOrderId: entity.order_id,
            razorpayPaymentId: entity.id,
          });
          if (captured && env.studioAlertEmail) {
            void mailer.sendOrderStatusEmail({
              to: env.studioAlertEmail,
              subject: `[Webhook] Payment Captured — ${entity.order_id}`,
              heading: 'Razorpay Webhook Confirmed Payment',
              bodyText: `Payment ID: ${entity.id}\nAmount: ₹${(captured.amountPaise / 100).toLocaleString('en-IN')}`,
            });
          }
        }
      }

      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
