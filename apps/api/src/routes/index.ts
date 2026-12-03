import { Router } from 'express';
import type { RequestHandler } from 'express';
import { createHealthRouter } from './health.routes.js';
import type { HealthCheckFn } from './health.routes.js';
import { createEnquiryRouter } from './enquiry.routes.js';
import { createMeRouter } from './me.routes.js';
import type { EnquiryRepository } from '../repositories/enquiry.repository.js';
import type { UserRepository } from '../repositories/user.repository.js';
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
    }),
  );

  return router;
}
