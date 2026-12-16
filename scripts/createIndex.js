require('dotenv').config();
const { MongoClient } = require('mongodb');

const databaseName = 'info430_apps';
const collectionName = 'team09_listings';
const indexName = 'idx_market_country_id';
const indexKeys = {
  'address.market': 1,
  'address.country_code': 1,
  _id: 1
};

async function createTeamListingsIndex() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to .env before running this script.');
  }

  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(databaseName);
    const collections = await db.listCollections({ name: collectionName }).toArray();
    if (collections.length === 0) {
      throw new Error(`Collection ${databaseName}.${collectionName} does not exist; no collection was created.`);
    }

    const collection = db.collection(collectionName);
    const indexes = await collection.indexes();
    const namedIndex = indexes.find(index => index.name === indexName);
    if (namedIndex) {
      const existingKeys = JSON.stringify(Object.entries(namedIndex.key));
      const expectedKeys = JSON.stringify(Object.entries(indexKeys));
      if (existingKeys !== expectedKeys) {
        throw new Error(`Index ${indexName} exists with different keys; leaving it unchanged.`);
      }
      console.log(`Index ${indexName} already exists on ${databaseName}.${collectionName}; no changes made.`);
      return;
    }

    const equivalentIndex = indexes.find(index => JSON.stringify(Object.entries(index.key)) === JSON.stringify(Object.entries(indexKeys)));
    if (equivalentIndex) {
      throw new Error(`The requested key pattern already exists as ${equivalentIndex.name}; no duplicate index was created.`);
    }

    const createdName = await collection.createIndex(indexKeys, { name: indexName });
    console.log(`Created index ${createdName} on ${databaseName}.${collectionName}.`);
  } finally {
    await client.close();
  }
}

createTeamListingsIndex().catch(error => {
  console.error('Could not ensure the team listings index:', error.message);
  process.exitCode = 1;
});
