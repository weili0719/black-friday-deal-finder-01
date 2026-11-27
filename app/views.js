// FridayFinds rendering: the board (search + filters + deal cards) and the
// per-deal page. Every value that comes from the data is escaped before it
// reaches the page, and every number shown is computed from the deal row.

import { CHECKED_LABEL, deals } from "./data.js";

export const VERDICTS = {
  "new-low": { label: "New low", hint: "Lowest price ever seen for this product" },
  strong: { label: "Real deal", hint: "A strong price — well below the usual price" },
  good: { label: "Good deal", hint: "A fair saving on a popular product" },
  routine: { label: "Routine sale", hint: "Only a small cut — buy it for the product, not the saving" },
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const money = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const offPct = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const categories = [...new Set(deals.map((d) => d.category))].sort();
export const stores = [...new Set(deals.map((d) => d.store))].sort();

export function boardStats(list) {
  const total = list.length;
  const newLows = list.filter((d) => d.signal === "new-low").length;
  const realDeals = list.filter((d) => d.signal === "new-low" || d.signal === "strong").length;
  const avgOff = total ? Math.round(list.reduce((a, d) => a + offPct(d), 0) / total) : 0;
  return { total, newLows, realDeals, avgOff };
}

function card(d) {
  const v = VERDICTS[d.signal];
  const unit = d.unit ? esc(d.unit) : "";
  return `<li class="card">
  <div class="meta"><span class="store">${esc(d.store)}</span><span>${esc(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
  <div class="prices"><span class="price">${money(d.price)}${unit}</span><span class="was">${money(d.was)}${unit}</span><span class="off">${offPct(d)}% off</span></div>
  <div class="save">You save ${money(saved(d))}${unit === "" ? "" : " a month"}</div>
  <span class="verdict ${esc(d.signal)}">${esc(v.label)} &middot; ${offPct(d)}% off</span>
  <p class="checked">Checked ${esc(CHECKED_LABEL)} &middot; ${esc(d.source)}</p>
  <a class="go" href="${esc(d.url)}" rel="noopener">Shop at ${esc(d.store)} &rarr;</a>
</li>`;
}

export function board(state) {
  const stats = boardStats(deals);
  const options = (items, current, allLabel) =>
    `<option value="">${allLabel}</option>` +
    items.map((x) => `<option value="${esc(x)}"${x === current ? " selected" : ""}>${esc(x)}</option>`).join("");
  const rows = state.list.map(card).join("");
  return `<section class="hero">
  <h1>Black Friday deals that are <em>actually</em> deals.</h1>
  <p>${stats.total} offers checked by hand on Black Friday itself. Each one shows its store, its sale price, its usual price, when the price was checked — and a verdict on whether the discount is real or just a sticker.</p>
  <div class="stats">
    <div class="stat"><b>${stats.total}</b><span>deals checked</span></div>
    <div class="stat hot"><b>${stats.newLows}</b><span>new all-time lows</span></div>
    <div class="stat good"><b>${stats.realDeals}</b><span>real or strong deals</span></div>
    <div class="stat"><b>${stats.avgOff}%</b><span>average discount</span></div>
  </div>
</section>
<form class="filters" id="filters" onsubmit="return false">
  <label>Search <input type="search" id="q" value="${esc(state.q)}" placeholder="Try &ldquo;AirPods&rdquo; or &ldquo;TV&rdquo;" aria-label="Search deals"></label>
  <label>Category <select id="cat" aria-label="Filter by category">${options(categories, state.cat, "All categories")}</select></label>
  <label>Store <select id="store" aria-label="Filter by store">${options(stores, state.store, "All stores")}</select></label>
  <label>Discount <select id="minoff" aria-label="Filter by minimum discount">
    <option value="0"${state.minoff === 0 ? " selected" : ""}>Any discount</option>
    <option value="25"${state.minoff === 25 ? " selected" : ""}>25% off or more</option>
    <option value="40"${state.minoff === 40 ? " selected" : ""}>40% off or more</option>
    <option value="50"${state.minoff === 50 ? " selected" : ""}>50% off or more</option>
  </select></label>
  <label>Sort <select id="sort" aria-label="Sort deals">
    <option value="off"${state.sort === "off" ? " selected" : ""}>Biggest discount</option>
    <option value="save"${state.sort === "save" ? " selected" : ""}>Biggest saving ($)</option>
    <option value="low"${state.sort === "low" ? " selected" : ""}>Lowest price</option>
    <option value="name"${state.sort === "name" ? " selected" : ""}>Name A–Z</option>
  </select></label>
  <label class="check"><input type="checkbox" id="realonly"${state.realOnly ? " checked" : ""}> Real deals only</label>
  <button type="button" class="clear-btn" id="clear">Clear filters</button>
</form>
<p class="countline" id="count">Showing <b>${state.list.length}</b> of <b>${deals.length}</b> deals</p>
${state.list.length === 0
    ? `<div class="empty"><h2>No deals match those filters</h2><p>Try a shorter search, a different store, or a smaller discount.</p><button type="button" class="clear-btn" id="clear2">Clear filters</button></div>`
    : `<ul class="grid" id="board">${rows}</ul>`}`;
}

export function detail(d) {
  const v = VERDICTS[d.signal];
  const unit = d.unit ? esc(d.unit) : "";
  const per = d.unit ? " a month" : "";
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All ${deals.length} deals</a></p>
  <h1>${esc(d.title)}</h1>
  <p class="meta"><span class="store"><b>${esc(d.store)}</b></span> &middot; ${esc(d.category)} &middot; ${offPct(d)}% off</p>
  <dl class="kv">
    <div><dt>Sale price</dt><dd>${money(d.price)}${unit}</dd></div>
    <div><dt>Usual price</dt><dd>${money(d.was)}${unit}</dd></div>
    <div><dt>You save</dt><dd>${money(saved(d))}${unit}<br><small>${offPct(d)}% off${per}</small></dd></div>
  </dl>
  <div class="verdict-box ${esc(d.signal)}">
    <h2>Verdict: ${esc(v.label)} — ${esc(v.hint)}</h2>
    <p>${esc(d.why)}</p>
  </div>
  <a class="store-btn" href="${esc(d.url)}" rel="noopener">Shop it at ${esc(d.store)} &rarr;</a>
  <p class="source-note">Price checked ${esc(CHECKED_LABEL)}. Read in: ${esc(d.source)}. The link opens the product search at ${esc(d.store)} — check the live price there before you buy, because Black Friday prices move.</p>
  <section class="howto">
    <h2>How we checked this deal</h2>
    <ol>
      <li>The sale price and the usual price were read from the source named above on 27 November 2026.</li>
      <li>The discount was computed from those two prices — never from a store's own “was” sticker alone.</li>
      <li>The verdict weighs the size of the cut and the evidence: a new low needs a tracker or deal site calling it one; a routine sale is a small cut on a product that is barely cheaper than usual.</li>
    </ol>
  </section>
</article>`;
}

export function notFound() {
  return `<div class="empty"><h2>That deal is not on the board</h2><p>It may have sold out or the link may be mistyped.</p><p><a href="#/">See all ${deals.length} deals</a></p></div>`;
}
