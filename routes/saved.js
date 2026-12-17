const express = require('express');
const { randomBytes, createHash } = require('node:crypto');
const db = require('../lib/db');
const { normalize, projection } = require('../lib/listings');
const router = express.Router();
const COOKIE = 'staysmart_visitor';
const MAX_SAVED = 100;
function identity(req, res, next) {
  const cookies = (req.headers.cookie || '').split(';').map(x => x.trim());
  let token = cookies.find(x => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!/^[a-f0-9]{64}$/.test(token || '')) {
    token = randomBytes(32).toString('hex');
    const secure = req.secure || req.get('x-forwarded-proto') === 'https';
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure, maxAge: 365 * 24 * 60 * 60 * 1000, path: '/' });
  }
  req.savedOwner = createHash('sha256').update(token).digest('hex');
  res.set('Cache-Control', 'no-store');
  next();
}
router.use(identity);
router.use((req, res, next) => {
  if (req.method !== 'GET' && req.get('X-StaySmart') !== '1') return res.status(403).json({ error: 'Please save listings from StaySmart.' });
  next();
});
router.use(express.json({ limit: '4kb' }));
router.get('/', async (req, res) => {
  try {
    const saved = await (await db.savedCollection()).findOne({ _id: req.savedOwner });
    const ids = saved?.listingIds || [];
    const docs = ids.length ? await (await db.listingsCollection()).find({ _id: { $in: ids } }, { projection }).limit(MAX_SAVED).maxTimeMS(10000).toArray() : [];
    const byId = new Map(docs.map(x => [String(x._id), normalize(x)]));
    res.json({ ids, listings: [...ids].reverse().map(id => byId.get(id)).filter(Boolean), limit: MAX_SAVED });
  } catch { res.status(503).json({ error: 'Your saved stays are temporarily unavailable. Please try again.' }); }
});
router.post('/', async (req, res) => {
  const id = req.body?.listingId;
  if (typeof id !== 'string' || !/^[0-9]{1,24}$/.test(id)) return res.status(400).json({ error: 'Choose a valid listing to save.' });
  try {
    if (!await (await db.listingsCollection()).findOne({ _id: id }, { projection: { _id: 1 } })) return res.status(404).json({ error: 'This listing is no longer in the collection.' });
    const collection = await db.savedCollection();
    // One document per browser, with an atomic bounded set. Repeated saves cannot duplicate an ID.
    const filter = { _id: req.savedOwner, $or: [{ listingIds: id }, { [`listingIds.${MAX_SAVED - 1}`]: { $exists: false } }] };
    try {
      await collection.updateOne(filter, { $addToSet: { listingIds: id }, $set: { updatedAt: new Date() } }, { upsert: true });
    } catch (error) {
      if (error.code !== 11000) throw error;
      const retry = await collection.updateOne(filter, { $addToSet: { listingIds: id }, $set: { updatedAt: new Date() } });
      if (!retry.matchedCount) return res.status(409).json({ error: `Your shortlist is full. Remove a stay before saving more than ${MAX_SAVED}.` });
    }
    res.json({ saved: true, listingId: id });
  } catch { res.status(503).json({ error: 'We could not save this stay. Please try again.' }); }
});
router.delete('/:listingId', async (req, res) => {
  const id = req.params.listingId;
  if (!/^[0-9]{1,24}$/.test(id)) return res.status(400).json({ error: 'Choose a valid listing to remove.' });
  try {
    await (await db.savedCollection()).updateOne({ _id: req.savedOwner }, { $pull: { listingIds: id }, $set: { updatedAt: new Date() } });
    res.json({ saved: false, listingId: id });
  } catch { res.status(503).json({ error: 'We could not remove this stay. Please try again.' }); }
});
router.use((error, _req, res, _next) => res.status(error.type === 'entity.too.large' ? 413 : 400).json({ error: 'Send a valid JSON listing request.' }));
module.exports = router;
