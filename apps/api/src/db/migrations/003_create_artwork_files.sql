CREATE TABLE IF NOT EXISTS artwork_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enquiry_id UUID NULL REFERENCES enquiries(id) ON DELETE SET NULL,
  file_key TEXT UNIQUE NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 104857600),
  product_id TEXT NULL,
  spec_summary JSONB NULL,
  status TEXT NOT NULL DEFAULT 'uploaded' CHECK (status IN ('pending', 'uploaded', 'approved', 'needs_fix')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artwork_files_user_id ON artwork_files (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_artwork_files_enquiry_id ON artwork_files (enquiry_id);
