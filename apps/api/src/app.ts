import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createCorsOptions } from './config/cors.js';
import { createApiRateLimiter } from './middleware/rate-limiter.js';
import { notFoundHandler } from './middleware/not-found.js';
import { errorHandler } from './middleware/error-handler.js';
import { createApiRouter } from './routes/index.js';
import { createWebhookRouter } from './routes/payment.routes.js';
import type { HealthCheckFn } from './routes/health.routes.js';
import type { AnalyticsRepository } from './repositories/analytics.repository.js';
import type { ArtworkRepository } from './repositories/artwork.repository.js';
import type { EnquiryRepository } from './repositories/enquiry.repository.js';
import type { MarketRepository } from './repositories/market.repository.js';
import type { OpsRepository } from './repositories/ops.repository.js';
import type { OrderRepository } from './repositories/order.repository.js';
import type { PaymentRepository } from './repositories/payment.repository.js';
import type { UserRepository } from './repositories/user.repository.js';
import type { AdminCredentialsConfig } from './services/admin-auth.service.js';
import type { EmailService } from './services/email.service.js';
import type { PaymentGatewayService } from './services/razorpay.service.js';
import type { StorageService } from './services/storage.service.js';
import type { RequestHandler } from 'express';

export interface AppOptions {
  allowedOrigins?: string[];
  checkDb?: HealthCheckFn;
  enquiryRepository?: EnquiryRepository;
  userRepository?: UserRepository;
  artworkRepository?: ArtworkRepository;
  orderRepository?: OrderRepository;
  analyticsRepository?: AnalyticsRepository;
  marketRepository?: MarketRepository;
  opsRepository?: OpsRepository;
  paymentRepository?: PaymentRepository;
  storageService?: StorageService;
  paymentGateway?: PaymentGatewayService;
  emailService?: EmailService;
  jwtVerifier?: RequestHandler;
  apiRateLimitMax?: number;
  enquiryRateLimitMax?: number;
  adminCredentialsConfig?: AdminCredentialsConfig;
  adminLoginRateLimitMax?: number;
}

export function createApp(options: AppOptions = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors(createCorsOptions(options.allowedOrigins)));

  // Webhook route requires raw body for HMAC verification before express.json()
  app.use(
    '/api/webhooks',
    express.raw({ type: 'application/json' }),
    createWebhookRouter({
      paymentRepository: options.paymentRepository,
      paymentGateway: options.paymentGateway,
      emailService: options.emailService,
    }),
  );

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
      analyticsRepository: options.analyticsRepository,
      marketRepository: options.marketRepository,
      opsRepository: options.opsRepository,
      paymentRepository: options.paymentRepository,
      storageService: options.storageService,
      paymentGateway: options.paymentGateway,
      emailService: options.emailService,
      jwtVerifier: options.jwtVerifier,
      enquiryRateLimitMax: options.enquiryRateLimitMax,
      adminCredentialsConfig: options.adminCredentialsConfig,
      adminLoginRateLimitMax: options.adminLoginRateLimitMax,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
