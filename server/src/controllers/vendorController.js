const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const vendorService = require('../services/vendorService');

const listVendors = asyncHandler(async (req, res) => {
  const { items, meta } = await vendorService.listVendors(req.query);
  sendSuccess(res, { data: items, meta, message: 'Vendors retrieved' });
});

const getVendorById = asyncHandler(async (req, res) => {
  const vendor = await vendorService.getVendorById(req.params.id);
  sendSuccess(res, { data: vendor, message: 'Vendor retrieved' });
});

const createVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.createVendor(req.body);
  sendSuccess(res, { statusCode: 201, data: vendor, message: 'Vendor created' });
});

const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.updateVendor(req.params.id, req.body);
  sendSuccess(res, { data: vendor, message: 'Vendor updated' });
});

const toggleVendorStatus = asyncHandler(async (req, res) => {
  const vendor = await vendorService.toggleVendorStatus(req.params.id, req.body.isActive);
  sendSuccess(res, {
    data: vendor,
    message: vendor.isActive ? 'Vendor activated' : 'Vendor deactivated',
  });
});

const getVendorPurchases = asyncHandler(async (req, res) => {
  const { items, meta } = await vendorService.getVendorPurchases(req.params.id, req.query);
  sendSuccess(res, { data: items, meta, message: 'Vendor purchases retrieved' });
});

const getVendorProducts = asyncHandler(async (req, res) => {
  const products = await vendorService.getVendorProducts(req.params.id);
  sendSuccess(res, { data: products, message: 'Vendor products retrieved' });
});

module.exports = {
  listVendors,
  getVendorById,
  createVendor,
  updateVendor,
  toggleVendorStatus,
  getVendorPurchases,
  getVendorProducts,
};
