const { MongoClient } = require('mongodb');
let client;
let connecting;
async function listingsCollection() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes(':PASSWORD@')) throw new Error('Database is not configured');
  if (!client) client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  if (!connecting) connecting = client.connect().catch(error => { connecting = undefined; throw error; });
  await connecting;
  // Daniel may point this at a team-owned copy after preparing the index challenge.
  return client.db(process.env.LISTINGS_DB || process.env.MONGODB_DB).collection(process.env.LISTINGS_COLLECTION || 'listingsAndReviews');
}
async function close() { if (client) await client.close(); }
module.exports = { listingsCollection, close };
