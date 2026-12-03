const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Purchase = require('../models/Purchase');
const Roll = require('../models/Roll');
const StockTransaction = require('../models/StockTransaction');
const Enquiry = require('../models/Enquiry');
const Counter = require('../models/Counter');
const { formatRollId } = require('../models/Counter');

const SEED_DATA_DIR = path.resolve(__dirname, 'data');

const CATEGORIES = [
  { name: 'Double-Sided Foam', code: 'DSF', widths: [12, 19, 25, 38, 50], thicknesses: [800, 1000, 1500, 2000], lengths: [25, 33, 50], baseCost: [42, 115] },
  { name: 'VHB Acrylic', code: 'VHB', widths: [9, 12, 19, 25, 50], thicknesses: [500, 800, 1100, 1600], lengths: [33, 50], baseCost: [110, 320] },
  { name: 'Masking', code: 'MSK', widths: [18, 24, 36, 48, 72], thicknesses: [130, 150, 175], lengths: [50, 66], baseCost: [16, 45] },
  { name: 'Reflective', code: 'RFL', widths: [25, 50, 75, 100], thicknesses: [220, 350, 450], lengths: [25, 50], baseCost: [95, 240] },
  { name: 'Vinyl Branding', code: 'VNL', widths: [12, 25, 50, 75, 100], thicknesses: [75, 100, 125], lengths: [50, 100], baseCost: [48, 130] },
  { name: 'PET', code: 'PET', widths: [12, 19, 25, 38, 50], thicknesses: [50, 75, 125, 200], lengths: [50, 66, 100], baseCost: [35, 95] },
  { name: 'Aluminium Foil', code: 'ALF', widths: [25, 48, 50, 75, 100], thicknesses: [60, 85, 120], lengths: [50, 66], baseCost: [52, 145] },
  { name: 'Kapton / Polyimide', code: 'KPT', widths: [6, 12, 19, 25, 50], thicknesses: [50, 65, 90], lengths: [33, 50], baseCost: [160, 410] },
  { name: 'Cloth & Harness', code: 'CLT', widths: [15, 19, 25, 38, 50], thicknesses: [250, 300, 450], lengths: [25, 50], baseCost: [45, 120] },
  { name: 'Transfer Tape', code: 'TRF', widths: [12, 19, 25, 50], thicknesses: [50, 75, 130], lengths: [50, 66], baseCost: [62, 155] },
  { name: 'Anti-Slip', code: 'ASL', widths: [25, 50, 75, 100], thicknesses: [750, 900], lengths: [10, 25], baseCost: [85, 210] },
  { name: 'Gasket & Sealing', code: 'GSK', widths: [12, 19, 25, 38, 50], thicknesses: [1000, 1500, 2000], lengths: [10, 25, 33], baseCost: [68, 185] },
  { name: 'Protective Film', code: 'PRF', widths: [25, 50, 75, 100], thicknesses: [50, 75, 100], lengths: [50, 100], baseCost: [22, 65] },
  { name: 'Die-Cut & Emblem', code: 'DCE', widths: [12, 19, 25, 30, 50], thicknesses: [400, 800, 1100], lengths: [33, 50], baseCost: [90, 260] },
];

const BRANDS = [
  'Motobond Pro',
  '3M Industrial',
  'Tesa Automotive',
  'Nitto Denko',
  'Avery Dennison',
  'Scapa Automotive',
  'Lohmann Bonding',
  'Saint-Gobain',
  'Berry Global',
  'Intertape Polymer',
];

const SERIES_DESCRIPTORS = [
  'High-Tack OEM Trim',
  'Weatherproof Exterior Mount',
  'High-Temp Paint Booth Grade',
  'NVH Acoustic Damping',
  'Low-VOC Cabin Interior',
  'Structural Chassis Bond',
  'EV Battery Thermal Shield',
  'Bumper & Garnish Mounting',
  'Headlamp Perimeter Seal',
  'Emblem & Badging Grade',
  'Wire Harness Abrasion Wrap',
  'Pillar Blackout & Decal',
  'Instrument Cluster Shield',
  'Heavy-Duty Moulding Core',
  'UV-Stabilised Weatherstrip',
  'Flame-Retardant Underhood',
];

