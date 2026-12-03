CREATE TABLE IF NOT EXISTS catalog_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  base_cost_inr INTEGER NOT NULL DEFAULT 0 CHECK (base_cost_inr >= 0),
  selling_price_inr INTEGER NOT NULL DEFAULT 0 CHECK (selling_price_inr >= 0),
  moq INTEGER NOT NULL DEFAULT 100 CHECK (moq > 0),
  turnaround_days INTEGER NOT NULL DEFAULT 3 CHECK (turnaround_days > 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS materials_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  unit TEXT NOT NULL DEFAULT 'sheets',
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 100 CHECK (reorder_level >= 0),
  unit_cost_inr INTEGER NOT NULL DEFAULT 0 CHECK (unit_cost_inr >= 0),
  supplier TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS discount_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL CHECK (char_length(trim(code)) >= 2),
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'flat_inr')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  min_order_inr INTEGER NOT NULL DEFAULT 0 CHECK (min_order_inr >= 0),
  max_uses INTEGER NULL CHECK (max_uses IS NULL OR max_uses > 0),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NULL,
  details TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_created_at ON admin_activity_logs (created_at DESC);
