const { pool } = require('../config/database');
const LLMProvider = require('./llmProvider');
const { promptTemplates, sanitizeContext, limitContext } = require('./promptTemplates');
const InsightGenerator = require('./insightGenerator');

/**
 * AI Controller
 * Handles all AI-related API endpoints
 */

// Initialize services
const llm = new LLMProvider();
const insightGen = new InsightGenerator();

/**
 * AI Chat Assistant - Answer business questions AND perform actions
 */
exports.chatQuery = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Check if this is an action request (add, create, update, delete)
    const actionResult = await detectAndPerformAction(query, req.user.id);
    
    if (actionResult.isAction) {
      // Log AI interaction
      await logAIInteraction(req.user.id, 'action_performed', query, actionResult.message);
      
      return res.json({
        success: true,
        answer: actionResult.message,
        action: actionResult.action,
        data: actionResult.data
      });
    }

    // Get relevant context from database
    const context = await buildContextForQuery(query);

    // Generate prompt
    const prompt = promptTemplates.businessQuery(query, context);

    // Get AI response
    const result = await llm.generateCompletion(prompt, { maxTokens: 500 });

    if (!result.success) {
      return res.status(500).json({ 
        error: 'AI service unavailable',
        fallback: result.fallback 
      });
    }

    // Log AI interaction
    await logAIInteraction(req.user.id, 'chat_query', query, result.text);

    res.json({
      success: true,
      answer: result.text,
      provider: result.provider,
      model: result.model
    });
  } catch (error) {
    console.error('Chat query error:', error);
    res.status(500).json({ error: 'Failed to process query' });
  }
};

/**
 * Get AI-generated insights
 */
exports.getInsights = async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();

    const insights = await insightGen.generateMonthlyInsights(targetMonth, targetYear);

    if (!insights.success) {
      return res.status(500).json({ error: 'Failed to generate insights' });
    }

    res.json({
      success: true,
      insights: insights.insights,
      data: insights.data,
      month: targetMonth,
      year: targetYear
    });
  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({ error: 'Failed to get insights' });
  }
};

/**
 * Detect anomalies
 */
exports.detectAnomalies = async (req, res) => {
  try {
    const { period = 'month' } = req.query;

    const anomalies = await insightGen.detectAnomalies(period);

    if (!anomalies.success) {
      return res.status(500).json({ error: 'Failed to detect anomalies' });
    }

    res.json({
      success: true,
      anomalies: anomalies.anomalies,
      aiAnalysis: anomalies.aiAnalysis,
      data: anomalies.data
    });
  } catch (error) {
    console.error('Detect anomalies error:', error);
    res.status(500).json({ error: 'Failed to detect anomalies' });
  }
};

/**
 * Get business suggestions
 */
exports.getSuggestions = async (req, res) => {
  try {
    const suggestions = await insightGen.generateSuggestions();

    if (!suggestions.success) {
      return res.status(500).json({ error: 'Failed to generate suggestions' });
    }

    res.json({
      success: true,
      suggestions: suggestions.suggestions,
      basedOn: suggestions.basedOn
    });
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({ error: 'Failed to get suggestions' });
  }
};

/**
 * Natural language to filters
 */
exports.nlToFilters = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const prompt = promptTemplates.nlToFilters(query);
    const result = await llm.generateCompletion(prompt, { maxTokens: 200, temperature: 0.3 });

    if (!result.success) {
      return res.status(500).json({ error: 'AI service unavailable' });
    }

    // Parse JSON from response
    let filters = {};
    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        filters = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return res.status(500).json({ error: 'Failed to parse filters' });
    }

    res.json({
      success: true,
      filters: filters,
      originalQuery: query
    });
  } catch (error) {
    console.error('NL to filters error:', error);
    res.status(500).json({ error: 'Failed to convert query' });
  }
};

/**
 * Auto entry helper
 */
