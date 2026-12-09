const SCENES = ["sunrise", "night", "ocean", "forest", "dusk"];
const IMG_PATH = "img/";            // relative, so it works on Flask and Spring Boot
const AUTO_MS = 8000;

let current = null;                 // {id, text, author, category}
let category = "all";
let sceneIndex = -1;
let layerA = true;
let autoTimer = null;
let favorites = loadFavs();

const $ = (id) => document.getElementById(id);

/* ---------- saved quotes (stored in the browser) ---------- */
function loadFavs() {
  try { return JSON.parse(localStorage.getItem("favQuotes") || "[]"); }
  catch (e) { return []; }
}
function saveFavs() {
  try { localStorage.setItem("favQuotes", JSON.stringify(favorites)); } catch (e) {}
}
const isFav = (q) => q && favorites.some((f) => f.id === q.id);

/* ---------- background pictures ---------- */
function changeScene() {
  let next;
  do { next = Math.floor(Math.random() * SCENES.length); } while (next === sceneIndex);
  sceneIndex = next;
  const incoming = document.querySelector(layerA ? ".bg-a" : ".bg-b");
  const outgoing = document.querySelector(layerA ? ".bg-b" : ".bg-a");
  incoming.style.backgroundImage = "url(" + IMG_PATH + SCENES[next] + ".svg)";
  incoming.classList.add("show");
  outgoing.classList.remove("show");
  layerA = !layerA;
}

/* ---------- quotes ---------- */
async function newQuote() {
  const card = $("card");
  card.classList.add("fading");
  try {
    const params = new URLSearchParams({ category: category });
    if (current) params.set("exclude", current.id);
    const res = await fetch("/api/quote?" + params.toString());
    const q = await res.json();
    await new Promise((r) => setTimeout(r, 300));
    current = q;
    $("quote-text").textContent = q.text;
    $("quote-author").textContent = q.author;
    updateLike();
    changeScene();
  } catch (e) {
    $("quote-text").textContent = "Could not load a quote. Please try again.";
    $("quote-author").textContent = "";
  }
  card.classList.remove("fading");
}

/* ---------- buttons ---------- */
function updateLike() {
  const b = $("btn-like");
  const on = isFav(current);
  b.innerHTML = on ? "&#9829;" : "&#9825;";
  b.classList.toggle("on", on);
}

function toggleLike() {
  if (!current) return;
  if (isFav(current)) {
    favorites = favorites.filter((f) => f.id !== current.id);
    toast("Removed from saved");
  } else {
    favorites.unshift(current);
    toast("Saved!");
  }
  saveFavs();
  updateLike();
  renderFavs();
  const b = $("btn-like");
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
}

async function copyQuote() {
  if (!current) return;
  const text = "“" + current.text + "” — " + current.author;
  try { await navigator.clipboard.writeText(text); toast("Copied to clipboard"); }
  catch (e) { toast("Copy not supported here"); }
}

async function shareQuote() {
  if (!current) return;
  const text = "“" + current.text + "” — " + current.author;
  if (navigator.share) {
    try { await navigator.share({ title: "Daily Quotes", text: text }); } catch (e) {}
  } else {
    window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(text), "_blank");
  }
}

function toggleAuto() {
  const b = $("btn-auto");
  if (autoTimer) {
    clearInterval(autoTimer); autoTimer = null;
    b.innerHTML = "&#9654;"; b.classList.remove("on"); toast("Auto-change off");
  } else {
    autoTimer = setInterval(newQuote, AUTO_MS);
    b.innerHTML = "&#10074;&#10074;"; b.classList.add("on"); toast("New quote every 8 seconds");
  }
}

/* ---------- saved drawer ---------- */
function renderFavs() {
  const list = $("fav-list");
  list.innerHTML = "";
  favorites.forEach(function (f) {
    const li = document.createElement("li");
    const p = document.createElement("span");
    p.textContent = "“" + f.text + "”";
    const s = document.createElement("small");
    s.textContent = "— " + f.author;
    const x = document.createElement("button");
    x.innerHTML = "&times;";
    x.setAttribute("aria-label", "Remove");
    x.addEventListener("click", function () {
      favorites = favorites.filter((v) => v.id !== f.id);
      saveFavs(); renderFavs(); updateLike();
    });
    li.append(p, s, x);
    list.appendChild(li);
  });
  $("fav-count").textContent = favorites.length;
  $("fav-empty").style.display = favorites.length ? "none" : "block";
}

function setDrawer(open) {
  $("drawer").classList.toggle("open", open);
  $("drawer").setAttribute("aria-hidden", String(!open));
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- wiring ---------- */
$("btn-new").addEventListener("click", newQuote);
$("btn-like").addEventListener("click", toggleLike);
$("btn-copy").addEventListener("click", copyQuote);
$("btn-share").addEventListener("click", shareQuote);
$("btn-auto").addEventListener("click", toggleAuto);
$("open-favs").addEventListener("click", () => setDrawer(true));
$("close-favs").addEventListener("click", () => setDrawer(false));

document.querySelectorAll(".chip").forEach(function (chip) {
  chip.addEventListener("click", function () {
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    category = chip.dataset.cat;
    current = null;
    newQuote();
  });
});

document.addEventListener("keydown", function (e) {
  if (e.code === "Space" && e.target.tagName !== "BUTTON") { e.preventDefault(); newQuote(); }
  if (e.key === "Escape") setDrawer(false);
});

renderFavs();
newQuote();
