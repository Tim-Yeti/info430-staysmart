require('dotenv').config();
const { MongoClient, Decimal128 } = require('mongodb');

function winningIndexes(plan) {
  const names = new Set();
  const visit = value => {
    if (!value || typeof value !== 'object') return;
    if (typeof value.indexName === 'string') names.add(value.indexName);
    for (const child of Object.values(value)) visit(child);
  };
  visit(plan);
  return [...names];
}

function printStats(label, result) {
  console.log(`\n${label}`);
  console.log('totalDocsExamined:', result.executionStats.totalDocsExamined);
  console.log('totalKeysExamined:', result.executionStats.totalKeysExamined);
  console.log('nReturned:', result.executionStats.nReturned);
  console.log('Winning index:', winningIndexes(result.queryPlanner.winningPlan).join(', ') || 'not found in plan');
}

const compareIndexes = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to .env before running this script.');
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const collection = client.db('info430_apps').collection('team09_listings');

    const filter = {
      'address.market': 'Porto',
      'address.country_code': 'PT',
      price: {
        $gte: Decimal128.fromString('0'),
        $lte: Decimal128.fromString('100')
      }
    };
    const runQuery = () => collection.find(filter).sort({ _id: 1 }).limit(25);

    const idIndex = await runQuery().hint('_id_').explain('executionStats');
    const marketCountryIdIndex = await runQuery().hint('idx_market_country_id').explain('executionStats');
    const automatic = await runQuery().explain('executionStats');

    printStats('Hinted index: _id_', idIndex);
    printStats('Hinted index: idx_market_country_id', marketCountryIdIndex);
    printStats('Automatic index selection (no hint)', automatic);
  } finally {
    await client.close();
  }
};

compareIndexes().catch(error => {
  console.error('Error comparing indexes:', error.message);
  process.exitCode = 1;
});
