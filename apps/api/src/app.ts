import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createCorsOptions } from './config/cors.js';
import { createApiRateLimiter } from './middleware/rate-limiter.js';
import { notFoundHandler } from './middleware/not-found.js';
import { errorHandler } from './middleware/error-handler.js';
import { createApiRouter } from './routes/index.js';
import type { HealthCheckFn } from './routes/health.routes.js';
import type { EnquiryRepository } from './repositories/enquiry.repository.js';

export interface AppOptions {
  allowedOrigins?: string[];
  checkDb?: HealthCheckFn;
  enquiryRepository?: EnquiryRepository;
  apiRateLimitMax?: number;
  enquiryRateLimitMax?: number;
}

export function createApp(options: AppOptions = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors(createCorsOptions(options.allowedOrigins)));
  app.use(express.json({ limit: '32kb' }));

  app.use('/api', createApiRateLimiter(options.apiRateLimitMax));
  app.use(
    '/api',
    createApiRouter({
      checkDb: options.checkDb,
      enquiryRepository: options.enquiryRepository,
      enquiryRateLimitMax: options.enquiryRateLimitMax,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
