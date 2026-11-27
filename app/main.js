// Deal Board: a Black Friday deal finder that runs from static files, no network.
// Routes are hash routes so the site works from file:// as well as any static host:
//   #/                 the board (filters live in the hash query, e.g. #/?sort=saving)
//   #/deal/<id>        one deal, with a same-product cross-store comparison
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { detailPage, listPage, missingPage, pctOff, saveAmt } from "./views.js";

const app = document.getElementById("app");

function readState() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query ?? "");
  return {
    path: path ?? "",
    q: params.get("q") ?? "",
    cat: params.get("cat") ?? "",
    store: params.get("store") ?? "",
    min: params.get("min") ?? "0",
    sort: params.get("sort") ?? "discount",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.min && state.min !== "0") params.set("min", state.min);
  if (state.sort && state.sort !== "discount") params.set("sort", state.sort);
  const qs = params.toString();
  location.hash = "#/" + (qs ? "?" + qs : "");
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const min = Number(state.min) || 0;
  let shown = deals.filter(
    (d) =>
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.cat === "" || d.category === state.cat) &&
      (state.store === "" || d.store === state.store) &&
      pctOff(d) >= min,
  );
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a) || saveAmt(b) - saveAmt(a),
    saving: (a, b) => saveAmt(b) - saveAmt(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  shown = [...shown].sort(by[state.sort] ?? by.discount);
  return shown;
}

function stats() {
  const totalSave = deals.reduce((sum, d) => sum + saveAmt(d), 0);
  return {
    count: deals.length,
    stores: new Set(deals.map((d) => d.store)).size,
    totalSave: Math.round(totalSave * 100) / 100,
    hot: deals.filter((d) => pctOff(d) >= 50).length,
    best: Math.max(...deals.map(pctOff)),
  };
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const dealMatch = state.path.match(/^deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Board`;
    app.innerHTML = found ? detailPage(found, deals) : missingPage();
  } else {
    document.title = "Deal Board — Black Friday deals, checked live";
    app.innerHTML = listPage(applyFilters(state), state, stats());
    const form = document.getElementById("filters");
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", () => {
      const data = new FormData(form);
      writeState({
        q: String(data.get("q") ?? ""),
        cat: String(data.get("cat") ?? ""),
        store: String(data.get("store") ?? ""),
        min: String(data.get("min") ?? "0"),
        sort: String(data.get("sort") ?? "discount"),
      });
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
