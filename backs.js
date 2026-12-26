// Quadcrush site: the game's own backgrounds. The still pictures (game/*.png) come out of the game; what moves is painted here,
// as in boss_back.gd, glitter_back.gd, cute_back.gd and scene_back.gd. Everything in the game's big pixels, at the game's slow pace.
"use strict";
window.BACK = (() => {
const SPOTS = {"circuito_p":[[43,-24,0],[10,-32,0],[32,-28,0],[51,-28,0],[92,-28,0],[26,-20,0],[62,-16,0],[14,-8,0],[44,-4,0],[77,0,0],[23,-4,0],[98,4,0],[51,8,0],[76,16,0],[9,8,0],[51,24,0],[42,24,0],[15,20,0],[44,24,0],[73,48,0],[11,40,0],[85,48,0],[99,48,0],[51,68,0],[73,68,0],[47,68,0],[66,84,0],[62,92,0],[25,88,0],[75,96,0],[91,96,0],[7,88,0],[76,124,0],[24,132,0],[57,148,0],[90,152,0],[32,144,0],[47,144,0],[40,156,0],[29,152,0],[58,156,0],[97,160,0],[69,172,0],[42,168,0],[64,168,0],[27,176,0],[28,180,0]],"cristal_p":[[1,150,72],[8,157,55],[15,157,74],[21,152,17],[28,160,42],[35,146,24],[42,138,74],[49,141,54],[55,143,76],[62,154,73],[69,144,43],[77,153,62],[83,146,16],[91,141,11]],"tubos_p":[[10,106,11,106],[40,95,12,59],[66,30,9,91],[65,143,12,61],[5,57,13,94],[51,131,9,99],[50,13,6,121],[80,26,6,115],[-1,160,14,86],[12,77,11,153],[4,129,9,110],[76,5,9,62],[75,89,17,84],[8,26,8,9],[19,157,7,156],[29,94,8,26],[71,49,15,55],[58,70,6,150],[24,51,12,151],[56,104,16,153],[27,11,9,57],[42,116,7,9],[43,160,11,117],[24,30,16,25],[77,166,9,75],[32,66,6,146],[41,-2,8,140],[13,141,14,36],[82,126,8,117],[37,75,16,140],[29,157,10,142],[28,119,8,3],[4,7,9,103],[42,42,8,76],[56,79,11,121],[58,9,15,21],[54,26,8,55],[-2,79,7,90],[8,18,6,111],[18,130,7,113],[76,66,9,51],[55,48,6,126],[5,39,7,141],[85,141,6,45],[28,169,6,133],[15,171,6,98],[-2,110,10,80],[38,143,6,95],[2,146,7,149],[41,11,7,71],[83,38,7,84],[2,92,7,129],[78,118,6,135],[52,-3,9,44],[69,159,6,74],[54,142,6,88],[50,61,6,155],[85,109,6,106],[30,-3,8,40],[67,132,7,50],[60,93,7,6],[83,150,8,130],[78,78,6,58],[65,167,6,142]]};
const CLOUD = ["......aaaa..........", "....aaaaaaaa..aaa...", "...aaaaaaaaaaaaaaa..", ".aaaaaaaaaaaaaaaaaa.", "aaaaaaaaaaaaaaaaaaaa", "bbaaaaabbbaaaabbbaab", ".bbbbbbbbbbbbbbbbbb."];
const TILED = ["gatinhos", "morango", "lacinhos", "jardim", "docinhos"], TINT = { rosa: "#ffd0e8", holo: "#ffffff", globo: "#ffc8f4", globo_azul: "#c8ecff", coracao: "#ffc0e0", sereia: "#d0f4ff" };
const SIZE = { p: [90, 176] };
const imgs = {}, img = (n) => { if (!imgs[n]) { imgs[n] = new Image(); imgs[n].src = "game/" + n + ".png"; } return imgs[n]; };
const mod = (v, m) => ((v % m) + m) % m, sin = Math.sin, fl = Math.floor;
const pulse = (f, from, every, wide) => Math.max(0, 1 - Math.abs(mod(f + from, every) - wide) / wide);
const made = {};
/** The loose points of a background: same amount and colors as in the game. */
function parts(id, z) {
  if (made[id + z]) return made[id + z];
  const [w, h] = SIZE[z]; let s = 11; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, n = (a, b) => a + fl(r() * (b - a + 1)), list = (k, f) => Array.from({ length: fl(k) }, (_, i) => f(i));
  const o = { dots: [], grains: [], stars: [], clouds: [] }, spots = SPOTS[id + "_" + z];
  if (spots) o.dots = spots;
  if (id === "estrelas") o.dots = list(w * h / 200, () => [n(0, w), n(0, h), ["#3a3a40", "#6b6b73", "#6b6b73", "#a8a8b0", "#00507a"][n(0, 4)]]);
  if (id === "espaco") o.dots = list(w * h / 260, () => [n(0, w - 1), n(0, fl(h * .6))]);
  if (id === "montanha" || id === "aurora") o.dots = list(w * h / 220 + 4, (i) => [n(0, w), n(0, h), 1 + i % 2]);
  if (id === "blocos") o.dots = list(w * h / 230 + 8, () => [n(-2, w), n(0, h + 24), [3, 4, 6, 8][n(0, 3)]]).sort((a, b) => a[2] - b[2]);
  if (id === "globo" || id === "globo_azul") o.grains = list(w * h / 55, () => [n(0, fl(w / 5)) * 5, n(0, fl(h / 5)) * 5, 4, n(0, 27), TINT[id], 0]);
  else if (id === "purpurina") o.grains = list(w * h / 18, (i) => [n(0, w - 1), i % 4 ? fl((1 - r() ** 2) * h) : n(0, h - 1), 1, n(0, 27), ["#ffb040", "#ffc878", "#ffe090", "#ffbda8", "#ff9ac0"][n(0, 4)], .2 + r() * .3, i % 4 === 0]);
  else if (TINT[id]) o.grains = list(w * h / ({ coracao: 40, sereia: 30 }[id] || 13), () => [n(0, w - 1), n(0, h - 1), 1, n(0, 27), TINT[id], 0]);
  if (TINT[id] || id === "purpurina" || id === "nuvens" || TILED.includes(id)) o.stars = list(w * h / 900, () => [n(2, w - 3), n(2, h - 3), n(0, 55)]);
  if (id === "nuvens") o.clouds = list(h / 24, (i) => [n(0, w + 20), 3 + i * 24 + n(0, 8), 5 + i % 3 * 2, i % 2 ? ["#8a68a0", "#6c4a90"] : ["#8a78b8", "#6a4c9a"]]);
  return (made[id + z] = o);
}
/** Paints step f of a background on a small canvas, one unit per big pixel. */
function paint(g, id, z, f) {
  const [w, h] = SIZE[z], P = parts(id, z), px = (x, y, a, b, c, al = 1) => { g.globalAlpha = al; g.fillStyle = c; g.fillRect(fl(x), fl(y), a, b); g.globalAlpha = 1; };
  const pic = (n) => { const i = img(n); if (i.complete && i.naturalWidth) g.drawImage(i, 0, 0); };
  const tiled = (n, dx, dy) => { const i = img(n), a = i.naturalWidth, b = i.naturalHeight; if (i.complete && a) for (let y = -mod(-dy, b); y < h; y += b) for (let x = -mod(-dx, a); x < w; x += a) g.drawImage(i, x, y); };
  px(0, 0, w, h, "#000"); if (!id) return;
  const base = id + "_" + z;
  if (id === "estrelas") P.dots.forEach(([x, y, c], i) => px(x, y, 1, 1, (fl(f / 4) + i * 7) % 23 ? c : "#fff"));
  else if (id === "chuva") { tiled("chuva_" + z, 0, fl(f / 1.5)); tiled("chuva2_" + z, 0, fl(f * 1.5)); }
  else if (TILED.includes(id)) tiled(id, fl(f / 3), fl(f / 3));
  else { if (id === "holo") tiled("holo_veil", -(fl(f / 2) % 70), 0); pic(base); }
  if (id === "espaco") P.dots.forEach(([x, y], i) => { const t = (fl(f / 2) + i * 11) % 40; if (t < 3) px(x, y, 1, 1, "#fff", [.5, .9, .5][t]); });
  if (id === "grade") { const top = fl(h * .315); px(0, top, w, 1, "#a02a86"); for (let i = 0; i < 7; i++) { const k = (i + (f * 1.5 % 12) / 12) / 7; px(0, top + (h - top) * k * k, w, 1, "#5c0f4a"); } }
  if (id === "circuito") P.dots.forEach(([x, y], i) => (fl(f / 4) + i * 5) % 11 || px(x, y, 1, 1, "#7dffe4"));
  if (id === "tubos") P.dots.forEach(([x, y, s, p]) => { const k = .4 * pulse(f, p, 160, 14); if (k) { px(x, y, s, 1, "#ffe066", k); px(x, y + s - 1, s, 1, "#ffe066", k); px(x, y + 1, 1, s - 2, "#ffe066", k); px(x + s - 1, y + 1, 1, s - 2, "#ffe066", k); } });
  if (id === "cristal") P.dots.forEach(([x, y, p]) => { const n = [0, 1, 2, 2, 1, 0][(f + p) % 80]; if (n >= 0) { px(x - n, y, 2 * n + 1, 1, "#fff", .75); px(x, y - n, 1, 2 * n + 1, "#fff", .75); } });
  if (id === "aurora") { const a = f * Math.PI / 80, st = Math.max(1, fl(h / 40)); ["#4dff5a", "#00c8ff", "#b44cff"].forEach((c, b) => { for (let x = 0; x < w; x += 2) { const y = fl(h * (.12 + b * .09) + sin(x * .09 + a + b * 1.7) * h * .045 + sin(x * .2 - a + b) * h * .02); for (let s = 0; s < 4; s++) px(x, y + s * st, 2, st, c, .32 - s * .075); } }); }
  if (id === "aurora" || id === "montanha") P.dots.forEach(([x, y, s], i) => px(x + Math.round(sin(f * .08 + i) * 1.5), mod(y + fl(f * s / 4), h), s, s, "#fff", s > 1 ? .42 : .3));
  if (id === "blocos") P.dots.forEach(([x, y0, s]) => { const y = mod(y0 + fl(f * (s > 5 ? 2 : 1) / 2), h + 24) - 14, [c, up, low] = s > 5 ? ["#a04c00", "#b87940", "#602e00"] : s > 3 ? ["#6a2e00", "#8f6240", "#401c00"] : ["#441c00", "#735540", "#291100"];
    for (let t = 0; t < 3; t++) px(x + fl(s / 2), y - 2 - t * 3, 1, 2, c, .6 - t * .17); px(x, y, s, s, c); px(x, y, s, 1, up); px(x + s - 1, y + 1, 1, s - 1, low); if (s > 5) px(x + 2, y + 2, s - 4, s - 4, "#bb7e47"); });
  if (id === "sereia") for (let y = 0; y < h; y++) { const a = .13 * Math.max(0, sin(mod(y - fl(f / 2), 56) * Math.PI / 28)); if (a) px(0, y, w, 1, "#c8a0ff", a); }
  P.clouds.forEach(([x0, y, v, c]) => { const x = (x0 + fl(f / v)) % (w + 20) - 20; CLOUD.forEach((row, j) => [...row].forEach((q, i) => q !== "." && px(x + i, y + j, 1, 1, c[q === "a" ? 0 : 1]))); });
  P.grains.forEach(([x, y, s, p, c, a0, v]) => { const a = Math.min(.75, a0 + ([.3, .6, .3][(f + p) % 28] || 0)); if (a) px(x, v ? (y + fl(f / 3)) % h : y, s, s, c, a); });
  P.stars.forEach(([x, y, p]) => { const n = [0, 1, 2, 1, 0][(f + p) % 56]; if (n >= 0) { px(x - n, y, 2 * n + 1, 1, "#fff", .3 + .12 * n); px(x, y - n, 1, 2 * n + 1, "#fff", .3 + .12 * n); } });
}
/** Keeps a small canvas painted, 8 steps a second as in the game. */
function keep(cv, id, z, time) {
  const f = fl(time * 8), loaded = Object.values(imgs).filter((i) => i.complete).length, key = [id, z, f, loaded].join();
  if (cv._key === key) return cv;
  const [w, h] = SIZE[z]; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  cv._key = key; paint(cv.getContext("2d"), id, z, f); return cv;
}
return { keep };
})();
