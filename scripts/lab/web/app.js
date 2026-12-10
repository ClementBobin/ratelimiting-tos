import { SLIDES } from "/static/slides.js";
import { mountFilm } from "/static/film.js";
import * as S from "/static/scenes.js";
import { getLanguage, setLanguage } from "/static/i18n.js";

const MOUNTS = { cover: S.cover, pipeline: S.pipeline, film: (el) => mountFilm(el), fixed: S.fixedSim, bucket: S.bucketSim, lab: S.lab, state: S.stateSim, choose: S.choose };
const ROUTES = [
  { id: "unlimited", label: "Sans limite", hint: "témoin" },
  { id: "fixed-window", label: "Fenêtre fixe", hint: "limiteur ASP.NET" },
  { id: "token-bucket", label: "Seau à jetons", hint: "mémoire / Redis" },
];
const $ = (s) => document.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const st = { page: 0, busy: false, limit: 5, remaining: null, history: [], results: [], lanes: {}, keys: null, done: {}, taskList: [] };
ROUTES.forEach((r) => (st.lanes[r.id] = { tape: [], ok: 0, ko: 0, last: "Aucune requête pour le moment", retryUntil: 0 }));
const status = (t) => { $("#status").textContent = t; ping(); };
const ping = () => document.dispatchEvent(new Event("labstate"));
const labIndex = () => SLIDES.findIndex((s) => s.visual === "lab");

async function call(route) {
  const t0 = performance.now();
  const res = await fetch(`/api/demo/${route}`);
  const body = await res.json().catch(() => ({}));
  const ms = performance.now() - t0, code = res.status, lane = st.lanes[route];
  if (code !== 200 && code !== 429) throw Error(`${route} a renvoyé le code HTTP ${code}`);
  let retry = 0;
  if (code === 429) {
    retry = Number(res.headers.get("Retry-After"));
    if (!Number.isInteger(body.retryAfterSeconds) || retry !== body.retryAfterSeconds) throw Error(`${route} : réponse 429 sans en-tête Retry-After correspondant`);
  } else if (body.mode !== route || body.message !== "Request accepted.") throw Error(`${route} : contenu de réponse inattendu`);
  if (route === "token-bucket") {
    const rem = res.headers.get("RateLimit-Remaining"), lim = res.headers.get("RateLimit-Limit");
    if (!/^\d+$/.test(rem || "") || !/^\d+$/.test(lim || "")) throw Error("Seau à jetons : en-têtes RateLimit manquants");
    if (code === 200 && body.remainingTokens !== Number(rem)) throw Error("remainingTokens ne correspond pas à RateLimit-Remaining");
    st.remaining = Number(rem); st.limit = Number(lim); st.history.push(st.remaining);
  }
  lane.tape.push(code === 200); lane.tape = lane.tape.slice(-40);
  code === 200 ? lane.ok++ : lane.ko++;
  lane.last = `HTTP ${code} · ${ms.toFixed(0)} ms`;
  lane.retryUntil = code === 429 ? Date.now() + retry * 1000 : 0;
  renderBench();
  document.dispatchEvent(new CustomEvent("apicall", { detail: { route, code } })); ping();
  return { code, retry };
}

function renderBench() {
  $("#bench").innerHTML = ROUTES.map((r) => {
    const l = st.lanes[r.id], bucket = r.id === "token-bucket";
    const pips = `<div class="pips ${bucket ? "" : "ghost"}" aria-hidden="${!bucket}">${Array.from({ length: st.limit }, (_, i) => `<u class="${bucket && st.remaining !== null && i < st.remaining ? "full" : ""}"></u>`).join("")}</div>`;
    return `<article class="lane" data-id="${r.id}"><header><h3>${r.label}</h3><span>${r.hint}</span></header>${pips}
      <div class="tape">${l.tape.map((ok) => `<i class="${ok ? "" : "ko"}"></i>`).join("")}</div>
      <div class="stats"><span class="ok"><b>${l.ok}</b> acceptées</span><span class="ko"><b>${l.ko}</b> rejetées</span></div><small>${l.last}</small></article>`;
  }).join("");
}
setInterval(() => {  // Retry-After countdown without re-rendering the tape
  for (const r of ROUTES) {
    const l = st.lanes[r.id], el = document.querySelector(`[data-id="${r.id}"] small`); if (!el) continue;
    el.textContent = l.retryUntil > Date.now() ? `Bloquée · nouvel essai dans ${((l.retryUntil - Date.now()) / 1000).toFixed(1)} s` : l.last;
  }
}, 200);

const ctx = {
  st, send: (r) => call(r).catch((e) => status(`Arrêt : ${e.message}`)), runLab: () => runLab(),
  tasks(list) { st.taskList = list; paintTasks(); }, done(i) { (st.done[st.page] ??= new Set()).add(i); paintTasks(); },
};
function paintTasks() {
  const d = st.done[st.page] || new Set();
  $("#tasksH").hidden = !st.taskList.length;
  $("#tasks").innerHTML = st.taskList.map((t, i) => `<li class="${d.has(i) ? "done" : ""}">${t}</li>`).join("");
}
let stopScene = null;
function renderVisual() {
  stopScene?.(); stopScene = null; st.keys = null; st.taskList = []; $("#visual").innerHTML = "";
  stopScene = MOUNTS[SLIDES[st.page].visual]($("#visual"), ctx); paintTasks();
}
function render() {
  const s = SLIDES[st.page];
  $("#kicker").textContent = s.kicker || `Stage ${st.page + 1} of ${SLIDES.length}`;
  $("#title").textContent = s.title; $("#subtitle").textContent = s.subtitle; $("#notesText").textContent = s.notes;
  $("#bullets").innerHTML = s.bullets.map((b) => `<li>${b}</li>`).join("");
  $("#rail").innerHTML = SLIDES.map((x, i) => `<button class="${i === st.page ? "on" : i < st.page ? "done" : ""}" data-i="${i}" ${i === st.page ? 'aria-current="step"' : ""}><b></b><span>${x.title}</span></button>`).join("");
  $("#prev").disabled = st.page === 0; $("#next").disabled = st.page === SLIDES.length - 1;
  renderVisual();
}
const go = (i) => { st.page = Math.max(0, Math.min(SLIDES.length - 1, i)); render(); };

