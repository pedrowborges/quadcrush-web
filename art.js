// Quadcrush site: the game's pieces, cards, bosses and share card, drawn on canvas (same drawing code as the trailer).
"use strict";
window.ART = (() => {
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const R = Math.round;
const Y = "#ffcc00", MUTE = "#a8a8b0", LINE = "#3a3a40", BOX = "#1d1d21", SURF = "#111114";
let lang = "en"; const tr = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang]);
const TILES = [["#ff2e2e", "#8a0a0a", "#ff8a7a"], ["#ffcc00", "#7a5a00", "#ffee55"], ["#00c8ff", "#00507a", "#8ae8ff"], ["#4dff5a", "#0f6a1a", "#b8ffbe"], ["#ff4fd8", "#7a0a62", "#ffb0ef"]];
const PASTEL = [["#ff9a9a", "#b85a62", "#ffd0cc"], ["#ffe08a", "#b8903c", "#fff4c8"], ["#9adfff", "#4a90b4", "#d4f3ff"], ["#a8f0b0", "#58a868", "#dcffe0"], ["#ffb0ea", "#b45a9e", "#ffe0f8"]];
const GLY = [["00000", "01110", "01110", "01110", "00000"], ["00100", "00100", "11111", "00100", "00100"], ["00100", "01110", "11111", "01110", "00100"], ["00000", "11111", "00000", "11111", "00000"], ["11111", "10001", "10001", "10001", "11111"]];
const PIPS = [["00000", "00000", "00100", "00000", "00000"], ["10000", "00000", "00000", "00000", "00001"], ["10000", "00000", "00100", "00000", "00001"], ["10001", "00000", "00000", "00000", "10001"], ["10001", "00000", "00100", "00000", "10001"]];
const SUITS = [["01010", "11111", "11111", "01110", "00100"], ["00100", "01110", "11111", "01110", "00100"], ["01110", "01110", "11111", "11011", "00100"], ["00100", "01110", "11111", "11111", "00100"], ["00100", "11111", "01110", "11011", "10001"]];
const FACES = [["01010", "01010", "00000", "10001", "01110"], ["00000", "11011", "00000", "01110", "00000"], ["01010", "01010", "00000", "00100", "00100"], ["10001", "01010", "00000", "01110", "10001"], ["01010", "11111", "11111", "00000", "01110"]];
const SKINS = [["classica", { en: "CLASSIC", pt: "CLÁSSICA" }], ["pastel", "PASTEL"], ["neon", "NEON"], ["dados", { en: "DICE", pt: "DADOS" }],
  ["naipes", { en: "SUITS", pt: "NAIPES" }], ["carinhas", { en: "FACES", pt: "CARINHAS" }], ["cristal", { en: "CRYSTAL", pt: "CRISTAL" }], ["scanline", "SCANLINE"]];
const BACKS = [["", { en: "DEFAULT", pt: "PADRÃO" }], ["estrelas", { en: "STARS", pt: "ESTRELAS" }], ["chuva", { en: "RAIN", pt: "CHUVA" }], ["grade", { en: "NEON GRID", pt: "GRADE NEON" }], ["circuito", { en: "CIRCUIT", pt: "CIRCUITO" }]];
const CARDS = [
  { n: { en: "MAGNET", pt: "ÍMÃ" }, r: "#a8a8b0", i: ["1100011", "1100011", "1100011", "1100011", "1100011", "0111110", "0011100"] },
  { n: { en: "FUSE", pt: "PAVIO" }, r: "#00c8ff", i: ["0000110", "0001000", "0111100", "1111110", "1111110", "1111110", "0111100"] },
  { n: { en: "CORE", pt: "NÚCLEO" }, r: "#b44cff", i: ["1111111", "1000001", "1011101", "1011101", "1011101", "1000001", "1111111"] }];
const BOSSES = [
  { id: "muralha", c: "#a8a8b0", n: { en: "WALL", pt: "MURALHA" }, tag: { en: "NOTHING GETS THROUGH", pt: "NADA PASSA" } },
  { id: "pressa", c: "#ff7a00", n: { en: "RUSH", pt: "PRESSA" } }, { id: "infeccao", c: "#b44cff", n: { en: "INFECTION", pt: "INFECÇÃO" } },
  { id: "relogio", c: "#ff2e2e", n: { en: "CLOCK", pt: "RELÓGIO" } }, { id: "neblina", c: "#7fd8c8", n: { en: "FOG", pt: "NEBLINA" } },
  { id: "neon", c: "#ffcc00", n: { en: "NEON", pt: "NEON" } }, { id: "vidro", c: "#00c8ff", n: { en: "GLASS", pt: "VIDRO" } },
  { id: "gravidade", c: "#ff7a00", n: { en: "GRAVITY", pt: "GRAVIDADE" } }];
