// Quadcrush "coming soon" page: the stars and the phone that plays by itself (same code as site.js, which the full page uses).
"use strict";
(() => {
const $ = (id) => document.getElementById(id), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, pt = () => LANG === "pt";
const skin = "classica", back = "espaco"; let time = 0;
const CARDS = [{ id: "core", i: "1111111 1000001 1011101 1011101 1011101 1000001 1111111".split(" ") }, { id: "echo", i: "1111000 1001000 1001111 1111001 0001001 0001111 0000000".split(" ") }, { id: "bolt", i: "0001110 0011100 0111000 1111110 0001110 0011100 0110000".split(" ") }];

/** Sizes a canvas for its box: w x h drawing units, sharp on this screen. */
function fit(cv, w, h) {
  const px = Math.max(1, Math.round((cv.clientWidth || w) * Math.min(2, devicePixelRatio || 1)));
  if (cv.width !== px || !cv._g) { cv.width = px; cv.height = Math.round(px * h / w); cv._g = cv.getContext("2d"); }
  const g = cv._g; g.setTransform(px / w, 0, 0, px / w, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); return g;
}

function stars(o, t, W, H, sy) {
  o.fillStyle = "#000"; o.fillRect(0, 0, W, H);
  const wrap = (v, m) => ((v % m) + m) % m;
  for (let i = 0; i < W * H / 3400; i++) { const deep = i % 3, x = (i * 97.3) % W, y = wrap(i * 173.7 - sy * (.04 + deep * .05), H), on = Math.sin(t * 2 + i) > .4, s = deep === 2 && on ? 3 : 2; o.fillStyle = on ? "#c8c8d0" : "#3a3a44"; o.fillRect(Math.round(x), Math.round(y), s, s); }
}

/* the game inside the phone, on the game's own Run screen */
const PH = 700, goalsOf = (n) => { const a = n * 2 % 5, b = (a + 1 + n % 3) % 5; return [[a, 9 + n], [b, 9 + n]]; };
function runner() {
  const b = new Board({ auto: true, onClear: (n, loop, k) => {
    const R = b.run; R.moves--; R.score += n * 10 * (loop ? 2 : 1); R.meter += n; R.hit = .2; if (R.meter >= 200) { R.meter -= 200; R.card++; }
    R.goals.forEach((g) => { if (g[0] === k) g[1] = Math.max(0, g[1] - n); }); R.done = R.goals.every((g) => !g[1]) || R.moves < 4;
  } });
  b.run = { moves: 24, sector: 4, score: 7920, card: 1, meter: 24, hit: 0, goals: goalsOf(4) };
  return b;
}
const SLOTS = [["1100011 0110110 0011100 0011100 0110110 1100011 0000000", "#fff", "hud.shuf", 2], ["1111110 1111111 1111101 0000001 0001111 0001000 0001000", "#00c8ff", "hud.brush", 1], ["1111111 0100010 0010100 0001000 0010100 0100010 1111111", "#00c8ff", "hud.undo", 1]].map(([i, ...x]) => [i.split(" "), ...x]);
function screen(o, b, dt) {
  const R = b.run, T = ART.txt, dim = "rgba(0,0,0,.6)", rect = (x, y, w, h, c) => { o.fillStyle = c; o.fillRect(x, y, w, h); }, edge = (x, y, w, h, c, k) => { o.strokeStyle = c; o.lineWidth = k; o.strokeRect(x, y, w, h); };
  if (R.done && b.still()) { R.done = false; R.sector = R.sector < 8 ? R.sector + 1 : 4; if (R.sector === 4) R.score = 7920; R.moves = 24; R.goals = goalsOf(R.sector); }
  R.hit = Math.max(0, R.hit - dt);
  o.drawImage(BACK.keep(phoneBack, back, "p", reduce ? 0 : time), 0, 0, 360, 704);
  rect(25.5, 21.5, 75, 46, "#111114"); edge(25.5, 21.5, 75, 46, "#3a3a40", 3); T(o, TX("hud.moves"), 63, 36, 8, "#ffcc00"); T(o, String(R.moves), 64, 60, 20);
  R.goals.forEach(([c, n], i) => { const x = 146 + i * 54; ART.tile(o, x + 11, 44, 22, c, { skin }); if (n) T(o, String(n), x + 26, 50, 11, "#fff", "left"); else { o.strokeStyle = "#4dff5a"; o.lineWidth = 3; o.beginPath(); o.moveTo(x + 27, 45); o.lineTo(x + 31, 49); o.lineTo(x + 39, 40); o.stroke(); } });
  rect(293, 63, 40, 9, "#1d1d21"); o.fillStyle = "#3a3a40"; ART.rr(o, 290, 21, 46, 46, 3); T(o, "X", 313, 49, 10);
  T(o, TX("hud.sector", R.sector), 180, 158, 20); T(o, TX("hud.score") + " " + R.score.toLocaleString(pt() ? "pt-BR" : "en-US"), 180, 184, 14, "#a8a8b0", "center", "sk"); T(o, TX("hud.best"), 180, 205, 12, "#ffcc00", "center", "sk");
  o.save(); o.translate(24, 218); o.scale(312 / 324, 312 / 324); b.draw(o, skin, false, true); o.restore();
  rect(18, 542, 324, 22, dim); T(o, TX("hud.card", R.card), 24, 557, 8, "#fff", "left");
  for (let i = 0; i < 16; i++) rect(94 + i * 11, 546, 9, 14, i < Math.floor(R.meter * 16 / 200) ? (R.hit ? "#00c8ff" : "#fff") : "#3a3a40");
  T(o, R.meter + "/200", 338, 557, 8, R.hit ? "#00c8ff" : "#a8a8b0", "right");
  SLOTS.forEach(([ic, ink, name, n], i) => { const x = 24 + i * 106, on = i < 2 || R.moves < 24; rect(x, 567, 100, 42, on ? "#1d1d21" : "#111114"); ART.pmap(o, ic, x + 9, 573, 3, on ? ink : "#6b6b73"); T(o, TX(name), x + 50, 604, 11, on ? "#fff" : "#6b6b73", "center", "sk");
    for (let k = 0; k < n; k++) rect(x + 83 - k * 11, 578, 8, 11, on ? "#ffcc00" : "#6b6b73"); edge(x + 1, 568, 98, 40, on ? "#ffcc00" : "#3a3a40", 2); });
  ["echo", "core", "bolt"].forEach((id, i) => { const x = 24 + i * 26; o.fillStyle = "#b44cff"; ART.rr(o, x, 616, 24, 28, 2); rect(x + 2, 622, 20, 20, "#111114"); ART.pmap(o, CARDS.find((c) => c.id === id).i, x + 5, 626, 2, "#b44cff"); });
  rect(124, 670, 112, 21, dim); T(o, TX("hud.how"), 180, 684, 14, "#fff", "center", "sk"); rect(127, 688, 106, 2, "#6b6b73");
}

const hero = runner(), phoneBack = document.createElement("canvas"), cv = $("heroScreen"), sky = $("back"); let last = 0, step = -1, size = "";
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), at = Math.floor(time * 15), key = innerWidth + "x" + innerHeight; last = now; time += dt;
  if (key !== size || (at !== step && !reduce)) {
    if (key !== size) { sky.width = innerWidth; sky.height = innerHeight; } size = key; step = at;
    stars(sky.getContext("2d"), reduce ? 0 : time, innerWidth, innerHeight, 0);
  }
  if (!reduce) hero.step(dt);
  screen(fit(cv, 360, PH), hero, dt); requestAnimationFrame(frame);
}
addEventListener("langchange", () => ART.setLang(LANG));
ART.ready.then(() => { ART.setLang(LANG); for (let i = 0; i < 45; i++) hero.step(1 / 30);   // the board starts full
  requestAnimationFrame((t) => { last = t; frame(t); }); });
})();
