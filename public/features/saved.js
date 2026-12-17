// Shared Save controls for search, budget results, and the MongoDB-backed shortlist.
let ids = new Set(), ready = false, start, redraw, timer;
const pending = new Set();
function feedback(message) {
  const node = document.getElementById('save-feedback');
  node.textContent = message; node.hidden = false; clearTimeout(timer);
  timer = setTimeout(() => { node.hidden = true; }, 5500);
}
function syncButtons() {
  document.querySelectorAll('[data-save-id]').forEach(button => {
    const saved = ids.has(button.dataset.saveId);
    button.textContent = pending.has(button.dataset.saveId) ? 'Saving…' : saved ? '♥ Saved' : '♡ Save';
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${button.dataset.listingName}${saved ? ' from saved listings' : ''}`);
    button.disabled = !ready || pending.has(button.dataset.saveId);
  });
}
export function savedButton(stay) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'save-button'; button.dataset.saveId = stay.id; button.dataset.listingName = stay.name;
  button.textContent = ids.has(stay.id) ? '♥ Saved' : '♡ Save'; button.setAttribute('aria-pressed', String(ids.has(stay.id)));
  button.setAttribute('aria-label', `${ids.has(stay.id) ? 'Remove' : 'Save'} ${stay.name}${ids.has(stay.id) ? ' from saved listings' : ''}`);
  button.disabled = !ready || pending.has(stay.id);
  button.addEventListener('click', async () => {
    await start;
    if (pending.has(stay.id)) return;
    const remove = ids.has(stay.id); pending.add(stay.id); syncButtons();
    try {
      const response = await fetch(remove ? `/api/saved/${encodeURIComponent(stay.id)}` : '/api/saved', {
        method: remove ? 'DELETE' : 'POST', headers: { 'Content-Type': 'application/json', 'X-StaySmart': '1' },
        ...(remove ? {} : { body: JSON.stringify({ listingId: stay.id }) })
      });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Could not update your shortlist.');
      if (remove) ids.delete(stay.id); else ids.add(stay.id);
      feedback(remove ? 'Stay removed from your shortlist.' : 'Saved to your shortlist. Find it in Saved Listings.');
      if (location.hash === '#saved') await redraw();
    } catch (error) { feedback(error.message); }
    finally { pending.delete(stay.id); syncButtons(); }
  });
  return button;
}
export function initSaved({ card }) {
  const $ = id => document.getElementById(id);
  let version = 0;
  redraw = async () => {
    const current = ++version;
    $('saved-listings').setAttribute('aria-busy', 'true'); $('saved-status').textContent = 'Opening your shortlist…'; $('saved-empty').hidden = true;
    try {
      const response = await fetch('/api/saved'); const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load saved stays.');
      if (current !== version) return;
      ids = new Set(data.ids); ready = true;
      $('saved-listings').replaceChildren(...data.listings.map(stay => card(stay)));
      $('saved-empty').hidden = data.listings.length > 0;
      $('saved-status').textContent = `${data.listings.length} saved ${data.listings.length === 1 ? 'stay' : 'stays'} · up to ${data.limit} possibilities`;
    } catch (error) {
      if (current === version) { $('saved-status').textContent = error.message; feedback(error.message); }
    } finally {
      if (current === version) $('saved-listings').setAttribute('aria-busy', 'false'); syncButtons();
    }
  };
  start = redraw();
  $('saved-retry').addEventListener('click', redraw);
  window.addEventListener('hashchange', () => { if (location.hash === '#saved') redraw(); });
  window.addEventListener('focus', () => { if (location.hash === '#saved') redraw(); });
}
