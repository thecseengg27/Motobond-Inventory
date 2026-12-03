const mongoose = require('mongoose');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Roll = require('../models/Roll');
const Purchase = require('../models/Purchase');
const StockTransaction = require('../models/StockTransaction');
const Counter = require('../models/Counter');
const { formatRollId } = require('../models/Counter');
const { withOptionalTransaction } = require('../config/db');
const AppError = require('../utils/AppError');

function round2(n) {
  return Math.round(Number(n) * 100) / 100;
}

/**
 * Receive N rolls of a product from a vendor.
 * Creates 1 Purchase document, N individual Roll documents (unique sequential rollIds),
 * and N RECEIPT StockTransaction entries (one per roll for 1-to-1 ledger reconciliation).
 */
async function receiveStock(payload) {
  const {
    productId,
    vendorId,
    rollsReceived,
    lengthPerRoll,
    purchasePricePerMetre,
    invoiceNumber,
    purchaseDate,
    notes = '',
    performedBy = 'Warehouse Staff',
    portal = 'employee',
  } = payload;

  const [product, vendor] = await Promise.all([
    Product.findById(productId).lean(),
    Vendor.findById(vendorId).lean(),
  ]);

  if (!product) {
    throw new AppError('Selected product was not found.', 404, { productId: 'Product not found' });
  }
  if (!product.isActive) {
    throw new AppError('Cannot receive stock for a deactivated product.', 400, {
      productId: 'Product is deactivated. Reactivate it in Admin Portal first.',
    });
  }
  if (!vendor) {
    throw new AppError('Selected vendor was not found.', 404, { vendorId: 'Vendor not found' });
  }
  if (!vendor.isActive) {
    throw new AppError('Cannot receive stock from a deactivated vendor.', 400, {
      vendorId: 'Vendor is deactivated.',
    });
  }

  const effectiveDate = purchaseDate ? new Date(purchaseDate) : new Date();
  const totalLength = round2(rollsReceived * lengthPerRoll);
  const totalCost = round2(totalLength * purchasePricePerMetre);

  return withOptionalTransaction(async (session) => {
    const seqBatch = await Counter.nextSequenceBatch('roll', rollsReceived, session);

    const purchaseId = new mongoose.Types.ObjectId();
    const rollDocs = [];
    const rollIds = [];

    for (let i = 0; i < rollsReceived; i += 1) {
      const seq = seqBatch.startSeq + i;
      const rollId = formatRollId(product.sku, effectiveDate, seq);
      const rollObjectId = new mongoose.Types.ObjectId();
      rollIds.push(rollObjectId);

      rollDocs.push({
        _id: rollObjectId,
        rollId,
        product: product._id,
        vendor: vendor._id,
        purchase: purchaseId,
        originalLength: round2(lengthPerRoll),
        remainingLength: round2(lengthPerRoll),
        status: 'available',
        receivedAt: effectiveDate,
        unitCost: round2(purchasePricePerMetre),
      });
    }

    const purchaseDoc = {
      _id: purchaseId,
      product: product._id,
      vendor: vendor._id,
      rollsReceived,
      lengthPerRoll: round2(lengthPerRoll),
      totalLength,
      purchasePricePerMetre: round2(purchasePricePerMetre),
      totalCost,
      invoiceNumber: invoiceNumber.trim(),
      purchaseDate: effectiveDate,
      notes,
      rolls: rollIds,
    };

    const txDocs = rollDocs.map((r) => ({
      type: 'RECEIPT',
      product: product._id,
      roll: r._id,
      rollId: r.rollId,
      vendor: vendor._id,
      purchase: purchaseId,
      quantityMetres: r.originalLength,
      lengthBefore: 0,
      lengthAfter: r.remainingLength,
      reason: notes || `Stock receipt (${rollsReceived} rolls x ${lengthPerRoll} m)`,
      referenceNumber: invoiceNumber.trim(),
      performedBy,
      portal,
      createdAt: effectiveDate,
    }));

    const opts = session ? { session } : {};
    let createdPurchase = false;
    let createdRolls = false;

    try {
      await Purchase.create([purchaseDoc], opts);
      createdPurchase = true;
      await Roll.insertMany(rollDocs, opts);
      createdRolls = true;
      await StockTransaction.insertMany(txDocs, opts);
    } catch (err) {
      // Compensating cleanup on standalone MongoDB when no replica set transaction is active
      if (!session) {
        if (createdRolls) {
          await Roll.deleteMany({ _id: { $in: rollIds } }).catch(() => {});
        }
        if (createdPurchase) {
          await Purchase.deleteOne({ _id: purchaseId }).catch(() => {});
        }
      }
      throw err;
    }

    return {
      purchase: purchaseDoc,
      rolls: rollDocs,
      generatedRollIds: rollDocs.map((r) => r.rollId),
    };
  });
}

