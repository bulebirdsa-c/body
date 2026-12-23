/* 운동 동작 그림과 부위 그림을 직접 그리는 부분 (외부 그림 파일을 쓰지 않음) */
(function () {
  const LEN = { torso: 25, ua: 13.5, fa: 13, th: 19.5, sh: 19.5 };
  const NEAR = '#dcdde1', FAR = '#9b9da4', LINE = '#6d6f77', SHORT = '#303138', RED = '#d64a2c';
  const f1 = n => Math.round(n * 10) / 10;

  function ik(a, b, l1, l2, s) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
    const max = l1 + l2 - .2, min = Math.abs(l1 - l2) + .8, ux = dx / d, uy = dy / d;
    d = Math.min(max, Math.max(min, d));
    const e = [a[0] + ux * d, a[1] + uy * d];
    const p = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - p * p));
    return [[a[0] + ux * p - uy * h * s, a[1] + uy * p + ux * h * s], e];
  }
  function limb(a, b, w1, w2, fill) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const mx = a[0] + dx * .35, my = a[1] + dy * .35, wm = Math.max(w1, w2) * 1.1;
    const P = (x, y) => f1(x) + ' ' + f1(y);
    return `<path d="M${P(a[0] + nx * w1, a[1] + ny * w1)}Q${P(mx + nx * wm, my + ny * wm)} ${P(b[0] + nx * w2, b[1] + ny * w2)}A${w2} ${w2} 0 0 1 ${P(b[0] - nx * w2, b[1] - ny * w2)}Q${P(mx - nx * wm, my - ny * wm)} ${P(a[0] - nx * w1, a[1] - ny * w1)}A${w1} ${w1} 0 0 1 ${P(a[0] + nx * w1, a[1] + ny * w1)}Z" fill="${fill}" stroke="${LINE}" stroke-width=".5"/>`;
  }
  // 근육 강조: 두 점 사이 띠 모양
  function belly(a, b, t0, t1, w, off) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const p = [a[0] + dx * t0 + nx * off, a[1] + dy * t0 + ny * off], q = [a[0] + dx * t1 + nx * off, a[1] + dy * t1 + ny * off];
    const c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(L)}" ry="${f1(w)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="${RED}" opacity=".92"/>`;
  }
  const line = (a, b, w, c) => `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const rect = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 1}" fill="${c}"/>`;
  const PAD = '#4b4d57', MET = '#8d9099', DK = '#5a5c66';
  const bench = (x, y, w) => rect(x, y, w, 4, PAD, 2) + rect(x + 4, y + 4, 2.5, 92 - y - 4, MET) + rect(x + w - 7, y + 4, 2.5, 92 - y - 4, MET);
  const seat = (x, y, back) => rect(x - 9, y, 20, 4, PAD, 2) + rect(x - 1, y + 4, 3, 92 - y - 4, MET) + rect(x - 8, 90, 18, 2.4, MET) + (back ? line([x - 8.5, y], [x - 11, y - 26], 3.5, PAD) : '');
  const rack = x => rect(x, 28, 2.6, 64, MET) + rect(x - 5, 90, 13, 2.4, MET);
  const stack = x => rect(x, 8, 2.6, 84, MET) + rect(x - 1, 50, 9, 40, DK) + [56, 62, 68, 74, 80].map(y => rect(x - 1, y, 9, .8, MET)).join('');

  // v: s=옆모습 f=앞모습 b=뒷모습 / hip 골반 / ta 상체 기울기 / h 손 / f 발목 / ab,lb 관절 방향
  // 스미스 머신, 틀, 세워진 등받이
  const smithS = x => rect(x - 1, 4, 2.6, 88, MET) + line([x + 4, 5], [x + 22, 90], 2.6, MET) + line([x, 5], [x + 5, 5], 2.6, MET) + rect(x - 8, 90, 36, 2.4, MET);
  const smithF = () => rect(9, -4, 2.8, 96, MET) + rect(88.2, -4, 2.8, 96, MET) + rect(9, -4, 82, 2.4, MET) + rect(4, 90, 14, 2.4, MET) + rect(82, 90, 14, 2.4, MET) + [8, 20, 32, 44, 56, 68].map(y => rect(87, y, 5, 1, DK)).join('');
  const frameF = () => rect(9, 0, 3, 92, MET) + rect(88, 0, 3, 92, MET) + rect(9, 0, 82, 2.6, MET) + rect(3, 46, 9, 40, DK) + [52, 58, 64, 70, 76].map(y => rect(3, y, 9, .8, MET)).join('') + rect(3, 90, 14, 2.4, MET) + rect(83, 90, 14, 2.4, MET);
  const incl = () => line([42, 71], [61, 52], 5, PAD) + line([51, 62], [58, 90], 3, MET) + line([40, 74], [34, 90], 3, MET) + rect(28, 90, 40, 2.4, MET);
  const plate = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${DK}" stroke="#2c2d33" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="1.8" fill="#c9cbd2"/>`;
  const S = (hip, ta, h, f, o) => Object.assign({ v: 's', hip, ta, h, f, ab: 1, lb: -1 }, o);
  const F = (hipY, h, f, o) => Object.assign({ v: 'f', hipY, h, f, ab: 1, lb: 1 }, o);
  const st = [50, 88], sitF = [68, 88];
  const POSES = {
    neck: [S([48, 50], 0, [50, 50], st, { head: -8 }), S([48, 50], 0, [50, 50], st, { head: 30 })],
    shrug: [F(50, [13, 49], [6, 88]), F(50, [13, 45], [6, 88], { up: 4 })],
    upright: [F(50, [6, 50], [6, 88]), F(50, [6, 29], [6, 88], { ab: 1 })],
    facepull: [S([38, 50], -4, [66, 26], [38, 88], { line: [88, 22] }), S([38, 50], -8, [44, 18], [38, 88], { line: [88, 22], ab: 1 })],
    press: [F(50, [13, 22], [7, 88]), F(50, [12, 2], [7, 88])],
    pressSeat: [F(62, [14, 34], [12, 89], { bg: bench(37, 63, 26) }), F(62, [12, 13], [12, 89], { bg: bench(37, 63, 26) })],
    lateral: [F(50, [13, 50], [6, 88]), F(50, [35, 27], [6, 88])],
    front: [S([48, 50], 0, [52, 51], st), S([48, 50], -3, [74, 25], st)],
    rearfly: [S([38, 50], 68, [62, 66], [44, 88], { ab: -1 }), S([38, 50], 68, [52, 24], [44, 88], { ab: 1 })],
    pecdeck: [F(62, [36, 34], [12, 89], { bg: seat(50, 63) }), F(62, [4, 36], [12, 89], { bg: seat(50, 63) })],
    bench: [S([56, 62], -90, [35, 50], [74, 88], { ab: 1, bg: bench(14, 67, 50) + rack(20) }), S([56, 62], -90, [34, 35], [74, 88], { bg: bench(14, 67, 50) + rack(20) })],
    incline: [S([54, 66], -52, [46, 44], [74, 88], { bg: seat(52, 70) + line([46, 70], [28, 46], 4, PAD) }), S([54, 66], -52, [47, 25], [74, 88], { bg: seat(52, 70) + line([46, 70], [28, 46], 4, PAD) })],
    chestpress: [S([42, 62], -4, [54, 43], [62, 88], { ab: 1, bg: seat(42, 66, 1), line: [80, 43], bar: 1 }), S([42, 62], -4, [68, 42], [62, 88], { bg: seat(42, 66, 1), line: [80, 42], bar: 1 })],
    fly: [S([56, 62], -90, [34, 34], [74, 88], { bg: bench(14, 67, 50) }), S([56, 62], -90, [42, 74], [74, 88], { bg: bench(14, 67, 50) })],
    crossover: [F(50, [34, 18], [8, 88], { bg: stack(6) + stack(88), lines: [10, 90, 10] }), F(50, [5, 45], [8, 88], { bg: stack(6) + stack(88), lines: [10, 90, 10] })],
    pushup: [S([54, 67], 76, [78, 90], [18, 87], { ab: 1, prone: 1 }), S([54, 80], 88, [76, 90], [18, 87], { ab: 1, prone: 1 })],
    dips: [S([48, 48], 6, [52, 48], [40, 82], { bg: rect(30, 48, 40, 2.6, MET) + rect(32, 50, 2.6, 42, MET) + rect(66, 50, 2.6, 42, MET) }), S([44, 61], 22, [54, 48], [32, 90], { ab: 1, bg: rect(30, 48, 40, 2.6, MET) + rect(32, 50, 2.6, 42, MET) + rect(66, 50, 2.6, 42, MET) })],
    pullover: [S([56, 62], -90, [32, 36], [74, 88], { bg: bench(14, 67, 50) }), S([56, 62], -90, [6, 56], [74, 88], { bg: bench(14, 67, 50) })],
    pulldown: [F(68, [20, 18], [12, 90], { v: 'b', bg: stack(47) + rect(30, 5, 40, 2, MET), ab: 1, seat: 1 }), F(68, [20, 38], [12, 90], { v: 'b', bg: stack(47), ab: -1, seat: 1 })],
    pullup: [F(58, [17, 8], [4, 95], { v: 'b', bg: rect(14, 6, 72, 2.4, MET) + rect(14, 6, 2.6, 88, MET) + rect(83.4, 6, 2.6, 88, MET), ab: 1 }), F(41, [17, 8], [4, 78], { v: 'b', bg: rect(14, 6, 72, 2.4, MET) + rect(14, 6, 2.6, 88, MET) + rect(83.4, 6, 2.6, 88, MET), ab: -1 })],
    hang: [F(58, [14, 8], [4, 95], { v: 'b', bg: rect(14, 6, 72, 2.4, MET) + rect(14, 6, 2.6, 88, MET) + rect(83.4, 6, 2.6, 88, MET) })],
    bentrow: [S([38, 50], 62, [61, 64], [44, 88], { ab: -1 }), S([38, 50], 58, [50, 50], [44, 88], { ab: 1 })],
    seatrow: [S([36, 66], 14, [66, 52], [70, 78], { bg: bench(18, 70, 34) + stack(84), line: [84, 56] }), S([36, 66], -6, [44, 56], [70, 78], { ab: 1, bg: bench(18, 70, 34) + stack(84), line: [84, 56] })],
    highrow: [S([36, 66], 6, [62, 26], [58, 88], { bg: seat(36, 70) + stack(84), line: [84, 12] }), S([36, 66], -8, [44, 46], [58, 88], { ab: 1, bg: seat(36, 70) + stack(84), line: [84, 12] })],
    inverted: [S([48, 72], -72, [30, 38], [86, 88], { bg: rack(28) }), S([46, 60], -66, [30, 38], [86, 86], { ab: 1, bg: rack(28) })],
    deadlift: [S([36, 62], 52, [54, 72], [48, 88], { ab: -1 }), S([48, 50], 0, [51, 51], st)],
    rdl: [S([34, 51], 70, [56, 68], [46, 88], { ab: -1 }), S([48, 50], 0, [51, 51], st)],
    pushdown: [S([40, 50], 5, [57, 34], [40, 88], { ab: 1, bg: stack(76), line: [72, 10] }), S([40, 50], 5, [52, 51], [40, 88], { ab: 1, bg: stack(76), line: [72, 10] })],
    overext: [S([48, 52], 0, [40, 14], [50, 90], { ab: -1 }), S([48, 52], 0, [49, 2], [50, 90], { ab: -1 })],
    skull: [S([56, 62], -90, [16, 48], [74, 88], { ab: -1, bg: bench(14, 67, 50) }), S([56, 62], -90, [28, 35], [74, 88], { bg: bench(14, 67, 50) })],
    kickback: [S([38, 50], 66, [54, 56], [44, 88], { ab: 1 }), S([38, 50], 66, [36, 42], [44, 88], { ab: 1 })],
    benchdip: [S([46, 66], 0, [36, 62], [76, 88], { ab: 1, bg: bench(8, 62, 30) }), S([48, 78], 0, [36, 62], [78, 88], { ab: 1, bg: bench(8, 62, 30) })],
    curl: [S([48, 50], 0, [53, 51], st, { ab: 1 }), S([48, 50], -2, [59, 27], st, { ab: 1 })],
    preacher: [S([36, 64], 14, [66, 56], [54, 88], { ab: 1, bg: seat(36, 68) + line([49, 50], [60, 62], 5, PAD) + rect(56, 62, 2.6, 30, MET) }), S([36, 64], 14, [58, 32], [54, 88], { ab: 1, bg: seat(36, 68) + line([49, 50], [60, 62], 5, PAD) + rect(56, 62, 2.6, 30, MET) })],
    wrist: [S([36, 62], 30, [64, 60], [58, 88], { ab: 1, bg: bench(18, 66, 30) }), S([36, 62], 30, [64, 55], [58, 88], { ab: 1, bg: bench(18, 66, 30) })],
    crunch: [S([52, 84], -84, [18, 78], [80, 88], { ab: -1, bg: rect(10, 91, 80, 2, PAD) }), S([52, 84], -46, [30, 54], [80, 88], { ab: -1, bg: rect(10, 91, 80, 2, PAD) })],
    crunchcable: [S([44, 66], 14, [58, 30], [24, 88], { lb: 1, ab: 1, knee: 1, bg: stack(80), line: [76, 8] }), S([42, 68], 66, [68, 66], [24, 88], { lb: 1, ab: -1, knee: 1, bg: stack(80), line: [76, 8] })],
    legraise: [S([46, 84], -90, [44, 87], [86, 86], { bg: rect(8, 90, 84, 2, PAD) }), S([46, 84], -90, [44, 87], [56, 46], { bg: rect(8, 90, 84, 2, PAD) })],
    hanglift: [S([48, 57], 0, [50, 6], [49, 96], { bg: rect(30, 4, 40, 2.6, MET) }), S([46, 57], -4, [50, 6], [84, 50], { bg: rect(30, 4, 40, 2.6, MET) })],
    twist: [S([42, 80], -28, [54, 64], [76, 78], { ab: 1 }), S([42, 80], -28, [34, 74], [76, 78], { ab: 1 })],
    plank: [S([50, 76], 80, [84, 90], [12, 87], { ab: 1, prone: 1 })],
    rollout: [S([40, 66], 48, [64, 74], [18, 88], { lb: 1, knee: 1, wheel: 1 }), S([44, 74], 78, [90, 82], [20, 89], { lb: 1, knee: 1, wheel: 1 })],
    climber: [S([50, 62], 72, [76, 90], [16, 87], { prone: 1, f2: [58, 84] }), S([50, 62], 72, [76, 90], [58, 84], { prone: 1, f2: [16, 87] })],
    backext: [S([48, 52], 128, [60, 74], [18, 76], { ab: 1, bg: line([48, 58], [36, 90], 3, MET) + rect(26, 90, 34, 2.4, MET) + line([42, 57], [52, 60], 5, PAD) }), S([48, 52], 66, [66, 50], [18, 76], { ab: 1, bg: line([48, 58], [36, 90], 3, MET) + rect(26, 90, 34, 2.4, MET) + line([42, 57], [52, 60], 5, PAD) })],
    goodmorning: [S([48, 50], 0, [42, 28], st, { ab: -1, bar: 'neck' }), S([36, 51], 72, [58, 34], [46, 88], { ab: 1, bar: 'neck' })],
    superman: [S([45, 80], 86, [92, 80], [7, 82], { prone: 1, bg: rect(6, 90, 88, 2, PAD) }), S([45, 82], 70, [92, 62], [9, 68], { prone: 1, bg: rect(6, 90, 88, 2, PAD) })],
    hipthrust: [S([48, 80], -50, [50, 76], [72, 88], { bar: 'hip', bg: bench(4, 66, 26) }), S([52, 64], -88, [54, 60], [72, 88], { bar: 'hip', bg: bench(4, 66, 26) })],
    hipkick: [S([46, 50], 16, [70, 40], [46, 88], { bg: rack(72) }), S([46, 50], 26, [70, 40], [16, 74], { f2: [46, 88], bg: rack(72) })],
    donkey: [S([44, 66], 78, [68, 90], [24, 88], { lb: 1, knee: 1, prone: 1 }), S([44, 66], 78, [68, 90], [20, 44], { prone: 1, f2: [24, 88], f2b: 1 })],
    abduct: [F(62, [12, 60], [7, 90], { bg: seat(50, 65) }), F(62, [12, 60], [26, 88], { bg: seat(50, 65) })],
    swing: [S([36, 56], 58, [40, 64], [46, 88], { ab: 1 }), S([48, 50], -4, [74, 28], st)],
    squat: [S([48, 50], 4, [42, 27], st, { ab: -1, bar: 'neck' }), S([32, 70], 40, [40, 46], [46, 88], { ab: -1, bar: 'neck' })],
    frontsquat: [S([48, 50], 0, [56, 26], st, { ab: 1 }), S([33, 70], 24, [54, 46], [46, 88], { ab: 1 })],
    hack: [S([44, 52], -24, [36, 32], [62, 86], { ab: 1, bg: line([24, 20], [50, 76], 4, PAD) + line([52, 92], [76, 82], 3, MET) }), S([52, 72], -24, [44, 52], [64, 86], { ab: 1, bg: line([24, 20], [60, 92], 4, PAD) + line([52, 92], [76, 82], 3, MET) })],
    legpress: [S([36, 74], -46, [38, 72], [62, 54], { bg: line([14, 54], [36, 80], 4, PAD) + line([62, 40], [74, 60], 4, MET) + rect(24, 88, 60, 2.4, MET) }), S([36, 74], -46, [38, 72], [70, 46], { bg: line([14, 54], [36, 80], 4, PAD) + line([72, 32], [84, 52], 4, MET) + rect(24, 88, 60, 2.4, MET) })],
    legext: [S([38, 62], -8, [40, 64], [56, 82], { bg: seat(38, 66, 1) }), S([38, 62], -8, [40, 64], [77, 58], { bg: seat(38, 66, 1) })],
    legcurl: [S([48, 62], 90, [78, 74], [10, 62], { prone: 1, lb: 1, bg: bench(24, 67, 56) }), S([48, 62], 90, [78, 74], [28, 43], { prone: 1, lb: 1, bg: bench(24, 67, 56) })],
    lunge: [S([48, 50], 0, [50, 51], [54, 88], { f2: [42, 88] }), S([48, 66], 2, [50, 66], [64, 88], { f2: [22, 86] })],
    stepup: [S([40, 52], 8, [42, 52], [58, 72], { f2: [36, 90], bg: rect(48, 75, 32, 17, PAD, 2) }), S([56, 36], 2, [58, 36], [58, 72], { f2: [48, 70], bg: rect(48, 75, 32, 17, PAD, 2) })],
    wallsit: [S([34, 66], 0, [48, 62], [54, 88], { bg: rect(22, 10, 4, 82, PAD) })],
    calf: [S([48, 50], 0, [50, 51], st), S([48, 45], 0, [50, 46], [50, 83], { tip: 1 })],
    calfseat: [S([36, 62], 4, [54, 60], [56, 86], { bg: seat(36, 66) }), S([36, 62], 4, [54, 56], [55, 81], { tip: 1, bg: seat(36, 66) })],
    run: [S([46, 52], 10, [64, 40], [66, 80], { ab: 1, f2: [20, 72], h2: [36, 48] }), S([46, 52], 10, [36, 48], [20, 72], { ab: 1, f2: [66, 80], h2: [64, 40] })],
    walk: [S([48, 51], 2, [58, 48], [60, 87], { ab: 1, f2: [36, 86], h2: [40, 50] }), S([48, 51], 2, [40, 50], [36, 86], { ab: 1, f2: [60, 87], h2: [58, 48] })],
    bike: [S([38, 46], 36, [70, 38], [56, 80], { f2: [48, 70], bg: bike() }), S([38, 46], 36, [70, 38], [48, 70], { f2: [56, 80], bg: bike() })],
    rower: [S([38, 74], 26, [66, 58], [66, 82], { bg: rect(14, 84, 74, 3, MET), line: [88, 64] }), S([28, 74], -14, [38, 60], [66, 82], { ab: 1, bg: rect(14, 84, 74, 3, MET), line: [88, 64] })],
    jump: [F(50, [22, 44], [4, 88], { rope: 1 }), F(44, [22, 38], [4, 80], { rope: 1 })],
    burpee: [S([54, 67], 76, [78, 90], [18, 87], { prone: 1 }), S([48, 42], 0, [52, -6], [49, 80], { tip: 1 })],
    jack: [F(50, [13, 50], [5, 88]), F(48, [22, 4], [20, 86])],
    stretch: [S([34, 82], 10, [56, 78], [76, 86], { ab: 1 }), S([34, 82], 58, [74, 82], [76, 86], { ab: 1 })],
    /* 캡처에 나온 동작 */
    neckraise: [S([58, 62], -90, [17, 58], [76, 88], { ab: 1, head: -34, bg: bench(28, 67, 40) }), S([58, 62], -90, [19, 44], [76, 88], { ab: 1, head: 34, bg: bench(28, 67, 40) })],
    neckside: [S([56, 62], -90, [20, 58], [95, 63], { ab: -1, h2: [52, 55], head: -26, bg: bench(26, 67, 60) }), S([56, 62], -90, [20, 46], [95, 63], { ab: -1, h2: [52, 55], head: 26, bg: bench(26, 67, 60) })],
    yinc: [S([36, 64], 45, [58, 72], [26, 89], { ab: -1, bg: incl() }), S([36, 64], 45, [73, 26], [26, 89], { h2: [80, 32], bg: incl() })],
    yincbody: [S([36, 64], 48, [60, 72], [7, 88], { ab: -1, prone: 1, bg: incl() }), S([36, 64], 48, [75, 28], [7, 88], { h2: [81, 34], prone: 1, bg: incl() })],
    ystand: [S([42, 56], 16, [56, 56], [48, 88], { ab: -1 }), S([42, 56], 6, [56, 6], [48, 88], { h2: [62, 9] })],
    yprone: [S([50, 74], 88, [98, 78], [11, 74], { prone: 1, h2: [92, 86] }), S([50, 74], 80, [97, 58], [11, 72], { prone: 1, h2: [97, 74] })],
    tinc: [S([36, 64], 45, [58, 72], [26, 89], { ab: -1, bg: incl() }), S([36, 64], 45, [42, 24], [26, 89], { ab: 1, h2: [79, 50], bg: incl() })],
    wallslide: [F(50, [16, 19], [5, 88], { v: 'b', bg: rect(18, -5, 64, 97, '#7e8087', 0) }), F(50, [14, 1], [5, 88], { v: 'b', bg: rect(18, -5, 64, 97, '#7e8087', 0) })],
    shrugcable: [F(50, [11, 51], [6, 88], { v: 'b', bg: stack(47) }), F(50, [11, 47], [6, 88], { v: 'b', up: 4, bg: stack(47) })],
    scapdip: [S([46, 63], 0, [36, 64], [74, 88], { ab: 1, bg: bench(6, 66, 34) }), S([46, 68], 0, [36, 64], [75, 88], { ab: 1, bg: bench(6, 66, 34) })],
    pressMach: [F(62, [16, 32], [12, 89], { bg: frameF() + bench(37, 63, 26) }), F(62, [13, 13], [12, 89], { bg: frameF() + bench(37, 63, 26) })],
    pressSmith: [F(62, [16, 32], [12, 89], { bg: smithF() + bench(37, 63, 26) }), F(62, [14, 13], [12, 89], { bg: smithF() + bench(37, 63, 26) })],
    pressAlt: [F(50, [15, 21], [7, 88]), F(50, [12, 2], [7, 88], { h2: [15, 21] })],
    pressOne: [F(50, [15, 21], [7, 88], { h2: [10, 48] }), F(50, [12, 2], [7, 88], { h2: [10, 48] })],
    latBent: [S([40, 50], 66, [56, 66], [46, 88], { ab: -1, h2: [50, 62], bg: stack(12), line: [18, 84] }), S([40, 50], 66, [50, 20], [46, 88], { h2: [50, 62], ab2: -1, bg: stack(12), line: [18, 84] })],
    latMach: [F(62, [14, 46], [12, 89], { bg: frameF() + seat(50, 63) }), F(62, [31, 33], [12, 89], { ab: -1, bg: frameF() + seat(50, 63) })],
    latLean: [F(50, [13, 50], [5, 88], { h2: [26, 38], rot: 13, bg: rect(35, 4, 2.8, 88, MET) + rect(8, 4, 2.8, 88, MET) + rect(8, 4, 29, 2.4, MET) + rect(4, 90, 38, 2.4, MET) }), F(50, [35, 27], [5, 88], { h2: [26, 38], rot: 13, bg: rect(35, 4, 2.8, 88, MET) + rect(8, 4, 2.8, 88, MET) + rect(8, 4, 29, 2.4, MET) + rect(4, 90, 38, 2.4, MET) })],
    latLeanCable: [F(50, [2, 50], [5, 88], { h2: [26, 38], rot: 13, cab: [30, 88], bg: stack(30) }), F(50, [35, 27], [5, 88], { h2: [26, 38], rot: 13, cab: [30, 88], bg: stack(30) })],
    latBand: [F(50, [13, 50], [6, 88], { lines: [46, 54, 90] }), F(50, [35, 26], [6, 88], { lines: [46, 54, 90] })],
    latCable: [F(50, [0, 49], [14, 88], { h2: [12, 47], cab: [28, 90] }), F(50, [35, 25], [14, 88], { h2: [12, 47], cab: [28, 90] })],
    frontBand: [S([46, 50], 0, [50, 51], [46, 88], { line: [52, 90] }), S([46, 50], -4, [63, 5], [46, 88], { line: [52, 90] })],
    frontCable: [S([48, 50], 0, [52, 51], st, { h2: [45, 50], line: [12, 86] }), S([48, 50], -3, [74, 25], st, { h2: [45, 50], line: [12, 86] })],
    flyMach: [F(62, [7, 40], [12, 89], { v: 'b', bg: frameF(), ab: -1, seat: 1 }), F(62, [35, 37], [12, 89], { v: 'b', bg: frameF(), seat: 1 })],
    flyCable: [F(50, [7, 26], [6, 88], { v: 'b', ab: -1, lines: [84, 16, -4] }), F(50, [35, 21], [6, 88], { v: 'b', lines: [84, 16, -4] })],
    flyBand: [F(50, [7, 28], [6, 88], { v: 'b', ab: -1, lines: [94, 94, 26] }), F(50, [35, 26], [6, 88], { v: 'b', lines: [94, 94, 26] })],
    uprightBack: [F(50, [7, 50], [6, 88], { v: 'b' }), F(50, [7, 30], [6, 88], { v: 'b' })],
    uprightOne: [F(50, [12, 50], [6, 88]), F(50, [10, 32], [6, 88], { h2: [13, 50] })],
    uprightCable: [F(50, [7, 50], [6, 88], { v: 'b', bg: stack(47) }), F(50, [7, 30], [6, 88], { v: 'b', bg: stack(47) })],
    faceBent: [S([38, 50], 66, [62, 66], [44, 88], { ab: -1 }), S([38, 50], 66, [66, 46], [44, 88], { ab: 1 })],
    plateRot: [S([46, 50], 0, [66, 31], [46, 88], { ab: 1 }), S([46, 50], 0, [66, 22], [46, 88], { ab: -1 })],
    arnold: [F(62, [7, 38], [12, 89], { bg: bench(37, 63, 26) }), F(62, [10, 13], [12, 89], { bg: bench(37, 63, 26) })],
    benchNeck: [S([56, 62], -90, [28, 51], [74, 88], { ab: 1, bg: bench(14, 67, 50) + rack(16) }), S([56, 62], -90, [29, 35], [74, 88], { bg: bench(14, 67, 50) + rack(16) })],
    benchSmith: [S([56, 62], -90, [34, 50], [74, 88], { ab: 1, bg: bench(14, 67, 50) + smithS(34) }), S([56, 62], -90, [34, 35], [74, 88], { bg: bench(14, 67, 50) + smithS(34) })],
    incSmith: [S([54, 66], -52, [46, 42], [74, 88], { bg: smithS(46) + seat(52, 70) + line([46, 70], [28, 46], 4, PAD) }), S([54, 66], -52, [46, 25], [74, 88], { bg: smithS(46) + seat(52, 70) + line([46, 70], [28, 46], 4, PAD) })],
    benchDb: [S([56, 62], -90, [35, 50], [74, 88], { ab: 1, bg: bench(14, 67, 50) }), S([56, 62], -90, [34, 35], [74, 88], { bg: bench(14, 67, 50) })],
    chestMach: [S([44, 62], -6, [54, 43], [64, 88], { ab: 1, bg: stack(8) + seat(44, 66, 1) + line([10, 9], [62, 9], 2.6, MET) + line([62, 9], [56, 42], 2.4, MET) }), S([44, 62], -6, [68, 41], [64, 88], { bg: stack(8) + seat(44, 66, 1) + line([10, 9], [62, 9], 2.6, MET) + line([62, 9], [69, 40], 2.4, MET) })],
    chestInc: [S([50, 66], -34, [54, 42], [70, 88], { ab: 1, bg: stack(8) + seat(48, 70) + line([44, 70], [28, 44], 4, PAD) + line([12, 12], [58, 30], 2.6, MET) + line([58, 30], [55, 42], 2.4, MET) }), S([50, 66], -34, [56, 28], [70, 88], { bg: stack(8) + seat(48, 70) + line([44, 70], [28, 44], 4, PAD) + line([12, 12], [58, 16], 2.6, MET) + line([58, 16], [57, 28], 2.4, MET) })],
    chestCable: [S([44, 62], -4, [54, 43], [64, 88], { ab: 1, bg: stack(12) + seat(44, 66, 1), line: [20, 40] }), S([44, 62], -4, [70, 41], [64, 88], { bg: stack(12) + seat(44, 66, 1), line: [20, 40] })],
    pulldownMach: [F(68, [15, 19], [12, 90], { v: 'b', bg: frameF() + plate(88, 14, 8), seat: 1 }), F(68, [17, 40], [12, 90], { v: 'b', bg: frameF() + plate(88, 26, 8), ab: -1, seat: 1 })],
    pulldownV: [F(68, [3, 18], [12, 90], { v: 'b', bg: stack(47), seat: 1 }), F(68, [4, 42], [12, 90], { v: 'b', bg: stack(47), ab: -1, seat: 1 })],
    sumo: [F(70, [6, 73], [22, 88]), F(50, [6, 51], [17, 88])],
    deadSmith: [S([36, 62], 52, [52, 72], [48, 88], { ab: -1, bg: smithS(52) }), S([48, 50], 0, [52, 51], st, { bg: smithS(52) })],
    deadKb: [S([35, 63], 50, [51, 73], [48, 88], { ab: -1 }), S([48, 50], 0, [51, 50], st)],
    rowMach: [S([36, 66], 4, [66, 44], [58, 88], { bg: seat(36, 70) + stack(86) + line([50, 42], [50, 60], 4.5, PAD) + line([50, 58], [62, 90], 2.6, MET) + line([67, 44], [86, 70], 2.4, MET) }), S([36, 66], -2, [46, 50], [58, 88], { ab: 1, bg: seat(36, 70) + stack(86) + line([50, 42], [50, 60], 4.5, PAD) + line([50, 58], [62, 90], 2.6, MET) + line([47, 50], [86, 70], 2.4, MET) })],
    rowT: [S([38, 54], 62, [62, 68], [14, 84], { ab: -1, prone: 1, bg: line([40, 62], [62, 50], 5, PAD) + line([50, 57], [44, 90], 3, MET) + rect(8, 90, 82, 2.4, MET) + line([62, 68], [90, 88], 2.4, MET) }), S([38, 54], 62, [56, 53], [14, 84], { ab: 1, prone: 1, bg: line([40, 62], [62, 50], 5, PAD) + line([50, 57], [44, 90], 3, MET) + rect(8, 90, 82, 2.4, MET) + line([56, 53], [90, 88], 2.4, MET) })],
    rowStand: [S([38, 50], 4, [66, 34], [38, 88], { bg: stack(84), line: [84, 34] }), S([38, 50], -6, [46, 36], [38, 88], { ab: 1, bg: stack(84), line: [84, 34] })],
    latPush: [S([42, 50], 4, [69, 22], [42, 88], { line: [80, -4] }), S([42, 50], 4, [54, 50], [42, 88], { line: [80, -4] })],
    armPull: [S([32, 53], 36, [71, 22], [40, 88], { bg: stack(86), line: [86, 8] }), S([34, 52], 26, [55, 53], [40, 88], { bg: stack(86), line: [86, 8] })],
    pushdownWide: [S([38, 50], 12, [56, 32], [38, 88], { ab: 1, bg: stack(76), line: [72, 10] }), S([38, 50], 12, [54, 51], [38, 88], { ab: 1, bg: stack(76), line: [72, 10] })],
    curlF: [F(50, [12, 51], [6, 88]), F(50, [15, 28], [6, 88])],
    curlSeat: [F(62, [17, 64], [12, 89], { bg: bench(37, 63, 26) }), F(62, [15, 40], [12, 89], { bg: bench(37, 63, 26) })],
    birddog: [S([42, 62], 80, [93, 54], [4, 60], { prone: 1, h2: [66, 88], f2: [24, 87], f2b: 1 }), S([42, 64], 80, [66, 88], [24, 87], { lb: 1, knee: 1, prone: 1 })],
    squatLow: [S([48, 50], 6, [42, 29], [48, 88], { ab: -1, bar: 'neck' }), S([30, 70], 48, [42, 50], [46, 88], { ab: -1, bar: 'neck' })],
    squatSmith: [S([48, 50], 4, [42, 27], st, { ab: -1, bar: 'neck', bg: smithS(46) }), S([32, 70], 40, [40, 46], [46, 88], { ab: -1, bar: 'neck', bg: smithS(46) })],
    squatV: [S([33, 70], 20, [52, 46], [48, 86], { ab: 1, bg: stack(8) + line([44, 46], [88, 74], 3, MET) + line([88, 74], [88, 90], 3, MET) + rect(34, 89, 58, 4, PAD) }), S([47, 48], 2, [56, 24], [48, 86], { ab: 1, bg: stack(8) + line([48, 22], [88, 74], 3, MET) + line([88, 74], [88, 90], 3, MET) + rect(34, 89, 58, 4, PAD) })],
    legpressH: [S([34, 70], -30, [32, 72], [60, 54], { bg: line([14, 50], [30, 78], 4.5, PAD) + line([66, 42], [66, 64], 4, MET) + rect(12, 82, 76, 3, MET) + line([66, 62], [70, 82], 3, MET) }), S([26, 70], -30, [24, 72], [62, 56], { bg: line([6, 50], [22, 78], 4.5, PAD) + line([67, 44], [67, 66], 4, MET) + rect(12, 82, 76, 3, MET) + line([67, 62], [70, 82], 3, MET) })],
    legextMach: [S([40, 62], -10, [42, 64], [58, 82], { bg: stack(10) + seat(40, 66, 1) + line([50, 70], [60, 80], 2.6, MET) }), S([40, 62], -10, [42, 64], [79, 58], { bg: stack(10) + seat(40, 66, 1) + line([50, 70], [79, 63], 2.6, MET) })],
    legcurlMach: [S([48, 62], 90, [78, 74], [10, 62], { prone: 1, lb: 1, bg: stack(46) + bench(24, 67, 56) + line([26, 69], [12, 67], 2.6, MET) }), S([48, 62], 90, [78, 74], [28, 43], { prone: 1, lb: 1, bg: stack(46) + bench(24, 67, 56) + line([26, 69], [24, 44], 2.6, MET) })],
    calfMach: [S([46, 48], 0, [56, 26], [46, 85], { ab: 1, bg: stack(76) + line([40, 20], [80, 12], 3, MET) + rect(38, 89, 26, 4, PAD) }), S([46, 43], 0, [56, 21], [47, 80], { ab: 1, tip: 1, bg: stack(76) + line([40, 15], [80, 10], 3, MET) + rect(38, 89, 26, 4, PAD) })],
    calfSmith: [S([48, 48], 2, [42, 25], [48, 86], { ab: -1, bar: 'neck', bg: smithS(45) + rect(42, 90, 16, 4, PAD) }), S([48, 43], 2, [42, 20], [49, 81], { ab: -1, bar: 'neck', tip: 1, bg: smithS(45) + rect(42, 90, 16, 4, PAD) })],
    calfPlate: [S([36, 62], 4, [54, 56], [56, 86], { bg: seat(36, 66) + line([52, 58], [84, 66], 3, MET) + plate(86, 66, 9) }), S([36, 62], 4, [54, 52], [55, 81], { tip: 1, bg: seat(36, 66) + line([52, 54], [84, 58], 3, MET) + plate(86, 58, 9) })],
    swingOne: [S([36, 56], 58, [42, 64], [46, 88], { ab: 1, h2: [56, 62] }), S([48, 50], -4, [74, 28], st, { h2: [46, 50] })],
    kneecircle: [F(50, [10, 46], [4, 88]), F(56, [10, 52], [4, 88], { kn: 1 })],
    backrot: [S([38, 68], 66, [66, 88], [18, 88], { lb: 1, knee: 1, prone: 1 }), S([38, 68], 56, [58, 28], [18, 88], { lb: 1, knee: 1, prone: 1, h2: [64, 82] })]
  };
  const ring = (x, y, r, c, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`, ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b9bbc3" stroke="${LINE}" stroke-width=".6"/>`, steps = d => `<path d="${d}" fill="#7e8087" stroke="${LINE}" stroke-width=".6"/>`;
  const roman = () => line([20, 90], [47, 62], 3, MET) + line([47, 62], [58, 90], 3, MET) + rect(12, 90, 54, 2.4, MET) + line([44, 66], [53, 57], 5, PAD) + plate(17, 86, 3.2);
  const cyc = () => rect(32, 49, 15, 3.6, PAD, 2) + line([39, 52], [47, 80], 2.8, MET) + line([47, 80], [66, 32], 2.8, MET) + line([60, 33], [68, 31], 2.4, MET) + ring(64, 78, 11, DK, 5) + line([49, 72], [64, 78], 2, MET) + rect(30, 90, 50, 2.4, MET);
  const rowM = () => rect(12, 84, 62, 3, MET) + rect(16, 86, 2.6, 6, MET) + line([72, 85], [80, 90], 2.6, MET) + ring(86, 70, 9, MET, 3) + line([74, 84], [84, 74], 3, MET);
  const mill = () => steps('M22 92V89H36V77H49V65H62V53H78V92Z') + line([72, 53], [67, 28], 2.8, MET) + rect(61, 24, 11, 6, DK, 2) + line([66, 36], [34, 70], 1.8, MET);
  const tread = () => rect(6, 80, 78, 5, DK, 2) + rect(8, 85, 4, 6, MET) + rect(74, 85, 6, 6, MET) + line([78, 81], [71, 40], 3, MET) + line([72, 42], [61, 45], 2.4, MET) + rect(64, 34, 12, 5, DK, 2);
  const stair = () => steps('M44 92V80H58V68H72V56H94V92Z');
  const flat = () => rect(8, 90, 84, 2, PAD), incR = () => line([47, 55], [73, 67], 5, PAD) + line([73, 68], [94, 68], 5, PAD) + line([58, 62], [62, 90], 3, MET) + line([88, 70], [90, 90], 3, MET) + rect(54, 90, 40, 2.4, MET);
  const gr = w => line([61, 41], [61 - w, 29], 1.8, '#c9cbd2') + line([61, 41], [61 + w, 29], 1.8, '#c9cbd2'), roll = y => line([71, 27], [71, y], 1.2, MET) + plate(71, y, 8);
  Object.assign(POSES, {
    gripper: [S([46, 50], 0, [61, 41], [46, 88], { ab: 1, h2: [49, 50], bg: gr(5) }), S([46, 50], 0, [61, 41], [46, 88], { ab: 1, h2: [49, 50], bg: gr(1.6) })],
    wristRoll: [S([44, 50], 0, [71, 27], [44, 88], { ab: 1, bg: roll(66) }), S([44, 50], 0, [71, 27], [44, 88], { ab: 1, bg: roll(47) })],
    bextRoman: [S([46, 54], 104, [62, 68], [18, 82], { ab: 1, prone: 1, bg: roman() }), S([46, 54], 42, [64, 46], [18, 82], { ab: 1, prone: 1, bg: roman() })],
    bextBall: [S([40, 68], 62, [64, 64], [14, 88], { ab: 1, lb: 1, knee: 1, prone: 1, bg: ball(62, 77, 14) }), S([40, 68], 34, [62, 58], [14, 88], { ab: 1, lb: 1, knee: 1, prone: 1, bg: ball(62, 77, 14) })],
    revIncl: [S([44, 46], 115, [66, 78], [24, 78], { prone: 1, bg: incR() }), S([44, 46], 115, [66, 78], [8, 31], { prone: 1, bg: incR() })],
    revBench: [S([44, 60], 90, [66, 80], [22, 86], { prone: 1, lb: 1, knee: 1, bg: bench(44, 66, 50) }), S([44, 60], 90, [66, 80], [20, 39], { prone: 1, bg: bench(44, 66, 50) })],
    bridge: [S([48, 83], -88, [46, 88], [76, 87], { bg: flat() }), S([50, 70], -114, [48, 88], [76, 87], { bg: flat() })],
    cycle: [S([40, 45], 8, [62, 33], [52, 79], { f2: [45, 65], bg: cyc() }), S([40, 45], 8, [62, 33], [45, 65], { f2: [52, 79], bg: cyc() })],
    rowerM: [S([42, 74], 26, [70, 60], [68, 80], { bg: rowM(), line: [86, 64] }), S([30, 74], -14, [40, 60], [68, 80], { ab: 1, bg: rowM(), line: [86, 64] })],
    stepmill: [S([42, 39], 8, [63, 34], [42, 73], { f2: [54, 61], bg: mill() }), S([42, 39], 8, [63, 34], [54, 61], { f2: [42, 73], bg: mill() })],
    treadmill: [S([40, 47], 10, [58, 35], [58, 75], { ab: 1, f2: [14, 67], h2: [30, 43], bg: tread() }), S([40, 47], 10, [30, 43], [14, 67], { ab: 1, f2: [58, 75], h2: [58, 35], bg: tread() })],
    stairs: [S([24, 50], 2, [28, 51], [24, 88], { ab: 1, bg: stair() }), S([50, 40], 8, [62, 34], [62, 64], { ab: 1, f2: [47, 76], h2: [42, 38], bg: stair() })]
  });
  function bike() {
    const w = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${MET}" stroke-width="2"/>`;
    return w(24, 78) + w(78, 78) + line([24, 78], [52, 76], 2, MET) + line([52, 76], [36, 52], 2, MET) + line([36, 54], [70, 48], 2, MET) + line([52, 76], [70, 48], 2, MET) + line([78, 78], [69, 40], 2, MET) + rect(30, 49, 13, 3.4, PAD, 2);
  }

  function gear(hand, eq, front, other) {
    const [x, y] = hand;
    if (eq === 'none') return '';
    if (front) {
      const o = other, one = p => rect(f1(p[0] - 5), f1(p[1] - 3), 3, 6, DK) + rect(f1(p[0] + 2), f1(p[1] - 3), 3, 6, DK) + rect(f1(p[0] - 3), f1(p[1] - 1), 6, 2, MET);
      if (eq === 'db1') return one(hand);
      if (eq === 'grip') return [hand, o].map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.4" fill="${MET}"/>`).join('');
      if (eq === 'ez') return `<path d="M24 ${f1(y)}H76" stroke="${MET}" stroke-width="1.8"/>` + [26, 71].map(px => rect(px, f1(y - 5), 3, 10, DK)).join('');
      if (eq === 'bar') return `<path d="M8 ${f1(y)}H92" stroke="${MET}" stroke-width="1.8"/>` + [[10, 9], [13.5, 7]].map(([px, r]) => rect(px, f1(y - r), 2.8, r * 2, DK) + rect(97 - px, f1(y - r), 2.8, r * 2, DK)).join('');
      if (eq === 'short') return `<path d="M${f1(o[0] - 3)} ${f1(y)}H${f1(x + 3)}" stroke="${MET}" stroke-width="2.4"/>`;
      return one(hand) + one(o);
    }
    if (eq === 'bar') return `<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${DK}" stroke="#2c2d33" stroke-width="1.2" opacity=".93"/><circle cx="${f1(x)}" cy="${f1(y)}" r="5.6" fill="none" stroke="#85878f" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.9" fill="#c9cbd2"/>`;
    if (eq === 'plate') return `<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="${DK}" stroke="#2c2d33" stroke-width="1.2" opacity=".95"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#c9cbd2"/>`;
    if (eq === 'rope') return line([x - 2, y + 4], [x + 1, y - 5], 1.8, '#c9cbd2') + line([x + 4, y + 4], [x + 1, y - 5], 1.8, '#c9cbd2');
    if (eq === 'db') return `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.8" fill="${DK}" stroke="#2c2d33"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.5" fill="#c9cbd2"/>`;
    if (eq === 'kb') return `<circle cx="${f1(x)}" cy="${f1(y + 6)}" r="5.4" fill="${DK}" stroke="#2c2d33"/><circle cx="${f1(x)}" cy="${f1(y + 1)}" r="2.6" fill="none" stroke="${DK}" stroke-width="1.6"/>`;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="${MET}"/>`;
  }
  function equip(v, p) {
    if (/덤벨/.test(v)) return 'db';
    if (/케틀벨/.test(v)) return 'kb';
    if (/바벨|EZ|스미스|트랩/.test(v)) return 'bar';
    if (/플레이트|메디신/.test(v)) return 'db';
    if (p.v !== 's' && /그립|넥/.test(v)) return /맨몸/.test(v) ? 'none' : 'short';
    if (p.line || p.lines) return 'grip';
    return 'none';
  }
  const head = (x, y, back) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="5" ry="6" fill="${NEAR}" stroke="${LINE}" stroke-width=".5"/>` + (back ? `<path d="M${f1(x - 5)} ${f1(y)}a5 6 0 0 1 10 0q-5 3-10 0Z" fill="#74767e"/>` : '');
  const foot = (p, a, c) => `<ellipse cx="${f1(p[0] + Math.cos(a) * 3)}" cy="${f1(p[1] + Math.sin(a) * 3 + 1)}" rx="5" ry="2.3" transform="rotate(${f1(a * 180 / Math.PI)} ${f1(p[0] + Math.cos(a) * 3)} ${f1(p[1] + Math.sin(a) * 3 + 1)})" fill="${c}" stroke="${LINE}" stroke-width=".4"/>`;

  function side(p, part, eq) {
    const r = p.ta * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r), fx = Math.cos(r), fy = Math.sin(r), hip = p.hip;
    const sh = [hip[0] + ux * LEN.torso, hip[1] + uy * LEN.torso];
    const hr = (p.ta + (p.head || 0) + (p.prone ? -14 : 0)) * Math.PI / 180;
    const nk = [sh[0] + ux * 3, sh[1] + uy * 3], hd = [nk[0] + Math.sin(hr) * 8.5 + fx * 1.2, nk[1] - Math.cos(hr) * 8.5 + fy * 1.2];
    const arm = (s, h) => ik(s, h, LEN.ua, LEN.fa, p.ab), leg = (h, f) => ik(h, f, LEN.th, LEN.sh, p.lb);
    const sN = [sh[0] + ux * -1.5, sh[1] + uy * -1.5], sF = [sN[0] + 2, sN[1] - 1], hF = [hip[0] + 2, hip[1] - 1];
    const aN = arm(sN, p.h), h2 = p.h2 || [p.h[0] + 2.5, p.h[1] - 1.5], aF = ik(sF, h2, LEN.ua, LEN.fa, p.ab2 || p.ab);
    const lN = leg(hip, p.f), f2 = p.f2 || [p.f[0] + 3, p.f[1] - 1.2], lF = ik(hF, f2, LEN.th, LEN.sh, p.f2b || p.lb);
    const footA = (kn, an) => {
      if (p.tip) return 1; if (an[1] > 82 && !p.prone && !p.knee) return 0;
      const a = Math.atan2(an[1] - kn[1], an[0] - kn[0]); return p.prone || p.knee ? a + (an[1] > 80 ? 1.2 : 0) : a - Math.PI / 2;
    };
    let o = p.bg || '';
    const hand = p.bar === 'neck' ? [nk[0] - fx * 5 + ux, nk[1] - fy * 5 + uy] : p.bar === 'hip' ? [hip[0] + fx * 7, hip[1] + fy * 7] : aN[1];
    if (p.line && (eq === 'grip' || eq === 'none' || eq === 'rope')) o += line(p.line, hand, p.bar ? 2.4 : .9, MET);
    // 먼 쪽 팔다리
    o += limb(hF, lF[0], 5, 3.4, FAR) + limb(lF[0], lF[1], 3.7, 1.8, FAR) + foot(lF[1], footA(lF[0], lF[1]), FAR);
    o += limb(sF, aF[0], 3.6, 2.6, FAR) + limb(aF[0], aF[1], 2.8, 1.7, FAR);
    if (p.bar === 'neck' && eq === 'bar') o += gear(hand, 'bar');
    // 몸통
    const off = (b, k, q) => f1(b[0] + fx * k + ux * q) + ' ' + f1(b[1] + fy * k + uy * q);
    o += limb(sh, [nk[0] + ux * 3, nk[1] + uy * 3], 3.4, 3, NEAR);
    o += `<path d="M${off(sh, -4, 2)}Q${off(sh, -7.5, -6)} ${off(hip, -4.4, 8)}Q${off(hip, -6, 2)} ${off(hip, -5, -3)}L${off(hip, 4.5, -3)}Q${off(hip, 4.4, 6)} ${off(hip, 4.6, 10)}Q${off(sh, 8.5, -8)} ${off(sh, 4, 2)}Z" fill="${NEAR}" stroke="${LINE}" stroke-width=".5"/>`;
    o += `<path d="M${off(hip, 3.6, 13)}Q${off(hip, 1.5, 9)} ${off(hip, 3, 3)}M${off(sh, 6, -8)}Q${off(sh, 2, -10)} ${off(sh, 0, -7)}" stroke="${LINE}" stroke-width=".5" fill="none"/>`;
    const E = (b, k, q, rx, ry) => { const c = off(b, k, q).split(' '); return `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" transform="rotate(${p.ta} ${c[0]} ${c[1]})" fill="${RED}" opacity=".92"/>`; };
    if (part === '가슴' || part === '전신') o += E(sh, 3.4, -5, 3.2, 4.8);
    if (part === '등') o += E(sh, -3, -9, 2.8, 8.5);
    if (part === '복부' || part === '전신') o += E(hip, 3, 9, 2, 7);
    if (part === '허리') o += E(hip, -3, 6, 2.2, 5.5);
    if (part === '승모근') o += E(sh, -3.4, -1, 2.6, 6);
    if (part === '목') o += E(nk, 0, 2.5, 3, 3.8);
    o += head(hd[0], hd[1]);
    // 가까운 쪽 다리
    o += limb(hip, lN[0], 6, 3.8, NEAR);
    const T = [hip[0] + (lN[0][0] - hip[0]) * .5, hip[1] + (lN[0][1] - hip[1]) * .5];
    if (['하체', '유산소', '전신'].includes(part)) o += belly(hip, lN[0], .3, .98, 3.4, 0);
    o += `<path d="M${off(hip, -5.2, 3)}L${off(hip, 4.8, 3)}" stroke="${SHORT}" stroke-width="3"/>` + limb(hip, T, 6.1, 5.5, SHORT);
    if (part === '엉덩이') o += E(hip, -3.4, -.5, 3.6, 4.6);
    o += limb(lN[0], lN[1], 4.1, 1.9, NEAR);
    if (part === '종아리' || part === '유산소') o += belly(lN[0], lN[1], .06, .6, 2.6, p.lb < 0 ? 1 : -1);
    o += foot(lN[1], footA(lN[0], lN[1]), NEAR);
    // 가까운 쪽 팔
    if (p.wheel) o += `<circle cx="${f1(aN[1][0])}" cy="${f1(aN[1][1] + 6)}" r="8" fill="${DK}" stroke="${MET}" stroke-width="1.4"/>`;
    o += limb(sN, aN[0], 4.3, 3, NEAR);
    if (part === '삼두') o += belly(sN, aN[0], .15, .95, 2.4, p.ab * -1);
    if (part === '이두') o += belly(sN, aN[0], .2, .98, 2.4, p.ab * -.6);
    if (part === '어깨') o += `<circle cx="${f1(sN[0])}" cy="${f1(sN[1])}" r="4.6" fill="${RED}"/>`;
    o += limb(aN[0], aN[1], 3.2, 1.9, NEAR);
    if (part === '전완') o += belly(aN[0], aN[1], .05, .8, 2.2, 0);
    o += `<circle cx="${f1(aN[1][0])}" cy="${f1(aN[1][1])}" r="2.3" fill="${NEAR}" stroke="${LINE}" stroke-width=".4"/>`;
    if (!(p.bar === 'neck' && eq === 'bar') && !(p.bar === 1)) o += gear(p.bar && eq !== 'bar' ? aN[1] : hand, eq);
    if (p.bar === 1) o += gear(aN[1], 'grip');
    return o;
  }

  function frontal(p, part, eq) {
    const back = p.v === 'b', hy = p.hipY, sy = hy - LEN.torso + 1, up = p.up || 0;
    const bg = (p.bg || '') + (p.rot ? `<g transform="rotate(${p.rot} 50 90)">` : ''); let o = '';
    if (p.seat) o += rect(38, hy + 2, 24, 4, PAD, 2) + rect(48, hy + 6, 3, 88 - hy, MET);
    const mk = m => {
      const X = x => 50 + m * x, S0 = [X(10), sy + 2 - up], H0 = [X(4.6), hy];
      const ph = m < 0 && p.h2 || p.h, hand = [X(ph[0]), ph[1]];
      const a = ik(S0, hand, LEN.ua, LEN.fa, p.ab * (hand[1] > S0[1] ? -m : m)), l = ik(H0, [X(p.f[0]), p.f[1]], LEN.th, LEN.sh, p.kn ? -1 : -m * p.lb);
      return { m, S0, H0, a, l };
    };
    const L = mk(-1), R = mk(1);
    if (p.lines) o += line([p.lines[0], p.lines[2]], L.a[1], .9, MET) + line([p.lines[1], p.lines[2]], R.a[1], .9, MET);
    if (p.cab) o += line(p.cab, R.a[1], .9, MET);
    if (p.rope) o += `<path d="M${f1(L.a[1][0])} ${f1(L.a[1][1])}C-6 -20 106 -20 ${f1(R.a[1][0])} ${f1(R.a[1][1])}" stroke="${MET}" stroke-width="1.2" fill="none"/>`;
    [L, R].forEach(q => {
      o += limb(q.H0, q.l[0], 5, 3.4, NEAR);
      if (['하체', '유산소', '전신'].includes(part)) o += belly(q.H0, q.l[0], .3, .98, 3, 0);
      o += limb(q.H0, [q.H0[0] + (q.l[0][0] - q.H0[0]) * .5, q.H0[1] + (q.l[0][1] - q.H0[1]) * .5], 5.2, 4.8, SHORT);
      o += limb(q.l[0], q.l[1], 3.7, 1.8, NEAR);
      if (part === '종아리' || part === '유산소') o += belly(q.l[0], q.l[1], .06, .6, 2.3, 0);
      o += `<ellipse cx="${f1(q.l[1][0] + q.m)}" cy="${f1(q.l[1][1] + 1.6)}" rx="2.8" ry="2.4" fill="${NEAR}" stroke="${LINE}" stroke-width=".4"/>`;
    });
    o += rect(47, f1(sy - 7), 6, 9, NEAR, 2) + head(50, sy - 11, back);
    o += `<path d="M47 ${sy - 3}L${39} ${sy - up}Q37 ${sy + 8} 43 ${hy - 6}L41.5 ${hy + 1}H58.5L57 ${hy - 6}Q63 ${sy + 8} 61 ${sy - up}L53 ${sy - 3}Z" fill="${NEAR}" stroke="${LINE}" stroke-width=".5"/>`;
    const both = d => `<path d="${d}" fill="${RED}" opacity=".92"/><path d="${d}" fill="${RED}" opacity=".92" transform="matrix(-1 0 0 1 100 0)"/>`;
    if (back) o += `<path d="M50 ${sy}V${hy - 2}" stroke="${LINE}" stroke-width=".7"/>`;
    else o += `<path d="M50 ${sy + 2}V${hy - 2}M42 ${sy + 9}Q46 ${sy + 12} 50 ${sy + 9.5}Q54 ${sy + 12} 58 ${sy + 9.5}M46 ${sy + 14}H54M46 ${sy + 18}H54" stroke="${LINE}" stroke-width=".5" fill="none"/>`;
    if (part === '가슴' || (part === '전신' && !back)) o += both(`M49.4 ${sy + 3}Q42 ${sy + 1} 41 ${sy + 5}Q42 ${sy + 11} 49.4 ${sy + 9}Z`);
    if (part === '등') o += both(`M49.4 ${sy + 6}L40 ${sy + 5}Q40 ${sy + 13} 49.4 ${hy - 5}Z`);
    if (part === '복부') o += rect(45.5, sy + 11, 9, 12, RED, 3);
    if (part === '허리') o += rect(45, hy - 9, 10, 8, RED, 3);
    if (part === '승모근') o += both(`M50 ${sy - 6}L47 ${sy - 4}L40 ${sy - up}L50 ${sy + (back ? 10 : 2)}Z`);
    if (part === '목') o += rect(47, sy - 6, 6, 7, RED, 2);
    o += rect(41.6, hy - 2, 16.8, 5, SHORT, 2);
    if (part === '엉덩이') o += `<ellipse cx="45" cy="${hy + 2.5}" rx="4.4" ry="4.4" fill="${RED}"/><ellipse cx="55" cy="${hy + 2.5}" rx="4.4" ry="4.4" fill="${RED}"/>`;
    [L, R].forEach(q => {
      o += limb(q.S0, q.a[0], 4.1, 2.9, NEAR);
      if (part === '이두' || part === '삼두') o += belly(q.S0, q.a[0], .2, .95, 2.4, 0);
      if (part === '어깨') o += `<circle cx="${f1(q.S0[0])}" cy="${f1(q.S0[1])}" r="4.7" fill="${RED}"/>`;
      o += limb(q.a[0], q.a[1], 3, 1.8, NEAR);
      if (part === '전완') o += belly(q.a[0], q.a[1], .05, .8, 2, 0);
      o += `<circle cx="${f1(q.a[1][0])}" cy="${f1(q.a[1][1])}" r="2.2" fill="${NEAR}" stroke="${LINE}" stroke-width=".4"/>`;
    });
    return bg + o + gear(R.a[1], eq === 'kb' ? 'db' : eq, true, L.a[1]) + (p.rot ? '</g>' : '');
  }

  const LOW = /^(bench|fly|pullover|skull|incline|legcurl|crunch|legraise|plank|pushup|superman|hipthrust|rower|twist|legpress|stretch|donkey|rollout|climber|neckraise|neckside|benchDb|benchNeck|scapdip|legpressH|legcurlMach|backrot|bridge|rowerM)$/; // 누운 동작은 조금 크게
  const cache = {};
  function figure(ex, n, size) {
    const frames = POSES[ex.pose] || POSES.curl, p = frames[Math.min(n || 0, frames.length - 1)];
    const eq = ex.eq || equip(ex.variant || '', p), mus = ex.mus || ex.part, key = [ex.pose, n || 0, mus, eq].join();
    if (!cache[key]) cache[key] = p.v === 's' ? side(p, mus, eq) : frontal(p, mus, eq);
    return `<svg class="fig" xmlns="http://www.w3.org/2000/svg" viewBox="${LOW.test(ex.pose) ? '3 12 94 94' : '-3 -6 106 106'}"${size ? ` width="${size}" height="${size}"` : ''}>${cache[key]}</svg>`;
  }

  /* ---- 분류 화면의 부위 그림 ---- */
  // 좌우 대칭이므로 왼쪽만 정의 (100 x 200)
  const FRONT = {
    목: 'M49.5 20L44.5 20Q45 28 42 33L49.5 36Z', 승모근: 'M44 25L42 33L30 35Q38 32 44 25Z', 어깨: 'M31 35Q20 35 19.5 50Q25 50 33 42Z',
    가슴: 'M49.3 37Q38 33 32 42Q30 53 40 55Q47 55 49.3 51Z', 이두: 'M20 51Q14 60 16 71Q23 72 25 62L27 50Z', 전완: 'M15 73Q9 86 11 98L16 98Q22 86 22 73Z',
    옆구리: 'M34 57Q33 70 36 88L41 90L40 58Z', 복부: 'M49.3 56L41.5 58L42.5 90Q46 98 49.3 98Z', 하체: 'M36 93Q29 112 34 138Q40 144 45 138Q50 118 48.5 101Z', 종아리: 'M34 146Q30 158 36 180L41 180Q46 160 44 146Z'
  };
  const BACK = {
    승모근: 'M49.4 18L45 24L42 32L30 35L41 42L49.4 64Z', 어깨: 'M30 35Q20 36 19.5 50Q26 50 38 42Z', 등: 'M39 43L30 48Q31 68 42 82L49.4 74L49.4 66Z',
    삼두: 'M20 51Q14 60 15.5 71Q22 73 25 64L28.5 50Z', 전완: 'M15 73Q9 86 11 98L16 98Q22 86 22 73Z', 허리: 'M49.4 76L41 84L39 92L49.4 95Z',
    엉덩이: 'M49.4 96L38 92Q31 100 34 110Q42 116 49.4 109Z', 하체: 'M34 112Q31 128 35 142L45 142Q50 128 49 112Q42 118 34 112Z', 종아리: 'M34 145Q29 157 35 172L42 172Q47 157 45 145Z'
  };
  const VIEW = { // 앞/뒤, 보이는 범위
    목: ['f', 18, 6, 64, 46], 승모근: ['b', 18, 6, 64, 46], 어깨: ['f', 12, 24, 76, 54], 가슴: ['f', 12, 24, 76, 54], 등: ['b', 12, 30, 76, 54],
    삼두: ['b', 8, 32, 84, 60], 이두: ['f', 8, 32, 84, 60], 전완: ['b', 4, 52, 92, 66], 복부: ['f', 8, 46, 84, 60], 허리: ['b', 8, 52, 84, 60],
    엉덩이: ['b', 8, 72, 84, 60], 하체: ['f', 8, 90, 84, 60], 종아리: ['b', 8, 136, 84, 60]
  };
  function bodyPart(part) {
    const [v, x, y, w, h] = VIEW[part], M = v === 'f' ? FRONT : BACK;
    const base = 'M50 34L30 35Q19 36 18 50Q12 60 14 73Q7 88 9.5 100L8 110Q13 114 17 108L17 99Q24 86 24 73L30 54Q31 74 36 88L35 94Q27 114 34 143Q28 158 35 182L31 190H42L42 180Q48 160 45 144Q51 126 50 104Z';
    let g = `<path d="${base}" fill="#8b8d94"/>`;
    for (const k in M) g += `<path d="${M[k]}" fill="${k === part ? RED : '#c9cad0'}" stroke="#5d5f67" stroke-width=".7"/>`;
    if (v === 'f') g += '<path d="M49.3 66H42M49.3 75H42M49.3 84H42" stroke="#5d5f67" stroke-width=".7"/>';
    const hd = `<path d="M45 22V33H55V22Z" fill="#b9bac0"/><ellipse cx="50" cy="13" rx="7.5" ry="9.5" fill="#c9cad0" stroke="#5d5f67" stroke-width=".7"/>`;
    return `<svg viewBox="${x} ${y} ${w} ${h}">${hd}${g}<g transform="matrix(-1 0 0 1 100 0)">${g}</g></svg>`;
  }
  window.FIG = { figure, bodyPart, POSES };
})();