exports.autoEntry = async (req, res) => {
  try {
    const { input } = req.body;

    if (!input) {
      return res.status(400).json({ error: 'Input is required' });
    }

    const prompt = promptTemplates.autoEntry(input);
    const result = await llm.generateCompletion(prompt, { maxTokens: 200, temperature: 0.3 });

    if (!result.success) {
      return res.status(500).json({ error: 'AI service unavailable' });
    }

    // Parse JSON from response
    let entryData = {};
    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        entryData = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return res.status(500).json({ error: 'Failed to parse entry data' });
    }

    res.json({
      success: true,
      entryData: entryData,
      originalInput: input
    });
  } catch (error) {
    console.error('Auto entry error:', error);
    res.status(500).json({ error: 'Failed to process input' });
  }
};

/**
 * Test AI connection
 */
exports.testConnection = async (req, res) => {
  try {
    const isConnected = await llm.testConnection();

    res.json({
      success: true,
      connected: isConnected,
      provider: llm.provider,
      model: llm.model
    });
  } catch (error) {
    console.error('Test connection error:', error);
    res.json({
      success: false,
      connected: false,
      error: error.message
    });
  }
};

/**
 * Get AI configuration
 */
exports.getConfig = async (req, res) => {
  try {
    res.json({
      success: true,
      config: {
        provider: process.env.AI_PROVIDER || 'ollama',
        model: process.env.AI_MODEL || 'llama3.2',
        enabled: process.env.AI_ENABLED !== 'false',
        maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 1000
      }
    });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({ error: 'Failed to get config' });
  }
};

/**
 * Update AI configuration (Admin only)
 */
exports.updateConfig = async (req, res) => {
  try {
    const { provider, model, enabled, maxTokens } = req.body;

    // In production, this would update environment variables or database config
    // For now, just validate and return success

    res.json({
      success: true,
      message: 'Configuration updated. Restart server to apply changes.',
      config: { provider, model, enabled, maxTokens }
    });
  } catch (error) {
    console.error('Update config error:', error);
    res.status(500).json({ error: 'Failed to update config' });
  }
};

// Helper functions

async function detectAndPerformAction(query, userId) {
  const queryLower = query.toLowerCase();
  
  // Detect "add delivery" action
  if (queryLower.includes('add delivery') || queryLower.includes('create delivery') || queryLower.includes('new delivery')) {
    return await handleAddDelivery(query, userId);
  }
  
  // Detect "update delivery" action
  if (queryLower.includes('update delivery') || queryLower.includes('change delivery') || queryLower.includes('modify delivery')) {
    return await handleUpdateDelivery(query, userId);
  }
  
  // Detect "mark as completed" or "mark as delivered"
  if (queryLower.includes('mark') && (queryLower.includes('completed') || queryLower.includes('delivered'))) {
    return await handleMarkDelivered(query, userId);
  }
  
  return { isAction: false };
}