/**
 * Cut a specific length from a specific roll using an atomic conditional update
 * so concurrent requests can never oversell a roll.
 */
async function cutStock(payload) {
  const {
    productId,
    rollId,
    cutLength,
    referenceNumber = '',
    notes = '',
    performedBy = 'Warehouse Staff',
    portal = 'employee',
  } = payload;

  const cleanCut = round2(cutLength);
  if (cleanCut <= 0) {
    throw new AppError('Cut length must be greater than 0.', 422, {
      cutLength: 'Cut length must be greater than 0.',
    });
  }

  const product = await Product.findById(productId).lean();
  if (!product) {
    throw new AppError('Product not found.', 404, { productId: 'Product not found' });
  }
  if (!product.isActive) {
    throw new AppError('Cannot cut stock from a deactivated product.', 400, {
      productId: 'Product is deactivated.',
    });
  }

  const rollQuery = mongoose.isValidObjectId(rollId)
    ? { _id: rollId, product: product._id }
    : { rollId: String(rollId).toUpperCase().trim(), product: product._id };

  const existingRoll = await Roll.findOne(rollQuery).lean();
  if (!existingRoll) {
    throw new AppError('Selected roll was not found for this product.', 404, {
      rollId: 'Roll not found for the selected product.',
    });
  }
  if (existingRoll.status === 'damaged') {
    throw new AppError('Cannot cut from a damaged roll.', 400, {
      rollId: `Roll ${existingRoll.rollId} is marked damaged and cannot be cut.`,
    });
  }
  if (existingRoll.status === 'depleted' || existingRoll.remainingLength <= 0) {
    throw new AppError('Cannot cut from a depleted roll.', 400, {
      rollId: `Roll ${existingRoll.rollId} is already depleted.`,
    });
  }
  if (cleanCut > existingRoll.remainingLength) {
    throw new AppError(
      `Requested cut (${cleanCut} m) exceeds remaining roll length (${existingRoll.remainingLength} m).`,
      400,
      {
        cutLength: `Cannot exceed available roll length (${existingRoll.remainingLength} m).`,
      }
    );
  }

  return withOptionalTransaction(async (session) => {
    const opts = session ? { session, new: false } : { new: false };

    // Atomic conditional decrement guarantees no oversell under concurrent cuts
    const preUpdateRoll = await Roll.findOneAndUpdate(
      {
        _id: existingRoll._id,
        product: product._id,
        status: 'available',
        remainingLength: { $gte: cleanCut },
      },
      {
        $inc: { remainingLength: -cleanCut },
      },
      opts
    );

    if (!preUpdateRoll) {
      throw new AppError(
        'Insufficient remaining roll length or roll status changed concurrently. Please refresh and try again.',
        409,
        { cutLength: 'Roll length changed concurrently or is no longer available.' }
      );
    }

    const lengthBefore = round2(preUpdateRoll.remainingLength);
    const lengthAfter = Math.max(0, round2(lengthBefore - cleanCut));
    const nextStatus = lengthAfter <= 0.0001 ? 'depleted' : 'available';
    const normalizedAfter = nextStatus === 'depleted' ? 0 : lengthAfter;

    // Normalize floating-point rounding and mark depleted when remaining reaches 0
    const updatedRoll = await Roll.findByIdAndUpdate(
      preUpdateRoll._id,
      {
        $set: {
          remainingLength: normalizedAfter,
          status: nextStatus,
        },
      },
      { new: true, ...(session ? { session } : {}) }
    )
      .populate('product', 'name sku category')
      .populate('vendor', 'name')
      .lean();

    let transaction;
    try {
      const [createdTx] = await StockTransaction.create(
        [
          {
            type: 'CUT',
            product: product._id,
            roll: preUpdateRoll._id,
            rollId: preUpdateRoll.rollId,
            vendor: preUpdateRoll.vendor,
            purchase: preUpdateRoll.purchase,
            quantityMetres: cleanCut,
            lengthBefore,
            lengthAfter: normalizedAfter,
            reason: notes || `Cut ${cleanCut} m from ${preUpdateRoll.rollId}`,
            referenceNumber: referenceNumber.trim(),
            performedBy,
            portal,
            createdAt: new Date(),
          },
        ],
        session ? { session } : {}
      );
      transaction = createdTx;
    } catch (err) {
      // Compensating restore if ledger write fails on standalone MongoDB
      if (!session) {
        await Roll.findByIdAndUpdate(preUpdateRoll._id, {
          $set: {
            remainingLength: preUpdateRoll.remainingLength,
            status: preUpdateRoll.status,
          },
        }).catch(() => {});
      }
      throw err;
    }

    return {
      roll: updatedRoll,
      transaction,
    };
  });
}

