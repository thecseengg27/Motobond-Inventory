const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const AppError = require('../utils/AppError');

async function createEnquiry(payload) {
  // Honeypot anti-spam check: silently accept without storing if bot filled hidden field
  if (payload.website && payload.website.trim().length > 0) {
    return {
      accepted: true,
      spamFiltered: true,
    };
  }

  const enquiry = await Enquiry.create({
    name: payload.name,
    company: payload.company,
    email: payload.email,
    phone: payload.phone,
    productInterest: payload.productInterest,
    message: payload.message,
  });

  return enquiry.toObject();
}

async function listEnquiries(query = {}) {
  const { status = 'all', page = 1, limit = 20 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Enquiry.countDocuments(filter),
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

async function updateEnquiryStatus(id, status) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid enquiry ID', 400);
  }
  const updated = await Enquiry.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new AppError('Enquiry not found', 404);
  }
  return updated;
}

module.exports = {
  createEnquiry,
  listEnquiries,
  updateEnquiryStatus,
};