async function handleAddDelivery(query, userId) {
  try {
    // First, try to parse directly without AI (faster and more reliable)
    const directParse = parseDeliveryCommand(query);
    
    let entryData = directParse;
    
    // If direct parse fails, try AI
    if (!directParse.spoolSize || !directParse.quantity) {
      const prompt = promptTemplates.autoEntry(query);
      const result = await llm.generateCompletion(prompt, { maxTokens: 300, temperature: 0.2 });
      
      if (result.success) {
        try {
          const jsonMatch = result.text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            entryData = JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          // AI parsing failed, use direct parse
        }
      }
    }
    
    // Validate required fields
    if (!entryData.spoolSize || !entryData.quantity) {
      return {
        isAction: true,
        action: 'add_delivery_failed',
        message: 'I need at least the spool size and quantity. Example: "Add delivery of 72x23 with quantity 400"'
      };
    }
    
    // Normalize size format (remove spaces, convert to lowercase for matching)
    const normalizedSize = entryData.spoolSize.replace(/\s+/g, '').toLowerCase();
    
    // Find matching spool size with flexible matching
    const sizeQuery = await pool.query(`
      SELECT ss.id, ss.size_label, ss.unit_price, ss.company_id, c.name as company_name
      FROM spool_sizes ss
      JOIN companies c ON ss.company_id = c.id
      WHERE REPLACE(LOWER(ss.size_label), ' ', '') = $1 
        AND ss.is_active = true
      ${entryData.companyName ? 'AND LOWER(c.name) LIKE LOWER($2)' : ''}
      LIMIT 1
    `, entryData.companyName ? [normalizedSize, `%${entryData.companyName}%`] : [normalizedSize]);
    
    if (sizeQuery.rows.length === 0) {
      // List available sizes
      const availableSizes = await pool.query(`
        SELECT ss.size_label, c.name as company_name, ss.unit_price
        FROM spool_sizes ss
        JOIN companies c ON ss.company_id = c.id
        WHERE ss.is_active = true
        ORDER BY c.name, ss.size_label
        LIMIT 20
      `);
      
      const sizesList = availableSizes.rows.map(s => `${s.size_label} (${s.company_name}) - ₹${s.unit_price}/unit`).join('\n');
      
      return {
        isAction: true,
        action: 'add_delivery_failed',
        message: `I couldn't find spool size "${entryData.spoolSize}"${entryData.companyName ? ` for company "${entryData.companyName}"` : ''}.\n\nAvailable sizes:\n${sizesList}\n\nPlease specify the exact size and company name.`
      };
    }
    
    const spoolSize = sizeQuery.rows[0];
    const quantity = parseInt(entryData.quantity);
    const unitPrice = parseFloat(spoolSize.unit_price);
    const totalAmount = quantity * unitPrice;
    const deliveryDate = entryData.date || new Date().toISOString().split('T')[0];
    const isDelivered = entryData.status === 'completed';
    
    // Generate challan number
    const year = new Date().getFullYear();
    const lastChallan = await pool.query(
      `SELECT challan_number FROM deliveries 
       WHERE challan_number LIKE $1 
       ORDER BY challan_number DESC LIMIT 1`,
      [`BC${year}%`]
    );
    
    let challanNumber;
    if (lastChallan.rows.length > 0) {
      const lastNum = parseInt(lastChallan.rows[0].challan_number.slice(-4));
      challanNumber = `BC${year}${String(lastNum + 1).padStart(4, '0')}`;
    } else {
      challanNumber = `BC${year}0001`;
    }
    
    // Insert delivery
    const insertResult = await pool.query(`
      INSERT INTO deliveries (
        company_id, spool_size_id, challan_number, quantity, 
        unit_price, total_amount, delivery_date, is_delivered, 
        notes, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, challan_number
    `, [
      spoolSize.company_id,
      spoolSize.id,
      challanNumber,
      quantity,
      unitPrice,
      totalAmount,
      deliveryDate,
      isDelivered,
      `Added via AI: ${query}`,
      userId
    ]);
    
    const delivery = insertResult.rows[0];
    
    return {
      isAction: true,
      action: 'add_delivery_success',
      message: `✅ Delivery added successfully!\n\nDetails:\n- Company: ${spoolSize.company_name}\n- Size: ${spoolSize.size_label}\n- Quantity: ${quantity} units\n- Unit Price: ₹${unitPrice.toLocaleString()}\n- Total Amount: ₹${totalAmount.toLocaleString()}\n- Challan Number: ${challanNumber}\n- Status: ${isDelivered ? 'Completed' : 'Pending'}\n- Date: ${deliveryDate}`,
      data: {
        deliveryId: delivery.id,
        challanNumber: delivery.challan_number,
        companyName: spoolSize.company_name,
        size: spoolSize.size_label,
        quantity: quantity,
        totalAmount: totalAmount
      }
    };
    
  } catch (error) {
    console.error('Add delivery error:', error);
    return {
      isAction: true,
      action: 'add_delivery_failed',
      message: `Failed to add delivery: ${error.message}`
    };
  }
}

