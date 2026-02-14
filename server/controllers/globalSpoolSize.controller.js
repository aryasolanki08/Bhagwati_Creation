const { pool } = require('../config/database');
const { createAuditLog } = require('../services/audit.service');

// Get all global spool sizes
exports.getAllGlobalSizes = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM global_spool_sizes 
       WHERE is_active = true 
       ORDER BY size_label`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get global sizes error:', error);
    res.status(500).json({ error: 'Failed to fetch global spool sizes' });
  }
};

// Create global spool size
exports.createGlobalSize = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { sizeLabel, description } = req.body;

    if (!sizeLabel) {
      return res.status(400).json({ error: 'Size label is required' });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO global_spool_sizes (size_label, description, created_by)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [sizeLabel, description, req.user.id]
    );

    const size = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'CREATE',
      entityType: 'global_spool_size',
      entityId: size.id,
      newValues: size
    });

    await client.query('COMMIT');

    res.status(201).json(size);
  } catch (error) {
    await client.query('ROLLBACK');
    
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Spool size already exists' });
    }
    
    console.error('Create global size error:', error);
    res.status(500).json({ error: 'Failed to create global spool size' });
  } finally {
    client.release();
  }
};

// Get sizes used by a specific company (with prices)
exports.getCompanySizes = async (req, res) => {
  try {
    const { companyId } = req.params;

    const result = await pool.query(
      `SELECT 
        gs.id as global_size_id,
        gs.size_label,
        gs.description,
        csp.id as company_price_id,
        csp.unit_price,
        csp.is_active,
        COUNT(DISTINCT d.id) as delivery_count,
        SUM(d.quantity) as total_quantity
       FROM global_spool_sizes gs
       LEFT JOIN company_spool_prices csp ON gs.id = csp.global_spool_size_id AND csp.company_id = $1
       LEFT JOIN deliveries d ON d.company_spool_price_id = csp.id
       WHERE csp.id IS NOT NULL
       GROUP BY gs.id, gs.size_label, gs.description, csp.id, csp.unit_price, csp.is_active
       ORDER BY gs.size_label`,
      [companyId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get company sizes error:', error);
    res.status(500).json({ error: 'Failed to fetch company sizes' });
  }
};

// Set price for a company-size combination
exports.setCompanyPrice = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { companyId, globalSizeId, unitPrice } = req.body;

    if (!companyId || !globalSizeId || !unitPrice) {
      return res.status(400).json({ error: 'Company ID, size ID, and unit price are required' });
    }

    if (unitPrice <= 0) {
      return res.status(400).json({ error: 'Unit price must be greater than 0' });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO company_spool_prices (company_id, global_spool_size_id, unit_price, created_by)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (company_id, global_spool_size_id) 
       DO UPDATE SET unit_price = $3, is_active = true
       RETURNING *`,
      [companyId, globalSizeId, unitPrice, req.user.id]
    );

    const price = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'CREATE',
      entityType: 'company_spool_price',
      entityId: price.id,
      newValues: price
    });

    await client.query('COMMIT');

    res.status(201).json(price);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Set company price error:', error);
    res.status(500).json({ error: 'Failed to set company price' });
  } finally {
    client.release();
  }
};

// Get all sizes with prices for delivery creation
exports.getAllSizesWithCompanyPrices = async (req, res) => {
  try {
    const { companyId } = req.query;

    if (!companyId) {
      return res.status(400).json({ error: 'Company ID is required' });
    }

    const result = await pool.query(
      `SELECT 
        gs.id as global_size_id,
        gs.size_label,
        gs.description,
        csp.id as company_price_id,
        csp.unit_price,
        csp.is_active
       FROM global_spool_sizes gs
       LEFT JOIN company_spool_prices csp ON gs.id = csp.global_spool_size_id AND csp.company_id = $1
       WHERE gs.is_active = true
       ORDER BY gs.size_label`,
      [companyId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get sizes with prices error:', error);
    res.status(500).json({ error: 'Failed to fetch sizes' });
  }
};
