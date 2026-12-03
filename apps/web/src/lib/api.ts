import { API_TIMEOUT_MS, DEFAULT_ENQUIRY_SOURCE } from './constants';
import { getAccessToken } from './auth';

export interface EnquiryPayload {
  name: string;
  phone: string;
  email?: string;
  service: string;
  quantity?: number;
  message: string;
  artworkFileId?: string;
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
    ...(payload.artworkFileId?.trim() ? { artworkFileId: payload.artworkFileId.trim() } : {}),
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

export async function updateMyProfile(
  token: string,
  payload: { name: string; phone?: string },
): Promise<MyProfile> {
  const res = await requestJson<ApiSuccessResponse<{ user: MyProfile }>>('/api/me', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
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

export interface StoredArtworkFile {
  id: string;
  userId: string;
  enquiryId: string | null;
  fileKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  productId: string | null;
  specSummary: Record<string, unknown> | null;
  status: 'pending' | 'uploaded' | 'approved' | 'needs_fix';
  reviewNote?: string | null;
  createdAt: string;
}

export async function uploadArtworkFile(
  token: string,
  file: File,
  meta?: { productId?: string; specSummary?: Record<string, unknown> },
): Promise<StoredArtworkFile> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError('API URL is not configured.');
  }

  const form = new FormData();
  form.append('file', file);
  if (meta?.productId) form.append('productId', meta.productId);
  if (meta?.specSummary) form.append('specSummary', JSON.stringify(meta.specSummary));

  const response = await fetch(`${baseUrl}/api/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  const data = (await response.json().catch(() => null)) as
    | (ApiSuccessResponse<{ artwork: StoredArtworkFile }> & { message?: string })
    | null;

  if (!response.ok || !data?.data?.artwork) {
    throw new ApiClientError(
      data?.message || `Upload failed with status ${response.status}.`,
      response.status,
    );
  }

  return data.data.artwork;
}

export async function fetchMyArtwork(token: string): Promise<StoredArtworkFile[]> {
  const res = await requestJson<ApiSuccessResponse<{ files: StoredArtworkFile[] }>>(
    '/api/my/artwork',
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data.files;
}

export async function fetchArtworkDownloadUrl(token: string, artworkId: string): Promise<string> {
  const res = await requestJson<ApiSuccessResponse<{ downloadUrl: string }>>(
    `/api/my/artwork/${encodeURIComponent(artworkId)}/download`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data.downloadUrl;
}

export type OrderStatus =
  | 'quoted'
  | 'confirmed'
  | 'paid'
  | 'in_production'
  | 'ready_for_dispatch'
  | 'dispatched'
  | 'cancelled';

export interface StoredOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
  enquiryId: string | null;
  artworkFileId: string | null;
  title: string;
  quantity: number | null;
  quoteAmountInr: number | null;
  gstAmountInr: number | null;
  turnaroundDays: number | null;
  adminNotes: string | null;
  trackingCode: string | null;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminEnquiryItem extends MyEnquiryItem {
  userId: string | null;
}

export interface AdminOverviewData {
  enquiries: AdminEnquiryItem[];
  artworkFiles: StoredArtworkFile[];
  orders: StoredOrder[];
}

export async function fetchMyOrders(token: string): Promise<StoredOrder[]> {
  const res = await requestJson<ApiSuccessResponse<{ orders: StoredOrder[] }>>('/api/my/orders', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.orders;
}

export interface CheckoutOrderItemPayload {
  productId: string;
  title: string;
  serviceName: string;
  finish: string;
  quantityLabel: string;
  quantityNumber: number;
  printing: string;
  spotUv: string;
  foil: string;
  cutting: string;
  designMode: 'upload' | 'designer' | 'preflight';
  deliveryMode: 'delivery' | 'pickup';
  estimatedSubtotalInr: number;
  artworkFileId?: string | null;
  artworkFilename?: string | null;
  artworkNotes?: string;
}

export interface CheckoutOrderPayload {
  name: string;
  phone: string;
  email: string;
  deliveryAddress?: string;
  notes?: string;
  items: CheckoutOrderItemPayload[];
}

export interface CheckoutOrderResult {
  order: StoredOrder;
  claimToken: string;
  requiresAuthForPayment: boolean;
}

export async function checkoutOrder(
  payload: CheckoutOrderPayload,
): Promise<CheckoutOrderResult> {
  const token = await getAccessToken();
  const res = await requestJson<ApiSuccessResponse<CheckoutOrderResult>>('/api/orders/checkout', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function claimMyOrder(
  token: string,
  orderId: string,
  claimToken: string,
): Promise<StoredOrder> {
  const res = await requestJson<ApiSuccessResponse<{ order: StoredOrder }>>(
    `/api/my/orders/${encodeURIComponent(orderId)}/claim`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ claimToken }),
    },
  );
  return res.data.order;
}

export async function confirmMyOrder(token: string, orderId: string): Promise<StoredOrder> {
  const res = await requestJson<ApiSuccessResponse<{ order: StoredOrder }>>(
    `/api/my/orders/${encodeURIComponent(orderId)}/confirm`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data.order;
}

export interface OrderPaymentInit {
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
  orderNumber: string;
}

export async function createOrderPayment(token: string, orderId: string): Promise<OrderPaymentInit> {
  const res = await requestJson<ApiSuccessResponse<OrderPaymentInit>>(
    `/api/my/orders/${encodeURIComponent(orderId)}/pay`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
}

export async function verifyOrderPayment(
  token: string,
  orderId: string,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
): Promise<StoredOrder | null> {
  const res = await requestJson<ApiSuccessResponse<{ order: StoredOrder | null }>>(
    `/api/my/orders/${encodeURIComponent(orderId)}/verify-payment`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    },
  );
  return res.data.order;
}

export async function fetchAdminOverview(token: string): Promise<AdminOverviewData> {
  const res = await requestJson<ApiSuccessResponse<AdminOverviewData>>('/api/admin/overview', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function createAdminOrder(
  token: string,
  payload: {
    enquiryId: string;
    quoteAmountInr: number;
    gstAmountInr?: number;
    turnaroundDays?: number;
    adminNotes?: string;
  },
): Promise<StoredOrder> {
  const res = await requestJson<ApiSuccessResponse<{ order: StoredOrder }>>('/api/admin/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return res.data.order;
}

export async function updateAdminOrder(
  token: string,
  orderId: string,
  patch: { status: OrderStatus; trackingCode?: string; adminNotes?: string },
): Promise<StoredOrder> {
  const res = await requestJson<ApiSuccessResponse<{ order: StoredOrder }>>(
    `/api/admin/orders/${encodeURIComponent(orderId)}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(patch),
    },
  );
  return res.data.order;
}

export async function reviewAdminArtwork(
  token: string,
  artworkId: string,
  patch: { status: 'uploaded' | 'approved' | 'needs_fix'; reviewNote?: string },
): Promise<StoredArtworkFile> {
  const res = await requestJson<ApiSuccessResponse<{ artwork: StoredArtworkFile }>>(
    `/api/admin/artwork/${encodeURIComponent(artworkId)}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(patch),
    },
  );
  return res.data.artwork;
}

export async function fetchAdminArtworkDownloadUrl(
  token: string,
  artworkId: string,
): Promise<string> {
  const res = await requestJson<ApiSuccessResponse<{ downloadUrl: string }>>(
    `/api/admin/artwork/${encodeURIComponent(artworkId)}/download`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data.downloadUrl;
}

export async function checkApiHealth(): Promise<{ status: string; database: string }> {
  return requestJson<{ status: string; database: string }>('/api/health', {
    method: 'GET',
  });
}