const IMG = {};
BOSSES.forEach((b) => { const i = new Image(); i.src = "img/chefe_" + b.id + "_0.png"; IMG[b.id] = i; });
/** One 11x11 piece, drawn like Art.skinned in the game, cached as a tiny canvas. */
const TCACHE = {};
function pieceImg(skin, i) {
  const key = skin + i;
  if (TCACHE[key]) return TCACHE[key];
  const c = document.createElement("canvas"); c.width = c.height = 11; const x = c.getContext("2d");
  const rect = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (skin === "white") { rect(0, 0, 11, 11, "#fff"); }
  else if (skin === "off") { const d = TILES[i][1]; rect(0, 0, 11, 11, d); rect(1, 1, 9, 9, "#0a0a0c"); glyph(x, GLY[i], d); }
  else {
    const [body, dark, lit] = (skin === "pastel" ? PASTEL : TILES)[i];
    rect(0, 0, 11, 11, body);
    if (skin === "neon") { rect(1, 1, 9, 9, "#0a0a0c"); glyph(x, GLY[i], lit); }
    else if (skin === "cristal") { for (let j = 0; j < 5; j++) { rect(1 + j, 1 + j, 9 - 2 * j, 1, lit); if (j < 4) rect(1 + j, 9 - j, 9 - 2 * j, 1, dark); } glyph(x, GLY[i], "#fff"); }
    else if (skin === "scanline") { [2, 4, 6, 8].forEach((yy) => rect(0, yy, 11, 1, dark)); glyph(x, GLY[i], "#fff"); }
    else {
      rect(1, 1, 8, 1, lit); rect(1, 1, 1, 8, lit); rect(2, 9, 8, 1, dark); rect(9, 2, 1, 8, dark);
      const g = { dados: [PIPS[i], "#000"], naipes: [SUITS[i], "#000"], carinhas: [FACES[i], "#000"], pastel: [GLY[i], dark] }[skin] || [GLY[i], mix(body, dark, .55)];
      glyph(x, g[0], g[1]);
    }
  }
  [[0, 0], [10, 0], [0, 10], [10, 10]].forEach(([a, b]) => x.clearRect(a, b, 1, 1));
  return (TCACHE[key] = c);
}
function glyph(x, rows, col) { x.fillStyle = col; rows.forEach((r, j) => [...r].forEach((v, k) => v === "1" && x.fillRect(3 + k, 3 + j, 1, 1))); }
function mix(a, b, t) { const p = (h) => [1, 3, 5].map((k) => parseInt(h.substr(k, 2), 16)); const A = p(a), Bc = p(b); return "#" + A.map((v, k) => R(v + (Bc[k] - v) * t).toString(16).padStart(2, "0")).join(""); }
function rr(g, X, Yy, W, H, u) { X = R(X); Yy = R(Yy); W = R(W); H = R(H); u = Math.max(1, R(u)); g.fillRect(X + u, Yy, W - 2 * u, H); g.fillRect(X, Yy + u, W, H - 2 * u); }
function tile(g, cx, cy, S, c, o = {}) {
  const s = o.s || 1, w = R(S * s);
  if (o.sel) { g.fillStyle = "#fff"; rr(g, cx - w / 2 - S / 11, cy - w / 2 - S / 11, w + 2 * S / 11, w + 2 * S / 11, S / 11); }
  g.drawImage(pieceImg(o.white ? "white" : o.off ? "off" : o.skin || "classica", c), R(cx - w / 2), R(cy - w / 2), w, w);
}
function pmap(g, rows, x, y, u, col) { g.fillStyle = col; rows.forEach((row, j) => [...row].forEach((v, i) => v === "1" && g.fillRect(R(x + i * u), R(y + j * u), Math.ceil(u), Math.ceil(u)))); }

