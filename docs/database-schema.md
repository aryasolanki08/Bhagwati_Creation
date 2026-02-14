# Database Schema Documentation

## Overview
This document describes the database schema for the Bhagwati Creation Spool Management System.

## Tables

### users
Stores user account information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique user identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email address |
| password_hash | VARCHAR(255) | NOT NULL | Hashed password |
| full_name | VARCHAR(255) | NOT NULL | User's full name |
| role | VARCHAR(20) | NOT NULL, CHECK | User role (admin/staff) |
| phone | VARCHAR(20) | | Contact phone number |
| is_active | BOOLEAN | DEFAULT true | Account status |
| created_at | TIMESTAMP | DEFAULT NOW() | Account creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |
| last_login | TIMESTAMP | | Last login timestamp |

**Indexes:**
- idx_users_email (email)
- idx_users_role (role)

### companies
Stores client company information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique company identifier |
| name | VARCHAR(255) | NOT NULL | Company name |
| contact_person | VARCHAR(255) | | Primary contact person |
| phone | VARCHAR(20) | | Contact phone |
| email | VARCHAR(255) | | Contact email |
| address | TEXT | | Company address |
| gst_number | VARCHAR(50) | | GST registration number |
| notes | TEXT | | Additional notes |
| is_active | BOOLEAN | DEFAULT true | Company status |
| created_by | INTEGER | FOREIGN KEY | User who created record |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- idx_companies_name (name)
- idx_companies_active (is_active)

### spool_sizes
Stores spool size configurations per company.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique size identifier |
| company_id | INTEGER | FOREIGN KEY, NOT NULL | Associated company |
| size_label | VARCHAR(100) | NOT NULL | Size label (e.g., "29 x 45") |
| unit_price | DECIMAL(10,2) | NOT NULL | Price per spool |
| description | TEXT | | Size description |
| is_active | BOOLEAN | DEFAULT true | Size status |
| created_by | INTEGER | FOREIGN KEY | User who created record |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Constraints:**
- UNIQUE(company_id, size_label)

**Indexes:**
- idx_spool_sizes_company (company_id)
- idx_spool_sizes_active (is_active)

### deliveries
Stores delivery/challan records.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique delivery identifier |
| company_id | INTEGER | FOREIGN KEY, NOT NULL | Associated company |
| spool_size_id | INTEGER | FOREIGN KEY, NOT NULL | Spool size delivered |
| challan_number | VARCHAR(50) | UNIQUE, NOT NULL | Auto-generated challan number |
| quantity | INTEGER | NOT NULL, CHECK > 0 | Number of spools |
| unit_price | DECIMAL(10,2) | NOT NULL | Price per spool at delivery |
| total_amount | DECIMAL(12,2) | NOT NULL | Total delivery value |
| delivery_date | DATE | NOT NULL | Delivery date |
| is_delivered | BOOLEAN | DEFAULT false | Delivery status |
| notes | TEXT | | Additional notes |
| created_by | INTEGER | FOREIGN KEY | User who created record |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- idx_deliveries_company (company_id)
- idx_deliveries_challan (challan_number)
- idx_deliveries_date (delivery_date)
- idx_deliveries_status (is_delivered)

### price_history
Tracks price changes for spool sizes.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique record identifier |
| spool_size_id | INTEGER | FOREIGN KEY, NOT NULL | Associated spool size |
| old_price | DECIMAL(10,2) | NOT NULL | Previous price |
| new_price | DECIMAL(10,2) | NOT NULL | New price |
| changed_by | INTEGER | FOREIGN KEY | User who made change |
| changed_at | TIMESTAMP | DEFAULT NOW() | Change timestamp |

### attachments
Stores file attachments for deliveries.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique attachment identifier |
| delivery_id | INTEGER | FOREIGN KEY, NOT NULL | Associated delivery |
| file_name | VARCHAR(255) | NOT NULL | Original filename |
| file_path | VARCHAR(500) | NOT NULL | Storage path |
| file_type | VARCHAR(50) | | MIME type |
| file_size | INTEGER | | File size in bytes |
| uploaded_by | INTEGER | FOREIGN KEY | User who uploaded |
| uploaded_at | TIMESTAMP | DEFAULT NOW() | Upload timestamp |

### audit_logs
Tracks all system changes for audit purposes.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique log identifier |
| user_id | INTEGER | FOREIGN KEY | User who performed action |
| action | VARCHAR(50) | NOT NULL | Action type (CREATE/UPDATE/DELETE) |
| entity_type | VARCHAR(50) | NOT NULL | Entity affected |
| entity_id | INTEGER | | ID of affected entity |
| old_values | JSONB | | Previous values |
| new_values | JSONB | | New values |
| ip_address | VARCHAR(50) | | User IP address |
| user_agent | TEXT | | User agent string |
| created_at | TIMESTAMP | DEFAULT NOW() | Action timestamp |

**Indexes:**
- idx_audit_logs_user (user_id)
- idx_audit_logs_entity (entity_type, entity_id)
- idx_audit_logs_created (created_at)

## Views

### company_summary
Aggregated company statistics.

### delivery_summary
Enriched delivery information with related data.

## Functions

### generate_challan_number()
Generates sequential challan numbers in format: BC{YEAR}{0001}

### update_updated_at_column()
Trigger function to automatically update updated_at timestamps.

## Relationships

```
users (1) ----< (N) companies
users (1) ----< (N) spool_sizes
users (1) ----< (N) deliveries
users (1) ----< (N) audit_logs

companies (1) ----< (N) spool_sizes
companies (1) ----< (N) deliveries

spool_sizes (1) ----< (N) deliveries
spool_sizes (1) ----< (N) price_history

deliveries (1) ----< (N) attachments
```

## Data Integrity

- Foreign key constraints ensure referential integrity
- Check constraints validate data ranges
- Unique constraints prevent duplicates
- Triggers maintain timestamp consistency
- Cascade deletes configured where appropriate
