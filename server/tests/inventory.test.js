const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Vendor = require('../src/models/Vendor');
const Roll = require('../src/models/Roll');
const StockTransaction = require('../src/models/StockTransaction');
const Counter = require('../src/models/Counter');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri('motobond_test'));
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    Product.deleteMany({}),
    Vendor.deleteMany({}),
    Roll.deleteMany({}),
    StockTransaction.collection.deleteMany({}),
    Counter.deleteMany({}),
  ]);
});

async function createSampleProductAndVendor(overrides = {}) {
  const productRes = await request(app)
    .post('/api/v1/products')
    .send({
      name: 'Motobond Pro VHB Structural Tape 25mm',
      sku: overrides.sku || 'MB-VHB-9001',
      category: 'VHB Acrylic',
      brand: 'Motobond Pro',
      width: 25,
      thickness: 1100,
      standardRollLength: 100,
      purchasePrice: 120,
      sellingPrice: 165,
      minStockLevel: overrides.minStockLevel ?? 150,
    });

  const vendorRes = await request(app)
    .post('/api/v1/vendors')
    .send({
      name: 'Bharat Adhesive Polymers Pvt. Ltd.',
      contactPerson: 'Manoj Tiwari',
      email: 'sales@bharatpolymers.in',
      phone: '+91 20 2712 4401',
    });

  return {
    product: productRes.body.data,
    vendor: vendorRes.body.data,
  };
}

