-- Create the companies table
CREATE TABLE IF NOT EXISTS companies (
  id BIGSERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  logo TEXT DEFAULT '',
  images JSONB DEFAULT '[]',
  header_image TEXT DEFAULT '',
  tagline TEXT DEFAULT '',
  description TEXT DEFAULT '',
  detroit_story TEXT DEFAULT '',
  funding TEXT DEFAULT '',
  industry JSONB DEFAULT '[]',
  website TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);
CREATE INDEX IF NOT EXISTS idx_companies_industry ON companies USING GIN(industry);

-- Enable Row Level Security
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
