const { pool } = require('../config/database');
const { createAuditLog } = require('../services/audit.service');

exports.getAllCompanies = async (req, res) => {
  try {
    const { search, isActive, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT c.*, 
        COUNT(DISTINCT ss.id) as spool_size_count,
        COUNT(DISTINCT d.id) as delivery_count,
        SUM(CASE WHEN d.is_delivered THEN d.total_amount ELSE 0 END) as total_delivered_amount,
        SUM(CASE WHEN NOT d.is_delivered THEN d.total_amount ELSE 0 END) as total_pending_amount
      FROM companies c
      LEFT JOIN spool_sizes ss ON c.id = ss.company_id
      LEFT JOIN deliveries d ON c.id = d.company_id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    if (search) {
      query += ` AND (c.name ILIKE $${paramCount} OR c.contact_person ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    if (isActive !== undefined) {
      query += ` AND c.is_active = $${paramCount}`;
      params.push(isActive === 'true');
      paramCount++;
    }

    query += ` GROUP BY c.id ORDER BY c.name LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM companies WHERE 1=1';
    const countParams = [];
    let countParamCount = 1;

    if (search) {
      countQuery += ` AND (name ILIKE $${countParamCount} OR contact_person ILIKE $${countParamCount})`;
      countParams.push(`%${search}%`);
      countParamCount++;
    }

    if (isActive !== undefined) {
      countQuery += ` AND is_active = $${countParamCount}`;
      countParams.push(isActive === 'true');
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      companies: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT c.*,
        u.full_name as created_by_name,
        COUNT(DISTINCT ss.id) as spool_size_count,
        COUNT(DISTINCT d.id) as delivery_count
       FROM companies c
       LEFT JOIN users u ON c.created_by = u.id
       LEFT JOIN spool_sizes ss ON c.id = ss.company_id
       LEFT JOIN deliveries d ON c.id = d.company_id
       WHERE c.id = $1
       GROUP BY c.id, u.full_name`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
};

exports.createCompany = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { name, contactPerson, phone, email, address, gstNumber, notes } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Company name is required' });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO companies (name, contact_person, phone, email, address, gst_number, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, contactPerson, phone, email, address, gstNumber, notes, req.user.id]
    );

    const company = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'CREATE',
      entityType: 'company',
      entityId: company.id,
      newValues: company
    });

    await client.query('COMMIT');

    res.status(201).json(company);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create company error:', error);
    res.status(500).json({ error: 'Failed to create company' });
  } finally {
    client.release();
  }
};

exports.updateCompany = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const { name, contactPerson, phone, email, address, gstNumber, notes, isActive } = req.body;

    await client.query('BEGIN');

    // Get old values
    const oldResult = await client.query('SELECT * FROM companies WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const result = await client.query(
      `UPDATE companies 
       SET name = COALESCE($1, name),
           contact_person = COALESCE($2, contact_person),
           phone = COALESCE($3, phone),
           email = COALESCE($4, email),
           address = COALESCE($5, address),
           gst_number = COALESCE($6, gst_number),
           notes = COALESCE($7, notes),
           is_active = COALESCE($8, is_active)
       WHERE id = $9
       RETURNING *`,
      [name, contactPerson, phone, email, address, gstNumber, notes, isActive, id]
    );

    const company = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'UPDATE',
      entityType: 'company',
      entityId: company.id,
      oldValues: oldResult.rows[0],
      newValues: company
    });

    await client.query('COMMIT');

    res.json(company);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update company error:', error);
    res.status(500).json({ error: 'Failed to update company' });
  } finally {
    client.release();
  }
};

exports.deleteCompany = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    // Get company before deletion
    const companyResult = await client.query('SELECT * FROM companies WHERE id = $1', [id]);
    if (companyResult.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // Check if company has deliveries
    const deliveryCheck = await client.query(
      'SELECT COUNT(*) FROM deliveries WHERE company_id = $1',
      [id]
    );

    if (parseInt(deliveryCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete company with existing deliveries. Consider deactivating instead.' 
      });
    }

    await client.query('DELETE FROM companies WHERE id = $1', [id]);

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'DELETE',
      entityType: 'company',
      entityId: id,
      oldValues: companyResult.rows[0]
    });

    await client.query('COMMIT');

    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Delete company error:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  } finally {
    client.release();
  }
};

exports.getCompanyStats = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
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
       WHERE c.id = $1`,
      [id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get company stats error:', error);
    res.status(500).json({ error: 'Failed to fetch company stats' });
  }
};
