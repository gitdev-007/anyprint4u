import { createHmac, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import type { RequestHandler } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import type { OrderRepository } from '../repositories/order.repository.js';
import { pgOrderRepository } from '../repositories/order.repository.js';
import type { EmailService } from '../services/email.service.js';
import { resendEmailService } from '../services/email.service.js';
import { createEnquiryRateLimiter } from '../middleware/rate-limiter.js';
import { logger } from '../utils/logger.js';

const checkoutItemSchema = z.object({
  productId: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(160),
  serviceName: z.string().trim().min(1).max(120),
  finish: z.string().trim().min(1).max(80),
  quantityLabel: z.string().trim().min(1).max(80),
  quantityNumber: z.number().int().min(1).max(10_000_000),
  printing: z.string().trim().min(1).max(120),
  spotUv: z.string().trim().min(1).max(120),
  foil: z.string().trim().min(1).max(120),
  cutting: z.string().trim().min(1).max(120),
  designMode: z.enum(['upload', 'designer', 'preflight']),
  deliveryMode: z.enum(['delivery', 'pickup']),
  estimatedSubtotalInr: z.number().int().min(50).max(10_000_000),
  artworkFileId: z.string().uuid().nullable().optional(),
  artworkFilename: z.string().trim().max(200).nullable().optional(),
  artworkNotes: z.string().trim().max(500).optional(),
});

const checkoutOrderSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
      },
      { message: 'Please provide a valid phone or WhatsApp number.' },
    ),
  email: z.string().trim().email('Please provide a valid email address.').max(160),
  deliveryAddress: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
  items: z.array(checkoutItemSchema).min(1, 'Your cart is empty.').max(20),
});

const claimOrderSchema = z.object({
  claimToken: z.string().trim().min(16).max(200),
});

function getClaimSecret(): string {
  return env.adminSessionSecret || env.auth0Audience || 'shree-printers-order-claim-key';
}

export function signOrderClaimToken(orderId: string, orderNumber: string): string {
  return createHmac('sha256', getClaimSecret())
    .update(`${orderId}:${orderNumber}`)
    .digest('hex');
}

function verifyOrderClaimToken(orderId: string, orderNumber: string, token: string): boolean {
  const expected = signOrderClaimToken(orderId, orderNumber);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export interface OrderRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  optionalAuth?: RequestHandler;
  attachOptionalUser?: RequestHandler;
  orderRepository?: OrderRepository;
  emailService?: EmailService;
  maxCheckoutPerWindow?: number;
}

