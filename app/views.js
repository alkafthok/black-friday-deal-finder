// Page HTML for Sembel Deals: the deal cards, the list, and the detail page.
// Every value from the data is escaped before it reaches the page.

import { CHECKED_LABEL, deals } from './data.js';
import { bestPrice, dealScore, discountPct, saving, verdictLabel } from './filters.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

function verdictChip(deal) {
  return `<span class="verdict verdict-${escape(deal.verdict)}">${escape(verdictLabel(deal))}</span>`;
}

function compareLine(deal) {
  const others = deal.alsoAt ?? [];
  if (others.length === 0) return '';
  const best = bestPrice(deal);
  const parts = others.map((o) => `${escape(o.store)} ${usd(o.price)}`).join(' · ');
  const cheapest = best.store !== deal.store ? `Cheapest at ${escape(best.store)} (${usd(best.price)}). ` : '';
  return `<p class="compare-line">${cheapest}Also at: ${parts}</p>`;
}

export function dealCard(deal) {
  const score = dealScore(deal);
  return `<li class="deal-card">
  <div class="meta-line"><span class="store-badge">${escape(deal.store)}</span><span>${escape(deal.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h2>
  <div class="price-line">
    <span class="price-now">${usd(deal.price)}</span>
    <span class="price-was">${usd(deal.was)}</span>
    <span class="off-badge">${discountPct(deal)}% off</span>
  </div>
  <div>${verdictChip(deal)}</div>
  <div class="score-bar" aria-hidden="true"><div class="score-fill" style="width:${score}%"></div></div>
  <p class="score-label">Deal score <b>${score}/100</b> &middot; you save ${usd(saving(deal))}</p>
  <p class="deal-note">${escape(deal.note)}</p>
  ${compareLine(deal)}
  <p class="checked-line">Checked ${escape(CHECKED_LABEL)} &middot; ${escape(deal.source)}</p>
  <div class="card-actions">
    <a class="buy-btn" href="${escape(deal.url)}" rel="noopener">View at ${escape(deal.store)}</a>
    <a class="detail-link" href="#/deal/${encodeURIComponent(deal.id)}">Details</a>
  </div>
</li>`;
}

export function dealList(shown, total) {
  if (shown.length === 0) {
    return `<ul class="deals"><li class="empty"><strong>No deal matches.</strong><br>Try a different search word, category or store.</li></ul>`;
  }
  return `<ul class="deals">${shown.map(dealCard).join('')}</ul>`;
}

export function dealDetail(deal) {
  const score = dealScore(deal);
  const others = deal.alsoAt ?? [];
  const compareRows = others
    .map((o) => `<tr><td>${escape(o.store)}</td><td>${usd(o.price)}</td><td>${escape(o.source)}</td></tr>`)
    .join('');
  const compareBlock = others.length
    ? `<h2 class="section-title">Same product at other stores</h2>
<table class="compare-table">
<thead><tr><th>Store</th><th>Price</th><th>Source</th></tr></thead>
<tbody>
<tr><td>${escape(deal.store)}</td><td><strong>${usd(deal.price)}</strong></td><td>${escape(deal.source)}</td></tr>
${compareRows}
</tbody>
</table>`
    : '';
  return `<p><a class="back-link" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="meta-line"><span class="store-badge">${escape(deal.store)}</span><span>${escape(deal.category)}</span></div>
  <h1>${escape(deal.title)}</h1>
  <div class="price-line">
    <span class="price-now">${usd(deal.price)}</span>
    <span class="price-was">${usd(deal.was)}</span>
    <span class="off-badge">${discountPct(deal)}% off</span>
  </div>
  <div>${verdictChip(deal)}</div>
  <div class="score-bar" aria-hidden="true"><div class="score-fill" style="width:${score}%"></div></div>
  <p class="score-label">Deal score <b>${score}/100</b> &middot; you save ${usd(saving(deal))}</p>
  <p class="deal-note">${escape(deal.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(deal.store)}</dd>
    <dt>Category</dt><dd>${escape(deal.category)}</dd>
    <dt>Sale price</dt><dd>${usd(deal.price)}</dd>
    <dt>Usual price</dt><dd>${usd(deal.was)}</dd>
    <dt>Discount</dt><dd>${discountPct(deal)}% off (you save ${usd(saving(deal))})</dd>
    <dt>Checked</dt><dd>${escape(CHECKED_LABEL)}</dd>
    <dt>Price read in</dt><dd>${escape(deal.source)}</dd>
  </dl>
  ${compareBlock}
  <div class="card-actions">
    <a class="buy-btn" href="${escape(deal.url)}" rel="noopener">View at ${escape(deal.store)}</a>
  </div>
</article>`;
}

export function missingDeal() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export function statsBar() {
  const biggest = deals.reduce((a, b) => (discountPct(b) > discountPct(a) ? b : a), deals[0]);
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  const storeCount = new Set(deals.map((d) => d.store)).size;
  return `<span class="stat"><b>${deals.length}</b> deals checked</span>
<span class="stat"><b>${storeCount}</b> stores</span>
<span class="stat"><b>${newLows}</b> new lows</span>
<span class="stat">Biggest cut: <b>${discountPct(biggest)}% off</b></span>
<span class="stat">Checked <b>28 Nov 2026</b></span>`;
}