/**
 * Mark an available roll as damaged/unusable, removing its remaining length from available inventory.
 */
async function markRollDamaged(rollIdOrObjectId, payload) {
  const { reason, performedBy = 'Admin', portal = 'admin' } = payload;

  const query = mongoose.isValidObjectId(rollIdOrObjectId)
    ? { _id: rollIdOrObjectId }
    : { rollId: String(rollIdOrObjectId).toUpperCase().trim() };

  const existingRoll = await Roll.findOne(query).lean();
  if (!existingRoll) {
    throw new AppError('Roll not found.', 404);
  }
  if (existingRoll.status === 'damaged') {
    throw new AppError('Roll is already marked as damaged.', 400);
  }
  if (existingRoll.status === 'depleted' || existingRoll.remainingLength <= 0) {
    throw new AppError('Cannot mark a depleted (0 m) roll as damaged.', 400);
  }

  return withOptionalTransaction(async (session) => {
    const preUpdate = await Roll.findOneAndUpdate(
      { _id: existingRoll._id, status: 'available' },
      {
        $set: {
          status: 'damaged',
          remainingLength: 0,
          damageNote: reason.trim(),
          damagedAt: new Date(),
        },
      },
      { new: false, ...(session ? { session } : {}) }
    );

    if (!preUpdate) {
      throw new AppError('Roll status changed concurrently.', 409);
    }

    const lengthBefore = round2(preUpdate.remainingLength);

    try {
      await StockTransaction.create(
        [
          {
            type: 'DAMAGE',
            product: preUpdate.product,
            roll: preUpdate._id,
            rollId: preUpdate.rollId,
            vendor: preUpdate.vendor,
            purchase: preUpdate.purchase,
            quantityMetres: lengthBefore,
            lengthBefore,
            lengthAfter: 0,
            reason: reason.trim(),
            referenceNumber: '',
            performedBy,
            portal,
            createdAt: new Date(),
          },
        ],
        session ? { session } : {}
      );
    } catch (err) {
      if (!session) {
        await Roll.findByIdAndUpdate(preUpdate._id, {
          $set: {
            status: preUpdate.status,
            remainingLength: preUpdate.remainingLength,
            damageNote: preUpdate.damageNote,
            damagedAt: preUpdate.damagedAt,
          },
        }).catch(() => {});
      }
      throw err;
    }

    return Roll.findById(preUpdate._id)
      .populate('product', 'name sku category')
      .populate('vendor', 'name')
      .lean();
  });
}

/**
 * Manual length adjustment (or restoring a damaged roll back into available stock).
 */
async function adjustRollLength(rollIdOrObjectId, payload) {
  const { newLength, reason, performedBy = 'Admin', portal = 'admin' } = payload;
  const cleanNewLength = round2(newLength);

  const query = mongoose.isValidObjectId(rollIdOrObjectId)
    ? { _id: rollIdOrObjectId }
    : { rollId: String(rollIdOrObjectId).toUpperCase().trim() };

  const existingRoll = await Roll.findOne(query).lean();
  if (!existingRoll) {
    throw new AppError('Roll not found.', 404);
  }

  const lengthBefore = round2(existingRoll.remainingLength);
  if (existingRoll.status !== 'damaged' && cleanNewLength === lengthBefore) {
    throw new AppError('New length matches the current remaining length.', 400, {
      newLength: 'Enter a length different from the current length.',
    });
  }

  const nextStatus = cleanNewLength > 0 ? 'available' : 'depleted';
  const nextOriginal = Math.max(existingRoll.originalLength, cleanNewLength);

  return withOptionalTransaction(async (session) => {
    const updateDoc = {
      remainingLength: cleanNewLength,
      originalLength: nextOriginal,
      status: nextStatus,
      damageNote: nextStatus === 'available' ? '' : existingRoll.damageNote,
      damagedAt: nextStatus === 'available' ? null : existingRoll.damagedAt,
    };

    const updated = await Roll.findByIdAndUpdate(
      existingRoll._id,
      { $set: updateDoc },
      { new: true, ...(session ? { session } : {}) }
    )
      .populate('product', 'name sku category')
      .populate('vendor', 'name')
      .lean();

    try {
      await StockTransaction.create(
        [
          {
            type: 'ADJUSTMENT',
            product: existingRoll.product,
            roll: existingRoll._id,
            rollId: existingRoll.rollId,
            vendor: existingRoll.vendor,
            purchase: existingRoll.purchase,
            quantityMetres: round2(Math.abs(cleanNewLength - lengthBefore)),
            lengthBefore,
            lengthAfter: cleanNewLength,
            reason:
              existingRoll.status === 'damaged' && cleanNewLength > 0
                ? `Restored from damaged: ${reason.trim()}`
                : reason.trim(),
            referenceNumber: '',
            performedBy,
            portal,
            createdAt: new Date(),
          },
        ],
        session ? { session } : {}
      );
    } catch (err) {
      if (!session) {
        await Roll.findByIdAndUpdate(existingRoll._id, {
          $set: {
            remainingLength: existingRoll.remainingLength,
            originalLength: existingRoll.originalLength,
            status: existingRoll.status,
            damageNote: existingRoll.damageNote,
            damagedAt: existingRoll.damagedAt,
          },
        }).catch(() => {});
      }
      throw err;
    }

    return updated;
  });
}

