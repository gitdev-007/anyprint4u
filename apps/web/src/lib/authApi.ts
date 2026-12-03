import { getApiBaseUrl, ApiClientError } from './api';
import type { AccountSegment, LocalUserProfile } from './auth';

async function authFetch<T>(path: string, init: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError('API endpoint is not configured (VITE_API_URL).');
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init.headers ?? {}),
    },
  });

  const data = (await res.json().catch(() => null)) as
    | ({ success?: boolean; message?: string; data?: T } & T)
    | null;

  if (!res.ok || !data) {
    throw new ApiClientError(data?.message || `Request failed (${res.status}).`, res.status);
  }
  return data as T;
}

export async function loginWithMobile(input: {
  mobile: string;
  password: string;
  rememberMe?: boolean;
}): Promise<{ token: string; user: LocalUserProfile }> {
  const res = await authFetch<{ data: { token: string; user: LocalUserProfile } }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return res.data;
}

export async function signupAccount(input: {
  segment: AccountSegment;
  fullName: string;
  email: string;
  whatsappNumber: string;
  alternatePhone?: string;
  needsGstInvoice: boolean;
  gstin?: string;
  companyName?: string;
  addressLine: string;
  pincode: string;
  state: string;
  city: string;
  password: string;
  emailVerified?: boolean;
  whatsappVerified?: boolean;
}): Promise<{ token: string; user: LocalUserProfile }> {
  const res = await authFetch<{ data: { token: string; user: LocalUserProfile } }>(
    '/api/auth/signup',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return res.data;
}

export async function sendAuthOtp(input: {
  channel: 'email' | 'whatsapp';
  target: string;
  purpose: 'verify_email' | 'verify_whatsapp' | 'reset_password';
}): Promise<{ message: string; devOtp?: string }> {
  const res = await authFetch<{
    message: string;
    data: { devOtp?: string };
  }>('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return { message: res.message, devOtp: res.data?.devOtp };
}

export async function verifyAuthOtp(input: {
  channel: 'email' | 'whatsapp';
  target: string;
  purpose: 'verify_email' | 'verify_whatsapp' | 'reset_password';
  code: string;
}): Promise<boolean> {
  const res = await authFetch<{ data: { verified: boolean } }>('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return Boolean(res.data?.verified);
}

export async function resetPasswordWithOtp(input: {
  email: string;
  otpCode: string;
  newPassword: string;
}): Promise<string> {
  const res = await authFetch<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.message;
}

export async function lookupPincode(pincode: string): Promise<{
  pincode: string;
  city: string;
  state: string;
  serviceable: boolean;
  etaDays: string;
}> {
  const res = await authFetch<{
    data: {
      pincode: string;
      city: string;
      state: string;
      serviceable: boolean;
      etaDays: string;
    };
  }>(`/api/auth/pincode/${encodeURIComponent(pincode)}`, {
    method: 'GET',
  });
  return res.data;
}
