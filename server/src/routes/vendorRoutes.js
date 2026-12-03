const express = require('express');
const vendorController = require('../controllers/vendorController');
const validate = require('../middleware/validate');
const {
  vendorCreateSchema,
  vendorUpdateSchema,
  statusToggleSchema,
} = require('../validators/schemas');

const router = express.Router();

router.get('/', vendorController.listVendors);
router.post('/', validate(vendorCreateSchema), vendorController.createVendor);
router.get('/:id', vendorController.getVendorById);
router.put('/:id', validate(vendorUpdateSchema), vendorController.updateVendor);
router.patch('/:id/status', validate(statusToggleSchema), vendorController.toggleVendorStatus);
router.get('/:id/purchases', vendorController.getVendorPurchases);
router.get('/:id/products', vendorController.getVendorProducts);

module.exports = router;
