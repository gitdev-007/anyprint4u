import { Router } from 'express';
import { createEnquiryController } from '../controllers/enquiry.controller.js';
import { createEnquiryService } from '../services/enquiry.service.js';
import type { EnquiryRepository } from '../repositories/enquiry.repository.js';
import { pgEnquiryRepository } from '../repositories/enquiry.repository.js';
import { createEnquiryRateLimiter } from '../middleware/rate-limiter.js';

export interface EnquiryRouterOptions {
  repository?: EnquiryRepository;
  maxSubmissionsPerWindow?: number;
}

export function createEnquiryRouter(options: EnquiryRouterOptions = {}): Router {
  const router = Router();
  const service = createEnquiryService(options.repository ?? pgEnquiryRepository);
  const controller = createEnquiryController(service);
  const enquiryLimiter = createEnquiryRateLimiter(options.maxSubmissionsPerWindow);

  router.post('/', enquiryLimiter, (req, res, next) => controller.submit(req, res, next));

  return router;
}
