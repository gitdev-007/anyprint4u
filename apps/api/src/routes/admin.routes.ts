import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth.middleware.js';
import type { AnalyticsRepository } from '../repositories/analytics.repository.js';
import { pgAnalyticsRepository } from '../repositories/analytics.repository.js';
import type { ArtworkRepository } from '../repositories/artwork.repository.js';
import { pgArtworkRepository } from '../repositories/artwork.repository.js';
import type { MarketRepository } from '../repositories/market.repository.js';
import { pgMarketRepository } from '../repositories/market.repository.js';
import type { OpsRepository } from '../repositories/ops.repository.js';
import { pgOpsRepository } from '../repositories/ops.repository.js';
import type { OrderRepository } from '../repositories/order.repository.js';
import { pgOrderRepository } from '../repositories/order.repository.js';
import {
  isAdminAuthConfigured,
  issueAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
  type AdminCredentialsConfig,
  type VerifiedAdminSession,
} from '../services/admin-auth.service.js';
import type { StorageService } from '../services/storage.service.js';
import { neonStorageService } from '../services/storage.service.js';

declare global {
  namespace Express {
    interface Request {
      adminSession?: VerifiedAdminSession;
    }
  }
}

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.').max(120),
  password: z.string().min(1, 'Password is required.').max(256),
});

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

const createBenchmarkSchema = z.object({
  competitorName: z.string().trim().min(2).max(120),
  serviceCategory: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80).default('Jaipur'),
  competitorPriceInr: z.coerce.number().int().min(0).max(50_000_000),
  ourPriceInr: z.coerce.number().int().min(0).max(50_000_000),
  moq: z.coerce.number().int().min(1).max(1_000_000).nullable().optional(),
  turnaroundDays: z.coerce.number().int().min(1).max(180).nullable().optional(),
  qualityTier: z.enum(['economy', 'standard', 'premium']).default('standard'),
  notes: z.string().trim().max(500).nullable().optional(),
});

