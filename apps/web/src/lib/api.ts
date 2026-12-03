import { API_TIMEOUT_MS, DEFAULT_ENQUIRY_SOURCE } from './constants';
import { getAccessToken } from './auth';

export interface EnquiryPayload {
  name: string;
  phone: string;
  email?: string;
  service: string;
  quantity?: number;
  message: string;
  source?: string;
}

export interface ApiSuccessResponse<T = { id: string }> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}

export class ApiClientError extends Error {
  statusCode?: number;
  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
  }
}

export function getApiBaseUrl(): string | null {
  const raw = (import.meta as ImportMeta & { env: { VITE_API_URL?: string } }).env.VITE_API_URL;
  if (!raw || !raw.trim()) return null;
  return raw.trim().replace(/\/+$/, '');
}

async function requestJson<T>(path: string, init: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError(
      'The enquiry API endpoint is not configured. Set VITE_API_URL in your environment (e.g., http://localhost:4000 locally or https://anyprint4u.onrender.com in production).',
    );
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(init.headers ?? {}),
      },
    });

    const data = (await response.json().catch(() => null)) as
      | (T & { message?: string; success?: boolean })
      | null;

    if (!response.ok) {
      throw new ApiClientError(
        data?.message || `Request failed with status ${response.status}. Please try again.`,
        response.status,
      );
    }

    if (!data) {
      throw new ApiClientError('Unexpected empty response from server.', response.status);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError('The request timed out. Please check your connection and try again.');
    }
    throw new ApiClientError(
      'Unable to reach the enquiry server right now. Please try again in a moment.',
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function submitEnquiry(
  payload: EnquiryPayload,
): Promise<ApiSuccessResponse<{ id: string }>> {
  const cleanPayload: EnquiryPayload = {
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    service: payload.service.trim(),
    message: payload.message.trim(),
    source: payload.source?.trim() || DEFAULT_ENQUIRY_SOURCE,
    ...(payload.email?.trim() ? { email: payload.email.trim() } : {}),
    ...(typeof payload.quantity === 'number' && payload.quantity > 0
      ? { quantity: payload.quantity }
      : {}),
  };

  const token = await getAccessToken();

  return requestJson<ApiSuccessResponse<{ id: string }>>('/api/enquiries', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify(cleanPayload),
  });
}

export interface MyProfile {
  id: string;
  auth0Sub: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface MyEnquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  service: string;
  quantity: number | null;
  message: string;
  status: string;
  createdAt: string;
}

export async function fetchMyProfile(token: string): Promise<MyProfile> {
  const res = await requestJson<ApiSuccessResponse<{ user: MyProfile }>>('/api/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.user;
}

export async function fetchMyEnquiries(token: string): Promise<MyEnquiryItem[]> {
  const res = await requestJson<ApiSuccessResponse<{ enquiries: MyEnquiryItem[] }>>(
    '/api/my/enquiries',
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data.enquiries;
}

export async function checkApiHealth(): Promise<{ status: string; database: string }> {
  return requestJson<{ status: string; database: string }>('/api/health', {
    method: 'GET',
  });
}
