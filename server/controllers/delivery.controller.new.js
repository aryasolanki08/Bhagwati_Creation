const { pool } = require('../config/database');
const { createAuditLog } = require('../services/audit.service');

exports.createDelivery = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { 
      companyId, 
      globalSizeId,  // Changed from spoolSizeId
      unitPrice,     // Price can be set at delivery time
      quantity, 
      deliveryDate, 
      isDelivered = false, 
      notes 
    } = req.body;

    if (!companyId || !globalSizeId || !quantity || !deliveryDate || !unitPrice) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    if (quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than 0' });
    }

    await client.query('BEGIN');

    // Get or create company_spool_price entry
    let priceResult = await client.query(
      `SELECT id FROM company_spool_prices 
       WHERE company_id = $1 AND global_spool_size_id = $2`,
      [companyId, globalSizeId]
    );

    let companySpoolPriceId;

    if (priceResult.rows.length === 0) {
      // Create new price entry
      const newPriceResult = await client.query(
        `INSERT INTO company_spool_prices (company_id, global_spool_size_id, unit_price, created_by)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [companyId, globalSizeId, unitPrice, req.user.id]
      );
      companySpoolPriceId = newPriceResult.rows[0].id;
    } else {
      companySpoolPriceId = priceResult.rows[0].id;
      
      // Update price if different
      await client.query(
        `UPDATE company_spool_prices SET unit_price = $1 WHERE id = $2`,
        [unitPrice, companySpoolPriceId]
      );
    }

    const totalAmount = quantity * unitPrice;

    // Generate challan number
    const challanResult = await client.query('SELECT generate_challan_number()');
    const challanNumber = challanResult.rows[0].generate_challan_number;

    const result = await client.query(
      `INSERT INTO deliveries 
       (company_id, company_spool_price_id, challan_number, quantity, unit_price, total_amount, 
        delivery_date, is_delivered, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [companyId, companySpoolPriceId, challanNumber, quantity, unitPrice, totalAmount, 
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
