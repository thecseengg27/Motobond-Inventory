const { z } = require('zod');

const objectIdRegex = /^[a-f\d]{24}$/i;
const objectIdSchema = z.string().regex(objectIdRegex, 'Invalid ID format');

const notFarFutureDate = z.coerce
  .date({ invalid_type_error: 'Please enter a valid date' })
  .refine((d) => d.getTime() <= Date.now() + 24 * 60 * 60 * 1000, {
    message: 'Date cannot be in the future',
  });

const productCreateSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(160),
  sku: z
    .string()
    .trim()
    .min(2, 'SKU must be at least 2 characters')
    .max(40)
    .regex(/^[A-Za-z0-9-_]+$/, 'SKU can only contain letters, numbers, hyphens, and underscores')
    .transform((s) => s.toUpperCase()),
  category: z.string().trim().min(2, 'Category is required').max(80),
  brand: z.string().trim().min(1, 'Brand is required').max(80),
  width: z.coerce.number().positive('Width (mm) must be positive').max(2000),
  thickness: z.coerce.number().positive('Thickness (µm) must be positive').max(20000),
  standardRollLength: z.coerce
    .number()
    .positive('Standard roll length (m) must be positive')
    .max(5000),
  purchasePrice: z.coerce.number().min(0, 'Purchase price cannot be negative').max(1000000),
  sellingPrice: z.coerce.number().min(0, 'Selling price cannot be negative').max(1000000),
  minStockLevel: z.coerce.number().min(0, 'Minimum stock level cannot be negative').max(1000000),
  description: z.string().trim().max(600).optional().default(''),
});

const productUpdateSchema = productCreateSchema.partial();

const statusToggleSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive boolean is required' }),
});

const vendorCreateSchema = z.object({
  name: z.string().trim().min(2, 'Vendor name must be at least 2 characters').max(140),
  contactPerson: z.string().trim().max(100).optional().default(''),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .or(z.literal(''))
    .optional()
    .default(''),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{6,20}$/, 'Please enter a valid phone number')
    .or(z.literal(''))
    .optional()
    .default(''),
  address: z.string().trim().max(300).optional().default(''),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid 15-character GSTIN format')
    .or(z.literal(''))
    .optional()
    .default(''),
  notes: z.string().trim().max(500).optional().default(''),
});

const vendorUpdateSchema = vendorCreateSchema.partial();

const receiveStockSchema = z.object({
  productId: objectIdSchema,
  vendorId: objectIdSchema,
  rollsReceived: z.coerce
    .number()
    .int('Rolls received must be a whole number')
    .min(1, 'At least 1 roll is required')
    .max(500, 'Cannot receive more than 500 rolls in a single batch'),
  lengthPerRoll: z.coerce
    .number()
    .positive('Length per roll must be positive')
    .max(5000, 'Length per roll cannot exceed 5,000 m'),
  purchasePricePerMetre: z.coerce
    .number()
    .min(0, 'Purchase price cannot be negative')
    .max(1000000),
  invoiceNumber: z.string().trim().min(1, 'Invoice number is required').max(60),
  purchaseDate: notFarFutureDate.optional(),
  notes: z.string().trim().max(500).optional().default(''),
  performedBy: z.string().trim().min(1).max(80).optional().default('Warehouse Staff'),
  portal: z.enum(['employee', 'admin']).optional().default('employee'),
});

const cutStockSchema = z.object({
  productId: objectIdSchema,
  rollId: z.string().trim().min(1, 'Please select a roll'),
  cutLength: z.coerce.number().positive('Cut length must be greater than 0'),
  referenceNumber: z.string().trim().max(80).optional().default(''),
  notes: z.string().trim().max(500).optional().default(''),
  performedBy: z.string().trim().min(1, 'Employee name is required').max(80),
  portal: z.enum(['employee', 'admin']).optional().default('employee'),
});

const damageRollSchema = z.object({
  reason: z.string().trim().min(3, 'Please provide a reason (at least 3 characters)').max(400),
  performedBy: z.string().trim().min(1).max(80).optional().default('Admin'),
  portal: z.enum(['employee', 'admin']).optional().default('admin'),
});

const adjustRollSchema = z.object({
  newLength: z.coerce.number().min(0, 'New length cannot be negative').max(10000),
  reason: z.string().trim().min(3, 'Adjustment reason is required (at least 3 characters)').max(400),
  performedBy: z.string().trim().min(1).max(80).optional().default('Admin'),
  portal: z.enum(['employee', 'admin']).optional().default('admin'),
});

const enquiryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  company: z.string().trim().max(140).optional().default(''),
  email: z.string().trim().email('Please enter a valid work email'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{6,20}$/, 'Please enter a valid phone number')
    .or(z.literal(''))
    .optional()
    .default(''),
  productInterest: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
  // Honeypot anti-spam field (must stay empty)
  website: z.string().optional().default(''),
});

const enquiryStatusSchema = z.object({
  status: z.enum(['new', 'reviewed', 'contacted', 'closed']),
});

module.exports = {
  objectIdRegex,
  productCreateSchema,
  productUpdateSchema,
  statusToggleSchema,
  vendorCreateSchema,
  vendorUpdateSchema,
  receiveStockSchema,
  cutStockSchema,
  damageRollSchema,
  adjustRollSchema,
  enquiryCreateSchema,
  enquiryStatusSchema,
};
