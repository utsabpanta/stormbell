// Everything you see is drawn here by code. No image files.
const ART = (() => {
  const { L, C } = SB, TAU = Math.PI * 2, INK = '#2b2233';
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const p = hex(a), q = hex(b); return 'rgb(' + p.map((v, i) => Math.round(lerp(v, q[i], k))).join() + ')'; };
  const rnd = s => { let t = (s * 374761393 + 668265263) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  let c, T = 0;
  const line = (w, col, ...p) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const poly = (fill, st, w, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = w; c.stroke(); } };
  const disc = (x, y, r, fill, st, w = 2) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = w; c.stroke(); } };
  const rr = (x, y, w, h, r, fill, st, lw = 2) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };

  // ---------- sky ----------
  const TOWN = [['#3d7c93', '#8fc3bd', '#f6dca4'], ['#3d5f78', '#8fa3a3', '#e8b080'], ['#2b3850', '#56667c', '#a89a86']];
  const CLEAR = ['#24405f', '#c97f6b', '#ffd58a'];
  function sky(W, H, p, cam, won) {
    const kd = L.kind, SKY = kd === 'town' ? TOWN : TH.PAL[kd].sky, inside = kd === 'clock';
    const i = Math.min(1, Math.floor(p * 2)), k = p * 2 - i; const g = c.createLinearGradient(0, 0, 0, H);
    for (let n = 0; n < 3; n++) { let col = mix(SKY[i][n], SKY[i + 1][n], k); if (won) { const q = col.match(/\d+/g).map(Number), r = hex(CLEAR[n]); col = 'rgb(' + q.map((v, j) => Math.round(lerp(v, r[j], won))).join() + ')'; } g.addColorStop([0, 0.5, 0.88][n], col); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // sun
    const sx = W * 0.72 - cam.x * 0.012, sy = H * 0.56 - cam.y * 0.03, sa = Math.max(1 - p * 1.5, won * 0.9); if (sa > 0 && !inside) { c.globalAlpha = sa; const s = c.createRadialGradient(sx, sy, 10, sx, sy, 230); s.addColorStop(0, 'rgba(255,240,196,.95)'); s.addColorStop(0.16, 'rgba(255,232,170,.75)'); s.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = s; c.fillRect(sx - 230, sy - 230, 460, 460); disc(sx, sy, 34, '#fff3cf'); c.globalAlpha = 1; }
    // storm shelf rolling in from the left
    const reach = clamp(p * 1.35 - won * 1.6, 0, 1.3); if (reach > 0.03 && !inside) for (let r = 0; r < 3; r++) {
      c.fillStyle = ['rgba(62,70,98,.5)', 'rgba(50,57,84,.55)', 'rgba(39,45,70,.7)'][r]; c.beginPath(); c.moveTo(-10, -10); const e = W * reach * (1.12 - r * 0.16); c.lineTo(e + 60, -10);
      const pts = Array.from({ length: 15 }, (_, n) => { const a = n / 14; return [lerp(e, -60, a), H * (0.03 + 0.5 * Math.pow(a, 0.8) * Math.min(1, reach) - r * 0.06)]; }); for (const q of pts) c.lineTo(q[0], q[1]);
      c.lineTo(-60, -10); c.closePath(); pts.forEach((q, n) => { const R = 42 + 34 * rnd(n * 3 + r * 17) + Math.sin(T * 0.5 + n * 2 + r) * 4; c.moveTo(q[0] + R, q[1]); c.arc(q[0], q[1], R, 0, TAU); }); c.fill('nonzero');
    }
    if (kd !== 'town') { TH.far(W, H, p * (1 - won * 0.7), cam); return; }
    // far windmills and spires, two depths
    for (let d = 0; d < 2; d++) {
      const f = [0.07, 0.16][d], col = [mix('#9fc0b6', '#5d6b7d', p), mix('#6f9a98', '#46546a', p)][d], y0 = H * [0.74, 0.86][d] - cam.y * f * 0.5; const sp = [190, 270][d];
      const s0 = Math.floor(cam.x * f / sp) - 1; for (let n = s0; n < s0 + W / sp + 3; n++) {
        const x = n * sp - cam.x * f + rnd(n + d * 99) * 80, h = [90, 150][d] + rnd(n * 7 + d) * [70, 110][d]; c.fillStyle = col;
        const w = 20 + rnd(n * 3 + d) * 14 + d * 10; c.beginPath(); c.moveTo(x - w * 0.8, y0 + 200); c.lineTo(x - w * 0.5, y0 - h); c.lineTo(x, y0 - h - w * 1.1); c.lineTo(x + w * 0.5, y0 - h); c.lineTo(x + w * 0.8, y0 + 200); c.fill();
        if (rnd(n * 13 + d) > 0.45) { const a = T * (0.25 + rnd(n) * 0.3) * (1 + p); c.lineWidth = 3 + d; c.strokeStyle = col; for (let q = 0; q < 4; q++) { const b = a + q * TAU / 4, R = 46 + d * 24, hx = x, hy = y0 - h + 4; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(b) * R, hy + Math.sin(b) * R); c.stroke(); c.lineWidth = 9 + d * 5; c.beginPath(); c.moveTo(hx + Math.cos(b) * R * 0.35, hy + Math.sin(b) * R * 0.35); c.lineTo(hx + Math.cos(b) * R, hy + Math.sin(b) * R); c.stroke(); c.lineWidth = 3 + d; } }
        else { c.beginPath(); c.moveTo(x, y0 + 200); c.lineTo(x, y0 - h * 0.45); c.lineTo(x + w * 1.1, y0 - h * 0.45 - w); c.lineTo(x + w * 2.2, y0 - h * 0.45); c.lineTo(x + w * 2.2, y0 + 200); c.fill(); }
      }
      cloudBank(W, H, y0 + [60, 80][d], cam.x * f, d + 5, mix(['#f3e3bd', '#dfe0c8'][d], ['#6b7078', '#535a68'][d], p), 0.9);
    }
  }
  function cloudBank(W, H, y, off, seed, col, al) {
    c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(-60, H + 20); const sp = 74, s0 = Math.floor(off / sp) - 1; let x = s0 * sp - off; c.lineTo(x, y);
    for (let n = s0; x < W + 90; n++) { const nx = (n + 1) * sp - off, b = 26 + rnd(n * 5 + seed) * 34 + Math.sin(T * 0.5 + n + seed) * 3; c.bezierCurveTo(x + 4, y - b, nx - 4, y - b, nx, y + Math.sin(n * 2.1 + seed) * 8); x = nx; }
    c.lineTo(W + 60, H + 20); c.fill(); c.globalAlpha = 1;
  }

  // ---------- town ----------
  const WALL = ['#e8d5ae', '#b9614c', '#7f9a78', '#d59a48', '#6f90a3'], WOOD = '#5a3d35', SLATE = ['#4c5f74', '#3f6a68', '#5f4d63', '#445a6b', '#6a4a44'];
  function house(h, i, lit) {
    const { x, y, w } = h, n = i * 17; c.save(); c.translate(x, y);
    // stilts, body
    const body = 330; for (let s = 26; s < w - 10; s += Math.max(90, (w - 52) / Math.round((w - 52) / 120))) { line(16, INK, s, body - 10, s, 3000); line(11, WOOD, s, body - 10, s, 3000); line(3, 'rgba(255,220,170,.18)', s - 3, body, s - 3, 3000); }
    for (let b = body + 60; b < 1500; b += 170) line(8, '#4a322d', 20, b, w - 20, b + 60);
    rr(10, 30, w - 20, body, 4, WALL[h.c], INK, 3); const gr = c.createLinearGradient(0, 30, 0, body); gr.addColorStop(0, 'rgba(40,25,45,.38)'); gr.addColorStop(0.24, 'rgba(40,25,45,0)'); gr.addColorStop(1, 'rgba(40,25,45,.3)'); c.fillStyle = gr; c.fillRect(12, 32, w - 24, body - 4);
    // timber frame
    const bays = Math.max(2, Math.round((w - 20) / 96)), bw = (w - 20) / bays; for (let f = 0; f < 2; f++) {
      const fy = 62 + f * 150; line(9, WOOD, 12, fy + 128, w - 12, fy + 128); for (let b = 0; b <= bays; b++) line(8, WOOD, clamp(10 + b * bw, 15, w - 15), 34, clamp(10 + b * bw, 15, w - 15), body + 28);
      for (let b = 0; b < bays; b++) { const cx = 10 + (b + 0.5) * bw, q = rnd(n + b * 7 + f * 31); if (q < 0.17) { line(6, WOOD, cx - bw / 2 + 6, fy + 124, cx + bw / 2 - 6, fy - 4); continue; } win(cx, fy + 24, q, lit, n + b + f * 9, bw); }
    }
    // slate skirt under the roof walk
    const sl = SLATE[h.c]; c.fillStyle = sl; c.beginPath(); c.moveTo(-14, 34); c.lineTo(2, 8); c.lineTo(w - 2, 8); c.lineTo(w + 14, 34); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.save(); c.clip(); c.lineWidth = 2; c.strokeStyle = 'rgba(20,16,32,.38)'; for (let r = 0; r < 2; r++) for (let s = -10 + r * 9; s < w + 10; s += 18) { c.beginPath(); c.arc(s + 9, 15 + r * 10, 9, 0.15, Math.PI - 0.15); c.stroke(); } c.restore();
    // boards you walk on
    rr(-6, -2, w + 12, 13, 3, '#8d6248', INK, 3); c.fillStyle = 'rgba(255,226,170,.55)'; c.fillRect(-3, -0.5, w + 6, 3); c.fillStyle = 'rgba(30,18,30,.45)'; for (let s = 24; s < w; s += 40 + rnd(s + n) * 22) c.fillRect(s, 0, 2, 10);
    c.restore();
  }
  function win(x, y, q, lit, s, bw) {
    const w = Math.min(38, bw * 0.42), h = 58; c.save(); c.translate(x, y); rr(-w / 2 - 4, -4, w + 8, h + 8, [w / 2, w / 2, 3, 3], WOOD); rr(-w / 2, 0, w, h, [w / 2, w / 2, 1, 1], lit ? '#ffd27a' : '#35445a');
    if (!lit) { c.fillStyle = 'rgba(190,225,225,.25)'; c.beginPath(); c.moveTo(-w / 2 + 4, h - 8); c.lineTo(w / 2 - 8, 12); c.lineTo(w / 2 - 2, 20); c.lineTo(-w / 2 + 12, h - 8); c.fill(); }
    line(3, WOOD, 0, 0, 0, h); line(3, WOOD, -w / 2, h * 0.5, w / 2, h * 0.5);
    const sc = ['#3f7d78', '#a8453d', '#caa04a'][s % 3]; if (q > 0.45 && bw > 80) for (const d of [-1, 1]) { rr(d * (w / 2 + 11) - 6, 2, 12, h - 2, 2, sc, INK, 1.5); for (let k = 10; k < h - 6; k += 8) line(1.2, 'rgba(0,0,0,.3)', d * (w / 2 + 11) - 4, k, d * (w / 2 + 11) + 4, k); }
    if (q > 0.62) { rr(-w / 2 - 6, h + 2, w + 12, 9, 2, '#7a4a38', INK, 1.5); for (let k = 0; k < 6; k++) disc(-w / 2 + k * w / 5, h - 1 - rnd(k + s) * 5, 4.4, ['#e8604c', '#f2b63d', '#5f8f55'][Math.floor(rnd(k * 3 + s) * 3)]); }
    c.restore();
  }
  function props(S, lit) {
    if (L.kind !== 'town') return;
    // washing lines
    for (const [a, b] of [[2075, 2290], [6560, 6780]]) { const y = a < 2500 ? 330 : -480; for (const q of [a, b]) { line(7, INK, q, y, q, y - 92); line(4, '#8d6248', q, y, q, y - 92); } c.strokeStyle = '#f3e6c8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a, y - 90); c.quadraticCurveTo((a + b) / 2, y - 66, b, y - 90); c.stroke(); for (let k = 1; k * 52 < b - a - 10; k++) { const u = k * 52 / (b - a), lx = a + k * 52, ly = y - 90 + 48 * u * (1 - u), sw = Math.sin(T * 3 + k) * (5 + 6 * S.windy); poly(['#f1ead6', '#c9574a', '#4f8a8b', '#e0a93f'][k % 4], INK, 1.5, lx - 14, ly, lx + 14, ly + 1, lx + 13 + sw, ly + 34, lx - 13 + sw, ly + 32); } }
    // chimneys behind the action
    for (const [x, y, h] of [[60, 560, 70], [930, 540, 54], [2300, 330, 60], [4340, 40, 66], [5815, 60, 70], [6790, -480, 84], [8300, -560, 0], [9640, -800, 80]]) if (h) { rr(x - 15, y - h, 30, h, 2, '#a4553f', INK, 3); for (let r = 0; r < h - 12; r += 12) line(1.4, 'rgba(40,20,30,.4)', x - 13, y - h + 12 + r, x + 13, y - h + 12 + r); rr(x - 19, y - h - 6, 38, 10, 2, '#6e3f36', INK, 2.5); for (let p = 0; p < 4; p++) { const a = (T * 0.4 + p / 4) % 1; c.globalAlpha = 0.28 * (1 - a); disc(x + a * a * (40 + 90 * S.windy), y - h - 12 - a * 70, 7 + a * 16, '#f4ead8'); c.globalAlpha = 1; } }
  }
  function sign(s, touch) {
    const TX = touch && s.tt || s.t;
    c.save(); c.translate(s.x, s.y); line(9, INK, 0, 0, 0, -50); line(5, '#8d6248', 0, 0, 0, -50); c.font = '700 14px "Alegreya Sans", "Trebuchet MS", sans-serif'; c.textAlign = 'center'; const w = Math.max(...TX.map(t => c.measureText(t).width)) + 24, h = TX.length * 17 + 14; c.rotate(-0.02); rr(-w / 2, -52 - h, w, h, 5, '#f0deb4', INK, 3); c.fillStyle = INK; TX.forEach((t, i) => c.fillText(t, 0, -52 - h + 20 + i * 17)); disc(-w / 2 + 6, -46 - h, 1.8, WOOD); disc(w / 2 - 6, -46 - h, 1.8, WOOD); c.restore();
  }
  function bell(b, i, rung, ringT) {
    const g = b.great ? 1.75 : 1; c.save(); c.translate(b.x, b.y); const H = 118 * g, hw = 40 * g;
    for (const s of [-1, 1]) { line(14, INK, s * hw, 0, s * hw * 0.8, -H); line(9, '#7a5140', s * hw, 0, s * hw * 0.8, -H); }
    line(16, INK, -hw - 6, -H, hw + 6, -H); line(10, '#8d6248', -hw - 6, -H, hw + 6, -H); poly(['#a8453d', '#3f7d78'][b.great ? 1 : 0], INK, 3, -hw - 18, -H - 4, 0, -H - 34 * g, hw + 18, -H - 4);
    const sw = ringT < 5 ? Math.sin(ringT * 7) * 0.5 * Math.exp(-ringT * 0.7) : Math.sin(T * 1.2 + i) * 0.03; c.translate(0, -H + 6); c.rotate(sw); c.scale(g, g);
    const met = rung ? ['#ffdf8c', '#d9952f'] : ['#cdb98a', '#8a6f4b']; const gr = c.createLinearGradient(-24, 0, 24, 0); gr.addColorStop(0, met[0]); gr.addColorStop(1, met[1]);
    disc(0, 50, 7, '#4b3a3a', INK); c.beginPath(); c.moveTo(-8, 2); c.bezierCurveTo(-22, 10, -15, 34, -27, 46); c.lineTo(27, 46); c.bezierCurveTo(15, 34, 22, 10, 8, 2); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); line(2.5, 'rgba(60,30,30,.5)', -20, 38, 20, 38); line(3, 'rgba(255,255,240,.6)', -11, 12, -13, 28);
    c.restore();
  }
  function millBack(m, S) {
    const { x, y, r } = m, a0 = S.t * m.s; if (L.kind !== 'town') { const wk = L.kind === 'works'; if (wk) { poly('#5b5674', INK, 3.5, x - 20, y, x + 20, y, x + 52, y + 1700, x - 52, y + 1700); for (let k = 0; k < 9; k++) line(5, 'rgba(24,20,40,.5)', x - 24 - k * 3, y + 60 + k * 90, x + 24 + k * 3, y + 120 + k * 90); } else line(26, '#3d2a31', x, y, x, y + 1700); TH.gear(x, y, r - 14, 18, a0, wk ? '#8f8aa6' : '#d3a04a', INK); TH.gear(x, y, r * 0.42, 12, -a0 * 2, wk ? '#c9573f' : '#96714a', INK); disc(x, y, 13, '#e0a93f', INK, 3); return; }
    c.save(); c.translate(x, y);
    // tower
    poly('#c9b48c', INK, 3.5, -46, 10, 46, 10, 78, 1900, -78, 1900); c.fillStyle = 'rgba(40,25,45,.22)'; c.beginPath(); c.moveTo(12, 10); c.lineTo(46, 10); c.lineTo(78, 1900); c.lineTo(20, 1900); c.fill();
    for (let k = 0; k < 12; k++) line(3, 'rgba(70,45,45,.4)', -47 - k * 1.4, 70 + k * 80, 47 + k * 1.4, 70 + k * 80); for (let k = 0; k < 3; k++) win(0, 90 + k * 170, 0.5, S.bellsRung > (x > 7000 ? 3 : 0), k, 60);
    poly('#4c5f74', INK, 3.5, -62, 14, -34, -44, 0, -62, 34, -44, 62, 14);
    // sails
    for (let i = 0; i < m.n; i++) { c.save(); c.rotate(a0 + i * TAU / m.n); line(13, INK, 0, 0, r, 0); line(8, '#8d6248', 0, 0, r, 0); poly('#f3e7c9', INK, 2.5, 42, 5, r - 16, 5, r - 16, 44, 42, 36); poly('#c9574a', null, 0, r - 46, 6.5, r - 17, 6.5, r - 17, 42.5, r - 46, 40.5); for (let k = 62; k < r - 20; k += 24) line(1.6, 'rgba(70,45,45,.5)', k, 5, k, 40); line(1.6, 'rgba(70,45,45,.5)', 42, 21, r - 16, 24); c.restore(); }
    disc(0, 0, 15, '#7a5140', INK, 3); disc(0, 0, 5, '#e0a93f'); c.restore();
  }
  function baskets(m, S) { for (let i = 0; i < m.n; i++) { const b = SB.basket(m, i, S.t); c.save(); c.translate(b.x, b.y); if (L.kind !== 'town') { line(5, INK, b.w / 2, 0, b.w / 2, 20); rr(0, 0, b.w, 15, 4, L.kind === 'works' ? '#a9a4c0' : '#e0a93f', INK, 3); for (const q of [12, b.w - 12]) disc(q, 8, 2.4, '#5b3d38'); c.restore(); continue; } line(3, INK, b.w / 2, 0, b.w / 2, 12); poly('#a87a4c', INK, 3, 0, 0, b.w, 0, b.w - 12, 25, 12, 25); for (let k = 14; k < b.w - 8; k += 13) line(1.6, 'rgba(50,28,30,.45)', k, 3, k + 3, 23); rr(-5, -3, b.w + 10, 9, 4, '#d3a566', INK, 2.5); c.restore(); } }
  function draft(d, S, p) {
    const g = c.createLinearGradient(d.x, 0, d.x + d.w, 0); g.addColorStop(0, 'rgba(255,255,240,0)'); g.addColorStop(0.5, 'rgba(255,255,240,.13)'); g.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = g; c.fillRect(d.x, d.y, d.w, d.h);
    c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const k = (T * (0.32 + rnd(i) * 0.2) + rnd(i * 3)) % 1, y = d.y + d.h * (1 - k), x = d.x + 14 + rnd(i * 7) * (d.w - 28); c.globalAlpha = Math.sin(k * Math.PI) * 0.7; c.strokeStyle = '#fff8e2'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 9, y - 22, x - 9, y - 44, x + 3, y - 66); if (i % 3 === 0) c.bezierCurveTo(x + 8, y - 82, x + 22, y - 74, x + 12, y - 64); c.stroke(); if (i % 2) { c.fillStyle = ['#c9574a', '#e0a93f', '#6d8f56'][i % 3]; c.beginPath(); c.ellipse(x + Math.sin(T * 3 + i) * 16, y - 30, 6, 3, T * 2 + i, 0, TAU); c.fill(); } } c.globalAlpha = 1;
  }
  function steam(s, S) {
    const on = SB.steamOn(s, S.t), cyc = (S.t + s.o) % (s.on + s.off), warn = !on && cyc > s.on + s.off - 0.55; const wet = L.kind === 'harbor'; if (!wet) { rr(s.x - 5, s.y - 13, s.w + 10, 14, 3, '#7d8488', INK, 3); for (let k = 0; k < 3; k++) line(2.5, INK, s.x + 5 + k * 11, s.y - 10, s.x + 5 + k * 11, s.y - 3); }
    const amt = on ? Math.min(1, cyc * 6) : warn ? 0.16 : 0; if (amt) for (let i = 0; i < 16; i++) { const k = (T * 1.9 + i / 16) % 1; c.globalAlpha = (1 - k) * (on ? 0.62 : 0.5); disc(s.x + s.w / 2 + Math.sin(i * 9 + T * 5) * 10 * k, s.y - 12 - k * s.h * amt, 8 + k * 13, wet ? (i % 2 ? '#bfe6e6' : '#f4fffb') : '#fdf3e6'); } c.globalAlpha = 1;
  }
  function crumble(k, st) { const leaf = L.kind === 'wood', iron = L.kind === 'works' || L.kind === 'clock', PC = leaf ? '#6fae62' : iron ? '#c08a4a' : L.kind === 'peaks' ? '#a9dcea' : '#b98a58'; if (st.s === 2) { if (st.t < 0.7) { c.save(); c.globalAlpha = 1 - st.t / 0.7; for (let i = 0; i < 4; i++) { c.save(); c.translate(k.x + 12 + i * k.w / 4, k.y + 8 + st.t * st.t * 600 + i * 4); c.rotate(st.t * (i - 1.5) * 3); rr(-11, -6, 24, 12, 2, PC, INK, 2); c.restore(); } c.restore(); } else if (st.t > 2.1) { c.globalAlpha = (st.t - 2.1) * 1.4; rr(k.x, k.y, k.w, 13, 3, null, '#f3e6c8', 2); c.globalAlpha = 1; } return; }
    const j = st.s === 1 ? Math.sin(T * 60) * 2 : 0; c.save(); c.translate(k.x + j, k.y); for (const s of [10, k.w - 10]) line(2, '#efe0bd', s, 4, s + (s < 30 ? 0 : 0), -0); if (leaf) { c.beginPath(); c.moveTo(-8, 6); c.quadraticCurveTo(k.w * 0.4, -10, k.w + 10, 3); c.quadraticCurveTo(k.w * 0.5, 34, -8, 6); c.closePath(); c.fillStyle = PC; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); line(2.4, 'rgba(30,60,40,.6)', -4, 7, k.w, 5); for (let i = 1; i < 5; i++) line(2, 'rgba(30,60,40,.5)', i * k.w / 5, 6, i * k.w / 5 + 10, 1); c.restore(); return; } rr(0, 0, k.w, 13, 3, PC, INK, 3); for (let i = 1; i < 4; i++) line(2.4, 'rgba(50,28,30,.6)', i * k.w / 4, 1, i * k.w / 4 + (i % 2 ? 3 : -3), 12); disc(8, 6, 2, INK); disc(k.w - 8, 6, 2, INK); disc(k.w / 2, 20, 9, '#cfd8d3', INK, 2); disc(k.w / 2 - 16, 21, 7, '#cfd8d3', INK, 2); disc(k.w / 2 + 16, 21, 7, '#cfd8d3', INK, 2); c.restore(); }
  function brush(b, d) {
    if (TH.foe(b, d)) return;
    c.save(); c.translate(b.x, d.y); const up = b.tip > 0; if (up) { c.translate(0, -44); c.rotate(Math.PI); if (b.tip < 1.2) c.translate(Math.sin(T * 40) * 2, 0); } else c.scale(b.d, 1);
    // spinning broom skirt
    for (let i = 0; i < 9; i++) { const a = i / 8 - 0.5, w = Math.sin(T * 14 + i * 2) * 3; line(4, i % 2 ? '#c89b4a' : '#a87a35', a * 26, -15, a * 44 + (up ? w : w), 0); } c.lineCap = 'butt'; rr(-18, -21, 36, 9, 3, '#7a5140', INK, 2.5); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-17, -20); c.lineTo(-13, -46); c.quadraticCurveTo(0, -56, 13, -46); c.lineTo(17, -20); c.closePath(); const g = c.createLinearGradient(-17, 0, 17, 0); g.addColorStop(0, '#5f8f91'); g.addColorStop(0.35, '#a9cfca'); g.addColorStop(1, '#3f686e'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); line(2, 'rgba(20,30,40,.5)', -15, -30, 15, -30);
    disc(6, -39, 5.5, up ? '#5b5560' : '#ffd36b', INK, 2); disc(7.4, -39, 2, INK); if (!up) line(2.5, INK, 0, -47, 12, -44); c.save(); c.translate(-17, -30); c.rotate(up ? T * 3 : T * 5); line(3.5, INK, 0, -7, 0, 7); disc(0, -7, 3.5, '#e0a93f', INK, 1.5); disc(0, 7, 3.5, '#e0a93f', INK, 1.5); c.restore();
    line(2.5, INK, 0, -52, 0, -60); disc(0, -61, 3, '#c9574a', INK, 1.5); c.restore();
  }
  function daw(d) {
    const Q = TH.bird() || ['#2a2c45', '#343757', '#6c7391', '#4b5078'];
    const fly = d.s !== 'perch' && d.s !== 'warn'; const f = (d.s === 'perch' || d.s === 'warn') ? -1 : Math.sign((d.tx || d.x) - d.x) || 1; c.save(); c.translate(d.x, d.y); c.scale(d.s === 'back' ? 1 : f, 1); const al = d.s === 'gone' ? clamp(1.2 - d.t) : 1; c.globalAlpha = al;
    if (d.s === 'warn') c.translate(0, -Math.abs(Math.sin(d.t * 14)) * 5); const w = fly ? Math.sin(T * (d.s === 'swoop' ? 9 : 16)) : d.s === 'warn' ? Math.sin(T * 24) * 0.7 + 0.3 : 0;
    poly(Q[0], INK, 2, -10, 0, -30, 5, -28, 11, -8, 8); c.beginPath(); c.ellipse(0, 3, 15, 10, -0.15, 0, TAU); c.fillStyle = Q[1]; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); disc(13, -6, 8.5, Q[2], INK, 2.5); poly('#e0a93f', INK, 2, 20, -8, 31, -4, 20, -1); disc(15.5, -8, 3, '#fff'); disc(16.3, -8, 1.6, INK);
    if (w || fly) { c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-10, -26 * w - 6, -26, -32 * w); c.quadraticCurveTo(-8, -8 * w + 4, 8, 1); c.closePath(); c.fillStyle = Q[3]; c.fill(); c.stroke(); } else { c.beginPath(); c.ellipse(-4, 3, 12, 6, 0.2, 0, TAU); c.fillStyle = Q[3]; c.fill(); c.stroke(); line(2, '#e0a93f', -2, 12, -2, 20); line(2, '#e0a93f', 4, 12, 4, 20); }
    c.restore(); if (d.s === 'warn') { c.font = '800 22px "Berkshire Swash", Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = INK; c.strokeText('!', d.x, d.y - 28); c.fillStyle = '#ffd36b'; c.fillText('!', d.x, d.y - 28); }
  }
  function perch(d) { if (d.n) return; const h = !d.b && L.houses.find(h => d.x > h.x && d.x < h.x + h.w); if (d.b && (L.kind === 'wood' || L.kind === 'clock')) { line(6, INK, d.x, d.y + 20, d.x, d.y - 900); line(3, L.kind === 'wood' ? '#6fae62' : '#c9cdd2', d.x, d.y + 20, d.x, d.y - 900); line(8, INK, d.x - 16, d.y + 20, d.x + 16, d.y + 20); line(4, '#8d6248', d.x - 16, d.y + 20, d.x + 16, d.y + 20); return; } if (h) { line(8, INK, d.x, h.y, d.x, d.y + 20); line(4, '#8d6248', d.x, h.y, d.x, d.y + 20); line(8, INK, d.x - 16, d.y + 20, d.x + 16, d.y + 20); line(4, '#8d6248', d.x - 16, d.y + 20, d.x + 16, d.y + 20); } else if (!h) { disc(d.x, d.y + 42, 24, '#c9574a', INK, 3); poly('#f1ead6', null, 0, d.x - 8, d.y + 19, d.x + 8, d.y + 19, d.x + 6, d.y + 65, d.x - 6, d.y + 65); rr(d.x - 8, d.y + 70, 16, 11, 2, '#8d6248', INK, 2); line(1.5, INK, d.x - 7, d.y + 63, d.x - 6, d.y + 71); line(1.5, INK, d.x + 7, d.y + 63, d.x + 6, d.y + 71); } }
  function ribbon(r, i, gold) { const b = Math.sin(T * 3 + i * 0.7) * 3, col = gold ? '#ffd36b' : ['#e8604c', '#f3e7c9', '#3f9a94'][i % 3]; c.save(); c.translate(r.x, r.y + b); const s = gold ? 1.7 : 1; c.scale(s, s); if (gold) { c.globalAlpha = 0.35 + 0.15 * Math.sin(T * 4); disc(0, 0, 19, '#fff0b8'); c.globalAlpha = 1; } const w = Math.sin(T * 4 + i) * 2; for (const st of [[7, INK], [3.6, col]]) { c.lineWidth = st[0]; c.strokeStyle = st[1]; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-3, 11 + w * 0.4); c.quadraticCurveTo(-6, 4, 0, 0); c.bezierCurveTo(-15, -11, -14, 7, 0, 0); c.bezierCurveTo(15, -11, 14, 7, 0, 0); c.quadraticCurveTo(7, 4, 5, 12 - w * 0.4); c.stroke(); } c.restore(); }
  function bun(r) { c.save(); c.translate(r.x, r.y + 14 + Math.sin(T * 2.4) * 2); c.beginPath(); c.arc(0, 0, 14, Math.PI, 0); c.quadraticCurveTo(16, 9, 9, 9); c.lineTo(-9, 9); c.quadraticCurveTo(-16, 9, -14, 0); c.fillStyle = '#d9943f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); line(3, '#fbe6b4', -6, -7, 0, -2); line(3, '#fbe6b4', 1, -9, 7, -4); c.globalAlpha = 0.6; for (const s of [-5, 5]) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(s, -18); c.quadraticCurveTo(s + 4 * Math.sin(T * 3), -24, s, -30); c.stroke(); } c.restore(); }
  function rod(r, S) {
    line(9, INK, r.x, r.y, r.x, r.y - 128); line(4.5, '#9aa3a8', r.x, r.y, r.x, r.y - 128); disc(r.x, r.y - 134, 8, '#d9952f', INK, 3); line(3, INK, r.x, r.y - 140, r.x, r.y - 158); for (const q of [-1, 1]) line(4, INK, r.x, r.y - 26, r.x + q * 20, r.y);
  }
  function rodFx(r, S) {
    const p = SB.rodPhase(r, S.t); if (p === 1) { const k = 1 - (r.per - (S.t + r.o) % r.per) / 1.15; c.globalAlpha = 0.25 + 0.5 * k; const g = c.createRadialGradient(r.x, r.y - 134, 2, r.x, r.y - 134, 30 + 34 * k); g.addColorStop(0, '#fffbe0'); g.addColorStop(1, 'rgba(180,215,255,0)'); c.fillStyle = g; c.fillRect(r.x - 70, r.y - 205, 140, 140); c.globalAlpha = 0.18 + 0.3 * k; c.fillStyle = '#cfe4ff'; c.fillRect(r.x - 44, r.y - 4, 88, 6); for (let i = 0; i < 3; i++) { const a = rnd(Math.floor(T * 20) + i * 9) * TAU; line(2, '#eef6ff', r.x + Math.cos(a) * 12, r.y - 134 + Math.sin(a) * 12, r.x + Math.cos(a + 0.4) * 24, r.y - 134 + Math.sin(a + 0.4) * 24); } c.globalAlpha = 1; }
    if (p === 2) { const q = Math.floor(T * 30); for (const st of [[16, 'rgba(170,205,255,.45)'], [5, '#fffdf0']]) { c.strokeStyle = st[1]; c.lineWidth = st[0]; c.lineJoin = 'round'; c.beginPath(); c.moveTo(r.x + 60 * (rnd(q) - 0.5), r.y - 900); for (let i = 1; i < 9; i++) c.lineTo(r.x + (rnd(q * 3 + i) - 0.5) * 90 * (1 - i / 9), r.y - 900 + i * 85); c.lineTo(r.x, r.y - 134); c.stroke(); } c.globalAlpha = 0.4; c.fillStyle = '#e4efff'; c.fillRect(r.x - 44, r.y - 130, 88, 130); c.globalAlpha = 1; }
  }
  function gateVane(S) { L.vanes.forEach((v, i) => vane(v, S.gate[i], S.vane[i])); }
  function vane(v, open, spun) {
    const g = v.gate, h = g.h * (1 - open); if (h > 1) { c.save(); c.beginPath(); c.rect(g.x - 20, g.y - g.h - 40, g.w + 40, g.h + 38); c.clip(); c.translate(0, g.h * open); rr(g.x, g.y - g.h, g.w, g.h, 3, '#8d6248', INK, 3.5); for (let k = 20; k < g.h; k += 44) { rr(g.x - 4, g.y - g.h + k, g.w + 8, 11, 2, '#6c7684', INK, 2.5); disc(g.x + 6, g.y - g.h + k + 5, 2, INK); disc(g.x + g.w - 6, g.y - g.h + k + 5, 2, INK); } c.restore(); }
    c.save(); c.translate(v.x, v.y); line(8, INK, 0, 0, 0, -62); line(4, '#9aa3a8', 0, 0, 0, -62); c.translate(0, -66); const sp = spun && open < 1 ? Math.cos(T * 16) : spun ? 1 : Math.cos(Math.sin(T * 1.3) * 0.5); c.scale(sp || 0.05, 1); line(6, INK, -30, 0, 32, 0); line(3, '#e0a93f', -30, 0, 32, 0); poly('#e0a93f', INK, 2.5, 30, -8, 46, 0, 30, 8); poly('#c9574a', INK, 2.5, -30, 0, -46, -14, -46, 14); c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(-16, -22, 0, -20); c.quadraticCurveTo(6, -32, 14, -26); c.lineTo(21, -21); c.lineTo(13, -18); c.quadraticCurveTo(12, -4, -2, -4); c.closePath(); c.fillStyle = '#e0a93f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.restore();
  }
  const beam = b => { for (const s of [16, b.w - 16]) line(6, '#4a322d', b.x + s, b.y + 20, b.x + b.w + (b.x < 6200 ? 60 : -4), b.y + 74); rr(b.x, b.y, b.w, b.h, 3, '#8d6248', INK, 3); c.fillStyle = 'rgba(255,226,170,.5)'; c.fillRect(b.x + 3, b.y + 2, b.w - 6, 3); for (let k = 26; k < b.w; k += 34) line(2, 'rgba(50,28,30,.5)', b.x + k, b.y + 3, b.x + k, b.y + b.h - 2); };

  const TH = THEMES({ line, poly, disc, rr, lerp, clamp, mix, rnd, win, house, cloudBank, TAU, INK, WOOD, c: () => c, T: () => T });

  // ---------- the hero: jointed limbs posed from movement, no drawn frames ----------
  const ik = (ax, ay, bx, by, l1, l2, bend) => { let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 0.01; const m = l1 + l2 - 0.2; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; } const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), t = Math.atan2(dy, dx) + a * bend; return [ax + Math.cos(t) * l1, ay + Math.sin(t) * l1, bx, by]; };
  const footPath = p => { p = ((p % 1) + 1) % 1; if (p < 0.34) { const k = p / 0.34; return [lerp(19, -21, k), 0]; } const k = (p - 0.34) / 0.66, e = k * k * (3 - 2 * k); return [lerp(-21, 19, e), -Math.sin(k * Math.PI) * (17 - 5 * k) - (k < 0.4 ? 5 * Math.sin(k / 0.4 * Math.PI) : 0)]; };
  let P = null; // smoothed pose
  function pose(S) {
    const h = S.h, sp = Math.abs(h.vx) / C.RUN; let o; const br = Math.sin(T * 2.4);
    if (h.cl) { const k = clamp(h.cl.t / 0.36); o = { hip: -27 + 6 * k, lean: 0.35, fa: [6 - 10 * k, -8 + 8 * k], fb: [-8, -2], ha: [lerp(12, 4, k), lerp(-62, -22, k)], hb: [lerp(14, 14, k), lerp(-60, -18, k)], head: 0.1 }; }
    else if (h.zip) { const q = Math.sin(T * 9) * 2; o = { hip: -27, lean: -0.25, fa: [17 + q, -9], fb: [9 - q, -4], ha: [3, -72], hb: [-3, -72], head: 0.2 }; }
    else if (h.vine) { const a = SB.swing(L.vines[h.vine.i], S.t), q = clamp(a.w * h.f * 9, -16, 16); o = { hip: -26, lean: clamp(a.w * h.f * 0.22, -0.4, 0.4), fa: [q + 4, -4 - Math.abs(q) * 0.4], fb: [q - 5, -1 - Math.abs(q) * 0.3], ha: [3, -64], hb: [1, -53], head: -0.05 }; }
    else if (h.hang) { const s = Math.sin(T * 3) * 2; o = { hip: -26, lean: -0.05, fa: [6 + s, 1], fb: [-3 + s * 1.5, -3], ha: [12, -61], hb: [8, -61], head: -0.35 }; }
    else if (S.won > 0.05 && h.g) { const b = Math.abs(Math.sin(T * 5)); o = { hip: -29 - b * 3, lean: -0.05, fa: [8, 0], fb: [-8, 0], ha: [15, -66 - b * 6], hb: [-15, -66 - b * 5], head: -0.25 }; }
    else if (h.gl) { const s = clamp(h.vx / 338 * h.f, -1, 1), w = Math.sin(T * 7) * 1.6; o = { hip: -27, lean: 0.12 + s * 0.3, fa: [-10 - s * 10 + w, -3 - s * 4], fb: [-16 - s * 10 - w, -8 - s * 5], ha: [12, -72], hb: [3, -73], head: 0.05 }; }
    else if (h.inv > 1.2 && !h.g) o = { hip: -26, lean: -0.5, fa: [16, -8], fb: [8, -2], ha: [18, -44], hb: [-6, -50], head: -0.5 };
    else if (h.gu > 0) { const k = 1 - h.gu / 0.3, a = lerp(-2.3, 0.7, Math.min(1, k * 1.7)); o = { hip: -24, lean: 0.25, fa: [16, h.g ? 0 : -5], fb: [-16, h.g ? 0 : -3], ha: [Math.cos(a) * 21 + 3, -38 + Math.sin(a) * 21], hb: [-12, -26], head: 0.1 }; }
    else if (!h.g) { const k = clamp((h.vy + 500) / 1100); o = { hip: -27, lean: lerp(0.2, 0.02, k), fa: [lerp(13, 9, k), lerp(-15, -1, k)], fb: [lerp(-15, -7, k), lerp(-1, -9, k)], ha: [lerp(19, 21, k), lerp(-33, -41, k)], hb: [lerp(-14, -17, k), lerp(-30, -53, k)], head: lerp(-0.15, 0.2, k) }; }
    else if (sp > 0.08) {
      const skid = h.vx * h.f < 0; if (skid) o = { hip: -23, lean: -0.38, fa: [19, 0], fb: [5, 0], ha: [15, -36], hb: [-14, -42], head: 0.12 };
      else { const a = footPath(h.ph), b = footPath(h.ph + 0.5), q = Math.min(1, sp * 1.2), s = Math.sin(h.ph * TAU), bob = Math.abs(Math.cos(h.ph * TAU)) * 3; o = { hip: -28 + bob, lean: 0.07 + 0.23 * q, fa: [a[0] * q, a[1] * q], fb: [b[0] * q, b[1] * q], ha: [-15 * s * q + 5, -29 - Math.abs(s) * 5 * q - (s < 0 ? 5 * q : 0)], hb: [15 * s * q + 1, -29 - Math.abs(s) * 5 * q - (s > 0 ? 5 * q : 0)], head: -0.02 }; }
    } else { const lk = Math.sin(T * 0.5) > 0.8 ? -0.2 : 0; o = { hip: -29 + br * 0.5, lean: 0.03, fa: [6, 0], fb: [-7, 0], ha: [8, -23 + br * 0.5], hb: [-10, -22 + br * 0.5], head: lk }; }
    if (h.land > 0 && h.g) { const k = h.land / 0.16; o.hip += 9 * k; o.lean += 0.18 * k; o.ha[1] += 5 * k; }
    return o;
  }
  function blend(o, dt, run) { if (!P) { P = o; return; } const k = 1 - Math.exp(-dt * 26), kf = run ? 1 - Math.exp(-dt * 60) : k; for (const n of ['hip', 'lean', 'head']) P[n] = lerp(P[n], o[n], k); for (const n of ['fa', 'fb', 'ha', 'hb']) for (const i of [0, 1]) P[n][i] = lerp(P[n][i], o[n][i], n[0] === 'f' ? kf : k); }
  // scarf and kite tail: little chains of points that trail behind
  const chain = n => Array.from({ length: n }, () => ({ x: 0, y: 0, px: 0, py: 0 })), scarf = chain(7), tail = chain(26); let warm = false;
  function trail(ch, n, x, y, len, wind, dt, flut) { if (!warm) ch.forEach(q => { q.x = q.px = x; q.y = q.py = y; }); ch[0].x = x; ch[0].y = y; for (let i = 1; i < n; i++) { const q = ch[i], vx = (q.x - q.px) * 0.9, vy = (q.y - q.py) * 0.9; q.px = q.x; q.py = q.y; q.x += clamp(vx, -14, 14) + (wind + Math.sin(T * 9 + i * 0.9) * flut * 0.4) * dt; q.y += clamp(vy, -14, 14) + (150 + Math.cos(T * 8 + i * 0.8) * flut) * dt; } for (let r = 0; r < 4; r++) for (let i = 1; i < n; i++) { const a = ch[i - 1], b = ch[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - len) / d; if (i === 1) { b.x -= dx * k; b.y -= dy * k; } else { a.x += dx * k * 0.35; a.y += dy * k * 0.35; b.x -= dx * k * 0.65; b.y -= dy * k * 0.65; } if (i > 1) { } } ch[0].x = x; ch[0].y = y; }
  let kiteK = 0;
  function kite(sc, col) { // cream and teal patchwork with a red spar
    c.save(); c.scale(sc, sc); poly('#f3e7c9', INK, 3 / sc, 0, -30, 46, 0, 0, 20, -46, 0); poly('#3f9a94', null, 0, 0, -28, 0, 0, -43, 0); poly('#e8604c', null, 0, 0, 0, 43, 0, 0, 18); poly('#e0a93f', null, 0, 0, -28, 0, 0, 20, -14.5); poly(null, INK, 3 / sc, 0, -30, 46, 0, 0, 20, -46, 0); line(3, WOOD, -46, 0, 46, 0); line(3, WOOD, 0, -30, 0, 20); c.restore();
  }
  function heroDraw(S, dt, calm) {
    const h = S.h; blend(pose(S), dt, h.g && Math.abs(h.vx) > 24); const p = P, f = h.f; kiteK = lerp(kiteK, h.gl ? 1 : 0, 1 - Math.exp(-dt * 16));
    if (h.inv > 0 && !S.freeze && !S.won && Math.floor(h.inv * 14) % 2) c.globalAlpha = 0.45;
    const hx = 0, hy = p.hip, sx = hx + Math.sin(p.lean) * 21, sy = hy - Math.cos(p.lean) * 21, wx = h.x, wy = h.y; const ht = [sx + Math.sin(p.lean + p.head) * 13 + 1, sy - Math.cos(p.lean + p.head * 0.6) * 13];
    const nRib = S.ribbons.reduce((a, b) => a + b, 0), wind = -h.vx * 0.5 - 40 - 150 * S.windy;
    // scarf (behind)
    trail(scarf, 7, wx + f * (sx - 1), wy + sy + 1, 7, wind * 2.6, dt, 620); for (const st of [[10, INK], [6, '#f2b63d']]) { c.lineWidth = st[0]; c.strokeStyle = st[1]; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(scarf[0].x, scarf[0].y); for (let i = 1; i < 6; i++) c.quadraticCurveTo(scarf[i].x, scarf[i].y, (scarf[i].x + scarf[i + 1].x) / 2, (scarf[i].y + scarf[i + 1].y) / 2); c.stroke(); }
    // kite tail grows with every ribbon
    const open = kiteK >= 0.4, kx = open ? wx + f * (4 - 8 * kiteK) : wx - f * 13, ky = open ? wy - 78 - 22 * kiteK : wy + hy - 8, n = Math.min(26, 5 + Math.round(nRib * 0.44)); const bx = open ? kx - f * 6 : wx + f * (hx - 11), by = open ? ky + 18 : wy + hy + 4;
    trail(tail, n, bx, by, open ? 8.5 : 5, wind * (open ? 3 : 2.4), dt, 560); warm = true;
    c.lineCap = 'round'; for (const st of [[4.5, INK], [1.8, '#f3e7c9']]) { c.lineWidth = st[0]; c.strokeStyle = st[1]; c.beginPath(); c.moveTo(tail[0].x, tail[0].y); for (let i = 1; i < n; i++) c.lineTo(tail[i].x, tail[i].y); c.stroke(); } for (let i = 2; i < n; i += 2) { const a = tail[i], b = tail[i - 1], an = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; c.save(); c.translate(a.x, a.y); c.rotate(an); poly(['#e8604c', '#3f9a94', '#f2b63d'][i / 2 % 3], INK, 1.5, 0, 0, -8, -4.5, -8, 4.5); poly(['#e8604c', '#3f9a94', '#f2b63d'][i / 2 % 3], INK, 1.5, 0, 0, 8, -4.5, 8, 4.5); c.restore(); }
    c.save(); c.translate(wx, wy); c.scale(f, 1); c.lineCap = c.lineJoin = 'round';
    const SKIN = '#b9764f', SK2 = '#a0623f', COAT = '#d9503f', CO2 = '#ae3a35', TRO = '#33415f', TR2 = '#28334d', BOOT = '#f0dfbb', BO2 = '#cdb98f';
    if (S.freeze && S.freeze.k === 'faint') { c.rotate(-Math.min(1.4, (1.1 - S.freeze.t) * 4)); }
    // folded kite on the back
    if (kiteK < 0.4) { c.save(); c.translate(sx - 11, (sy + hy) / 2 - 3); c.rotate(p.lean - 0.25); rr(-5.5, -25, 11, 44, 5, '#3f9a94', INK, 2.8); c.fillStyle = '#f3e7c9'; c.fillRect(-4, -12, 8, 6); c.fillStyle = '#e8604c'; c.fillRect(-4, 3, 8, 6); c.restore(); }
    const leg = (F, o, col, bc) => { const k = ik(hx + o, hy, F[0], F[1] - 5, 13.5, 14, -1); return () => { for (const st of [[13, INK], [8.4, col]]) line(st[0], st[1], hx + o, hy, k[0], k[1], k[2], k[3]); const up = F[1] < -4 ? 0.5 : 0; c.save(); c.translate(k[2], k[3]); c.rotate(up * (F[0] < 0 ? 1 : -0.2)); c.beginPath(); c.moveTo(-5.5, -6); c.lineTo(4.5, -6); c.quadraticCurveTo(6, -1, 11, 0); c.quadraticCurveTo(13, 5, 9, 5.4); c.lineTo(-6, 5.4); c.closePath(); c.fillStyle = bc; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.restore(); }; };
    const arm = (H, ox, col, sk, bend) => { const ax = sx + ox, ay = sy + 4, k = ik(ax, ay, H[0], H[1], 11.5, 11.5, bend); line(11.5, INK, ax, ay, k[0], k[1], k[2], k[3]); line(7, col, ax, ay, k[0], k[1], lerp(k[0], k[2], 0.7), lerp(k[1], k[3], 0.7)); disc(k[2], k[3], 4.4, sk, INK, 2.2); };
    arm(p.hb, -1, CO2, SK2, 1); leg(p.fb, -2, TR2, BO2)(); leg(p.fa, 2, TRO, BOOT)();
    // coat
    const cx = Math.cos(p.lean), sn = Math.sin(p.lean), pt = (u, v) => [hx + u * cx + v * sn, hy + u * sn - v * cx]; const flare = clamp(Math.abs(h.vx) / 300) * 4 + (h.g ? 0 : 3); c.beginPath(); let q = pt(-9.5 - flare, -6); c.moveTo(...q); c.quadraticCurveTo(...pt(-10, 8), ...pt(-8, 23)); c.quadraticCurveTo(...pt(0, 27), ...pt(8, 22)); c.quadraticCurveTo(...pt(11, 8), ...pt(9.5, -5)); c.quadraticCurveTo(...pt(0, -9), ...pt(-9.5 - flare, -6)); c.closePath(); c.fillStyle = COAT; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    line(3.4, '#5a3d35', ...pt(-9.5, 5), ...pt(9.5, 5)); disc(...pt(5, 5), 2.6, '#ffd36b'); for (const v of [11, 17]) disc(...pt(5.5, v), 1.5, '#ffd36b'); line(2, 'rgba(255,220,190,.5)', ...pt(7.4, 9), ...pt(6.6, 19));
    // head
    c.save(); c.translate(ht[0], ht[1]); c.rotate(p.lean * 0.5 + p.head); disc(-2.5, -1, 11.6, '#3a2430', INK, 2.8); c.beginPath(); c.ellipse(1.8, 0.8, 9.3, 9.8, 0, 0, TAU); c.fillStyle = SKIN; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.moveTo(-10, 5); c.quadraticCurveTo(-7, -2, -3, -4); c.lineTo(9, -6); c.lineTo(4, -12); c.lineTo(-9, -9); c.closePath(); c.fillStyle = '#3a2430'; c.fill(); disc(-3.4, 2.4, 2.4, SKIN, INK, 1.4); disc(10.6, 2.6, 2.2, SKIN); line(1.6, INK, 11.8, 0.6, 12.6, 3, 10.8, 4.4);
    const blink = Math.sin(T * 1.1) > 0.985 || (S.freeze && S.freeze.k === 'faint'); if (blink) line(1.8, INK, 4.5, 0.6, 8.2, 0.6); else { c.beginPath(); c.ellipse(6.6, 0.4, 1.8, 2.7, 0, 0, TAU); c.fillStyle = INK; c.fill(); disc(7.1, -0.6, 0.7, '#fff'); } line(1.8, '#3a2430', 4, -3.8, 8.6, -4.2); if (h.inv > 1.1) disc(7, 6, 2, '#5b2430'); else { c.beginPath(); c.strokeStyle = '#5b2430'; c.lineWidth = 1.6; c.arc(6, 4, 3, 0.4, 1.8); c.stroke(); }
    // knitted hat with a bobble
    c.beginPath(); c.moveTo(-12, -4.5); c.bezierCurveTo(-13, -17, 6, -20, 10.5, -6.5); c.closePath(); c.fillStyle = '#2f8a85'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.save(); c.rotate(-0.09); rr(-13.4, -8.8, 25, 6, 3, '#f3e7c9', INK, 2.2); c.restore(); disc(-5, -17.5, 4.6, '#f2b63d', INK, 2.2); c.restore();
    // scarf knot
    line(9.5, INK, sx - 5, sy + 1, sx + 5, sy + 0.6); line(5.6, '#f2b63d', sx - 5, sy + 1, sx + 5, sy + 0.6);
    // kite swing (gust)
    if (h.gu > 0) { const k = 1 - h.gu / 0.3; c.save(); c.translate(p.ha[0], p.ha[1]); c.rotate(lerp(-1.6, 1, Math.min(1, k * 1.6))); c.translate(22, 0); c.rotate(Math.PI / 2); kite(0.75); c.restore(); c.globalAlpha = 1 - k; for (let i = 0; i < 3; i++) { c.strokeStyle = '#fffbe8'; c.lineWidth = 6 - i * 1.6; c.beginPath(); c.arc(-4 + k * 46, -30, 34 + i * 15, -0.95 + i * 0.12, 0.85 - i * 0.1); c.stroke(); } c.globalAlpha = 1; }
    if (kiteK >= 0.4) { const s = 0.5 + 0.8 * kiteK; line(2.2, INK, -18 * kiteK, -78 - 24 * kiteK, 7, -72, 26 * kiteK, -80 - 20 * kiteK); c.save(); c.translate(4 - 8 * kiteK, -80 - 24 * kiteK); c.rotate(-0.1 + Math.sin(T * 6) * 0.03 - clamp(h.vy / 1500, -0.1, 0.1)); kite(s); c.restore(); line(6, INK, -3, -72.5, 18, -72); line(3, '#8d6248', -3, -72.5, 18, -72); }
    arm(p.ha, 1, COAT, SKIN, h.gl || h.hang || h.zip || h.vine ? 1 : h.g && Math.abs(h.vx) > 20 ? -1 : -1); c.restore(); c.globalAlpha = 1;
  }

  // ---------- whole picture ----------
  function frame(ctx, W, H, S, cam, dt, o) {
    c = ctx; T = S.t + (o.t0 || 0); const p = o.storm, won = o.calm; S.windy = lerp(0.1, 1, p) * (1 - won * 0.8);
    c.lineCap = 'round'; c.lineJoin = 'round'; sky(W, H, p, cam, won); c.save(); c.translate(-cam.x + (o.shx || 0), -cam.y + (o.shy || 0));
    const vis = (x, w) => x + w > cam.x - 120 && x < cam.x + W + 120, to = { vis, cam, H, W, boing: o.boing || [] };
    L.mills.forEach(m => vis(m.x - 250, 500) && millBack(m, S)); L.drafts.forEach(d => vis(d.x, d.w) && draft(d, S));
    L.houses.forEach((h, i) => vis(h.x - 60, h.w + 120) && TH.block(h, i, S.bells[h.sec])); L.beams.forEach(b => vis(b.x, b.w) && (TH.beam(b) || beam(b))); props(S); TH.behind(S, to); if (L.boss && vis(L.boss.x - 60, 520)) TH.boss(S);
    L.signs.forEach(s => vis(s.x - 80, 160) && sign(s, o.touch)); L.rods.forEach(r => vis(r.x, 1) && rod(r, S)); L.daws.forEach(d => vis(d.x - 30, 60) && perch(d)); gateVane(S);
    L.bells.forEach((b, i) => !b.boss && vis(b.x - 100, 200) && bell(b, i, S.bells[i], o.ring[i] === undefined ? 99 : S.t - o.ring[i])); L.mills.forEach(m => vis(m.x - 260, 520) && baskets(m, S)); L.crumbles.forEach((k, i) => vis(k.x, k.w) && crumble(k, S.cr[i]));
    L.steams.forEach(s => vis(s.x, 40) && steam(s, S)); L.buns.forEach((r, i) => !S.buns[i] && vis(r.x, 1) && bun(r)); L.ribbons.forEach((r, i) => !S.ribbons[i] && vis(r.x, 1) && ribbon(r, i)); L.gold.forEach((r, i) => !S.gold[i] && vis(r.x, 1) && ribbon(r, i, 1));
    TH.front(S, to); S.br.forEach((b, i) => vis(b.x, 1) && brush(b, L.brushes[i])); if (!(S.freeze && (S.freeze.k === 'fall' || S.freeze.k === 'swept'))) heroDraw(S, dt); S.dw.forEach(d => vis(d.x, 1) && daw(d));
    for (const q of o.fx) { const k = q.t / q.life; c.globalAlpha = (1 - k) * (q.a || 1); if (q.k === 'ring') { c.strokeStyle = q.c; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.arc(q.x, q.y, q.r * (1 - (1 - k) * (1 - k)), 0, TAU); c.stroke(); } else if (q.k === 'txt') { c.font = '400 26px "Berkshire Swash", Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(q.s, q.x, q.y - k * 34); c.fillStyle = q.c; c.fillText(q.s, q.x, q.y - k * 34); } else disc(q.x, q.y, q.r * (q.grow ? 1 + k * 1.4 : 1 - k * 0.6), q.c, q.ink ? INK : null, 1.5); } c.globalAlpha = 1;
    // cloud sea in front, following the height of the town
    c.restore(); const cy = SB.cloudY(cam.x + W / 2) - cam.y, kd = L.kind, CC = kd === 'town' ? ['#f7e9cb', '#5c6372', '#fff6df', '#727a88'] : [...TH.PAL[kd].cloud, ...TH.PAL[kd].cloud];
    if (kd === 'harbor') { TH.sea(W, Math.max(H, cy + 60), cy, cam, p * (1 - won * 0.6)); } else { const ca = kd === 'wood' || kd === 'clock' ? 0.55 : 0.85; cloudBank(W, Math.max(H, cy + 60) + 80, cy - 34, cam.x * 1 + T * 8, 40, mix(CC[0], CC[1], p), ca); cloudBank(W, Math.max(H, cy + 60) + 80, cy + 26, cam.x * 1.25 + T * 16, 77, mix(CC[2], CC[3], p), ca); }
    if (kd === 'harbor' && !won) { for (let i = 0; i < 3; i++) cloudBank(W, H + 400, H * (0.72 + i * 0.1) - cam.y * 0.12 + 40, cam.x * (0.8 + i * 0.3) + T * (10 + i * 8), 60 + i, '#e6e6da', 0.1); }
    // one wash of colour ties the picture to the weather, then the lit windows and lightning go on top
    const d = p * (1 - won); if (d > 0.02) { c.globalCompositeOperation = 'multiply'; c.fillStyle = mix('#ffffff', kd === 'clock' ? '#d8c3c0' : kd === 'works' ? '#d6d0e4' : '#b4bddc', Math.min(1, d)); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; } if (won > 0) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = won * 0.6; c.fillStyle = '#ffb765'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    c.save(); c.translate(-cam.x + (o.shx || 0), -cam.y + (o.shy || 0)); c.globalCompositeOperation = 'lighter'; const glow = (x, y, r, a, col = '255,190,90') => { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const ga = 0.1 + 0.32 * Math.max(d, won * 0.6); L.caps.forEach((m, i) => vis(m.x, m.w) && kd === 'wood' && glow(m.x + m.w / 2, m.y + 10, 120, 0.34, ['255,150,110', '110,235,190', '255,215,110'][i % 3])); if (S.boss && S.boss.ph === 'tired') glow(L.boss.x + 20, L.boss.y - 70, 150, 0.4); L.houses.forEach((h, i) => { if (!S.bells[h.sec] || !vis(h.x, h.w) || h.v || (kd !== 'town' && kd !== 'harbor')) return; const bays = Math.max(2, Math.round((h.w - 20) / 96)), bw = (h.w - 20) / bays; for (let f = 0; f < 2; f++) for (let b = 0; b < bays; b++) if (rnd(i * 17 + b * 7 + f * 31) >= 0.17) glow(h.x + 10 + (b + 0.5) * bw, h.y + 62 + f * 150 + 54, 62, ga); }); L.bells.forEach((b, i) => S.bells[i] && !b.boss && vis(b.x, 1) && glow(b.x, b.y - (b.great ? 160 : 85), b.great ? 190 : 100, ga)); c.globalCompositeOperation = 'source-over'; if (SB.storming(S)) L.rods.forEach(r => vis(r.x, 1) && rodFx(r, S)); c.restore();
    // wind streaks and rain
    c.lineCap = 'round'; const n = kd === 'clock' ? 0 : Math.round((W * H / 520000) * (6 + 14 * S.windy)); for (let i = 0; i < n; i++) { const k = (T * (0.35 + rnd(i) * 0.5) * (0.6 + S.windy) + rnd(i * 5)) % 1, x = (k * 1.4 - 0.2) * W, y = ((rnd(i * 11) * H * 1.3 - cam.y * 0.6) % H + H) % H, w = 50 + 90 * S.windy; c.globalAlpha = 0.3 * Math.sin(k * Math.PI); c.strokeStyle = '#fffbea'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.5, y - 5, x + w, y + 2); c.stroke(); }
    if (kd === 'peaks') { const w = 0.4 + S.windy; for (let i = 0; i < 90; i++) { const k = (T * (0.1 + rnd(i) * 0.12) * (1 + w) + rnd(i * 3)) % 1, x = (((rnd(i * 7) * W * 1.5 - cam.x * (0.5 + rnd(i) * 0.6) + k * 260 * w + Math.sin(T + i) * 16) % (W + 60)) + W + 60) % (W + 60) - 30; c.globalAlpha = 0.85; disc(x, k * (H + 40) - 20, 1.6 + rnd(i * 9) * 2.8, '#ffffff'); } c.globalAlpha = 1; }
    const rain = kd === 'clock' || kd === 'peaks' || kd === 'wood' ? 0 : clamp((p - 0.6) * 2.5) * (1 - won); if (rain > 0) { c.globalAlpha = 0.34 * rain; c.strokeStyle = '#dbe7f2'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 130 * rain; i++) { const k = (T * (1.5 + rnd(i) * 0.7) + rnd(i * 3)) % 1, x = (((rnd(i * 7) * W * 1.5 - cam.x * 0.9 + k * 170) % (W + 200)) + W + 200) % (W + 200) - 100, y = k * (H + 80) - 40; c.moveTo(x, y); c.lineTo(x + 8, y + 26); } c.stroke(); } c.globalAlpha = 1;
    if (o.flash > 0) { c.globalAlpha = o.flash * 0.35; c.fillStyle = '#e8f0ff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.56); v.addColorStop(0, 'rgba(25,15,35,0)'); v.addColorStop(1, 'rgba(25,15,35,.34)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  return { frame, kite: (ctx, s) => { c = ctx; kite(s); }, reset: () => { P = null; warm = false; } };
})();
if (typeof module !== 'undefined') module.exports = ART;
