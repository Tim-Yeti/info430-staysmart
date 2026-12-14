import { initBudget } from './features/budget.js';
import { saved } from './features/saved.js';
const $ = id => document.getElementById(id);
let page = 1, query = '', controller;
function route() {
  const feature = location.hash === '#saved' ? saved : null;
  $('search-view').hidden = !!feature || location.hash === '#budget';
  $('budget-view').hidden = location.hash !== '#budget';
  $('feature-view').hidden = !feature;
  document.querySelectorAll('nav a').forEach(a => { if (a.hash === (location.hash || '#search')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (feature) { $('feature-title').textContent = feature.title; $('feature-description').textContent = feature.description; }
}
function element(tag, className, text) { const node = document.createElement(tag); node.className = className; if (text !== undefined) node.textContent = text; return node; }
function card(stay, plan) {
  const article = element('article', 'card');
  const photo = element('div', 'photo');
  const fallback = () => { photo.replaceChildren(element('span', 'image-fallback', 'A place to make memories')); };
  if (stay.image) { const image = document.createElement('img'); image.src = stay.image; image.alt = stay.name; image.loading = 'lazy'; image.referrerPolicy = 'no-referrer'; image.addEventListener('error', fallback, { once: true }); photo.append(image); } else fallback();
  const info = element('div', 'card-info');
  const top = element('div', 'card-top'); top.append(element('span', 'location', stay.location || 'Location unavailable'), element('span', 'rating', stay.rating === null ? 'No rating yet' : `★ ${stay.rating}/100`));
  info.append(top, element('h3', '', stay.name), element('p', 'room-type', `${stay.roomType}${stay.minimumNights ? ` · ${stay.minimumNights} night minimum` : ''}`));
  const price = element('p', 'price'); price.append(element('strong', '', stay.price === null ? 'Price unavailable' : new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format(stay.price))); if (stay.price !== null) price.append(document.createTextNode(' / night · local currency'));
  info.append(price);
  if (plan && stay.price !== null) {
    const estimated = Math.round(stay.price * 100) * plan.nights / 100;
    const format = value => new Intl.NumberFormat('en', { style: 'currency', currency: plan.currency }).format(value);
    price.replaceChildren(element('strong', '', format(stay.price)), document.createTextNode(' / night'));
    info.append(element('p', 'trip-cost', `${format(estimated)} for ${plan.nights} nights · ${format(Math.max(0, plan.totalBudget - estimated))} under budget`));
  }
  article.append(photo, info); return article;
}
async function load() {
  controller?.abort(); const request = controller = new AbortController();
  $('listings').replaceChildren(); $('listings').setAttribute('aria-busy', 'true'); $('status').textContent = 'Finding your next stay…'; $('previous').hidden = $('next').hidden = true; $('page-label').textContent = '';
  $('results-title').textContent = query ? `Stays around ${query}` : 'Explore the collection';
  try {
    const response = await fetch(`/api/listings?${new URLSearchParams({ q: query, page })}`, { signal: request.signal });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Search is unavailable. Please try again.');
    $('listings').replaceChildren(...data.listings.map(stay => card(stay))); $('status').textContent = data.listings.length ? `${data.listings.length} stays on this page` : 'No stays found. Try a nearby city or a broader destination.';
    $('previous').hidden = page === 1; $('next').hidden = !data.hasMore; $('page-label').textContent = data.listings.length ? `Page ${page}` : '';
  } catch (error) { if (error.name !== 'AbortError') $('status').textContent = error.message; }
  finally { if (controller === request) $('listings').setAttribute('aria-busy', 'false'); }
}
$('search-form').addEventListener('submit', event => { event.preventDefault(); query = $('destination').value.trim(); page = 1; load(); });
document.querySelectorAll('[data-city]').forEach(button => button.addEventListener('click', () => { $('destination').value = button.dataset.city; $('search-form').requestSubmit(); }));
$('previous').addEventListener('click', () => { page--; load(); }); $('next').addEventListener('click', () => { page++; load(); });
window.addEventListener('hashchange', route); route(); load();

initBudget({ card });
