import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createCorsOptions } from './config/cors.js';
import { createApiRateLimiter } from './middleware/rate-limiter.js';
import { notFoundHandler } from './middleware/not-found.js';
import { errorHandler } from './middleware/error-handler.js';
import { createApiRouter } from './routes/index.js';
import type { HealthCheckFn } from './routes/health.routes.js';
import type { ArtworkRepository } from './repositories/artwork.repository.js';
import type { EnquiryRepository } from './repositories/enquiry.repository.js';
import type { OrderRepository } from './repositories/order.repository.js';
import type { UserRepository } from './repositories/user.repository.js';
import type { StorageService } from './services/storage.service.js';
import type { RequestHandler } from 'express';

export interface AppOptions {
  allowedOrigins?: string[];
  checkDb?: HealthCheckFn;
  enquiryRepository?: EnquiryRepository;
  userRepository?: UserRepository;
  artworkRepository?: ArtworkRepository;
  orderRepository?: OrderRepository;
  storageService?: StorageService;
  jwtVerifier?: RequestHandler;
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
      userRepository: options.userRepository,
      artworkRepository: options.artworkRepository,
      orderRepository: options.orderRepository,
      storageService: options.storageService,
      jwtVerifier: options.jwtVerifier,
      enquiryRateLimitMax: options.enquiryRateLimitMax,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
