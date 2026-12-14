const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Decimal128 } = require('mongodb');
const { buildFilter, normalize } = require('../lib/listings');
test('search treats regular expression syntax as literal text', () => {
  const filter = buildFilter({ q: '.*' });
  const pattern = new RegExp(filter.$or[0]['address.market'].$regex, 'i');
  assert.equal(pattern.test('Porto'), false);
  assert.equal(pattern.test('.*'), true);
  assert.throws(() => buildFilter({ q: { $ne: null } }));
});
test('converts database Decimal128 price and handles missing values', () => {
  assert.equal(normalize({ _id: '1', price: Decimal128.fromString('80.25') }).price, 80.25);
  const empty = normalize({ _id: '2' });
  assert.equal(empty.price, null); assert.equal(empty.rating, null); assert.equal(empty.image, null);
  assert.equal(normalize({ _id: '3', images: { picture_url: 'javascript:alert(1)' } }).image, null);
});
