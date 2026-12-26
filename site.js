// Quadcrush site: parallax, the wire that links the sections, and the things to play with (board, pack, bosses, skins).
"use strict";
(() => {
const $ = (id) => document.getElementById(id), all = (q, el = document) => [...el.querySelectorAll(q)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const { TILES, BOSSES, BACKS, clamp } = ART, sfx = (n, a) => SFX.play(n, a), pt = () => LANG === "pt", L = (o) => (typeof o === "string" ? o : o[pt() ? "pt" : "en"]);
const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
let skin = "classica", back = "espaco", time = 0;

/** Sizes a canvas for its box: w x h drawing units, sharp on this screen. */
function fit(cv, w, h) {
  const px = Math.max(1, Math.round((cv.clientWidth || w) * Math.min(2, devicePixelRatio || 1)));
  if (cv.width !== px || !cv._g) { cv.width = px; cv.height = Math.round(px * h / w); cv._g = cv.getContext("2d"); }
  const g = cv._g; g.setTransform(px / w, 0, 0, px / w, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); return g;
}
const seen = new Set(), eye = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))), { rootMargin: "80px" });
const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------------- the cursor */
const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
addEventListener("pointerdown", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });

/* ---------------- flying pixels, over the whole page */
const fx = $("fx"), fxg = fx.getContext("2d"); let bits = [];
function burst(x, y, cols, n = 30, power = 420) {
  if (reduce) return;
  for (let i = 0; i < n; i++) { const a = rand(0, 6.3), s = rand(.2, 1) * power; bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * .35, t: 0, l: rand(.5, 1.1), s: pick([5, 8, 11, 14]), c: Math.random() < .2 ? "#fff" : pick(cols) }); }
  if (bits.length > 900) bits = bits.slice(-900);
}
/** Whole pieces falling from the top of the screen. */
function rain(n = 70) {
  if (reduce) return;
  for (let i = 0; i < n; i++) bits.push({ x: rand(-20, innerWidth), y: rand(-innerHeight, -50), vx: rand(-30, 30), vy: rand(120, 320), g: 260, t: 0, l: 4.5, s: pick([22, 33, 44]), im: ART.pieceImg(skin, i % 5) });
}
let fxDirty = false;
function drawFx(dt) {
  if (!bits.length && !fxDirty) return;
  if (fx.width !== innerWidth || fx.height !== innerHeight) { fx.width = innerWidth; fx.height = innerHeight; }
  fxg.clearRect(0, 0, fx.width, fx.height); fxDirty = bits.length > 0;
  bits = bits.filter((b) => { b.t += dt; b.vy += (b.g || 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.t < b.l; });
  for (const b of bits) { fxg.globalAlpha = Math.min(1, (b.l - b.t) * 4); if (b.im) { fxg.imageSmoothingEnabled = false; fxg.drawImage(b.im, Math.round(b.x), Math.round(b.y), b.s, b.s); continue; } fxg.fillStyle = b.c; fxg.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s); }
  fxg.globalAlpha = 1;
}

/* ---------------- backgrounds: behind the page (the ones inside the phone are in backs.js) */
function drawBack(o, id, t, W, H, sy = 0) {
  o.fillStyle = "#000"; o.fillRect(0, 0, W, H);
  const wrap = (v, m) => ((v % m) + m) % m;
  if (id === "estrelas") for (let i = 0; i < W * H / 3400; i++) { const deep = i % 3, x = (i * 97.3) % W, y = wrap(i * 173.7 - sy * (.04 + deep * .05), H), on = Math.sin(t * 2 + i) > .4, s = deep === 2 && on ? 3 : 2; o.fillStyle = on ? "#c8c8d0" : "#3a3a44"; o.fillRect(Math.round(x), Math.round(y), s, s); }
  if (id === "chuva") { o.fillStyle = "#1a566f"; for (let i = 0; i < W * H / 5200; i++) o.fillRect(Math.round((i * 53.9) % W), Math.round(wrap(t * (200 + i % 5 * 30) + i * 131 - sy * .1, H + 40) - 30), 2, 14); }
  if (id === "grade") { o.fillStyle = "#4a0a3e"; for (let x = 0; x < W; x += 30) o.fillRect(x, 0, 2, H); for (let y = wrap(t * 20 - sy * .15, 30); y < H; y += 30) o.fillRect(0, Math.round(y), W, 2); }
  if (id === "circuito") for (let i = 0; i < W * H / 9000; i++) { const x = (i * 171) % (W + 200) - 200, y = wrap(i * 46 - sy * .08, H + 60) - 30, r = Math.round; o.fillStyle = "#0b4413"; o.fillRect(x, r(y), 160, 2); o.fillRect(x + 160, r(y), 2, 24); o.fillRect(x + 160, r(y) + 24, 40, 2); o.fillStyle = Math.sin(t * 3 + i) > 0 ? "#3fce4a" : "#0b4413"; o.fillRect(x + 198, r(y) + 21, 6, 6); }
}
const backCv = $("back"); let backAt = -1, backKey = "";
const phoneBack = document.createElement("canvas"), pageId = () => (["", "chuva", "grade", "circuito"].includes(back) ? back : "estrelas");   // the page keeps its own drawings
function pageBack() {
  const key = pageId() + innerWidth + "x" + innerHeight + scrollY, step = Math.floor(time * 15);
  if (step === backAt && key === backKey) return;
  if (reduce && key === backKey) return;
  backAt = step; backKey = key;
  if (backCv.width !== innerWidth || backCv.height !== innerHeight) { backCv.width = innerWidth; backCv.height = innerHeight; }
  drawBack(backCv.getContext("2d"), pageId(), reduce ? 0 : time, innerWidth, innerHeight, scrollY);
}

