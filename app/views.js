// HTML for the deal board, built from the deal data. Every value is escaped
// before it goes into the page, so a deal's text can never break the markup.

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saveAmt = (d) => d.was - d.price;
export const when = (iso) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

// The verdict: is this really a deal? Scored from the discount alone, and
// labelled honestly — a small cut on a real product is a routine cut, not a
// doorbuster, and the note on each deal says what the evidence is.
export function verdict(d) {
  const p = pctOff(d);
  if (p >= 50) return { label: "Real deal", tone: "hot", why: `${p}% off — half price or better` };
  if (p >= 40) return { label: "Strong price", tone: "good", why: `${p}% off — a steep, genuine cut` };
  if (p >= 30) return { label: "Good price", tone: "ok", why: `${p}% off — worth buying if you want it` };
  return { label: "Routine cut", tone: "meh", why: `Only ${p}% off — buy it for the product, not the discount` };
}

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="badge ${v.tone}">${escape(v.label)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmt(d))}</p>
  <p class="meta">Checked ${when(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">Buy at ${escape(d.store)} &nearr;</a>
  <a class="link" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function listPage(deals, state, stats) {
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const opt = (list, cur, all) =>
    list.map((x) => `<option value="${escape(x)}"${x === cur ? " selected" : ""}>${escape(x)}</option>`).join("");
  return `<section class="hero">
  <h1>Black Friday, checked.</h1>
  <p class="lede">${stats.count} real deals from ${stats.stores} stores, checked live on Black Friday, Nov 27, 2026.
  Every price was read from a deals source that names the store — no invented prices, no inflated "was" prices
  without a source. Total savings across the board: <strong>${usd(stats.totalSave)}</strong>.</p>
  <p class="strip"><span><strong>${stats.count}</strong> deals</span><span><strong>${stats.hot}</strong> real deals (50%+ off)</span>
  <span><strong>${usd(stats.totalSave)}</strong> total savings</span><span><strong>${stats.best}%</strong> biggest cut</span></p>
</section>
<form class="controls" id="filters">
  <label>Search <input type="search" name="q" value="${escape(state.q)}" placeholder="AirPods, Dyson, LEGO&hellip;"></label>
  <label>Category <select name="cat"><option value="">All categories</option>${opt(cats, state.cat)}</select></label>
  <label>Store <select name="store"><option value="">All stores</option>${opt(stores, state.store)}</select></label>
  <label>Min. discount <select name="min"><option value="0">Any discount</option>
    <option value="30"${state.min === "30" ? " selected" : ""}>30% off or more</option>
    <option value="40"${state.min === "40" ? " selected" : ""}>40% off or more</option>
    <option value="50"${state.min === "50" ? " selected" : ""}>50% off or more</option></select></label>
  <label>Sort by <select name="sort">
    <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
    <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
    <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
    <option value="name"${state.sort === "name" ? " selected" : ""}>Name A–Z</option></select></label>
</form>
<p class="count" id="count" aria-live="polite">Showing ${deals.length} deal${deals.length === 1 ? "" : "s"}</p>
<div class="grid" id="grid">${deals.map(card).join("") || '<p class="empty">No deal matches those filters. Try clearing the search.</p>'}</div>`;
}

export function compareBlock(d, all) {
  if (!d.group) return "";
  const others = all.filter((x) => x.group === d.group && x.id !== d.id);
  if (others.length === 0) return "";
  const rows = [d, ...others]
    .map((x) => `<tr><td>${escape(x.store)}</td><td><strong>${usd(x.price)}</strong></td><td>${usd(x.was)}</td><td>${pctOff(x)}% off</td>
    <td><a href="${escape(x.url)}" target="_blank" rel="noopener">Shop &nearr;</a></td></tr>`)
    .join("");
  const cheapest = [d, ...others].reduce((a, b) => (b.price < a.price ? b : a));
  return `<section class="compare"><h2>Same product, other stores</h2>
  <p>Cheapest right now: <strong>${escape(cheapest.store)} at ${usd(cheapest.price)}</strong>.</p>
  <table><thead><tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Discount</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>`;
}

export function detailPage(d, all) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-top"><span class="cat">${escape(d.category)}</span><span class="badge ${v.tone}">${escape(v.label)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmt(d))} — ${escape(v.why)}.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${when(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="note"><strong>Why this verdict:</strong> ${escape(d.note)}</p>
  <p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">Buy it at ${escape(d.store)} &nearr;</a></p>
  <p class="fine">Prices move and stock runs out on Black Friday. Confirm the price on the store page before you buy.</p>
</article>
${compareBlock(d, all)}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at that address. <a href="#/">See all deals</a>.</p>`;
}
