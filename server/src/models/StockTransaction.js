const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['RECEIPT', 'CUT', 'ADJUSTMENT', 'DAMAGE'],
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roll',
      required: true,
    },
    rollId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      default: null,
    },
    purchase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      default: null,
    },
    // Always positive; direction is implied by `type` and `lengthBefore` -> `lengthAfter`
    quantityMetres: {
      type: Number,
      required: true,
      min: [0, 'Quantity must be non-negative'],
    },
    lengthBefore: {
      type: Number,
      required: true,
      min: [0, 'lengthBefore cannot be negative'],
    },
    lengthAfter: {
      type: Number,
      required: true,
      min: [0, 'lengthAfter cannot be negative'],
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    referenceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    performedBy: {
      type: String,
      trim: true,
      default: 'Warehouse Staff',
    },
    portal: {
      type: String,
      enum: ['employee', 'admin'],
      default: 'employee',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

// Enforce immutable audit ledger (only seed reset / test cleanup uses dropCollection or deleteMany bypass if needed)
function immutableError() {
  throw new Error('StockTransaction ledger is immutable and cannot be modified or deleted.');
}

stockTransactionSchema.pre('updateOne', immutableError);
stockTransactionSchema.pre('updateMany', immutableError);
stockTransactionSchema.pre('findOneAndUpdate', immutableError);
stockTransactionSchema.pre('findOneAndDelete', immutableError);
stockTransactionSchema.pre('deleteOne', immutableError);

stockTransactionSchema.index({ createdAt: -1 });
stockTransactionSchema.index({ type: 1, createdAt: -1 });
stockTransactionSchema.index({ product: 1, createdAt: -1 });
stockTransactionSchema.index({ vendor: 1, createdAt: -1 });
stockTransactionSchema.index({ rollId: 1, createdAt: -1 });

const StockTransaction = mongoose.model('StockTransaction', stockTransactionSchema);

module.exports = StockTransaction;