/* ---------------- the floating pieces of the first screen: click one and it bursts */
const BITS = [[5, 16, 62, 2, .45], [15, 34, 44, 0, .25], [9, 78, 78, 4, .6], [26, 15, 38, 3, .2], [31, 88, 54, 1, .5], [22, 58, 30, 2, .15], [70, 14, 46, 1, .3], [83, 24, 74, 4, .55], [94, 42, 42, 3, .25], [90, 74, 62, 0, .5], [73, 86, 40, 2, .35], [97, 12, 34, 0, .15], [3, 52, 34, 1, .2], [62, 91, 30, 4, .2]];
const FLOATING = false;   // off for now (user, 2026-12-22): true brings them back
if (FLOATING) BITS.forEach(([x, y, s, c, sp], i) => {
  const d = document.createElement("div"), cv = document.createElement("canvas"); d.className = "bit"; d.dataset.speed = sp;
  if (innerWidth < 960) s *= .7;
  d.style.cssText = `left:${x}%;top:${y}%;width:${s}px;height:${s}px;margin-left:${-s / 2}px`; cv.dataset.c = c; cv.style.animationDelay = -i * .7 + "s"; cv.className = "piece"; d.appendChild(cv); $("sky").appendChild(d);
  d.addEventListener("pointerdown", () => {
    if (d.classList.contains("gone")) return;
    const [px, py] = centre(d); burst(px, py, [TILES[cv.dataset.c][0], TILES[cv.dataset.c][2]], 22, 320); sfx("clear"); d.classList.add("gone");
    setTimeout(() => { cv.dataset.c = Math.floor(Math.random() * 5); drawPieces(); d.classList.remove("gone"); }, 1800);
  });
});
/** Every loose piece of the page (floating, on the wire, corners) in the chosen skin; "off" until the wire reaches it. */
function drawPieces() {
  all(".piece, .node, .corner").forEach((cv) => {
    cv.width = cv.height = 11; const wire = !cv.classList.contains("piece");
    cv.getContext("2d").drawImage(ART.pieceImg(wire && !cv.classList.contains("on") ? "off" : skin, +cv.dataset.c), 0, 0);
  });
}

/* ---------------- the game inside the phones: it plays by itself, on the game's own Run screen (game/scripts/run_hud.gd, 360 x 700) */
const PH = 700, goalsOf = (n) => { const a = n * 2 % 5, b = (a + 1 + n % 3) % 5; return [[a, 9 + n], [b, 9 + n]]; };
function runner() {
  const b = new Board({ auto: true, onClear: (n, loop, k) => {
    const R = b.run; R.moves--; R.score += n * 10 * (loop ? 2 : 1); R.meter += n; R.hit = .2; if (R.meter >= 200) { R.meter -= 200; R.card++; }
    R.goals.forEach((g) => { if (g[0] === k) g[1] = Math.max(0, g[1] - n); }); R.done = R.goals.every((g) => !g[1]) || R.moves < 4;
  } });
  b.run = { moves: 24, sector: 4, score: 7920, card: 1, meter: 24, hit: 0, goals: goalsOf(4) };
  return b;
}
const hero = runner(), shop = runner();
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

/* ---------------- 01: the board you play */
const cvB = $("board"), counts = { score: 0, squares: 0 };
const tip = (k) => { $("tip").dataset.k = k; $("tip").textContent = TX(k); };
const board = new Board({
  onLink: (i, closed) => { if (closed) { sfx("close"); tip("tip.close"); } else sfx(i < 0 ? "back" : "link", i); },
  onClear: (n, loop, k) => {
    $("score").textContent = board.score; $("squares").textContent = board.squares;
    sfx(loop ? "square" : "clear"); tip(loop ? "tip.loop" : "tip.line"); setTimeout(() => sfx("land"), loop ? 620 : 420);
    if (loop) { const [x, y] = centre(cvB); burst(x, y, [TILES[k][0], TILES[k][2]], 50, 640); setTimeout(() => $("tip").dataset.k === "tip.loop" && tip("tip.more"), 2600); }
  } });
let dragging = false, from = null;
const place = (e) => { const r = cvB.getBoundingClientRect(), k = 342 / r.width; return [(e.clientX - r.left) * k - 9, (e.clientY - r.top) * k - 9]; };
const cellAt = (x, y, tight) => { const c = Math.floor(x / 54), r = Math.floor(y / 54); if (c < 0 || r < 0 || c > 5 || r > 5) return null; const far = Math.max(Math.abs(x - c * 54 - 27), Math.abs(y - r * 54 - 27)); return tight && far > 22 ? null : [c, r]; };
cvB.addEventListener("pointerdown", (e) => { const p = place(e), c = cellAt(...p); if (!c || !board.start(...c)) return; try { cvB.setPointerCapture(e.pointerId); } catch (err) {} dragging = true; from = p; board.tip = p; board.touched = true; e.preventDefault(); });
cvB.addEventListener("pointermove", (e) => {
  if (!dragging) return; const to = place(e), n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 8));
  for (let i = 1; i <= n; i++) { const c = cellAt(from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n, true); if (c) board.visit(...c); }
  from = to; board.tip = to;
});
const drop = () => { if (dragging) { dragging = false; board.release(); } };
cvB.addEventListener("pointerup", drop); cvB.addEventListener("pointercancel", () => { dragging = false; board.path = []; board.loop = false; });

