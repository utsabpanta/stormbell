// The six levels: every roof, rope, foe and ribbon by position. y grows downward; a jump reaches about 135, a ledge grab about 195.
const LEVELS = (() => {
  const arc = (x0, y0, x1, y1, h, n) => Array.from({ length: n }, (_, i) => { const k = n === 1 ? 0.5 : i / (n - 1); return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - 4 * h * k * (1 - k) }; });
  const row = (x, y, n, d = 44) => Array.from({ length: n }, (_, i) => ({ x: x + i * d, y }));
  const col = (x, y, n, d = 70) => Array.from({ length: n }, (_, i) => ({ x, y: y - i * d }));
  const along = (z, n) => Array.from({ length: n }, (_, i) => { const k = (i + 1) / (n + 1); return { x: z.x0 + (z.x1 - z.x0) * k, y: z.y0 + (z.y1 - z.y0) * k + 44 }; });
  const base = { houses: [], beams: [], vanes: [], crumbles: [], mills: [], drafts: [], steams: [], rods: [], brushes: [], daws: [], bells: [], buns: [], ribbons: [], gold: [], signs: [], zips: [], boats: [], caps: [], vines: [], swings: [], presses: [], movers: [], thorns: [], spit: [], icicles: [], winds: [], chase: null, boss: null, clock: 110, add: [60, 60, 45], storm: [0, 1], start: { x: 110, y: 560 } };
  const T = [];

  // 1 ------------------------------------------------------------
  T.push({ name: 'Rooftop Town', kind: 'town', say: 'A storm is coming early, and nobody in the rooftop town knows. Ring all four bells before it lands.', done: 'The whole town heard it', after: 'Every shutter is closed and every window is lit. But the storm has turned, and now it is heading for the harbor.', end: 9680,
    sea: [[-1e9, 900], [5600, 760], [6500, 420], [7300, 120], [9000, -150], [1e9, -150]],
    houses: [{ x: -160, y: 560, w: 680, c: 0, sec: 0 }, { x: 630, y: 540, w: 360, c: 1, sec: 0 }, { x: 990, y: 440, w: 260, c: 2, sec: 0 }, { x: 1250, y: 270, w: 300, c: 3, sec: 0 }, { x: 1930, y: 330, w: 400, c: 4, sec: 0 }, { x: 2440, y: 330, w: 210, c: 1, sec: 0 }, { x: 3080, y: 270, w: 420, c: 0, sec: 0 }, { x: 4120, y: 40, w: 260, c: 2, sec: 1 }, { x: 4580, y: -160, w: 420, c: 3, sec: 1 }, { x: 5760, y: 60, w: 710, c: 4, sec: 1 }, { x: 6470, y: -480, w: 620, c: 0, sec: 2 }, { x: 7700, y: -400, w: 240, c: 1, sec: 3 }, { x: 8330, y: -560, w: 240, c: 2, sec: 3 }, { x: 9060, y: -800, w: 640, c: 3, sec: 3 }],
    beams: [{ x: 6330, y: -60, w: 140, h: 22 }, { x: 6150, y: -190, w: 110, h: 22 }, { x: 6330, y: -320, w: 140, h: 22 }],
    vanes: [{ x: 4775, y: -160, gate: { x: 4850, y: -160, w: 26, h: 270 } }],
    crumbles: [{ x: 2690, y: 322, w: 92 }, { x: 2825, y: 296, w: 92 }, { x: 2955, y: 272, w: 92 }, { x: 7160, y: -450, w: 100 }, { x: 7335, y: -415, w: 100 }, { x: 7515, y: -440, w: 100 }],
    mills: [{ x: 3850, y: 230, r: 170, s: 0.62, n: 4, w: 104 }, { x: 8780, y: -600, r: 165, s: 0.8, n: 4, w: 100 }],
    drafts: [{ x: 4400, y: -430, w: 165, h: 900 }, { x: 5330, y: -430, w: 150, h: 700 }, { x: 8070, y: -840, w: 140, h: 760 }],
    steams: [{ x: 2528, y: 330, w: 34, h: 150, on: 1.2, off: 1.9, o: 0 }, { x: 6275, y: 60, w: 36, h: 330, on: 1.2, off: 2.1, o: 0.6 }],
    rods: [{ x: 7820, y: -400, per: 3.4, o: 0 }, { x: 8455, y: -560, per: 3.4, o: 1.5 }, { x: 9215, y: -800, per: 3.6, o: 0.8 }], rodsAfter: 2,
    brushes: [{ x: 2190, y: 330, a: 2040, b: 2290 }, { x: 4280, y: 40, a: 4200, b: 4350 }, { x: 6640, y: -480, a: 6560, b: 6740 }, { x: 6880, y: -480, a: 6790, b: 6930 }],
    daws: [{ x: 3440, y: 180 }, { x: 5240, y: -300, b: 1 }, { x: 5640, y: -90, b: 1 }, { x: 6790, y: -585, n: 1 }, { x: 8300, y: -700, b: 1 }],
    bells: [{ x: 3310, y: 270 }, { x: 5960, y: 60 }, { x: 7010, y: -480 }, { x: 9470, y: -800, great: true }],
    buns: [{ x: 1500, y: 236 }, { x: 4945, y: -194 }, { x: 6200, y: -224 }, { x: 7900, y: -434 }],
    ribbons: [...row(330, 520, 3), ...arc(520, 480, 640, 470, 50, 3), ...row(1060, 400, 3), ...arc(1580, 180, 1900, 240, 40, 6), ...arc(2340, 250, 2440, 250, 40, 2), ...row(2736, 270, 1), ...row(2871, 244, 1), ...row(3001, 220, 1), ...row(4160, 0, 2), ...[0, 1, 2, 3].map(i => ({ x: 4482, y: -60 - i * 80 })), ...arc(5060, -230, 5700, -20, 30, 7), ...row(6370, -100, 2), ...row(6185, -230, 2), ...row(6600, -520, 2), ...row(7210, -490, 1), ...row(7385, -455, 1), ...row(7565, -480, 1), ...[0, 1, 2].map(i => ({ x: 8140, y: -480 - i * 80 })), ...row(9280, -840, 3)],
    gold: [{ x: 3850, y: -20 }, { x: 5405, y: -395 }, { x: 6700, y: -745 }],
    signs: [{ x: 210, y: 560, t: ['Arrow keys', 'to run'], tt: ['Left thumb', 'to run'] }, { x: 470, y: 560, t: ['Space', 'to jump'], tt: ['Tap Jump'] }, { x: 1120, y: 440, t: ['Jump at a ledge', 'to grab it'] }, { x: 1375, y: 270, t: ['Hold jump to', 'ride the kite'] }, { x: 1980, y: 330, t: ['Press X', 'to blow foes over'], tt: ['Tap Gust', 'to blow foes over'] }, { x: 4165, y: 40, t: ['Open the kite', 'in rising air'] }, { x: 4640, y: -160, t: ['Gust the vane', 'to drop the gate'] }],
  });

  // 2 ------------------------------------------------------------
  { const z1 = { x0: 1730, y0: 96, x1: 2570, y1: 420 }, z2 = { x0: 4470, y0: -170, x1: 5580, y1: 330 }, z3 = { x0: 7370, y0: -220, x1: 8060, y1: 130 }, z4 = { x0: 8150, y0: 130, x1: 8700, y1: 350 };
    T.push({ name: 'Fog Harbor', kind: 'harbor', say: 'The boats are still out and the fog is thick. Ride the ropes and bring everyone in.', done: 'All the boats are home', after: 'The storm skipped the harbor and blew inland, toward the old wood where nobody rings bells at all.', end: 9280, storm: [0.35, 0.95], clock: 105, add: [60, 60, 45],
      sea: [[-1e9, 640], [1e9, 640]],
      houses: [{ x: -160, y: 560, w: 560, c: 0, sec: 0, v: 'pier' }, { x: 1010, y: 540, w: 300, c: 1, sec: 0, v: 'pier' }, { x: 1310, y: 400, w: 200, c: 4, sec: 0 }, { x: 1510, y: 230, w: 260, c: 1, sec: 0 }, { x: 2520, y: 520, w: 360, c: 0, sec: 0, v: 'pier' }, { x: 3560, y: 530, w: 420, c: 2, sec: 0, v: 'pier' }, { x: 4070, y: 460, w: 520, c: 1, sec: 1, v: 'ship' }, { x: 5520, y: 440, w: 400, c: 3, sec: 1, v: 'pier' }, { x: 6230, y: 170, w: 260, c: 4, sec: 1 }, { x: 7090, y: -100, w: 300, c: 0, sec: 2 }, { x: 8000, y: 520, w: 170, c: 0, sec: 3, v: 'pier' }, { x: 8650, y: 460, w: 650, c: 3, sec: 3, v: 'pier' }],
      beams: [{ x: 4200, y: 330, w: 150, h: 18 }, { x: 4380, y: 200, w: 140, h: 18 }, { x: 4200, y: 70, w: 140, h: 18 }, { x: 4380, y: -60, w: 130, h: 22 }],
      boats: [{ x: 460, y: 572, w: 120 }, { x: 650, y: 572, w: 120 }, { x: 835, y: 572, w: 120 }, { x: 2950, y: 566, w: 112 }, { x: 3155, y: 566, w: 112 }, { x: 3360, y: 566, w: 112 }, { x: 8245, y: 566, w: 112 }, { x: 8440, y: 566, w: 112 }],
      steams: [{ x: 3090, y: 660, w: 40, h: 250, on: 1.1, off: 2, o: 0 }, { x: 3295, y: 660, w: 40, h: 250, on: 1.1, off: 2, o: 1.4 }],
      zips: [z1, z2, z3, z4], drafts: [{ x: 6000, y: -260, w: 160, h: 900 }],
      movers: [{ x0: 6540, y0: 160, x1: 6750, y1: 160, w: 110, per: 5, o: 0 }, { x0: 6920, y0: 170, x1: 6920, y1: -50, w: 110, per: 5.4, o: 1 }],
      brushes: [{ x: 1200, y: 540, a: 1090, b: 1270, v: 74 }, { x: 2760, y: 520, a: 2660, b: 2840, v: 74 }, { x: 5800, y: 440, a: 5760, b: 5890, v: 80 }, { x: 8900, y: 460, a: 8800, b: 8990, v: 84 }],
      daws: [{ x: 1640, y: 120 }, { x: 3900, y: 430 }, { x: 5080, y: -160, b: 1 }, { x: 6700, y: -40, b: 1 }, { x: 7800, y: -110, b: 1 }],
      bells: [{ x: 3740, y: 530 }, { x: 5680, y: 440 }, { x: 7220, y: -100 }, { x: 9110, y: 460, great: true }],
      buns: [{ x: 1720, y: 196 }, { x: 4540, y: 426 }, { x: 6440, y: 136 }, { x: 8080, y: 486 }],
      ribbons: [...[515, 705, 890].map(x => ({ x, y: 510 })), ...row(1060, 500, 2), ...along(z1, 8), ...[3005, 3210, 3415].map(x => ({ x, y: 500 })), ...row(4240, 290, 2), ...row(4420, 160, 2), ...row(4240, 30, 2), ...along(z2, 10), ...col(6080, 160, 4), ...row(6620, 90, 3, 60), ...along(z3, 6), ...along(z4, 4)],
      gold: [{ x: 4300, y: -170 }, { x: 6080, y: -250 }, { x: -110, y: 470 }],
      signs: [{ x: 330, y: 560, t: ['Boats sink', 'so keep moving'] }, { x: 1570, y: 230, t: ['Jump up to', 'grab the rope'] }] }); }

  // 3 ------------------------------------------------------------
  T.push({ name: 'Glowcap Wood', kind: 'wood', say: 'The old wood glows at night. Bounce on the big caps, swing on the vines and mind the thorns.', done: 'The wood is wide awake', after: 'High above the trees stands the Long Clock. It sets the time for all the weather, and it has gone wrong.', end: 8620, storm: [0.2, 0.7], clock: 105, add: [60, 60, 50],
    sea: [[-1e9, 760], [4400, 700], [5400, 420], [6100, -160], [7600, -420], [1e9, -420]],
    houses: [{ x: -160, y: 560, w: 520, c: 0, sec: 0 }, { x: 560, y: 350, w: 270, c: 1, sec: 0 }, { x: 1150, y: 330, w: 260, c: 2, sec: 0 }, { x: 1960, y: 310, w: 300, c: 0, sec: 0 }, { x: 2640, y: 20, w: 330, c: 1, sec: 0 }, { x: 3640, y: 200, w: 270, c: 2, sec: 1 }, { x: 4340, y: 90, w: 740, c: 0, sec: 1 }, { x: 5500, y: -520, w: 520, c: 1, sec: 2 }, { x: 6800, y: -700, w: 230, c: 2, sec: 3 }, { x: 7290, y: -820, w: 250, c: 0, sec: 3 }, { x: 7980, y: -840, w: 660, c: 1, sec: 3 }],
    beams: [{ x: 5290, y: -110, w: 130, h: 20 }, { x: 5300, y: -370, w: 130, h: 20 }],
    caps: [{ x: 420, y: 580, w: 96 }, { x: 2320, y: 380, w: 96 }, { x: 2495, y: 250, w: 96 }, { x: 5130, y: 100, w: 96 }, { x: 5150, y: -150, w: 90, hang: 1 }, { x: 6630, y: -480, w: 96 }],
    vines: [{ x: 985, y: 60, len: 215, amp: 0.85, s: 1.7, o: 0 }, { x: 1540, y: 40, len: 220, amp: 0.85, s: 1.7, o: 1 }, { x: 1810, y: 30, len: 220, amp: 0.85, s: 1.7, o: 2 }, { x: 6170, y: -810, len: 220, amp: 0.85, s: 1.7, o: 0 }, { x: 6440, y: -800, len: 220, amp: 0.85, s: 1.7, o: 1.4 }],
    thorns: [{ x: 3170, y: -420, w: 56, h: 290 }, { x: 3390, y: 170, w: 56, h: 700 }, { x: 5230, y: 40, w: 40, h: 700 }, { x: 7680, y: -1200, w: 56, h: 200 }],
    vanes: [{ x: 4500, y: 90, gate: { x: 4590, y: 90, w: 26, h: 270 } }],
    crumbles: [{ x: 3950, y: 180, w: 92 }, { x: 4080, y: 150, w: 92 }, { x: 4210, y: 120, w: 92 }, { x: 7600, y: -830, w: 92 }, { x: 7735, y: -850, w: 92 }, { x: 7865, y: -850, w: 92 }],
    drafts: [{ x: 7075, y: -1080, w: 160, h: 800 }],
    brushes: [{ x: 1300, y: 330, a: 1240, b: 1370, v: 46 }, { x: 2120, y: 310, a: 2040, b: 2220, v: 52 }, { x: 4760, y: 90, a: 4690, b: 4810, v: 52 }, { x: 5700, y: -520, a: 5590, b: 5790, v: 58 }, { x: 8130, y: -840, a: 8080, b: 8220, v: 60 }],
    daws: [{ x: 1690, y: -10, b: 1 }, { x: 3720, y: 90 }, { x: 3880, y: 100 }, { x: 5950, y: -625 }, { x: 7420, y: -930 }],
    bells: [{ x: 2800, y: 20 }, { x: 4950, y: 90 }, { x: 5860, y: -520 }, { x: 8430, y: -840, great: true }],
    buns: [{ x: 1180, y: 296 }, { x: 3870, y: 166 }, { x: 4650, y: 56 }, { x: 6990, y: -734 }],
    ribbons: [...row(220, 520, 2), ...col(468, 440, 3), ...row(640, 310, 3), ...row(960, 330, 2, 50), ...row(1520, 310, 2, 50), ...row(1790, 300, 2, 50), ...col(2368, 220, 2), ...col(2543, 80, 2), ...arc(3020, -40, 3600, 120, 10, 7), ...[3996, 4126, 4256].map((x, i) => ({ x, y: 128 - i * 30 })), ...col(5178, -40, 2), ...row(5330, -150, 2), ...col(5195, -270, 2), ...row(6150, -540, 2, 50), ...row(6420, -530, 2, 50), ...col(6678, -600, 2), ...col(7155, -760, 3), ...row(7360, -860, 2), ...row(8250, -880, 3)],
    gold: [{ x: 1680, y: 20 }, { x: 3280, y: 260 }, { x: 7155, y: -1040 }],
    signs: [{ x: 340, y: 560, t: ['Glowcaps', 'bounce you up'] }, { x: 790, y: 350, t: ['Jump to a vine', 'then jump off'] }] });

  // 4 ------------------------------------------------------------
  { const z = { x0: 6990, y0: -1110, x1: 7730, y1: -850 };
    T.push({ name: 'The Long Clock', kind: 'clock', say: 'Every tick moves the weather. Watch, wait, then go.', done: 'The clock is on time again', after: 'From the top, Pim can see where the wind is coming from: past the snow, over the highest pass.', end: 8330, storm: [0.3, 0.6], clock: 115, add: [65, 65, 55],
      sea: [[-1e9, 860], [2600, 700], [3300, 380], [4600, 300], [5600, -120], [6300, -560], [1e9, -500]],
      houses: [{ x: -160, y: 560, w: 460, c: 0, sec: 0 }, { x: 300, y: 560, w: 760, c: 1, sec: 0 }, { x: 1060, y: 400, w: 240, c: 2, sec: 0 }, { x: 1860, y: 250, w: 320, c: 0, sec: 0 }, { x: 2180, y: 250, w: 760, c: 1, sec: 0 }, { x: 3160, y: -80, w: 260, c: 2, sec: 1 }, { x: 3900, y: -110, w: 470, c: 0, sec: 1 }, { x: 5150, y: -520, w: 470, c: 1, sec: 2 }, { x: 5770, y: -1000, w: 460, c: 2, sec: 2 }, { x: 6230, y: -980, w: 780, c: 0, sec: 3 }, { x: 7690, y: -760, w: 660, c: 1, sec: 3 }],
      beams: [{ x: 5500, y: -880, w: 130, h: 22 }],
      presses: [{ x: 440, y: 560, w: 92, drop: 230, per: 2.8, o: 0 }, { x: 660, y: 560, w: 92, drop: 230, per: 2.8, o: 1 }, { x: 880, y: 560, w: 92, drop: 230, per: 2.8, o: 2 }, { x: 5270, y: -520, w: 92, drop: 230, per: 2.5, o: 0 }, { x: 5450, y: -520, w: 92, drop: 230, per: 2.5, o: 1.25 }],
      swings: [{ x: 2020, y: -60, len: 265, amp: 0.95, s: 1.8, o: 0 }, { x: 3680, y: -390, len: 262, amp: 1, s: 1.7, o: 0.6 }, { x: 6420, y: -1290, len: 268, amp: 0.8, s: 2, o: 0 }, { x: 6640, y: -1290, len: 268, amp: 0.8, s: 2, o: 1.1 }, { x: 6860, y: -1290, len: 268, amp: 0.8, s: 2, o: 2.2 }],
      mills: [{ x: 1590, y: 330, r: 150, s: 0.6, n: 5, w: 92 }, { x: 4590, y: -150, r: 150, s: 0.6, n: 5, w: 92 }, { x: 4940, y: -350, r: 150, s: 0.7, n: 5, w: 92 }],
      spit: [{ x: 2600, y: 250, d: -1, per: 2.1, o: 0 }, { x: 4330, y: -110, d: -1, per: 2.4, o: 0 }], vanes: [{ x: 3985, y: -110, gate: { x: 4080, y: -110, w: 26, h: 270 } }],
      movers: [{ x0: 3000, y0: 240, x1: 3000, y1: -90, w: 110, per: 5, o: 0 }, { x0: 5640, y0: -540, x1: 5640, y1: -780, w: 100, per: 4.6, o: 0 }], zips: [z],
      crumbles: [{ x: 3480, y: -90, w: 92 }, { x: 3630, y: -90, w: 92 }, { x: 3775, y: -100, w: 92 }],
      brushes: [{ x: 2120, y: 250, a: 2100, b: 2300, v: 50 }, { x: 5880, y: -1000, a: 5850, b: 5960, v: 60 }, { x: 7860, y: -760, a: 7800, b: 7950, v: 66 }],
      daws: [{ x: 1230, y: 300 }, { x: 4760, y: -520, b: 1 }, { x: 7340, y: -1090, b: 1 }],
      bells: [{ x: 2820, y: 250 }, { x: 4215, y: -110 }, { x: 6080, y: -1000 }, { x: 8110, y: -760, great: true }],
      buns: [{ x: 1010, y: 526 }, { x: 2480, y: 216 }, { x: 5590, y: -554 }, { x: 6970, y: -1014 }],
      ribbons: [...[375, 596, 816].map(x => ({ x, y: 520 })), ...row(1120, 360, 3), ...[0, 1, 2, 3].map(i => ({ x: 1590 + Math.cos(i * 1.57 + 0.8) * 120, y: 270 + Math.sin(i * 1.57 + 0.8) * 90 })), ...row(1930, 210, 2), ...row(2300, 150, 4, 50), ...col(3055, 160, 4), ...row(3220, -120, 3), ...[3526, 3676, 3821].map(x => ({ x, y: -140 })), ...col(4765, -330, 2), ...row(5190, -560, 1), ...row(5405, -560, 1), ...col(5690, -640, 2), ...row(5540, -920, 2), ...[6310, 6530, 6750, 6950].map(x => ({ x, y: -1020 })), ...along(z, 6), ...row(7980, -800, 2)],
      gold: [{ x: 1590, y: 20 }, { x: 3680, y: -245 }, { x: 5545, y: -1045 }],
      signs: [{ x: 250, y: 560, t: ['Wait for the', 'press to rise'] }, { x: 2240, y: 250, t: ['A gust sends', 'rivets back'] }] }); }

  // 5 ------------------------------------------------------------
  T.push({ name: 'Whitecap Pass', kind: 'peaks', say: 'Ice underfoot and wind in the gaps. Let the wind help you, and do not stand still.', done: 'The pass is safe', after: 'On the far side, engines hum inside the clouds. Somebody is making this storm.', end: 9960, storm: [0.1, 0.85], clock: 105, add: [60, 60, 60],
    sea: [[-1e9, 860], [4600, 800], [5400, 480], [6400, -120], [7400, -120], [8200, 0], [1e9, 0]],
    houses: [{ x: -160, y: 560, w: 700, c: 0, sec: 0 }, { x: 620, y: 520, w: 520, c: 1, sec: 0, ice: 1 }, { x: 1240, y: 470, w: 300, c: 2, sec: 0, ice: 1 }, { x: 1540, y: 300, w: 230, c: 0, sec: 0 }, { x: 1960, y: 300, w: 150, c: 1, sec: 0 }, { x: 2290, y: 285, w: 150, c: 2, sec: 0 }, { x: 2620, y: 300, w: 420, c: 0, sec: 0 }, { x: 3140, y: 420, w: 320, c: 1, sec: 1, ice: 1 }, { x: 3540, y: 300, w: 200, c: 2, sec: 1 }, { x: 4720, y: 420, w: 400, c: 0, sec: 1 }, { x: 5440, y: -130, w: 440, c: 1, sec: 2, ice: 1 }, { x: 6190, y: -480, w: 270, c: 2, sec: 2 }, { x: 6910, y: -560, w: 380, c: 0, sec: 2 }, { x: 7370, y: -500, w: 480, c: 1, sec: 3, ice: 1 }, { x: 7950, y: -430, w: 320, c: 2, sec: 3, ice: 1 }, { x: 8390, y: -400, w: 420, c: 0, sec: 3, ice: 1 }, { x: 8930, y: -350, w: 260, c: 1, sec: 3 }, { x: 9320, y: -360, w: 660, c: 2, sec: 3 }],
    beams: [{ x: 5150, y: 280, w: 120, h: 24 }, { x: 5320, y: 150, w: 120, h: 24 }, { x: 5150, y: 15, w: 120, h: 24 }, { x: 700, y: 230, w: 400, h: 60, rock: 1 }],
    icicles: [{ x: 760, y: 290, f: 520 }, { x: 890, y: 290, f: 520 }, { x: 1020, y: 290, f: 520 }, { x: 5215, y: 39, f: 280 }],
    winds: [{ x: 1790, y: -200, w: 820, h: 800, f: -620, on: 1.5, off: 2.1, o: 0 }, { x: 3760, y: -300, w: 960, h: 1000, f: 900 }, { x: 6470, y: -900, w: 420, h: 700, f: -560, on: 1.3, off: 2.4, o: 0 }],
    drafts: [{ x: 5945, y: -760, w: 165, h: 900 }],
    crumbles: [{ x: 6510, y: -490, w: 92 }, { x: 6640, y: -515, w: 92 }, { x: 6770, y: -540, w: 92 }],
    spit: [{ x: 3410, y: 420, d: -1, per: 2.3, o: 0 }, { x: 5830, y: -130, d: -1, per: 2.2, o: 0.5 }],
    brushes: [{ x: 1000, y: 520, a: 830, b: 1090, v: 62 }, { x: 2760, y: 300, a: 2680, b: 2790, v: 62 }, { x: 5600, y: -130, a: 5530, b: 5700, v: 70 }, { x: 9450, y: -360, a: 9400, b: 9540, v: 70 }],
    daws: [{ x: 1700, y: 190 }, { x: 4300, y: 20, b: 1 }, { x: 6400, y: -590 }],
    chase: { x0: 7330, x1: 9260, v: 268, y: -500 },
    bells: [{ x: 2900, y: 300 }, { x: 4930, y: 420 }, { x: 7120, y: -560 }, { x: 9760, y: -360, great: true }],
    buns: [{ x: 1490, y: 436 }, { x: 3600, y: 266 }, { x: 5080, y: 386 }, { x: 6250, y: -514 }],
    ribbons: [...row(300, 520, 3), ...[825, 955, 1085].map(x => ({ x, y: 480 })), ...row(1330, 430, 3), ...arc(1790, 230, 1950, 230, 40, 3), ...arc(2130, 230, 2280, 220, 40, 3), ...arc(3780, 180, 4680, 330, 20, 9), ...row(5190, 240, 1), ...row(5360, 110, 2), ...row(5190, -25, 1), ...col(6027, -180, 4), ...[6556, 6686, 6816].map((x, i) => ({ x, y: -540 - i * 25 })), ...row(7480, -540, 5, 70), ...arc(7860, -540, 7960, -520, 30, 2), ...row(8050, -470, 3, 60), ...row(8480, -440, 4, 70), ...row(9000, -390, 2, 60)],
    gold: [{ x: -110, y: 470 }, { x: 4230, y: 165 }, { x: 6027, y: -650 }],
    signs: [{ x: 1600, y: 300, t: ['Wait for a lull', 'then jump'] }, { x: 3625, y: 300, t: ['Open the kite', 'with the wind'] }, { x: 7215, y: -560, t: ['Run!'] }] });

  // 6 ------------------------------------------------------------
  { const z1 = { x0: 1120, y0: 370, x1: 1810, y1: 590 }, z2 = { x0: 6190, y0: -550, x1: 6920, y1: -330 };
    T.push({ name: 'The Stormworks', kind: 'works', say: 'This is where the storm is made. An old machine is still blowing, because nobody ever told it to stop.', done: 'The Old Bellows is asleep', after: 'It only needed somebody to ring its bell. The sky is clear from the harbor to the high pass, and Pim flies home for breakfast.', end: 8640, storm: [0.8, 1], clock: 120, add: [65, 65, 120],
      sea: [[-1e9, 1000], [3600, 900], [4500, 320], [6900, 180], [1e9, 180]],
      houses: [{ x: -160, y: 560, w: 520, c: 0, sec: 0 }, { x: 860, y: 500, w: 300, c: 1, sec: 0 }, { x: 1780, y: 690, w: 320, c: 2, sec: 0 }, { x: 2680, y: 640, w: 360, c: 0, sec: 0 }, { x: 3440, y: 400, w: 340, c: 1, sec: 1 }, { x: 4050, y: -20, w: 290, c: 2, sec: 1 }, { x: 4770, y: -300, w: 360, c: 0, sec: 1 }, { x: 5650, y: -380, w: 200, c: 1, sec: 2 }, { x: 6010, y: -430, w: 210, c: 2, sec: 2 }, { x: 6880, y: -220, w: 1800, c: 0, sec: 2 }],
      movers: [{ x0: 430, y0: 540, x1: 700, y1: 540, w: 120, per: 5, o: 0 }], zips: [z1, z2], presses: [{ x: 1900, y: 690, w: 92, drop: 230, per: 2.6, o: 0 }],
      vines: [{ x: 2230, y: 390, len: 220, amp: 0.85, s: 1.7, o: 0 }, { x: 2500, y: 370, len: 220, amp: 0.85, s: 1.7, o: 1.2 }],
      mills: [{ x: 3230, y: 540, r: 145, s: 0.7, n: 4, w: 94 }], swings: [{ x: 3590, y: 90, len: 265, amp: 0.9, s: 1.9, o: 0 }],
      spit: [{ x: 3000, y: 640, d: -1, per: 2.3, o: 0 }, { x: 5080, y: -300, d: -1, per: 2.2, o: 0 }], drafts: [{ x: 3830, y: -330, w: 165, h: 1100 }],
      vanes: [{ x: 4170, y: -20, gate: { x: 4260, y: -20, w: 26, h: 270 } }], caps: [{ x: 4400, y: 20, w: 96 }, { x: 4590, y: -110, w: 96 }],
      crumbles: [{ x: 5190, y: -315, w: 92 }, { x: 5340, y: -335, w: 92 }, { x: 5490, y: -355, w: 92 }], winds: [{ x: 5140, y: -800, w: 500, h: 800, f: -480, on: 1.2, off: 2.6, o: 0 }],
      rods: [{ x: 1010, y: 500, per: 3.4, o: 0 }, { x: 5750, y: -380, per: 3.4, o: 0 }, { x: 6110, y: -430, per: 3.4, o: 1.7 }], rodsAfter: -1,
      brushes: [{ x: 2820, y: 640, a: 2740, b: 2800, v: 60 }, { x: 4860, y: -300, a: 4820, b: 4880, v: 60 }, { x: 7000, y: -220, a: 6990, b: 7060, v: 66 }],
      daws: [{ x: 1500, y: 300, b: 1 }, { x: 3950, y: 180, b: 1 }, { x: 5900, y: -540, b: 1 }, { x: 6600, y: -560, b: 1 }],
      boss: { x: 8400, y: -220, x0: 7440, x1: 7330 },
      bells: [{ x: 2920, y: 640 }, { x: 4990, y: -300 }, { x: 7190, y: -220 }, { x: 8260, y: -220, great: true, boss: 1 }],
      buns: [{ x: 1120, y: 466 }, { x: 2060, y: 656 }, { x: 4300, y: -54 }, { x: 7290, y: -254 }],
      ribbons: [...row(200, 520, 3), ...row(520, 480, 3, 60), ...along(z1, 6), ...row(2200, 650, 2, 50), ...row(2480, 640, 2, 50), ...[0, 1, 2].map(i => ({ x: 3230 + (i - 1) * 90, y: 340 + Math.abs(i - 1) * 40 })), ...row(3500, 360, 1), ...row(3680, 360, 2), ...col(3912, 200, 5, 80), ...col(4448, -120, 2), ...col(4638, -250, 2), ...[5236, 5386, 5536].map((x, i) => ({ x, y: -365 - i * 20 })), ...row(5700, -420, 1), ...row(6060, -470, 1), ...along(z2, 6), ...row(7060, -260, 2)],
      gold: [{ x: 1470, y: 380 }, { x: 3230, y: 235 }, { x: 4540, y: -340 }],
      signs: [{ x: 7360, y: -220, t: ['Gust its bell when', 'the hatch opens'] }] }); }

  return T.map((l, i) => ({ ...JSON.parse(JSON.stringify(base)), n: i, ...l }));
})();
if (typeof module !== 'undefined') module.exports = LEVELS;
