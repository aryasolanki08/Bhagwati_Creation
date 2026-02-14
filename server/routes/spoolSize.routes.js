const express = require('express');
const router = express.Router();
const spoolSizeController = require('../controllers/spoolSize.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/company/:companyId', spoolSizeController.getSpoolSizesByCompany);
router.post('/', spoolSizeController.createSpoolSize);
router.put('/:id', spoolSizeController.updateSpoolSize);
router.delete('/:id', authorize('admin'), spoolSizeController.deleteSpoolSize);
router.get('/:id/price-history', spoolSizeController.getPriceHistory);

module.exports = router;
