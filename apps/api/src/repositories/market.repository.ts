import { query } from '../config/database.js';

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

export interface CreateBenchmarkInput {
  id: string;
  competitorName: string;
  serviceCategory: string;
  city?: string;
  competitorPriceInr: number;
  ourPriceInr: number;
  moq?: number | null;
  turnaroundDays?: number | null;
  qualityTier?: QualityTier;
  notes?: string | null;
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

export interface CreateCampaignInput {
  id: string;
  name: string;
  channel: string;
  spendInr: number;
  leadsCount: number;
  conversionsCount: number;
  revenueInr: number;
  status?: CampaignStatus;
  startDate?: string | null;
  endDate?: string | null;
  notes?: string | null;
}

export interface MarketRepository {
  listBenchmarks(): Promise<MarketBenchmark[]>;
  createBenchmark(input: CreateBenchmarkInput): Promise<MarketBenchmark>;
  deleteBenchmark(id: string): Promise<boolean>;
  listCampaigns(): Promise<MarketingCampaign[]>;
  createCampaign(input: CreateCampaignInput): Promise<MarketingCampaign>;
  updateCampaign(
    id: string,
    patch: Partial<Omit<CreateCampaignInput, 'id'>>,
  ): Promise<MarketingCampaign | null>;
  deleteCampaign(id: string): Promise<boolean>;
}

interface BenchmarkRow {
  id: string;
  competitor_name: string;
  service_category: string;
  city: string;
  competitor_price_inr: number;
  our_price_inr: number;
  moq: number | null;
  turnaround_days: number | null;
  quality_tier: QualityTier;
  notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface CampaignRow {
  id: string;
  name: string;
  channel: string;
  spend_inr: number;
  leads_count: number;
  conversions_count: number;
  revenue_inr: number;
  status: CampaignStatus;
  start_date: Date | string | null;
  end_date: Date | string | null;
  notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapBenchmark(row: BenchmarkRow): MarketBenchmark {
  return {
    id: row.id,
    competitorName: row.competitor_name,
    serviceCategory: row.service_category,
    city: row.city,
    competitorPriceInr: row.competitor_price_inr,
    ourPriceInr: row.our_price_inr,
    moq: row.moq,
    turnaroundDays: row.turnaround_days,
    qualityTier: row.quality_tier,
    notes: row.notes,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

function mapCampaign(row: CampaignRow): MarketingCampaign {
  const formatDate = (d: Date | string | null) => {
    if (!d) return null;
    if (d instanceof Date) return d.toISOString().slice(0, 10);
    return String(d).slice(0, 10);
  };

  return {
    id: row.id,
    name: row.name,
    channel: row.channel,
    spendInr: row.spend_inr,
    leadsCount: row.leads_count,
    conversionsCount: row.conversions_count,
    revenueInr: row.revenue_inr,
    status: row.status,
    startDate: formatDate(row.start_date),
    endDate: formatDate(row.end_date),
    notes: row.notes,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

export const pgMarketRepository: MarketRepository = {
  async listBenchmarks(): Promise<MarketBenchmark[]> {
    const res = await query<BenchmarkRow>(
      `SELECT * FROM market_benchmarks ORDER BY created_at DESC LIMIT 200`,
    );
    return res.rows.map(mapBenchmark);
  },

  async createBenchmark(input: CreateBenchmarkInput): Promise<MarketBenchmark> {
    const res = await query<BenchmarkRow>(
      `
      INSERT INTO market_benchmarks (
        id, competitor_name, service_category, city,
        competitor_price_inr, our_price_inr, moq, turnaround_days, quality_tier, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
      `,
      [
        input.id,
        input.competitorName,
        input.serviceCategory,
        input.city ?? 'Jaipur',
        input.competitorPriceInr,
        input.ourPriceInr,
        input.moq ?? null,
        input.turnaroundDays ?? null,
        input.qualityTier ?? 'standard',
        input.notes ?? null,
      ],
    );
    const row = res.rows[0];
    if (!row) throw new Error('Failed to create market benchmark.');
    return mapBenchmark(row);
  },

  async deleteBenchmark(id: string): Promise<boolean> {
    const res = await query(`DELETE FROM market_benchmarks WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async listCampaigns(): Promise<MarketingCampaign[]> {
    const res = await query<CampaignRow>(
      `SELECT * FROM marketing_campaigns ORDER BY created_at DESC LIMIT 200`,
    );
    return res.rows.map(mapCampaign);
  },

  async createCampaign(input: CreateCampaignInput): Promise<MarketingCampaign> {
    const res = await query<CampaignRow>(
      `
      INSERT INTO marketing_campaigns (
        id, name, channel, spend_inr, leads_count, conversions_count,
        revenue_inr, status, start_date, end_date, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
      `,
      [
        input.id,
        input.name,
        input.channel,
        input.spendInr,
        input.leadsCount,
        input.conversionsCount,
        input.revenueInr,
        input.status ?? 'active',
        input.startDate ?? null,
        input.endDate ?? null,
        input.notes ?? null,
      ],
    );
    const row = res.rows[0];
    if (!row) throw new Error('Failed to create marketing campaign.');
    return mapCampaign(row);
  },

  async updateCampaign(id, patch): Promise<MarketingCampaign | null> {
    const existingRes = await query<CampaignRow>(
      `SELECT * FROM marketing_campaigns WHERE id = $1 LIMIT 1`,
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing) return null;

    const res = await query<CampaignRow>(
      `
      UPDATE marketing_campaigns
      SET
        name = $2,
        channel = $3,
        spend_inr = $4,
        leads_count = $5,
        conversions_count = $6,
        revenue_inr = $7,
        status = $8,
        notes = $9,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [
        id,
        patch.name ?? existing.name,
        patch.channel ?? existing.channel,
        patch.spendInr ?? existing.spend_inr,
        patch.leadsCount ?? existing.leads_count,
        patch.conversionsCount ?? existing.conversions_count,
        patch.revenueInr ?? existing.revenue_inr,
        patch.status ?? existing.status,
        patch.notes !== undefined ? patch.notes : existing.notes,
      ],
    );
    const row = res.rows[0];
    return row ? mapCampaign(row) : null;
  },

  async deleteCampaign(id: string): Promise<boolean> {
    const res = await query(`DELETE FROM marketing_campaigns WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },
};
