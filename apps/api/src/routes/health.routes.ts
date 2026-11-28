import { Router } from 'express';
import { checkDatabaseConnection } from '../config/database.js';

export type HealthCheckFn = () => Promise<{ connected: boolean; reason?: string }>;

export function createHealthRouter(checkDb: HealthCheckFn = checkDatabaseConnection): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const dbStatus = await checkDb();
    const isHealthy = dbStatus.connected;

    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      service: 'shree-computers-printers-api',
      status: isHealthy ? 'ok' : 'degraded',
      database: isHealthy ? 'connected' : 'unavailable',
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