/* ---------------- 02: the pack and its cards (same cards as game/scripts/cards.gd) */
const RAR = { c: ["#a8a8b0", 50], r: ["#00c8ff", 32], e: ["#b44cff", 14], x: ["#ff2e2e", 4] };
const CARDS = [
  ["mov5", "c", "+5 MOVES", "+5 JOGADAS", "Get 5 moves now.", "Ganhe 5 jogadas agora.", "0001000 0001000 0111110 0001000 0001000 0000000 0111110"],
  ["mag", "c", "MAGNET", "ÍMÃ", "The card bar fills 50% faster.", "A barra de carta enche 50% mais rápido.", "1100011 1100011 1100011 1100011 1100011 0111110 0011100"],
  ["wild", "c", "WILD", "CORINGA", "3 pieces turn wild. Every square makes 1 more.", "3 peças viram coringa. Cada quadrado cria mais 1.", "0001000 0001000 1111111 0111110 0011100 0110110 1100011"],
  ["luck", "c", "LUCK", "SORTE", "Better odds of rare and epic cards.", "Mais chance de cartas raras e épicas.", "0001000 0011100 0111110 1111111 0111110 0011100 0001000"],
  ["diag", "r", "DIAGONAL", "DIAGONAL", "Link pieces diagonally too.", "Conecte peças também na diagonal.", "1100000 1110000 0111000 0011100 0001110 0000111 0000011"],
  ["fuse", "r", "FUSE", "PAVIO", "Lines of 6 or more leave a bomb on the last piece.", "Linhas de 6 ou mais deixam uma bomba na última peça.", "0000110 0001000 0111100 1111110 1111110 1111110 0111100"],
  ["brush", "r", "BRUSH", "PINCEL", "Once per sector: tap a piece to change its color.", "Uma vez por setor: toque numa peça para trocar a cor.", "0000011 0000111 0001110 0011100 0111000 1110000 1100000"],
  ["undo", "r", "HOURGLASS", "AMPULHETA", "Once per sector: undo your last move.", "Uma vez por setor: desfaça a última jogada.", "1111111 0100010 0010100 0001000 0010100 0100010 1111111"],
  ["core", "e", "CORE", "NÚCLEO", "Pieces inside the square explode too.", "Peças dentro do quadrado também explodem.", "1111111 1000001 1011101 1011101 1011101 1000001 1111111"],
  ["echo", "e", "ECHO", "ECO", "Closing a square also clears a second color.", "Fechar um quadrado limpa também uma segunda cor.", "1111000 1001000 1001111 1111001 0001001 0001111 0000000"],
  ["bolt", "e", "BOLT", "RAIO", "Every 3 squares, lightning clears a column.", "A cada 3 quadrados, um raio limpa uma coluna.", "0001110 0011100 0111000 1111110 0001110 0011100 0110000"],
  ["glass", "x", "GLASS CANNON", "CANHÃO DE VIDRO", "Triple points, but every sector starts with 3 fewer moves.", "Pontos em triplo, mas cada setor começa com 3 jogadas a menos.", "0111110 1111111 1011101 1111111 0110110 0111110 0101010"],
].map(([id, r, en, p, den, dpt, i]) => ({ id, r, n: { en, pt: p }, d: { en: den, pt: dpt }, i: i.split(" ") }));
function drawPack() {
  const a = fit($("packTop"), 210, 40), teeth = (g, y, dir) => { for (let x = 0; x < 210; x += 14) { g.clearRect(x, y, 7, dir * 6); } };
  a.fillStyle = "#ff8ae6"; a.fillRect(0, 0, 210, 34); a.fillStyle = "#7a0a62"; for (let x = 4; x < 210; x += 10) a.fillRect(x, 8, 4, 20); a.fillStyle = "#4a063c"; a.fillRect(0, 34, 210, 6); teeth(a, 0, 1);
  const b = fit($("packBody"), 210, 260); b.fillStyle = "#c22aa2"; b.fillRect(0, 0, 210, 260); b.fillStyle = "#7a0a62"; b.fillRect(8, 0, 194, 238);
  b.fillStyle = "#a01a84"; for (let y = 10; y < 230; y += 14) for (let x = 16 + (y / 14 & 1) * 7; x < 196; x += 14) b.fillRect(x, y, 5, 5);
  b.fillStyle = "#000"; ART.rr(b, 45, 52, 120, 120, 6); b.fillStyle = "#fff"; ART.rr(b, 49, 56, 112, 112, 5); b.fillStyle = "#000"; ART.rr(b, 55, 62, 100, 100, 4);
  [[0, 1], [2, 3]].forEach((row, j) => row.forEach((c, i) => ART.tile(b, 82 + i * 46, 89 + j * 46, 40, [2, 4, 1, 0][c], { skin })));
  ART.txt(b, L({ en: "CARDS", pt: "CARTAS" }), 105, 210, 18, "#ffcc00", "center", "ps", 1, "#000");
  b.fillStyle = "#ff8ae6"; b.fillRect(0, 238, 210, 22); b.fillStyle = "#7a0a62"; for (let x = 4; x < 210; x += 10) b.fillRect(x, 243, 4, 11); teeth(b, 254, 1);
}
function drawCard(cv, C) {
  const o = fit(cv, 126, 174), up = cv.dataset.up;
  ART.cardAt(o, 63, 87, 118, { n: C.n, r: RAR[C.r][0], i: C.i }, { back: !up });
  if (!up) return;
  const s = L(C.n); if (s.length > 9) {                       // long names go on two lines
    o.fillStyle = "#1d1d21"; o.fillRect(6, 130, 114, 32); const w = s.split(" "), m = Math.ceil(w.length / 2);
    ART.txt(o, w.slice(0, m).join(" "), 63, 141, 13, RAR[C.r][0], "center", "skb"); ART.txt(o, w.slice(m).join(" "), 63, 156, 13, RAR[C.r][0], "center", "skb");
  }
}
let hand = [], shown = null;
function cardInfo(C) {
  shown = C; const el = $("cardInfo"); el.innerHTML = "<b></b><p></p>";
  el.firstChild.textContent = L(C.n) + " · " + TX("r." + C.r); el.firstChild.style.color = RAR[C.r][0]; el.lastChild.textContent = L(C.d);
}
const packHint = (k) => { shown = null; $("cardInfo").innerHTML = `<p data-i18n="${k}">${TX(k)}</p>`; };
$("pack").addEventListener("click", () => {
  const p = $("pack"); if (p.classList.contains("rip")) return;
  p.classList.add("rip"); sfx("rip"); const [x, y] = centre(p); burst(x, y - 120, ["#ff4fd8", "#ffb0ef", "#ffcc00"], 30, 420);
  setTimeout(() => { burst(x, y, TILES.map((t) => t[0]), 80, 760); sfx("square"); }, reduce ? 0 : 330);
  setTimeout(deal, reduce ? 0 : 620);
});
function deal() {
  $("pack").classList.add("out"); $("packZone").classList.add("open"); $("hand").innerHTML = ""; hand = [];
  while (hand.length < 3) { let v = Math.random() * 100, r = "c"; for (const k in RAR) { if (v < RAR[k][1]) { r = k; break; } v -= RAR[k][1]; } const C = pick(CARDS.filter((c) => c.r === r)); if (!hand.some((h) => h.C === C)) hand.push({ C }); }
  hand.forEach((h, i) => {
    const b = document.createElement("button"), cv = document.createElement("canvas"); b.type = "button"; b.setAttribute("aria-label", TX("pack.card", i + 1)); b.appendChild(cv); $("hand").appendChild(b); h.cv = cv; h.b = b; drawCard(cv, h.C);
    b.addEventListener("click", () => {
      if (cv.dataset.up) { cardInfo(h.C); sfx("click"); return; }
      cv.dataset.up = 1; b.classList.add("turn"); sfx("flip");
      setTimeout(() => { b.classList.remove("turn"); drawCard(cv, h.C); cardInfo(h.C); b.setAttribute("aria-label", L(h.C.n)); const [x, y] = centre(b), good = h.C.r !== "c"; burst(x, y, [RAR[h.C.r][0], "#fff"], good ? 46 : 14, good ? 520 : 260); if (good) sfx("epic"); if (hand.every((k) => k.cv.dataset.up)) $("packAgain").hidden = false; }, 110);
    });
  });
  packHint("pack.flip"); hand[0].b.focus({ preventScroll: true });
}
$("packAgain").addEventListener("click", () => { $("packAgain").hidden = true; $("hand").innerHTML = ""; hand = []; $("packZone").classList.remove("open"); $("pack").classList.remove("rip", "out"); packHint("pack.hint"); $("pack").focus({ preventScroll: true }); });

