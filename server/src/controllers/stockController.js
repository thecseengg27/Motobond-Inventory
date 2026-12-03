const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const inventoryService = require('../services/inventoryService');

const receiveStock = asyncHandler(async (req, res) => {
  const result = await inventoryService.receiveStock(req.body);
  sendSuccess(res, {
    statusCode: 201,
    data: result,
    message: `Received ${result.rolls.length} roll(s) totaling ${result.purchase.totalLength} m`,
  });
});

const cutStock = asyncHandler(async (req, res) => {
  const result = await inventoryService.cutStock(req.body);
  sendSuccess(res, {
    statusCode: 200,
    data: result,
    message: `Cut ${result.transaction.quantityMetres} m from ${result.roll.rollId}. Remaining: ${result.roll.remainingLength} m`,
  });
});

const listTransactions = asyncHandler(async (req, res) => {
  const { items, meta } = await inventoryService.listTransactions(req.query);
  sendSuccess(res, { data: items, meta, message: 'Stock transactions retrieved' });
});

module.exports = {
  receiveStock,
  cutStock,
  listTransactions,
};
