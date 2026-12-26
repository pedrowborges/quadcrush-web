// The playable board, with the game's own rules (game/scripts/board_logic.gd): link neighbours of one color,
// come back to a linked piece to close a square, and every piece of that color leaves. Also plays by itself (auto) in the phones.
"use strict";
window.Board = class {
  constructor({ auto = false, onLink, onClear, onStart } = {}) {
    Object.assign(this, { N: 6, auto, onLink, onClear, onStart, path: [], loop: false, bits: [], score: 0, squares: 0, stamp: 0, busy: 0, idle: 0, t: 0, touched: false, tip: null, bar: 0, script: null });
    this.fill();
  }
  rnd(not = -1) { let c; do c = Math.floor(Math.random() * 5); while (c === not); return c; }
  fill() {
    this.g = Array.from({ length: 6 }, (_, c) => Array.from({ length: 6 }, (_, r) => ({ c: this.rnd(), y: r - 7 - c * .3, v: 0 })));
    const k = this.rnd(); for (const [c, r] of [[2, 2], [3, 2], [3, 3], [2, 3]]) this.g[c][r].c = k;
  }
  /** A 2x2 square of one color, as [column, row] of its top left; near the middle first. */
  find() {
    let best = null, bd = 99;
    for (let c = 0; c < 5; c++) for (let r = 0; r < 5; r++) {
      const k = this.g[c][r].c;
      if (this.g[c + 1][r].c === k && this.g[c][r + 1].c === k && this.g[c + 1][r + 1].c === k) { const d = Math.abs(c - 2) + Math.abs(r - 2); if (d < bd) { bd = d; best = [c, r]; } }
    }
    return best;
  }
  hint() { const f = this.find(); if (!f) return null; const [c, r] = f; return [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1], [c, r]]; }
  still() { return this.busy <= 0 && this.g.every((col) => col.every((t, r) => t.y === r)); }
  start(c, r) { if (!this.still()) return false; this.path = [[c, r]]; this.loop = false; this.onLink && this.onLink(0, false); return true; }
  visit(c, r) {
    const P = this.path, last = P[P.length - 1]; if (!last) return;
    if (this.loop) { if (c === last[0] && r === last[1]) { this.loop = false; this.onLink && this.onLink(P.length - 1, false); } return; }
    if (Math.abs(c - last[0]) + Math.abs(r - last[1]) !== 1) return;
    const prev = P[P.length - 2];
    if (prev && prev[0] === c && prev[1] === r) { P.pop(); this.onLink && this.onLink(-1, false); return; }
    if (this.g[c][r].c !== this.g[last[0]][last[1]].c) return;
    const i = P.findIndex((p) => p[0] === c && p[1] === r);
    if (i >= 0) { if (P.length - i >= 4) { this.loop = true; this.loopAt = i; this.onLink && this.onLink(P.length, true); } return; }
    P.push([c, r]); this.onLink && this.onLink(P.length - 1, false);
  }
  release() {
    const P = this.path, loop = this.loop; this.path = []; this.loop = false; this.tip = null;
    if (P.length < 2) return;
    const k = this.g[P[0][0]][P[0][1]].c, out = new Set(P.map((p) => p.join()));
    if (loop) this.g.forEach((col, c) => col.forEach((t, r) => t.c === k && out.add(c + "," + r)));
    const cells = [...out].map((s) => s.split(",").map(Number));
    cells.forEach(([c, r]) => { this.g[c][r].out = true; this.puff(c, r, k, loop ? 9 : 5); });
    this.score += cells.length * 10 * (loop ? 2 : 1); this.bar = Math.min(12, this.bar + cells.length / 2); if (this.bar >= 12) this.bar = 0;
    if (loop) { this.squares++; this.stamp = 1; this.stampCol = ART.TILES[k][0]; }
    this.busy = loop ? .34 : .16; this.after = { k: loop ? k : -1 }; this.idle = 0;
    this.onClear && this.onClear(cells.length, loop, k);
  }
  puff(c, r, k, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = 60 + Math.random() * 190; this.bits.push({ x: c * 54 + 27, y: r * 54 + 27, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, t: 0, s: 4 + 4 * Math.floor(Math.random() * 3), c: Math.random() < .3 ? -1 : k }); } }
  drop() {
    const fresh = new Set();
    this.g.forEach((col, c) => {
      const keep = col.filter((t) => !t.out), n = 6 - keep.length, add = Array.from({ length: n }, (_, i) => ({ c: this.rnd(this.after.k), y: i - n - .4, v: 0 }));
      add.forEach((t) => fresh.add(t)); this.g[c] = add.concat(keep);
    });
    // Always leave one square to find: the new pieces complete it, never the ones already on the board.
    if (!this.find()) {
      const opts = [];
      for (let c = 0; c < 5; c++) for (let r = 0; r < 5; r++) {
        const four = [this.g[c][r], this.g[c + 1][r], this.g[c][r + 1], this.g[c + 1][r + 1]], old = four.filter((t) => !fresh.has(t));
        if (old.length < 4 && old.every((t) => t.c === old[0].c)) opts.push([four, old.length ? old[0].c : this.rnd(this.after.k)]);
      }
      if (opts.length) { const [four, k] = opts[Math.floor(Math.random() * opts.length)]; four.forEach((t) => (t.c = k)); }
    }
    if (!this.find() && (this.auto || !this.anyMove())) { const c = Math.floor(Math.random() * 5), r = Math.floor(Math.random() * 5), k = this.g[c][r].c; [[1, 0], [0, 1], [1, 1]].forEach(([a, b]) => (this.g[c + a][r + b].c = k)); }
  }
  anyMove() { return this.g.some((col, c) => col.some((t, r) => (c < 5 && this.g[c + 1][r].c === t.c) || (r < 5 && col[r + 1].c === t.c))); }
  step(dt) {
    this.t += dt; this.stamp = Math.max(0, this.stamp - dt / 1.1);
    if (this.busy > 0) { this.busy -= dt; if (this.busy <= 0) this.drop(); }
    else this.g.forEach((col) => col.forEach((t, r) => { if (t.y !== r) { t.v += 60 * dt; t.y = Math.min(r, t.y + t.v * dt); if (t.y === r) { t.v = 0; t.sq = 1; } } if (t.sq > 0) t.sq = Math.max(0, t.sq - dt * 7); }));
    this.bits = this.bits.filter((b) => { b.t += dt; b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.t < .6; });
    this.idle = this.path.length ? 0 : this.idle + dt;
    if (this.auto) this.play(dt);
  }
  play(dt) {
    if (!this.script) { if (this.idle > 1 && this.still()) { const h = this.hint(); if (h) this.script = { h, p: 0 }; } return; }
    const s = this.script; s.p += dt / .24; const i = Math.min(4, Math.floor(s.p)), f = Math.min(1, s.p - i), a = s.h[i], b = s.h[Math.min(4, i + 1)];
    if (!this.path.length && !this.start(...s.h[0])) { this.script = null; return; }
    if (i > 0 && i !== s.i) { s.i = i; this.visit(...s.h[i]); }
    this.tip = [(a[0] + (b[0] - a[0]) * f) * 54 + 27, (a[1] + (b[1] - a[1]) * f) * 54 + 27];
    if (s.p > 5) { this.release(); this.script = null; }
  }
  /** Draws the board at 0,0 in its own 324x324 space, with a 9 px frame around. */
  draw(o, skin, showHint, clear) {
    const S = clear ? 46 : 48, at = (c, r) => [c * 54 + 27, r * 54 + 27];
    if (clear) { o.fillStyle = "rgba(0,0,0,.85)"; ART.rr(o, -6, -6, 336, 336, 8); } else { o.fillStyle = "#3a3a40"; ART.rr(o, -9, -9, 342, 342, 4); o.fillStyle = "#111114"; ART.rr(o, -6, -6, 336, 336, 3); }
    o.save(); o.beginPath(); o.rect(-6, -6, 336, 336); o.clip();
    if (this.loop) { const j = Math.floor(this.t * 30) % 2; o.translate(j * 2 - 1, 1 - j * 2); }
    const sel = new Set(this.path.map((p) => p.join())), lit = this.loop && this.g[this.path[0][0]][this.path[0][1]].c;
    this.g.forEach((col, c) => col.forEach((t, r) => {
      const [x] = at(c, r), y = t.y * 54 + 27; if (y < -30) return;
      if (t.out) { const p = Math.max(0, this.busy) / .34; if (p > .3) ART.tile(o, x, y, S, t.c, { white: true, s: .5 + p * .6 }); return; }
      const on = sel.has(c + "," + r), glow = this.loop && t.c === lit;
      if (t.sq) { o.save(); o.translate(x, y + S / 2); o.scale(1 + t.sq * .1, 1 - t.sq * .16); ART.tile(o, 0, -S / 2, S, t.c, { skin }); o.restore(); }
      else ART.tile(o, x, y, S, t.c, { skin, sel: on || glow, s: on ? 1.08 : 1, white: glow && Math.floor(this.t * 10) % 2 === 0 });
    }));
    const stroke = (pts, w, col) => { o.strokeStyle = col; o.lineWidth = w; o.lineJoin = "miter"; o.lineCap = "square"; o.beginPath(); pts.forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y))); o.stroke(); };
    if (this.path.length) {
      const pts = this.path.map((p) => at(...p)), k = this.g[this.path[0][0]][this.path[0][1]].c;
      if (this.loop) pts.push(at(...this.path[this.loopAt]));
      if (pts.length > 1) { stroke(pts, 14, "#000"); stroke(pts, 8, this.loop && !clear ? "#fff" : ART.inks(skin, k)); }
      if (this.tip) { o.fillStyle = "rgba(255,255,255,.3)"; o.strokeStyle = "#fff"; o.lineWidth = 3; o.beginPath(); o.arc(...this.tip, 17, 0, 7); o.fill(); o.stroke(); }
    } else if (showHint && this.still()) {
      const h = this.hint();
      if (h) { const p = (this.t * 1.6) % 6, n = Math.min(4, Math.floor(p)), f = Math.min(1, p - n), pts = h.slice(0, n + 1).map((q) => at(...q)); if (n < 4) pts.push([0, 1].map((j) => at(...h[n])[j] + (at(...h[n + 1])[j] - at(...h[n])[j]) * f)); if (pts.length > 1) { stroke(pts, 12, "#000"); stroke(pts, 6, "#fff"); } const e = pts[pts.length - 1]; o.fillStyle = "rgba(255,255,255,.35)"; o.strokeStyle = "#fff"; o.lineWidth = 3; o.beginPath(); o.arc(e[0], e[1], 16, 0, 7); o.fill(); o.stroke(); }
    }
    o.restore();
    this.bits.forEach((b) => { o.globalAlpha = 1 - b.t / .6; o.fillStyle = b.c < 0 ? "#fff" : ART.inks(skin, b.c); o.fillRect(Math.round(b.x - b.s / 2), Math.round(b.y - b.s / 2), b.s, b.s); }); o.globalAlpha = 1;
    if (this.stamp > 0 && !clear) {
      const p = 1 - this.stamp, s = p < .15 ? .3 + p / .15 * .9 : p < .22 ? 1.2 - (p - .15) / .07 * .2 : 1;
      o.save(); o.globalAlpha = Math.min(1, this.stamp * 5); o.translate(162, 162); o.rotate(-.06); o.font = ART.font("ps", Math.round(38 * s)); o.textAlign = "center"; o.textBaseline = "middle";
      o.fillStyle = "#000"; for (const [x, y] of [[-4, 0], [4, 0], [0, -4], [0, 4], [5, 7]]) o.fillText("SQUARE!", x, y);
      o.fillStyle = this.stampCol; o.fillText("SQUARE!", 0, 0); o.restore();
    } else if (this.stamp > 0) {
      // In the phones, the game's own banner: a white strip that pops and blinks out.
      const p = 1 - this.stamp, s = p < .08 ? 1.5 : p < .16 ? 1.25 : p < .24 ? 1.1 : 1, w = 25 * 7;
      o.save(); o.translate(162, 162); o.scale(s, s); o.globalAlpha = this.stamp < .2 ? .5 : 1; o.fillStyle = "rgba(255,255,255,.88)"; o.fillRect(-w / 2 - 25, -31, w + 50, 62);
      ART.txt(o, "SQUARE!", 0, 13, 25, "#000", "center", "ps", 1, "#a8a8b0"); o.restore();
    }
  }
};
