// Shared SVG helpers for the interactive scenes.
export const GOO = '<defs><filter id="goo" filterUnits="userSpaceOnUse" x="-60" y="-60" width="800" height="520"><feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -8"/></filter><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>';
export const u01 = (v) => Math.max(0, Math.min(1, v));
export const T = (x, y, s, cls = "s", a = "middle") => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
export const blob = (x, y, c, r = 7, o = 1) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" opacity="${o}"/>`;
export const arrow = (d, c = "", dash = false) => `<path class="a ${c} ${dash ? "dash" : ""}" d="${d}"/>`;
export const box = (x, y, w, h, t, s = "", c = "") =>
  `<rect class="n ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>${T(x + w / 2, y + h / 2 + (s ? -2 : 5), t, "t")}` + (s ? T(x + w / 2, y + h / 2 + 15, s) : "");
export const tabs = (names, sel = 0) => `<div class="ftabs" role="tablist">${names.map((n, i) => `<button role="tab" data-k="${i}" aria-selected="${i === sel}">${n}</button>`).join("")}</div>`;
export const loop = (fn) => { let id = 0, on = true; const f = (n) => { if (on) { fn(n); id = requestAnimationFrame(f); } }; id = requestAnimationFrame(f); return () => { on = false; cancelAnimationFrame(id); }; };
