CREATE TABLE IF NOT EXISTS market_benchmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competitor_name TEXT NOT NULL CHECK (char_length(trim(competitor_name)) >= 2),
  service_category TEXT NOT NULL CHECK (char_length(trim(service_category)) >= 2),
  city TEXT NOT NULL DEFAULT 'Jaipur',
  competitor_price_inr INTEGER NOT NULL CHECK (competitor_price_inr >= 0),
  our_price_inr INTEGER NOT NULL CHECK (our_price_inr >= 0),
  moq INTEGER NULL CHECK (moq IS NULL OR moq > 0),
  turnaround_days INTEGER NULL CHECK (turnaround_days IS NULL OR turnaround_days > 0),
  quality_tier TEXT NOT NULL DEFAULT 'standard' CHECK (quality_tier IN ('economy', 'standard', 'premium')),
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_market_benchmarks_service ON market_benchmarks (service_category, created_at DESC);

CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  channel TEXT NOT NULL CHECK (char_length(trim(channel)) >= 2),
  spend_inr INTEGER NOT NULL DEFAULT 0 CHECK (spend_inr >= 0),
  leads_count INTEGER NOT NULL DEFAULT 0 CHECK (leads_count >= 0),
  conversions_count INTEGER NOT NULL DEFAULT 0 CHECK (conversions_count >= 0),
  revenue_inr INTEGER NOT NULL DEFAULT 0 CHECK (revenue_inr >= 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
  start_date DATE NULL,
  end_date DATE NULL,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_marketing_campaigns_status ON marketing_campaigns (status, created_at DESC);
