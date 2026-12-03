const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const dashboardService = require('../services/dashboardService');

const getSummary = asyncHandler(async (_req, res) => {
  const summary = await dashboardService.getDashboardSummary();
  sendSuccess(res, { data: summary, message: 'Dashboard summary retrieved' });
});

const getLowStock = asyncHandler(async (req, res) => {
  const items = await dashboardService.getLowStockProducts(req.query);
  sendSuccess(res, { data: items, message: 'Low-stock products retrieved' });
});

const getRecentMovements = asyncHandler(async (req, res) => {
  const items = await dashboardService.getRecentMovements(req.query.limit);
  sendSuccess(res, { data: items, message: 'Recent stock movements retrieved' });
});

const getTrends = asyncHandler(async (req, res) => {
  const trends = await dashboardService.getDashboardTrends(req.query.days);
  sendSuccess(res, { data: trends, message: 'Dashboard trends retrieved' });
});

module.exports = {
  getSummary,
  getLowStock,
  getRecentMovements,
  getTrends,
};
