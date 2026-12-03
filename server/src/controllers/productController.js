const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const productService = require('../services/productService');
const inventoryService = require('../services/inventoryService');

const listProducts = asyncHandler(async (req, res) => {
  const { items, meta } = await productService.listProducts(req.query);
  sendSuccess(res, { data: items, meta, message: 'Products retrieved' });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, { data: product, message: 'Product retrieved' });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  sendSuccess(res, { statusCode: 201, data: product, message: 'Product created' });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendSuccess(res, { data: product, message: 'Product updated' });
});

const toggleProductStatus = asyncHandler(async (req, res) => {
  const product = await productService.toggleProductStatus(req.params.id, req.body.isActive);
  sendSuccess(res, {
    data: product,
    message: product.isActive ? 'Product reactivated' : 'Product deactivated',
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await productService.getCategories(req.query.includeInactive === 'true');
  sendSuccess(res, { data: categories, message: 'Categories retrieved' });
});

const getBrands = asyncHandler(async (req, res) => {
  const brands = await productService.getBrands(req.query.includeInactive === 'true');
  sendSuccess(res, { data: brands, message: 'Brands retrieved' });
});

const getProductRolls = asyncHandler(async (req, res) => {
  const status = req.query.status || 'available';
  const rolls = await inventoryService.getProductRolls(req.params.id, status);
  sendSuccess(res, { data: rolls, message: 'Product rolls retrieved' });
});

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  toggleProductStatus,
  getCategories,
  getBrands,
  getProductRolls,
};
