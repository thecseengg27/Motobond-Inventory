const express = require('express');
const rollController = require('../controllers/rollController');
const validate = require('../middleware/validate');
const { damageRollSchema, adjustRollSchema } = require('../validators/schemas');

const router = express.Router();

router.get('/', rollController.listRolls);
router.get('/:rollId', rollController.getRollByRollId);
router.patch('/:id/damage', validate(damageRollSchema), rollController.markRollDamaged);
router.patch('/:id/adjust', validate(adjustRollSchema), rollController.adjustRollLength);

module.exports = router;
