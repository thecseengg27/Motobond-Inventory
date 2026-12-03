const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const enquiryService = require('../services/enquiryService');

const createEnquiry = asyncHandler(async (req, res) => {
  const result = await enquiryService.createEnquiry(req.body);
  sendSuccess(res, {
    statusCode: 201,
    data: result,
    message: 'Thank you for contacting Motobond Industries. Our engineering team will respond within 1 business day.',
  });
});

const listEnquiries = asyncHandler(async (req, res) => {
  const { items, meta } = await enquiryService.listEnquiries(req.query);
  sendSuccess(res, { data: items, meta, message: 'Enquiries retrieved' });
});

const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.updateEnquiryStatus(req.params.id, req.body.status);
  sendSuccess(res, { data: enquiry, message: 'Enquiry status updated' });
});

module.exports = {
  createEnquiry,
  listEnquiries,
  updateEnquiryStatus,
};
