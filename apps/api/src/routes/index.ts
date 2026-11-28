import { Router } from 'express';
import { createHealthRouter } from './health.routes.js';
import type { HealthCheckFn } from './health.routes.js';
import { createEnquiryRouter } from './enquiry.routes.js';
import type { EnquiryRepository } from '../repositories/enquiry.repository.js';

export interface ApiRouterOptions {
  checkDb?: HealthCheckFn;
  enquiryRepository?: EnquiryRepository;
  enquiryRateLimitMax?: number;
}

export function createApiRouter(options: ApiRouterOptions = {}): Router {
  const router = Router();

  router.use('/health', createHealthRouter(options.checkDb));
  router.use(
    '/enquiries',
    createEnquiryRouter({
      repository: options.enquiryRepository,
      maxSubmissionsPerWindow: options.enquiryRateLimitMax,
    }),
  );

  return router;
}
