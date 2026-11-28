// Deal math: discounts, savings, scores, and the list filtering and sorting.
// Pure functions only — no DOM here, so the rules are easy to check.

export const VERDICT_LABELS = {
  'new-low': 'New low',
  strong: 'Strong deal',
  good: 'Good price',
  routine: 'Routine sale',
};

const VERDICT_BONUS = {
  'new-low': 25,
  strong: 15,
  good: 8,
  routine: 0,
};

// Discount percent, worked out from the two prices so it always adds up.
export function discountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return Math.max(0, deal.was - deal.price);
}

// Deal score, 0-100: the discount plus a bonus for how honest the cut is.
// A new low at 40% off outranks a routine 40% off; a routine 14% off sits last.
export function dealScore(deal) {
  const bonus = VERDICT_BONUS[deal.verdict] ?? 0;
  return Math.min(99, Math.max(0, discountPct(deal) + bonus));
}

export function verdictLabel(deal) {
  return VERDICT_LABELS[deal.verdict] ?? 'Deal';
}

// The live board: search text, category, store and a minimum discount, then sort.
export function filterDeals(all, { query = '', category = 'All', store = 'All', minDiscount = 0 }) {
  const q = query.trim().toLowerCase();
  return all.filter((deal) => {
    if (category !== 'All' && deal.category !== category) return false;
    if (store !== 'All' && deal.store !== store) return false;
    if (discountPct(deal) < minDiscount) return false;
    if (q === '') return true;
    const hay = `${deal.title} ${deal.store} ${deal.category} ${deal.verdict}`.toLowerCase();
    return q.split(/\s+/).every((word) => hay.includes(word));
  });
}

export function sortDeals(shown, mode) {
  const list = [...shown];
  switch (mode) {
    case 'discount':
      return list.sort((a, b) => discountPct(b) - discountPct(a) || dealScore(b) - dealScore(a));
    case 'saving':
      return list.sort((a, b) => saving(b) - saving(a) || dealScore(b) - dealScore(a));
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price || dealScore(b) - dealScore(a));
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price || dealScore(b) - dealScore(a));
    case 'score':
    default:
      return list.sort((a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a));
  }
}

// Same product at more than one store: the cheapest of the board's price and its alsoAt.
export function bestPrice(deal) {
  let best = { store: deal.store, price: deal.price, source: deal.source };
  for (const other of deal.alsoAt ?? []) {
    if (other.price < best.price) best = other;
  }
  return best;
}
