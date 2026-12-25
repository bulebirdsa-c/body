/* 내보내기 그림(상세, 요약)을 그리고 저장, 공유 */
(function () {
  const FONT = '"Roboto","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const imgCache = {};
  function figImg(e, n) {
    const k = e.id + n;
    return imgCache[k] || (imgCache[k] = new Promise(ok => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null);
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FIG.figure(e, n, 220));
    }));
  }
  const font = (c, s, w) => { c.font = `${w || 400} ${s}px ${FONT}`; };
  function text(c, t, x, y, s, col, al, w) { font(c, s, w); c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(t, x, y); }
  function clip(c, t, max) { if (c.measureText(t).width <= max) return t; while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; }
  function pair(c, big, small, cx, y, s) { // 큰 숫자 + 작은 단위를 가운데 정렬
    font(c, s); const a = c.measureText(big).width; font(c, s * .72); const b = c.measureText(small).width, x = cx - (a + b + 1) / 2;
    text(c, big, x, y, s, '#dddde2'); text(c, small, x + a + 1, y, s * .72, '#77787f');
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

  const NAME = { W: '웜업', D: '드랍', F: '실패', S: '스킵' }, COL = { W: '#0fa00f', D: '#b28cf0', F: '#dc6a66', S: '#77787f' };
  function setLines(it, s) {
    const e = DB.ex(it.ex), o = [];
    if (e.kind === 'wr' || e.kind === 'lr') o.push([DB.num(s.w || 0), e.kind === 'lr' ? '단계' : it.u || 'kg']);
    if (e.kind === 'wr' || e.kind === 'lr' || e.kind === 'r' || e.kind === 'rt') o.push([String(s.r || 0), '회']);
    if (e.kind === 't' || e.kind === 'rt' || e.kind === 'cd') o.push([DB.mmss(s.s), '']);
    if (e.kind === 'cd') o.push([DB.num(s.km || 0), 'km']);
    if (s.rest) o.push([DB.mmss(s.rest), '']);
    return o;
  }

  // 루틴 이름. 둘 이상이면 루틴마다 색 네모를 앞에 붙임. x 가 null 이면 너비만 잼
  function names(c, S, x, y, s, col, max, w) {
    const L = DB.routines(S); font(c, s, w); if (L.length < 2) { const t = clip(c, rtText(S), max); if (x != null) text(c, t, x, y, s, col, 'left', w); return c.measureText(t).width; }
    const sq = s * .62, gap = s * .32, sep = s * .8, room = (max - (L.length - 1) * sep) / L.length - sq - gap; let p = 0;
    L.forEach((r, i) => { font(c, s, w); const t = clip(c, r.name, Math.max(room, s)); if (x != null) { rr(c, x + p, y - sq - s * .06, sq, sq, 3); c.fillStyle = r.color; c.fill(); text(c, t, x + p + sq + gap, y, s, col, 'left', w); } p += sq + gap + c.measureText(t).width + (i < L.length - 1 ? sep : 0); });
    return p;
  }
  const rtText = S => DB.rtName(S) || '자유 운동';

  async function detail(cv, d, S, on) {
    const W = 524, K = 2, T = DB.totals([S]), c = cv.getContext('2d');
    let y = 0; const rows = [], many = on.name && DB.routines(S).length > 1;
    let head = on.name ? 145 : 100; const line = on.time || on.sets || on.vol; let H = head + (line ? 50 : 10);
    S.items.forEach(it => { const n = Math.ceil(it.sets.length / 5), ln = Math.max(...it.sets.map(s => setLines(it, s).length), 1); const h = 86 + n * (ln * 22 + 44) + 8; rows.push({ it, h, ln, y: H }); H += h + 11; });
    H += 62;
    cv.width = W * K; cv.height = H * K; c.setTransform(K, 0, 0, K, 0, 0);
    c.fillStyle = '#121317'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6a6b72'; c.lineWidth = 2; c.strokeRect(0, 0, W, H);
    text(c, d, 33, 38, 27, '#e4e4e8'); text(c, `${DB.rel(d)}  ·  ${DB.nth(d)}번째 기록`, 33, 69, 18, '#c9c9cf');
    if (on.name) { font(c, 28); names(c, S, 24, 116, 28, '#e4e4e8', 470); }
    y = head + 26;
    if (on.time) text(c, `운동시간: ${T.min}분`, 33, y, 21, '#dddde2');
    let rx = 501; if (on.vol) { const t = DB.volText(T.vol); text(c, t, rx, y, 21, '#dddde2', 'right'); rx -= c.measureText(t).width + 22; }
    if (on.sets) text(c, T.sets + '세트', rx, y, 21, '#dddde2', 'right');
    for (const r of rows) {
      const e = DB.ex(r.it.ex), rt = many && DB.rtOf(S, r.it);
      rr(c, 12, r.y, 494, r.h, 16); c.fillStyle = '#242328'; c.fill(); c.strokeStyle = '#4b4a50'; c.lineWidth = 1; c.stroke();
      if (rt) { rr(c, 18, r.y + 16, 5, 54, 2.5); c.fillStyle = rt.color; c.fill(); }
      font(c, 18, 500); text(c, clip(c, e.id, 290), 33, r.y + 50, 18, '#e6e6ea', 'left', 500);
      const a = await figImg(e, 0), b = await figImg(e, 1); if (a) c.drawImage(a, 340, r.y + 10, 66, 66); if (b) c.drawImage(b, 418, r.y + 10, 66, 66);
      c.beginPath(); c.moveTo(12, r.y + 86); c.lineTo(506, r.y + 86); c.stroke();
      let m = 0;
      r.it.sets.forEach((s, i) => {
        const cx = 58 + (i % 5) * 94, y0 = r.y + 125 + Math.floor(i / 5) * (r.ln * 22 + 44); if (s.t === 'M') m++;
        text(c, NAME[s.t] || m + '세트', cx, y0, 14.5, COL[s.t] || '#9b9ba2', 'center');
        setLines(r.it, s).forEach((l, k) => pair(c, l[0], l[1], cx, y0 + 23 + k * 22, 18));
      });
    }
    text(c, "'그마이지 body' 앱에서 기록했습니다", 501, H - 28, 17, '#b5b5bc', 'right');
  }

  // pos: 사용자가 옮긴 상자의 왼쪽 위 위치(0~1). 돌려주는 값: 그려진 상자들의 위치
  async function summary(cv, d, S, on, bg, alpha, pos) {
    const W = 692, K = 1080 / W, c = cv.getContext('2d'), T = DB.totals([S]); cv.width = cv.height = 1080; c.setTransform(K, 0, 0, K, 0, 0);
    const white = bg === 'white', photo = bg && typeof bg === 'object', col = white ? '#1b1c20' : '#ececf0';
    c.fillStyle = white ? '#fff' : '#121317'; c.fillRect(0, 0, W, W); if (photo) c.drawImage(bg, 0, 0, W, W);
    const B = []; pos = pos || {};
    // 상자를 그릴 자리를 정하고, 옮긴 만큼 밀어서 안쪽 글자까지 함께 그림
    const box = (k, x, y, w, h, draw) => {
      const p = pos[k], nx = p ? Math.min(W - w, Math.max(0, p[0] * W)) : x, ny = p ? Math.min(W - h, Math.max(0, p[1] * W)) : y;
      B.push({ k, x: nx / W, y: ny / W, w: w / W, h: h / W }); c.save(); c.translate(nx - x, ny - y);
      if (photo) { rr(c, x, y, w, h, 8); c.fillStyle = `rgba(30,30,30,${alpha})`; c.fill(); } draw(); c.restore();
    };
    font(c, 25, 500); const w1 = Math.max(c.measureText('그마이지 body').width, c.measureText(d).width);
    box('app', W - 22 - w1 - 10, 12, w1 + 20, 82, () => { text(c, '그마이지 body', W - 22, 46, 25, col, 'right', 500); text(c, d, W - 22, 78, 25, col, 'right', 500); });
    const GAP = 12; let y = W - GAP; // 글자 상자 사이와 아래쪽 여백을 똑같이
    if (on.items && S.items.length) {
      const R = S.items.map(it => {
        const e = DB.ex(it.ex), m = it.sets.filter(DB.isMain); let r = '';
        if (m.length) {
          if (e.kind === 'wr' || e.kind === 'lr') { const b = m.reduce((a, s) => (s.w > a.w || (s.w === a.w && s.r > a.r)) ? s : a); r = `${DB.num(b.w || 0)}${e.kind === 'lr' ? '단계' : it.u || 'kg'} ${b.r || 0}회`; }
          else if (e.kind === 'r') r = Math.max(...m.map(s => s.r || 0)) + '회';
          else if (e.kind === 'rt') { const b = m.reduce((a, s) => (s.r || 0) * (s.s || 0) > (a.r || 0) * (a.s || 0) ? s : a); r = `${b.r || 0}회 x ${DB.mmss(b.s)}`; }
          else { r = DB.mmss(m.reduce((a, s) => a + (s.s || 0), 0)); const k = m.reduce((a, s) => a + (s.km || 0), 0); if (k) r += ` ${DB.num(k)}km`; }
        }
        return [`${e.part} ${m.length} | ${e.id}`, r];
      });
      let lh = Math.min(31, 330 / R.length), fs = Math.min(24, lh * .78); font(c, fs, 500);
      const wR = Math.max(...R.map(r => c.measureText(r[1]).width)), wL = Math.min(W - 44 - 30 - wR, Math.max(...R.map(r => c.measureText(r[0]).width)));
      const bw = Math.min(W - 24, wL + wR + 66), bh = R.length * lh + 18; const by = y; box('items', 12, y - bh, bw + 8, bh, () => R.forEach((r, i) => { const yy = by - bh + 9 + (i + .76) * lh; font(c, fs, 500); text(c, clip(c, r[0], wL), 22, yy, fs, col, 'left', 500); text(c, r[1], 10 + bw, yy, fs, col, 'right', 500); }));
      y -= bh + GAP;
    }
    const L = []; if (on.time) L.push(T.min + '분'); if (on.sets) L.push(T.sets + '세트'); if (on.vol) L.push(DB.volText(T.vol));
    if (L.length) { font(c, 24, 500); const ws = L.map(t => c.measureText(t).width), tot = ws.reduce((a, b) => a + b, 0) + 35 * (L.length - 1); const by = y; box('stat', 12, y - 49, tot + 20, 49, () => { let x = 22; L.forEach((t, i) => { text(c, t, x, by - 16, 24, col, 'left', 500); x += ws[i] + 35; }); }); y -= 49 + GAP; }
    if (on.name) { const w = names(c, S, null, 0, 25, col, 600, 500); box('name', 12, y - 49, w + 20, 49, () => names(c, S, 22, y - 16, 25, col, 600, 500)); }
    return B;
  }

  const blob = cv => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/jpeg', .93));
  function download(b, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); }
  async function share(b, name) { // 'shared' | 'cancel' | 'unsupported'
    const f = new File([b], name, { type: b.type });
    if (!navigator.canShare || !navigator.canShare({ files: [f] })) return 'unsupported';
    try { await navigator.share({ files: [f], title: '그마이지 body' }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancel'; throw e; }
  }
  window.EXPORT = { detail, summary, blob, download, share };
})();
