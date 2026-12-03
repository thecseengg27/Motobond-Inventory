const mongoose = require('mongoose');

const rollSchema = new mongoose.Schema(
  {
    rollId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    purchase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      required: true,
    },
    originalLength: {
      type: Number,
      required: true,
      min: [0.01, 'Original length must be positive'],
    },
    remainingLength: {
      type: Number,
      required: true,
      min: [0, 'Remaining length cannot be negative'],
    },
    status: {
      type: String,
      enum: ['available', 'depleted', 'damaged'],
      default: 'available',
    },
    receivedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    // Unit cost per metre in INR at time of purchase
    unitCost: {
      type: Number,
      required: true,
      min: [0, 'Unit cost cannot be negative'],
    },
    damageNote: {
      type: String,
      trim: true,
      default: '',
    },
    damagedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

rollSchema.index({ product: 1, status: 1 });
rollSchema.index({ status: 1, remainingLength: 1 });
rollSchema.index({ vendor: 1 });
rollSchema.index({ purchase: 1 });

const Roll = mongoose.model('Roll', rollSchema);

module.exports = Roll;
