-- Migration: Make Spool Sizes Global
-- This allows spool sizes to be shared across all companies

-- Create global_spool_sizes table
CREATE TABLE IF NOT EXISTS global_spool_sizes (
  id SERIAL PRIMARY KEY,
  size_label VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create company_spool_prices table (links companies to sizes with prices)
CREATE TABLE IF NOT EXISTS company_spool_prices (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  global_spool_size_id INTEGER NOT NULL REFERENCES global_spool_sizes(id) ON DELETE CASCADE,
  unit_price DECIMAL(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, global_spool_size_id)
);

CREATE INDEX idx_company_spool_prices_company ON company_spool_prices(company_id);
CREATE INDEX idx_company_spool_prices_size ON company_spool_prices(global_spool_size_id);

-- Migrate existing data from spool_sizes to global_spool_sizes
INSERT INTO global_spool_sizes (size_label, description, is_active, created_by, created_at)
SELECT DISTINCT ON (size_label) size_label, description, is_active, created_by, created_at
FROM spool_sizes
ON CONFLICT (size_label) DO NOTHING;

-- Migrate company-specific prices
INSERT INTO company_spool_prices (company_id, global_spool_size_id, unit_price, is_active, created_by, created_at)
SELECT 
  ss.company_id,
  gs.id,
  ss.unit_price,
  ss.is_active,
  ss.created_by,
  ss.created_at
FROM spool_sizes ss
JOIN global_spool_sizes gs ON ss.size_label = gs.size_label
ON CONFLICT (company_id, global_spool_size_id) DO NOTHING;

-- Add new column to deliveries for company_spool_price_id
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS company_spool_price_id INTEGER REFERENCES company_spool_prices(id);

-- Migrate delivery references
UPDATE deliveries d
SET company_spool_price_id = csp.id
FROM company_spool_prices csp
WHERE d.company_id = csp.company_id 
  AND d.spool_size_id IN (
    SELECT ss.id 
    FROM spool_sizes ss 
    JOIN global_spool_sizes gs ON ss.size_label = gs.size_label
    WHERE gs.id = csp.global_spool_size_id
  )
  AND d.company_spool_price_id IS NULL;

-- Trigger for updated_at
CREATE TRIGGER update_global_spool_sizes_updated_at BEFORE UPDATE ON global_spool_sizes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_spool_prices_updated_at BEFORE UPDATE ON company_spool_prices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
