const mongoose = require('mongoose');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const AppError = require('../utils/AppError');

function computeStockState(totalAvailableLength, minStockLevel) {
  if (totalAvailableLength <= 0) return 'out';
  if (totalAvailableLength < minStockLevel) return 'low';
  return 'in_stock';
}

/**
 * Aggregation pipeline stage that enriches Product documents with live roll metrics
 * computed exclusively from Roll documents where status='available' and remainingLength > 0.
 */
function buildProductInventoryPipeline(matchStage = {}) {
  return [
    { $match: matchStage },
    {
      $lookup: {
        from: 'rolls',
        let: { prodId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$product', '$$prodId'] },
                  { $eq: ['$status', 'available'] },
                  { $gt: ['$remainingLength', 0] },
                ],
              },
            },
          },
          {
            $project: {
              remainingLength: 1,
              unitCost: 1,
            },
          },
        ],
        as: 'availableRollDocs',
      },
    },
    {
      $addFields: {
        availableRolls: { $size: '$availableRollDocs' },
        totalAvailableLength: {
          $round: [{ $sum: '$availableRollDocs.remainingLength' }, 2],
        },
        inventoryValue: {
          $round: [
            {
              $sum: {
                $map: {
                  input: '$availableRollDocs',
                  as: 'r',
                  in: { $multiply: ['$$r.remainingLength', '$$r.unitCost'] },
                },
              },
            },
            2,
          ],
        },
      },
    },
    {
      $addFields: {
        stockState: {
          $switch: {
            branches: [
              { case: { $lte: ['$totalAvailableLength', 0] }, then: 'out' },
              { case: { $lt: ['$totalAvailableLength', '$minStockLevel'] }, then: 'low' },
            ],
            default: 'in_stock',
          },
        },
        isLowStock: {
          $lt: ['$totalAvailableLength', '$minStockLevel'],
        },
        isOutOfStock: {
          $lte: ['$totalAvailableLength', 0],
        },
      },
    },
    { $project: { availableRollDocs: 0 } },
  ];
}

async function listProducts(query = {}) {
  const {
    search = '',
    category = '',
    brand = '',
    status = 'active',
    stockState = 'all',
    sortBy = 'name',
    sortOrder = 'asc',
    page = 1,
    limit = 20,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(250, Math.max(1, Number(limit) || 20));

  const matchStage = {};
  if (status === 'active') matchStage.isActive = true;
  else if (status === 'inactive') matchStage.isActive = false;

  if (category && category !== 'all') matchStage.category = category;
  if (brand && brand !== 'all') matchStage.brand = brand;

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    matchStage.$or = [{ name: regex }, { sku: regex }, { brand: regex }, { category: regex }];
  }

  const pipeline = buildProductInventoryPipeline(matchStage);

  if (stockState === 'low') {
    pipeline.push({ $match: { stockState: 'low' } });
  } else if (stockState === 'out') {
    pipeline.push({ $match: { stockState: 'out' } });
  } else if (stockState === 'alert') {
    pipeline.push({ $match: { stockState: { $in: ['low', 'out'] } } });
  } else if (stockState === 'in_stock') {
    pipeline.push({ $match: { stockState: 'in_stock' } });
  }

  const allowedSorts = {
    name: 'name',
    sku: 'sku',
    category: 'category',
    brand: 'brand',
    availableRolls: 'availableRolls',
    totalAvailableLength: 'totalAvailableLength',
    sellingPrice: 'sellingPrice',
    purchasePrice: 'purchasePrice',
    minStockLevel: 'minStockLevel',
    createdAt: 'createdAt',
  };
  const sortField = allowedSorts[sortBy] || 'name';
  const sortDir = sortOrder === 'desc' ? -1 : 1;

  pipeline.push({ $sort: { [sortField]: sortDir, _id: 1 } });

  pipeline.push({
    $facet: {
      items: [{ $skip: (pageNum - 1) * limitNum }, { $limit: limitNum }],
      totalCount: [{ $count: 'count' }],
    },
  });

  const [result] = await Product.aggregate(pipeline);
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

async function getProductById(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid product ID', 400);
  }
  const product = await Product.findById(id).lean();
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const rolls = await Roll.find({ product: product._id })
    .populate('vendor', 'name contactPerson phone')
    .sort({ status: 1, receivedAt: 1 })
    .lean();

  let availableRolls = 0;
  let totalAvailableLength = 0;
  let inventoryValue = 0;

  for (const r of rolls) {
    if (r.status === 'available' && r.remainingLength > 0) {
      availableRolls += 1;
      totalAvailableLength += r.remainingLength;
      inventoryValue += r.remainingLength * r.unitCost;
    }
  }

  totalAvailableLength = Math.round(totalAvailableLength * 100) / 100;
  inventoryValue = Math.round(inventoryValue * 100) / 100;

  return {
    ...product,
    availableRolls,
    totalAvailableLength,
    inventoryValue,
    stockState: computeStockState(totalAvailableLength, product.minStockLevel),
    isLowStock: totalAvailableLength < product.minStockLevel,
    isOutOfStock: totalAvailableLength <= 0,
    rolls,
  };
}

async function createProduct(payload) {
  const existing = await Product.findOne({ sku: payload.sku.toUpperCase() }).lean();
  if (existing) {
    throw new AppError('A product with this SKU already exists.', 409, {
      sku: `SKU "${payload.sku.toUpperCase()}" is already in use.`,
    });
  }
  const product = await Product.create(payload);
  return {
    ...product.toObject(),
    availableRolls: 0,
    totalAvailableLength: 0,
    inventoryValue: 0,
    stockState: 'out',
    isLowStock: true,
    isOutOfStock: true,
  };
}

async function updateProduct(id, payload) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid product ID', 400);
  }
  if (payload.sku) {
    const duplicate = await Product.findOne({
      sku: payload.sku.toUpperCase(),
      _id: { $ne: id },
    }).lean();
    if (duplicate) {
      throw new AppError('A product with this SKU already exists.', 409, {
        sku: `SKU "${payload.sku.toUpperCase()}" is already in use.`,
      });
    }
  }

  const updated = await Product.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new AppError('Product not found', 404);
  }
  return getProductById(updated._id);
}

async function toggleProductStatus(id, isActive) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid product ID', 400);
  }
  const updated = await Product.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new AppError('Product not found', 404);
  }
  return updated;
}

async function getCategories(includeInactive = false) {
  const match = includeInactive ? {} : { isActive: true };
  return Product.aggregate([
    { $match: match },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', count: 1 } },
    { $sort: { name: 1 } },
  ]);
}

async function getBrands(includeInactive = false) {
  const match = includeInactive ? {} : { isActive: true };
  return Product.aggregate([
    { $match: match },
    { $group: { _id: '$brand', count: { $sum: 1 } } },
    { $project: { _id: 0, name: '$_id', count: 1 } },
    { $sort: { name: 1 } },
  ]);
}

module.exports = {
  buildProductInventoryPipeline,
  computeStockState,
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  toggleProductStatus,
  getCategories,
  getBrands,
};
