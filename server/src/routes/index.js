const express = require('express');
const mongoose = require('mongoose');
const productRoutes = require('./productRoutes');
const rollRoutes = require('./rollRoutes');
const stockRoutes = require('./stockRoutes');
const vendorRoutes = require('./vendorRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const enquiryRoutes = require('./enquiryRoutes');
const { sendSuccess } = require('../utils/apiResponse');

const router = express.Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/health', (_req, res) => {
  sendSuccess(res, {
    data: {
      status: 'ok',
      company: 'Motobond Industries',
      database: DB_STATES[mongoose.connection.readyState] || 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    message: 'Motobond Industries API is healthy',
  });
});

router.use('/products', productRoutes);
router.use('/rolls', rollRoutes);
router.use('/stock', stockRoutes);
router.use('/vendors', vendorRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/enquiries', enquiryRoutes);

module.exports = router;
