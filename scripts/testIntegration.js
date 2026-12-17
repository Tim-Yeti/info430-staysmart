// Opt-in real database test: creates its own anonymous shortlist and removes only that test document.
require('dotenv').config();
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const app = require('../server');
const db = require('../lib/db');
(async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  let owner;
  try {
    let response = await fetch(`${base}/api/saved`);
    assert.equal(response.status, 200);
    const setCookie = response.headers.get('set-cookie');
    assert(setCookie.includes('HttpOnly')); assert(setCookie.includes('SameSite=Lax'));
    const cookie = setCookie.split(';')[0]; owner = createHash('sha256').update(cookie.split('=')[1]).digest('hex');
    assert.deepEqual((await response.json()).ids, []);
    const request = async (url, options = {}) => {
      const r = await fetch(base + url, { ...options, headers: { Cookie: cookie, 'X-StaySmart': '1', 'Content-Type': 'application/json', ...options.headers } });
      return { status: r.status, data: await r.json() };
    };
    const listings = await request('/api/listings?q=Porto'); assert.equal(listings.status, 200); assert(listings.data.listings.length);
    const id = listings.data.listings[0].id;
    // Concurrent repeated saves must create exactly one saved ID.
    const saves = await Promise.all(Array.from({ length: 4 }, () => request('/api/saved', { method: 'POST', body: JSON.stringify({ listingId: id }) })));
    for (const result of saves) assert.equal(result.status, 200);
    let shortlist = await request('/api/saved'); assert.deepEqual(shortlist.data.ids, [id]); assert.equal(shortlist.data.listings[0].id, id);
    const record = await (await db.savedCollection()).findOne({ _id: owner }); assert.deepEqual(record.listingIds, [id]);
    const outsider = await fetch(`${base}/api/saved`); assert.deepEqual((await outsider.json()).ids, []);
    assert.equal((await request('/api/saved', { method: 'POST', body: JSON.stringify({ listingId: { $ne: null } }) })).status, 400);
    assert.equal((await request('/api/saved', { method: 'POST', body: JSON.stringify({ listingId: '999999999999999999999999' }) })).status, 404);
    assert.equal((await request('/api/saved', { method: 'POST', headers: { 'X-StaySmart': '0' }, body: JSON.stringify({ listingId: id }) })).status, 403);
    assert.equal((await request('/api/saved', { method: 'POST', body: '{invalid' })).status, 400);
    assert.equal((await request(`/api/saved/${id}`, { method: 'DELETE' })).status, 200);
    assert.deepEqual((await request('/api/saved')).data.ids, []);
    const budget = await request('/api/listings?market=Porto&budget=100&nights=3'); assert.equal(budget.status, 200); assert.equal(budget.data.plan.maxNightly, 33.33);
    for (const stay of budget.data.listings) { assert(stay.price <= 33.33); assert(Number(stay.minimumNights) <= 3); }
    console.log('PASS: real search, budget, MongoDB persistence, repeat-save atomicity, anonymous isolation, input validation, CSRF header and removal.');
  } finally {
    if (owner) await (await db.savedCollection()).deleteOne({ _id: owner });
    await new Promise(resolve => server.close(resolve)); await db.close();
  }
})().catch(() => { console.error('Integration test failed; inspect the assertions locally. No credentials are printed.'); process.exitCode = 1; });