const EMPLOYEES = [
  'Rajesh Kulkarni',
  'Priya Nair',
  'Arjun Deshmukh',
  'Kavita Sharma',
  'Vikram Patel',
  'Suresh Babu',
  'Ananya Iyer',
  'Deepak Verma',
];

const VENDORS_DATA = [
  {
    name: 'Bharat Adhesive Polymers Pvt. Ltd.',
    contactPerson: 'Manoj Tiwari',
    email: 'sales@bharatpolymers.in',
    phone: '+91 20 2712 4401',
    address: 'Plot E-42, MIDC Bhosari, Pune, Maharashtra 411026',
    gstin: '27AAACB4821M1Z5',
    notes: 'Primary supplier for VHB Acrylic and Double-Sided Foam rolls.',
  },
  {
    name: 'Deccan Industrial Tapes & Films',
    contactPerson: 'Srinivas Rao',
    email: 'orders@deccantapes.in',
    phone: '+91 44 2681 9034',
    address: 'No. 18, Ambattur Industrial Estate, Chennai, Tamil Nadu 600058',
    gstin: '33AABCD8921K1Z2',
    notes: 'South zone hub for PET, Transfer, and Protective film stock.',
  },
  {
    name: 'Shivalik Coating & Slitting Co.',
    contactPerson: 'Harpreet Singh',
    email: 'dispatch@shivalikcoatings.in',
    phone: '+91 124 410 8820',
    address: 'Sector 7, IMT Manesar, Gurugram, Haryana 122050',
    gstin: '06AABCS6712N1Z9',
    notes: 'Fast lead-time NCR vendor for Masking and Cloth harness tapes.',
  },
  {
    name: 'Kaveri Bonding Solutions LLP',
    contactPerson: 'Meenakshi Sundaram',
    email: 'supply@kaveribonding.in',
    phone: '+91 80 2839 5510',
    address: 'Peenya Industrial Area Phase II, Bengaluru, Karnataka 560058',
    gstin: '29AAKFK3129L1Z4',
    notes: 'Specialised in Kapton/Polyimide and EV thermal barrier tapes.',
  },
  {
    name: 'Sabarmati Elastomers & Foams',
    contactPerson: 'Nikhil Mehta',
    email: 'procurement@sabarmatifoams.in',
    phone: '+91 79 2297 3318',
    address: 'GIDC Vatva Phase IV, Ahmedabad, Gujarat 382445',
    gstin: '24AADCS9904P1Z8',
    notes: 'Gasket, EPDM sealing, and NVH foam tape supplier.',
  },
  {
    name: 'Sahyadri Reflective & Graphics',
    contactPerson: 'Pallavi Joshi',
    email: 'b2b@sahyadrigraphics.in',
    phone: '+91 253 238 4112',
    address: 'MIDC Satpur, Nashik, Maharashtra 422007',
    gstin: '27AABCS5489E1Z1',
    notes: 'AIS-090 certified reflective and cast vinyl branding rolls.',
  },
  {
    name: 'Coromandel Foil & Thermal Works',
    contactPerson: 'Karthik Subramanian',
    email: 'trade@coromandelfoil.in',
    phone: '+91 44 2716 7740',
    address: 'SIPCOT Industrial Park, Sriperumbudur, Tamil Nadu 602105',
    gstin: '33AAFCC2108R1Z7',
    notes: 'Aluminium foil and high-temperature engine bay shielding tapes.',
  },
  {
    name: 'Aravalli Precision Converters',
    contactPerson: 'Rohit Bansal',
    email: 'hello@aravalliconverters.in',
    phone: '+91 129 405 1190',
    address: 'DLF Industrial Area, Faridabad, Haryana 121003',
    gstin: '06AAECA7810C1Z3',
    notes: 'Precision-slit die-cut and emblem mounting tape partner.',
  },
  {
    name: 'Narmada Acrylic Technologies',
    contactPerson: 'Sneha Desai',
    email: 'accounts@narmadaacrylic.in',
    phone: '+91 265 264 9821',
    address: 'Makarpura GIDC, Vadodara, Gujarat 390010',
    gstin: '24AAACN3409H1Z6',
    notes: 'Bulk acrylic transfer and clear structural bonding tapes.',
  },
  {
    name: 'Hosur Auto Materials Syndicate',
    contactPerson: 'Prakash Gowda',
    email: 'orders@hosurautomaterials.in',
    phone: '+91 4344 276 540',
    address: 'SIPCOT Phase II, Hosur, Tamil Nadu 635109',
    gstin: '33AABCH6201D1Z5',
    notes: 'Two-wheeler & passenger vehicle OEM decal and masking stockist.',
  },
  {
    name: 'Subarnarekha Industrial Coatings',
    contactPerson: 'Amitabh Roy',
    email: 'sales@subarnarekhacoatings.in',
    phone: '+91 657 240 6190',
    address: 'Adityapur Industrial Area, Jamshedpur, Jharkhand 831013',
    gstin: '20AABCS4198F1Z2',
    notes: 'Commercial vehicle anti-slip and heavy chassis tape supplier.',
  },
  {
    name: 'Saurashtra Polymer & Film Mart',
    contactPerson: 'Jayesh Parmar',
    email: 'info@saurashtrapolymers.in',
    phone: '+91 281 236 8045',
    address: 'Metoda GIDC, Rajkot, Gujarat 360021',
    gstin: '24AADFS8812G1Z9',
    notes: 'Surface protective films and general-purpose masking supplier.',
  },
];

