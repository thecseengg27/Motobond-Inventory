const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const inventoryService = require('../services/inventoryService');

const listRolls = asyncHandler(async (req, res) => {
  const { items, meta } = await inventoryService.listRolls(req.query);
  sendSuccess(res, { data: items, meta, message: 'Rolls retrieved' });
});

const getRollByRollId = asyncHandler(async (req, res) => {
  const roll = await inventoryService.getRollByRollId(req.params.rollId);
  sendSuccess(res, { data: roll, message: 'Roll retrieved' });
});

const markRollDamaged = asyncHandler(async (req, res) => {
  const roll = await inventoryService.markRollDamaged(req.params.id, req.body);
  sendSuccess(res, { data: roll, message: `Roll ${roll.rollId} marked as damaged` });
});

const adjustRollLength = asyncHandler(async (req, res) => {
  const roll = await inventoryService.adjustRollLength(req.params.id, req.body);
  sendSuccess(res, { data: roll, message: `Roll ${roll.rollId} length adjusted` });
});

module.exports = {
  listRolls,
  getRollByRollId,
  markRollDamaged,
  adjustRollLength,
};
