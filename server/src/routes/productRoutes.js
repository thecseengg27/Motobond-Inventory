const express = require('express');
const productController = require('../controllers/productController');
const validate = require('../middleware/validate');
const {
  productCreateSchema,
  productUpdateSchema,
  statusToggleSchema,
} = require('../validators/schemas');

const router = express.Router();

router.get('/categories', productController.getCategories);
router.get('/brands', productController.getBrands);
router.get('/', productController.listProducts);
router.post('/', validate(productCreateSchema), productController.createProduct);
router.get('/:id', productController.getProductById);
router.put('/:id', validate(productUpdateSchema), productController.updateProduct);
router.patch('/:id/status', validate(statusToggleSchema), productController.toggleProductStatus);
router.get('/:id/rolls', productController.getProductRolls);

module.exports = router;