/* ---------------- 03: the bosses. Their eyes follow the cursor: each entry says which pixels to wipe and which to draw again, moved */
const FULL = {   // name, line, rule: [en, pt]
  muralha: ["WALL", "MURALHA", "Nothing gets through", "Nada passa", "Every block takes 3 hits. Break them all.", "Cada bloco aguenta 3 golpes. Quebre todos."],
  pressa: ["RUSH", "PRESSA", "No time to think", "Sem tempo para pensar", "Smaller goals, but very few moves.", "Metas menores, mas pouquíssimas jogadas."],
  infeccao: ["INFECTION", "INFECÇÃO", "Everything spreads", "Tudo se espalha", "The virus spreads. Clear the pieces next to it.", "O vírus se espalha. Limpe as peças ao lado dele."],
  relogio: ["CLOCK", "RELÓGIO", "Time is against you", "O tempo corre contra", "Clear the numbered piece before it reaches 0, or lose 3 moves.", "Limpe a peça com número antes do 0, ou perca 3 jogadas."],
  neblina: ["FOG", "NEBLINA", "You see nothing", "Você não vê nada", "New pieces hide their color until your next move.", "A cor das peças novas só aparece na jogada seguinte."],
  neon: ["NEON", "NEON", "Lights out", "Apaga tudo", "One color goes dark every move. The next one blinks first.", "Uma cor apaga a cada jogada. A próxima pisca antes."],
  vidro: ["GLASS", "VIDRO", "One touch and it breaks", "Um toque e quebra", "Don't clear next to the crystal. If it breaks, you lose 2 moves.", "Não limpe ao lado do cristal. Se ele quebrar, você perde 2 jogadas."],
  gravidade: ["GRAVITY", "GRAVIDADE", "Everything comes down", "Tudo desce", "Bring the weights to the bottom by clearing the pieces under them.", "Leve os pesos até embaixo limpando as peças sob eles."] };
const EYES = {   // [x, y, w, h] of the moving part (+ its own left, right when the two eyes differ), how far it goes each way [left, right, up, down], colour left behind (+ eyelids and their colour)
  muralha: [[[9, 12, 4, 2], [19, 12, 4, 2]], [1, 1, 1, 1], "#000000"],
  pressa: [[[10, 11, 3, 3], [19, 11, 3, 3]], [0, 3, 0, 0], "#000000"],
  infeccao: [[[14, 10, 5, 5]], [3, 2, 1, 1], "#ffffff"],
  relogio: [[[12, 12, 1, 1], [19, 12, 1, 1]], [0, 1, 1, 1], "#000000"],
  neblina: [[[11, 13, 1, 2], [20, 13, 1, 2]], [1, 1, 2, 0], "#ffffff"],
  neon: [[[10, 13, 2, 2, 2, 1], [20, 13, 2, 2, 1, 2]], [2, 1, 1, 1], "#0a0a0c"],
  vidro: [[[10, 14, 2, 2], [20, 14, 2, 2]], [2, 1, 0, 1], "#00263a"],
  gravidade: [[[10, 13, 2, 3, 3, 1], [20, 13, 2, 3, 1, 3]], [0, 0, 0, 0], "#ffffff", [[7, 13, 6, 3], [19, 13, 6, 3]], "#6f7f96"] };