function lock(on) { st.busy = on; ["connect", "token", "burst", "run"].forEach((id) => ($("#" + id).disabled = on)); ping(); }
async function guarded(fn) {
  if (st.busy) return;
  lock(true);
  try { await fn(); } catch (e) { status(`Arrêt : ${e.message}`); } finally { lock(false); }
}
function reset() { ROUTES.forEach((r) => Object.assign(st.lanes[r.id], { tape: [], ok: 0, ko: 0, last: "En cours…", retryUntil: 0 })); st.history = []; st.results = []; st.remaining = null; renderBench(); ping(); }
function inputs() {
  const count = Number($("#count").value), timeout = Number($("#timeout").value);
  if (!Number.isInteger(count) || count < 2 || count > 100 || !Number.isInteger(timeout) || timeout < 1 || timeout > 300) throw Error("La rafale doit compter de 2 à 100 requêtes et l’attente doit être de 1 à 300 s.");
  return { count, timeout };
}
const connect = () => guarded(async () => {
  const r = await fetch("/health").catch(() => null), el = $("#conn"), up = r && r.ok;
  el.className = "conn " + (up ? "up" : "down");
  el.querySelector("span").textContent = up ? `Connecté · ${(await (await fetch("/__config")).json()).apiBase}` : "API inaccessible";
  status(up ? "Vérification de l’état de l’API réussie." : "Impossible de joindre l’API. Démarrez-la avec dotnet run, puis réessayez.");
});
const spend = () => guarded(async () => {
  const { code } = await call("token-bucket");
  status(code === 200 ? `HTTP 200 · ${st.remaining} jetons sur ${st.limit} restants` : "HTTP 429 · seau vide, consultez Retry-After");
});
const burst = () => guarded(async () => {
  const { count } = inputs(); reset();
  await Promise.all(ROUTES.map(async (r) => { for (let i = 0; i < count; i++) await call(r.id); }));
  status(`Rafale de ${count} requêtes par route terminée.`);
});

async function runEndpoint(route, count, timeout) {
  let first = await call(route);
  const wait0 = Date.now();
  while (route !== "unlimited" && first.code === 429) {
    if (Date.now() - wait0 > timeout * 1000) throw Error(`${route} est toujours épuisée ; augmentez le délai d’attente ou redémarrez l’API`);
    await sleep(250); first = await call(route);
  }
  const t0 = Date.now(); let accepted = 0, rejected = 0;
  for (let i = 0; i < count; i++) {
    const r = i === 0 ? first : await call(route);
    r.code === 200 ? accepted++ : rejected++;
    status(`${route} : ${i + 1}/${count} · ${accepted} acceptées · ${rejected} limitées`);
  }
  if (route !== "unlimited" && (!accepted || !rejected)) throw Error(`${route} nécessite une rafale plus importante pour montrer les deux résultats`);
  let recovery = null;
  if (route !== "unlimited") {
    const s0 = Date.now();
    for (;;) {
      if ((await call(route)).code === 200) { recovery = (Date.now() - s0) / 1000; break; }
      if (Date.now() - s0 > timeout * 1000) throw Error(`${route} ne s’est pas rétablie en ${timeout} s`);
      await sleep(250);
    }
  }
  return { name: route, accepted, rejected, burst: (Date.now() - t0) / 1000, recovery };
}
const runLab = () => guarded(async () => {
  const { count, timeout } = inputs(); reset(); if (st.page !== labIndex()) go(labIndex());
  for (const r of ROUTES) { st.results.push(await runEndpoint(r.id, count, timeout)); ping(); }
  status("Atelier terminé. Comparez les résultats mesurés.");
});

$("#connect").onclick = connect; $("#token").onclick = spend; $("#burst").onclick = burst; $("#run").onclick = runLab;
$("#language").onclick = () => setLanguage(getLanguage() === "fr" ? "en" : "fr");
$("#prev").onclick = () => go(st.page - 1); $("#next").onclick = () => go(st.page + 1);
$("#rail").onclick = (e) => { const b = e.target.closest("button"); if (b) go(Number(b.dataset.i)); };
const present = () => { document.body.classList.toggle("present"); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); };
$("#full").onclick = present;
addEventListener("keydown", (e) => {
  const t = e.target;
  if (t.matches("input,select") || e.metaKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (k === "arrowright") go(st.page + 1); else if (k === "arrowleft") go(st.page - 1);
  else if (k === " ") { if (t.matches("button,[tabindex]")) return; e.preventDefault(); (st.keys?.space || spend)(); }
  else if (k === "b") (st.keys?.b || burst)();
  else if (k === "n") $("#notes").open = !$("#notes").open; else if (k === "f") present();
});
render(); renderBench(); connect();
