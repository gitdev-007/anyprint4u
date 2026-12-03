import { query } from '../config/database.js';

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

export interface AnalyticsRepository {
  getMarketAnalytics(windowDays?: number): Promise<MarketAnalyticsReport>;
  listCustomers(): Promise<AdminCustomerDirectoryItem[]>;
}

const PAID_STATUSES = new Set(['paid', 'in_production', 'ready_for_dispatch', 'dispatched']);

export const pgAnalyticsRepository: AnalyticsRepository = {
  async getMarketAnalytics(windowDays = 30): Promise<MarketAnalyticsReport> {
    const safeDays = Math.min(Math.max(Math.trunc(windowDays), 7), 90);

    const [
      summaryRes,
      customerRepeatRes,
      dailyRes,
      serviceRes,
      sourceRes,
      tierRes,
      orderStatusRes,
      enquiryStatusRes,
      artworkRes,
      topCustomersRes,
      recentPaymentsRes,
    ] = await Promise.all([
      query<{
        total_revenue_inr: number;
        total_quoted_inr: number;
        total_gst_inr: number;
        pending_receivables_inr: number;
        avg_order_value_inr: number;
        total_enquiries: number;
        total_orders: number;
        paid_orders_count: number;
        avg_turnaround_days: number;
        total_customers: number;
      }>(`
        SELECT
          COALESCE((SELECT SUM(amount_paise) / 100.0 FROM payments WHERE status = 'captured'), 0)::float8 AS total_revenue_inr,
          COALESCE((SELECT SUM(COALESCE(quote_amount_inr, 0) + COALESCE(gst_amount_inr, 0)) FROM orders WHERE status <> 'cancelled'), 0)::float8 AS total_quoted_inr,
          COALESCE((SELECT SUM(COALESCE(gst_amount_inr, 0)) FROM orders WHERE status <> 'cancelled'), 0)::float8 AS total_gst_inr,
          COALESCE((SELECT SUM(COALESCE(quote_amount_inr, 0) + COALESCE(gst_amount_inr, 0)) FROM orders WHERE status IN ('quoted', 'confirmed')), 0)::float8 AS pending_receivables_inr,
          COALESCE((SELECT AVG(COALESCE(quote_amount_inr, 0) + COALESCE(gst_amount_inr, 0)) FROM orders WHERE status <> 'cancelled' AND quote_amount_inr IS NOT NULL), 0)::float8 AS avg_order_value_inr,
          (SELECT COUNT(*)::int FROM enquiries) AS total_enquiries,
          (SELECT COUNT(*)::int FROM orders WHERE status <> 'cancelled') AS total_orders,
          (SELECT COUNT(*)::int FROM orders WHERE status IN ('paid', 'in_production', 'ready_for_dispatch', 'dispatched')) AS paid_orders_count,
          COALESCE((SELECT AVG(turnaround_days) FROM orders WHERE turnaround_days IS NOT NULL), 0)::float8 AS avg_turnaround_days,
          (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS total_customers
      `),
      query<{ repeat_count: number }>(`
        SELECT COUNT(*)::int AS repeat_count
        FROM (
          SELECT COALESCE(user_id::text, phone) AS buyer_key
          FROM enquiries
          GROUP BY COALESCE(user_id::text, phone)
          HAVING COUNT(*) > 1
        ) t
      `),
      query<{
        day: string;
        enquiries: number;
        orders: number;
        revenue_inr: number;
      }>(
        `
        WITH days AS (
          SELECT generate_series(
            CURRENT_DATE - ($1::int - 1) * INTERVAL '1 day',
            CURRENT_DATE,
            INTERVAL '1 day'
          )::date AS day
        ),
        enq AS (
          SELECT created_at::date AS day, COUNT(*)::int AS cnt
          FROM enquiries
          WHERE created_at >= CURRENT_DATE - ($1::int - 1) * INTERVAL '1 day'
          GROUP BY 1
        ),
        ord AS (
          SELECT created_at::date AS day, COUNT(*)::int AS cnt
          FROM orders
          WHERE status <> 'cancelled'
            AND created_at >= CURRENT_DATE - ($1::int - 1) * INTERVAL '1 day'
          GROUP BY 1
        ),
        pay AS (
          SELECT created_at::date AS day, COALESCE(SUM(amount_paise) / 100.0, 0)::float8 AS rev
          FROM payments
          WHERE status = 'captured'
            AND created_at >= CURRENT_DATE - ($1::int - 1) * INTERVAL '1 day'
          GROUP BY 1
        )
        SELECT
          to_char(d.day, 'YYYY-MM-DD') AS day,
          COALESCE(e.cnt, 0)::int AS enquiries,
          COALESCE(o.cnt, 0)::int AS orders,
          COALESCE(p.rev, 0)::float8 AS revenue_inr
        FROM days d
        LEFT JOIN enq e ON e.day = d.day
        LEFT JOIN ord o ON o.day = d.day
        LEFT JOIN pay p ON p.day = d.day
        ORDER BY d.day ASC
        `,
        [safeDays],
      ),
      query<{
        service: string;
        enquiries: number;
        orders: number;
        total_quantity: number;
        avg_quantity: number;
        quoted_inr: number;
        captured_revenue_inr: number;
      }>(`
        SELECT
          e.service,
          COUNT(DISTINCT e.id)::int AS enquiries,
          COUNT(DISTINCT o.id) FILTER (WHERE o.status <> 'cancelled')::int AS orders,
          COALESCE(SUM(COALESCE(e.quantity, 0)), 0)::int AS total_quantity,
          COALESCE(AVG(e.quantity), 0)::float8 AS avg_quantity,
          COALESCE(SUM(COALESCE(o.quote_amount_inr, 0) + COALESCE(o.gst_amount_inr, 0)) FILTER (WHERE o.status <> 'cancelled'), 0)::float8 AS quoted_inr,
          COALESCE(SUM(p.amount_paise) / 100.0, 0)::float8 AS captured_revenue_inr
        FROM enquiries e
        LEFT JOIN orders o ON o.enquiry_id = e.id
        LEFT JOIN payments p ON p.order_id = o.id AND p.status = 'captured'
        GROUP BY e.service
        ORDER BY enquiries DESC, quoted_inr DESC
      `),
      query<{
        source: string;
        enquiries: number;
        converted_orders: number;
        revenue_inr: number;
      }>(`
        SELECT
          COALESCE(NULLIF(TRIM(e.source), ''), 'Direct / Website') AS source,
          COUNT(DISTINCT e.id)::int AS enquiries,
          COUNT(DISTINCT o.id) FILTER (WHERE o.status <> 'cancelled')::int AS converted_orders,
          COALESCE(SUM(p.amount_paise) / 100.0, 0)::float8 AS revenue_inr
        FROM enquiries e
        LEFT JOIN orders o ON o.enquiry_id = e.id
        LEFT JOIN payments p ON p.order_id = o.id AND p.status = 'captured'
        GROUP BY 1
        ORDER BY enquiries DESC
      `),
      query<{ tier: string; count: number }>(`
        SELECT
          CASE
            WHEN quantity IS NULL THEN 'Unspecified'
            WHEN quantity < 100 THEN '1-99 (Sample)'
            WHEN quantity < 500 THEN '100-499 (Small Batch)'
            WHEN quantity < 2000 THEN '500-1999 (Commercial)'
            ELSE '2000+ (Bulk / Enterprise)'
          END AS tier,
          COUNT(*)::int AS count
        FROM enquiries
        GROUP BY 1
        ORDER BY count DESC
      `),
      query<{ status: string; count: number; value_inr: number }>(`
        SELECT
          status,
          COUNT(*)::int AS count,
          COALESCE(SUM(COALESCE(quote_amount_inr, 0) + COALESCE(gst_amount_inr, 0)), 0)::float8 AS value_inr
        FROM orders
        GROUP BY status
        ORDER BY count DESC
      `),
      query<{ status: string; count: number }>(`
        SELECT status, COUNT(*)::int AS count
        FROM enquiries
        GROUP BY status
        ORDER BY count DESC
      `),
      query<{
        total: number;
        pending: number;
        uploaded: number;
        approved: number;
        needs_fix: number;
        total_bytes: number;
      }>(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
          COUNT(*) FILTER (WHERE status = 'uploaded')::int AS uploaded,
          COUNT(*) FILTER (WHERE status = 'approved')::int AS approved,
          COUNT(*) FILTER (WHERE status = 'needs_fix')::int AS needs_fix,
          COALESCE(SUM(size_bytes), 0)::float8 AS total_bytes
        FROM artwork_files
      `),
      query<{
        id: string;
        name: string;
        email: string;
        phone: string | null;
        enquiries_count: number;
        orders_count: number;
        total_spent_inr: number;
        last_activity_at: Date | string | null;
      }>(`
        SELECT
          u.id,
          COALESCE(NULLIF(TRIM(u.name), ''), NULLIF(TRIM(u.email), ''), 'Customer') AS name,
          u.email,
          u.phone,
          COUNT(DISTINCT e.id)::int AS enquiries_count,
          COUNT(DISTINCT o.id) FILTER (WHERE o.status <> 'cancelled')::int AS orders_count,
          COALESCE(SUM(p.amount_paise) / 100.0, 0)::float8 AS total_spent_inr,
          GREATEST(MAX(e.created_at), MAX(o.updated_at), u.updated_at) AS last_activity_at
        FROM users u
        LEFT JOIN enquiries e ON e.user_id = u.id
        LEFT JOIN orders o ON o.user_id = u.id
        LEFT JOIN payments p ON p.order_id = o.id AND p.status = 'captured'
        WHERE u.role = 'customer'
        GROUP BY u.id
        ORDER BY total_spent_inr DESC, orders_count DESC, enquiries_count DESC
        LIMIT 10
      `),
      query<{
        id: string;
        order_id: string;
        order_number: string;
        amount_paise: number;
        currency: string;
        status: string;
        razorpay_payment_id: string | null;
        created_at: Date | string;
      }>(`
        SELECT
          p.id,
          p.order_id,
          o.order_number,
          p.amount_paise,
          p.currency,
          p.status,
          p.razorpay_payment_id,
          p.created_at
        FROM payments p
        JOIN orders o ON o.id = p.order_id
        ORDER BY p.created_at DESC
        LIMIT 15
      `),
    ]);

    const s = summaryRes.rows[0];
    const totalEnquiries = s?.total_enquiries ?? 0;
    const totalOrders = s?.total_orders ?? 0;
    const paidOrdersCount = s?.paid_orders_count ?? 0;
    const totalCustomers = s?.total_customers ?? 0;
    const repeatCustomersCount = customerRepeatRes.rows[0]?.repeat_count ?? 0;

    const enquiryToOrderRatePct =
      totalEnquiries > 0 ? Math.round((totalOrders / totalEnquiries) * 1000) / 10 : 0;
    const orderToPaidRatePct =
      totalOrders > 0 ? Math.round((paidOrdersCount / totalOrders) * 1000) / 10 : 0;
    const repeatCustomerRatePct =
      totalCustomers > 0
        ? Math.round((repeatCustomersCount / Math.max(totalCustomers, 1)) * 1000) / 10
        : 0;

    const totalTierEnquiries = tierRes.rows.reduce((acc, row) => acc + row.count, 0);
    const art = artworkRes.rows[0];
    const artTotal = art?.total ?? 0;
    const artApproved = art?.approved ?? 0;

    return {
      generatedAt: new Date().toISOString(),
      windowDays: safeDays,
      summary: {
        totalRevenueInr: Math.round(s?.total_revenue_inr ?? 0),
        totalQuotedInr: Math.round(s?.total_quoted_inr ?? 0),
        totalGstInr: Math.round(s?.total_gst_inr ?? 0),
        pendingReceivablesInr: Math.round(s?.pending_receivables_inr ?? 0),
        avgOrderValueInr: Math.round(s?.avg_order_value_inr ?? 0),
        totalEnquiries,
        totalOrders,
        paidOrdersCount,
        enquiryToOrderRatePct,
        orderToPaidRatePct,
        avgTurnaroundDays: Math.round((s?.avg_turnaround_days ?? 0) * 10) / 10,
        totalCustomers,
        repeatCustomersCount,
        repeatCustomerRatePct,
      },
      dailySeries: dailyRes.rows.map((r) => ({
        date: r.day,
        enquiries: r.enquiries,
        orders: r.orders,
        revenueInr: Math.round(r.revenue_inr),
      })),
      serviceBreakdown: serviceRes.rows.map((r) => ({
        service: r.service,
        enquiries: r.enquiries,
        orders: r.orders,
        totalQuantity: r.total_quantity,
        avgQuantity: Math.round(r.avg_quantity),
        quotedInr: Math.round(r.quoted_inr),
        capturedRevenueInr: Math.round(r.captured_revenue_inr),
        conversionRatePct: r.enquiries > 0 ? Math.round((r.orders / r.enquiries) * 1000) / 10 : 0,
      })),
      sourceBreakdown: sourceRes.rows.map((r) => ({
        source: r.source,
        enquiries: r.enquiries,
        convertedOrders: r.converted_orders,
        conversionRatePct:
          r.enquiries > 0 ? Math.round((r.converted_orders / r.enquiries) * 1000) / 10 : 0,
        revenueInr: Math.round(r.revenue_inr),
      })),
      quantityTiers: tierRes.rows.map((r) => ({
        tier: r.tier,
        count: r.count,
        percentage:
          totalTierEnquiries > 0 ? Math.round((r.count / totalTierEnquiries) * 1000) / 10 : 0,
      })),
      orderStatusBreakdown: orderStatusRes.rows.map((r) => ({
        status: r.status,
        count: r.count,
        valueInr: Math.round(r.value_inr),
      })),
      enquiryStatusBreakdown: enquiryStatusRes.rows.map((r) => ({
        status: r.status,
        count: r.count,
      })),
      artworkStats: {
        total: artTotal,
        pending: art?.pending ?? 0,
        uploaded: art?.uploaded ?? 0,
        approved: artApproved,
        needsFix: art?.needs_fix ?? 0,
        approvalRatePct: artTotal > 0 ? Math.round((artApproved / artTotal) * 1000) / 10 : 0,
        totalSizeMb: Math.round(((art?.total_bytes ?? 0) / (1024 * 1024)) * 100) / 100,
      },
      topCustomers: topCustomersRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        phone: r.phone,
        enquiriesCount: r.enquiries_count,
        ordersCount: r.orders_count,
        totalSpentInr: Math.round(r.total_spent_inr),
        lastActivityAt:
          r.last_activity_at instanceof Date
            ? r.last_activity_at.toISOString()
            : r.last_activity_at
              ? String(r.last_activity_at)
              : null,
      })),
      recentPayments: recentPaymentsRes.rows.map((r) => ({
        id: r.id,
        orderId: r.order_id,
        orderNumber: r.order_number,
        amountInr: Math.round(r.amount_paise / 100),
        currency: r.currency,
        status: r.status,
        razorpayPaymentId: r.razorpay_payment_id,
        createdAt:
          r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      })),
    };
  },

  async listCustomers(): Promise<AdminCustomerDirectoryItem[]> {
    const res = await query<{
      id: string;
      name: string;
      email: string;
      phone: string | null;
      role: string;
      enquiries_count: number;
      orders_count: number;
      total_quoted_inr: number;
      total_paid_inr: number;
      created_at: Date | string;
      last_activity_at: Date | string | null;
    }>(`
      SELECT
        u.id,
        COALESCE(NULLIF(TRIM(u.name), ''), NULLIF(TRIM(u.email), ''), 'Customer') AS name,
        u.email,
        u.phone,
        u.role,
        COUNT(DISTINCT e.id)::int AS enquiries_count,
        COUNT(DISTINCT o.id) FILTER (WHERE o.status <> 'cancelled')::int AS orders_count,
        COALESCE(SUM(COALESCE(o.quote_amount_inr, 0) + COALESCE(o.gst_amount_inr, 0)) FILTER (WHERE o.status <> 'cancelled'), 0)::float8 AS total_quoted_inr,
        COALESCE(SUM(p.amount_paise) / 100.0, 0)::float8 AS total_paid_inr,
        u.created_at,
        GREATEST(MAX(e.created_at), MAX(o.updated_at), u.updated_at) AS last_activity_at
      FROM users u
      LEFT JOIN enquiries e ON e.user_id = u.id
      LEFT JOIN orders o ON o.user_id = u.id
      LEFT JOIN payments p ON p.order_id = o.id AND p.status = 'captured'
      GROUP BY u.id
      ORDER BY total_paid_inr DESC, orders_count DESC, u.created_at DESC
    `);

    return res.rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      role: r.role,
      enquiriesCount: r.enquiries_count,
      ordersCount: r.orders_count,
      totalQuotedInr: Math.round(r.total_quoted_inr),
      totalPaidInr: Math.round(r.total_paid_inr),
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      lastActivityAt:
        r.last_activity_at instanceof Date
          ? r.last_activity_at.toISOString()
          : r.last_activity_at
            ? String(r.last_activity_at)
            : null,
    }));
  },
};

export { PAID_STATUSES };
