// Interactive scenes. Each mount(el, ctx) draws into `el` and returns a cleanup function.
import { GOO, u01, T, blob, arrow, box, tabs, loop } from "/static/kit.js";
const OK = "var(--ok)", KO = "var(--ko)", SYS = "var(--sys)", TOK = "var(--token)";
const burst = (fn, n = 5) => { for (let i = 0; i < n; i++) setTimeout(fn, i * 150); };

export function cover(el) {
  el.innerHTML = `<div class="cover-art"><svg class="fsvg" viewBox="0 0 640 340" role="img" aria-label="Des clients envoient des requêtes à une API protégée par un limiteur de débit">
    <circle cx="320" cy="170" r="142" fill="var(--sys-bg)" opacity=".55"/>
    ${arrow("M162 150H245")}${arrow("M395 150H478", "ok")}
    ${box(42, 122, 120, 56, "Clients", "requêtes", "sys")}
    ${box(245, 122, 150, 56, "Limiteur", "contrôle du débit", "tok")}
    ${box(478, 122, 120, 56, "API", "200 · 429", "ok")}
    ${T(320, 232, "Trois stratégies, un même objectif : une API disponible", "t")}
    <rect x="55" y="267" width="145" height="34" rx="17" fill="var(--sys-bg)"/><text class="s" x="127" y="289" text-anchor="middle">Sans limite</text>
    <rect x="247" y="267" width="145" height="34" rx="17" fill="var(--ok-bg)"/><text class="s" x="319" y="289" text-anchor="middle">Fenêtre fixe</text>
    <rect x="440" y="267" width="145" height="34" rx="17" fill="#fff4d6"/><text class="s" x="512" y="289" text-anchor="middle">Seau à jetons</text>
  </svg></div>`;
}

// ---------- 1. Pipeline: real requests, click-to-explain blocks ----------
const NODES = [
  ["client", 8, 150, 90, 56, "Client", "GET /api/demo", "", "uft", "Le client envoie GET /api/demo/<route>. Dans cette démonstration, son adresse IP sert de clé de limitation du débit."],
  ["routing", 123, 150, 100, 56, "Routage", "", "", "uft", "Le routage choisit le point de terminaison et, avec lui, la stratégie de limitation du débit."],
  ["mw", 248, 150, 130, 56, "Seau à jetons", "intergiciel", "sys", "t", "L’intergiciel consomme un jeton par requête sur /token-bucket. Si le seau est vide, il renvoie 429 avec Retry-After."],
  ["lim", 403, 150, 100, 56, "Limiteur", "fenêtre fixe", "tok", "f", "Le limiteur intégré à ASP.NET compte les requêtes par fenêtre sur /fixed-window et renvoie 429 lorsque le quota est épuisé."],
  ["ctrl", 528, 150, 104, 56, "Contrôleur", "200 + JSON", "ok", "uft", "Le contrôleur construit la réponse JSON. Sur /token-bucket, il indique aussi le nombre de jetons restants."],
  ["rej", 260, 14, 240, 46, "429 + Retry-After", "requête rejetée", "ko", "ft", "Les requêtes rejetées s’arrêtent ici : HTTP 429 et un en-tête Retry-After indiquant au client quand réessayer."],
  ["store", 248, 262, 130, 52, "Stockage des jetons", "mémoire | Redis", "sys", "t", "Le stockage conserve les jetons de chaque client : en mémoire dans le processus ou dans Redis avec un script Lua atomique."],
];
const STOP = { unlimited: 0, "fixed-window": 453, "token-bucket": 313 }, LANE = { unlimited: 168, "fixed-window": 178, "token-bucket": 188 }, KEY = { unlimited: "u", "fixed-window": "f", "token-bucket": "t" };
const ROUTE_NAMES = ["unlimited", "fixed-window", "token-bucket"];

