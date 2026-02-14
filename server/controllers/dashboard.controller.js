const { pool } = require('../config/database');

exports.getMainDashboard = async (req, res) => {
  try {
    // Total companies
    const companiesResult = await pool.query(
      'SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE is_active = true) as active FROM companies'
    );

    // Total deliveries
    const deliveriesResult = await pool.query(
      `SELECT 
        COUNT(*) as total,
        SUM(quantity) as total_spools,
        SUM(total_amount) as total_revenue,
        COUNT(*) FILTER (WHERE is_delivered = true) as delivered_count,
        COUNT(*) FILTER (WHERE is_delivered = false) as pending_count,
        SUM(total_amount) FILTER (WHERE is_delivered = true) as delivered_revenue,
        SUM(total_amount) FILTER (WHERE is_delivered = false) as pending_revenue
       FROM deliveries`
    );

    // Today's deliveries
    const todayResult = await pool.query(
      `SELECT COUNT(*) as count, SUM(total_amount) as amount
       FROM deliveries
       WHERE delivery_date = CURRENT_DATE`
    );

    // Monthly revenue (last 6 months)
    const monthlyResult = await pool.query(
      `SELECT 
        TO_CHAR(delivery_date, 'Mon YYYY') as month,
        SUM(total_amount) as revenue,
        COUNT(*) as delivery_count
       FROM deliveries
       WHERE delivery_date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY TO_CHAR(delivery_date, 'Mon YYYY'), DATE_TRUNC('month', delivery_date)
       ORDER BY DATE_TRUNC('month', delivery_date)`
    );

    // Recent deliveries
    const recentResult = await pool.query(
      `SELECT d.*, c.name as company_name, ss.size_label
       FROM deliveries d
       JOIN companies c ON d.company_id = c.id
       JOIN spool_sizes ss ON d.spool_size_id = ss.id
       ORDER BY d.created_at DESC
       LIMIT 10`
    );

    // Top companies by revenue
    const topCompaniesResult = await pool.query(
      `SELECT c.name, SUM(d.total_amount) as total_revenue, COUNT(d.id) as delivery_count
       FROM companies c
       JOIN deliveries d ON c.id = d.company_id
       GROUP BY c.id, c.name
       ORDER BY total_revenue DESC
       LIMIT 5`
    );

    res.json({
      companies: companiesResult.rows[0],
      deliveries: deliveriesResult.rows[0],
      today: todayResult.rows[0],
      monthlyRevenue: monthlyResult.rows,
      recentDeliveries: recentResult.rows,
      topCompanies: topCompaniesResult.rows
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

exports.getCompanyDashboard = async (req, res) => {
  try {
    const { companyId } = req.params;

    // Company stats
    const statsResult = await pool.query(
      `SELECT 
        COUNT(DISTINCT ss.id) as total_spool_sizes,
        COUNT(d.id) as total_deliveries,
        SUM(d.quantity) as total_spools,
        SUM(d.total_amount) as total_value,
        SUM(CASE WHEN d.is_delivered THEN d.quantity ELSE 0 END) as delivered_spools,
        SUM(CASE WHEN NOT d.is_delivered THEN d.quantity ELSE 0 END) as pending_spools,
        SUM(CASE WHEN d.is_delivered THEN d.total_amount ELSE 0 END) as delivered_value,
        SUM(CASE WHEN NOT d.is_delivered THEN d.total_amount ELSE 0 END) as pending_value
       FROM companies c
       LEFT JOIN spool_sizes ss ON c.id = ss.company_id
       LEFT JOIN deliveries d ON c.id = d.company_id
       WHERE c.id = $1`,
      [companyId]
    );

    // Size-wise breakdown
    const sizeBreakdownResult = await pool.query(
      `SELECT 
        ss.size_label,
        COUNT(d.id) as delivery_count,
        SUM(d.quantity) as total_quantity,
        SUM(d.total_amount) as total_amount
       FROM spool_sizes ss
       LEFT JOIN deliveries d ON ss.id = d.spool_size_id
       WHERE ss.company_id = $1
       GROUP BY ss.id, ss.size_label
       ORDER BY total_amount DESC`,
      [companyId]
    );

    // Monthly trend
    const monthlyTrendResult = await pool.query(
      `SELECT 
        TO_CHAR(delivery_date, 'Mon YYYY') as month,
        SUM(total_amount) as revenue,
        SUM(quantity) as quantity
       FROM deliveries
       WHERE company_id = $1 AND delivery_date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY TO_CHAR(delivery_date, 'Mon YYYY'), DATE_TRUNC('month', delivery_date)
       ORDER BY DATE_TRUNC('month', delivery_date)`,
      [companyId]
    );

    res.json({
      stats: statsResult.rows[0],
      sizeBreakdown: sizeBreakdownResult.rows,
      monthlyTrend: monthlyTrendResult.rows
    });
  } catch (error) {
    console.error('Get company dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch company dashboard data' });
  }
};
