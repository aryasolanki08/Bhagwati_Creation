const Tesseract = require('tesseract.js');
const LLMProvider = require('./llmProvider');
const { promptTemplates } = require('./promptTemplates');

/**
 * OCR Service for Challan Parsing
 * Uses Tesseract.js (free, open-source OCR)
 */

class OCRService {
  constructor() {
    this.llm = new LLMProvider();
  }

  /**
   * Extract text from image using Tesseract OCR
   */
  async extractText(imagePath) {
    try {
      const result = await Tesseract.recognize(
        imagePath,
        'eng',
        {
          logger: info => console.log(info)
        }
      );

      return {
        success: true,
        text: result.data.text,
        confidence: result.data.confidence
      };
    } catch (error) {
      console.error('OCR extraction error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Parse challan data from OCR text using AI
   */
  async parseChallanData(ocrText) {
    try {
      const prompt = promptTemplates.ocrValidation(ocrText);
      const result = await this.llm.generateCompletion(prompt, { 
        maxTokens: 500,
        temperature: 0.2 
      });

      if (!result.success) {
        return {
          success: false,
          error: 'AI parsing failed'
        };
      }

      // Extract JSON from response
      let parsedData = {};
      try {
        const jsonMatch = result.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedData = JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        return {
          success: false,
          error: 'Failed to parse challan data'
        };
      }

      // Check if it's multiple deliveries format
      if (parsedData.deliveries && Array.isArray(parsedData.deliveries)) {
        return {
          success: true,
          data: parsedData.deliveries,
          isMultiple: true,
          rawText: ocrText
        };
      } else {
        // Single delivery format (backward compatibility)
        return {
          success: true,
          data: [parsedData],
          isMultiple: false,
          rawText: ocrText
        };
      }
    } catch (error) {
      console.error('Challan parsing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Process uploaded challan image
   */
  async processChallanImage(imagePath) {
    try {
      // Step 1: Extract text using OCR
      const ocrResult = await this.extractText(imagePath);

      if (!ocrResult.success) {
        return {
          success: false,
          error: 'OCR extraction failed',
          details: ocrResult.error
        };
      }

      // Step 2: Parse data using AI
      const parseResult = await this.parseChallanData(ocrResult.text);

      if (!parseResult.success) {
        return {
          success: false,
          error: 'Data parsing failed',
          rawText: ocrResult.text
        };
      }

      return {
        success: true,
        data: parseResult.data,
        isMultiple: parseResult.isMultiple,
        rawText: ocrResult.text,
        confidence: ocrResult.confidence
      };
    } catch (error) {
      console.error('Process challan image error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validate and clean extracted data
   */
  validateChallanData(data) {
    const cleaned = {};

    // Validate challan number
    if (data.challanNumber && typeof data.challanNumber === 'string') {
      cleaned.challanNumber = data.challanNumber.trim();
    }

    // Validate company name
    if (data.companyName && typeof data.companyName === 'string') {
      cleaned.companyName = data.companyName.trim();
    }

    // Validate spool size (format: NNxNN)
    if (data.spoolSize && typeof data.spoolSize === 'string') {
      const sizeMatch = data.spoolSize.match(/(\d+)\s*[xX×]\s*(\d+)/);
      if (sizeMatch) {
        cleaned.spoolSize = `${sizeMatch[1]}x${sizeMatch[2]}`;
      }
    }

    // Validate quantity
    if (data.quantity) {
      const qty = parseInt(data.quantity);
      if (!isNaN(qty) && qty > 0) {
        cleaned.quantity = qty;
      }
    }

    // Validate date
    if (data.date && typeof data.date === 'string') {
      const dateMatch = data.date.match(/(\d{4})-(\d{2})-(\d{2})/);
      if (dateMatch) {
        cleaned.date = data.date;
      }
    }

    // Validate amount
    if (data.totalAmount) {
      const amount = parseFloat(data.totalAmount);
      if (!isNaN(amount) && amount > 0) {
        cleaned.totalAmount = amount;
      }
    }

    return cleaned;
  }
}

module.exports = OCRService;
