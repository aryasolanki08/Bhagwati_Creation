const express = require('express');
const router = express.Router();
const globalSpoolSizeController = require('../controllers/globalSpoolSize.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Get all global sizes
router.get('/', globalSpoolSizeController.getAllGlobalSizes);

// Get sizes for specific company (only used ones)
router.get('/company/:companyId', globalSpoolSizeController.getCompanySizes);

// Get all sizes with company prices (for delivery creation)
router.get('/with-prices', globalSpoolSizeController.getAllSizesWithCompanyPrices);

// Create global size (admin only)
router.post('/', authorize('admin'), globalSpoolSizeController.createGlobalSize);

// Set price for company-size combination
router.post('/set-price', globalSpoolSizeController.setCompanyPrice);

module.exports = router;
