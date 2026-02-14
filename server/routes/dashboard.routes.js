const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', dashboardController.getMainDashboard);
router.get('/company/:companyId', dashboardController.getCompanyDashboard);

module.exports = router;
