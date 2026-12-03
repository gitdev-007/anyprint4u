import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import type { AnalyticsRepository, MarketAnalyticsReport } from '../src/repositories/analytics.repository.js';
import type { MarketBenchmark, MarketingCampaign, MarketRepository } from '../src/repositories/market.repository.js';

const TEST_CREDS = {
  username: 'shree-admin',
  password: 'SuperSecretPassword!2026',
  sessionSecret: '0123456789abcdef0123456789abcdef',
  ttlHours: 8,
};

function createStubAnalyticsRepo(): AnalyticsRepository {
  const report: MarketAnalyticsReport = {
    generatedAt: '2026-12-03T11:00:00.000Z',
    windowDays: 30,
    summary: {
      totalRevenueInr: 45000,
      totalQuotedInr: 62000,
      totalGstInr: 9457,
      pendingReceivablesInr: 17000,
      avgOrderValueInr: 15500,
      totalEnquiries: 12,
      totalOrders: 4,
      paidOrdersCount: 3,
      enquiryToOrderRatePct: 33.3,
      orderToPaidRatePct: 75,
      avgTurnaroundDays: 3.5,
      totalCustomers: 8,
      repeatCustomersCount: 2,
      repeatCustomerRatePct: 25,
    },
    dailySeries: [{ date: '2026-12-03', enquiries: 2, orders: 1, revenueInr: 15000 }],
    serviceBreakdown: [
      {
        service: 'Visiting Cards',
        enquiries: 6,
        orders: 2,
        totalQuantity: 3000,
        avgQuantity: 500,
        quotedInr: 12000,
        capturedRevenueInr: 10000,
        conversionRatePct: 33.3,
      },
    ],
    sourceBreakdown: [
      { source: 'Direct / Website', enquiries: 12, convertedOrders: 4, conversionRatePct: 33.3, revenueInr: 45000 },
    ],
    quantityTiers: [{ tier: '500-1999 (Commercial)', count: 6, percentage: 50 }],
    orderStatusBreakdown: [{ status: 'paid', count: 3, valueInr: 45000 }],
    enquiryStatusBreakdown: [{ status: 'quoted', count: 4 }],
    artworkStats: {
      total: 4,
      pending: 0,
      uploaded: 1,
      approved: 3,
      needsFix: 0,
      approvalRatePct: 75,
      totalSizeMb: 12.5,
    },
    topCustomers: [],
    recentPayments: [],
  };

  return {
    async getMarketAnalytics(days = 30) {
      return { ...report, windowDays: days };
    },
    async listCustomers() {
      return [
        {
          id: 'cust-1',
          name: 'Aarav Traders',
          email: 'aarav@example.com',
          phone: '+919876543210',
          role: 'customer',
          enquiriesCount: 2,
          ordersCount: 1,
          totalQuotedInr: 12000,
          totalPaidInr: 12000,
          createdAt: '2026-12-01T10:00:00.000Z',
          lastActivityAt: '2026-12-03T10:00:00.000Z',
        },
      ];
    },
  };
}

function createStubMarketRepo(): MarketRepository {
  const benchmarks: MarketBenchmark[] = [];
  const campaigns: MarketingCampaign[] = [];
  return {
    async listBenchmarks() {
      return benchmarks;
    },
    async createBenchmark(input) {
      const item: MarketBenchmark = {
        ...input,
        city: input.city ?? 'Jaipur',
        moq: input.moq ?? null,
        turnaroundDays: input.turnaroundDays ?? null,
        qualityTier: input.qualityTier ?? 'standard',
        notes: input.notes ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      benchmarks.push(item);
      return item;
    },
    async deleteBenchmark(id) {
      const idx = benchmarks.findIndex((b) => b.id === id);
      if (idx === -1) return false;
      benchmarks.splice(idx, 1);
      return true;
    },
    async listCampaigns() {
      return campaigns;
    },
    async createCampaign(input) {
      const item: MarketingCampaign = {
        ...input,
        status: input.status ?? 'active',
        startDate: input.startDate ?? null,
        endDate: input.endDate ?? null,
        notes: input.notes ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      campaigns.push(item);
      return item;
    },
    async updateCampaign(id, patch) {
      const item = campaigns.find((c) => c.id === id);
      if (!item) return null;
      Object.assign(item, patch);
      return item;
    },
    async deleteCampaign(id) {
      const idx = campaigns.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      campaigns.splice(idx, 1);
      return true;
    },
  };
}

test('Admin strict username/password login issues token and unlocks analytics & market endpoints', async () => {
  const app = createApp({
    analyticsRepository: createStubAnalyticsRepo(),
    marketRepository: createStubMarketRepo(),
    adminCredentialsConfig: TEST_CREDS,
    adminLoginRateLimitMax: 3,
    jwtVerifier: (_req, res) => {
      res.status(401).json({ success: false, message: 'Unauthorized' });
    },
  });

  const server = app.listen(0);
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Rejects invalid password
    const badLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: TEST_CREDS.username, password: 'wrong-password' }),
    });
    assert.equal(badLogin.status, 401);

    // 2. Rejects unauthenticated analytics access
    const unauthAnalytics = await fetch(`${baseUrl}/api/admin/analytics`);
    assert.equal(unauthAnalytics.status, 401);

    // 3. Valid login returns token
    const goodLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: TEST_CREDS.username, password: TEST_CREDS.password }),
    });
    assert.equal(goodLogin.status, 200);
    const loginBody = (await goodLogin.json()) as {
      success: boolean;
      data: { token: string; username: string };
    };
    assert.equal(loginBody.success, true);
    assert.equal(loginBody.data.username, TEST_CREDS.username);
    assert.ok(loginBody.data.token.length > 20);

    const authHeaders = {
      Authorization: `Bearer ${loginBody.data.token}`,
      'Content-Type': 'application/json',
    };

    // 4. Session check works
    const sessionRes = await fetch(`${baseUrl}/api/admin/auth/session`, { headers: authHeaders });
    assert.equal(sessionRes.status, 200);

    // 5. Analytics endpoint works
    const analyticsRes = await fetch(`${baseUrl}/api/admin/analytics?days=7`, {
      headers: authHeaders,
    });
    assert.equal(analyticsRes.status, 200);
    const analyticsJson = (await analyticsRes.json()) as {
      data: MarketAnalyticsReport;
    };
    assert.equal(analyticsJson.data.windowDays, 7);
    assert.equal(analyticsJson.data.summary.totalRevenueInr, 45000);

    // 6. Customers directory works
    const customersRes = await fetch(`${baseUrl}/api/admin/customers`, { headers: authHeaders });
    assert.equal(customersRes.status, 200);

    // 7. Market benchmark create + delete works
    const benchRes = await fetch(`${baseUrl}/api/admin/market/benchmarks`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        competitorName: 'Printo',
        serviceCategory: 'Visiting Cards',
        city: 'Jaipur',
        competitorPriceInr: 900,
        ourPriceInr: 750,
        qualityTier: 'premium',
      }),
    });
    assert.equal(benchRes.status, 201);
    const benchJson = (await benchRes.json()) as { data: { benchmark: MarketBenchmark } };
    const delRes = await fetch(
      `${baseUrl}/api/admin/market/benchmarks/${benchJson.data.benchmark.id}`,
      { method: 'DELETE', headers: authHeaders },
    );
    assert.equal(delRes.status, 200);

    // 8. Tampered token rejected
    const tamperedRes = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { Authorization: `Bearer ${loginBody.data.token}tampered` },
    });
    assert.equal(tamperedRes.status, 401);
  } finally {
    server.close();
  }
});
