-- Bhagwati Creation Database Schema
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'staff')),
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Refresh tokens table
CREATE TABLE refresh_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);

-- Password reset tokens table
CREATE TABLE password_reset_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_password_reset_user ON password_reset_tokens(user_id);

-- Companies table
CREATE TABLE companies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  gst_number VARCHAR(50),
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_companies_name ON companies(name);
CREATE INDEX idx_companies_active ON companies(is_active);

-- Spool sizes table
CREATE TABLE spool_sizes (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  size_label VARCHAR(100) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, size_label)
);

CREATE INDEX idx_spool_sizes_company ON spool_sizes(company_id);
CREATE INDEX idx_spool_sizes_active ON spool_sizes(is_active);

-- Price history table
CREATE TABLE price_history (
  id SERIAL PRIMARY KEY,
  spool_size_id INTEGER NOT NULL REFERENCES spool_sizes(id) ON DELETE CASCADE,
  old_price DECIMAL(10, 2) NOT NULL,
  new_price DECIMAL(10, 2) NOT NULL,
  changed_by INTEGER REFERENCES users(id),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_price_history_spool ON price_history(spool_size_id);

-- Deliveries table
CREATE TABLE deliveries (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  spool_size_id INTEGER NOT NULL REFERENCES spool_sizes(id),
  challan_number VARCHAR(50) UNIQUE NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  delivery_date DATE NOT NULL,
  is_delivered BOOLEAN DEFAULT false,
  notes TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_deliveries_company ON deliveries(company_id);
CREATE INDEX idx_deliveries_challan ON deliveries(challan_number);
CREATE INDEX idx_deliveries_date ON deliveries(delivery_date);
CREATE INDEX idx_deliveries_status ON deliveries(is_delivered);

-- Attachments table
CREATE TABLE attachments (
  id SERIAL PRIMARY KEY,
  delivery_id INTEGER NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_type VARCHAR(50),
  file_size INTEGER,
  uploaded_by INTEGER REFERENCES users(id),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_attachments_delivery ON attachments(delivery_id);

-- Audit logs table
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id INTEGER,
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_spool_sizes_updated_at BEFORE UPDATE ON spool_sizes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at BEFORE UPDATE ON deliveries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate challan number
CREATE OR REPLACE FUNCTION generate_challan_number()
RETURNS VARCHAR AS $$
DECLARE
  next_number INTEGER;
  challan_num VARCHAR;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(challan_number FROM 9) AS INTEGER)), 0) + 1
  INTO next_number
  FROM deliveries
  WHERE challan_number LIKE 'BC' || TO_CHAR(CURRENT_DATE, 'YYYY') || '%';
  
  challan_num := 'BC' || TO_CHAR(CURRENT_DATE, 'YYYY') || LPAD(next_number::TEXT, 4, '0');
  RETURN challan_num;
END;
$$ LANGUAGE plpgsql;

-- Views for reporting
CREATE VIEW company_summary AS
SELECT 
  c.id,
  c.name,
  c.contact_person,
  c.phone,
  COUNT(DISTINCT ss.id) as total_spool_sizes,
  COUNT(d.id) as total_deliveries,
  SUM(CASE WHEN d.is_delivered THEN d.quantity ELSE 0 END) as delivered_quantity,
  SUM(CASE WHEN NOT d.is_delivered THEN d.quantity ELSE 0 END) as pending_quantity,
  SUM(CASE WHEN d.is_delivered THEN d.total_amount ELSE 0 END) as delivered_amount,
  SUM(CASE WHEN NOT d.is_delivered THEN d.total_amount ELSE 0 END) as pending_amount,
  MAX(d.delivery_date) as last_delivery_date
FROM companies c
LEFT JOIN spool_sizes ss ON c.id = ss.company_id
LEFT JOIN deliveries d ON c.id = d.company_id
WHERE c.is_active = true
GROUP BY c.id, c.name, c.contact_person, c.phone;

CREATE VIEW delivery_summary AS
SELECT 
  d.id,
  d.challan_number,
  d.delivery_date,
  d.quantity,
  d.unit_price,
  d.total_amount,
  d.is_delivered,
  c.name as company_name,
  ss.size_label,
  u.full_name as created_by_name,
  d.created_at
FROM deliveries d
JOIN companies c ON d.company_id = c.id
JOIN spool_sizes ss ON d.spool_size_id = ss.id
LEFT JOIN users u ON d.created_by = u.id;
