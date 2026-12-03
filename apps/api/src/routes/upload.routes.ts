import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { Router } from 'express';
import type { RequestHandler } from 'express';
import multer from 'multer';
import type { ArtworkRepository } from '../repositories/artwork.repository.js';
import { pgArtworkRepository } from '../repositories/artwork.repository.js';
import type { StorageService } from '../services/storage.service.js';
import { neonStorageService } from '../services/storage.service.js';
import { logger } from '../utils/logger.js';

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB
const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.cdr',
  '.ai',
  '.eps',
  '.tiff',
  '.tif',
  '.png',
  '.jpg',
  '.jpeg',
  '.zip',
]);

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
});

function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.slice(0, 120) || 'artwork.pdf';
}

export interface UploadRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  artworkRepository?: ArtworkRepository;
  storageService?: StorageService;
}

export function createUploadRouter(options: UploadRouterOptions): Router {
  const router = Router();
  const artworkRepo = options.artworkRepository ?? pgArtworkRepository;
  const storage = options.storageService ?? neonStorageService;

  router.post(
    '/uploads',
    options.requireAuth,
    options.attachUser,
    (req, res, next) => {
      uploadMiddleware.single('file')(req, res, (err) => {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({
            success: false,
            message: 'Artwork file must be 50 MB or smaller.',
          });
          return;
        }
        if (err) {
          next(err);
          return;
        }
        next();
      });
    },
    async (req, res, next) => {
      try {
        const user = req.appUser;
        if (!user) {
          res.status(401).json({ success: false, message: 'Authentication required.' });
          return;
        }

        const file = req.file;
        if (!file) {
          res.status(400).json({ success: false, message: 'Please attach an artwork file.' });
          return;
        }

        const ext = path.extname(file.originalname).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          res.status(400).json({
            success: false,
            message:
              'Unsupported file type. Upload PDF, CDR, AI, EPS, TIFF, PNG, JPG, or ZIP.',
          });
          return;
        }

        if (!storage.isConfigured()) {
          res.status(503).json({
            success: false,
            message: 'Object storage is not configured on the server yet.',
          });
          return;
        }

        const artworkId = randomUUID();
        const safeName = sanitizeFilename(file.originalname);
        const fileKey = `artwork/${user.id}/${artworkId}-${safeName}`;

        let specSummary: Record<string, unknown> | null = null;
        if (typeof req.body?.specSummary === 'string' && req.body.specSummary.trim()) {
          try {
            specSummary = JSON.parse(req.body.specSummary) as Record<string, unknown>;
          } catch {
            specSummary = null;
          }
        }

        await storage.uploadObject({
          key: fileKey,
          body: file.buffer,
          contentType: file.mimetype || 'application/octet-stream',
        });

        const stored = await artworkRepo.create({
          id: artworkId,
          userId: user.id,
          fileKey,
          originalFilename: file.originalname.slice(0, 200),
          mimeType: file.mimetype || 'application/octet-stream',
          sizeBytes: file.size,
          productId: typeof req.body?.productId === 'string' ? req.body.productId.slice(0, 120) : null,
          specSummary,
        });

        logger.info('Artwork uploaded to object storage', {
          artworkId: stored.id,
          userId: user.id,
          sizeBytes: stored.sizeBytes,
        });

        res.status(201).json({
          success: true,
          message: 'Artwork uploaded successfully.',
          data: {
            artwork: stored,
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.get('/my/artwork', options.requireAuth, options.attachUser, async (req, res, next) => {
    try {
      const user = req.appUser;
      if (!user) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }
      const files = await artworkRepo.listByUserId(user.id);
      res.json({
        success: true,
        data: { files },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get(
    '/my/artwork/:id/download',
    options.requireAuth,
    options.attachUser,
    async (req, res, next) => {
      try {
        const user = req.appUser;
        if (!user) {
          res.status(401).json({ success: false, message: 'Authentication required.' });
          return;
        }
        const artworkIdParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const artwork = await artworkRepo.findByIdAndUser(artworkIdParam ?? '', user.id);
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
    },
  );

  return router;
}