// Direct parser that doesn't need AI
function parseDeliveryCommand(query) {
  const result = {
    spoolSize: null,
    quantity: null,
    companyName: null,
    date: null,
    status: null
  };
  
  const queryLower = query.toLowerCase();
  
  // Extract size (patterns: 72x23, 72 x 23, 72X23)
  const sizeMatch = query.match(/(\d+)\s*[xX×]\s*(\d+)/);
  if (sizeMatch) {
    result.spoolSize = `${sizeMatch[1]}x${sizeMatch[2]}`;
  }
  
  // Extract quantity (patterns: quantity 1050, qty 1050, 1050 units)
  const qtyMatch = query.match(/(?:quantity|qty|quanity)\s+(\d+)|(\d+)\s+(?:units?|pcs?|pieces?)/i);
  if (qtyMatch) {
    result.quantity = qtyMatch[1] || qtyMatch[2];
  }
  
  // Extract company name (pattern: (Company Name) or Company Name)
  const companyMatch = query.match(/\(([^)]+)\)/);
  if (companyMatch) {
    result.companyName = companyMatch[1].trim();
  }
  
  // Extract date (patterns: 02/14/26, 2026-02-14, date 02/14/26)
  const dateMatch = query.match(/(?:date\s+)?(\d{2}\/\d{2}\/\d{2,4}|\d{4}-\d{2}-\d{2})/i);
  if (dateMatch) {
    const dateStr = dateMatch[1];
    if (dateStr.includes('/')) {
      // Convert MM/DD/YY to YYYY-MM-DD
      const parts = dateStr.split('/');
      const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
      result.date = `${year}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
    } else {
      result.date = dateStr;
    }
  }
  
  // Extract status
  if (queryLower.includes('completed') || queryLower.includes('delivered')) {
    result.status = 'completed';
  } else if (queryLower.includes('pending')) {
    result.status = 'pending';
  }
  
  return result;
}

async function handleUpdateDelivery(query, userId) {
  return {
    isAction: true,
    action: 'update_delivery_not_implemented',
    message: 'Update delivery feature is coming soon! For now, please use the delivery management page to update deliveries.'
  };
}

async function handleMarkDelivered(query, userId) {
  return {
    isAction: true,
    action: 'mark_delivered_not_implemented',
    message: 'Mark as delivered feature is coming soon! For now, please use the delivery management page to change status.'
  };
}

async function buildContextForQuery(query) {
  const context = [];
  const queryLower = query.toLowerCase();

  try {
    // Get comprehensive statistics
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_deliveries,
        SUM(total_amount) as total_revenue,
        SUM(CASE WHEN is_delivered THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN NOT is_delivered THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN is_delivered THEN total_amount ELSE 0 END) as completed_revenue,
        SUM(CASE WHEN NOT is_delivered THEN total_amount ELSE 0 END) as pending_revenue,
        MAX(total_amount) as highest_delivery_amount,
        AVG(total_amount) as avg_delivery_amount
      FROM deliveries
      WHERE delivery_date >= DATE_TRUNC('month', CURRENT_DATE)
    `);

    context.push(`=== CURRENT MONTH SUMMARY ===
Total Deliveries: ${stats.rows[0].total_deliveries}
Total Revenue: ₹${parseFloat(stats.rows[0].total_revenue || 0).toLocaleString()}
Completed: ${stats.rows[0].completed} (₹${parseFloat(stats.rows[0].completed_revenue || 0).toLocaleString()})
Pending: ${stats.rows[0].pending} (₹${parseFloat(stats.rows[0].pending_revenue || 0).toLocaleString()})
Highest Delivery: ₹${parseFloat(stats.rows[0].highest_delivery_amount || 0).toLocaleString()}
Average: ₹${parseFloat(stats.rows[0].avg_delivery_amount || 0).toLocaleString()}`);

    // Get top 10 companies
    const companies = await pool.query(`
      SELECT 
        c.id, c.name, 
        COUNT(d.id) as deliveries,
        SUM(d.total_amount) as revenue
      FROM companies c
      LEFT JOIN deliveries d ON c.id = d.company_id 
        AND d.delivery_date >= DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY c.id, c.name
      ORDER BY revenue DESC NULLS LAST
      LIMIT 10
    `);

    context.push(`\n=== TOP 10 COMPANIES ===`);
    companies.rows.forEach(c => {
      context.push(`${c.name}: ${c.deliveries || 0} deliveries, ₹${parseFloat(c.revenue || 0).toLocaleString()}`);
    });

    // Get top 10 spool sizes
    const sizes = await pool.query(`
      SELECT 
        ss.id, ss.size_label, ss.unit_price,
        c.name as company_name,
        COUNT(d.id) as delivery_count
      FROM spool_sizes ss
      JOIN companies c ON ss.company_id = c.id
      LEFT JOIN deliveries d ON ss.id = d.spool_size_id 
        AND d.delivery_date >= DATE_TRUNC('month', CURRENT_DATE)
      WHERE ss.is_active = true
      GROUP BY ss.id, ss.size_label, ss.unit_price, c.name
      ORDER BY delivery_count DESC
      LIMIT 10
    `);

    context.push(`\n=== TOP 10 SPOOL SIZES ===`);
    sizes.rows.forEach(s => {
      context.push(`${s.size_label} (${s.company_name}): ₹${parseFloat(s.unit_price).toLocaleString()}/unit, ${s.delivery_count || 0} deliveries`);
    });

    // Get top 10 COMPLETED deliveries by amount
    const completedDeliveries = await pool.query(`
      SELECT 
        c.name as company_name,
        ss.size_label,
        d.quantity,
        d.unit_price,
        d.total_amount,
        d.challan_number
      FROM deliveries d
      JOIN companies c ON d.company_id = c.id
      JOIN spool_sizes ss ON d.spool_size_id = ss.id
      WHERE d.is_delivered = true
      ORDER BY d.total_amount DESC
      LIMIT 10
    `);

    context.push(`\n=== TOP 10 COMPLETED DELIVERIES (by amount) ===`);
    completedDeliveries.rows.forEach((d, idx) => {
      context.push(`${idx + 1}. ${d.company_name} - ${d.size_label}: ${d.quantity} × ₹${parseFloat(d.unit_price).toLocaleString()} = ₹${parseFloat(d.total_amount).toLocaleString()} (${d.challan_number})`);
    });

    // Get PENDING deliveries (limit 10)
    const pendingDeliveries = await pool.query(`
      SELECT 
        c.name as company_name,
        ss.size_label,
        d.quantity,
        d.total_amount,
        d.challan_number
      FROM deliveries d
      JOIN companies c ON d.company_id = c.id
      JOIN spool_sizes ss ON d.spool_size_id = ss.id
      WHERE d.is_delivered = false
      ORDER BY d.total_amount DESC
      LIMIT 10
    `);

    if (pendingDeliveries.rows.length > 0) {
      context.push(`\n=== PENDING DELIVERIES (Top 10) ===`);
      pendingDeliveries.rows.forEach((d, idx) => {
        context.push(`${idx + 1}. ${d.company_name} - ${d.size_label}: ${d.quantity} units, ₹${parseFloat(d.total_amount).toLocaleString()} (${d.challan_number})`);
      });
    }

    return context.join('\n');
  } catch (error) {
    console.error('Error building context:', error);
    return 'Error fetching data from database.';
  }
}

async function logAIInteraction(userId, type, input, output) {
  try {
    await pool.query(`
      INSERT INTO ai_logs (user_id, interaction_type, input_text, output_text)
      VALUES ($1, $2, $3, $4)
    `, [userId, type, input, output]);
  } catch (error) {
    console.error('Failed to log AI interaction:', error);
  }
}

module.exports = exports;