export function createOrderRouter(options: OrderRouterOptions): Router {
  const router = Router();
  const orderRepo = options.orderRepository ?? pgOrderRepository;
  const mailer = options.emailService ?? resendEmailService;
  const checkoutLimiter = createEnquiryRateLimiter(options.maxCheckoutPerWindow);

  const checkoutMiddlewares: RequestHandler[] = [checkoutLimiter];
  if (options.optionalAuth) checkoutMiddlewares.push(options.optionalAuth);
  if (options.attachOptionalUser) checkoutMiddlewares.push(options.attachOptionalUser);

  router.post('/orders/checkout', ...checkoutMiddlewares, async (req, res, next) => {
    try {
      const parsed = checkoutOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Please check your order details.',
        });
        return;
      }

      if (!orderRepo.createCheckoutOrder) {
        res.status(503).json({ success: false, message: 'Checkout is unavailable.' });
        return;
      }

      const { name, phone, email, deliveryAddress, notes, items } = parsed.data;
      const user = req.appUser ?? null;

      const hasDeliveryItem = items.some((item) => item.deliveryMode === 'delivery');
      if (hasDeliveryItem && (!deliveryAddress || deliveryAddress.trim().length < 5)) {
        res.status(400).json({
          success: false,
          message: 'Please enter your delivery address for doorstep delivery items.',
        });
        return;
      }

      const subtotalInr = items.reduce((sum, item) => sum + item.estimatedSubtotalInr, 0);
      const gstAmountInr = Math.round(subtotalInr * 0.18);
      const totalQuantity = items.reduce((sum, item) => sum + item.quantityNumber, 0);

      const firstItem = items[0]!;
      const title =
        items.length === 1
          ? `${firstItem.title} (${firstItem.finish})`
          : `${firstItem.title} + ${items.length - 1} more item${items.length - 1 > 1 ? 's' : ''}`;

      const itemLines = items.map((item, idx) => {
        const artNote =
          user && item.artworkFileId
            ? `Artwork ID: ${item.artworkFileId} (${item.artworkFilename ?? 'uploaded'})`
            : `Design: ${item.designMode}`;
        return `${idx + 1}. ${item.title} [${item.finish}] — ${item.quantityLabel}, ${item.printing}, UV: ${item.spotUv}, Foil: ${item.foil}, Cut: ${item.cutting}, ${item.deliveryMode}, ${artNote}, Est: ₹${item.estimatedSubtotalInr.toLocaleString('en-IN')}${item.artworkNotes ? ` (Notes: ${item.artworkNotes})` : ''}`;
      });

      const enquiryMessage = [
        ...itemLines,
        deliveryAddress ? `Delivery Address: ${deliveryAddress}` : 'Self Pickup: Jaipur Studio',
        notes ? `Customer Notes: ${notes}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const linkedArtworkId = user ? (items.find((i) => i.artworkFileId)?.artworkFileId ?? null) : null;
      const orderId = randomUUID();
      const enquiryId = randomUUID();
      const year = new Date().getFullYear();
      const orderNumber = `SCP-${year}-${randomInt(1000, 9999)}`;

      const order = await orderRepo.createCheckoutOrder({
        enquiryId,
        orderId,
        orderNumber,
        userId: user?.id ?? null,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        service: firstItem.serviceName,
        title,
        quantity: totalQuantity,
        quoteAmountInr: subtotalInr,
        gstAmountInr,
        turnaroundDays: 4,
        artworkFileId: linkedArtworkId,
        enquiryMessage,
        adminNotes: deliveryAddress ? `Delivery: ${deliveryAddress}` : 'Self Pickup (Jaipur Studio)',
      });

      const claimToken = signOrderClaimToken(order.id, order.orderNumber);

      logger.info('Checkout order placed', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        guest: !user,
        itemCount: items.length,
      });

      if (env.studioAlertEmail) {
        void mailer.sendOrderStatusEmail({
          to: env.studioAlertEmail,
          subject: `[New Order] ${order.orderNumber} — ${title}`,
          heading: `New ${user ? 'Account' : 'Guest'} Order Placed`,
          bodyText: `Customer: ${name} (${phone}, ${email})\nOrder: ${order.orderNumber}\nEstimated Total (incl. GST): ₹${(subtotalInr + gstAmountInr).toLocaleString('en-IN')}\n\n${enquiryMessage}`,
        });
      }

      res.status(201).json({
        success: true,
        message: `Order ${order.orderNumber} placed successfully.`,
        data: {
          order,
          claimToken,
          requiresAuthForPayment: !user,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post(
    '/my/orders/:id/claim',
    options.requireAuth,
    options.attachUser,
    async (req, res, next) => {
      try {
        const user = req.appUser;
        if (!user) {
          res.status(401).json({ success: false, message: 'Authentication required.' });
          return;
        }
        const parsed = claimOrderSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ success: false, message: 'Invalid claim token.' });
          return;
        }
        const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!orderId) {
          res.status(400).json({ success: false, message: 'Order ID is required.' });
          return;
        }

        // First check if already owned by this user
        const existingOwned = await orderRepo.findOrderByIdAndUser(orderId, user.id);
        if (existingOwned) {
          res.json({ success: true, data: { order: existingOwned } });
          return;
        }

        const allOrders = await orderRepo.listAllOrders();
        const target = allOrders.find((o) => o.id === orderId);
        if (!target || !verifyOrderClaimToken(target.id, target.orderNumber, parsed.data.claimToken)) {
          res.status(403).json({ success: false, message: 'Unable to verify order claim token.' });
          return;
        }

        const claimed = orderRepo.claimGuestOrder
          ? await orderRepo.claimGuestOrder(target.id, user.id)
          : null;

        if (!claimed) {
          res.status(404).json({ success: false, message: 'Order not found or already claimed.' });
          return;
        }

        res.json({
          success: true,
          message: 'Order linked to your account.',
          data: { order: claimed },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
