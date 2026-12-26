// node shots.js <out prefix> <run.json> <t1,t2,...> [w h]: plays a saved run and saves pictures.
const { createCanvas } = require('@napi-rs/canvas'), fs = require('fs'), path = require('path');
const src = path.join(__dirname, '../src/'), rd = f => fs.readFileSync(src + f, 'utf8'); const { SB, ART } = new Function(rd('levels.js') + rd('sim.js') + rd('themes.js') + rd('art.js') + ';return{SB,ART}')();
const run = JSON.parse(fs.readFileSync(process.argv[3])), times = process.argv[4].split(',').map(Number), out = process.argv[2], W = +(process.argv[5] || 960), H = +(process.argv[6] || 540), L = SB.load(run.level || 0);
const cv = createCanvas(W, H), x = cv.getContext('2d'); const S = SB.create(run.mode), ring = [], boing = [], cam = { x: 0, y: 100 }; let ti = 0, weather = L.storm[0]; const total = run.seq.length * run.N + 480;
for (let i = 0; i < total && ti < times.length; i++) {
  SB.step(S, run.A[run.seq[Math.floor(i / run.N)] ?? 4], 1 / 120); const t = (i + 1) / 120; for (const e of S.ev) { if (e.k === 'bell') ring[e.i] = S.t; if (e.k === 'win') ring[3] = S.t; if (e.k === 'boing') boing[e.i] = S.t; } S.ev = [];
  const h = S.h; cam.x += (h.x + h.f * 90 - W / 2 - cam.x) * 0.06; cam.y += (h.y - H * 0.6 - cam.y) * 0.07; cam.x = Math.max(-150, Math.min(L.end - W, cam.x));
  if (i % 2 === 0) { const shot = t >= times[ti]; if (shot || t > times[ti] - 0.4) { x.setTransform(1, 0, 0, 1, 0, 0); ART.frame(x, W, H, S, cam, 1 / 60, { storm: L.storm[0] + (L.storm[1] - L.storm[0]) * Math.min(1, Math.max(0, h.x) / (L.end * 0.85)), calm: S.won ? Math.min(1, S.won / 2.5) : 0, ring, boing, fx: [], flash: 0, touch: false }); } if (shot) { fs.writeFileSync(`${out}-${ti}.png`, cv.toBuffer('image/png')); ti++; } }
}
console.log('done', ti, 'of', times.length);
