import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { auth } from 'express-oauth2-jwt-bearer';
import { env } from '../config/env.js';
import type { AppUser, UserRepository } from '../repositories/user.repository.js';
import { pgUserRepository } from '../repositories/user.repository.js';
import { verifyUserToken, type LocalUserTokenPayload } from '../services/local-auth.service.js';

export interface AuthPayload {
  sub?: string;
  email?: string;
  name?: string;
  [key: string]: unknown;
}

declare global {
  namespace Express {
    interface Request {
      appUser?: AppUser;
      localUserAuth?: LocalUserTokenPayload;
    }
  }
}

export interface AuthMiddlewareOptions {
  auth0Domain?: string;
  auth0Audience?: string;
  jwtVerifier?: RequestHandler;
  userRepository?: UserRepository;
}

export function createJwtVerifier(options: AuthMiddlewareOptions = {}): RequestHandler {
  if (options.jwtVerifier) {
    const customVerifier = options.jwtVerifier;
    return (req: Request, res: Response, next: NextFunction) => {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        const localPayload = verifyUserToken(token);
        if (localPayload) {
          req.localUserAuth = localPayload;
          next();
          return;
        }
      }
      customVerifier(req, res, next);
    };
  }

  const domain = options.auth0Domain ?? env.auth0Domain;
  const audience = options.auth0Audience ?? env.auth0Audience;

  const auth0Verifier = auth({
    audience,
    issuerBaseURL: `https://${domain}/`,
    tokenSigningAlg: 'RS256',
  });

  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const localPayload = verifyUserToken(token);
      if (localPayload) {
        req.localUserAuth = localPayload;
        next();
        return;
      }
    }
    auth0Verifier(req, res, next);
  };
}

export function createOptionalJwtVerifier(jwtVerifier: RequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }
    jwtVerifier(req, res, next);
  };
}

export function createAttachAppUser(
  userRepository: UserRepository = pgUserRepository,
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.localUserAuth?.sub && userRepository.findById) {
        const localUser = await userRepository.findById(req.localUserAuth.sub);
        if (!localUser) {
          res.status(401).json({
            success: false,
            message: 'Session expired or account not found. Please sign in again.',
          });
          return;
        }
        req.appUser = localUser;
        next();
        return;
      }

      const payload = (req as Request & { auth?: { payload?: AuthPayload } }).auth?.payload;
      const auth0Sub = typeof payload?.sub === 'string' ? payload.sub : '';
      if (!auth0Sub) {
        res.status(401).json({
          success: false,
          message: 'Authentication required.',
        });
        return;
      }

      const emailVerifiedClaim =
        payload?.['https://shreeprinters.com/email_verified'] ?? payload?.email_verified;
      if (emailVerifiedClaim === false) {
        res.status(403).json({
          success: false,
          message: 'Please verify your email address before accessing your account.',
        });
        return;
      }

      const email =
        typeof payload?.email === 'string'
          ? payload.email
          : typeof payload?.['https://shreeprinters.com/email'] === 'string'
            ? String(payload['https://shreeprinters.com/email'])
            : '';
      const name =
        typeof payload?.name === 'string'
          ? payload.name
          : typeof payload?.['https://shreeprinters.com/name'] === 'string'
            ? String(payload['https://shreeprinters.com/name'])
            : undefined;

      req.appUser = await userRepository.upsertByAuth0Sub({
        auth0Sub,
        email,
        name,
      });
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function createAttachOptionalAppUser(
  userRepository: UserRepository = pgUserRepository,
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.localUserAuth?.sub && userRepository.findById) {
        const localUser = await userRepository.findById(req.localUserAuth.sub);
        if (localUser) {
          req.appUser = localUser;
        }
        next();
        return;
      }

      const payload = (req as Request & { auth?: { payload?: AuthPayload } }).auth?.payload;
      const auth0Sub = typeof payload?.sub === 'string' ? payload.sub : '';
      if (!auth0Sub) {
        next();
        return;
      }

      const emailVerifiedClaim =
        payload?.['https://shreeprinters.com/email_verified'] ?? payload?.email_verified;
      if (emailVerifiedClaim === false) {
        res.status(403).json({
          success: false,
          message: 'Please verify your email address before accessing your account.',
        });
        return;
      }

      const email =
        typeof payload?.email === 'string'
          ? payload.email
          : typeof payload?.['https://shreeprinters.com/email'] === 'string'
            ? String(payload['https://shreeprinters.com/email'])
            : '';
      const name =
        typeof payload?.name === 'string'
          ? payload.name
          : typeof payload?.['https://shreeprinters.com/name'] === 'string'
            ? String(payload['https://shreeprinters.com/name'])
            : undefined;
      req.appUser = await userRepository.upsertByAuth0Sub({
        auth0Sub,
        email,
        name,
      });
      next();
    } catch (error) {
      next(error);
    }
  };
}

export const requireAdmin: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  if (!req.appUser) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }
  if (req.appUser.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Admin access required.' });
    return;
  }
  next();
};
