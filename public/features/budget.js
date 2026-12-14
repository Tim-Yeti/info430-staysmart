// Tim owns the planner. All price filtering and validation also run on the server.
export function initBudget({ card }) {
  const $ = id => document.getElementById(id);
  let destinations = [], active, page = 1, controller;
  const money = (value, currency) => new Intl.NumberFormat('en', { style: 'currency', currency }).format(value);
  function currencyLabel() { $('budget-currency').textContent = destinations.find(d => d.market === $('budget-market').value)?.currency || 'local currency'; }
  async function load() {
    controller?.abort(); const request = controller = new AbortController();
    $('budget-listings').replaceChildren(); $('budget-listings').setAttribute('aria-busy', 'true'); $('budget-summary').hidden = true;
    $('budget-status').textContent = 'Finding stays that fit your plan…'; $('budget-previous').hidden = $('budget-next').hidden = true; $('budget-page').textContent = '';
    try {
      const response = await fetch(`/api/listings?${new URLSearchParams({ ...active, page })}`, { signal: request.signal });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Budget search is unavailable.');
      const p = data.plan;
      $('budget-summary').textContent = `${p.market} · ${money(p.totalBudget, p.currency)} ÷ ${p.nights} nights = up to ${money(p.maxNightly, p.currency)} / night (rounded down). Stays meet the recorded minimum-night requirement.`;
      $('budget-summary').hidden = false;
      $('budget-listings').replaceChildren(...data.listings.map(stay => card(stay, p)));
      $('budget-status').textContent = data.listings.length ? `${data.listings.length} stays within your room budget on this page` : 'No stays fit this plan. Try increasing your budget or choosing another destination.';
      $('budget-previous').hidden = page === 1; $('budget-next').hidden = !data.hasMore; $('budget-page').textContent = data.listings.length ? `Page ${page}` : '';
    } catch (error) { if (error.name !== 'AbortError') $('budget-status').textContent = error.message; }
    finally { if (controller === request) $('budget-listings').setAttribute('aria-busy', 'false'); }
  }
  $('budget-form').addEventListener('submit', event => {
    event.preventDefault(); if (!$('budget-form').reportValidity()) return;
    active = { market: $('budget-market').value, budget: $('total-budget').value, nights: $('budget-nights').value }; page = 1; load();
  });
  $('budget-market').addEventListener('change', currencyLabel);
  $('budget-previous').addEventListener('click', () => { page--; load(); });
  $('budget-next').addEventListener('click', () => { page++; load(); });
  async function setup() {
    try {
      const response = await fetch('/api/destinations'); if (!response.ok) throw new Error();
      ({ destinations } = await response.json());
      $('budget-market').replaceChildren(...destinations.map(d => { const option = document.createElement('option'); option.value = d.market; option.textContent = `${d.market} · ${d.currency}`; return option; }));
      currencyLabel(); $('budget-submit').disabled = false;
    } catch {
      $('budget-status').textContent = 'Could not load destinations. Reload the page to try again.';
    }
  }
  setup();
}
