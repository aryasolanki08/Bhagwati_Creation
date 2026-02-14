const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/delivery.controller');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authenticate);

router.get('/', deliveryController.getAllDeliveries);
router.get('/:id', deliveryController.getDeliveryById);
router.post('/', upload.single('attachment'), deliveryController.createDelivery);
router.put('/:id', deliveryController.updateDelivery);
router.delete('/:id', authorize('admin'), deliveryController.deleteDelivery);
router.patch('/:id/toggle-status', deliveryController.toggleDeliveryStatus);

module.exports = router;
