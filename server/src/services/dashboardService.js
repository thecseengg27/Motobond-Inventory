const Product = require('../models/Product');
const Roll = require('../models/Roll');
const StockTransaction = require('../models/StockTransaction');
const Vendor = require('../models/Vendor');
const Enquiry = require('../models/Enquiry');
const { buildProductInventoryPipeline } = require('./productService');

async function getDashboardSummary() {
  const [totalActiveProducts, totalProducts, totalActiveVendors, newEnquiriesCount] =
    await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({}),
      Vendor.countDocuments({ isActive: true }),
      Enquiry.countDocuments({ status: 'new' }),
    ]);

  const [rollStats] = await Roll.aggregate([
    { $match: { status: 'available', remainingLength: { $gt: 0 } } },
    {
      $lookup: {
        from: 'products',
        localField: 'product',
        foreignField: '_id',
        as: 'prod',
      },
    },
    { $unwind: '$prod' },
    {
      $group: {
        _id: null,
        totalAvailableRolls: { $sum: 1 },
        totalAvailableMetres: { $sum: '$remainingLength' },
        totalInventoryValue: { $sum: { $multiply: ['$remainingLength', '$unitCost'] } },
        potentialSellingValue: { $sum: { $multiply: ['$remainingLength', '$prod.sellingPrice'] } },
      },
    },
  ]);

  const alertProducts = await Product.aggregate([
    ...buildProductInventoryPipeline({ isActive: true }),
    { $match: { $or: [{ stockState: 'low' }, { stockState: 'out' }] } },
    {
      $group: {
        _id: '$stockState',
        count: { $sum: 1 },
      },
    },
  ]);

  let lowStockOnlyCount = 0;
  let outOfStockCount = 0;
  for (const row of alertProducts) {
    if (row._id === 'low') lowStockOnlyCount = row.count;
    if (row._id === 'out') outOfStockCount = row.count;
  }

  return {
    totalActiveProducts,
    totalProducts,
    totalActiveVendors,
    newEnquiriesCount,
    totalAvailableRolls: rollStats?.totalAvailableRolls || 0,
    totalAvailableMetres: Math.round((rollStats?.totalAvailableMetres || 0) * 100) / 100,
    totalInventoryValue: Math.round((rollStats?.totalInventoryValue || 0) * 100) / 100,
    potentialSellingValue: Math.round((rollStats?.potentialSellingValue || 0) * 100) / 100,
    lowStockCount: lowStockOnlyCount + outOfStockCount,
    lowStockOnlyCount,
    outOfStockCount,
  };
}

async function getLowStockProducts(query = {}) {
  const { limit = 100 } = query;
  const limitNum = Math.min(250, Math.max(1, Number(limit) || 100));

  const items = await Product.aggregate([
    ...buildProductInventoryPipeline({ isActive: true }),
    { $match: { stockState: { $in: ['low', 'out'] } } },
    {
      $addFields: {
        deficitMetres: {
          $max: [0, { $round: [{ $subtract: ['$minStockLevel', '$totalAvailableLength'] }, 2] }],
        },
        fillRatio: {
          $cond: [
            { $gt: ['$minStockLevel', 0] },
            { $divide: ['$totalAvailableLength', '$minStockLevel'] },
            0,
          ],
        },
        severity: {
          $cond: [
            {
              $or: [
                { $lte: ['$totalAvailableLength', 0] },
                {
                  $and: [
                    { $gt: ['$minStockLevel', 0] },
                    { $lt: ['$totalAvailableLength', { $multiply: ['$minStockLevel', 0.35] }] },
                  ],
                },
              ],
            },
            'critical',
            'warning',
          ],
        },
      },
    },
    { $sort: { fillRatio: 1, totalAvailableLength: 1, name: 1 } },
    { $limit: limitNum },
  ]);

  return items;
}

async function getRecentMovements(limit = 15) {
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 15));
  return StockTransaction.find({})
    .populate('product', 'name sku category')
    .populate('vendor', 'name')
    .sort({ createdAt: -1 })
    .limit(limitNum)
    .lean();
}

async function getDashboardTrends(days = 30) {
  const lookbackDays = Math.min(90, Math.max(7, Number(days) || 30));
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - lookbackDays + 1);
  since.setUTCHours(0, 0, 0, 0);

  const dailyRows = await StockTransaction.aggregate([
    {
      $match: {
        createdAt: { $gte: since },
        type: { $in: ['RECEIPT', 'CUT'] },
      },
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          type: '$type',
        },
        metres: { $sum: '$quantityMetres' },
      },
    },
    { $sort: { '_id.date': 1 } },
  ]);

  const byDate = new Map();
  for (let i = 0; i < lookbackDays; i += 1) {
    const d = new Date(since);
    d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    byDate.set(key, { date: key, received: 0, consumed: 0 });
  }

  for (const row of dailyRows) {
    const entry = byDate.get(row._id.date);
    if (!entry) continue;
    if (row._id.type === 'RECEIPT') entry.received = Math.round(row.metres * 100) / 100;
    if (row._id.type === 'CUT') entry.consumed = Math.round(row.metres * 100) / 100;
  }

  const categoryStock = await Product.aggregate([
    ...buildProductInventoryPipeline({ isActive: true }),
    {
      $group: {
        _id: '$category',
        productCount: { $sum: 1 },
        totalRolls: { $sum: '$availableRolls' },
        totalMetres: { $sum: '$totalAvailableLength' },
        inventoryValue: { $sum: '$inventoryValue' },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        productCount: 1,
        totalRolls: 1,
        totalMetres: { $round: ['$totalMetres', 2] },
        inventoryValue: { $round: ['$inventoryValue', 2] },
      },
    },
    { $sort: { totalMetres: -1 } },
  ]);

  return {
    dailyMovements: Array.from(byDate.values()),
    categoryStock,
  };
}

module.exports = {
  getDashboardSummary,
  getLowStockProducts,
  getRecentMovements,
  getDashboardTrends,
};
