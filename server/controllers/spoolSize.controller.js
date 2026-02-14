const { pool } = require('../config/database');
const { createAuditLog } = require('../services/audit.service');

exports.getSpoolSizesByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { isActive } = req.query;

    let query = `
      SELECT ss.*, 
        COUNT(d.id) as delivery_count,
        SUM(d.quantity) as total_quantity
      FROM spool_sizes ss
      LEFT JOIN deliveries d ON ss.id = d.spool_size_id
      WHERE ss.company_id = $1
    `;
    
    const params = [companyId];

    if (isActive !== undefined) {
      query += ` AND ss.is_active = $2`;
      params.push(isActive === 'true');
    }

    query += ` GROUP BY ss.id ORDER BY ss.size_label`;

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Get spool sizes error:', error);
    res.status(500).json({ error: 'Failed to fetch spool sizes' });
  }
};

exports.createSpoolSize = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { companyId, sizeLabel, unitPrice, description } = req.body;

    if (!companyId || !sizeLabel || !unitPrice) {
      return res.status(400).json({ error: 'Company ID, size label, and unit price are required' });
    }

    if (unitPrice <= 0) {
      return res.status(400).json({ error: 'Unit price must be greater than 0' });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO spool_sizes (company_id, size_label, unit_price, description, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [companyId, sizeLabel, unitPrice, description, req.user.id]
    );

    const spoolSize = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'CREATE',
      entityType: 'spool_size',
      entityId: spoolSize.id,
      newValues: spoolSize
    });

    await client.query('COMMIT');

    res.status(201).json(spoolSize);
  } catch (error) {
    await client.query('ROLLBACK');
    
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Spool size already exists for this company' });
    }
    
    console.error('Create spool size error:', error);
    res.status(500).json({ error: 'Failed to create spool size' });
  } finally {
    client.release();
  }
};

exports.updateSpoolSize = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const { sizeLabel, unitPrice, description, isActive } = req.body;

    await client.query('BEGIN');

    // Get old values
    const oldResult = await client.query('SELECT * FROM spool_sizes WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return res.status(404).json({ error: 'Spool size not found' });
    }

    const oldSpoolSize = oldResult.rows[0];

    // If price changed, record in price history
    if (unitPrice && unitPrice !== oldSpoolSize.unit_price) {
      await client.query(
        `INSERT INTO price_history (spool_size_id, old_price, new_price, changed_by)
         VALUES ($1, $2, $3, $4)`,
        [id, oldSpoolSize.unit_price, unitPrice, req.user.id]
      );
    }

    const result = await client.query(
      `UPDATE spool_sizes 
       SET size_label = COALESCE($1, size_label),
           unit_price = COALESCE($2, unit_price),
           description = COALESCE($3, description),
           is_active = COALESCE($4, is_active)
       WHERE id = $5
       RETURNING *`,
      [sizeLabel, unitPrice, description, isActive, id]
    );

    const spoolSize = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'UPDATE',
      entityType: 'spool_size',
      entityId: spoolSize.id,
      oldValues: oldSpoolSize,
      newValues: spoolSize
    });

    await client.query('COMMIT');

    res.json(spoolSize);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update spool size error:', error);
    res.status(500).json({ error: 'Failed to update spool size' });
  } finally {
    client.release();
  }
};

exports.deleteSpoolSize = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    const spoolResult = await client.query('SELECT * FROM spool_sizes WHERE id = $1', [id]);
    if (spoolResult.rows.length === 0) {
      return res.status(404).json({ error: 'Spool size not found' });
    }

    // Check if spool size has deliveries
    const deliveryCheck = await client.query(
      'SELECT COUNT(*) FROM deliveries WHERE spool_size_id = $1',
      [id]
    );

    if (parseInt(deliveryCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete spool size with existing deliveries. Consider deactivating instead.' 
      });
    }

    await client.query('DELETE FROM spool_sizes WHERE id = $1', [id]);

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'DELETE',
      entityType: 'spool_size',
      entityId: id,
      oldValues: spoolResult.rows[0]
    });

    await client.query('COMMIT');

    res.json({ message: 'Spool size deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Delete spool size error:', error);
    res.status(500).json({ error: 'Failed to delete spool size' });
  } finally {
    client.release();
  }
};

exports.getPriceHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT ph.*, u.full_name as changed_by_name
       FROM price_history ph
       LEFT JOIN users u ON ph.changed_by = u.id
       WHERE ph.spool_size_id = $1
       ORDER BY ph.changed_at DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get price history error:', error);
    res.status(500).json({ error: 'Failed to fetch price history' });
  }
};