export function pipeline(el, ctx) {
  let route = "token-bucket"; const sent = new Set();
  el.innerHTML = `<div class="film sim">${tabs(["Sans limite", "Fenêtre fixe", "Seau à jetons"], 2)}
    <svg class="fsvg" viewBox="0 0 640 340">${GOO}
      ${arrow("M98 178H123")}${arrow("M223 178H248")}${arrow("M378 178H403")}${arrow("M503 178H528")}${arrow("M313 150V60", "ko")}${arrow("M453 150V60", "ko")}${arrow("M313 262V206", "", true)}
      ${T(308, 138, "seau vide", "s", "end")}${T(458, 138, "fenêtre pleine", "s", "start")}
      ${NODES.map((n) => `<g class="node" data-id="${n[0]}" data-on="${n[8]}" tabindex="0" role="button" aria-label="${n[5]}">${box(n[1], n[2], n[3], n[4], n[5], n[6], n[7])}</g>`).join("")}
      <g id="packets" filter="url(#goo)"></g></svg>
    <div class="fbar"><button id="send" class="primary">Envoyer une requête <kbd>Espace</kbd></button><span class="cnt">un véritable appel HTTP à votre API</span></div>
    <p class="hint" id="hint">Choisissez une route et envoyez une requête. Cliquez sur un bloc pour découvrir son rôle.</p></div>`;
  const hint = (s) => (el.querySelector("#hint").textContent = s);
  const setRoute = (r) => { route = r; el.querySelectorAll(".ftabs button").forEach((b, i) => b.setAttribute("aria-selected", ROUTE_NAMES[i] === r)); el.querySelectorAll(".node").forEach((n) => n.classList.toggle("dim", !n.dataset.on.includes(KEY[r]))); };
  setRoute(route);
  el.querySelector(".ftabs").onclick = (e) => { const b = e.target.closest("button"); if (b) setRoute(ROUTE_NAMES[b.dataset.k]); };
  const info = (n) => { hint(NODES.find((x) => x[0] === n.dataset.id)[9]); if (n.dataset.id === "mw") ctx.done(1); };
  el.querySelectorAll(".node").forEach((n) => { n.onclick = () => info(n); n.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); info(n); } }; });
  const send = () => ctx.send(route);
  el.querySelector("#send").onclick = send;
  ctx.st.keys = { space: send, b: () => burst(send, 6) };
  ctx.tasks(["Envoyez une requête sur chacune des trois routes", "Cliquez sur le bloc Seau à jetons pour découvrir son rôle", "Videz le seau : envoyez rapidement 6 requêtes sur /token-bucket (B)"]);

  function fly(r, code) {
    const g = el.querySelector("#packets"); if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rejected = code === 429, y0 = LANE[r], endX = rejected ? STOP[r] : 575, d1 = (endX - 40) * 1.3, d2 = 320, t0 = performance.now();
    const dots = [0, 1, 2, 3].map((i) => { const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("r", 7 - i); c.style.fill = SYS; g.append(c); return c; });
    (function step(now) {
      let alive = false;
      dots.forEach((d, i) => {
        const t = now - t0 - i * 70; if (t < 0) { alive = true; d.setAttribute("cx", -20); return; }
        const x = Math.min(endX, 40 + (t / d1) * (endX - 40)); let y = y0;
        if (rejected && t > d1) y = y0 - Math.min(1, (t - d1) / d2) * (y0 - 66);
        d.setAttribute("cx", x); d.setAttribute("cy", y);
        d.style.fill = rejected && t > d1 ? KO : !rejected && x > 503 ? OK : SYS;
        if (t < d1 + (rejected ? d2 : 0) + 60) alive = true; else d.style.opacity = 0;
      });
      alive ? requestAnimationFrame(step) : dots.forEach((d) => d.remove());
    })(t0);
  }
  const onCall = (e) => {
    const { route: r, code } = e.detail; fly(r, code); sent.add(r);
    if (sent.size === 3) ctx.done(0); if (r === "token-bucket" && code === 429) ctx.done(2);
    hint(code === 200 ? `/${r} : requête acceptée, le contrôleur a construit la réponse.` : `/${r} : HTTP 429, arrêtée ${r === "token-bucket" ? "par l’intergiciel : le seau est vide" : "par le limiteur : la fenêtre est pleine"}.`);
  };
  document.addEventListener("apicall", onCall);
  return () => { document.removeEventListener("apicall", onCall); ctx.st.keys = null; };
}

