import { randomUUID } from 'node:crypto';
import { query } from '../config/database.js';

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

export interface OpsRepository {
  listCatalog(): Promise<CatalogProduct[]>;
  createCatalogProduct(input: Omit<CatalogProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<CatalogProduct>;
  updateCatalogProduct(
    id: string,
    patch: Partial<Omit<CatalogProduct, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<CatalogProduct | null>;
  deleteCatalogProduct(id: string): Promise<boolean>;

  listMaterials(): Promise<MaterialItem[]>;
  createMaterial(input: Omit<MaterialItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<MaterialItem>;
  updateMaterial(
    id: string,
    patch: Partial<Omit<MaterialItem, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<MaterialItem | null>;
  deleteMaterial(id: string): Promise<boolean>;

  listDiscounts(): Promise<DiscountCode[]>;
  createDiscount(input: Omit<DiscountCode, 'id' | 'usedCount' | 'createdAt'>): Promise<DiscountCode>;
  updateDiscount(id: string, patch: { active?: boolean }): Promise<DiscountCode | null>;
  deleteDiscount(id: string): Promise<boolean>;

  listActivityLogs(limit?: number): Promise<AdminActivityLog[]>;
  recordActivity(input: Omit<AdminActivityLog, 'id' | 'createdAt'>): Promise<void>;

  listLocationDemand(): Promise<LocationDemandItem[]>;
}

function toIso(d: Date | string): string {
  return d instanceof Date ? d.toISOString() : String(d);
}

export const pgOpsRepository: OpsRepository = {
  async listCatalog() {
    const res = await query<{
      id: string;
      name: string;
      category: string;
      base_cost_inr: number;
      selling_price_inr: number;
      moq: number;
      turnaround_days: number;
      active: boolean;
      notes: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(`SELECT * FROM catalog_products ORDER BY category ASC, name ASC`);

    return res.rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      baseCostInr: r.base_cost_inr,
      sellingPriceInr: r.selling_price_inr,
      moq: r.moq,
      turnaroundDays: r.turnaround_days,
      active: r.active,
      notes: r.notes,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    }));
  },

  async createCatalogProduct(input) {
    const id = randomUUID();
    const res = await query<{
      id: string;
      name: string;
      category: string;
      base_cost_inr: number;
      selling_price_inr: number;
      moq: number;
      turnaround_days: number;
      active: boolean;
      notes: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `
      INSERT INTO catalog_products (
        id, name, category, base_cost_inr, selling_price_inr, moq, turnaround_days, active, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
      `,
      [
        id,
        input.name,
        input.category,
        input.baseCostInr,
        input.sellingPriceInr,
        input.moq,
        input.turnaroundDays,
        input.active,
        input.notes,
      ],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      baseCostInr: r.base_cost_inr,
      sellingPriceInr: r.selling_price_inr,
      moq: r.moq,
      turnaroundDays: r.turnaround_days,
      active: r.active,
      notes: r.notes,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    };
  },

  async updateCatalogProduct(id, patch) {
    const existing = await query<{
      id: string;
      name: string;
      category: string;
      base_cost_inr: number;
      selling_price_inr: number;
      moq: number;
      turnaround_days: number;
      active: boolean;
      notes: string | null;
    }>(`SELECT * FROM catalog_products WHERE id = $1 LIMIT 1`, [id]);
    const row = existing.rows[0];
    if (!row) return null;

    const res = await query<{
      id: string;
      name: string;
      category: string;
      base_cost_inr: number;
      selling_price_inr: number;
      moq: number;
      turnaround_days: number;
      active: boolean;
      notes: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `
      UPDATE catalog_products
      SET name = $2, category = $3, base_cost_inr = $4, selling_price_inr = $5,
          moq = $6, turnaround_days = $7, active = $8, notes = $9, updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [
        id,
        patch.name ?? row.name,
        patch.category ?? row.category,
        patch.baseCostInr ?? row.base_cost_inr,
        patch.sellingPriceInr ?? row.selling_price_inr,
        patch.moq ?? row.moq,
        patch.turnaroundDays ?? row.turnaround_days,
        patch.active ?? row.active,
        patch.notes !== undefined ? patch.notes : row.notes,
      ],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      baseCostInr: r.base_cost_inr,
      sellingPriceInr: r.selling_price_inr,
      moq: r.moq,
      turnaroundDays: r.turnaround_days,
      active: r.active,
      notes: r.notes,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    };
  },

  async deleteCatalogProduct(id) {
    const res = await query(`DELETE FROM catalog_products WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async listMaterials() {
    const res = await query<{
      id: string;
      name: string;
      category: string;
      unit: string;
      stock_qty: number;
      reorder_level: number;
      unit_cost_inr: number;
      supplier: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(`SELECT * FROM materials_inventory ORDER BY (stock_qty <= reorder_level) DESC, name ASC`);

    return res.rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      unit: r.unit,
      stockQty: r.stock_qty,
      reorderLevel: r.reorder_level,
      unitCostInr: r.unit_cost_inr,
      supplier: r.supplier,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    }));
  },

  async createMaterial(input) {
    const id = randomUUID();
    const res = await query<{
      id: string;
      name: string;
      category: string;
      unit: string;
      stock_qty: number;
      reorder_level: number;
      unit_cost_inr: number;
      supplier: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `
      INSERT INTO materials_inventory (
        id, name, category, unit, stock_qty, reorder_level, unit_cost_inr, supplier
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
      `,
      [
        id,
        input.name,
        input.category,
        input.unit,
        input.stockQty,
        input.reorderLevel,
        input.unitCostInr,
        input.supplier,
      ],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      unit: r.unit,
      stockQty: r.stock_qty,
      reorderLevel: r.reorder_level,
      unitCostInr: r.unit_cost_inr,
      supplier: r.supplier,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    };
  },

  async updateMaterial(id, patch) {
    const existing = await query<{
      id: string;
      name: string;
      category: string;
      unit: string;
      stock_qty: number;
      reorder_level: number;
      unit_cost_inr: number;
      supplier: string | null;
    }>(`SELECT * FROM materials_inventory WHERE id = $1 LIMIT 1`, [id]);
    const row = existing.rows[0];
    if (!row) return null;

    const res = await query<{
      id: string;
      name: string;
      category: string;
      unit: string;
      stock_qty: number;
      reorder_level: number;
      unit_cost_inr: number;
      supplier: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `
      UPDATE materials_inventory
      SET name = $2, category = $3, unit = $4, stock_qty = $5,
          reorder_level = $6, unit_cost_inr = $7, supplier = $8, updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [
        id,
        patch.name ?? row.name,
        patch.category ?? row.category,
        patch.unit ?? row.unit,
        patch.stockQty ?? row.stock_qty,
        patch.reorderLevel ?? row.reorder_level,
        patch.unitCostInr ?? row.unit_cost_inr,
        patch.supplier !== undefined ? patch.supplier : row.supplier,
      ],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      unit: r.unit,
      stockQty: r.stock_qty,
      reorderLevel: r.reorder_level,
      unitCostInr: r.unit_cost_inr,
      supplier: r.supplier,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    };
  },

  async deleteMaterial(id) {
    const res = await query(`DELETE FROM materials_inventory WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async listDiscounts() {
    const res = await query<{
      id: string;
      code: string;
      discount_type: 'percent' | 'flat_inr';
      discount_value: number;
      min_order_inr: number;
      max_uses: number | null;
      used_count: number;
      active: boolean;
      expires_at: Date | string | null;
      created_at: Date | string;
    }>(`SELECT * FROM discount_codes ORDER BY created_at DESC`);

    return res.rows.map((r) => ({
      id: r.id,
      code: r.code,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      minOrderInr: r.min_order_inr,
      maxUses: r.max_uses,
      usedCount: r.used_count,
      active: r.active,
      expiresAt: r.expires_at ? toIso(r.expires_at) : null,
      createdAt: toIso(r.created_at),
    }));
  },

  async createDiscount(input) {
    const id = randomUUID();
    const res = await query<{
      id: string;
      code: string;
      discount_type: 'percent' | 'flat_inr';
      discount_value: number;
      min_order_inr: number;
      max_uses: number | null;
      used_count: number;
      active: boolean;
      expires_at: Date | string | null;
      created_at: Date | string;
    }>(
      `
      INSERT INTO discount_codes (
        id, code, discount_type, discount_value, min_order_inr, max_uses, active, expires_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
      `,
      [
        id,
        input.code.toUpperCase(),
        input.discountType,
        input.discountValue,
        input.minOrderInr,
        input.maxUses,
        input.active,
        input.expiresAt,
      ],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      code: r.code,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      minOrderInr: r.min_order_inr,
      maxUses: r.max_uses,
      usedCount: r.used_count,
      active: r.active,
      expiresAt: r.expires_at ? toIso(r.expires_at) : null,
      createdAt: toIso(r.created_at),
    };
  },

  async updateDiscount(id, patch) {
    const res = await query<{
      id: string;
      code: string;
      discount_type: 'percent' | 'flat_inr';
      discount_value: number;
      min_order_inr: number;
      max_uses: number | null;
      used_count: number;
      active: boolean;
      expires_at: Date | string | null;
      created_at: Date | string;
    }>(
      `UPDATE discount_codes SET active = COALESCE($2, active) WHERE id = $1 RETURNING *`,
      [id, patch.active ?? null],
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      code: r.code,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      minOrderInr: r.min_order_inr,
      maxUses: r.max_uses,
      usedCount: r.used_count,
      active: r.active,
      expiresAt: r.expires_at ? toIso(r.expires_at) : null,
      createdAt: toIso(r.created_at),
    };
  },

  async deleteDiscount(id) {
    const res = await query(`DELETE FROM discount_codes WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async listActivityLogs(limit = 100) {
    const res = await query<{
      id: string;
      actor: string;
      action: string;
      entity_type: string;
      entity_id: string | null;
      details: string | null;
      created_at: Date | string;
    }>(`SELECT * FROM admin_activity_logs ORDER BY created_at DESC LIMIT $1`, [limit]);

    return res.rows.map((r) => ({
      id: r.id,
      actor: r.actor,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      details: r.details,
      createdAt: toIso(r.created_at),
    }));
  },

  async recordActivity(input) {
    try {
      await query(
        `
        INSERT INTO admin_activity_logs (id, actor, action, entity_type, entity_id, details)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          randomUUID(),
          input.actor,
          input.action,
          input.entityType,
          input.entityId,
          input.details,
        ],
      );
    } catch {
      // Never fail primary admin operations if activity logging table hasn't been migrated yet
    }
  },

  async listLocationDemand() {
    const res = await query<{
      city: string;
      benchmarks_count: number;
      avg_comp: number;
      avg_our: number;
    }>(`
      SELECT
        COALESCE(NULLIF(TRIM(city), ''), 'Jaipur') AS city,
        COUNT(*)::int AS benchmarks_count,
        COALESCE(AVG(competitor_price_inr), 0)::float8 AS avg_comp,
        COALESCE(AVG(our_price_inr), 0)::float8 AS avg_our
      FROM market_benchmarks
      GROUP BY 1
      ORDER BY benchmarks_count DESC
    `);

    const enqCountRes = await query<{ cnt: number }>(`SELECT COUNT(*)::int AS cnt FROM enquiries`);
    const totalEnq = enqCountRes.rows[0]?.cnt ?? 0;

    if (res.rows.length === 0) {
      return [
        {
          city: 'Jaipur (HQ)',
          benchmarksCount: 0,
          avgCompetitorPriceInr: 0,
          avgOurPriceInr: 0,
          enquiriesCount: totalEnq,
        },
      ];
    }

    return res.rows.map((r, idx) => ({
      city: r.city,
      benchmarksCount: r.benchmarks_count,
      avgCompetitorPriceInr: Math.round(r.avg_comp),
      avgOurPriceInr: Math.round(r.avg_our),
      enquiriesCount: idx === 0 ? totalEnq : 0,
    }));
  },
};