function drawBoss(cv) {
  const id = cv.dataset.boss, im = ART.IMG[id]; if (!im || !im.naturalWidth) return;
  if (cv.width !== 32) cv.width = cv.height = 32;
  const g = cv.getContext("2d"), [eyes, [l, r, u, d], col, lids, skin] = EYES[id], [cx, cy] = centre(cv), w = cv.clientWidth || 88;
  const nx = mouse.active ? clamp((mouse.x - cx) / (w * 1.4), -1, 1) : Math.sin(time * .9 + w), ny = mouse.active ? clamp((mouse.y - cy) / (w * 1.4), -1, 1) : 0;
  const go = ([, , , , a = l, b = r]) => Math.round(nx < 0 ? nx * a : nx * b), dx = eyes.map(go), dy = Math.round(ny < 0 ? ny * u : ny * d), shut = (time * .37 + id.length * .31) % 1.6 < .04, hurt = +cv.dataset.hurt || 0, key = [id, dx, dy, shut, hurt].join();
  if (cv._k === key) return; cv._k = key;
  g.clearRect(0, 0, 32, 32); g.drawImage(im, 0, 0); g.fillStyle = col; eyes.forEach(([x, y, a, b]) => g.fillRect(x, y, a, b));
  if (!shut) eyes.forEach(([x, y, a, b], i) => g.drawImage(im, x, y, a, b, x + dx[i], y + dy, a, b));
  else if (lids) { g.fillStyle = skin; lids.forEach((e) => g.fillRect(...e)); }
  if (hurt) crack(g, hurt);
}
/** Cracks in the hero boss, one more set per hit, only over its own pixels. */
const CRACKS = [[[[23, 2], [21, 6], [24, 9], [20, 12], [22, 16]]], [[[3, 19], [8, 18], [10, 22], [14, 20], [16, 25]]], [[[29, 21], [25, 20], [24, 25], [20, 23], [18, 29]], [[8, 3], [11, 7], [8, 10], [12, 13]]]];
function crack(g, n) {
  g.save(); g.globalCompositeOperation = "source-atop";
  for (const [ox, c] of [[1, "rgba(255,255,255,.25)"], [0, "#000"]]) {
    g.fillStyle = c;
    CRACKS.slice(0, n).flat().forEach((p) => p.slice(1).forEach(([x1, y1], i) => {
      const [x0, y0] = p[i], k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= k; s++) g.fillRect(Math.round(x0 + (x1 - x0) * s / k) + ox, Math.round(y0 + (y1 - y0) * s / k), 1, 1);
    }));
  }
  g.restore();
}

/* ---------------- the hero boss: 4 clicks blow it up and the next one drops in; after all 8, the way to the game */
const foe = { hp: 4, wins: 0, busy: false, queue: BOSSES.map((b) => b.id).filter((id) => id !== "infeccao").sort(() => Math.random() - .5) }, foeCv = $("hbBody").firstElementChild;
const play1 = (el, c) => { el.classList.remove("hit", "in"); void el.offsetWidth; el.classList.add(c); };
function foePaint() {
  foeCv.dataset.hurt = 4 - foe.hp; all("i", $("hbLife")).forEach((e, i) => e.classList.toggle("off", i >= foe.hp));
  $("hbHit").setAttribute("aria-label", TX("hero.hit", FULL[foeCv.dataset.boss][pt() ? 1 : 0]));
  $("hbCount").textContent = foe.wins === 8 ? TX("hero.all") : foe.wins ? TX("hero.count", foe.wins) : "";
}
$("hbHit").addEventListener("click", (e) => {
  if (foe.busy) return;
  const c = BOSSES.find((b) => b.id === foeCv.dataset.boss).c, [cx, cy] = centre(foeCv), body = $("hbBody"), box = $("heroBoss");
  box.classList.add("fought"); foe.hp--; foePaint();
  if (foe.hp) { play1(body, "hit"); sfx("hit", 4 - foe.hp); burst(e.detail ? e.clientX : cx, e.detail ? e.clientY : cy, [c, "#fff"], 18, 360); return; }
  foe.busy = true; foe.wins++; box.classList.add("dead"); foePaint(); sfx("boss"); sfx("square");
  burst(cx, cy, [c, ART.mix(c, "#000000", .4), "#fff"], 130, 900);
  $("top").classList.add("quake"); setTimeout(() => $("top").classList.remove("quake"), 350);
  setTimeout(() => {
    if (!foe.queue.length) { const kb = document.activeElement === $("hbHit"); box.classList.add("won"); $("hbHit").hidden = true; $("hbEnd").hidden = false; if (kb && !e.detail) $("hbEnd").focus(); rain(); sfx("epic"); return; }
    foeCv.dataset.boss = foe.queue.pop(); foe.hp = 4; foePaint(); box.classList.remove("dead"); play1(body, "in"); setTimeout(() => sfx("land"), reduce ? 0 : 260); foe.busy = false;
  }, 850);
});
$("hbBody").addEventListener("animationend", (e) => { if (e.target === $("hbBody")) $("hbBody").classList.remove("hit", "in"); });

