const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [40, 'SKU cannot exceed 40 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand / manufacturer is required'],
      trim: true,
    },
    // Width in millimetres (mm)
    width: {
      type: Number,
      required: [true, 'Width (mm) is required'],
      min: [1, 'Width must be at least 1 mm'],
    },
    // Thickness in microns (um)
    thickness: {
      type: Number,
      required: [true, 'Thickness (microns) is required'],
      min: [1, 'Thickness must be at least 1 micron'],
    },
    // Standard roll length in metres (m)
    standardRollLength: {
      type: Number,
      required: [true, 'Standard roll length (m) is required'],
      min: [0.1, 'Standard roll length must be positive'],
    },
    // Purchase price in INR per metre
    purchasePrice: {
      type: Number,
      required: [true, 'Purchase price (INR/m) is required'],
      min: [0, 'Purchase price cannot be negative'],
    },
    // Selling price in INR per metre
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price (INR/m) is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    // Minimum stock threshold in metres (m)
    minStockLevel: {
      type: Number,
      required: [true, 'Minimum stock level (m) is required'],
      min: [0, 'Minimum stock level cannot be negative'],
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', sku: 'text', brand: 'text' });
productSchema.index({ isActive: 1, category: 1 });
productSchema.index({ isActive: 1, brand: 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
