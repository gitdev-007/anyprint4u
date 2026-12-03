import { Router } from 'express';
import type { RequestHandler } from 'express';
import { createEnquiryController } from '../controllers/enquiry.controller.js';
import { createEnquiryService } from '../services/enquiry.service.js';
import type { ArtworkRepository } from '../repositories/artwork.repository.js';
import type { EnquiryRepository } from '../repositories/enquiry.repository.js';
import { pgEnquiryRepository } from '../repositories/enquiry.repository.js';
import type { EmailService } from '../services/email.service.js';
import { createEnquiryRateLimiter } from '../middleware/rate-limiter.js';

export interface EnquiryRouterOptions {
  repository?: EnquiryRepository;
  artworkRepository?: ArtworkRepository;
  emailService?: EmailService;
  maxSubmissionsPerWindow?: number;
  optionalAuth?: RequestHandler;
  attachOptionalUser?: RequestHandler;
}

export function createEnquiryRouter(options: EnquiryRouterOptions = {}): Router {
  const router = Router();
  const service = createEnquiryService(
    options.repository ?? pgEnquiryRepository,
    options.artworkRepository,
    options.emailService,
  );
  const controller = createEnquiryController(service);
  const enquiryLimiter = createEnquiryRateLimiter(options.maxSubmissionsPerWindow);

  const middlewares: RequestHandler[] = [enquiryLimiter];
  if (options.optionalAuth) middlewares.push(options.optionalAuth);
  if (options.attachOptionalUser) middlewares.push(options.attachOptionalUser);

  router.post('/', ...middlewares, (req, res, next) => controller.submit(req, res, next));

  return router;
}