const campaignSchema = z.object({
  name: z.string().trim().min(2).max(120),
  channel: z.string().trim().min(2).max(80),
  spendInr: z.coerce.number().int().min(0).max(50_000_000),
  leadsCount: z.coerce.number().int().min(0).max(1_000_000),
  conversionsCount: z.coerce.number().int().min(0).max(1_000_000),
  revenueInr: z.coerce.number().int().min(0).max(500_000_000),
  status: z.enum(['active', 'paused', 'completed']).default('active'),
  startDate: z.string().trim().max(20).nullable().optional(),
  endDate: z.string().trim().max(20).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export interface AdminRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  orderRepository?: OrderRepository;
  artworkRepository?: ArtworkRepository;
  analyticsRepository?: AnalyticsRepository;
  marketRepository?: MarketRepository;
  opsRepository?: OpsRepository;
  storageService?: StorageService;
  adminCredentialsConfig?: AdminCredentialsConfig;
  loginRateLimitMax?: number;
}

const catalogProductSchema = z.object({
  name: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(100),
  baseCostInr: z.coerce.number().int().min(0).max(50_000_000),
  sellingPriceInr: z.coerce.number().int().min(0).max(50_000_000),
  moq: z.coerce.number().int().min(1).max(1_000_000).default(100),
  turnaroundDays: z.coerce.number().int().min(1).max(180).default(3),
  active: z.boolean().default(true),
  notes: z.string().trim().max(500).nullable().optional(),
});

const materialSchema = z.object({
  name: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(100),
  unit: z.string().trim().min(1).max(40).default('sheets'),
  stockQty: z.coerce.number().int().min(0).max(10_000_000),
  reorderLevel: z.coerce.number().int().min(0).max(10_000_000).default(100),
  unitCostInr: z.coerce.number().int().min(0).max(10_000_000).default(0),
  supplier: z.string().trim().max(120).nullable().optional(),
});

const discountSchema = z.object({
  code: z.string().trim().min(2).max(40),
  discountType: z.enum(['percent', 'flat_inr']),
  discountValue: z.coerce.number().int().min(1).max(10_000_000),
  minOrderInr: z.coerce.number().int().min(0).max(50_000_000).default(0),
  maxUses: z.coerce.number().int().min(1).max(1_000_000).nullable().optional(),
  active: z.boolean().default(true),
  expiresAt: z.string().trim().max(40).nullable().optional(),
});

export function createAdminRouter(options: AdminRouterOptions): Router {
  const router = Router();
  const orderRepo = options.orderRepository ?? pgOrderRepository;
  const artworkRepo = options.artworkRepository ?? pgArtworkRepository;
  const analyticsRepo = options.analyticsRepository ?? pgAnalyticsRepository;
  const marketRepo = options.marketRepository ?? pgMarketRepository;
  const opsRepo = options.opsRepository ?? pgOpsRepository;
  const storage = options.storageService ?? neonStorageService;
  const credConfig = options.adminCredentialsConfig ?? {};

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.loginRateLimitMax ?? 8,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many failed admin login attempts. Please wait 15 minutes and try again.',
    },
  });

  // Strict username + password login for the standalone admin frontend
  router.post('/admin/auth/login', loginLimiter, (req: Request, res: Response) => {
    if (!isAdminAuthConfigured(credConfig)) {
      res.status(503).json({
        success: false,
        message: 'Admin credential authentication is not configured on the server.',
      });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Username and password are required.',
      });
      return;
    }

    const valid = verifyAdminCredentials(parsed.data.username, parsed.data.password, credConfig);
    if (!valid) {
      res.status(401).json({
        success: false,
        message: 'Invalid admin username or password.',
      });
      return;
    }

    const session = issueAdminSessionToken(parsed.data.username.trim(), credConfig);
    void opsRepo.recordActivity({
      actor: parsed.data.username.trim(),
      action: 'admin.login',
      entityType: 'session',
      entityId: null,
      details: 'Signed in via strict credentials',
    });
    res.json({
      success: true,
      data: {
        token: session.token,
        username: parsed.data.username.trim(),
        expiresAt: session.expiresAt,
      },
    });
  });

  router.post('/admin/auth/logout', (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Signed out.' });
  });

  // Unified admin guard: accepts strict admin session Bearer token OR Auth0 admin JWT
  const requireAdminAccess: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      const verifiedSession = verifyAdminSessionToken(token, credConfig);
      if (verifiedSession) {
        req.adminSession = verifiedSession;
        next();
        return;
      }
    }

    options.requireAuth(req, res, (authErr?: unknown) => {
      if (authErr) {
        next(authErr);
        return;
      }
      options.attachUser(req, res, (attachErr?: unknown) => {
        if (attachErr) {
          next(attachErr);
          return;
        }
        requireAdmin(req, res, next);
      });
    });
  };

  router.use('/admin', requireAdminAccess);

  router.get('/admin/auth/session', (req: Request, res: Response) => {
    if (req.adminSession) {
      res.json({
        success: true,
        data: {
          authenticated: true,
          username: req.adminSession.username,
          expiresAt: req.adminSession.expiresAt,
        },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        authenticated: true,
        username: req.appUser?.email || req.appUser?.name || 'admin',
        expiresAt: null,
      },
    });
  });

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

  router.get('/admin/analytics', async (req, res, next) => {
    try {
      const daysParam = Number(req.query.days);
      const windowDays = Number.isFinite(daysParam) && daysParam > 0 ? daysParam : 30;
      const report = await analyticsRepo.getMarketAnalytics(windowDays);
      res.json({
        success: true,
        data: report,
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/admin/customers', async (_req, res, next) => {
    try {
      const customers = await analyticsRepo.listCustomers();
      res.json({
        success: true,
        data: { customers },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/admin/market/benchmarks', async (_req, res, next) => {
    try {
      const benchmarks = await marketRepo.listBenchmarks();
      res.json({ success: true, data: { benchmarks } });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/market/benchmarks', async (req, res, next) => {
    try {
      const parsed = createBenchmarkSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid market benchmark payload.',
        });
        return;
      }

      const benchmark = await marketRepo.createBenchmark({
        id: randomUUID(),
        ...parsed.data,
      });
      res.status(201).json({
        success: true,
        message: 'Market benchmark added.',
        data: { benchmark },
      });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/admin/market/benchmarks/:id', async (req, res, next) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const deleted = await marketRepo.deleteBenchmark(id ?? '');
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Benchmark not found.' });
        return;
      }
      res.json({ success: true, message: 'Benchmark removed.' });
    } catch (error) {
      next(error);
    }
  });

  router.get('/admin/market/campaigns', async (_req, res, next) => {
    try {
      const campaigns = await marketRepo.listCampaigns();
      res.json({ success: true, data: { campaigns } });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/market/campaigns', async (req, res, next) => {
    try {
      const parsed = campaignSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid campaign payload.',
        });
        return;
      }

      const campaign = await marketRepo.createCampaign({
        id: randomUUID(),
        ...parsed.data,
      });
      res.status(201).json({
        success: true,
        message: 'Marketing campaign added.',
        data: { campaign },
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/market/campaigns/:id', async (req, res, next) => {
    try {
      const parsed = campaignSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid campaign update payload.',
        });
        return;
      }

      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const updated = await marketRepo.updateCampaign(id ?? '', parsed.data);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Campaign not found.' });
        return;
      }
      res.json({ success: true, message: 'Campaign updated.', data: { campaign: updated } });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/admin/market/campaigns/:id', async (req, res, next) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const deleted = await marketRepo.deleteCampaign(id ?? '');
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Campaign not found.' });
        return;
      }
      res.json({ success: true, message: 'Campaign removed.' });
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

  // Catalog Products
  router.get('/admin/catalog', async (_req, res, next) => {
    try {
      const products = await opsRepo.listCatalog();
      res.json({ success: true, data: { products } });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/catalog', async (req, res, next) => {
    try {
      const parsed = catalogProductSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid product.' });
        return;
      }
      const product = await opsRepo.createCatalogProduct({
        ...parsed.data,
        notes: parsed.data.notes ?? null,
      });
      void opsRepo.recordActivity({
        actor: req.adminSession?.username || req.appUser?.email || 'admin',
        action: 'catalog.create',
        entityType: 'product',
        entityId: product.id,
        details: `${product.name} (${product.category})`,
      });
      res.status(201).json({ success: true, data: { product } });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/catalog/:id', async (req, res, next) => {
    try {
      const parsed = catalogProductSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid update.' });
        return;
      }
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const product = await opsRepo.updateCatalogProduct(id ?? '', parsed.data);
      if (!product) {
        res.status(404).json({ success: false, message: 'Product not found.' });
        return;
      }
      res.json({ success: true, data: { product } });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/admin/catalog/:id', async (req, res, next) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const ok = await opsRepo.deleteCatalogProduct(id ?? '');
      if (!ok) {
        res.status(404).json({ success: false, message: 'Product not found.' });
        return;
      }
      res.json({ success: true, message: 'Product removed.' });
    } catch (error) {
      next(error);
    }
  });

  // Materials Inventory
  router.get('/admin/inventory', async (_req, res, next) => {
    try {
      const materials = await opsRepo.listMaterials();
      res.json({ success: true, data: { materials } });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/inventory', async (req, res, next) => {
    try {
      const parsed = materialSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid material.' });
        return;
      }
      const material = await opsRepo.createMaterial({
        ...parsed.data,
        supplier: parsed.data.supplier ?? null,
      });
      void opsRepo.recordActivity({
        actor: req.adminSession?.username || req.appUser?.email || 'admin',
        action: 'inventory.create',
        entityType: 'material',
        entityId: material.id,
        details: `${material.name} (${material.stockQty} ${material.unit})`,
      });
      res.status(201).json({ success: true, data: { material } });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/inventory/:id', async (req, res, next) => {
    try {
      const parsed = materialSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid update.' });
        return;
      }
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const material = await opsRepo.updateMaterial(id ?? '', parsed.data);
      if (!material) {
        res.status(404).json({ success: false, message: 'Material not found.' });
        return;
      }
      res.json({ success: true, data: { material } });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/admin/inventory/:id', async (req, res, next) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const ok = await opsRepo.deleteMaterial(id ?? '');
      if (!ok) {
        res.status(404).json({ success: false, message: 'Material not found.' });
        return;
      }
      res.json({ success: true, message: 'Material removed.' });
    } catch (error) {
      next(error);
    }
  });

  // Discounts & Promo Codes
  router.get('/admin/discounts', async (_req, res, next) => {
    try {
      const discounts = await opsRepo.listDiscounts();
      res.json({ success: true, data: { discounts } });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/discounts', async (req, res, next) => {
    try {
      const parsed = discountSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid discount.' });
        return;
      }
      const discount = await opsRepo.createDiscount({
        ...parsed.data,
        maxUses: parsed.data.maxUses ?? null,
        expiresAt: parsed.data.expiresAt ?? null,
      });
      void opsRepo.recordActivity({
        actor: req.adminSession?.username || req.appUser?.email || 'admin',
        action: 'discount.create',
        entityType: 'discount',
        entityId: discount.id,
        details: `${discount.code} (${discount.discountValue} ${discount.discountType})`,
      });
      res.status(201).json({ success: true, data: { discount } });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/discounts/:id', async (req, res, next) => {
    try {
      const parsed = z.object({ active: z.boolean() }).safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: 'Invalid discount patch.' });
        return;
      }
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const discount = await opsRepo.updateDiscount(id ?? '', parsed.data);
      if (!discount) {
        res.status(404).json({ success: false, message: 'Discount not found.' });
        return;
      }
      res.json({ success: true, data: { discount } });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/admin/discounts/:id', async (req, res, next) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const ok = await opsRepo.deleteDiscount(id ?? '');
      if (!ok) {
        res.status(404).json({ success: false, message: 'Discount not found.' });
        return;
      }
      res.json({ success: true, message: 'Discount removed.' });
    } catch (error) {
      next(error);
    }
  });

  // Activity Log & Geographic Demand
  router.get('/admin/activity', async (_req, res, next) => {
    try {
      const logs = await opsRepo.listActivityLogs(100);
      res.json({ success: true, data: { logs } });
    } catch (error) {
      next(error);
    }
  });

  router.get('/admin/locations', async (_req, res, next) => {
    try {
      const locations = await opsRepo.listLocationDemand();
      res.json({ success: true, data: { locations } });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