// Simple deterministic PRNG (Mulberry32) so seed runs are reproducible
function createRng(seedValue = 20261202) {
  let a = seedValue;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function daysAgo(days, hourOffset = 10) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hourOffset, Math.floor((days * 17) % 55), 0, 0);
  return d;
}

function afterDate(baseDate, addDays, hourOffset = 14) {
  const target = new Date(baseDate.getTime() + addDays * 24 * 60 * 60 * 1000);
  target.setUTCHours(hourOffset, (addDays * 13) % 50, 0, 0);
  const maxNow = new Date(Date.now() - 15 * 60 * 1000);
  return target > maxNow ? maxNow : target;
}

async function exportSeedJsonDump() {
  fs.mkdirSync(SEED_DATA_DIR, { recursive: true });
  const [products, vendors, purchases, rolls, stocktransactions, enquiries, counters] =
    await Promise.all([
      Product.find({}).lean(),
      Vendor.find({}).lean(),
      Purchase.find({}).lean(),
      Roll.find({}).lean(),
      StockTransaction.find({}).lean(),
      Enquiry.find({}).lean(),
      Counter.find({}).lean(),
    ]);

  const files = {
    'products.json': products,
    'vendors.json': vendors,
    'purchases.json': purchases,
    'rolls.json': rolls,
    'stocktransactions.json': stocktransactions,
    'enquiries.json': enquiries,
    'counters.json': counters,
  };

  for (const [filename, docs] of Object.entries(files)) {
    fs.writeFileSync(path.join(SEED_DATA_DIR, filename), JSON.stringify(docs, null, 2));
  }
  return Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.length]));
}

