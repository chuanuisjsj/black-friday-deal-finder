// Filtering, sorting and summary numbers for the deal list. Pure functions:
// given the deals and the current controls, they return what to show.

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

export function filterDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.minDiscount) return false;
    if (state.maxPrice > 0 && d.price > state.maxPrice) return false;
    if (q !== "" && `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
}

export function sortDeals(shown, sort) {
  const list = shown.slice();
  if (sort === "discount") list.sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a));
  else if (sort === "savings") list.sort((a, b) => saved(b) - saved(a));
  else if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}

export function summary(deals) {
  const totalSave = deals.reduce((sum, d) => sum + saved(d), 0);
  const avgDiscount =
    deals.length === 0 ? 0 : Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const best = deals.slice().sort((a, b) => percentOff(b) - percentOff(a))[0] || null;
  const allTimeLows = deals.filter((d) => d.verdict === "All-time low").length;
  return { count: deals.length, totalSave: Math.round(totalSave), avgDiscount, best, allTimeLows };
}
