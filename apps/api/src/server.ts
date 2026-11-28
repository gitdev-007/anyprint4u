import { createApp } from './app.js';
import { closeDatabasePool } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();

const server = app.listen(env.port, '0.0.0.0', () => {
  logger.info('Server listening', {
    port: env.port,
    nodeEnv: env.nodeEnv,
    allowedOrigins: env.allowedOrigins,
  });
  console.log(`Shree Computers & Printers API listening on http://0.0.0.0:${env.port}`);
});

let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info('Graceful shutdown initiated', { signal });

  server.close(async (serverErr) => {
    if (serverErr) {
      logger.error('Error closing HTTP server', { errorMessage: serverErr.message });
    }

    try {
      await closeDatabasePool();
      process.exit(serverErr ? 1 : 0);
    } catch (dbErr) {
      logger.error('Error closing database pool', {
        errorMessage: dbErr instanceof Error ? dbErr.message : 'Unknown error',
      });
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