async function verifyReconciliation() {
  const rolls = await Roll.find({}).lean();
  const transactions = await StockTransaction.find({}).sort({ createdAt: 1, _id: 1 }).lean();

  const txByRoll = new Map();
  for (const tx of transactions) {
    const key = String(tx.roll);
    if (!txByRoll.has(key)) txByRoll.set(key, []);
    txByRoll.get(key).push(tx);
  }

  for (const roll of rolls) {
    const rollTxs = txByRoll.get(String(roll._id)) || [];
    if (rollTxs.length === 0) {
      throw new Error(`Reconciliation failed: Roll ${roll.rollId} has no ledger transactions.`);
    }
    const lastTx = rollTxs[rollTxs.length - 1];
    const expectedLength = roll.status === 'damaged' ? 0 : round2(roll.remainingLength);
    if (Math.abs(lastTx.lengthAfter - expectedLength) > 0.01) {
      throw new Error(
        `Reconciliation mismatch on ${roll.rollId}: roll=${expectedLength}, lastTx.lengthAfter=${lastTx.lengthAfter}`
      );
    }

    let running = 0;
    for (const tx of rollTxs) {
      if (tx.type === 'RECEIPT') running = round2(running + tx.quantityMetres);
      else if (tx.type === 'CUT' || tx.type === 'DAMAGE') running = round2(running - tx.quantityMetres);
      else if (tx.type === 'ADJUSTMENT') running = round2(tx.lengthAfter);
    }
    if (Math.abs(running - expectedLength) > 0.01) {
      throw new Error(
        `Ledger delta mismatch on ${roll.rollId}: running=${running}, expected=${expectedLength}`
      );
    }
  }
}

