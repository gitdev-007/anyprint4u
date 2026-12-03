import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

export interface AdminCredentialsConfig {
  username?: string;
  password?: string;
  sessionSecret?: string;
  ttlHours?: number;
}

export interface AdminSessionClaims {
  sub: string;
  role: 'admin';
  type: 'admin_session';
  iat: number;
  exp: number;
  jti: string;
}

export interface VerifiedAdminSession {
  username: string;
  expiresAt: string;
}

function sha256Equal(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a, 'utf8').digest();
  const hashB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(hashA, hashB);
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function isAdminAuthConfigured(config: AdminCredentialsConfig = {}): boolean {
  const username = config.username ?? env.adminUsername;
  const password = config.password ?? env.adminPassword;
  const secret = config.sessionSecret ?? env.adminSessionSecret;
  return Boolean(username.trim() && password.length >= 8 && secret.length >= 16);
}

export function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string,
  config: AdminCredentialsConfig = {},
): boolean {
  const expectedUsername = (config.username ?? env.adminUsername).trim();
  const expectedPassword = config.password ?? env.adminPassword;
  const secret = config.sessionSecret ?? env.adminSessionSecret;

  if (!expectedUsername || expectedPassword.length < 8 || secret.length < 16) {
    return false;
  }

  const userMatch = sha256Equal(usernameInput.trim(), expectedUsername);
  const passMatch = sha256Equal(passwordInput, expectedPassword);
  return userMatch && passMatch;
}

export function issueAdminSessionToken(
  username: string,
  config: AdminCredentialsConfig = {},
): { token: string; expiresAt: string } {
  const secret = config.sessionSecret ?? env.adminSessionSecret;
  if (secret.length < 16) {
    throw new Error('ADMIN_SESSION_SECRET must be configured with at least 16 characters.');
  }

  const ttlHours = config.ttlHours ?? env.adminSessionTtlHours ?? 8;
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + ttlHours * 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: AdminSessionClaims = {
    sub: username,
    role: 'admin',
    type: 'admin_session',
    iat: nowSec,
    exp: expSec,
    jti: randomUUID(),
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${encodedPayload}`;
  const signature = createHmac('sha256', secret).update(signingInput).digest('base64url');

  return {
    token: `${signingInput}.${signature}`,
    expiresAt: new Date(expSec * 1000).toISOString(),
  };
}

export function verifyAdminSessionToken(
  token: string,
  config: AdminCredentialsConfig = {},
): VerifiedAdminSession | null {
  const secret = config.sessionSecret ?? env.adminSessionSecret;
  if (!secret || secret.length < 16) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [header, encodedPayload, providedSig] = parts;
  if (!header || !encodedPayload || !providedSig) {
    return null;
  }

  const signingInput = `${header}.${encodedPayload}`;
  const expectedSig = createHmac('sha256', secret).update(signingInput).digest('base64url');

  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length || !timingSafeEqual(bufProvided, bufExpected)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encodedPayload)) as Partial<AdminSessionClaims>;
    if (
      parsed.type !== 'admin_session' ||
      parsed.role !== 'admin' ||
      typeof parsed.sub !== 'string' ||
      !parsed.sub ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (parsed.exp <= nowSec) {
      return null;
    }

    return {
      username: parsed.sub,
      expiresAt: new Date(parsed.exp * 1000).toISOString(),
    };
  } catch {
    return null;
  }
}
