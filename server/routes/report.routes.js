const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/company-wise', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        c.id,
        c.name,
        c.contact_person,
        COUNT(d.id) as total_deliveries,
        SUM(d.quantity) as total_quantity,
        SUM(d.total_amount) as total_amount,
        SUM(CASE WHEN d.is_delivered THEN d.total_amount ELSE 0 END) as delivered_amount,
        SUM(CASE WHEN NOT d.is_delivered THEN d.total_amount ELSE 0 END) as pending_amount
      FROM companies c
      LEFT JOIN deliveries d ON c.id = d.company_id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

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

    query += ` GROUP BY c.id, c.name, c.contact_person ORDER BY total_amount DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Company-wise report error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

router.get('/size-wise', async (req, res) => {
  try {
    const { companyId, startDate, endDate } = req.query;

    let query = `
      SELECT 
        ss.size_label,
        c.name as company_name,
        COUNT(d.id) as delivery_count,
        SUM(d.quantity) as total_quantity,
        SUM(d.total_amount) as total_amount
      FROM spool_sizes ss
      JOIN companies c ON ss.company_id = c.id
      LEFT JOIN deliveries d ON ss.id = d.spool_size_id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

    if (companyId) {
      query += ` AND ss.company_id = $${paramCount}`;
      params.push(companyId);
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

    query += ` GROUP BY ss.size_label, c.name ORDER BY total_amount DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Size-wise report error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

module.exports = router;
