export interface AdminSession {
  token: string;
  username: string;
  expiresAt: string;
}

export interface MarketAnalyticsSummary {
  totalRevenueInr: number;
  totalQuotedInr: number;
  totalGstInr: number;
  pendingReceivablesInr: number;
  avgOrderValueInr: number;
  totalEnquiries: number;
  totalOrders: number;
  paidOrdersCount: number;
  enquiryToOrderRatePct: number;
  orderToPaidRatePct: number;
  avgTurnaroundDays: number;
  totalCustomers: number;
  repeatCustomersCount: number;
  repeatCustomerRatePct: number;
}

export interface DailySeriesPoint {
  date: string;
  enquiries: number;
  orders: number;
  revenueInr: number;
}

export interface ServiceBreakdownItem {
  service: string;
  enquiries: number;
  orders: number;
  totalQuantity: number;
  avgQuantity: number;
  quotedInr: number;
  capturedRevenueInr: number;
  conversionRatePct: number;
}

export interface SourceBreakdownItem {
  source: string;
  enquiries: number;
  convertedOrders: number;
  conversionRatePct: number;
  revenueInr: number;
}

export interface QuantityTierItem {
  tier: string;
  count: number;
  percentage: number;
}

export interface StatusCountItem {
  status: string;
  count: number;
  valueInr?: number;
}

export interface ArtworkStats {
  total: number;
  pending: number;
  uploaded: number;
  approved: number;
  needsFix: number;
  approvalRatePct: number;
  totalSizeMb: number;
}

export interface TopCustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  enquiriesCount: number;
  ordersCount: number;
  totalSpentInr: number;
  lastActivityAt: string | null;
}

export interface RecentPaymentItem {
  id: string;
  orderId: string;
  orderNumber: string;
  amountInr: number;
  currency: string;
  status: string;
  razorpayPaymentId: string | null;
  createdAt: string;
}

export interface MarketAnalyticsReport {
  generatedAt: string;
  windowDays: number;
  summary: MarketAnalyticsSummary;
  dailySeries: DailySeriesPoint[];
  serviceBreakdown: ServiceBreakdownItem[];
  sourceBreakdown: SourceBreakdownItem[];
  quantityTiers: QuantityTierItem[];
  orderStatusBreakdown: StatusCountItem[];
  enquiryStatusBreakdown: StatusCountItem[];
  artworkStats: ArtworkStats;
  topCustomers: TopCustomerItem[];
  recentPayments: RecentPaymentItem[];
}

export interface AdminCustomerDirectoryItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  enquiriesCount: number;
  ordersCount: number;
  totalQuotedInr: number;
  totalPaidInr: number;
  createdAt: string;
  lastActivityAt: string | null;
}

export interface AdminEnquiryItem {
  id: string;
  userId: string | null;
  name: string;
  phone: string;
  email: string | null;
  service: string;
  quantity: number | null;
  message: string;
  status: string;
  createdAt: string;
}

export interface AdminArtworkItem {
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
  reviewNote: string | null;
  createdAt: string;
}

export type OrderStatus =
  | 'quoted'
  | 'confirmed'
  | 'paid'
  | 'in_production'
  | 'ready_for_dispatch'
  | 'dispatched'
  | 'cancelled';