let boss = "muralha";
BOSSES.forEach((b) => {
  const e = document.createElement("button"), cv = document.createElement("canvas"); e.type = "button"; e.dataset.id = b.id; e.style.setProperty("--b", b.c); cv.className = "boss"; cv.dataset.boss = b.id; e.appendChild(cv); $("bossRow").appendChild(e);
  e.addEventListener("click", () => { setBoss(b.id); sfx("boss"); const k = $("bigBoss"); k.classList.remove("in"); void k.offsetWidth; k.classList.add("in"); const [x, y] = centre(k); burst(x, y, [b.c, "#fff"], 40, 560); });
});
function setBoss(id) {
  boss = id; const F = FULL[id], b = BOSSES.find((x) => x.id === id), p = pt() ? 1 : 0;
  $("bossCanvas").dataset.boss = id; $("bossName").textContent = ""; $("bossName").append(accent(F[p])); $("bossTag").textContent = F[2 + p]; $("bossRule").textContent = F[4 + p]; $("bigBoss").setAttribute("aria-label", F[p]);
  $("bosses").style.setProperty("--b", b.c); $("bossTag").style.color = b.c;
  all("#bossRow button").forEach((e) => { e.setAttribute("aria-pressed", e.dataset.id === id); e.setAttribute("aria-label", FULL[e.dataset.id][p]); });
}
/** Press Start 2P draws accented capitals small, so big names are drawn the game's way: capital first, only accents small. */
function accent(s) { return document.createTextNode(s.charAt(0) + s.slice(1).toLowerCase()); }
$("bigBoss").addEventListener("click", () => { const k = $("bigBoss"); k.classList.remove("hit", "in"); void k.offsetWidth; k.classList.add("hit"); sfx("boss"); burst(mouse.x, mouse.y, [BOSSES.find((x) => x.id === boss).c, "#fff"], 26, 420); setTimeout(() => k.classList.remove("hit"), 300); });
$("bosses").addEventListener("animationend", (e) => { if (e.target.id === "bigBoss") e.target.classList.remove("in", "hit"); });
/** Behind the arena: one moving pattern per boss, in big pixels. */
let bossAt = -1;
function bossBack() {
  const cv = $("bossBack"), step = Math.floor(time * 15); if (step === bossAt || (reduce && bossAt >= 0 && cv._b === boss)) return; bossAt = step; cv._b = boss;
  const W = Math.ceil(cv.clientWidth / 6), H = Math.ceil(cv.clientHeight / 6); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext("2d"), c = BOSSES.find((x) => x.id === boss).c, t = time, dim = ART.mix(c, "#000000", .72), mid = ART.mix(c, "#000000", .5), R = Math.round; g.clearRect(0, 0, W, H); g.fillStyle = dim;
  if (boss === "muralha") for (let y = 0; y < H; y += 9) for (let x = -20 + (y / 9 & 1) * 10; x < W; x += 20) { g.fillStyle = Math.sin(x * 3 + y * 7 + Math.floor(t * 2)) > .8 ? mid : dim; g.fillRect(x, y, 18, 7); }
  if (boss === "pressa") for (let i = 0; i < 46; i++) { g.fillStyle = i % 3 ? dim : mid; const l = 14 + i % 5 * 9; g.fillRect(R(W + 40 - (t * (90 + i % 7 * 26) + i * 47) % (W + 100)), i * 37 % H, l, 1 + i % 2); }
  if (boss === "infeccao") for (let i = 0; i < 26; i++) { const r = 4 + (Math.sin(t * 1.5 + i) + 1) * 5 + i % 4, x = R(i * 61 % W + Math.sin(t * .6 + i) * 5), y = R(i * 43 % H + Math.cos(t * .5 + i) * 5), a = R(r); g.fillStyle = dim; g.fillRect(x - a, y - R(a * .6), a * 2, R(a * 1.2)); g.fillRect(x - R(a * .6), y - a, R(a * 1.2), a * 2); g.fillStyle = mid; g.fillRect(x - 2, y - 2, 4, 4); }
  if (boss === "relogio") { const a0 = Math.floor(t * 2) * Math.PI / 30; for (let i = 0; i < 16; i += 2) { const a = a0 + i * Math.PI / 8; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * W); g.lineTo(W / 2 + Math.cos(a + .39) * W, H / 2 + Math.sin(a + .39) * W); g.fill(); } }
  if (boss === "neblina") for (let y = 0; y < H; y += 3) for (let x = y / 3 & 1 ? 2 : 0; x < W; x += 4) { const v = Math.sin((x + t * 14) * .05) + Math.sin(y * .08 + x * .02 + t * .7); if (v > .2) { g.fillStyle = v > 1.1 ? mid : dim; g.fillRect(x, y, 2, 2); } }
  if (boss === "neon") { const h = H * .45; for (let i = 0; i < 14; i++) { const p = ((i + t * .8) % 14) / 14; g.fillRect(0, R(h + p * p * (H - h)), W, 1); } for (let i = -16; i <= 16; i++) { g.strokeStyle = dim; g.beginPath(); g.moveTo(W / 2 + i * 6, h); g.lineTo(W / 2 + i * 34, H); g.stroke(); } g.fillStyle = Math.sin(t * 9) > -.7 ? mid : dim; g.fillRect(0, R(h), W, 1); }
  if (boss === "vidro") for (let i = 0; i < 18; i++) { const x = i * 53 % (W + 40) - 20, y = R((i * 71 + t * (5 + i % 4 * 3)) % (H + 40)) - 20, s = 8 + i % 4 * 5; g.fillStyle = i % 3 ? dim : mid; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s * .4); g.lineTo(x + s * .3, y + s * 1.5); g.fill(); }
  if (boss === "gravidade") for (let i = 0; i < 34; i++) { const x = i * 41 % W, y = R((i * 67 + t * (30 + i % 5 * 14)) % (H + 20)) - 10; g.fillStyle = i % 3 ? dim : mid; g.fillRect(x + 2, y, 3, 6); g.fillRect(x, y + 6, 7, 1); g.fillRect(x + 1, y + 7, 5, 1); g.fillRect(x + 2, y + 8, 3, 1); }
}

/* ---------------- 04: countdowns (same clock as the game: this device's midnight, and Monday) and the share card */
let model = 0;
function clocks() {
  const n = new Date(), day = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), week = new Date(n.getFullYear(), n.getMonth(), n.getDate() + (8 - (n.getDay() || 7))), two = (v) => String(v).padStart(2, "0");
  const s = Math.max(0, Math.floor((day - n) / 1000)), h = Math.max(0, Math.floor((week - n) / 3600000));
  $("clockDay").textContent = [s / 3600, s / 60 % 60, s % 60].map((v) => two(Math.floor(v))).join(":"); $("clockWeek").textContent = `${Math.floor(h / 24)}D ${two(h % 24)}H`;
}
clocks(); setInterval(clocks, 1000);
const drawShare = () => ART.shareCard(fit($("share"), 360, 640), model);
function dare() { model = (model + 1) % 3; drawShare(); const p = $("shareBtn"); p.classList.remove("go"); void p.offsetWidth; p.classList.add("go"); const [x, y] = centre(p); burst(x, y, TILES.map((t) => t[0]), 90, 760); sfx("dare"); }
$("dare").addEventListener("click", dare); $("shareBtn").addEventListener("click", dare);

