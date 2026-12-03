const express = require('express');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get('/summary', dashboardController.getSummary);
router.get('/low-stock', dashboardController.getLowStock);
router.get('/recent-movements', dashboardController.getRecentMovements);
router.get('/trends', dashboardController.getTrends);

module.exports = router;
