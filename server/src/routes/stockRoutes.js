const express = require('express');
const stockController = require('../controllers/stockController');
const validate = require('../middleware/validate');
const { receiveStockSchema, cutStockSchema } = require('../validators/schemas');

const router = express.Router();

router.post('/receive', validate(receiveStockSchema), stockController.receiveStock);
router.post('/cut', validate(cutStockSchema), stockController.cutStock);
router.get('/transactions', stockController.listTransactions);

module.exports = router;
