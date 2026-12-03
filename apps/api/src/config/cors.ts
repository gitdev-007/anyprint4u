import type { CorsOptions } from 'cors';
import { env } from './env.js';

export class CorsOriginError extends Error {
  statusCode = 403;
  constructor(origin: string) {
    super(`Origin "${origin}" is not allowed by CORS policy.`);
    this.name = 'CorsOriginError';
  }
}

export function createCorsOptions(allowedOrigins: string[] = env.allowedOrigins): CorsOptions {
  return {
    origin(origin, callback) {
      // Allow non-browser requests (e.g. curl, Render health checks, server-to-server)
      if (!origin) {
        callback(null, true);
        return;
      }

      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        callback(null, true);
        return;
      }

      callback(new CorsOriginError(origin));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization'],
    credentials: false,
    maxAge: 86400,
  };
}