// ---------- 2. Fixed window sandbox ----------
export function fixedSim(el, ctx) {
  const S = { limit: 5, win: 6000, start: performance.now(), used: 0, acc: [], blobs: [], ok: 0, ko: 0, flash: 0, boundary: 0, msg: "Envoyez des requêtes et observez la porte.", hit429: false };
  el.innerHTML = `<div class="film sim"><svg class="fsvg" viewBox="0 0 640 290">${GOO}<g id="sc"></g></svg>
    <div class="fbar"><button id="send" class="primary">Envoyer une requête <kbd>Espace</kbd></button><button id="b5">Rafale ×5</button><button id="rst">Réinitialiser</button><span class="cnt" id="cnt"></span></div>
    <div class="sliders"><label>Quota <input id="lim" type="range" min="2" max="10" value="5"> <b id="limv">5</b></label><label>Fenêtre <input id="win" type="range" min="4" max="12" value="6"> <b id="winv">6 s</b></label></div>
    <p class="hint" id="hint"></p></div>`;
  const q = (s) => el.querySelector(s);
  const roll = (now) => { if (now - S.start >= S.win) { S.start += Math.floor((now - S.start) / S.win) * S.win; S.used = 0; S.flash = now; S.msg = "Fenêtre réinitialisée : le quota est à nouveau plein."; if (S.hit429) ctx.done(2); } };
  const send = () => {
    const now = performance.now(); roll(now); const pass = S.used < S.limit;
    S.blobs.push({ t: now, pass });
    if (pass) { S.used++; S.ok++; S.acc = S.acc.filter((t) => now - t < 1500).concat(now); S.msg = `${S.used} autorisations utilisées sur ${S.limit}.`;
      if (S.acc.length > S.limit) { S.boundary = now; S.msg = `Rafale à la frontière : ${S.acc.length} requêtes acceptées en 1,5 s, soit plus que le quota de ${S.limit}.`; ctx.done(3); } }
    else { S.ko++; S.hit429 = true; S.msg = `429 : quota épuisé. Réessayez dans ${((S.win - (now - S.start)) / 1000).toFixed(1)} s.`; ctx.done(1); }
    if (S.used >= S.limit) ctx.done(0);
  };
  q("#send").onclick = send; q("#b5").onclick = () => burst(send);
  q("#rst").onclick = () => Object.assign(S, { start: performance.now(), used: 0, acc: [], blobs: [], ok: 0, ko: 0, msg: "Réinitialisé." });
  q("#lim").oninput = (e) => { S.limit = +e.target.value; S.used = Math.min(S.used, S.limit); q("#limv").textContent = S.limit; };
  q("#win").oninput = (e) => { S.win = e.target.value * 1000; S.start = performance.now(); q("#winv").textContent = e.target.value + " s"; };
  ctx.st.keys = { space: send, b: () => burst(send) };
  ctx.tasks(["Épuisez rapidement tout le quota (Rafale ×5)", "Obtenez une réponse 429 en envoyant une requête supplémentaire", "Attendez la réinitialisation de la fenêtre", "Provoquez une rafale à la frontière : envoyez des requêtes juste avant et après la réinitialisation"]);
  const stop = loop((now) => {
    roll(now); S.blobs = S.blobs.filter((b) => now - b.t < 1300);
    let ok = "", bad = "";
    S.blobs.forEach((b) => { const a = now - b.t;
      if (a < 600) ok += blob(40 + (a / 600) * 260, 150, SYS);
      else if (b.pass) ok += blob(300 + ((a - 600) / 600) * 260, 150, OK);
      else { const k = (a - 600) / 600; bad += blob(300 - k * 70, 150 - Math.sin(k * Math.PI) * 50 + k * 30, KO, 7, 1 - k); } });
    const closed = S.used >= S.limit, w = Math.min(24, 250 / S.limit), x0 = 628 - S.limit * (w + 6), prog = (now - S.start) / S.win;
    const pips = Array.from({ length: S.limit }, (_, i) => `<rect x="${x0 + i * (w + 6)}" y="52" width="${w}" height="26" rx="4" fill="${i < S.used ? (closed ? KO : OK) : "var(--line)"}"/>`).join("");
    q("#sc").innerHTML = `<line x1="20" y1="150" x2="580" y2="150" stroke="var(--line)" stroke-width="2"/><g filter="url(#goo)">${ok}</g>${bad}
      <circle cx="90" cy="70" r="26" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="90" cy="70" r="26" fill="none" stroke="${now - S.flash < 700 ? OK : SYS}" stroke-width="7" stroke-dasharray="163" stroke-dashoffset="${163 * (1 - prog)}" transform="rotate(-90 90 70)"/>
      ${T(90, 112, "réinitialisation dans " + ((S.win - (now - S.start)) / 1000).toFixed(1) + " s")}${T(x0, 44, "autorisations utilisées", "s", "start")}${pips}
      <rect x="296" y="${closed ? 110 : 84}" width="8" height="${closed ? 80 : 24}" rx="3" fill="${closed ? KO : OK}"/><rect x="290" y="190" width="20" height="10" rx="3" fill="var(--ink)"/>
      ${T(300, 235, closed ? "porte fermée : HTTP 429" : "porte ouverte", "t")}${now - S.boundary < 2500 ? T(320, 268, "Rafale à la frontière !", "t").replace("<text", `<text style="fill:${KO};font-size:18px"`) : ""}`;
    q("#hint").textContent = S.msg; q("#cnt").textContent = `${S.ok} acceptées · ${S.ko} rejetées`;
  });
  return () => { stop(); ctx.st.keys = null; };
}

