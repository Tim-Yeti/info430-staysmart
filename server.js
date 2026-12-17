require('dotenv').config();
const express = require('express');
const path = require('node:path');
const db = require('./lib/db');
const { buildFilter, projection, normalize } = require('./lib/listings');
const { destinations, budgetPlan, budgetFilter } = require('./lib/budget');
const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => { res.set('X-Content-Type-Options', 'nosniff'); res.set('Referrer-Policy', 'no-referrer'); next(); });
app.use('/api/saved', require('./routes/saved'));
app.get('/api/destinations', (_req, res) => res.json({ destinations }));
app.get('/api/listings', async (req, res) => {
  let filter, plan;
  try {
    const isBudget = ['market', 'budget', 'nights'].some(key => req.query[key] !== undefined);
    if (isBudget) { plan = budgetPlan(req.query); filter = budgetFilter(plan); }
    else filter = buildFilter(req.query);
  } catch (error) { return res.status(400).json({ error: error.message }); }
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  if (!Number.isInteger(page) || page < 1 || page > 250) return res.status(400).json({ error: 'Page must be between 1 and 250.' });
  try {
    const collection = await db.listingsCollection();
    const docs = await collection.find(filter, { projection }).sort({ _id: 1 }).skip((page - 1) * 24).limit(25).maxTimeMS(10000).toArray();
    res.json({ listings: docs.slice(0, 24).map(normalize), page, hasMore: docs.length > 24, ...(plan ? { plan: { market: plan.market, currency: plan.currency, totalBudget: plan.totalBudget, nights: plan.nights, maxNightly: plan.maxNightly } } : {}) });
  } catch { res.status(503).json({ error: 'We could not reach the listings database. Please try again shortly. If this continues, check the server database configuration.' }); }
});
app.use(express.static(path.join(__dirname, 'public')));
if (require.main === module) {
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => console.log(`StaySmart: ${process.env.CODESPACE_NAME ? `https://${process.env.CODESPACE_NAME}-${port}.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}` : `http://localhost:${port}`}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(async () => { await db.close(); process.exit(0); }));
}
module.exports = app;
