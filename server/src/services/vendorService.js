const mongoose = require('mongoose');
const Vendor = require('../models/Vendor');
const Purchase = require('../models/Purchase');
const AppError = require('../utils/AppError');

async function listVendors(query = {}) {
  const { search = '', status = 'active', page = 1, limit = 25 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Math.max(1, Number(limit) || 25));

  const match = {};
  if (status === 'active') match.isActive = true;
  else if (status === 'inactive') match.isActive = false;

  const trimmed = String(search || '').trim();
  if (trimmed) {
    const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    match.$or = [
      { name: regex },
      { contactPerson: regex },
      { email: regex },
      { gstin: regex },
      { phone: regex },
    ];
  }

  const [result] = await Vendor.aggregate([
    { $match: match },
    {
      $lookup: {
        from: 'purchases',
        localField: '_id',
        foreignField: 'vendor',
        as: 'purchases',
      },
    },
    {
      $addFields: {
        purchaseCount: { $size: '$purchases' },
        totalRollsSupplied: { $sum: '$purchases.rollsReceived' },
        totalMetresSupplied: { $round: [{ $sum: '$purchases.totalLength' }, 2] },
        totalSpend: { $round: [{ $sum: '$purchases.totalCost' }, 2] },
      },
    },
    { $project: { purchases: 0 } },
    { $sort: { name: 1 } },
    {
      $facet: {
        items: [{ $skip: (pageNum - 1) * limitNum }, { $limit: limitNum }],
        totalCount: [{ $count: 'count' }],
      },
    },
  ]);

  const items = result?.items || [];
  const total = result?.totalCount?.[0]?.count || 0;

  return {
    items,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

async function getVendorById(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid vendor ID', 400);
  }
  const vendor = await Vendor.findById(id).lean();
  if (!vendor) {
    throw new AppError('Vendor not found', 404);
  }

  const [stats] = await Purchase.aggregate([
    { $match: { vendor: vendor._id } },
    {
      $group: {
        _id: '$vendor',
        purchaseCount: { $sum: 1 },
        totalRollsSupplied: { $sum: '$rollsReceived' },
        totalMetresSupplied: { $sum: '$totalLength' },
        totalSpend: { $sum: '$totalCost' },
        lastPurchaseDate: { $max: '$purchaseDate' },
      },
    },
  ]);

  return {
    ...vendor,
    purchaseCount: stats?.purchaseCount || 0,
    totalRollsSupplied: stats?.totalRollsSupplied || 0,
    totalMetresSupplied: Math.round((stats?.totalMetresSupplied || 0) * 100) / 100,
    totalSpend: Math.round((stats?.totalSpend || 0) * 100) / 100,
    lastPurchaseDate: stats?.lastPurchaseDate || null,
  };
}

async function createVendor(payload) {
  const vendor = await Vendor.create(payload);
  return {
    ...vendor.toObject(),
    purchaseCount: 0,
    totalRollsSupplied: 0,
    totalMetresSupplied: 0,
    totalSpend: 0,
  };
}

async function updateVendor(id, payload) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid vendor ID', 400);
  }
  const updated = await Vendor.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();
  if (!updated) {
    throw new AppError('Vendor not found', 404);
  }
  return updated;
}

async function toggleVendorStatus(id, isActive) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid vendor ID', 400);
  }
  const updated = await Vendor.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new AppError('Vendor not found', 404);
  }
  return updated;
}

async function getVendorPurchases(vendorId, query = {}) {
  if (!mongoose.isValidObjectId(vendorId)) {
    throw new AppError('Invalid vendor ID', 400);
  }
  const vendorExists = await Vendor.exists({ _id: vendorId });
  if (!vendorExists) {
    throw new AppError('Vendor not found', 404);
  }

  const pageNum = Math.max(1, Number(query.page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(query.limit) || 20));

  const [items, total] = await Promise.all([
    Purchase.find({ vendor: vendorId })
      .populate('product', 'name sku category brand width thickness')
      .sort({ purchaseDate: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Purchase.countDocuments({ vendor: vendorId }),
  ]);

  return {
    items,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

async function getVendorProducts(vendorId) {
  if (!mongoose.isValidObjectId(vendorId)) {
    throw new AppError('Invalid vendor ID', 400);
  }
  const vendorExists = await Vendor.exists({ _id: vendorId });
  if (!vendorExists) {
    throw new AppError('Vendor not found', 404);
  }

  return Purchase.aggregate([
    { $match: { vendor: new mongoose.Types.ObjectId(vendorId) } },
    {
      $group: {
        _id: '$product',
        purchaseCount: { $sum: 1 },
        totalRolls: { $sum: '$rollsReceived' },
        totalMetres: { $sum: '$totalLength' },
        totalCost: { $sum: '$totalCost' },
        avgUnitPrice: { $avg: '$purchasePricePerMetre' },
        lastPurchaseDate: { $max: '$purchaseDate' },
      },
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: '$product' },
    {
      $project: {
        _id: 0,
        productId: '$product._id',
        name: '$product.name',
        sku: '$product.sku',
        category: '$product.category',
        brand: '$product.brand',
        width: '$product.width',
        thickness: '$product.thickness',
        isActive: '$product.isActive',
        purchaseCount: 1,
        totalRolls: 1,
        totalMetres: { $round: ['$totalMetres', 2] },
        totalCost: { $round: ['$totalCost', 2] },
        avgUnitPrice: { $round: ['$avgUnitPrice', 2] },
        lastPurchaseDate: 1,
      },
    },
    { $sort: { totalMetres: -1 } },
  ]);
}

module.exports = {
  listVendors,
  getVendorById,
  createVendor,
  updateVendor,
  toggleVendorStatus,
  getVendorPurchases,
  getVendorProducts,
};
