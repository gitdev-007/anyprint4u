ALTER TABLE artwork_files
  ADD COLUMN IF NOT EXISTS review_note TEXT NULL;

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID NULL REFERENCES users(id) ON DELETE SET NULL,
  enquiry_id UUID UNIQUE NULL REFERENCES enquiries(id) ON DELETE SET NULL,
  artwork_file_id UUID NULL REFERENCES artwork_files(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  quantity INTEGER NULL CHECK (quantity IS NULL OR quantity > 0),
  quote_amount_inr INTEGER NULL CHECK (quote_amount_inr IS NULL OR quote_amount_inr >= 0),
  gst_amount_inr INTEGER NULL CHECK (gst_amount_inr IS NULL OR gst_amount_inr >= 0),
  turnaround_days INTEGER NULL CHECK (turnaround_days IS NULL OR turnaround_days > 0),
  admin_notes TEXT NULL,
  tracking_code TEXT NULL,
  status TEXT NOT NULL DEFAULT 'quoted' CHECK (
    status IN (
      'quoted',
      'confirmed',
      'paid',
      'in_production',
      'ready_for_dispatch',
      'dispatched',
      'cancelled'
    )
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status, created_at DESC);
