const express = require('express');
const rateLimit = require('express-rate-limit');
const enquiryController = require('../controllers/enquiryController');
const validate = require('../middleware/validate');
const env = require('../config/env');
const { enquiryCreateSchema, enquiryStatusSchema } = require('../validators/schemas');

const router = express.Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: {
    success: false,
    data: null,
    message: 'Too many enquiries submitted from this IP. Please try again in 15 minutes.',
  },
});

router.post('/', enquiryLimiter, validate(enquiryCreateSchema), enquiryController.createEnquiry);
router.get('/', enquiryController.listEnquiries);
router.patch('/:id/status', validate(enquiryStatusSchema), enquiryController.updateEnquiryStatus);

module.exports = router;
