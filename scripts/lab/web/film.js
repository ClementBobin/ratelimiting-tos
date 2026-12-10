// Lecteur de « courts-métrages » : une animation en boucle par stratégie, avec les avantages et inconvénients affichés au bon moment.
const blob = (x, y, c, r = 7, o = 1) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" opacity="${o}"/>`;
const T = (x, y, s, cls = "s", a = "middle") => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
const u01 = (v) => Math.max(0, Math.min(1, v));
const GOO = '<defs><filter id="goo" filterUnits="userSpaceOnUse" x="0" y="0" width="640" height="300"><feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -8"/></filter></defs>';
const OK = "var(--ok)", KO = "var(--ko)", SYS = "var(--sys)", TOK = "var(--token)";

// 1. Sans limite : un canal ouvert qui submerge l’API.
const spawn = []; for (let a = 200, g = 520; a < 9000; a += g) { spawn.push(a); g = Math.max(70, g * 0.9); }
function unlimited(t) {
  const TR = 800; let blobs = "", recent = 0;
  for (const s of spawn) { const u = (t - s) / TR; if (u >= 0 && u <= 1) blobs += blob(40 + u * 440, 150, OK); if (s + TR <= t && s + TR > t - 1500) recent++; }
  const load = u01(recent / 14), hot = load > 0.85, dx = hot ? Math.sin(t / 28) * 3 : 0;
  return `<line x1="20" y1="132" x2="480" y2="132" stroke="var(--ink)" stroke-width="2"/><line x1="20" y1="168" x2="480" y2="168" stroke="var(--ink)" stroke-width="2"/>` +
    `<g filter="url(#goo)">${blobs}</g><g transform="translate(${dx} 0)"><rect class="n ${hot ? "ko" : "sys"}" x="480" y="90" width="130" height="120" rx="10"/>${T(545, 112, "API", "t")}` +
    `<rect x="500" y="124" width="90" height="12" rx="6" fill="var(--line)"/><rect x="500" y="124" width="${90 * load}" height="12" rx="6" fill="${hot ? KO : OK}"/>${T(545, 160, hot ? "surchargée" : "charge " + Math.round(load * 100) + "%")}</g>` +
    T(20, 118, "clients", "s", "start") + T(320, 245, "sans stratégie : chaque requête passe directement");
}

// 2. Fenêtre fixe : une porte avec une horloge ; la réinitialisation laisse passer une deuxième rafale.
const W = 5000, Q = 5, arrivals = [1000, 1700, 2400, 3300, 3700, 4100, 4400, 4700, 4900, 5100, 5250, 5400, 5550, 5700, 5850];
const fixedPass = arrivals.map((a, i) => arrivals.filter((b, j) => j < i && Math.floor(b / W) === Math.floor(a / W)).length < Q);
function fixed(t) {
  let blobs = "", bounced = "", used = 0;
  arrivals.forEach((a, i) => {
    if (a <= t && Math.floor(a / W) === Math.floor(t / W)) used++;
    const u = (t - (a - 700)) / 700;
    if (u >= 0 && u < 1) blobs += blob(40 + u * 260, 150, SYS);
    else if (u >= 1 && fixedPass[i] && u < 1.72) blobs += blob(300 + (u - 1) / 0.72 * 260, 150, OK);
    else if (u >= 1 && !fixedPass[i] && u < 1.72) { const k = (u - 1) / 0.72; bounced += blob(300 - k * 70, 150 - Math.sin(k * Math.PI) * 50 + k * 30, KO, 7, 1 - k); }
  });
  used = Math.min(Q, used); const closed = used >= Q, prog = (t % W) / W, flash = t >= W && t % W < 400;
  const pips = Array.from({ length: Q }, (_, i) => `<rect x="${352 + i * 22}" y="52" width="16" height="26" rx="4" fill="${i < used ? (closed ? KO : OK) : "var(--line)"}"/>`).join("");
  return `<line x1="20" y1="150" x2="580" y2="150" stroke="var(--line)" stroke-width="2"/><g filter="url(#goo)">${blobs}</g>${bounced}` +
    `<circle cx="90" cy="70" r="26" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="90" cy="70" r="26" fill="none" stroke="${flash ? OK : SYS}" stroke-width="7" stroke-dasharray="163" stroke-dashoffset="${163 * (1 - prog)}" transform="rotate(-90 90 70)"/>` +
    T(90, 112, "fenêtre " + (Math.floor(t / W) + 1)) + T(300, 44, "autorisations utilisées") + pips +
    `<rect x="296" y="${closed ? 110 : 84}" width="8" height="${closed ? 80 : 24}" rx="3" fill="${closed ? KO : OK}" style="transition:none"/><rect x="290" y="190" width="20" height="10" rx="3" fill="var(--ink)"/>` +
    (flash ? T(300, 235, "fenêtre réinitialisée : quota à nouveau plein", "t") : "") + T(300, 275, closed ? "porte fermée : HTTP 429" : "porte ouverte");
}