/* ---------------- 05: skins and backgrounds, for the whole site */
const chips = (box, list, get, set) => list.forEach(([id], i) => {
  const b = document.createElement("button"); b.type = "button"; b.dataset.id = id;
  if (box === "skins") { const cv = document.createElement("canvas"); cv.width = cv.height = 11; ART.ready.then(() => cv.getContext("2d").drawImage(ART.pieceImg(id, i % 5), 0, 0)); b.appendChild(cv); }
  else b.style.setProperty("--i", i);
  $(box).appendChild(b);
  b.addEventListener("click", () => { set(id); look(); sfx("flip"); const [x, y] = centre(b); burst(x, y, TILES.map((t) => t[0]), 18, 300); });
});
chips("skins", ART.SKINS, null, (id) => (skin = id)); chips("backs", BACKS, null, (id) => (back = id));
function look() {
  [["skins", ART.SKINS, skin], ["backs", BACKS, back]].forEach(([box, list, on]) => { $(box + "Name").textContent = L(list.find((x) => x[0] === on)[1]);
    all("button", $(box)).forEach((b, i) => { b.setAttribute("aria-pressed", b.dataset.id === on); b.title = L(list[i][1]); b.setAttribute("aria-label", b.title); }); });
  drawPieces(); drawPack();
}

/* ---------------- the wire: one line of color goes from section to section as you scroll, and closes a square at the end */
const NS = "http://www.w3.org/2000/svg", wire = $("wire"), nodes = all(".node"), corners = all(".corner"), goal = $("goal");
let segs = [], reach = 0, goalY = 0, round = null, done = false;
const docPos = (el) => { let x = 0, y = 0, w = el.offsetWidth, h = el.offsetHeight; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [Math.round(x + w / 2), Math.round(y + h / 2)]; };
function path(pts, col) {
  const mk = (w, c) => { const p = document.createElementNS(NS, "polyline"); p.setAttribute("points", pts.map((q) => q.join()).join(" ")); p.setAttribute("fill", "none"); p.setAttribute("stroke", c); p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "butt"); wire.appendChild(p); return p; };
  const len = pts.slice(1).reduce((s, q, i) => s + Math.abs(q[0] - pts[i][0]) + Math.abs(q[1] - pts[i][1]), 0), ps = [mk(18, "#000"), mk(10, col)];
  return { len, show(l) { l = clamp(l, 0, len); ps.forEach((p) => { p.style.visibility = l < 1 ? "hidden" : ""; p.style.strokeDasharray = l + " " + (len + 10); }); } };
}
function layout() {
  wire.innerHTML = ""; segs = []; const H = document.body.scrollHeight, W = document.documentElement.clientWidth; wire.setAttribute("width", W); wire.setAttribute("height", H);
  const s = docPos($("wireStart")), g = docPos(goal), half = goal.offsetWidth / 2, pts = [s, ...nodes.map(docPos), [g[0] - half, g[1] - goal.offsetHeight / 2]];
  const cols = [TILES[2][0], ...nodes.map((n) => TILES[n.dataset.c][0])];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], sec = i < nodes.length ? nodes[i].closest("section") : $("download"), turn = Math.round(clamp(sec.offsetTop + 34, a[1] + 20, b[1] - 40)), side = Math.abs(b[0] - a[0]);
    segs.push({ a, b, turn, side, ...path([a, [a[0], turn], [b[0], turn], b], cols[i]) });
  }
  goalY = pts[pts.length - 1][1]; const e = goal.offsetWidth, h = goal.offsetHeight, x = g[0] - half, y = goalY;
  round = path([[x, y], [x + e, y], [x + e, y + h], [x, y + h], [x, y]], TILES[1][0]); round.show(done ? 1e9 : 0); draw();
}
/** How much of a stretch is drawn when the wire has come down to page height y: across the turn it spends a little scroll too. */
function draw() {
  segs.forEach((s) => { const down = s.turn - s.a[1], rest = s.b[1] - s.turn, span = Math.min(150, rest * .6); let l;
    if (reach <= s.turn) l = reach - s.a[1]; else if (reach < s.turn + span) l = down + s.side * (reach - s.turn) / span; else l = down + s.side + rest * clamp((reach - s.turn - span) / (rest - span)); s.show(l); });
}
function light(cv, n) { if (cv.classList.contains("on")) return; cv.classList.add("on"); drawPieces(); const [x, y] = centre(cv); if (y > -50 && y < innerHeight + 50) { burst(x, y, [TILES[cv.dataset.c][0], "#fff"], 16, 260); sfx("link", n); } }
let walk = 0;
function wireStep(dt) {
  if (!segs.length) return;
  const end = $("download").getBoundingClientRect().top < 120 || scrollY + innerHeight >= document.body.scrollHeight - 4, want = Math.min(goalY, end ? goalY : Math.max(scrollY + innerHeight * .66, time > 2.4 ? $("top").offsetHeight : 0));   // the first stretch shows without scrolling
  if (want > reach + .5) { reach += Math.max(1, (want - reach) * Math.min(1, dt * 7)); draw(); nodes.forEach((n, i) => reach >= segs[i].b[1] - 6 && light(n, i)); }
  if (done || reach < goalY - 2 || (!end && goal.getBoundingClientRect().top > innerHeight * .62)) return;
  walk += dt / 1.25; round.show(round.len * walk); corners.forEach((c, i) => walk >= i / 4 && light(c, 5 + i)); if (walk >= 1) boom();
}
function boom() {
  done = true; round.show(1e9); $("download").classList.add("open"); if (reduce) return;
  const [x, y] = centre(goal), cols = TILES.map((t) => t[0]); sfx("square"); $("stamp").classList.add("go");
  burst(x, y, cols, 260, 1250); corners.forEach((c) => { const [a, b] = centre(c); burst(a, b, [TILES[1][0], "#fff"], 40, 620); }); setTimeout(() => burst(x, y, cols, 140, 900), 260);
}