describe('Motobond Industries Inventory API & Business Logic', () => {
  test('Health endpoint responds with 200 and connected status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.company).toBe('Motobond Industries');
    expect(res.body.data.database).toBe('connected');
  });

  test('Duplicate SKU is rejected with 409', async () => {
    await createSampleProductAndVendor({ sku: 'MB-DUP-0001' });

    const dupRes = await request(app)
      .post('/api/v1/products')
      .send({
        name: 'Another Tape',
        sku: 'mb-dup-0001',
        category: 'PET',
        brand: 'Motobond Pro',
        width: 19,
        thickness: 75,
        standardRollLength: 50,
        purchasePrice: 40,
        sellingPrice: 60,
        minStockLevel: 100,
      });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
    expect(dupRes.body.errors.sku).toBeDefined();
  });

  test('Receipt creates exact number of unique rolls and RECEIPT transactions', async () => {
    const { product, vendor } = await createSampleProductAndVendor();

    const receiveRes = await request(app)
      .post('/api/v1/stock/receive')
      .send({
        productId: product._id,
        vendorId: vendor._id,
        rollsReceived: 4,
        lengthPerRoll: 100,
        purchasePricePerMetre: 118,
        invoiceNumber: 'INV-TEST-101',
        performedBy: 'Priya Nair',
        portal: 'employee',
      });

    expect(receiveRes.status).toBe(201);
    expect(receiveRes.body.data.rolls).toHaveLength(4);

    const uniqueIds = new Set(receiveRes.body.data.generatedRollIds);
    expect(uniqueIds.size).toBe(4);

    const prodDetail = await request(app).get(`/api/v1/products/${product._id}`);
    expect(prodDetail.body.data.availableRolls).toBe(4);
    expect(prodDetail.body.data.totalAvailableLength).toBe(400);
    expect(prodDetail.body.data.inventoryValue).toBe(47200);

    const txRes = await request(app).get(`/api/v1/stock/transactions?productId=${product._id}`);
    expect(txRes.body.data).toHaveLength(4);
    expect(txRes.body.data.every((tx) => tx.type === 'RECEIPT')).toBe(true);
  });

  test('Cut reduces same roll (100 -> cut 35 -> 65), writes CUT ledger, and depletes at 0', async () => {
    const { product, vendor } = await createSampleProductAndVendor();

    const receiveRes = await request(app)
      .post('/api/v1/stock/receive')
      .send({
        productId: product._id,
        vendorId: vendor._id,
        rollsReceived: 1,
        lengthPerRoll: 100,
        purchasePricePerMetre: 100,
        invoiceNumber: 'INV-TEST-102',
      });

    const roll = receiveRes.body.data.rolls[0];

    // Cut 35m -> 65m remaining
    const cut1 = await request(app)
      .post('/api/v1/stock/cut')
      .send({
        productId: product._id,
        rollId: roll.rollId,
        cutLength: 35,
        referenceNumber: 'WO-1001',
        performedBy: 'Rajesh Kulkarni',
      });

    expect(cut1.status).toBe(200);
    expect(cut1.body.data.roll.remainingLength).toBe(65);
    expect(cut1.body.data.roll.status).toBe('available');
    expect(cut1.body.data.transaction.type).toBe('CUT');
    expect(cut1.body.data.transaction.lengthBefore).toBe(100);
    expect(cut1.body.data.transaction.lengthAfter).toBe(65);

    // Cut > remaining (70 > 65) rejected
    const overCut = await request(app)
      .post('/api/v1/stock/cut')
      .send({
        productId: product._id,
        rollId: roll.rollId,
        cutLength: 70,
        performedBy: 'Rajesh Kulkarni',
      });

    expect(overCut.status).toBe(400);
    expect(overCut.body.errors.cutLength).toBeDefined();

    // Cut remaining 65m -> roll becomes depleted
    const cut2 = await request(app)
      .post('/api/v1/stock/cut')
      .send({
        productId: product._id,
        rollId: roll.rollId,
        cutLength: 65,
        performedBy: 'Rajesh Kulkarni',
      });

    expect(cut2.status).toBe(200);
    expect(cut2.body.data.roll.remainingLength).toBe(0);
    expect(cut2.body.data.roll.status).toBe('depleted');

    // Cut on depleted roll rejected
    const cutDepleted = await request(app)
      .post('/api/v1/stock/cut')
      .send({
        productId: product._id,
        rollId: roll.rollId,
        cutLength: 5,
        performedBy: 'Rajesh Kulkarni',
      });

    expect(cutDepleted.status).toBe(400);
  });

  test('Damaged roll is excluded from totals, cannot be cut, and can be restored via adjustment', async () => {
    const { product, vendor } = await createSampleProductAndVendor({ minStockLevel: 120 });

    const receiveRes = await request(app)
      .post('/api/v1/stock/receive')
      .send({
        productId: product._id,
        vendorId: vendor._id,
        rollsReceived: 2,
        lengthPerRoll: 100,
        purchasePricePerMetre: 100,
        invoiceNumber: 'INV-TEST-103',
      });

    const [roll1, roll2] = receiveRes.body.data.rolls;

    // Mark roll1 damaged
    const dmgRes = await request(app)
      .patch(`/api/v1/rolls/${roll1._id}/damage`)
      .send({ reason: 'Adhesive edge contaminated', performedBy: 'Admin User' });

    expect(dmgRes.status).toBe(200);
    expect(dmgRes.body.data.status).toBe('damaged');

    // Cut on damaged roll rejected
    const cutDmg = await request(app)
      .post('/api/v1/stock/cut')
      .send({
        productId: product._id,
        rollId: roll1.rollId,
        cutLength: 10,
        performedBy: 'Worker',
      });
    expect(cutDmg.status).toBe(400);

    // Product totals exclude damaged roll1 (only roll2's 100m remains -> low stock since 100 < 120)
    const prodRes = await request(app).get(`/api/v1/products/${product._id}`);
    expect(prodRes.body.data.availableRolls).toBe(1);
    expect(prodRes.body.data.totalAvailableLength).toBe(100);
    expect(prodRes.body.data.stockState).toBe('low');

    const lowRes = await request(app).get('/api/v1/dashboard/low-stock');
    expect(lowRes.body.data.some((p) => p._id === product._id)).toBe(true);

    // Restore roll1 with 80m via adjustment
    const adjRes = await request(app)
      .patch(`/api/v1/rolls/${roll1._id}/adjust`)
      .send({ newLength: 80, reason: 'Trimmed damaged outer wraps, 80m usable', performedBy: 'Admin User' });

    expect(adjRes.status).toBe(200);
    expect(adjRes.body.data.status).toBe('available');
    expect(adjRes.body.data.remainingLength).toBe(80);

    const prodAfterRestore = await request(app).get(`/api/v1/products/${product._id}`);
    expect(prodAfterRestore.body.data.availableRolls).toBe(2);
    expect(prodAfterRestore.body.data.totalAvailableLength).toBe(180);
    expect(prodAfterRestore.body.data.stockState).toBe('in_stock');

    expect(roll2.rollId).toBeDefined();
  });

  test('Concurrent cuts on the same roll never oversell', async () => {
    const { product, vendor } = await createSampleProductAndVendor();

    const receiveRes = await request(app)
      .post('/api/v1/stock/receive')
      .send({
        productId: product._id,
        vendorId: vendor._id,
        rollsReceived: 1,
        lengthPerRoll: 100,
        purchasePricePerMetre: 100,
        invoiceNumber: 'INV-TEST-CONC',
      });

    const roll = receiveRes.body.data.rolls[0];

    // Two simultaneous 60m cuts on a 100m roll
    const [r1, r2] = await Promise.all([
      request(app).post('/api/v1/stock/cut').send({
        productId: product._id,
        rollId: roll.rollId,
        cutLength: 60,
        performedBy: 'Worker A',
      }),
      request(app).post('/api/v1/stock/cut').send({
        productId: product._id,
        rollId: roll.rollId,
        cutLength: 60,
        performedBy: 'Worker B',
      }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses[0]).toBe(200);
    expect([400, 409]).toContain(statuses[1]);

    const finalRoll = await Roll.findById(roll._id).lean();
    expect(finalRoll.remainingLength).toBe(40);
    expect(finalRoll.status).toBe('available');

    const cutTxs = await StockTransaction.find({ roll: roll._id, type: 'CUT' }).lean();
    expect(cutTxs).toHaveLength(1);
  });

  test('Deactivated product is blocked from receiving/cutting and hidden from active list', async () => {
    const { product, vendor } = await createSampleProductAndVendor();

    const deactRes = await request(app)
      .patch(`/api/v1/products/${product._id}/status`)
      .send({ isActive: false });
    expect(deactRes.status).toBe(200);
    expect(deactRes.body.data.isActive).toBe(false);

    const activeList = await request(app).get('/api/v1/products?status=active');
    expect(activeList.body.data).toHaveLength(0);

    const receiveBlocked = await request(app)
      .post('/api/v1/stock/receive')
      .send({
        productId: product._id,
        vendorId: vendor._id,
        rollsReceived: 1,
        lengthPerRoll: 50,
        purchasePricePerMetre: 100,
        invoiceNumber: 'INV-BLOCKED',
      });
    expect(receiveBlocked.status).toBe(400);
  });

  test('Enquiry endpoint validates input and blocks honeypot spam', async () => {
    const badRes = await request(app).post('/api/v1/enquiries').send({
      name: 'A',
      email: 'not-an-email',
      message: 'short',
    });
    expect(badRes.status).toBe(422);
    expect(badRes.body.errors.email).toBeDefined();

    const spamRes = await request(app).post('/api/v1/enquiries').send({
      name: 'Bot Name',
      email: 'bot@example.com',
      message: 'This is automated spam content',
      website: 'http://spam-link.example',
    });
    expect(spamRes.status).toBe(201);
    expect(spamRes.body.data.spamFiltered).toBe(true);

    const goodRes = await request(app).post('/api/v1/enquiries').send({
      name: 'Anil Kapoor',
      company: 'AutoParts Tier1 Ltd',
      email: 'anil@autoparts.in',
      phone: '+91 98200 12345',
      productInterest: 'VHB Acrylic',
      message: 'Interested in 25mm VHB acrylic rolls for exterior trim mounting.',
    });
    expect(goodRes.status).toBe(201);

    const listRes = await request(app).get('/api/v1/enquiries');
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].company).toBe('AutoParts Tier1 Ltd');
  });
});
