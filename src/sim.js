// Stormbell: rules and movement. No drawing here, so it can be tested without a browser.
const SB = (() => {
  const C = { G: 2050, RUN: 300, GLIDE_RUN: 338, ACC: 1900, DEC: 2300, AIR: 1500, JUMP: 745, FALL: 880,
    HW: 11, HH: 54, HAND: 62, COYOTE: 0.1, BUFFER: 0.13 };
  const LV = typeof LEVELS !== 'undefined' ? LEVELS : require('./levels.js'), L = {};
  const load = i => { for (const k in L) delete L[k]; return Object.assign(L, LV[i]); }; load(0);
  // height of the clouds or water below; falling in costs a heart
  const cloudY = x => { const c = L.sea; for (let i = 1; i < c.length; i++) if (x < c[i][0]) { const a = c[i - 1], b = c[i]; if (a[0] < -1e8) return a[1]; if (b[0] > 1e8) return a[1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return c[c.length - 1][1]; };
  const swing = (v, t) => { const a = v.amp * Math.sin(t * v.s + v.o); return { a, x: v.x + Math.sin(a) * v.len, y: v.y + Math.cos(a) * v.len, w: v.amp * v.s * Math.cos(t * v.s + v.o) }; };
  const mover = (m, t) => { const k = 0.5 - 0.5 * Math.cos((t + m.o) * Math.PI * 2 / m.per); return { x: m.x0 + (m.x1 - m.x0) * k, y: m.y0 + (m.y1 - m.y0) * k, w: m.w }; };
  // a press rests high, shakes, slams, holds, then rises; returns how far down it is, 0 to 1
  const press = (p, t) => { const c = (t + p.o) % p.per, d = p.per - 0.95; if (c < d) return { k: 0, warn: c > d - 0.45 }; const q = c - d; return { k: q < 0.12 ? q / 0.12 : q < 0.42 ? 1 : Math.max(0, 1 - (q - 0.42) / 0.53), slam: q < 0.42 }; };
  const wind = (z, t) => { if (!z.on) return 1; const c = (t + z.o) % (z.on + z.off); return c < z.on ? Math.min(1, c * 5, (z.on - c) * 5) : 0; };
  const windSoon = (z, t) => z.on && (t + z.o) % (z.on + z.off) > z.on + z.off - 0.5;

  const basket = (m, i, t) => { const a = t * m.s + i * Math.PI * 2 / m.n; return { x: m.x + Math.cos(a) * m.r - m.w / 2, y: m.y + Math.sin(a) * m.r, w: m.w }; };

  function create(mode) {
    const S = { t: 0, mode, max: mode === 'storm' ? 4 : 6, clock: L.clock, bellsRung: 0, tumbles: 0, ribbons: L.ribbons.map(() => 0), gold: L.gold.map(() => 0),
      buns: L.buns.map(() => 0), bells: L.bells.map(() => 0), gate: L.vanes.map(() => 0), vane: L.vanes.map(() => 0), bo: L.boats.map(() => 0), sh: [], sp: L.spit.map(() => ({ t: 1, off: 0 })), ic: L.icicles.map(() => ({ s: 0, t: 0, y: 0, v: 0 })), ch: null, boss: L.boss ? { hp: 3, ph: 'wait', t: 0, n: 0 } : null, cr: L.crumbles.map(() => ({ s: 0, t: 0 })), br: [], dw: [],
      check: { ...L.start }, safe: { ...L.start }, safeT: 0, freeze: null, won: 0, caught: false, run: 0, ev: [], h: null };
    resetFoes(S); S.h = hero(L.start.x, L.start.y); S.h.hearts = S.max; return S;
  }
  const hero = (x, y) => ({ x, y, vx: 0, vy: 0, f: 1, g: true, on: null, co: 0, bu: 0, pj: false, pg: false, cut: false, gl: false, hang: null, cl: null,
    gu: 0, gc: 0, inv: 0, stun: 0, hearts: 0, ph: 0, zip: null, vine: null, no: 0, land: 0, air: 0, dropT: 0 });
  function resetFoes(S) {
    S.br = L.brushes.map(b => ({ x: b.x, d: -1, tip: 0 })); S.dw = L.daws.map(d => ({ s: 'perch', x: d.x, y: d.y, t: 0, tx: 0, ty: 0 }));
    S.cr = L.crumbles.map(() => ({ s: 0, t: 0 })); S.sh = []; S.ch = null; S.sp = L.spit.map(() => ({ t: 1, off: 0 })); S.ic = L.icicles.map(() => ({ s: 0, t: 0, y: 0, v: 0 })); if (S.boss) { S.boss.ph = 'wait'; S.boss.t = 0; }
  }
  function solids(S) {
    const a = []; for (const h of L.houses) a.push({ x: h.x, y: h.y, w: h.w, h: 3000, house: 1, ice: h.ice });
    for (const b of L.beams) a.push(b);
    L.vanes.forEach((v, i) => { if (S.gate[i] < 1) { const g = v.gate, gh = g.h * (1 - S.gate[i]); a.push({ x: g.x, y: g.y - gh, w: g.w, h: gh, gate: 1 }); } }); if (L.boss) a.push({ x: L.boss.x, y: L.boss.y - 420, w: 400, h: 420, gate: 1 });
    return a;
  }
  const boatY = (S, i, t) => L.boats[i].y + Math.sin(t * 1.4 + i * 1.3) * 5 + S.bo[i];
  function oneways(S, t) {
    const a = []; L.crumbles.forEach((c, i) => { if (S.cr[i].s < 2) a.push({ id: 'c' + i, x: c.x, y: c.y, w: c.w }); });
    L.mills.forEach((m, k) => { for (let i = 0; i < m.n; i++) a.push({ id: 'm' + k + '_' + i, ...basket(m, i, t) }); });
    L.movers.forEach((m, i) => a.push({ id: 'v' + i, ...mover(m, t) })); L.boats.forEach((b, i) => a.push({ id: 'b' + i, x: b.x, y: boatY(S, i, t), w: b.w })); L.caps.forEach((c, i) => a.push({ id: 'p' + i, x: c.x, y: c.y, w: c.w }));
    return a;
  }
  const steamOn = (s, t) => (t + s.o) % (s.on + s.off) < s.on;
  const rodPhase = (r, t) => { const p = (t + r.o) % r.per; return p < 0.18 ? 2 : p > r.per - 1.15 ? 1 : 0; };
  const storming = S => L.rods.length > 0 && (L.rodsAfter < 0 || S.bells[L.rodsAfter] === 1) && !S.won;

  function hurt(S, dir) {
    const h = S.h; if (h.inv > 0 || S.freeze || S.won) return;
    h.hearts--; h.inv = 1.5; h.stun = 0.28; h.vx = dir * 230; h.vy = -360; h.g = false; h.on = null; h.hang = null; h.cl = null; h.zip = null; h.vine = null; h.no = 0.4; h.gl = false;
    S.ev.push({ k: 'hurt', x: h.x, y: h.y - 30 });
    if (h.hearts <= 0) { S.freeze = { t: 1.1, k: 'faint' }; S.tumbles++; }
  }
  function toBell(S) {
    const h = hero(S.check.x, S.check.y); h.hearts = S.max; h.inv = 1; S.h = h; S.safe = { ...S.check }; resetFoes(S);
    if (S.mode === 'storm') S.clock = Math.max(S.clock, 60);
  }
  function retry(S) { S.caught = false; S.clock = 90; S.freeze = null; toBell(S); }

  function step(S, I, dt) {
    S.t += dt; const h = S.h, P = S.ev;
    if (S.caught) return;
    if (S.won) S.won += dt; else { S.run += dt; if (S.mode === 'storm' && !S.freeze) { S.clock -= dt; if (S.clock <= 0) { S.clock = 0; S.caught = true; P.push({ k: 'caught' }); return; } } }
    S.vane.forEach((v, i) => { if (v && S.gate[i] < 1) S.gate[i] = Math.min(1, S.gate[i] + dt * 0.9); }); machines(S, dt);
    // loose boards
    S.cr.forEach((c, i) => { if (c.s === 1) { c.t += dt; if (c.t > 0.55) { c.s = 2; c.t = 0; P.push({ k: 'crumble', x: L.crumbles[i].x + 46, y: L.crumbles[i].y }); } } else if (c.s === 2) { c.t += dt; if (c.t > 2.6) { c.s = 0; c.t = 0; } } });
    // tin sweepers
    S.br.forEach((b, i) => { const d = L.brushes[i]; if (b.tip > 0) { b.tip -= dt; if (b.tip <= 0) P.push({ k: 'wind', x: b.x, y: d.y }); return; } b.x += b.d * (d.v || 58) * dt; if (b.x < d.a) b.d = 1; if (b.x > d.b) b.d = -1; });
    // jackdaws
    S.dw.forEach((d, i) => {
      const p = L.daws[i]; d.t += dt;
      if (d.s === 'perch') { if (d.t > 0.8 && !S.freeze && !S.won && Math.abs(h.x - d.x) < 290 && Math.abs(h.y - 30 - d.y) < 260 && h.inv <= 0) { d.s = 'warn'; d.t = 0; P.push({ k: 'caw', x: d.x, y: d.y }); } }
      else if (d.s === 'warn') { if (d.t > 0.5) { d.s = 'swoop'; d.t = 0; d.tx = h.x + h.vx * 0.35; d.ty = h.y - 30; } }
      else if (d.s === 'swoop') { const k = Math.min(1, d.t / 1.35), ex = 2 * d.tx - p.x; const cx = 2 * d.tx - (p.x + ex) / 2, cy = 2 * d.ty - p.y; const q = 1 - k; d.x = q * q * p.x + 2 * q * k * cx + k * k * ex; d.y = q * q * p.y + 2 * q * k * cy + k * k * p.y; if (k >= 1) { d.s = 'back'; d.t = 0; d.tx = d.x; d.ty = d.y; } }
      else if (d.s === 'back') { const k = Math.min(1, d.t / 1.6), e = k * k * (3 - 2 * k); d.x = d.tx + (p.x - d.tx) * e; d.y = d.ty + (p.y - d.ty) * e - Math.sin(k * Math.PI) * 60; if (k >= 1) { d.s = 'perch'; d.t = -0.6; } }
      else if (d.s === 'gone') { d.x += d.tx * dt; d.y -= 240 * dt; }
    });
    if (S.freeze) {
      S.freeze.t -= dt; if (S.freeze.k === 'faint' || S.freeze.k === 'swept') { h.vy = Math.min(h.vy + C.G * dt, C.FALL); }
      if (S.freeze.t <= 0) { const k = S.freeze.k; S.freeze = null; if (k === 'faint') toBell(S); else if (k === 'swept') { const n = h.hearts; toBell(S); S.h.hearts = n; } else { const n = hero(S.safe.x, S.safe.y); n.hearts = h.hearts; n.inv = 1.2; n.f = h.f; S.h = n; } P.push({ k: 'back' }); }
      return;
    }
    h.inv = Math.max(0, h.inv - dt); h.stun = Math.max(0, h.stun - dt); h.gc = Math.max(0, h.gc - dt); h.land = Math.max(0, h.land - dt); h.dropT = Math.max(0, h.dropT - dt); h.no = Math.max(0, h.no - dt);
    const jd = I.j && !h.pj, gd = I.g && !h.pg; h.pj = !!I.j; h.pg = !!I.g;
    let dir = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (h.stun > 0 || S.won) dir = 0;
    const sol = solids(S);
    // sliding down a rope
    if (h.zip) {
      const z = L.zips[h.zip.i], dx = z.x1 - z.x0, dy = z.y1 - z.y0, len = Math.hypot(dx, dy); h.zip.v = Math.min(500, h.zip.v + 620 * dt); h.zip.k += h.zip.v * dt / len; const k = Math.min(1, h.zip.k); h.x = z.x0 + dx * k; h.y = z.y0 + dy * k + 72; h.f = 1; h.vx = h.zip.v * dx / len; h.vy = 0; h.gl = false;
      if (jd || k >= 1 || I.d) { h.zip = null; h.no = 0.35; h.g = false; h.vx = Math.min(400, h.vx); h.vy = jd ? -C.JUMP * 0.86 : I.d ? 60 : -170; h.cut = jd; if (jd) P.push({ k: 'jump', x: h.x, y: h.y }); }
      hazards(S); return;
    }
    // swinging on a vine
    if (h.vine) {
      const v = L.vines[h.vine.i], p = swing(v, S.t); h.vine.t += dt; h.x = p.x; h.y = p.y + 54; h.vx = h.vy = 0; h.gl = false; if (dir) h.f = dir;
      if (jd || I.d) { h.vine = null; h.no = 0.45; h.g = false; const w = p.w * v.len; if (jd) { h.vx = Math.max(-380, Math.min(380, w * 0.75 + dir * 170)); h.vy = -C.JUMP * 0.86; h.cut = true; if (dir) h.f = dir; P.push({ k: 'jump', x: h.x, y: h.y }); } else { h.vx = w * 0.5; h.dropT = 0.2; } }
      hazards(S); return;
    }
    // climbing over an edge
    if (h.cl) { h.cl.t += dt; const k = Math.min(1, h.cl.t / 0.36), c = h.cl; const u = Math.min(1, k / 0.6), v = Math.max(0, (k - 0.45) / 0.55); h.y = c.y0 + (c.y1 - c.y0) * (u * (2 - u)); h.x = c.x0 + (c.x1 - c.x0) * v * v * (3 - 2 * v);
      if (k >= 1) { h.cl = null; h.g = true; h.vx = dir * 120; h.vy = 0; h.y = c.y1; } hazards(S); return; }
    if (h.hang) {
      h.vx = h.vy = 0; h.gl = false;
      if (I.d || (dir && dir !== h.hang.s)) { if (jd && dir) { h.f = dir; h.vx = dir * 260; h.vy = -C.JUMP * 0.85; P.push({ k: 'jump', x: h.x, y: h.y }); } if (I.d || jd) { h.hang = null; h.dropT = 0.25; } }
      else if (jd || I.u || (dir === h.hang.s && h.hang.t > 0.16)) { h.cl = { t: 0, x0: h.x, y0: h.y, x1: h.hang.x + h.hang.s * 16, y1: h.hang.y }; h.hang = null; P.push({ k: 'climb' }); }
      if (h.hang) h.hang.t += dt; hazards(S); return;
    }
    // ride moving baskets
    if (h.on && h.on[0] === 'm') { const [k, i] = h.on.slice(1).split('_').map(Number), a = basket(L.mills[k], i, S.t - dt), b = basket(L.mills[k], i, S.t); h.x += b.x - a.x; h.y += b.y - a.y; }
    if (h.on && h.on[0] === 'v') { const m = L.movers[+h.on.slice(1)], a = mover(m, S.t - dt), b = mover(m, S.t); h.x += b.x - a.x; h.y += b.y - a.y; }
    if (gd && h.gc <= 0 && h.stun <= 0) { h.gu = 0.3; h.gc = 0.46; h.gl = false; P.push({ k: 'gust', x: h.x, y: h.y - 30, f: h.f }); }
    h.gu = Math.max(0, h.gu - dt);
    // run
    const draft = L.drafts.find(d => h.x > d.x && h.x < d.x + d.w && h.y > d.y && h.y < d.y + d.h);
    let wf = 0; for (const z of L.winds) if (h.x > z.x && h.x < z.x + z.w && h.y > z.y && h.y < z.y + z.h) wf += z.f * wind(z, S.t); if (S.boss && S.boss.ph === 'blow' && h.x > L.boss.x1 - 200) wf -= 760 * Math.min(1, S.boss.t * 3); if (h.g) wf *= 0.45;
    const max = Math.max(120, (h.gl ? C.GLIDE_RUN : C.RUN) + (wf * dir > 0 ? Math.min(230, Math.abs(wf) * 0.26) : wf * dir < 0 ? -Math.abs(wf) * 0.2 : 0)), ice = h.g && h.ice;
    if (dir) { if (h.gu <= 0) h.f = dir; const a = h.g ? (h.vx * dir < 0 ? C.DEC * 1.25 : C.ACC) * (ice ? 0.4 : 1) : C.AIR; h.vx += dir * a * dt; if (Math.abs(h.vx) > max && h.vx * dir > 0) h.vx = dir * Math.max(max, Math.abs(h.vx) - a * dt * 1.6); }
    else if (h.stun <= 0) { const d = (h.g ? C.DEC * (ice ? 0.13 : 1) : 700) * dt; h.vx = Math.abs(h.vx) < d ? 0 : h.vx - Math.sign(h.vx) * d; }
    if (wf && h.stun <= 0) h.vx += wf * dt;
    // jump, with a little forgiveness on both sides of an edge
    h.co = h.g ? C.COYOTE : h.co - dt; h.bu = jd ? C.BUFFER : h.bu - dt;
    if (h.bu > 0 && h.co > 0 && h.stun <= 0 && !S.won) { h.vy = -C.JUMP; h.g = false; h.on = null; h.co = 0; h.bu = 0; h.cut = true; h.air = 0; P.push({ k: 'jump', x: h.x, y: h.y }); }
    if (h.cut && !I.j && h.vy < -240) { h.vy *= 0.45; h.cut = false; }
    if (!h.g) {
      h.air += dt; const was = h.gl; h.gl = !!I.j && (h.vy > -30 || (draft && h.vy > -335)) && h.stun <= 0 && h.gu <= 0 && !S.won; if (h.gl && !was) P.push({ k: 'open', x: h.x, y: h.y - 60 });
      if (h.gl) { if (draft) h.vy = Math.max(-310, h.vy - 1500 * dt); else if (h.vy > 98) h.vy = Math.max(98, h.vy - 3200 * dt); else h.vy += 620 * dt; }
      else { h.vy += C.G * (I.j && Math.abs(h.vy) < 90 ? 0.5 : 1) * (draft ? 0.75 : 1) * dt; if (h.vy > C.FALL) h.vy = C.FALL; }
    } else { h.gl = false; h.vy = 0; }
    // sideways
    const px = h.x, py = h.y; h.x += h.vx * dt; h.x = Math.max(S.boss && S.boss.ph !== 'wait' ? L.boss.x1 : -130, Math.min(L.end - 30, h.x));
    for (const s of sol) if (h.x + C.HW > s.x && h.x - C.HW < s.x + s.w && h.y > s.y + 0.5 && h.y - C.HH < s.y + s.h) { if (px <= s.x) h.x = s.x - C.HW; else if (px >= s.x + s.w) h.x = s.x + s.w + C.HW; else h.x = px; h.vx = 0; }
    // up and down
    const wasG = h.g; h.y += h.vy * dt; let land = null;
    for (const s of sol) if (h.x + C.HW > s.x && h.x - C.HW < s.x + s.w) {
      if (h.vy >= 0 && py <= s.y + 1 && h.y >= s.y - (wasG ? 3 : 0)) { if (!land || s.y < land.y) land = { y: s.y, id: null, s }; }
      else if (h.vy < 0 && py - C.HH >= s.y + s.h - 1 && h.y - C.HH < s.y + s.h) { const l = h.x + C.HW - s.x, r = s.x + s.w - (h.x - C.HW); if (l < 13) h.x = s.x - C.HW - 0.1; else if (r < 13) h.x = s.x + s.w + C.HW + 0.1; else { h.y = s.y + s.h + C.HH; h.vy = 0; } }
    }
    if (h.vy >= 0) for (const s of oneways(S, S.t)) if (h.x + 8 > s.x && h.x - 8 < s.x + s.w && py <= s.y + 5 && h.y >= s.y - (h.on === s.id ? 6 : 0)) { if (!land || s.y < land.y) land = { y: s.y, id: s.id, s }; }
    if (land) {
      if (land.id && land.id[0] === 'p') { h.y = land.y; h.vy = -1060; h.g = false; h.on = null; h.cut = false; h.gl = false; h.air = 0; P.push({ k: 'boing', x: h.x, y: h.y, i: +land.id.slice(1) }); hazards(S); return; }
      h.ice = land.s.ice; h.y = land.y; if (!wasG) { h.land = 0.16; P.push({ k: 'land', x: h.x, y: h.y, v: h.vy }); } if (!wasG && land.id && land.id[0] === 'b') P.push({ k: 'plop', x: h.x, y: h.y }); h.g = true; h.vy = 0; h.on = land.id; h.cut = false;
      if (land.id && land.id[0] === 'c') { const c = S.cr[+land.id.slice(1)]; if (c.s === 0) { c.s = 1; c.t = 0; P.push({ k: 'creak', x: h.x, y: h.y }); } }
      if (!land.id && !land.s.gate) { S.safeT += dt; if (S.safeT > 0.12 && h.inv <= 0 && !near(h)) S.safe = { x: Math.max(land.s.x + 26, Math.min(land.s.x + land.s.w - 26, h.x)), y: h.y }; } else S.safeT = 0;
    } else { if (wasG) h.air = 0; h.g = false; h.on = null; S.safeT = 0; }
    // grab a ledge
    if (!h.g && h.vy > -140 && h.stun <= 0 && h.dropT <= 0 && !I.d && !h.gl) for (const s of sol) {
      if (s.gate) continue; const sd = h.x < s.x ? 1 : h.x > s.x + s.w ? -1 : 0; if (!sd || (dir !== sd && h.f !== sd) || dir === -sd) continue;
      const ex = sd > 0 ? s.x : s.x + s.w; if (Math.abs(h.x + sd * C.HW - ex) > 5) continue;
      const hy = h.y - C.HAND; if (hy < s.y - 14 || hy > s.y + 12) continue;
      if (sol.some(o => o !== s && ex + sd * 16 + C.HW > o.x && ex + sd * 16 - C.HW < o.x + o.w && s.y - 1 > o.y && s.y - C.HH < o.y + o.h)) continue;
      h.hang = { x: ex, y: s.y, s: sd, t: 0 }; h.x = ex - sd * C.HW; h.y = s.y + C.HAND; h.vx = h.vy = 0; h.f = sd; h.gl = false; h.cut = false; P.push({ k: 'grab', x: ex, y: s.y }); break;
    }
    // ropes and vines catch the hero's hands
    if (!h.g && !h.hang && h.no <= 0 && h.stun <= 0 && !I.d) {
      const hy = h.y - 66; L.zips.forEach((z, i) => { if (h.zip || h.x < z.x0 - 12 || h.x > z.x1 - 40) return; const k = Math.max(0, (h.x - z.x0) / (z.x1 - z.x0)), ly = z.y0 + (z.y1 - z.y0) * k; if (Math.abs(hy - ly) < 15 && h.vy > -420) { h.zip = { i, k, v: Math.max(200, Math.min(400, h.vx)) }; h.gl = false; P.push({ k: 'zip', x: h.x, y: ly }); } });
      L.vines.forEach((v, i) => { if (h.zip || h.vine) return; const p = swing(v, S.t); if (Math.abs(h.x - p.x) < 24 && h.y - 60 > p.y - 78 && h.y - 60 < p.y + 24) { h.vine = { i, t: 0 }; h.gl = false; P.push({ k: 'grab', x: p.x, y: p.y }); } });
    }
    if (h.g) h.ph += Math.abs(h.vx) * dt / 158;
    if (h.y > cloudY(h.x) + 40 && !S.won) { h.hearts--; S.tumbles++; P.push({ k: L.kind === 'harbor' ? 'splash' : 'fall', x: h.x, y: h.y }); S.freeze = { t: h.hearts <= 0 ? 0.9 : 0.55, k: h.hearts <= 0 ? 'faint' : 'fall' }; return; }
    hazards(S);
  }
  // presses, boats, launchers, icicles, the avalanche and the Old Bellows
  function machines(S, dt) {
    const h = S.h, P = S.ev, easy = S.mode !== 'storm';
    L.boats.forEach((b, i) => { S.bo[i] = h.on === 'b' + i ? Math.min(95, S.bo[i] + (easy ? 34 : 46) * dt) : Math.max(0, S.bo[i] - 70 * dt); });
    L.presses.forEach(p => { const a = press(p, S.t - dt), b = press(p, S.t); if (a.k < 1 && b.k >= 1 && b.slam && Math.abs(h.x - p.x) < 620) P.push({ k: 'slam', x: p.x + p.w / 2, y: p.y }); });
    L.spit.forEach((q, i) => { const s = S.sp[i]; if (s.off > 0) { s.off -= dt; return; } s.t -= dt * (easy ? 0.75 : 1); const dx = (h.x - q.x) * q.d; if (s.t <= 0 && !S.won) { if (dx > 50 && dx < 640 && Math.abs(h.y - q.y) < 230) { s.t = q.per; S.sh.push({ x: q.x + q.d * 34, y: q.y - 33, vx: q.d * (easy ? 210 : 260), vy: 0, g: 0, r: 0, t: 0 }); P.push({ k: 'pop', x: q.x + q.d * 34, y: q.y - 33 }); } else s.t = 0.4; } });
    const B = S.boss, sol = S.sh.length ? solids(S) : null; S.sh = S.sh.filter(b => {
      b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.roll) { b.y = Math.min(b.y, L.boss.y - 17); }
      if (b.r) { let hit = false; L.spit.forEach((q, i) => { if (S.sp[i].off <= 0 && Math.abs(b.x - q.x) < 34 && Math.abs(b.y - q.y + 28) < 36) { S.sp[i].off = 9; hit = true; P.push({ k: 'clank', x: q.x, y: q.y - 30 }); } }); if (hit) return false; if (B && b.x > L.boss.x - 20) { P.push({ k: 'clank', x: b.x, y: b.y }); return false; } }
      if (b.t > 4.5 || b.y > cloudY(b.x) + 60 || (B && b.x < L.boss.x1 - 160 && b.x > 6900 && b.t > 1)) return false;
      if (!b.roll && b.t > 0.1) for (const s of sol) if (b.x > s.x && b.x < s.x + s.w && b.y > s.y && b.y < s.y + s.h) { P.push({ k: 'spark', x: b.x, y: b.y }); return false; } return true;
    });
    L.icicles.forEach((c, i) => { const s = S.ic[i]; s.t += dt; if (s.s === 0) { if (Math.abs(h.x + h.vx * 0.25 - c.x) < 46 && h.y > c.y && h.y < c.f + 30 && !S.freeze) { s.s = 1; s.t = 0; P.push({ k: 'crack', x: c.x, y: c.y }); } } else if (s.s === 1) { if (s.t > (easy ? 0.55 : 0.4)) { s.s = 2; s.t = 0; s.y = 0; s.v = 0; } } else if (s.s === 2) { s.v += 1700 * dt; s.y += s.v * dt; if (c.y + s.y + 46 > c.f) { s.s = 3; s.t = 0; P.push({ k: 'smash', x: c.x, y: c.f }); } } else if (s.t > 3.2) { s.s = 0; s.t = 0; } });
    if (L.chase && !S.won && !S.freeze) { const c = L.chase; if (S.ch === null) { if (h.x > c.x0 && h.x < c.x1 && !S.bells[3]) { S.ch = c.x0 - 480; P.push({ k: 'rumble', x: h.x, y: h.y }); } } else if (S.ch < c.x1) { S.ch += (easy ? c.v * 0.82 : c.v) * dt; if (h.x < S.ch + 26) { h.hearts--; S.tumbles++; P.push({ k: 'fall', x: h.x, y: h.y }); S.freeze = { t: 0.9, k: h.hearts <= 0 ? 'faint' : 'swept' }; } } }
    if (B && !S.won) boss(S, B, dt, easy);
  }
  function boss(S, B, dt, easy) {
    const h = S.h, b = L.boss, P = S.ev, go = (ph) => { B.ph = ph; B.t = 0; B.n = 0; }; if (S.freeze) return; B.t += dt; const quick = 1 + (3 - B.hp) * 0.16;
    if (B.ph === 'wait') { if (h.x > b.x0) { go('wake'); P.push({ k: 'roar', x: b.x, y: b.y - 200 }); } }
    else if (B.ph === 'wake') { if (B.t > 1.3) go('spit'); }
    else if (B.ph === 'spit') { const n = 3 + (3 - B.hp), gap = (easy ? 1 : 0.8) / quick; if (B.t > 0.3 + B.n * gap) { if (B.n < n) { const fl = 1.15, sx = b.x - 30, sy = b.y - 250, g = 760, tx = h.x + (B.n % 2 ? 60 : -10); S.sh.push({ x: sx, y: sy, vx: (tx - sx) / fl, vy: (h.y - 25 - sy) / fl - g * fl / 2, g, r: 0, t: 0 }); P.push({ k: 'pop', x: sx, y: sy }); B.n++; } else if (B.t > 0.3 + n * gap + 0.5) go('roll'); } }
    else if (B.ph === 'roll') { const n = 4 - B.hp, gap = 1.15; if (B.n < n && B.t > 0.3 + B.n * gap) { S.sh.push({ x: b.x - 30, y: b.y - 60, vx: -(easy ? 230 : 280), vy: 0, g: 900, r: 0, t: 0, roll: 1 }); P.push({ k: 'pop', x: b.x - 30, y: b.y - 40 }); B.n++; } else if (B.n >= n && B.t > 0.6 + n * gap) go('blow'); }
    else if (B.ph === 'blow') { if (B.t > 2.3) go('tired'); }
    else if (B.ph === 'tired') { if (B.t > (easy ? 5.2 : 4.2)) go('spit'); }
    else if (B.ph === 'ouch') { if (B.t > 1.3) { if (B.hp <= 0) return; go('spit'); } }
  }
  const near = h => [...L.presses.map(p => p.x + 46), ...L.swings.map(p => p.x), ...L.spit.map(p => p.x), ...L.icicles.map(p => p.x)].some(x => Math.abs(h.x - x) < 80) || L.thorns.some(t => h.x > t.x - 60 && h.x < t.x + t.w + 60) || L.steams.some(s => Math.abs(h.x - s.x - s.w / 2) < 70) || L.rods.some(r => Math.abs(h.x - r.x) < 70) || L.brushes.some(b => Math.abs(h.y - b.y) < 5 && h.x > b.a - 40 && h.x < b.b + 40);

  function hazards(S) {
    const h = S.h, P = S.ev, mid = h.y - 28, gust = h.gu > 0.06, gx = h.x + h.f * 52;
    const inG = (x, y, r = 58) => gust && Math.abs(x - gx) < r && Math.abs(y - mid) < 62;
    for (const s of L.steams) if (steamOn(s, S.t) && h.x + 8 > s.x && h.x - 8 < s.x + s.w && h.y > s.y - s.h && h.y - C.HH < s.y) hurt(S, h.x < s.x + s.w / 2 ? -1 : 1);
    if (storming(S)) for (const r of L.rods) if (rodPhase(r, S.t) === 2 && Math.abs(h.x - r.x) < 44 && h.y <= r.y + 4 && h.y > r.y - 330) hurt(S, h.x < r.x ? -1 : 1);
    for (const t of L.thorns) if (h.x + 8 > t.x && h.x - 8 < t.x + t.w && h.y > t.y + 6 && h.y - C.HH < t.y + t.h - 6) hurt(S, h.x < t.x + t.w / 2 ? -1 : 1);
    for (const p of L.presses) { const q = press(p, S.t), b = p.y - p.drop * (1 - q.k); if (q.k > 0.05 && h.x + 6 > p.x && h.x - 6 < p.x + p.w && h.y - C.HH < b && h.y > b - 260 && h.y <= p.y + 4) hurt(S, h.x < p.x + p.w / 2 ? -1 : 1); }
    for (const v of L.swings) { const p = swing(v, S.t); if (Math.hypot(h.x - p.x, mid - p.y) < 44) hurt(S, h.x < p.x ? -1 : 1); }
    L.icicles.forEach((c, i) => { const s = S.ic[i]; if (s.s === 2 && Math.abs(h.x - c.x) < 21 && h.y - C.HH < c.y + s.y + 46 && h.y > c.y + s.y) hurt(S, h.x < c.x ? -1 : 1); });
    for (const b of S.sh) { if (!b.r && inG(b.x, b.y, 62)) { b.r = 1; b.roll = 0; b.g = 0; b.t = 0; b.vx = h.f * 520; b.vy = -30; P.push({ k: 'clank', x: b.x, y: b.y }); continue; } if (!b.r && Math.abs(h.x - b.x) < (b.roll ? 23 : 20) && Math.abs(mid - b.y) < (b.roll ? 34 : 32)) { hurt(S, b.vx > 0 ? 1 : -1); b.t = 9; } }
    if (S.boss && S.boss.ph === 'tired' && inG(L.boss.x - 40, L.boss.y - 50, 80)) { const B = S.boss; B.hp--; B.ph = 'ouch'; B.t = 0; S.sh = []; P.push({ k: 'bossbell', x: L.boss.x - 10, y: L.boss.y - 60, i: 2 - B.hp }); if (B.hp <= 0) { S.bells[3] = 1; S.bellsRung++; S.won = 0.001; h.gl = false; P.push({ k: 'win', x: L.boss.x - 10, y: L.boss.y - 60 }); } }
    S.br.forEach((b, i) => {
      const y = L.brushes[i].y; if (inG(b.x, y - 22) && b.tip <= 0) { b.tip = 7; P.push({ k: 'clank', x: b.x, y: y - 20 }); return; }
      if (Math.abs(h.x - b.x) > 31 || h.y < y - 46 || h.y - C.HH > y) return;
      if (h.vy > 60 && h.y < y - 12) { const tip = b.tip > 0; h.vy = tip ? -960 : -560; h.y = y - 47; h.g = false; h.on = null; h.cut = false; b.tip = 7; P.push({ k: tip ? 'spring' : 'clank', x: b.x, y: y - 40 }); }
      else if (b.tip <= 0) hurt(S, h.x < b.x ? -1 : 1);
    });
    S.dw.forEach(d => {
      if (d.s === 'gone') return; if (inG(d.x, d.y, 66)) { d.s = 'gone'; d.t = 0; d.tx = h.f * 340; P.push({ k: 'puff', x: d.x, y: d.y }); return; }
      if (Math.abs(h.x - d.x) < 27 && Math.abs(mid - d.y) < 38 && d.s !== 'perch') { if (h.vy > 120 && h.y < d.y + 14 && !h.gl) { h.vy = -600; d.s = 'gone'; d.t = 0; d.tx = 200; P.push({ k: 'puff', x: d.x, y: d.y }); } else if (d.s === 'swoop') hurt(S, h.x < d.x ? -1 : 1); }
    });
    L.vanes.forEach((v, i) => { if (!S.vane[i] && inG(v.x, v.y - 40, 64)) { S.vane[i] = 1; P.push({ k: 'vane', x: v.x, y: v.y - 60 }); } });
    L.ribbons.forEach((r, i) => { if (!S.ribbons[i] && Math.abs(r.x - h.x) < 27 && Math.abs(r.y - mid) < 42) { S.ribbons[i] = 1; P.push({ k: 'ribbon', x: r.x, y: r.y }); } });
    L.gold.forEach((r, i) => { if (!S.gold[i] && Math.abs(r.x - h.x) < 32 && Math.abs(r.y - mid) < 48) { S.gold[i] = 1; P.push({ k: 'gold', x: r.x, y: r.y }); } });
    L.buns.forEach((r, i) => { if (!S.buns[i] && h.hearts < S.max && Math.abs(r.x - h.x) < 28 && Math.abs(r.y - mid) < 44) { S.buns[i] = 1; h.hearts++; P.push({ k: 'bun', x: r.x, y: r.y }); } });
    L.bells.forEach((b, i) => { if (b.boss) return;
      const hit = b.great ? (Math.abs(h.x - b.x) < 60 || inG(b.x, b.y - 60, 90)) && h.y > b.y - 150 : Math.abs(h.x - b.x) < 34 && h.y > b.y - 110 && h.y < b.y + 5;
      if (S.bells[i] || !hit) return; S.bells[i] = 1; S.bellsRung++; h.hearts = Math.min(S.max, h.hearts + 2);
      if (b.great) { S.won = 0.001; h.gl = false; P.push({ k: 'win', x: b.x, y: b.y - 90 }); } else { S.check = { x: b.x, y: b.y }; S.safe = { ...S.check }; if (S.mode === 'storm') S.clock += L.add[i]; P.push({ k: 'bell', x: b.x, y: b.y - 80, i }); }
    });
  }
  return { C, L, LV, load, swing, mover, press, wind, windSoon, boatY, create, step, retry, solids, oneways, basket, steamOn, rodPhase, storming, cloudY };
})();
if (typeof module !== 'undefined') module.exports = SB;
