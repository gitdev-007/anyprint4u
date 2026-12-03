import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

export type AccountSegment = 'PRINT_PARTNER' | 'CORPORATE_USER' | 'CUSTOMER';

export interface LocalUserTokenPayload {
  typ: 'shree_user';
  sub: string;
  email: string;
  role: 'customer' | 'admin';
  segment: AccountSegment;
  iat: number;
  exp: number;
}

function getJwtSecret(): string {
  return (
    env.adminSessionSecret ||
    process.env.AUTH_JWT_SECRET?.trim() ||
    'dev-shree-local-auth-secret-change-in-production'
  );
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function generateOtpCode(): string {
  const num = randomBytes(4).readUInt32BE(0) % 900000 + 100000;
  return String(num);
}

export function hashOtpCode(code: string, target: string): string {
  return createHash('sha256')
    .update(`${target.trim().toLowerCase()}:${code.trim()}:${getJwtSecret()}`)
    .digest('hex');
}

export function issueUserToken(
  user: {
    id: string;
    email: string;
    role: 'customer' | 'admin';
    accountSegment: AccountSegment;
  },
  rememberMe = true,
): string {
  const now = Math.floor(Date.now() / 1000);
  const ttlSeconds = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: LocalUserTokenPayload = {
    typ: 'shree_user',
    sub: user.id,
    email: user.email,
    role: user.role,
    segment: user.accountSegment,
    iat: now,
    exp: now + ttlSeconds,
  };
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest(),
  );
  return `${header}.${body}.${signature}`;
}

export function verifyUserToken(token: string): LocalUserTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, bodyB64, sigB64] = parts;
    if (!headerB64 || !bodyB64 || !sigB64) return null;

    const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as {
      alg?: string;
      typ?: string;
    };
    if (header.alg !== 'HS256') return null;

    const expectedSig = base64UrlEncode(
      createHmac('sha256', getJwtSecret()).update(`${headerB64}.${bodyB64}`).digest(),
    );
    const sigBuf = Buffer.from(sigB64);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(bodyB64).toString('utf8')) as LocalUserTokenPayload;
    if (payload.typ !== 'shree_user' || !payload.sub) return null;
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