async function seedDatabase({ reset = false, quiet = false } = {}) {
  const rng = createRng(20261202);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  const existingCount = await Product.countDocuments({});
  if (existingCount > 0 && !reset) {
    if (!quiet) {
      console.log(`[Seed] Database already has ${existingCount} products. Skipping (use --reset to overwrite).`);
    }
    return { skipped: true, products: existingCount };
  }

  if (reset) {
    await Promise.all([
      Product.deleteMany({}),
      Vendor.deleteMany({}),
      Purchase.deleteMany({}),
      Roll.deleteMany({}),
      StockTransaction.collection.deleteMany({}),
      Enquiry.deleteMany({}),
      Counter.deleteMany({}),
    ]);
  }

  const vendors = await Vendor.insertMany(
    VENDORS_DATA.map((v) => ({ ...v, isActive: true }))
  );

  // Build 216 distinct automotive adhesive tape products across 14 categories & 10 brands
  const productPayloads = [];
  let skuCounter = 1;

  for (let i = 0; i < 216; i += 1) {
    const cat = CATEGORIES[i % CATEGORIES.length];
    const brand = BRANDS[(i + Math.floor(i / CATEGORIES.length)) % BRANDS.length];
    const descriptor = SERIES_DESCRIPTORS[(i * 3 + Math.floor(i / 7)) % SERIES_DESCRIPTORS.length];
    const width = cat.widths[(i + Math.floor(i / 3)) % cat.widths.length];
    const thickness = cat.thicknesses[(i + Math.floor(i / 5)) % cat.thicknesses.length];
    const standardRollLength = cat.lengths[i % cat.lengths.length];

    const costRange = cat.baseCost[1] - cat.baseCost[0];
    const widthFactor = 0.65 + (width / 50) * 0.45;
    const purchasePrice = round2((cat.baseCost[0] + rng() * costRange) * widthFactor);
    const sellingPrice = round2(purchasePrice * (1.28 + rng() * 0.18));

    const sku = `MB-${cat.code}-${String(skuCounter).padStart(4, '0')}`;
    skuCounter += 1;

    // Set minStockLevel between 2x and 5x standard roll length
    const minStockLevel = round2(standardRollLength * (2 + Math.floor(rng() * 4)));

    productPayloads.push({
      name: `${brand} ${descriptor} ${cat.name} Tape ${width}mm`,
      sku,
      category: cat.name,
      brand,
      width,
      thickness,
      standardRollLength,
      purchasePrice,
      sellingPrice,
      minStockLevel,
      description: `Automotive-grade ${cat.name.toLowerCase()} tape (${width} mm × ${thickness} µm) engineered for ${descriptor.toLowerCase()} applications.`,
      isActive: i < 212, // Keep 4 inactive products to demonstrate reactivation flow
    });
  }

  const products = await Product.insertMany(productPayloads);

  // Assign stock profiles:
  // Indices 0..11   (12 products): Out of stock (0 m available, some depleted/damaged history)
  // Indices 12..29  (18 products): Low stock (< minStockLevel)
  // Indices 30..211 (182 products): Healthy stock (multi-vendor on first 50 products)
  // Indices 212..215 (4 inactive products): No active stock
  const purchaseDocs = [];
  const rollDocs = [];
  const txDocs = [];
  let rollSeq = 0;
  let invoiceSeq = 1041;

  for (let pIdx = 0; pIdx < products.length; pIdx += 1) {
    const product = products[pIdx];
    if (!product.isActive) continue;

    // Leave first 5 products with zero purchases (never stocked) and 6..11 depleted/damaged
    if (pIdx < 5) continue;

    const isOutProfile = pIdx >= 5 && pIdx < 12;
    const isLowProfile = pIdx >= 12 && pIdx < 30;
    const isMultiVendor = pIdx >= 30 && pIdx < 85;

    const batchCount = isMultiVendor ? 2 : 1;

    for (let b = 0; b < batchCount; b += 1) {
      const vendor = vendors[(pIdx + b * 3) % vendors.length];
      const daysBack = 5 + Math.floor(rng() * 68);
      const purchaseDate = daysAgo(daysBack, 9 + (b * 2));
      const rollsInBatch = isOutProfile
        ? 1
        : isLowProfile
        ? 1
        : 2 + Math.floor(rng() * 2);

      const lengthPerRoll = product.standardRollLength;
      const unitCost = round2(product.purchasePrice * (b === 0 ? 1 : 0.96 + rng() * 0.08));
      const purchaseId = new mongoose.Types.ObjectId();
      const invoiceNumber = `INV-MB-${String(invoiceSeq).padStart(5, '0')}`;
      invoiceSeq += 1;

      const batchRollIds = [];

      for (let r = 0; r < rollsInBatch; r += 1) {
        rollSeq += 1;
        const rollObjectId = new mongoose.Types.ObjectId();
        const rollId = formatRollId(product.sku, purchaseDate, rollSeq);
        batchRollIds.push(rollObjectId);

        let remaining = lengthPerRoll;
        let status = 'available';
        let damageNote = '';
        let damagedAt = null;

        txDocs.push({
          type: 'RECEIPT',
          product: product._id,
          roll: rollObjectId,
          rollId,
          vendor: vendor._id,
          purchase: purchaseId,
          quantityMetres: lengthPerRoll,
          lengthBefore: 0,
          lengthAfter: lengthPerRoll,
          reason: `Bulk stock receipt (${invoiceNumber})`,
          referenceNumber: invoiceNumber,
          performedBy: pick(EMPLOYEES),
          portal: r % 3 === 0 ? 'admin' : 'employee',
          createdAt: purchaseDate,
        });

        if (isOutProfile) {
          if (pIdx % 2 === 0) {
            // Cut all the way to 0 -> depleted
            const cut1 = round2(lengthPerRoll * 0.6);
            const cut2 = round2(lengthPerRoll - cut1);
            const d1 = afterDate(purchaseDate, 1, 14);
            const d2 = afterDate(purchaseDate, 2, 16);

            txDocs.push({
              type: 'CUT',
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: vendor._id,
              purchase: purchaseId,
              quantityMetres: cut1,
              lengthBefore: remaining,
              lengthAfter: round2(remaining - cut1),
              reason: 'OEM bumper garnish batch cut',
              referenceNumber: `WO-2611-${200 + pIdx}`,
              performedBy: pick(EMPLOYEES),
              portal: 'employee',
              createdAt: d1,
            });
            remaining = round2(remaining - cut1);

            txDocs.push({
              type: 'CUT',
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: vendor._id,
              purchase: purchaseId,
              quantityMetres: cut2,
              lengthBefore: remaining,
              lengthAfter: 0,
              reason: 'Final shift slitting completion',
              referenceNumber: `WO-2611-${300 + pIdx}`,
              performedBy: pick(EMPLOYEES),
              portal: 'employee',
              createdAt: d2,
            });
            remaining = 0;
            status = 'depleted';
          } else {
            // Marked damaged
            const dDam = afterDate(purchaseDate, 1, 11);
            damageNote = 'Edge adhesive contamination during transit';
            damagedAt = dDam;
            txDocs.push({
              type: 'DAMAGE',
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: vendor._id,
              purchase: purchaseId,
              quantityMetres: remaining,
              lengthBefore: remaining,
              lengthAfter: 0,
              reason: damageNote,
              referenceNumber: '',
              performedBy: 'Kavita Sharma',
              portal: 'admin',
              createdAt: dDam,
            });
            remaining = 0;
            status = 'damaged';
          }
        } else if (isLowProfile) {
          // Cut enough to drop clearly below minStockLevel while leaving > 0
          const targetRemaining = round2(Math.max(4, product.minStockLevel * (0.25 + rng() * 0.45)));
          const clampedTarget = Math.min(targetRemaining, round2(lengthPerRoll * 0.65));
          const cutAmt = round2(lengthPerRoll - clampedTarget);
          if (cutAmt > 1) {
            const cutDate = afterDate(purchaseDate, 2, 15);
            txDocs.push({
              type: 'CUT',
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: vendor._id,
              purchase: purchaseId,
              quantityMetres: cutAmt,
              lengthBefore: remaining,
              lengthAfter: round2(remaining - cutAmt),
              reason: 'Tier-1 assembly line dispatch',
              referenceNumber: `WO-2611-${400 + pIdx}`,
              performedBy: pick(EMPLOYEES),
              portal: 'employee',
              createdAt: cutDate,
            });
            remaining = round2(remaining - cutAmt);
          }
        } else {
          // Healthy products: partial cuts on ~55% of rolls, occasional adjustment or damage on spare roll
          if (r === 0 && pIdx % 4 === 0) {
            const cut1 = round2(lengthPerRoll * (0.2 + rng() * 0.35));
            const cutDate = afterDate(purchaseDate, 1, 13);
            txDocs.push({
              type: 'CUT',
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: vendor._id,
              purchase: purchaseId,
              quantityMetres: cut1,
              lengthBefore: remaining,
              lengthAfter: round2(remaining - cut1),
              reason: 'Tier-1 OEM badge & trim application',
              referenceNumber: `WO-2611-${500 + pIdx}`,
              performedBy: pick(EMPLOYEES),
              portal: 'employee',
              createdAt: cutDate,
            });
            remaining = round2(remaining - cut1);

            // Occasional physical audit adjustment
            if (pIdx % 20 === 0) {
              const adjusted = round2(Math.max(2, remaining - 1.5));
              txDocs.push({
                type: 'ADJUSTMENT',
                product: product._id,
                roll: rollObjectId,
                rollId,
                vendor: vendor._id,
                purchase: purchaseId,
                quantityMetres: round2(Math.abs(adjusted - remaining)),
                lengthBefore: remaining,
                lengthAfter: adjusted,
                reason: 'Cycle count laser length re-measurement',
                referenceNumber: `AUD-${pIdx}`,
                performedBy: 'Rajesh Kulkarni',
                portal: 'admin',
                createdAt: afterDate(purchaseDate, 2, 17),
              });
              remaining = adjusted;
            }
          } else if (r === rollsInBatch - 1 && rollsInBatch >= 3 && pIdx % 35 === 0) {
            // A few damaged rolls inside healthy products
            damageNote = 'Core crushed during forklift unloading';
            damagedAt = afterDate(purchaseDate, 1, 12);
            txDocs.push({
              type: 'DAMAGE',
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: vendor._id,
              purchase: purchaseId,
              quantityMetres: remaining,
              lengthBefore: remaining,
              lengthAfter: 0,
              reason: damageNote,
              referenceNumber: '',
              performedBy: 'Arjun Deshmukh',
              portal: 'admin',
              createdAt: damagedAt,
            });
            remaining = 0;
            status = 'damaged';
          }
        }

        rollDocs.push({
          _id: rollObjectId,
          rollId,
          product: product._id,
          vendor: vendor._id,
          purchase: purchaseId,
          originalLength: lengthPerRoll,
          remainingLength: remaining,
          status,
          receivedAt: purchaseDate,
          unitCost,
          damageNote,
          damagedAt,
        });
      }

      const totalLength = round2(rollsInBatch * lengthPerRoll);
      purchaseDocs.push({
        _id: purchaseId,
        product: product._id,
        vendor: vendor._id,
        rollsReceived: rollsInBatch,
        lengthPerRoll,
        totalLength,
        purchasePricePerMetre: unitCost,
        totalCost: round2(totalLength * unitCost),
        invoiceNumber,
        purchaseDate,
        notes: `Seeded procurement batch from ${vendor.name}`,
        rolls: batchRollIds,
      });
    }
  }

  // Insert in chunks to keep memory/time snappy
  await Counter.create({ _id: 'roll', seq: rollSeq });
  await Purchase.insertMany(purchaseDocs);
  await Roll.insertMany(rollDocs);
  await StockTransaction.insertMany(txDocs);

  const sampleEnquiries = [
    {
      name: 'Siddharth Menon',
      company: 'Apex Auto Components India Ltd.',
      email: 's.menon@apexautocomponents.in',
      phone: '+91 98201 44512',
      productInterest: 'VHB Acrylic',
      message: 'We require 25mm x 1100um VHB acrylic tape rolls for exterior body side moulding on our SUV platform. Please share bulk pricing for 15,000 metres/quarter.',
      status: 'new',
    },
    {
      name: 'Rituja Kulkarni',
      company: 'Kalyani Mobility Systems',
      email: 'rituja@kalyanimobility.in',
      phone: '+91 98450 22918',
      productInterest: 'Kapton / Polyimide',
      message: 'Looking for flame-retardant polyimide insulation tape for EV battery busbar assembly. Need datasheet and sample rolls.',
      status: 'reviewed',
    },
    {
      name: 'Gaurav Malhotra',
      company: 'Indus Trim & Badging Pvt. Ltd.',
      email: 'g.malhotra@industrim.in',
      phone: '+91 98111 77604',
      productInterest: 'Die-Cut & Emblem',
      message: 'Need custom-slit 19mm emblem mounting foam rolls with liner tabbing for our Chakan assembly line.',
      status: 'contacted',
    },
    {
      name: 'Nandini Krishnan',
      company: 'Southern Precision Harness',
      email: 'nandini@spharness.in',
      phone: '+91 94440 31882',
      productInterest: 'Cloth & Harness',
      message: 'Requesting quote for 19mm abrasion-resistant PET fleece harness tape, 50m rolls, recurring monthly supply to Sriperumbudur.',
      status: 'new',
    },
  ];
  await Enquiry.insertMany(sampleEnquiries);

  await verifyReconciliation();
  const dumpSummary = await exportSeedJsonDump();

  if (!quiet) {
    console.log(
      `[Seed] Complete: ${products.length} products, ${vendors.length} vendors, ${purchaseDocs.length} purchases, ${rollDocs.length} rolls, ${txDocs.length} transactions.`
    );
    console.log('[Seed] Ledger reconciliation verified (100% match).');
    console.log('[Seed] Exported JSON dump to server/seed/data/:', dumpSummary);
  }

  return {
    skipped: false,
    products: products.length,
    vendors: vendors.length,
    purchases: purchaseDocs.length,
    rolls: rollDocs.length,
    transactions: txDocs.length,
  };
}

if (require.main === module) {
  const reset = process.argv.includes('--reset');
  connectDB()
    .then(() => seedDatabase({ reset }))
    .then(async () => {
      await disconnectDB();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[Seed] Failed:', err);
      await disconnectDB().catch(() => {});
      process.exit(1);
    });
}

module.exports = {
  seedDatabase,
  verifyReconciliation,
  exportSeedJsonDump,
};
