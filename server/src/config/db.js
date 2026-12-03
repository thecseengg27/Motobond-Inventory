const fs = require('fs');
const os = require('os');
const path = require('path');
const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;
let replicaSetSupported = null;

/**
 * Connect to MongoDB. In local dev, if no standalone mongod is running and
 * ALLOW_MEMORY_DB_FALLBACK=true, falls back to a persistent mongodb-memory-server
 * instance stored outside OneDrive (in os.tmpdir()/motobond-inventory-db).
 */
async function connectDB(uriOverride) {
  const targetUri = uriOverride || env.MONGODB_URI;
  replicaSetSupported = null;

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: env.ALLOW_MEMORY_DB_FALLBACK ? 2000 : 10000,
    });
    return { uri: targetUri, mode: 'external' };
  } catch (err) {
    if (!uriOverride && env.NODE_ENV !== 'production' && env.ALLOW_MEMORY_DB_FALLBACK) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const dbPath = path.join(os.tmpdir(), 'motobond-inventory-db');
      fs.mkdirSync(dbPath, { recursive: true });

      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbPath,
          storageEngine: 'wiredTiger',
          launchTimeout: 30000,
        },
      });

      const memUri = memoryServer.getUri('motobond_inventory');
      await mongoose.connect(memUri);
      console.warn(
        `[DB] External MongoDB unreachable (${err.message}). Using persistent local mongodb-memory-server at ${dbPath}`
      );
      return { uri: memUri, mode: 'memory-fallback' };
    }
    throw err;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  replicaSetSupported = null;
}

/**
 * Detect whether the connected MongoDB server supports multi-document ACID transactions
 * (requires a replica set or sharded cluster). Caches the result per connection.
 */
async function supportsTransactions() {
  if (replicaSetSupported !== null) return replicaSetSupported;
  try {
    const admin = mongoose.connection.db.admin();
    const hello = await admin.command({ hello: 1 });
    replicaSetSupported = Boolean(hello.setName || hello.msg === 'isdbgrid');
  } catch {
    replicaSetSupported = false;
  }
  return replicaSetSupported;
}

/**
 * Run work inside a MongoDB transaction when replica set is available;
 * otherwise run directly (services handle compensating rollbacks for standalone DBs).
 */
async function withOptionalTransaction(fn) {
  const canTransact = await supportsTransactions();
  if (!canTransact) {
    return fn(null);
  }
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
  supportsTransactions,
  withOptionalTransaction,
};
