const { MongoClient } = require('mongodb');
let client, connecting;
async function connection() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes(':PASSWORD@')) throw new Error('Database is not configured');
  if (!client) client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  if (!connecting) connecting = client.connect().catch(error => { connecting = undefined; throw error; });
  await connecting;
  return client;
}
function teamSettings() {
  const team = process.env.TEAM;
  if (!team || !/^team[0-9]{2,4}$/.test(team)) throw new Error('Configure a valid TEAM value, such as team09');
  return { team, appDb: process.env.APP_DB || 'info430_apps' };
}
async function listingsCollection() {
  const c = await connection();
  const { team, appDb } = teamSettings();
  return c.db(process.env.LISTINGS_DB || appDb).collection(process.env.LISTINGS_COLLECTION || `${team}_listings`);
}
async function savedCollection() {
  const { team, appDb } = teamSettings();
  return (await connection()).db(appDb).collection(`${team}_saved`);
}
async function close() { if (client) await client.close(); }
module.exports = { listingsCollection, savedCollection, teamSettings, close };