export interface AdminOrderItem {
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

export interface AdminOverviewData {
  enquiries: AdminEnquiryItem[];
  artworkFiles: AdminArtworkItem[];
  orders: AdminOrderItem[];
}

export type QualityTier = 'economy' | 'standard' | 'premium';
export type CampaignStatus = 'active' | 'paused' | 'completed';

export interface MarketBenchmark {
  id: string;
  competitorName: string;
  serviceCategory: string;
  city: string;
  competitorPriceInr: number;
  ourPriceInr: number;
  moq: number | null;
  turnaroundDays: number | null;
  qualityTier: QualityTier;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  channel: string;
  spendInr: number;
  leadsCount: number;
  conversionsCount: number;
  revenueInr: number;
  status: CampaignStatus;
  startDate: string | null;
  endDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

const SESSION_STORAGE_KEY = 'shree_admin_session_v1';

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
  return raw.replace(/\/+$/, '');
}

export function loadStoredSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSession>;
    if (!parsed.token || !parsed.username || !parsed.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed as AdminSession;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AdminSession): void {
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearStoredSession(): void {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
  onUnauthorized?: () => void,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const payload = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    message?: string;
    data?: T;
  };

  if (res.status === 401 && onUnauthorized) {
    onUnauthorized();
  }

  if (!res.ok || payload.success === false) {
    throw new ApiError(res.status, payload.message || `Request failed (${res.status})`);
  }

  return payload.data as T;
}

export async function loginAdmin(username: string, password: string): Promise<AdminSession> {
  const data = await requestJson<AdminSession>('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  saveStoredSession(data);
  return data;
}

export async function verifySession(token: string): Promise<{ authenticated: boolean; username: string; expiresAt: string | null }> {
  return requestJson('/api/admin/auth/session', { method: 'GET' }, token);
}

export async function fetchAnalytics(
  token: string,
  days: number,
  onUnauthorized: () => void,
): Promise<MarketAnalyticsReport> {
  return requestJson<MarketAnalyticsReport>(
    `/api/admin/analytics?days=${encodeURIComponent(String(days))}`,
    { method: 'GET' },
    token,
    onUnauthorized,
  );
}

export async function fetchOverview(
  token: string,
  onUnauthorized: () => void,
): Promise<AdminOverviewData> {
  return requestJson<AdminOverviewData>('/api/admin/overview', { method: 'GET' }, token, onUnauthorized);
}

export async function fetchCustomers(
  token: string,
  onUnauthorized: () => void,
): Promise<AdminCustomerDirectoryItem[]> {
  const res = await requestJson<{ customers: AdminCustomerDirectoryItem[] }>(
    '/api/admin/customers',
    { method: 'GET' },
    token,
    onUnauthorized,
  );
  return res.customers;
}

export async function createQuoteOrder(
  token: string,
  input: {
    enquiryId: string;
    quoteAmountInr: number;
    gstAmountInr?: number;
    turnaroundDays?: number;
    adminNotes?: string;
  },
  onUnauthorized: () => void,
): Promise<AdminOrderItem> {
  const res = await requestJson<{ order: AdminOrderItem }>(
    '/api/admin/orders',
    { method: 'POST', body: JSON.stringify(input) },
    token,
    onUnauthorized,
  );
  return res.order;
}

export async function updateOrderStatus(
  token: string,
  orderId: string,
  patch: { status: OrderStatus; trackingCode?: string; adminNotes?: string },
  onUnauthorized: () => void,
): Promise<AdminOrderItem> {
  const res = await requestJson<{ order: AdminOrderItem }>(
    `/api/admin/orders/${encodeURIComponent(orderId)}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
    token,
    onUnauthorized,
  );
  return res.order;
}

export async function reviewArtwork(
  token: string,
  artworkId: string,
  patch: { status: 'uploaded' | 'approved' | 'needs_fix'; reviewNote?: string },
  onUnauthorized: () => void,
): Promise<AdminArtworkItem> {
  const res = await requestJson<{ artwork: AdminArtworkItem }>(
    `/api/admin/artwork/${encodeURIComponent(artworkId)}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
    token,
    onUnauthorized,
  );
  return res.artwork;
}

export async function getArtworkDownloadUrl(
  token: string,
  artworkId: string,
  onUnauthorized: () => void,
): Promise<string> {
  const res = await requestJson<{ downloadUrl: string }>(
    `/api/admin/artwork/${encodeURIComponent(artworkId)}/download`,
    { method: 'GET' },
    token,
    onUnauthorized,
  );
  return res.downloadUrl;
}

export async function fetchBenchmarks(
  token: string,
  onUnauthorized: () => void,
): Promise<MarketBenchmark[]> {
  const res = await requestJson<{ benchmarks: MarketBenchmark[] }>(
    '/api/admin/market/benchmarks',
    { method: 'GET' },
    token,
    onUnauthorized,
  );
  return res.benchmarks;
}

export async function createBenchmark(
  token: string,
  input: Omit<MarketBenchmark, 'id' | 'createdAt' | 'updatedAt'>,
  onUnauthorized: () => void,
): Promise<MarketBenchmark> {
  const res = await requestJson<{ benchmark: MarketBenchmark }>(
    '/api/admin/market/benchmarks',
    { method: 'POST', body: JSON.stringify(input) },
    token,
    onUnauthorized,
  );
  return res.benchmark;
}

export async function deleteBenchmark(
  token: string,
  id: string,
  onUnauthorized: () => void,
): Promise<void> {
  await requestJson(`/api/admin/market/benchmarks/${encodeURIComponent(id)}`, { method: 'DELETE' }, token, onUnauthorized);
}

export async function fetchCampaigns(
  token: string,
  onUnauthorized: () => void,
): Promise<MarketingCampaign[]> {
  const res = await requestJson<{ campaigns: MarketingCampaign[] }>(
    '/api/admin/market/campaigns',
    { method: 'GET' },
    token,
    onUnauthorized,
  );
  return res.campaigns;
}

export async function createCampaign(
  token: string,
  input: Omit<MarketingCampaign, 'id' | 'createdAt' | 'updatedAt'>,
  onUnauthorized: () => void,
): Promise<MarketingCampaign> {
  const res = await requestJson<{ campaign: MarketingCampaign }>(
    '/api/admin/market/campaigns',
    { method: 'POST', body: JSON.stringify(input) },
    token,
    onUnauthorized,
  );
  return res.campaign;
}

export async function updateCampaignStatus(
  token: string,
  id: string,
  status: CampaignStatus,
  onUnauthorized: () => void,
): Promise<MarketingCampaign> {
  const res = await requestJson<{ campaign: MarketingCampaign }>(
    `/api/admin/market/campaigns/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
    token,
    onUnauthorized,
  );
  return res.campaign;
}

export async function deleteCampaign(
  token: string,
  id: string,
  onUnauthorized: () => void,
): Promise<void> {
  await requestJson(`/api/admin/market/campaigns/${encodeURIComponent(id)}`, { method: 'DELETE' }, token, onUnauthorized);
}

export function formatInr(amount: number | null | undefined): string {
  const val = Number(amount ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(val) ? val : 0);
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>): void {
  const escapeCell = (cell: string | number | null | undefined) => {
    const str = cell === null || cell === undefined ? '' : String(cell);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  baseCostInr: number;
  sellingPriceInr: number;
  moq: number;
  turnaroundDays: number;
  active: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  stockQty: number;
  reorderLevel: number;
  unitCostInr: number;
  supplier: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  discountType: 'percent' | 'flat_inr';
  discountValue: number;
  minOrderInr: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface AdminActivityLog {
  id: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
}

export interface LocationDemandItem {
  city: string;
  benchmarksCount: number;
  avgCompetitorPriceInr: number;
  avgOurPriceInr: number;
  enquiriesCount: number;
}

export async function fetchCatalog(token: string, onUnauthorized: () => void): Promise<CatalogProduct[]> {
  const res = await requestJson<{ products: CatalogProduct[] }>('/api/admin/catalog', { method: 'GET' }, token, onUnauthorized);
  return res.products;
}

export async function createCatalogProduct(
  token: string,
  input: Omit<CatalogProduct, 'id' | 'createdAt' | 'updatedAt'>,
  onUnauthorized: () => void,
): Promise<CatalogProduct> {
  const res = await requestJson<{ product: CatalogProduct }>(
    '/api/admin/catalog',
    { method: 'POST', body: JSON.stringify(input) },
    token,
    onUnauthorized,
  );
  return res.product;
}

export async function updateCatalogProduct(
  token: string,
  id: string,
  patch: Partial<Omit<CatalogProduct, 'id' | 'createdAt' | 'updatedAt'>>,
  onUnauthorized: () => void,
): Promise<CatalogProduct> {
  const res = await requestJson<{ product: CatalogProduct }>(
    `/api/admin/catalog/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
    token,
    onUnauthorized,
  );
  return res.product;
}

export async function deleteCatalogProduct(token: string, id: string, onUnauthorized: () => void): Promise<void> {
  await requestJson(`/api/admin/catalog/${encodeURIComponent(id)}`, { method: 'DELETE' }, token, onUnauthorized);
}

export async function fetchMaterials(token: string, onUnauthorized: () => void): Promise<MaterialItem[]> {
  const res = await requestJson<{ materials: MaterialItem[] }>('/api/admin/inventory', { method: 'GET' }, token, onUnauthorized);
  return res.materials;
}

export async function createMaterial(
  token: string,
  input: Omit<MaterialItem, 'id' | 'createdAt' | 'updatedAt'>,
  onUnauthorized: () => void,
): Promise<MaterialItem> {
  const res = await requestJson<{ material: MaterialItem }>(
    '/api/admin/inventory',
    { method: 'POST', body: JSON.stringify(input) },
    token,
    onUnauthorized,
  );
  return res.material;
}

export async function updateMaterial(
  token: string,
  id: string,
  patch: Partial<Omit<MaterialItem, 'id' | 'createdAt' | 'updatedAt'>>,
  onUnauthorized: () => void,
): Promise<MaterialItem> {
  const res = await requestJson<{ material: MaterialItem }>(
    `/api/admin/inventory/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
    token,
    onUnauthorized,
  );
  return res.material;
}

export async function deleteMaterial(token: string, id: string, onUnauthorized: () => void): Promise<void> {
  await requestJson(`/api/admin/inventory/${encodeURIComponent(id)}`, { method: 'DELETE' }, token, onUnauthorized);
}

export async function fetchDiscounts(token: string, onUnauthorized: () => void): Promise<DiscountCode[]> {
  const res = await requestJson<{ discounts: DiscountCode[] }>('/api/admin/discounts', { method: 'GET' }, token, onUnauthorized);
  return res.discounts;
}

export async function createDiscount(
  token: string,
  input: Omit<DiscountCode, 'id' | 'usedCount' | 'createdAt'>,
  onUnauthorized: () => void,
): Promise<DiscountCode> {
  const res = await requestJson<{ discount: DiscountCode }>(
    '/api/admin/discounts',
    { method: 'POST', body: JSON.stringify(input) },
    token,
    onUnauthorized,
  );
  return res.discount;
}

export async function toggleDiscount(
  token: string,
  id: string,
  active: boolean,
  onUnauthorized: () => void,
): Promise<DiscountCode> {
  const res = await requestJson<{ discount: DiscountCode }>(
    `/api/admin/discounts/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify({ active }) },
    token,
    onUnauthorized,
  );
  return res.discount;
}

export async function deleteDiscount(token: string, id: string, onUnauthorized: () => void): Promise<void> {
  await requestJson(`/api/admin/discounts/${encodeURIComponent(id)}`, { method: 'DELETE' }, token, onUnauthorized);
}

export async function fetchActivityLogs(token: string, onUnauthorized: () => void): Promise<AdminActivityLog[]> {
  const res = await requestJson<{ logs: AdminActivityLog[] }>('/api/admin/activity', { method: 'GET' }, token, onUnauthorized);
  return res.logs;
}

export async function fetchLocations(token: string, onUnauthorized: () => void): Promise<LocationDemandItem[]> {
  const res = await requestJson<{ locations: LocationDemandItem[] }>('/api/admin/locations', { method: 'GET' }, token, onUnauthorized);
  return res.locations;
}

export async function checkApiHealth(): Promise<{ ok: boolean; status: string }> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/health`);
    const body = (await res.json().catch(() => ({}))) as { status?: string };
    return { ok: res.ok, status: body.status || (res.ok ? 'healthy' : 'degraded') };
  } catch {
    return { ok: false, status: 'unreachable' };
  }
}