// ---------- 3. Token bucket sandbox ----------
export function bucketSim(el, ctx) {
  const S = { cap: 5, rate: 0.5, L: 5, last: performance.now(), blobs: [], ok: 0, ko: 0, hit: false, back: false, msg: "Envoyez des requêtes et observez le seau se vider." };
  el.innerHTML = `<div class="film sim"><svg class="fsvg" viewBox="0 0 640 290">${GOO}<g id="sc"></g></svg>
    <div class="fbar"><button id="send" class="primary">Envoyer une requête <kbd>Espace</kbd></button><button id="b5">Rafale ×5</button><button id="rst">Réinitialiser</button><span class="cnt" id="cnt"></span></div>
    <div class="sliders"><label>Capacité <input id="cap" type="range" min="2" max="10" value="5"> <b id="capv">5</b></label><label>Recharge <input id="rate" type="range" min="2" max="20" value="5"> <b id="ratev">0.5/s</b></label></div>
    <p class="hint" id="hint"></p></div>`;
  const q = (s) => el.querySelector(s), upd = (now) => { S.L = Math.min(S.cap, S.L + ((now - S.last) * S.rate) / 1000); S.last = now; };
  const send = () => {
    const now = performance.now(); upd(now); const pass = S.L >= 1; S.blobs.push({ t: now, pass });
    if (pass) { S.L -= 1; S.ok++; S.msg = S.ko ? "Acceptée : un jeton rechargé a été consommé." : "Acceptée : une rafale est possible tant qu’il reste des jetons."; }
    else { S.ko++; S.hit = true; S.back = false; S.msg = `429 : le seau est vide. Prochain jeton dans ${((1 - S.L) / S.rate).toFixed(1)} s.`; ctx.done(0); }
  };
  q("#send").onclick = send; q("#b5").onclick = () => burst(send);
  q("#rst").onclick = () => Object.assign(S, { L: S.cap, last: performance.now(), blobs: [], ok: 0, ko: 0, hit: false, msg: "Réinitialisé : le seau est plein." });
  q("#cap").oninput = (e) => { S.cap = +e.target.value; S.L = Math.min(S.L, S.cap); q("#capv").textContent = S.cap; ctx.done(2); };
  q("#rate").oninput = (e) => { S.rate = e.target.value / 10; q("#ratev").textContent = S.rate.toFixed(1) + "/s"; ctx.done(2); };
  ctx.st.keys = { space: send, b: () => burst(send) };
  ctx.tasks(["Videz le seau : envoyez rapidement des requêtes jusqu’à obtenir une réponse 429", "Attendez : un jeton revient tout seul", "Déplacez un curseur, puis envoyez une nouvelle rafale et comparez"]);
  const SHAPE = "M220 80H420L395 232H245Z";
  const stop = loop((now) => {
    upd(now); if (S.hit && !S.back && S.L >= 1) { S.back = true; S.msg = "Un jeton est revenu : la recharge est continue, sans réinitialisation brutale."; ctx.done(1); }
    S.blobs = S.blobs.filter((b) => now - b.t < 1300); let ok = "", bad = "";
    S.blobs.forEach((b) => { const a = now - b.t;
      if (a < 600) ok += blob(40 + (a / 600) * 185, 100, SYS);
      else if (b.pass) ok += blob(350 + ((a - 600) / 650) * 230, 212, OK);
      else { const k = (a - 600) / 600; bad += blob(225 - k * 60, 92 - Math.sin(k * Math.PI) * 40 + k * 40, KO, 7, 1 - k); } });
    const f = S.L / S.cap, drips = S.L < S.cap - 0.02 ? [0, 1, 2].map((i) => { const k = (now / 450 + i / 3) % 1; return blob(320, 26 + k * 48, TOK, 4, 1 - k * 0.6); }).join("") : "";
    q("#sc").innerHTML = `<clipPath id="bk"><path d="${SHAPE}"/></clipPath><rect x="200" y="${232 - 152 * f}" width="240" height="${152 * f}" fill="${TOK}" opacity=".85" clip-path="url(#bk)"/><path d="${SHAPE}" fill="none" stroke="var(--ink)" stroke-width="2"/>
      <g filter="url(#goo)">${ok}</g>${bad}${drips}${T(320, 160, S.L.toFixed(1) + " / " + S.cap, "t").replace("<text", '<text style="font-size:20px"')}${T(320, 180, S.L < 1 ? `prochain jeton dans ${((1 - S.L) / S.rate).toFixed(1)} s` : S.L < S.cap - 0.02 ? "recharge" : "plein")}
      <line x1="395" y1="212" x2="590" y2="212" stroke="var(--line)" stroke-width="2"/>${T(80, 128, "requêtes")}${T(500, 245, "200 autorisé")}${T(150, 62, "vide = 429")}`;
    q("#hint").textContent = S.msg; q("#cnt").textContent = `${S.ok} acceptées · ${S.ko} rejetées`;
  });
  return () => { stop(); ctx.st.keys = null; };
}