/* ---------- text (Press Start 2P draws accented capitals like small letters: plain letter + pixel accent) */
function font(f, size) { return f === "ps" ? `${size}px PS2P` : f === "skb" ? `700 ${size}px Silk` : `${size}px Silk`; }
const ACC = { "\u0301": [["00110", "01100"], -1], "\u0300": [["01100", "00110"], -1], "\u0303": [["01101", "10110"], -1], "\u0302": [["00100", "01010"], -1], "\u0327": [["00100", "01100"], 1] };
function accents(g, s, x, y, size, col, al) {
  const parts = [...s].map((ch) => { const d = ch.normalize("NFD"); return /[A-Z]/.test(d[0]) && d.length > 1 && ACC[d[1]] ? [d[0], d[1]] : [ch, null]; });
  if (!parts.some((p) => p[1])) return false;
  const plain = parts.map((p) => p[0]).join(""); g.font = font("ps", size);
  const w = g.measureText(plain).width, adv = w / plain.length, u = size / 8, x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
  g.textAlign = "left"; g.fillStyle = col; g.fillText(plain, x0, y);
  parts.forEach(([, a], i) => { if (!a) return; const [map, side] = ACC[a], ax = x0 + i * adv + adv / 2 - 2.5 * u, ay = side < 0 ? y - size - 2 * u : y + u;
    map.forEach((row, j) => [...row].forEach((v, k) => v === "1" && g.fillRect(R(ax + k * u), R(ay + j * u), Math.ceil(u), Math.ceil(u)))); });
  return true;
}
function txt(g, s, x, y, size, col = "#fff", al = "center", f = "ps", alpha = 1, shadow = null) {
  if (alpha <= 0 || !s) return;
  g.save(); g.globalAlpha *= alpha; g.textBaseline = "alphabetic";
  const o = Math.max(2, R(size * .12));
  if (f === "ps" && /[À-ÿ]/.test(s)) {
    if (shadow) accents(g, s, x + o, y + o, size, shadow, al);
    if (accents(g, s, x, y, size, col, al)) { g.restore(); return; }
  }
  g.font = font(f, size); g.textAlign = al;
  if (shadow) { g.fillStyle = shadow; g.fillText(s, x + o, y + o); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
const SH = { score: 18450, sector: 9, date: { en: "DEC 22", pt: "22 DEZ" }, RED: "#ff2e2e", GREEN: "#4dff5a" };
const nfmt = (n) => (lang === "en" ? n.toLocaleString("en-US") : n.toLocaleString("de-DE"));
function logoAt(o, x, y, size, oneLine) {
  if (oneLine) {
    o.save(); o.font = font("ps", size); const w = o.measureText("QUADCRUSH").width; o.restore();
    [..."QUADCRUSH"].forEach((ch, i) => txt(o, ch, x - w / 2 + (i + .5) * w / 9, y, size, i < 4 ? "#fff" : TILES[[4, 0, 1, 2, 3][i - 4]][0], "center", "ps", 1, LINE));
    return;
  }
  txt(o, "QUAD", x, y, size, "#fff", "center", "ps", 1, LINE);
  o.save(); o.font = font("ps", size); const w = o.measureText("CRUSH").width; o.restore();
  [..."CRUSH"].forEach((ch, i) => txt(o, ch, x - w / 2 + (i + .5) * w / 5, y + size * 1.25, size, TILES[i][0], "center", "ps", 1, TILES[i][1]));
}
/** The card in its own 360x640 space, as in game/scripts/share_card.gd: everything readable stays between y 90 and 512,
    the area Stories leave free. model: 0 scoreboard, 1 cards, 2 minimal. */
function shareCard(o, model) {
  const { RED, GREEN } = SH;
  o.fillStyle = "#000"; o.fillRect(0, 0, 360, 640);
  o.fillStyle = "#16161b"; for (let y = 12; y < 640; y += 24) for (let x = 12; x < 360; x += 24) o.fillRect(x, y, 2, 2);
  const panel = (y, h, title, col = LINE) => { o.fillStyle = col; rr(o, 22, y - 2, 316, h + 4, 4); o.fillStyle = BOX; rr(o, 24, y, 312, h, 3); if (title) txt(o, title, 38, y + 22, 9, Y, "left", "ps"); };
  const cell = (x, y, s, i, u) => { if (i < SH.sector) tile(o, x + s / 2, y + s / 2, s, i % 5); else { o.fillStyle = LINE; rr(o, x, y, s, s, u); o.fillStyle = SURF; rr(o, x + u, y + u, s - 2 * u, s - 2 * u, 1); } };
  const row = (y, s) => {
    const x0 = 180 - (12 * (s + 3) - 3) / 2;
    for (let i = 0; i < 12; i++) {
      const x = x0 + i * (s + 3); cell(x, y, s, i, 2);
      if ((i + 1) % 3 === 0) { o.fillStyle = i < SH.sector ? RED : LINE; o.fillRect(R(x + 4), R(y - 6), R(s - 8), 2); }
    }
  };
  const sector = tr({ en: "SECTOR ", pt: "SETOR " }) + SH.sector + tr({ en: " OF ", pt: " DE " }) + 12;
  const points = (y, h) => {
    panel(y, h, "", Y);
    txt(o, tr({ en: "SCORE", pt: "PONTOS" }), 180, y + 22, 9, Y);
    txt(o, nfmt(SH.score), 180, y + 65, 32, "#fff");
    txt(o, tr({ en: "NEW BEST!", pt: "NOVO RECORDE!" }), 180, y + 88, 13, GREEN, "center", "skb");
  };
  logoAt(o, 180, 112, 18, true);
  txt(o, tr({ en: "DAILY CHALLENGE", pt: "DESAFIO DIÁRIO" }) + " · " + tr(SH.date), 180, 132, 10, RED);
  if (model === 0) {
    points(144, 106);
    panel(260, 68, sector); row(298, 22);
    [[31, { en: "SQUARES", pt: "QUADRADOS" }], [96, { en: "PIECES", pt: "PEÇAS" }]].forEach(([v, l], i) => {
      const x = 24 + i * 160; o.fillStyle = LINE; rr(o, x - 2, 336, 156, 48, 4); o.fillStyle = BOX; rr(o, x, 338, 152, 44, 3);
      txt(o, String(v), x + 76, 360, 12, Y); txt(o, tr(l), x + 76, 375, 12, MUTE, "center", "sk");
    });
    panel(392, 62, "");
    CARDS.forEach((C, k) => cardAt(o, 120 + k * 60, 423, 32, C));
  } else if (model === 1) {
    panel(144, 226, tr({ en: "MY DECK", pt: "MEU BARALHO" }));
    CARDS.forEach((C, k) => cardAt(o, 80 + k * 100, 266, 88, C));
    panel(382, 72, ""); txt(o, sector, 38, 402, 9, Y, "left", "ps");
    txt(o, nfmt(SH.score) + tr({ en: " POINTS", pt: " PONTOS" }), 322, 402, 12, GREEN, "right", "skb"); row(420, 22);
  } else {
    const s = 50, x0 = 180 - (4 * (s + 10) - 10) / 2;
    for (let i = 0; i < 12; i++) {
      const x = x0 + (i % 4) * (s + 10), y = 154 + Math.floor(i / 4) * (s + 12); cell(x, y, s, i, 3);
      if ((i + 1) % 3 === 0) { o.fillStyle = i < SH.sector ? RED : LINE; o.fillRect(x + 12, y - 7, s - 24, 3); }
    }
    txt(o, sector, 180, 346, 10, "#fff");
    points(354, 100);
  }
  txt(o, tr({ en: "SAME BOARD FOR EVERYONE TODAY.", pt: "MESMO TABULEIRO PARA TODOS HOJE." }), 180, 472, 12, MUTE, "center", "sk");
  txt(o, tr({ en: "I DARE YOU!", pt: "TE DESAFIO!" }), 180, 496, 20, Y);
  txt(o, tr({ en: "QUADCRUSH · FREE ON GOOGLE PLAY", pt: "QUADCRUSH · GRÁTIS NO GOOGLE PLAY" }), 180, 511, 12, MUTE, "center", "sk");
}
function cardAt(o, x, y, w, C, f = {}) {
  const h = R(w * 1.4);
  o.save(); o.globalAlpha *= f.a == null ? 1 : f.a; o.translate(R(x), R(y)); o.scale(Math.max(.02, f.sx == null ? 1 : f.sx), 1);
  if (f.glow) { o.save(); o.globalAlpha *= .35 + .15 * Math.sin(f.glow * 12); o.fillStyle = C.r; rr(o, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 6); o.restore(); }
  if (f.back) {
    o.fillStyle = "#6b6b73"; rr(o, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 4); o.fillStyle = "#7a0a62"; rr(o, -w / 2, -h / 2, w, h, 3);
    o.fillStyle = "#ff4fd8"; for (let yy = -h / 2 + 8; yy < h / 2 - 8; yy += 12) for (let xx = -w / 2 + 8 + ((yy / 12) & 1) * 6; xx < w / 2 - 8; xx += 12) o.fillRect(R(xx), R(yy), 4, 4);
    txt(o, "?", 0, 12, R(w * .32), Y, "center", "ps", 1, "#000");
  } else {
    o.fillStyle = C.r; rr(o, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 4); o.fillStyle = BOX; rr(o, -w / 2, -h / 2, w, h, 3);
    const u = R(w / 12); pmap(o, C.i, -3.5 * u, -h / 2 + 22, u, "#fff");
    txt(o, tr(C.n), 0, h / 2 - 16, R(w * .13), C.r, "center", "skb");
  }
  o.restore();
}
const ready = Promise.all([...Object.values(IMG).map((i) => i.decode().catch(() => {})), ...['20px "PS2P"', '16px "Silk"', '700 16px "Silk"', '22px "Jersey 15"'].map((f) => document.fonts.load(f))]);
return { TILES, PASTEL, SKINS, BACKS, BOSSES, IMG, pieceImg, tile, rr, pmap, txt, font, mix, shareCard, cardAt, logoAt, ready, clamp, setLang(l) { lang = l === "pt" ? "pt" : "en"; } };
})();
