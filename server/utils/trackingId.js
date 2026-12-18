const Application = require('../models/Application');

function formatTrackingId(sequenceNumber, year = new Date().getFullYear()) {
  return `PAT-${year}-${String(sequenceNumber).padStart(5, '0')}`;
}

async function generateTrackingId(year = new Date().getFullYear()) {
  const prefix = `PAT-${year}-`;
  const existing = await Application.find({ trackingId: new RegExp(`^${prefix}`) })
    .select('trackingId')
    .lean();

  let maxSequence = 0;
  for (const item of existing) {
    const seqPart = item.trackingId.slice(prefix.length);
    const num = Number.parseInt(seqPart, 10);
    if (!Number.isNaN(num) && num > maxSequence) {
      maxSequence = num;
    }
  }

  return formatTrackingId(maxSequence + 1, year);
}

module.exports = {
  formatTrackingId,
  generateTrackingId,
};