// ---------- 4. Live lab: real API results ----------
export function lab(el, ctx) {
  el.innerHTML = `<div class="film sim"><div class="fbar"><button id="run" class="primary">Lancer l’atelier complet</button><span class="cnt" id="msg"></span></div>
    <svg class="fsvg" viewBox="0 0 640 240"><g id="bars"></g></svg><svg class="fsvg" viewBox="0 0 640 120"><g id="trace"></g></svg>
    <p class="hint">Les barres comptent toutes les requêtes envoyées à une route, y compris les attentes. Les barres pâles sont toujours en cours. La courbe représente le solde de jetons indiqué par RateLimit-Remaining.</p></div>`;
  const st = ctx.st, q = (s) => el.querySelector(s);
  ctx.tasks(["Connectez-vous, puis lancez l’atelier complet (environ 12 s)", "Observez les barres grandir tandis que les voies se remplissent ci-dessous", "Consultez les délais de rétablissement : combien de temps chaque limiteur est resté fermé"]);
  q("#run").onclick = () => ctx.runLab();
  const draw = () => {
    q("#run").disabled = st.busy; q("#msg").textContent = document.querySelector("#status").textContent;
    const rows = ["unlimited", "fixed-window", "token-bucket"].map((n) => { const r = st.results.find((x) => x.name === n), l = st.lanes[n]; return { n, r, a: r ? r.accepted : l.ok, k: r ? r.rejected : l.ko }; });
    const max = Math.max(1, ...rows.flatMap((x) => [x.a, x.k])), h = (v) => (v / max) * 120;
    q("#bars").innerHTML = rows.some((x) => x.a + x.k) ? T(20, 22, "■ acceptées", "s", "start").replace("<text", `<text style="fill:${OK}"`) + T(110, 22, "■ 429", "s", "start").replace("<text", `<text style="fill:${KO}"`) +
      rows.map((x, i) => { const bx = 70 + i * 200, o = x.r ? 1 : 0.45;
        return `<rect x="${bx}" y="${170 - h(x.a)}" width="50" height="${h(x.a)}" rx="4" fill="${OK}" opacity="${o}"/><rect x="${bx + 56}" y="${170 - h(x.k)}" width="50" height="${h(x.k)}" rx="4" fill="${KO}" opacity="${o}"/>` +
          T(bx + 25, 164 - h(x.a), x.a) + T(bx + 81, 164 - h(x.k), x.k) + T(bx + 53, 192, x.n, "t") +
          T(bx + 53, 210, x.n === "unlimited" ? "témoin" : x.r ? `rétabli en ${x.r.recovery.toFixed(1)} s` : "mesure en cours…"); }).join("")
      : T(320, 120, "Lancez l’atelier complet ou envoyez une rafale pour remplir le graphique.");
    const n = st.limit, hs = st.history.slice(-60);
    q("#trace").innerHTML = T(12, 18, "RateLimit-Remaining (seau à jetons)", "s", "start") + `<line x1="40" y1="36" x2="628" y2="36" stroke="var(--line)"/><line x1="40" y1="100" x2="628" y2="100" stroke="var(--line)"/>${T(30, 40, n, "s", "end")}${T(30, 104, 0, "s", "end")}` +
      (hs.length > 1 ? `<polyline fill="none" stroke="${SYS}" stroke-width="2.2" points="${hs.map((v, i) => `${40 + i * (588 / (hs.length - 1))},${100 - (v / n) * 64}`).join(" ")}"/>` : T(334, 74, "Consommez des jetons pour afficher le solde."));
    if (st.results.length === 3) ctx.done(2); if (st.busy) ctx.done(0); if (rows.some((x) => x.a + x.k > 10)) ctx.done(1);
  };
  document.addEventListener("labstate", draw); draw();
  return () => document.removeEventListener("labstate", draw);
}

