CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) >= 7),
  email TEXT NULL,
  service TEXT NOT NULL CHECK (char_length(trim(service)) >= 2),
  quantity INTEGER NULL CHECK (quantity IS NULL OR quantity > 0),
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 5),
  source TEXT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries (status);
CREATE INDEX IF NOT EXISTS idx_enquiries_phone ON enquiries (phone);