// 3. Seau à jetons : les jetons diminuent pendant les rafales et se reconstituent régulièrement.
const RATE = 0.0005, events = [1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 5200, 7400, 9600, 11800];
const bucketSim = (() => { let L = 5, last = 0; return events.map((a) => { L = Math.min(5, L + (a - last) * RATE); const pass = L >= 1; if (pass) L -= 1; last = a; return pass; }); })();
const levelAt = (t) => { let L = 5, last = 0; events.forEach((a, i) => { if (a <= t) { L = Math.min(5, L + (a - last) * RATE); if (L >= 1) L -= 1; last = a; } }); return Math.min(5, L + (t - last) * RATE); };
function bucket(t) {
  const L = levelAt(t), f = L / 5; let blobs = "", bounced = "";
  events.forEach((a, i) => {
    const u = (t - (a - 700)) / 700;
    if (u >= 0 && u < 1) blobs += blob(40 + u * 190, 100, SYS);
    else if (u >= 1 && bucketSim[i] && u < 1.7) blobs += blob(350 + (u - 1) / 0.7 * 230, 212, OK);
    else if (u >= 1 && !bucketSim[i] && u < 1.7) { const k = (u - 1) / 0.7; bounced += blob(225 - k * 60, 92 - Math.sin(k * Math.PI) * 40 + k * 40, KO, 7, 1 - k); }
  });
  const drips = L < 4.98 ? [0, 1, 2].map((i) => { const k = ((t / 450 + i / 3) % 1); return blob(320, 30 + k * 46, TOK, 4, 1 - k * 0.6); }).join("") : "";
  const shape = "M220 80H420L395 232H245Z";
  return `<clipPath id="bk"><path d="${shape}"/></clipPath><rect x="200" y="${232 - 152 * f}" width="240" height="${152 * f}" fill="${TOK}" opacity=".85" clip-path="url(#bk)"/><path d="${shape}" fill="none" stroke="var(--ink)" stroke-width="2"/>` +
    `<g filter="url(#goo)">${blobs}</g>${bounced}${drips}` + T(320, 160, L.toFixed(1) + " jetons", "t") + T(320, 18, L < 4.98 ? "recharge" : "plein") +
    `<line x1="395" y1="212" x2="590" y2="212" stroke="var(--line)" stroke-width="2"/>` + T(80, 130, "requêtes") + T(500, 245, "200 autorisé") + T(145, 62, "vide = 429", "s", "middle");
}

export const SCENES = [
  { name: "Sans limite", D: 9500, draw: unlimited, caps: [
    [800, "pro", "Le plus rapide : aucun contrôle ni état à gérer"], [2400, "pro", "Aucun réglage nécessaire"],
    [5600, "con", "La charge augmente sans contrôle avec le trafic"], [7600, "con", "Un client trop bavard peut mettre l’API à terre"]] },
  { name: "Fenêtre fixe", D: 8200, draw: fixed, caps: [
    [1500, "pro", "Simple : un compteur et un minuteur"], [2800, "pro", "Économique : presque aucune mémoire"],
    [4600, "con", "Quota épuisé : les requêtes supplémentaires reçoivent une réponse 429"], [5500, "con", "La réinitialisation autorise aussitôt une deuxième rafale"]] },
  { name: "Seau à jetons", D: 12600, draw: bucket, caps: [
    [900, "pro", "Absorbe une rafale : le seau commence plein"], [3200, "pro", "Puis régule le trafic : les jetons se reconstituent progressivement"],
    [7000, "con", "La capacité et la vitesse de recharge doivent être réglées"], [9500, "con", "État par client : partagez-le entre les instances avec Redis"]] },
];

export function mountFilm(el) {
  let i = 0, t = 0, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, last = performance.now(), raf = 0;
  el.innerHTML = `<div class="film"><div class="ftabs" role="tablist">${SCENES.map((s, k) => `<button role="tab" data-k="${k}">${s.name}</button>`).join("")}</div>
    <svg class="fsvg" viewBox="0 0 640 290" role="img" aria-label="Explication animée">${GOO}<g id="fscene"></g></svg>
    <div class="fbar"><button id="fplay"></button><input id="fscrub" type="range" min="0" max="1000" value="0" aria-label="Chronologie"></div>
    <div class="fcaps"><ul class="pros"></ul><ul class="cons"></ul></div></div>`;
  const $ = (s) => el.querySelector(s), scene = $("#fscene");
  const caps = () => { const s = SCENES[i]; ["pro", "con"].forEach((k) => { $(".f" + "caps ." + k + "s").innerHTML = s.caps.filter((c) => c[1] === k).map((c) => `<li data-t="${c[0]}">${c[2]}</li>`).join(""); }); };
  const load = (k) => { i = k; t = 0; caps(); el.querySelectorAll(".ftabs button").forEach((b, n) => b.setAttribute("aria-selected", n === k)); };
  const frame = () => {
    const s = SCENES[i]; scene.innerHTML = s.draw(t); $("#fscrub").value = (t / s.D) * 1000; $("#fplay").textContent = playing ? "Pause" : "Lire";
    el.querySelectorAll(".fcaps li").forEach((li) => li.classList.toggle("on", t >= Number(li.dataset.t)));
  };
  (function tick(now) {
    const dt = Math.min(100, now - last); last = now;
    if (playing) { t += dt; if (t >= SCENES[i].D) load((i + 1) % SCENES.length); }
    frame(); raf = requestAnimationFrame(tick);
  })(last);
  $(".ftabs").onclick = (e) => { const b = e.target.closest("button"); if (b) load(Number(b.dataset.k)); };
  $("#fplay").onclick = () => (playing = !playing);
  $("#fscrub").oninput = (e) => { t = (e.target.value / 1000) * SCENES[i].D; playing = false; };
  load(0);
  return () => cancelAnimationFrame(raf);
}
