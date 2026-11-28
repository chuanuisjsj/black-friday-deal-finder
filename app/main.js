// The deal finder app: one list page with search and filters, and one page
// per deal, on hash routes. The list re-renders as the shopper types or
// changes a filter, so the counts and the cards always match the controls.
//
//   #/            the deal list, with search, category, store, discount,
//                 budget and sort controls
//   #/deal/<id>   one deal, with its full price history note
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES, CHECKED_NOTE } from "./deals.js";
import { filterDeals, sortDeals, summary, percentOff, saved } from "./filters.js";
import { dealRows, dealDetail, missing } from "./views.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  maxPrice: 0,
  sort: "discount",
};

function option(value, label, selected) {
  return `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`;
}

function listPage() {
  const s = summary(deals);
  const chips = CATEGORIES.map(
    (c) => `<button type="button" class="chip${state.category === c ? " active" : ""}" data-cat="${c}">${c}</button>`,
  ).join("");
  return `<section class="hero">
  <p class="eyebrow">Black Friday 2026 &middot; Nov 27&ndash;30</p>
  <h1>Black Friday Deal Finder</h1>
  <p class="tagline">Real deals, checked today — no inflated "was" prices, no made-up discounts.</p>
  <div class="stats">
    <div><strong>${s.count}</strong><span>verified deals</span></div>
    <div><strong>${s.avgDiscount}%</strong><span>average discount</span></div>
    <div><strong>$${s.totalSave.toLocaleString("en-US")}</strong><span>total savings</span></div>
    <div><strong>${s.allTimeLows}</strong><span>all-time lows</span></div>
  </div>
  <p class="best">Best deal right now: <a href="#/deal/${encodeURIComponent(s.best.id)}">${s.best.title}</a> — $${s.best.price}, ${percentOff(s.best)}% off at ${s.best.store} (save $${saved(s.best).toLocaleString("en-US")}).</p>
  <p class="checked-note">${CHECKED_NOTE} &middot; every price below names its store and its source.</p>
</section>
<section class="controls">
  <label class="search">Search <input id="q" type="search" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;OLED&rdquo;, &ldquo;Dyson&rdquo;&hellip;" value="${state.query.replace(/"/g, "&quot;")}"></label>
  <label>Store <select id="store">${STORES.map((x) => option(x, x === "All" ? "All stores" : x, state.store)).join("")}</select></label>
  <label>Min. discount <select id="minDisc">
    ${option("0", "Any discount", state.minDiscount === 0 ? "0" : "")}
    ${option("30", "30% off or more", state.minDiscount === 30 ? "30" : "")}
    ${option("40", "40% off or more", state.minDiscount === 40 ? "40" : "")}
    ${option("50", "50% off or more", state.minDiscount === 50 ? "50" : "")}
  </select></label>
  <label>Max price <select id="maxPrice">
    ${option("0", "No limit", state.maxPrice === 0 ? "0" : "")}
    ${option("50", "Under $50", state.maxPrice === 50 ? "50" : "")}
    ${option("100", "Under $100", state.maxPrice === 100 ? "100" : "")}
    ${option("300", "Under $300", state.maxPrice === 300 ? "300" : "")}
    ${option("1000", "Under $1,000", state.maxPrice === 1000 ? "1000" : "")}
  </select></label>
  <label>Sort by <select id="sort">
    ${option("discount", "Biggest discount", state.sort)}
    ${option("savings", "Biggest saving ($)", state.sort)}
    ${option("price-asc", "Lowest price", state.sort)}
    ${option("price-desc", "Highest price", state.sort)}
  </select></label>
  <div class="chips" id="chips">${chips}</div>
</section>
<p class="count" id="count"></p>
<div id="results"></div>`;
}

function renderResults() {
  const shown = sortDeals(filterDeals(deals, state), state.sort);
  const count = document.getElementById("count");
  const results = document.getElementById("results");
  if (!count || !results) return;
  count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  results.innerHTML = dealRows(shown);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealDetail(found) : missing();
  } else {
    document.title = "Black Friday Deal Finder — real deals, checked 28 Nov 2026";
    app.innerHTML = listPage();
    const q = document.getElementById("q");
    q.addEventListener("input", () => {
      state.query = q.value;
      renderResults();
    });
    document.getElementById("store").addEventListener("change", (e) => {
      state.store = e.target.value;
      renderResults();
    });
    document.getElementById("minDisc").addEventListener("change", (e) => {
      state.minDiscount = Number(e.target.value);
      renderResults();
    });
    document.getElementById("maxPrice").addEventListener("change", (e) => {
      state.maxPrice = Number(e.target.value);
      renderResults();
    });
    document.getElementById("sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderResults();
    });
    document.getElementById("chips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.dataset.cat;
      document.querySelectorAll("#chips .chip").forEach((c) => c.classList.toggle("active", c.dataset.cat === state.category));
      renderResults();
    });
    renderResults();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
