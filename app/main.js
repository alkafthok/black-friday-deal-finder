// Sembel Deals — boot, routing and the live controls.
// Routes: #/ is the list, #/deal/<id> is one deal. The list also reads its filters
// from the hash on first load, so a filtered view has its own address:
//   #/?q=airpods&category=Audio&store=Amazon&min=50&sort=discount
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { categories, deals, stores } from './data.js';
import { filterDeals, sortDeals } from './filters.js';
import { dealDetail, dealList, missingDeal, statsBar } from './views.js';

const app = document.getElementById('app');
const controls = document.querySelector('.controls');
const searchInput = document.getElementById('q');
const storeSelect = document.getElementById('store');
const discountSelect = document.getElementById('discount');
const sortSelect = document.getElementById('sort');
const chipsBox = document.getElementById('chips');
const countLine = document.getElementById('count');
const statsBox = document.getElementById('stats');

const state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  sort: 'score',
};

const SORT_LABELS = {
  score: 'best deal score',
  discount: 'biggest discount',
  saving: 'biggest saving ($)',
  'price-asc': 'lowest price',
  'price-desc': 'highest price',
};

function readHashParams() {
  const raw = location.hash.replace(/^#\/\??/, '');
  const params = new URLSearchParams(raw.startsWith('?') ? raw : `?${raw}`);
  if (params.has('q')) state.query = params.get('q') ?? '';
  if (params.has('category') && categories.includes(params.get('category'))) {
    state.category = params.get('category');
  }
  if (params.has('store') && stores.includes(params.get('store'))) {
    state.store = params.get('store');
  }
  const min = Number(params.get('min'));
  if (Number.isFinite(min) && min >= 0 && min <= 90) state.minDiscount = min;
  if (params.has('sort') && params.get('sort') in SORT_LABELS) {
    state.sort = params.get('sort');
  }
}

function buildControls() {
  storeSelect.innerHTML = stores.map((s) => `<option value="${s}">${s === 'All' ? 'All stores' : s}</option>`).join('');
  chipsBox.innerHTML = categories
    .map((c) => `<button type="button" class="chip" data-category="${c}" aria-pressed="${c === state.category}">${c}</button>`)
    .join('');
  searchInput.value = state.query;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
}

function renderList() {
  const shown = sortDeals(filterDeals(deals, state), state.sort);
  app.innerHTML = dealList(shown, deals.length);
  countLine.innerHTML = `Showing <b>${shown.length}</b> of <b>${deals.length}</b> deals &middot; sorted by ${SORT_LABELS[state.sort]}`;
  chipsBox.querySelectorAll('.chip').forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.category === state.category));
  });
  document.title = 'Sembel Deals — Black Friday & Cyber Monday deal finder';
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    controls.style.display = 'none';
    document.title = `${found ? found.title : 'Not found'} | Sembel Deals`;
    app.innerHTML = found ? dealDetail(found) : missingDeal();
  } else {
    controls.style.display = '';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  renderList();
});

storeSelect.addEventListener('change', () => {
  state.store = storeSelect.value;
  renderList();
});

discountSelect.addEventListener('change', () => {
  state.minDiscount = Number(discountSelect.value);
  renderList();
});

sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  renderList();
});

chipsBox.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;
  state.category = chip.dataset.category;
  renderList();
});

statsBox.innerHTML = statsBar();
readHashParams();
buildControls();
window.addEventListener('hashchange', render);
render();