/* ---------------- parallax: on scroll, and with the mouse (each layer shifts by its depth, eased) */
const movers = all("[data-speed]"), ghosts = all("[data-drift]"), tilt = { x: 0, y: 0 }, hover = !matchMedia("(hover: none)").matches;
function parallax(dt) {
  if (mouse.active && hover) { const k = Math.min(1, dt * 5); tilt.x += (mouse.x / innerWidth - .5 - tilt.x) * k; tilt.y += (mouse.y / innerHeight - .5 - tilt.y) * k; }
  const sy = scrollY, small = innerWidth < 960 ? .35 : 1;
  for (const el of movers) {
    const sec = el.closest("section"), top = sec.offsetTop; if (sy + innerHeight < top - 200 || sy > top + sec.offsetHeight + 200) continue;
    const sp = +el.dataset.speed, base = top - (sec.id === "top" ? 0 : innerHeight * .1);
    el.style.translate = `${Math.round(tilt.x * -240 * sp)}px ${Math.round((sy - base) * -sp * small + tilt.y * -160 * sp)}px`;
  }
  for (const el of ghosts) { const sec = el.closest("section"), p = (sy + innerHeight - sec.offsetTop) / (innerHeight + sec.offsetHeight); if (p < -.1 || p > 1.1) continue; el.style.translate = `${Math.round((p - .5) * -500 * small * el.dataset.drift + tilt.x * 40)}px ${Math.round(tilt.y * 24)}px`; }
}

/* ---------------- the loop: only what is on screen moves */
["heroScreen", "skinScreen", "board", "bossBack"].forEach((id) => eye.observe($(id))); all(".boss").forEach((b) => eye.observe(b));
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  pageBack(); if (!reduce) { parallax(dt); wireStep(dt); }
  if (seen.has($("heroScreen"))) { if (!reduce) hero.step(dt); screen(fit($("heroScreen"), 360, PH), hero, dt); }
  if (seen.has($("skinScreen"))) { if (!reduce) shop.step(dt); screen(fit($("skinScreen"), 360, PH), shop, dt); }
  if (seen.has(cvB)) { board.step(dt); const g = fit(cvB, 342, 342); g.translate(9, 9); board.draw(g, skin, !board.touched || board.idle > 7); }
  if (seen.has($("bossBack"))) bossBack();
  all(".boss").forEach((b) => seen.has(b) && drawBoss(b)); drawFx(dt);
  requestAnimationFrame(frame);
}
/* the YouTube video in the yellow frame: paste the link of each one (any YouTube link works). With only one, both languages use it; with none, "coming soon" */
const YOUTUBE = { en: "https://youtu.be/vTvMUorURzQ", pt: "https://youtu.be/4we8cLfc6SU" };
function video() {
  const box = $("video"), id = ((YOUTUBE[LANG] || YOUTUBE.en || YOUTUBE.pt).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
  if (!id) { box.textContent = TX("get.soon"); return; }
  if (box.dataset.id === id) { box.firstChild.title = TX("get.video"); return; }
  const f = document.createElement("iframe"); box.dataset.id = id;
  f.title = TX("get.video"); f.loading = "lazy"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
  f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&hl=${LANG}`; box.replaceChildren(f);
}
function texts() {
  ART.setLang(LANG); look(); setBoss(boss); foePaint(); drawShare(); tip($("tip").dataset.k || "tip.start"); sndPaint(); if (shown) cardInfo(shown);
  hand.forEach((h, i) => { drawCard(h.cv, h.C); h.b.setAttribute("aria-label", h.cv.dataset.up ? L(h.C.n) : TX("pack.card", i + 1)); });
  video();
}

/* ---------------- sounds on buttons, and the speaker */
const snd = $("sound"), sndPaint = () => { snd.classList.toggle("off", !SFX.on); snd.setAttribute("aria-pressed", SFX.on); snd.title = TX(SFX.on ? "snd.on" : "snd.off"); };
snd.addEventListener("click", () => { SFX.toggle(); sndPaint(); sfx("click"); });
/* the store buttons of the sections are copies of the ones in the download section */
all("[data-store]").forEach((d) => { const b = $("stores").cloneNode(true); b.removeAttribute("id"); d.append(b); });
all(".top .pbtn, .scroll-hint, #packAgain").forEach((b) => b.addEventListener("click", () => sfx("click")));
all(".links a").forEach((a) => a.addEventListener("mouseenter", () => sfx("blip")));
all("canvas.boss.hero-boss").forEach((b) => b.addEventListener("click", () => { sfx("boss"); burst(mouse.x, mouse.y, ["#b44cff", "#e0b0ff", "#4dff5a"], 30, 420); }));

addEventListener("langchange", () => { texts(); layout(); });
const lateLayout = () => { layout(); if (reduce) { reach = goalY; draw(); [...nodes, ...corners].forEach((c) => c.classList.add("on")); boom(); drawPieces(); } };
ART.ready.then(() => { texts(); lateLayout(); new ResizeObserver(lateLayout).observe(document.body); addEventListener("resize", () => { drawShare(); drawPack(); hand.forEach((h) => drawCard(h.cv, h.C)); }); requestAnimationFrame((t) => { last = t; frame(t); document.body.classList.add("ready"); }); });
})();
