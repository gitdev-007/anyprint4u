import type { NextFunction, Request, Response } from 'express';
import { CorsOriginError } from '../config/cors.js';
import { logger } from '../utils/logger.js';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof CorsOriginError) {
    logger.warn('Blocked disallowed CORS origin', { path: req.path, message: err.message });
    res.status(403).json({
      success: false,
      message: 'Cross-origin request rejected.',
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    typeof (err as { status?: number }).status === 'number' &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON request payload.',
    });
    return;
  }

  if (typeof err === 'object' && err !== null && (err as { type?: string }).type === 'entity.too.large') {
    res.status(413).json({
      success: false,
      message: 'Request payload is too large.',
    });
    return;
  }

  if (typeof err === 'object' && err !== null) {
    const authStatus = (err as { status?: number; statusCode?: number }).status ??
      (err as { statusCode?: number }).statusCode;
    if (authStatus === 401 || authStatus === 403) {
      res.status(authStatus).json({
        success: false,
        message: authStatus === 401 ? 'Authentication required.' : 'Access denied.',
      });
      return;
    }
  }

  logger.error('Unhandled API error', {
    path: req.path,
    method: req.method,
    errorName: err instanceof Error ? err.name : 'UnknownError',
    errorMessage: err instanceof Error ? err.message : 'Unexpected server failure',
  });

  res.status(500).json({
    success: false,
    message: 'Unable to process your request right now. Please try again shortly.',
  });
}
