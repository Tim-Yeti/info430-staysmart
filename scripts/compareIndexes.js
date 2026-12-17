require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const db = require('../lib/db');
const { budgetPlan, budgetFilter } = require('../lib/budget');
const { projection } = require('../lib/listings');
function winningIndexes(value, found = new Set()) {
  if (value && typeof value === 'object') {
    if (typeof value.indexName === 'string') found.add(value.indexName);
    for (const child of Object.values(value)) winningIndexes(child, found);
  }
  return [...found];
}
(async () => {
  try {
    const collection = await db.listingsCollection();
    const settings = db.teamSettings();
    if (collection.dbName !== settings.appDb || !collection.collectionName.startsWith(`${settings.team}_`)) throw new Error('Index evidence must use the team-owned collection.');
    const plan = budgetPlan({ market: 'Porto', budget: '500', nights: '5' });
    const filter = budgetFilter(plan);
    const rows = [];
    const indexes = await collection.indexes();
    const hints = [['Collection scan baseline (index bypassed)', { $natural: 1 }], ['Default _id_ index baseline', '_id_'], ['Daniel’s destination index', 'idx_market_country_id'], ['Automatic app query (no hint)', undefined]];
    const expected = await collection.find(filter, { projection }).sort({ _id: 1 }).limit(25).toArray();
    for (const [label, hint] of hints) {
      const query = () => { const cursor = collection.find(filter, { projection }).sort({ _id: 1 }).limit(25).maxTimeMS(15000); return hint ? cursor.hint(hint) : cursor; };
      const result = await query().explain('executionStats');
      const docs = await query().toArray();
      const sameResults = JSON.stringify(docs.map(d => d._id)) === JSON.stringify(expected.map(d => d._id));
      if (!sameResults) throw new Error('Results differ between index strategies');
      rows.push({ label, docsExamined: result.executionStats.totalDocsExamined, keysExamined: result.executionStats.totalKeysExamined, returned: result.executionStats.nReturned, winningIndexes: winningIndexes(result.queryPlanner.winningPlan), sameResults });
    }
    const evidence = { capturedAt: new Date().toISOString(), namespace: `${collection.dbName}.${collection.collectionName}`, query: { market: plan.market, totalBudget: plan.totalBudget, nights: plan.nights, maxNightly: plan.maxNightly, country: plan.country, minimumNightsFilter: true, sort: { _id: 1 }, limit: 25, projection: 'Same projection as /api/listings; frontend displays first 24 and uses row 25 for pagination.' }, note: 'Baseline bypasses existing indexes to reproduce collection-scan work; no index was dropped. This is not a literal measurement taken before index creation. Execution time is not used as evidence.', indexes: indexes.map(i => ({ name: i.name, key: i.key })), rows };
    console.log(JSON.stringify(evidence, null, 2));
    const output = path.join(__dirname, '../docs/index-results.json');
    fs.writeFileSync(output, JSON.stringify(evidence, null, 2) + '\n');
  } finally { await db.close(); }
})().catch(() => { console.error('Index comparison failed. Check the team collection, existing indexes and database settings.'); process.exitCode = 1; });
