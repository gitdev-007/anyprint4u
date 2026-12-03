import { Router } from 'express';
import type { RequestHandler } from 'express';
import { createHealthRouter } from './health.routes.js';
import type { HealthCheckFn } from './health.routes.js';
import { createEnquiryRouter } from './enquiry.routes.js';
import { createMeRouter } from './me.routes.js';
import { createUploadRouter } from './upload.routes.js';
import { createAdminRouter } from './admin.routes.js';
import type { ArtworkRepository } from '../repositories/artwork.repository.js';
import type { EnquiryRepository } from '../repositories/enquiry.repository.js';
import type { OrderRepository } from '../repositories/order.repository.js';
import type { UserRepository } from '../repositories/user.repository.js';
import type { StorageService } from '../services/storage.service.js';
import {
  createAttachAppUser,
  createAttachOptionalAppUser,
  createJwtVerifier,
  createOptionalJwtVerifier,
} from '../middleware/auth.middleware.js';

export interface ApiRouterOptions {
  checkDb?: HealthCheckFn;
  enquiryRepository?: EnquiryRepository;
  userRepository?: UserRepository;
  artworkRepository?: ArtworkRepository;
  orderRepository?: OrderRepository;
  storageService?: StorageService;
  jwtVerifier?: RequestHandler;
  enquiryRateLimitMax?: number;
}

export function createApiRouter(options: ApiRouterOptions = {}): Router {
  const router = Router();
  const requireAuth = createJwtVerifier({ jwtVerifier: options.jwtVerifier });
  const optionalAuth = createOptionalJwtVerifier(requireAuth);
  const attachUser = createAttachAppUser(options.userRepository);
  const attachOptionalUser = createAttachOptionalAppUser(options.userRepository);

  router.use('/health', createHealthRouter(options.checkDb));
  router.use(
    '/enquiries',
    createEnquiryRouter({
      repository: options.enquiryRepository,
      artworkRepository: options.artworkRepository,
      maxSubmissionsPerWindow: options.enquiryRateLimitMax,
      optionalAuth,
      attachOptionalUser,
    }),
  );
  router.use(
    '/',
    createMeRouter({
      requireAuth,
      attachUser,
      userRepository: options.userRepository,
      orderRepository: options.orderRepository,
    }),
  );
  router.use(
    '/',
    createUploadRouter({
      requireAuth,
      attachUser,
      artworkRepository: options.artworkRepository,
      storageService: options.storageService,
    }),
  );
  router.use(
    '/',
    createAdminRouter({
      requireAuth,
      attachUser,
      orderRepository: options.orderRepository,
      artworkRepository: options.artworkRepository,
      storageService: options.storageService,
    }),
  );

  return router;
}