async function getProductRolls(productId, status = 'available') {
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID', 400);
  }
  const product = await Product.findById(productId).lean();
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const filter = { product: product._id };
  if (status && status !== 'all') {
    filter.status = status;
    if (status === 'available') {
      filter.remainingLength = { $gt: 0 };
    }
  }

  return Roll.find(filter)
    .populate('vendor', 'name contactPerson phone')
    .sort({ receivedAt: 1, rollId: 1 })
    .lean();
}

async function listRolls(query = {}) {
  const { search = '', status = 'all', productId = '', vendorId = '', page = 1, limit = 25 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Math.max(1, Number(limit) || 25));

  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (productId && mongoose.isValidObjectId(productId)) filter.product = productId;
  if (vendorId && mongoose.isValidObjectId(vendorId)) filter.vendor = vendorId;

  const trimmed = String(search || '').trim();
  if (trimmed) {
    const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingProducts = await Product.find({ $or: [{ name: regex }, { sku: regex }] })
      .select('_id')
      .lean();
    const productIds = matchingProducts.map((p) => p._id);
    filter.$or = [{ rollId: regex }, { product: { $in: productIds } }];
  }

  const [items, total] = await Promise.all([
    Roll.find(filter)
      .populate('product', 'name sku category brand width thickness')
      .populate('vendor', 'name')
      .sort({ receivedAt: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Roll.countDocuments(filter),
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

async function getRollByRollId(rollIdParam) {
  const clean = String(rollIdParam || '').trim();
  const query = mongoose.isValidObjectId(clean)
    ? { $or: [{ _id: clean }, { rollId: clean.toUpperCase() }] }
    : { rollId: clean.toUpperCase() };

  const roll = await Roll.findOne(query)
    .populate('product', 'name sku category brand width thickness standardRollLength sellingPrice')
    .populate('vendor', 'name contactPerson phone email')
    .populate('purchase', 'invoiceNumber purchaseDate purchasePricePerMetre')
    .lean();

  if (!roll) {
    throw new AppError('Roll not found', 404);
  }

  const history = await StockTransaction.find({ roll: roll._id })
    .populate('vendor', 'name')
    .sort({ createdAt: -1 })
    .lean();

  return {
    ...roll,
    history,
  };
}

async function listTransactions(query = {}) {
  const {
    type = 'all',
    productId = '',
    vendorId = '',
    rollId = '',
    search = '',
    startDate = '',
    endDate = '',
    page = 1,
    limit = 25,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Math.max(1, Number(limit) || 25));

  const filter = {};
  if (type && type !== 'all') filter.type = type.toUpperCase();
  if (productId && mongoose.isValidObjectId(productId)) filter.product = productId;
  if (vendorId && mongoose.isValidObjectId(vendorId)) filter.vendor = vendorId;
  if (rollId && String(rollId).trim()) {
    filter.rollId = new RegExp(
      String(rollId)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const trimmed = String(search || '').trim();
  if (trimmed) {
    const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingProducts = await Product.find({ $or: [{ name: regex }, { sku: regex }] })
      .select('_id')
      .lean();
    filter.$or = [
      { rollId: regex },
      { performedBy: regex },
      { referenceNumber: regex },
      { reason: regex },
      { product: { $in: matchingProducts.map((p) => p._id) } },
    ];
  }

  const [items, total] = await Promise.all([
    StockTransaction.find(filter)
      .populate('product', 'name sku category')
      .populate('vendor', 'name')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    StockTransaction.countDocuments(filter),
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

module.exports = {
  receiveStock,
  cutStock,
  markRollDamaged,
  adjustRollLength,
  getProductRolls,
  listRolls,
  getRollByRollId,
  listTransactions,
};
