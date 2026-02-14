const { pool } = require('../config/database');
const { createAuditLog } = require('../services/audit.service');

exports.getAllDeliveries = async (req, res) => {
  try {
    const { 
      companyId, 
      spoolSizeId, 
      isDelivered, 
      startDate, 
      endDate, 
      search,
      page = 1, 
      limit = 20 
    } = req.query;
    
    const offset = (page - 1) * limit;

    let query = `
      SELECT d.*, 
        c.name as company_name,
        ss.size_label,
        u.full_name as created_by_name,
        (SELECT COUNT(*) FROM attachments WHERE delivery_id = d.id) as attachment_count
      FROM deliveries d
      JOIN companies c ON d.company_id = c.id
      JOIN spool_sizes ss ON d.spool_size_id = ss.id
      LEFT JOIN users u ON d.created_by = u.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    if (companyId) {
      query += ` AND d.company_id = $${paramCount}`;
      params.push(companyId);
      paramCount++;
    }

    if (spoolSizeId) {
      query += ` AND d.spool_size_id = $${paramCount}`;
      params.push(spoolSizeId);
      paramCount++;
    }

    if (isDelivered !== undefined && isDelivered !== '') {
      query += ` AND d.is_delivered = $${paramCount}`;
      params.push(isDelivered === 'true');
      paramCount++;
    }

    if (startDate) {
      query += ` AND d.delivery_date >= $${paramCount}`;
      params.push(startDate);
      paramCount++;
    }

    if (endDate) {
      query += ` AND d.delivery_date <= $${paramCount}`;
      params.push(endDate);
      paramCount++;
    }

    if (search) {
      query += ` AND (d.challan_number ILIKE $${paramCount} OR c.name ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` ORDER BY d.delivery_date DESC, d.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) FROM deliveries d
      JOIN companies c ON d.company_id = c.id
      WHERE 1=1
    `;
    const countParams = [];
    let countParamCount = 1;

    if (companyId) {
      countQuery += ` AND d.company_id = $${countParamCount}`;
      countParams.push(companyId);
      countParamCount++;
    }

    if (spoolSizeId) {
      countQuery += ` AND d.spool_size_id = $${countParamCount}`;
      countParams.push(spoolSizeId);
      countParamCount++;
    }

    if (isDelivered !== undefined && isDelivered !== '') {
      countQuery += ` AND d.is_delivered = $${countParamCount}`;
      countParams.push(isDelivered === 'true');
      countParamCount++;
    }

    if (startDate) {
      countQuery += ` AND d.delivery_date >= $${countParamCount}`;
      countParams.push(startDate);
      countParamCount++;
    }

    if (endDate) {
      countQuery += ` AND d.delivery_date <= $${countParamCount}`;
      countParams.push(endDate);
      countParamCount++;
    }

    if (search) {
      countQuery += ` AND (d.challan_number ILIKE $${countParamCount} OR c.name ILIKE $${countParamCount})`;
      countParams.push(`%${search}%`);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      deliveries: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get deliveries error:', error);
    res.status(500).json({ error: 'Failed to fetch deliveries' });
  }
};

exports.getDeliveryById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT d.*, 
        c.name as company_name,
        ss.size_label,
        u.full_name as created_by_name,
        json_agg(
          json_build_object(
            'id', a.id,
            'fileName', a.file_name,
            'filePath', a.file_path,
            'fileType', a.file_type,
            'fileSize', a.file_size,
            'uploadedAt', a.uploaded_at
          )
        ) FILTER (WHERE a.id IS NOT NULL) as attachments
       FROM deliveries d
       JOIN companies c ON d.company_id = c.id
       JOIN spool_sizes ss ON d.spool_size_id = ss.id
       LEFT JOIN users u ON d.created_by = u.id
       LEFT JOIN attachments a ON d.id = a.delivery_id
       WHERE d.id = $1
       GROUP BY d.id, c.name, ss.size_label, u.full_name`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get delivery error:', error);
    res.status(500).json({ error: 'Failed to fetch delivery' });
  }
};

exports.createDelivery = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { 
      companyId, 
      spoolSizeId, 
      quantity, 
      deliveryDate, 
      isDelivered = false, 
      notes 
    } = req.body;

    if (!companyId || !spoolSizeId || !quantity || !deliveryDate) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    if (quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than 0' });
    }

    await client.query('BEGIN');

    // Get spool size price
    const spoolResult = await client.query(
      'SELECT unit_price FROM spool_sizes WHERE id = $1 AND company_id = $2 AND is_active = true',
      [spoolSizeId, companyId]
    );

    if (spoolResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid spool size for this company' });
    }

    const unitPrice = spoolResult.rows[0].unit_price;
    const totalAmount = quantity * unitPrice;

    // Generate challan number
    const challanResult = await client.query('SELECT generate_challan_number()');
    const challanNumber = challanResult.rows[0].generate_challan_number;

    const result = await client.query(
      `INSERT INTO deliveries 
       (company_id, spool_size_id, challan_number, quantity, unit_price, total_amount, 
        delivery_date, is_delivered, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [companyId, spoolSizeId, challanNumber, quantity, unitPrice, totalAmount, 
       deliveryDate, isDelivered, notes, req.user.id]
    );

    const delivery = result.rows[0];

    // Handle file upload if present
    if (req.file) {
      await client.query(
        `INSERT INTO attachments (delivery_id, file_name, file_path, file_type, file_size, uploaded_by)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [delivery.id, req.file.originalname, req.file.path, req.file.mimetype, req.file.size, req.user.id]
      );
    }

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'CREATE',
      entityType: 'delivery',
      entityId: delivery.id,
      newValues: delivery
    });

    await client.query('COMMIT');

    res.status(201).json(delivery);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create delivery error:', error);
    res.status(500).json({ error: 'Failed to create delivery' });
  } finally {
    client.release();
  }
};

exports.updateDelivery = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const { quantity, deliveryDate, isDelivered, notes } = req.body;

    await client.query('BEGIN');

    // Get old values
    const oldResult = await client.query('SELECT * FROM deliveries WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    const oldDelivery = oldResult.rows[0];
    let totalAmount = oldDelivery.total_amount;

    // Recalculate if quantity changed
    if (quantity && quantity !== oldDelivery.quantity) {
      totalAmount = quantity * oldDelivery.unit_price;
    }

    const result = await client.query(
      `UPDATE deliveries 
       SET quantity = COALESCE($1, quantity),
           total_amount = $2,
           delivery_date = COALESCE($3, delivery_date),
           is_delivered = COALESCE($4, is_delivered),
           notes = COALESCE($5, notes)
       WHERE id = $6
       RETURNING *`,
      [quantity, totalAmount, deliveryDate, isDelivered, notes, id]
    );

    const delivery = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'UPDATE',
      entityType: 'delivery',
      entityId: delivery.id,
      oldValues: oldDelivery,
      newValues: delivery
    });

    await client.query('COMMIT');

    res.json(delivery);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update delivery error:', error);
    res.status(500).json({ error: 'Failed to update delivery' });
  } finally {
    client.release();
  }
};

exports.deleteDelivery = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    const deliveryResult = await client.query('SELECT * FROM deliveries WHERE id = $1', [id]);
    if (deliveryResult.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    await client.query('DELETE FROM deliveries WHERE id = $1', [id]);

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'DELETE',
      entityType: 'delivery',
      entityId: id,
      oldValues: deliveryResult.rows[0]
    });

    await client.query('COMMIT');

    res.json({ message: 'Delivery deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Delete delivery error:', error);
    res.status(500).json({ error: 'Failed to delete delivery' });
  } finally {
    client.release();
  }
};

exports.toggleDeliveryStatus = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE deliveries 
       SET is_delivered = NOT is_delivered
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    const delivery = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: 'UPDATE',
      entityType: 'delivery',
      entityId: delivery.id,
      newValues: { is_delivered: delivery.is_delivered }
    });

    await client.query('COMMIT');

    res.json(delivery);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Toggle delivery status error:', error);
    res.status(500).json({ error: 'Failed to toggle delivery status' });
  } finally {
    client.release();
  }
};
