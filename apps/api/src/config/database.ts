import { Pool } from 'pg';
import type { QueryResult, QueryResultRow } from 'pg';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let pool: Pool | null = null;

function requiresSsl(connectionString: string): boolean {
  return (
    connectionString.includes('sslmode=require') ||
    connectionString.includes('neon.tech') ||
    env.isProduction
  );
}

export function getPool(): Pool {
  if (pool) return pool;

  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not configured.');
  }

  pool = new Pool({
    connectionString: env.databaseUrl,
    ssl: requiresSsl(env.databaseUrl) ? { rejectUnauthorized: false } : undefined,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  pool.on('error', (err) => {
    logger.error('Unexpected PostgreSQL pool error', { errorMessage: err.message });
  });

  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  const activePool = getPool();
  return activePool.query<T>(text, params);
}

export async function checkDatabaseConnection(): Promise<{
  connected: boolean;
  reason?: string;
}> {
  if (!env.databaseUrl) {
    return { connected: false, reason: 'DATABASE_URL not set' };
  }

  try {
    await query('SELECT 1');
    return { connected: true };
  } catch (error) {
    logger.error('Database connectivity check failed', {
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });
    return { connected: false, reason: 'Database connection error' };
  }
}

export async function closeDatabasePool(): Promise<void> {
  if (!pool) return;
  const current = pool;
  pool = null;
  await current.end();
  logger.info('PostgreSQL connection pool closed');
}
