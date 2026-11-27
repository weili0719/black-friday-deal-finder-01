// FridayFinds: the board and the deal page, on hash routes.
//
//   #/                 the board, with search and filters
//   #/deal/<id>        one deal, with its verdict and check notes
//
// Filter state lives in the URL hash query (for example
// #/?q=airpods&cat=Audio&minoff=40) so a filtered view can be linked to,
// reloaded and screenshotted. window.__shotReady is false while a page
// renders and true once it is on screen, so a screenshot script knows
// when to capture.

import { deals } from "./data.js";
import { board, detail, notFound, offPct, saved } from "./views.js";

const app = document.getElementById("app");

function readState() {
  const query = new URLSearchParams(location.hash.replace(/^#\/\??/, ""));
  const state = {
    q: query.get("q") || "",
    cat: query.get("cat") || "",
    store: query.get("store") || "",
    minoff: Number(query.get("minoff") || 0),
    sort: query.get("sort") || "off",
    realOnly: query.get("real") === "1",
  };
  let list = deals.filter((d) => {
    if (state.q && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(state.q.toLowerCase()) === -1) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (offPct(d) < state.minoff) return false;
    if (state.realOnly && d.signal !== "new-low" && d.signal !== "strong") return false;
    return true;
  });
  const by = {
    off: (a, b) => offPct(b) - offPct(a) || saved(b) - saved(a),
    save: (a, b) => saved(b) - saved(a) || offPct(b) - offPct(a),
    low: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  list = [...list].sort(by[state.sort] || by.off);
  return { ...state, list };
}

function writeHash(state) {
  const query = new URLSearchParams();
  if (state.q) query.set("q", state.q);
  if (state.cat) query.set("cat", state.cat);
  if (state.store) query.set("store", state.store);
  if (state.minoff) query.set("minoff", String(state.minoff));
  if (state.sort !== "off") query.set("sort", state.sort);
  if (state.realOnly) query.set("real", "1");
  const tail = query.toString();
  history.replaceState(null, "", tail ? `#/?${tail}` : "#/");
}

function wireBoard(state) {
  const form = document.getElementById("filters");
  if (!form) return;
  const apply = () => {
    const next = {
      q: document.getElementById("q").value.trim(),
      cat: document.getElementById("cat").value,
      store: document.getElementById("store").value,
      minoff: Number(document.getElementById("minoff").value),
      sort: document.getElementById("sort").value,
      realOnly: document.getElementById("realonly").checked,
    };
    writeHash(next);
    render();
  };
  document.getElementById("q").addEventListener("input", apply);
  for (const id of ["cat", "store", "minoff", "sort", "realonly"]) {
    document.getElementById(id).addEventListener("change", apply);
  }
  const reset = () => {
    history.replaceState(null, "", "#/");
    render();
  };
  const clear = document.getElementById("clear");
  if (clear) clear.addEventListener("click", reset);
  const clear2 = document.getElementById("clear2");
  if (clear2) clear2.addEventListener("click", reset);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = found ? `${found.title} | FridayFinds` : "Not found | FridayFinds";
    app.innerHTML = found ? detail(found) : notFound();
  } else {
    const state = readState();
    document.title = "FridayFinds — Real Black Friday Deals, Checked 27 Nov 2026";
    app.innerHTML = board(state);
    wireBoard(state);
  }
  app.setAttribute("aria-busy", "false");
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
