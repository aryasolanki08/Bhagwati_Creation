-- Update schema to make spool sizes global
-- This allows one spool size to be used across multiple companies

-- Step 1: Create new global spool_sizes table
CREATE TABLE IF NOT EXISTS global_spool_sizes (
  id SERIAL PRIMARY KEY,
  size_label VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Create company_spool_prices table (links companies to sizes with their prices)
CREATE TABLE IF NOT EXISTS company_spool_prices (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  spool_size_id INTEGER NOT NULL REFERENCES global_spool_sizes(id) ON DELETE CASCADE,
  unit_price DECIMAL(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, spool_size_id)
);

CREATE INDEX idx_company_spool_prices_company ON company_spool_prices(company_id);
CREATE INDEX idx_company_spool_prices_size ON company_spool_prices(spool_size_id);

-- Step 3: Migrate existing data
INSERT INTO global_spool_sizes (size_label, description, is_active, created_by, created_at)
SELECT DISTINCT size_label, description, is_active, created_by, created_at
FROM spool_sizes
ON CONFLICT (size_label) DO NOTHING;

INSERT INTO company_spool_prices (company_id, spool_size_id, unit_price, is_active, created_by, created_at)
SELECT 
  ss.company_id,
  gs.id,
  ss.unit_price,
  ss.is_active,
  ss.created_by,
  ss.created_at
FROM spool_sizes ss
JOIN global_spool_sizes gs ON ss.size_label = gs.size_label;

-- Step 4: Update deliveries to reference company_spool_prices
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS company_spool_price_id INTEGER REFERENCES company_spool_prices(id);

UPDATE deliveries d
SET company_spool_price_id = csp.id
FROM company_spool_prices csp
JOIN spool_sizes ss ON ss.company_id = csp.company_id AND ss.id = d.spool_size_id
JOIN global_spool_sizes gs ON gs.id = csp.spool_size_id AND gs.size_label = ss.size_label
WHERE d.company_spool_price_id IS NULL;

-- Note: Keep old spool_sizes table for now for backward compatibility
-- In production, you would drop it after verifying everything works
