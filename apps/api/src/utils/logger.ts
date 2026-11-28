import { env } from '../config/env.js';

type LogLevel = 'info' | 'warn' | 'error';

function formatLog(level: LogLevel, message: string, meta?: Record<string, unknown>): string {
  const payload: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    service: 'shree-api',
    message,
  };
  if (meta && Object.keys(meta).length > 0) {
    payload.meta = meta;
  }
  return JSON.stringify(payload);
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    if (env.nodeEnv !== 'test') {
      console.log(formatLog('info', message, meta));
    }
  },
  warn(message: string, meta?: Record<string, unknown>) {
    if (env.nodeEnv !== 'test') {
      console.warn(formatLog('warn', message, meta));
    }
  },
  error(message: string, meta?: Record<string, unknown>) {
    if (env.nodeEnv !== 'test') {
      console.error(formatLog('error', message, meta));
    }
  },
};
