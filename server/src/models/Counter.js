const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0, min: 0 },
  },
  { versionKey: false }
);

/**
 * Atomically reserves `count` sequential IDs from a named counter.
 * Safe under high concurrency on both standalone MongoDB and replica sets.
 */
counterSchema.statics.nextSequenceBatch = async function nextSequenceBatch(name, count = 1, session = null) {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Sequence batch count must be a positive integer.');
  }
  const options = { new: true, upsert: true };
  if (session) options.session = session;

  const updated = await this.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: count } },
    options
  );

  return {
    startSeq: updated.seq - count + 1,
    endSeq: updated.seq,
  };
};

/**
 * Formats a human-readable, globally unique roll identifier.
 * Example: MB-DSF0012-2612-00001
 */
function formatRollId(sku, date, seq) {
  const d = date ? new Date(date) : new Date();
  const yy = String(d.getUTCFullYear()).slice(-2);
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const cleanedSku = String(sku || 'TAPE')
    .toUpperCase()
    .replace(/^MB-/, '')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  const paddedSeq = String(seq).padStart(5, '0');
  return `MB-${cleanedSku}-${yy}${mm}-${paddedSeq}`;
}

const Counter = mongoose.model('Counter', counterSchema);

module.exports = Counter;
module.exports.formatRollId = formatRollId;
