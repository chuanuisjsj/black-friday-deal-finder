// HTML for the deal finder pages, built from the deal data. Every value is
// escaped before it goes into the page, so a deal title can never break the
// markup. A deal card shows everything a shopper needs at a glance: product,
// store, sale price, usual price, discount, what is saved, the honest
// verdict, and when and where the price was checked.

import { percentOff, saved } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) +
  " UTC";

const verdictClass = (v) =>
  v === "All-time low" ? "verdict-low" : v === "Best price" ? "verdict-best" : v === "Rare discount" ? "verdict-rare" : "verdict-good";

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="prices"><span class="price">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="meta"><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span> <span class="checked">Checked ${checkedAt(d.checked)}</span></p>
  <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function dealRows(shown) {
  if (shown.length === 0) {
    return `<p class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<div class="grid">${shown.map(dealCard).join("")}</div>`;
}

export function dealDetail(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="prices big"><span class="price">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save big">You save ${usd(saved(d))} off the usual price.</p>
  <p class="meta"><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span></p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — ${usd(saved(d))} saved</dd>
    <dt>Price checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="cta"><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">Buy it at ${escape(d.store)} &rarr;</a></p>
  <p class="note">Prices change fast during Black Friday weekend. The store page is the final word — if the price has moved, the deal is gone.</p>
</article>`;
}

export function missing() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
