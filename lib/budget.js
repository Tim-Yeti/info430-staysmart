const { Decimal128 } = require('mongodb');
// Only markets observed in the course data; each plan selects one country/market.
const destinations = [
  ['Porto','PT','EUR'], ['Barcelona','ES','EUR'], ['Montreal','CA','CAD'],
  ['New York','US','USD'], ['Oahu','US','USD'], ['Maui','US','USD'],
  ['Kauai','US','USD'], ['The Big Island','US','USD'], ['Sydney','AU','AUD'],
  ['Rio De Janeiro','BR','BRL'], ['Istanbul','TR','TRY'], ['Hong Kong','HK','HKD']
].map(([market,country,currency]) => ({ market, country, currency }));
function budgetPlan(query) {
  const destination = destinations.find(d => d.market === query.market);
  if (!destination) throw new Error('Choose a supported destination for your budget.');
  if (typeof query.budget !== 'string' || !/^\d{1,7}(\.\d{1,2})?$/.test(query.budget)) throw new Error('Enter a positive budget with at most two decimal places (maximum 1,000,000).');
  const [whole, fraction = ''] = query.budget.split('.');
  const totalCents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (totalCents <= 0 || totalCents > 100000000) throw new Error('Budget must be greater than zero and at most 1,000,000.');
  if (typeof query.nights !== 'string' || !/^\d{1,3}$/.test(query.nights)) throw new Error('Enter a whole number of nights from 1 to 365.');
  const nights = Number(query.nights);
  if (nights < 1 || nights > 365) throw new Error('Enter a whole number of nights from 1 to 365.');
  const nightlyCents = Math.floor(totalCents / nights);
  if (nightlyCents < 1) throw new Error('Your budget must allow at least 0.01 per night.');
  return { ...destination, totalBudget: totalCents / 100, nights, maxNightly: nightlyCents / 100, nightlyDecimal: `${Math.floor(nightlyCents / 100)}.${String(nightlyCents % 100).padStart(2, '0')}` };
}
function budgetFilter(plan) {
  return { 'address.market': plan.market, 'address.country_code': plan.country,
    price: { $gte: Decimal128.fromString('0'), $lte: Decimal128.fromString(plan.nightlyDecimal) },
    $expr: { $lte: [{ $convert: { input: '$minimum_nights', to: 'int', onError: 2147483647, onNull: 2147483647 } }, plan.nights] } };
}
module.exports = { destinations, budgetPlan, budgetFilter };
