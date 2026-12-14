const { Decimal128 } = require('mongodb');
function buildFilter(query) {
  const q = query.q === undefined ? '' : query.q;
  if (typeof q !== 'string' || q.length > 100) throw new Error('Destination must be at most 100 characters.');
  const text = q.trim();
  if (!text) return {};
  const literal = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return { $or: ['address.market', 'address.suburb', 'address.government_area', 'address.country', 'address.street'].map(field => ({ [field]: { $regex: literal, $options: 'i' } })) };
}
const projection = { name: 1, address: 1, price: 1, 'images.picture_url': 1, 'review_scores.review_scores_rating': 1, room_type: 1, minimum_nights: 1 };
function normalize(doc) {
  const raw = doc.price instanceof Decimal128 ? Number(doc.price.toString()) : Number(doc.price);
  return { id: String(doc._id), name: doc.name || 'Untitled stay', location: [doc.address?.market || doc.address?.suburb, doc.address?.country].filter(Boolean).join(', '), price: doc.price != null && Number.isFinite(raw) ? raw : null, image: /^https:\/\//.test(doc.images?.picture_url || '') ? doc.images.picture_url : null, rating: doc.review_scores?.review_scores_rating ?? null, roomType: doc.room_type || 'Stay', minimumNights: doc.minimum_nights || null };
}
module.exports = { buildFilter, projection, normalize };