// ---------- 5. State: memory vs Redis ----------
export function stateSim(el, ctx) {
  const S = { mode: 0, cap: 5, mem: [5, 5], sh: 5, sent: 0, ok: 0, last: null };
  el.innerHTML = `<div class="film sim">${tabs(["Mémoire (un seau par processus)", "Redis (un seau partagé)"])}<svg class="fsvg" viewBox="0 0 640 300">${GOO}<g id="sc"></g></svg>
    <div class="fbar"><button id="s0" class="primary">Envoyer vers l’API #1</button><button id="s1" class="primary">Envoyer vers l’API #2</button><button id="alt">Envoyer ×6 en alternance</button><button id="rst">Réinitialiser</button><span class="cnt" id="cnt"></span></div><p class="hint" id="hint"></p></div>`;
  const q = (s) => el.querySelector(s);
  const reset = () => Object.assign(S, { mem: [S.cap, S.cap], sh: S.cap, sent: 0, ok: 0, last: null });
  const send = (i) => {
    S.sent++; const pass = S.mode === 0 ? S.mem[i] > 0 : S.sh > 0;
    if (pass) { S.mode === 0 ? S.mem[i]-- : S.sh--; S.ok++; } S.last = { i, pass };
    if (S.mode === 0 && S.ok > S.cap) ctx.done(0); if (S.mode === 1 && S.sent - S.ok > 0 && S.ok === S.cap) ctx.done(1); draw();
  };
  const pips = (n, cx, y) => { const w = 22, x0 = cx - (S.cap * (w + 5)) / 2; return Array.from({ length: S.cap }, (_, i) => `<rect x="${x0 + i * (w + 5)}" y="${y}" width="${w}" height="26" rx="4" fill="${i < n ? TOK : "var(--line)"}"/>`).join(""); };
  const draw = () => {
    const inst = [0, 1].map((i) => { const c = S.last && S.last.i === i ? (S.last.pass ? "ok pulse" : "ko pulse") : "sys"; return box(80 + i * 330, 30, 150, 52, "API #" + (i + 1), "", c); }).join("");
    q("#sc").innerHTML = inst + (S.mode === 0 ? pips(S.mem[0], 155, 120) + pips(S.mem[1], 485, 120) + T(155, 170, "seau propre") + T(485, 170, "seau propre") + T(320, 230, "le client peut utiliser le quota sur chaque instance", "t")
      : arrow("M155 82V150H245", "ok") + arrow("M485 82V150H395", "ok") + box(245, 124, 150, 56, "Redis", "Lua : atomique", "ok") + pips(S.sh, 320, 210) + T(320, 262, "un seul seau, quelle que soit l’instance qui répond", "t"));
    q("#cnt").textContent = `${S.ok} acceptées sur ${S.sent} envoyées (limite : ${S.cap})`;
    q("#hint").textContent = !S.sent ? "Envoyez des requêtes vers l’une ou l’autre instance." : S.mode === 0 && S.ok > S.cap ? `${S.ok} requêtes acceptées malgré la limite de ${S.cap} : chaque processus compte de son côté.` : S.mode === 1 && S.sent > S.ok ? `La limite est respectée : ${S.ok} requêtes acceptées, les autres ont reçu 429.` : `${S.ok} acceptées, ${S.sent - S.ok} rejetées.`;
  };
  q(".ftabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; S.mode = +b.dataset.k; q(".ftabs").querySelectorAll("button").forEach((x, i) => x.setAttribute("aria-selected", i === S.mode)); reset(); draw(); };
  q("#s0").onclick = () => send(0); q("#s1").onclick = () => send(1); q("#alt").onclick = () => { reset(); for (let i = 0; i < 6; i++) setTimeout(() => send(i % 2), i * 200); }; q("#rst").onclick = () => { reset(); draw(); };
  ctx.tasks(["En mode mémoire, obtenez plus de 5 requêtes acceptées (alternez entre les API)", "Passez à Redis et recommencez : la limite est de 5"]);
  draw(); return () => {};
}

// ---------- 6. Choose: scenario picker ----------
export function choose(el, ctx) {
  const COLS = ["Sans limite", "Fenêtre fixe", "Seau à jetons", "Seau à jetons + Redis"];
  const ROWS = [["Idéal pour", "Appelants de confiance, tests de charge", "Quotas stricts et simples", "Trafic en rafales, recharge progressive", "Plusieurs instances d’API"], ["Point faible", "Aucune protection", "Rafales aux frontières", "Nécessite des réglages", "Dépendance supplémentaire"], ["État", "Aucun", "Compteur local", "Jetons par client", "Partagé et atomique"]];
  const SC = [["API publique avec des pics de trafic", 2, "Absorbe une rafale, puis régule le trafic continu grâce à la recharge."], ["Tentatives de connexion", 1, "Un quota strict et simple (par exemple 5 par minute), facile à expliquer et économique."],
    ["Trois instances derrière un répartiteur de charge", 3, "Un seau partagé applique une limite unique au client, quelle que soit l’instance qui répond."], ["Outil interne rapide sur un seul serveur", 1, "Un seul processus et des règles simples suffisent."], ["Tâche par lots ou test de charge de confiance", 0, "Aucune stratégie : vous voulez un débit maximal et vous contrôlez l’appelant."]];
  const seen = new Set();
  el.innerHTML = `<div class="film sim"><p class="hint" style="background:none;border:0;padding:0;min-height:0">Choisissez un scénario :</p><div class="chips">${SC.map((s, i) => `<button data-i="${i}" aria-pressed="false">${s[0]}</button>`).join("")}</div>
    <table class="cmp"><tr><th></th>${COLS.map((c) => `<th>${c}</th>`).join("")}</tr>${ROWS.map((r) => `<tr><td>${r[0]}</td>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table><p class="hint" id="hint">Chaque scénario met en évidence la stratégie la mieux adaptée.</p></div>`;
  el.querySelector(".chips").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = SC[b.dataset.i]; seen.add(b.dataset.i);
    el.querySelectorAll(".chips button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    el.querySelectorAll(".cmp tr").forEach((r) => [...r.children].forEach((c, i) => c.classList.toggle("pick", i === s[1] + 1)));
    el.querySelector("#hint").textContent = `${COLS[s[1]]}: ${s[2]}`; if (seen.size >= 2) ctx.done(0);
  };
  ctx.tasks(["Essayez deux scénarios différents"]);
  return () => {};
}
