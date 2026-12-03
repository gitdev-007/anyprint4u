import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import type { RequestHandler } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth.middleware.js';
import type { ArtworkRepository } from '../repositories/artwork.repository.js';
import { pgArtworkRepository } from '../repositories/artwork.repository.js';
import type { OrderRepository } from '../repositories/order.repository.js';
import { pgOrderRepository } from '../repositories/order.repository.js';
import type { StorageService } from '../services/storage.service.js';
import { neonStorageService } from '../services/storage.service.js';

const createOrderSchema = z.object({
  enquiryId: z.string().uuid(),
  quoteAmountInr: z.coerce.number().int().min(0).max(50_000_000),
  gstAmountInr: z.coerce.number().int().min(0).max(10_000_000).optional(),
  turnaroundDays: z.coerce.number().int().min(1).max(120).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
});

const updateOrderSchema = z.object({
  status: z.enum([
    'quoted',
    'confirmed',
    'paid',
    'in_production',
    'ready_for_dispatch',
    'dispatched',
    'cancelled',
  ]),
  trackingCode: z.string().trim().max(120).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
});

const reviewArtworkSchema = z.object({
  status: z.enum(['uploaded', 'approved', 'needs_fix']),
  reviewNote: z.string().trim().max(500).optional(),
});

export interface AdminRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  orderRepository?: OrderRepository;
  artworkRepository?: ArtworkRepository;
  storageService?: StorageService;
}

export function createAdminRouter(options: AdminRouterOptions): Router {
  const router = Router();
  const orderRepo = options.orderRepository ?? pgOrderRepository;
  const artworkRepo = options.artworkRepository ?? pgArtworkRepository;
  const storage = options.storageService ?? neonStorageService;

  router.use('/admin', options.requireAuth, options.attachUser, requireAdmin);

  router.get('/admin/overview', async (_req, res, next) => {
    try {
      const [enquiries, artworkFiles, orders] = await Promise.all([
        orderRepo.listAllEnquiries(),
        artworkRepo.listAll(),
        orderRepo.listAllOrders(),
      ]);
      res.json({
        success: true,
        data: { enquiries, artworkFiles, orders },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/orders', async (req, res, next) => {
    try {
      const parsed = createOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid quote parameters.',
        });
        return;
      }

      const id = randomUUID();
      const shortNum = `SCP-${new Date().getFullYear()}-${id.slice(0, 6).toUpperCase()}`;
      const order = await orderRepo.createFromEnquiry({
        id,
        orderNumber: shortNum,
        ...parsed.data,
      });

      res.status(201).json({
        success: true,
        message: `Quote ${order.orderNumber} created.`,
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/orders/:id', async (req, res, next) => {
    try {
      const parsed = updateOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid order update payload.',
        });
        return;
      }

      const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const updated = await orderRepo.updateOrderStatus(orderId ?? '', parsed.data);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Order not found.' });
        return;
      }

      res.json({
        success: true,
        message: 'Order updated.',
        data: { order: updated },
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/artwork/:id', async (req, res, next) => {
    try {
      const parsed = reviewArtworkSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid artwork review status.',
        });
        return;
      }

      const artworkId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const updated = await artworkRepo.updateReviewStatus(artworkId ?? '', parsed.data);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Artwork file not found.' });
        return;
      }

      res.json({
        success: true,
        message: 'Artwork review status updated.',
        data: { artwork: updated },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/admin/artwork/:id/download', async (req, res, next) => {
    try {
      const artworkId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const artwork = await artworkRepo.findById(artworkId ?? '');
      if (!artwork) {
        res.status(404).json({ success: false, message: 'Artwork file not found.' });
        return;
      }
      const downloadUrl = await storage.getSignedDownloadUrl(artwork.fileKey, 3600);
      res.json({
        success: true,
        data: { downloadUrl },
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
