const { pool } = require('../config/database');
const LLMProvider = require('./llmProvider');
const { promptTemplates } = require('./promptTemplates');

/**
 * AI Insight Generator
 * Generates business insights from database data
 */

class InsightGenerator {
  constructor() {
    this.llm = new LLMProvider();
  }

  /**
   * Generate monthly insights
   */
  async generateMonthlyInsights(month, year) {
    try {
      // Fetch current month data
      const currentData = await this.getMonthlyData(month, year);
      
      // Fetch previous month data for comparison
      const prevMonth = month === 1 ? 12 : month - 1;
      const prevYear = month === 1 ? year - 1 : year;
      const previousData = await this.getMonthlyData(prevMonth, prevYear);

      const data = {
        totalDeliveries: currentData.totalDeliveries,
        totalRevenue: currentData.totalRevenue,
        completedDeliveries: currentData.completedDeliveries,
        pendingDeliveries: currentData.pendingDeliveries,
        topCompany: currentData.topCompany,
        topCompanyRevenue: currentData.topCompanyRevenue,
        topSize: currentData.topSize,
        topSizeQuantity: currentData.topSizeQuantity,
        previousMonthRevenue: previousData.totalRevenue
      };

      const prompt = promptTemplates.monthlyInsights(data);
      const result = await this.llm.generateCompletion(prompt, { maxTokens: 200 });

      return {
        success: true,
        insights: result.text,
        data: data
      };
    } catch (error) {
      console.error('Monthly insights error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Detect anomalies
   */
  async detectAnomalies(period = 'month') {
    try {
      const currentData = await this.getCurrentPeriodData(period);
      const previousData = await this.getPreviousPeriodData(period);

      const data = {
        currentDeliveries: currentData.deliveries,
        currentRevenue: currentData.revenue,
        pendingRate: currentData.pendingRate,
        previousDeliveries: previousData.deliveries,
        previousRevenue: previousData.revenue,
        previousPendingRate: previousData.pendingRate
      };

      // Calculate changes
      const deliveryChange = ((data.currentDeliveries - data.previousDeliveries) / data.previousDeliveries * 100).toFixed(1);
      const revenueChange = ((data.currentRevenue - data.previousRevenue) / data.previousRevenue * 100).toFixed(1);

      const anomalies = [];

      if (Math.abs(deliveryChange) > 20) {
        anomalies.push({
          type: 'delivery_change',
          severity: Math.abs(deliveryChange) > 50 ? 'high' : 'medium',
          message: `Deliveries ${deliveryChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(deliveryChange)}%`,
          value: deliveryChange
        });
      }

      if (Math.abs(revenueChange) > 20) {
        anomalies.push({
          type: 'revenue_change',
          severity: Math.abs(revenueChange) > 50 ? 'high' : 'medium',
          message: `Revenue ${revenueChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(revenueChange)}%`,
          value: revenueChange
        });
      }

      if (data.pendingRate > 40) {
        anomalies.push({
          type: 'high_pending',
          severity: data.pendingRate > 60 ? 'high' : 'medium',
          message: `High pending delivery rate: ${data.pendingRate}%`,
          value: data.pendingRate
        });
      }

      // Get AI analysis
      const prompt = promptTemplates.anomalyDetection(data);
      const result = await this.llm.generateCompletion(prompt, { maxTokens: 150 });

      return {
        success: true,
        anomalies: anomalies,
        aiAnalysis: result.text,
        data: data
      };
    } catch (error) {
      console.error('Anomaly detection error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate business suggestions
   */
  async generateSuggestions() {
    try {
      const trends = await this.analyzeTrends();
      const metrics = await this.getKeyMetrics();

      const data = {
        trends: trends,
        growthRate: metrics.growthRate,
        pendingCount: metrics.pendingCount,
        topSize: metrics.topSize,
        lowPerforming: metrics.lowPerforming
      };

      const prompt = promptTemplates.businessSuggestions(data);
      const result = await this.llm.generateCompletion(prompt, { maxTokens: 250 });

      return {
        success: true,
        suggestions: result.text,
        basedOn: data
      };
    } catch (error) {
      console.error('Suggestions generation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Helper methods for data fetching

  async getMonthlyData(month, year) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

    const deliveryStats = await pool.query(`
      SELECT 
        COUNT(*) as total_deliveries,
        SUM(total_amount) as total_revenue,
        SUM(CASE WHEN is_delivered THEN 1 ELSE 0 END) as completed_deliveries,
        SUM(CASE WHEN NOT is_delivered THEN 1 ELSE 0 END) as pending_deliveries
      FROM deliveries
      WHERE delivery_date BETWEEN $1 AND $2
    `, [startDate, endDate]);

    const topCompany = await pool.query(`
      SELECT c.name, SUM(d.total_amount) as revenue
      FROM deliveries d
      JOIN companies c ON d.company_id = c.id
      WHERE d.delivery_date BETWEEN $1 AND $2
      GROUP BY c.name
      ORDER BY revenue DESC
      LIMIT 1
    `, [startDate, endDate]);

    const topSize = await pool.query(`
      SELECT ss.size_label, SUM(d.quantity) as quantity
      FROM deliveries d
      JOIN spool_sizes ss ON d.spool_size_id = ss.id
      WHERE d.delivery_date BETWEEN $1 AND $2
      GROUP BY ss.size_label
      ORDER BY quantity DESC
      LIMIT 1
    `, [startDate, endDate]);

    return {
      totalDeliveries: parseInt(deliveryStats.rows[0].total_deliveries) || 0,
      totalRevenue: parseFloat(deliveryStats.rows[0].total_revenue) || 0,
      completedDeliveries: parseInt(deliveryStats.rows[0].completed_deliveries) || 0,
      pendingDeliveries: parseInt(deliveryStats.rows[0].pending_deliveries) || 0,
      topCompany: topCompany.rows[0]?.name || 'N/A',
      topCompanyRevenue: parseFloat(topCompany.rows[0]?.revenue) || 0,
      topSize: topSize.rows[0]?.size_label || 'N/A',
      topSizeQuantity: parseInt(topSize.rows[0]?.quantity) || 0
    };
  }

  async getCurrentPeriodData(period) {
    const now = new Date();
    let startDate, endDate;

    if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      startDate = weekAgo.toISOString().split('T')[0];
      endDate = now.toISOString().split('T')[0];
    } else {
      startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      endDate = now.toISOString().split('T')[0];
    }

    const result = await pool.query(`
      SELECT 
        COUNT(*) as deliveries,
        SUM(total_amount) as revenue,
        ROUND(SUM(CASE WHEN NOT is_delivered THEN 1 ELSE 0 END)::numeric / COUNT(*)::numeric * 100, 1) as pending_rate
      FROM deliveries
      WHERE delivery_date BETWEEN $1 AND $2
    `, [startDate, endDate]);

    return {
      deliveries: parseInt(result.rows[0].deliveries) || 0,
      revenue: parseFloat(result.rows[0].revenue) || 0,
      pendingRate: parseFloat(result.rows[0].pending_rate) || 0
    };
  }

  async getPreviousPeriodData(period) {
    const now = new Date();
    let startDate, endDate;

    if (period === 'week') {
      const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      startDate = twoWeeksAgo.toISOString().split('T')[0];
      endDate = weekAgo.toISOString().split('T')[0];
    } else {
      const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth();
      const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      const lastDay = new Date(prevYear, prevMonth, 0).getDate();
      startDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-01`;
      endDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-${lastDay}`;
    }

    const result = await pool.query(`
      SELECT 
        COUNT(*) as deliveries,
        SUM(total_amount) as revenue,
        ROUND(SUM(CASE WHEN NOT is_delivered THEN 1 ELSE 0 END)::numeric / COUNT(*)::numeric * 100, 1) as pending_rate
      FROM deliveries
      WHERE delivery_date BETWEEN $1 AND $2
    `, [startDate, endDate]);

    return {
      deliveries: parseInt(result.rows[0].deliveries) || 0,
      revenue: parseFloat(result.rows[0].revenue) || 0,
      pendingRate: parseFloat(result.rows[0].pending_rate) || 0
    };
  }

  async analyzeTrends() {
    const trends = [];
    
    // Get last 3 months data
    const now = new Date();
    const months = [];
    
    for (let i = 2; i >= 0; i--) {
      const month = now.getMonth() - i;
      const year = now.getFullYear();
      const adjustedMonth = month <= 0 ? 12 + month : month;
      const adjustedYear = month <= 0 ? year - 1 : year;
      
      const data = await this.getMonthlyData(adjustedMonth, adjustedYear);
      months.push(data);
    }

    // Analyze trends
    if (months[2].totalRevenue > months[1].totalRevenue * 1.1) {
      trends.push('Revenue growing steadily');
    } else if (months[2].totalRevenue < months[1].totalRevenue * 0.9) {
      trends.push('Revenue declining');
    }

    if (months[2].pendingDeliveries > months[2].totalDeliveries * 0.3) {
      trends.push('High pending delivery rate');
    }

    return trends.length > 0 ? trends : ['Stable operations'];
  }

  async getKeyMetrics() {
    const now = new Date();
    const currentMonth = await this.getMonthlyData(now.getMonth() + 1, now.getFullYear());
    const prevMonth = await this.getMonthlyData(now.getMonth(), now.getFullYear());

    const growthRate = prevMonth.totalRevenue > 0 
      ? ((currentMonth.totalRevenue - prevMonth.totalRevenue) / prevMonth.totalRevenue * 100).toFixed(1)
      : 0;

    const topSize = await pool.query(`
      SELECT ss.size_label
      FROM deliveries d
      JOIN spool_sizes ss ON d.spool_size_id = ss.id
      WHERE d.delivery_date >= DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY ss.size_label
      ORDER BY SUM(d.quantity) DESC
      LIMIT 1
    `);

    return {
      growthRate: parseFloat(growthRate),
      pendingCount: currentMonth.pendingDeliveries,
      topSize: topSize.rows[0]?.size_label || 'N/A',
      lowPerforming: 'None identified'
    };
  }
}

module.exports = InsightGenerator;
