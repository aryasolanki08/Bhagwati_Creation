const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const aiController = require('../ai/aiController');
const OCRService = require('../ai/ocrService');
const { authenticate, authorize } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/ocr/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'challan-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
});

/**
 * @swagger
 * /api/ai/chat:
 *   post:
 *     summary: AI chat assistant for business queries
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.post('/chat', authenticate, aiController.chatQuery);

/**
 * @swagger
 * /api/ai/insights:
 *   get:
 *     summary: Get AI-generated business insights
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.get('/insights', authenticate, aiController.getInsights);

/**
 * @swagger
 * /api/ai/anomalies:
 *   get:
 *     summary: Detect anomalies in business data
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.get('/anomalies', authenticate, aiController.detectAnomalies);

/**
 * @swagger
 * /api/ai/suggestions:
 *   get:
 *     summary: Get AI business suggestions
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.get('/suggestions', authenticate, aiController.getSuggestions);

/**
 * @swagger
 * /api/ai/nl-to-filters:
 *   post:
 *     summary: Convert natural language to search filters
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.post('/nl-to-filters', authenticate, aiController.nlToFilters);

/**
 * @swagger
 * /api/ai/auto-entry:
 *   post:
 *     summary: Auto-fill entry form from natural language
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.post('/auto-entry', authenticate, aiController.autoEntry);

/**
 * @swagger
 * /api/ai/ocr:
 *   post:
 *     summary: Extract challan data from image using OCR
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.post('/ocr', authenticate, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const ocrService = new OCRService();
    const result = await ocrService.processChallanImage(req.file.path);

    if (!result.success) {
      return res.status(500).json({ 
        error: result.error,
        rawText: result.rawText 
      });
    }

    // Validate and clean data for each delivery
    const cleanedDeliveries = result.data.map(delivery => 
      ocrService.validateChallanData(delivery)
    );

    res.json({
      success: true,
      data: cleanedDeliveries,
      isMultiple: result.isMultiple,
      count: cleanedDeliveries.length,
      rawText: result.rawText,
      confidence: result.confidence
    });
  } catch (error) {
    console.error('OCR endpoint error:', error);
    res.status(500).json({ error: 'Failed to process image' });
  }
});

/**
 * @swagger
 * /api/ai/test:
 *   get:
 *     summary: Test AI connection
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.get('/test', authenticate, aiController.testConnection);

/**
 * @swagger
 * /api/ai/config:
 *   get:
 *     summary: Get AI configuration
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.get('/config', authenticate, authorize(['admin']), aiController.getConfig);

/**
 * @swagger
 * /api/ai/config:
 *   put:
 *     summary: Update AI configuration (Admin only)
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.put('/config', authenticate, authorize(['admin']), aiController.updateConfig);

module.exports = router;
