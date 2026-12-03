const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema(
  {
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
    rollsReceived: {
      type: Number,
      required: true,
      min: [1, 'At least 1 roll must be received'],
    },
    lengthPerRoll: {
      type: Number,
      required: true,
      min: [0.01, 'Length per roll must be positive'],
    },
    totalLength: {
      type: Number,
      required: true,
      min: [0.01, 'Total length must be positive'],
    },
    purchasePricePerMetre: {
      type: Number,
      required: true,
      min: [0, 'Purchase price per metre cannot be negative'],
    },
    totalCost: {
      type: Number,
      required: true,
      min: [0, 'Total cost cannot be negative'],
    },
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      trim: true,
    },
    purchaseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    rolls: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Roll',
      },
    ],
  },
  { timestamps: true }
);

purchaseSchema.index({ vendor: 1, purchaseDate: -1 });
purchaseSchema.index({ product: 1, purchaseDate: -1 });
purchaseSchema.index({ purchaseDate: -1 });

const Purchase = mongoose.model('Purchase', purchaseSchema);

module.exports = Purchase;
