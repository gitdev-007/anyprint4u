import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeDatabasePool, getPool } from '../config/database.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, 'migrations');

async function runMigrations(): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT UNIQUE NOT NULL,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const files = (await readdir(migrationsDir))
      .filter((file) => file.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      logger.info('No SQL migration files found');
      return;
    }

    const appliedResult = await client.query<{ filename: string }>(
      'SELECT filename FROM schema_migrations',
    );
    const appliedSet = new Set(appliedResult.rows.map((row) => row.filename));

    for (const filename of files) {
      if (appliedSet.has(filename)) {
        logger.info('Skipping already applied migration', { filename });
        continue;
      }

      const sqlPath = path.join(migrationsDir, filename);
      const sql = await readFile(sqlPath, 'utf8');

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
        await client.query('COMMIT');
        logger.info('Applied migration successfully', { filename });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }

    console.log('Database migrations completed successfully.');
  } finally {
    client.release();
    await closeDatabasePool();
  }
}

runMigrations().catch((error) => {
  console.error(
    'Database migration failed:',
    error instanceof Error ? error.message : 'Unknown error',
  );
  process.exit(1);
});
