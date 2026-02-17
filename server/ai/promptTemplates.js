/**
 * AI Prompt Templates
 * Structured prompts with guardrails and context injection
 */

const promptTemplates = {
  /**
   * Business Query Assistant
   */
  businessQuery: (query, context) => {
    return `You are a business analytics assistant for Bhagwati Creation, a paper spool manufacturing company.

The user may ask questions in English, Hindi, Gujarati (written in English), or mixed languages. Understand these common words:
- "ketla", "kitne", "how many" = how many
- "batav", "batao", "show", "tell" = show/tell
- "highest", "sabse zyada", "vadhare" = highest
- "total", "kul", "total" = total
- "pending", "baaki", "remaining" = pending
- "completed", "thaya", "delivered" = completed
- "revenue", "amount", "paisa", "rupiya" = revenue
- "aaje", "today", "aaj" = today
- "company", "mate", "na", "nu" = company

COMPLETE DATABASE CONTEXT:
${context}

USER QUESTION: ${query}

CRITICAL INSTRUCTIONS:
1. Understand the question in ANY language (English/Hindi/Gujarati mix)
2. Read the context VERY CAREFULLY - all data is there
3. For "highest" questions, look at the TOP of sorted lists
4. Use EXACT numbers from context - DO NOT calculate
5. Answer in English (user will understand)
6. Be specific - mention company names, sizes, quantities, exact amounts
7. Keep answer concise (2-3 sentences)

EXAMPLE:
Question: "romy lace nu highest delivery ketlu che?"
Answer: "The highest delivery for Romy Lace is ₹2,500 with 1000 units of 72 x 23."

Question: "aaje ketla delivery thaya?"
Answer: "Today there were 5 deliveries totaling ₹12,500."

FORMAT:
- Use ₹ for currency
- Use exact numbers from context
- Answer in English
- If data not in context, say "I don't have that information"

ANSWER:`;
  },

  /**
   * Monthly Insights Generator
   */
  monthlyInsights: (data) => {
    return `You are a business analyst. Generate a brief monthly summary for Bhagwati Creation.

DATA:
- Total Deliveries: ${data.totalDeliveries}
- Total Revenue: ₹${data.totalRevenue}
- Completed: ${data.completedDeliveries}
- Pending: ${data.pendingDeliveries}
- Top Company: ${data.topCompany} (₹${data.topCompanyRevenue})
- Top Size: ${data.topSize} (${data.topSizeQuantity} units)
- Previous Month Revenue: ₹${data.previousMonthRevenue}

Generate a 3-4 sentence business summary highlighting key metrics and trends. Be professional and actionable.

SUMMARY:`;
  },

  /**
   * Anomaly Detection
   */
  anomalyDetection: (data) => {
    return `Analyze this business data for anomalies or notable patterns:

CURRENT PERIOD:
- Deliveries: ${data.currentDeliveries}
- Revenue: ₹${data.currentRevenue}
- Pending Rate: ${data.pendingRate}%

PREVIOUS PERIOD:
- Deliveries: ${data.previousDeliveries}
- Revenue: ₹${data.previousRevenue}
- Pending Rate: ${data.previousPendingRate}%

Identify any significant changes (>20% increase/decrease) or concerning trends. Be brief and actionable.

ANALYSIS:`;
  },

  /**
   * Natural Language to Filters
   */
  nlToFilters: (query) => {
    return `Convert this natural language query into structured filters for a delivery management system.

USER QUERY: "${query}"

Extract and return ONLY a JSON object with these possible fields:
{
  "companyName": "string or null",
  "status": "pending" or "completed" or "all" or null,
  "dateRange": {
    "start": "YYYY-MM-DD or null",
    "end": "YYYY-MM-DD or null"
  },
  "spoolSize": "string or null",
  "minQuantity": number or null,
  "maxQuantity": number or null
}

Examples:
- "pending deliveries last 7 days" → {"status": "pending", "dateRange": {"start": "2026-02-09", "end": "2026-02-16"}}
- "Company A deliveries this month" → {"companyName": "Company A", "dateRange": {"start": "2026-02-01", "end": "2026-02-28"}}

Return ONLY valid JSON, no explanation:`;
  },

  /**
   * Auto Entry Helper - Multi-language support
   */
  autoEntry: (input) => {
    return `Extract delivery information from this text. The text may be in English, Hindi, Gujarati (written in English), or mixed languages.

INPUT: "${input}"

UNDERSTAND THESE WORDS:
- "add", "karo", "kar", "create", "new" = add delivery
- "delivery", "challan" = delivery
- "quantity", "qty", "pieces", "units", "ketla", "mate" = quantity
- "size", "nu", "na" = size
- "date", "tarikh", "aaje" (today), "kal" (yesterday/tomorrow) = date
- "completed", "delivered", "thaya", "thayo" = completed status
- "pending", "baaki", "che" = pending status
- "company", "mate", "na", "nu" = company name

EXTRACT AND RETURN ONLY JSON:
{
  "companyName": "string or null (company name if mentioned)",
  "spoolSize": "string or null (format: NNxNN, extract numbers like 72x23)",
  "quantity": number or null (extract the number for quantity),
  "date": "YYYY-MM-DD or null (today = current date, kal = yesterday/tomorrow)",
  "status": "completed" or "pending" or null (completed if 'delivered'/'thaya', pending if 'pending'/'baaki')
}

EXAMPLES:
- "72x23 ka delivery add karo 500 quantity" → {"spoolSize": "72x23", "quantity": 500}
- "add 72x23 romy lace mate 500" → {"companyName": "romy lace", "spoolSize": "72x23", "quantity": 500}
- "72x23 nu delivery 500 pieces" → {"spoolSize": "72x23", "quantity": 500}
- "bhai 72x23 size nu delivery add kar 500 mate" → {"spoolSize": "72x23", "quantity": 500}

Return ONLY valid JSON, no explanation:`;
  },

  /**
   * Forecast Explanation
   */
  forecastExplanation: (data) => {
    return `Explain this delivery forecast in simple business terms:

HISTORICAL DATA (Last 3 Months):
${data.historical.map(m => `- ${m.month}: ${m.deliveries} deliveries, ₹${m.revenue}`).join('\n')}

FORECAST (Next Month):
- Expected Deliveries: ${data.forecast.deliveries}
- Expected Revenue: ₹${data.forecast.revenue}
- Confidence: ${data.forecast.confidence}%

Explain the forecast in 2-3 sentences. Mention the trend and what business owners should expect.

EXPLANATION:`;
  },

  /**
   * Business Suggestions
   */
  businessSuggestions: (data) => {
    return `Generate 2-3 actionable business suggestions based on this data:

TRENDS:
${data.trends.map(t => `- ${t}`).join('\n')}

METRICS:
- Growth Rate: ${data.growthRate}%
- Pending Deliveries: ${data.pendingCount}
- Top Performing Size: ${data.topSize}
- Underperforming: ${data.lowPerforming}

Provide brief, actionable suggestions to improve business operations.

SUGGESTIONS:`;
  },

  /**
   * OCR Data Validation - Multiple Deliveries
   */
  ocrValidation: (extractedText) => {
    return `You are an expert at extracting delivery challan information from OCR text. The text may contain MULTIPLE deliveries from one or more companies.

OCR TEXT:
${extractedText}

INSTRUCTIONS:
1. Read the text VERY CAREFULLY - it may have OCR errors
2. Look for MULTIPLE delivery entries in the text
3. Each delivery should have: Company, Size, Quantity, and optionally Date
4. Extract ALL deliveries found in the text

5. COMMON OCR ERRORS TO FIX:
   - "O" (letter) vs "0" (zero)
   - "l" (lowercase L) vs "1" (one)
   - "S" vs "5"
   - Spaces in numbers (e.g., "1 050" should be "1050")

6. For SIZE: Look for patterns like:
   - "72 x 23", "72x23", "72 X 23", "72*23"
   - Numbers separated by "x", "X", "*", or space
   - Usually 2-3 digits, then separator, then 2-3 digits

7. For QUANTITY: Look for:
   - Numbers between 10 and 10000
   - May have words like "qty", "quantity", "pieces", "pcs", "units"
   - Often 3-4 digits (e.g., 500, 1000, 1050, 2500)

8. For COMPANY: Look for:
   - Capitalized words
   - Words like "Ltd", "Pvt", "Company", "Industries"
   - Names at the top or labeled as "company", "customer", "party"

9. For DATE: Look for:
   - Any date format with slashes or dashes
   - Convert to YYYY-MM-DD format
   - If year is 2-digit, assume 20XX
   - If no date found, use null

EXTRACT AND RETURN ONLY THIS JSON (no explanation, no markdown):
{
  "deliveries": [
    {
      "companyName": "string",
      "spoolSize": "string in format NNxNN",
      "quantity": number,
      "date": "YYYY-MM-DD or null",
      "challanNumber": "string or null",
      "totalAmount": number or null
    }
  ]
}

EXAMPLE INPUT:
"Company: Romy Lace
Size: 72 x 23, Qty: 1050
Size: 29 x 45, Qty: 500

Company: ABC Ltd
Size: 72 x 23, Qty: 800
Date: 02/17/2026"

EXAMPLE OUTPUT:
{"deliveries":[{"companyName":"Romy Lace","spoolSize":"72x23","quantity":1050,"date":null,"challanNumber":null,"totalAmount":null},{"companyName":"Romy Lace","spoolSize":"29x45","quantity":500,"date":null,"challanNumber":null,"totalAmount":null},{"companyName":"ABC Ltd","spoolSize":"72x23","quantity":800,"date":"2026-02-17","challanNumber":null,"totalAmount":null}]}

NOW EXTRACT FROM THE OCR TEXT ABOVE. Return ONLY valid JSON with ALL deliveries found:`;
  }
};

/**
 * Sanitize context to remove sensitive data
 */
const sanitizeContext = (data) => {
  if (typeof data === 'string') return data;
  
  const sanitized = JSON.parse(JSON.stringify(data));
  
  // Remove sensitive fields
  const sensitiveFields = ['password', 'token', 'api_key', 'secret'];
  
  const removeSensitive = (obj) => {
    if (typeof obj !== 'object' || obj === null) return;
    
    for (const key in obj) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        removeSensitive(obj[key]);
      }
    }
  };
  
  removeSensitive(sanitized);
  return JSON.stringify(sanitized, null, 2);
};

/**
 * Limit context size
 */
const limitContext = (context, maxLength = 2000) => {
  const contextStr = typeof context === 'string' ? context : JSON.stringify(context);
  
  if (contextStr.length <= maxLength) {
    return contextStr;
  }
  
  return contextStr.substring(0, maxLength) + '\n... (truncated)';
};

module.exports = {
  promptTemplates,
  sanitizeContext,
  limitContext
};
