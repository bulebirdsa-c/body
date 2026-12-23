/* 기록 저장과 계산. 모든 기록은 이 휴대폰(브라우저)의 저장 공간에만 저장됩니다. */
(function () {
  const DEMO = /[?&]demo\b/.test(location.search);
  const KEY = DEMO ? 'gmz-body-demo' : 'gmz-body';
  const blank = () => ({
    v: 1, days: {}, templates: [], favs: [], custom: [], exMemo: {}, timer: null,
    settings: { unit: 'kg', step: { kg: 5, lb: 10 }, restStep: 30, rest: 90, volume: 70, vibrate: true, wake: true, tpos: null, rounds: ['1회차', '2회차', '3회차'], show: { name: true, time: true, sets: true, parts: true } }
  });
  let state = blank(), ver = 0, raw = null, bad = false, broke = false, onError = () => {}, onSave = () => {};

  function normalize(o) {
    const b = blank(), s = Object.assign(b, o);
    s.settings = Object.assign(blank().settings, o.settings || {});
    s.settings.step = Object.assign({ kg: 5, lb: 10 }, s.settings.step);
    s.settings.show = Object.assign(blank().settings.show, s.settings.show);
    // 1.0 버전의 운동 이름을 새 이름으로 이어줌
    const N = EXDB.RENAME, fix = l => (l || []).forEach(i => { if (N[i.ex]) i.ex = N[i.ex]; });
    Object.values(s.days).forEach(D => Object.values(D.s || {}).forEach(x => fix(x.items))); s.templates.forEach(t => fix(t.items));
    s.favs = [...new Set(s.favs.map(x => N[x] || x))]; for (const k in s.exMemo) if (N[k]) { if (!s.exMemo[N[k]]) s.exMemo[N[k]] = s.exMemo[k]; delete s.exMemo[k]; }
    return s;
  }
  function load() {
    let t; ver++; try { t = raw = localStorage.getItem(KEY); if (t) state = normalize(JSON.parse(t)); else if (DEMO) { seed(); save(); } }
    catch (e) { broke = true; console.error(e); try { if (t) localStorage.setItem(KEY + '-읽기실패', t); } catch (x) { } setTimeout(() => onError('저장된 기록을 읽지 못했습니다. 원본은 따로 보관했습니다'), 500); }
  }
  function save() {
    ver++;
    try { const t = JSON.stringify(state); localStorage.setItem(KEY, t); raw = t; bad = false; }
    catch (e) { bad = true; onError('저장 공간이 부족해 저장하지 못했습니다. 백업을 먼저 해주세요'); }
    onSave();
  }
  // 드라이브에서 받은 기록으로 바꿈. 휴식 타이머는 이 휴대폰 것을 그대로 둠
  function replace(o) { const f = onSave; onSave = () => {}; try { o.timer = state.timer; state = normalize(o); save(); } finally { onSave = f; } }

  /* 날짜 */
  const p2 = n => String(n).padStart(2, '0');
  const ds = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => ds(new Date());
  const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
  const diff = (a, b) => Math.round((Date.UTC(...ymd(a)) - Date.UTC(...ymd(b))) / 864e5);
  const ymd = s => { const [y, m, d] = s.split('-').map(Number); return [y, m - 1, d]; };
  const rel = s => { const n = diff(s, today()); return n === 0 ? '오늘' : n > 0 ? n + '일 후' : -n + '일 전'; };
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return p2(Math.floor(s / 60)) + ':' + p2(s % 60); };
  const parseTime = t => {
    t = String(t).trim(); let m;
    if ((m = t.match(/^(\d+):(\d{0,2})$/))) return +m[1] * 60 + (+m[2] || 0);
    const d = t.replace(/\D/g, ''); if (!d) return 0;
    return d.length <= 2 ? +d : +d.slice(0, -2) * 60 + +d.slice(-2);
  };

  /* 운동 */
  const ex = id => EXDB.byId[id] || customEx(id);
  function customEx(id) {
    const c = state.custom.find(x => x.id === id);
    if (c) return Object.assign({ group: c.id, variant: '', tags: [], custom: true, pose: ({ 가슴: 'bench', 등: 'bentrow', 어깨: 'press', 하체: 'squat', 삼두: 'pushdown', 복부: 'crunch', 유산소: 'run', 승모근: 'shrug', 엉덩이: 'hipthrust', 허리: 'backext', 종아리: 'calf', 전완: 'wrist', 목: 'neck', 스트레칭: 'stretch', 전신: 'jack' })[c.part] || 'curl' }, c);
    return { id, group: id, variant: '', part: '전신', pose: 'jack', kind: 'wr', tags: [] };
  }
  const allEx = () => EXDB.list.concat(state.custom.map(c => customEx(c.id)));

  /* 회차 */
  const day = d => state.days[d];
  const sess = (d, r) => state.days[d] && state.days[d].s && state.days[d].s[r];
  function ensure(d, r) {
    const D = state.days[d] || (state.days[d] = { s: {} }); D.s = D.s || {};
    return D.s[r] || (D.s[r] = { items: [] });
  }
  function clean(d) {
    const D = state.days[d]; if (!D) return;
    for (const r in D.s) if (!D.s[r].items.length) delete D.s[r];
    if (!Object.keys(D.s || {}).length && !D.memo) delete state.days[d];
  }
  const sessions = d => { const D = state.days[d]; return D && D.s ? Object.keys(D.s).sort().map(r => D.s[r]).filter(s => s.items.length) : []; };
  const nth = d => Object.keys(state.days).filter(k => k <= d && sessions(k).length).length;

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const isMain = s => s.t !== 'W' && s.t !== 'S';
  const kg = (w, u) => u === 'lb' ? w * .45359237 : w;
  const num = n => String(Math.round(n * 100) / 100);
  const vol = it => ex(it.ex).kind !== 'wr' ? 0 : it.sets.filter(isMain).reduce((a, s) => a + kg(s.w || 0, it.u) * (s.r || 0), 0);
  function oneRM(w, r) {
    if (!w || !r) return 0; if (r === 1) return w;
    const f = [w * (1 + r / 30), w * Math.pow(r, .1), 100 * w / (52.2 + 41.9 * Math.exp(-.055 * r)), w * (1 + .025 * r), 100 * w / (48.8 + 53.8 * Math.exp(-.075 * r))];
    if (r <= 12) f.push(w * 36 / (37 - r), 100 * w / (101.3 - 2.67123 * r));
    return f.reduce((a, b) => a + b) / f.length;
  }
  // 실제로 한 세트만(체크가 하나도 없으면 전체를 한 것으로 봄. 미래 날짜는 제외)
  const eff = (it, d) => { const m = it.sets.filter(isMain), x = m.filter(s => s.d); return x.length ? x : d > today() ? [] : m; };

  let cS = { v: -1 };
  function stats() {
    if (cS.v === ver) return cS.m;
    const m = {};
    Object.keys(state.days).sort().forEach(d => {
      const seen = {};
      sessions(d).forEach(s => s.items.forEach(it => {
        const o = m[it.ex] || (m[it.ex] = { n: 0, last: '', hist: [] });
        o.hist.push({ d, it }); if (!seen[it.ex]) { seen[it.ex] = 1; o.n++; o.last = d; }
      }));
    });
    cS = { v: ver, m }; return m;
  }
  const hist = id => (stats()[id] || { hist: [] }).hist;

  function newItem(id) {
    const e = ex(id), h = hist(id), S = state.settings, last = h.length && h[h.length - 1].it;
    let sets, u = S.unit;
    if (last) { sets = copySets(last.sets); u = last.u || 'kg'; }
    else {
      const base = { wr: { w: u === 'lb' ? 45 : 20, r: 10 }, lr: { w: 1, r: 10 }, r: { r: 10 }, t: { s: 60 }, rt: { r: 10, s: 10 }, cd: { s: 1800, km: 0 } }[e.kind];
      sets = Array.from({ length: e.kind === 'cd' ? 1 : 3 }, () => Object.assign({ t: 'M', rest: e.kind === 'cd' ? 0 : S.rest }, base));
    }
    return { id: uid(), ex: id, u, sets };
  }
  const copySets = a => a.map(s => { const c = Object.assign({}, s); delete c.d; return c; });
  const copyItems = a => { const ss = {}; return a.map(i => { const o = { id: uid(), ex: i.ex, u: i.u, sets: copySets(i.sets) }; if (i.ss) o.ss = ss[i.ss] || (ss[i.ss] = uid()); return o; }); };

  // 하루에 넣은 루틴들. 운동마다 어느 루틴인지(rn 이름, rc 색) 적어두고, 없으면 기록 전체의 이름을 따름
  const rtOf = (S, it) => it.rn ? { name: it.rn, color: it.rc || '#2196f3' } : S.name ? { name: S.name, color: S.color || '#2196f3' } : null;
  function routines(S) {
    const L = []; S.items.forEach(it => { const r = rtOf(S, it); if (!r) return; let o = L.find(x => x.name === r.name && x.color === r.color); if (!o) L.push(o = { name: r.name, color: r.color, sets: 0, n: 0 }); o.n++; o.sets += it.sets.filter(isMain).length; });
    return L;
  }
  const rtName = S => routines(S).map(r => r.name).join(', ') || S.name || '';

  // 운동 시간(분): 세트 체크 간격을 더함. 30분 넘게 비면 쉰 것으로 보고 제외
  function minutes(s) {
    if (s.min != null) return s.min;
    const t = []; s.items.forEach(i => i.sets.forEach(x => x.d && t.push(x.d))); t.sort((a, b) => a - b);
    let sum = 0; for (let i = 1; i < t.length; i++) { const g = t[i] - t[i - 1]; if (g < 18e5) sum += g; }
    return Math.round(sum / 6e4);
  }
  function totals(list) {
    const o = { min: 0, sets: 0, vol: 0, parts: {} };
    list.forEach(s => {
      o.min += minutes(s);
      s.items.forEach(it => { const n = it.sets.filter(isMain).length, p = ex(it.ex).part; o.sets += n; o.vol += vol(it); o.parts[p] = (o.parts[p] || 0) + n; });
    });
    return o;
  }
  const volText = v => v >= 1000 ? num(Math.round(v / 100) / 10) + '톤' : num(Math.round(v)) + 'kg';

  /* 초성 검색 */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const cho = c => { const k = c.charCodeAt(0) - 44032; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; };
  function chMatch(q, c) {
    if (q === c) return true; if (CHO.includes(q)) return cho(c) === q;
    const a = q.charCodeAt(0) - 44032, b = c.charCodeAt(0) - 44032; // 받침을 치는 중인 글자
    return a >= 0 && a < 11172 && b >= 0 && b < 11172 && a % 28 === 0 && Math.floor(a / 28) === Math.floor(b / 28);
  }
  function match(q, name) {
    q = q.toLowerCase().replace(/[\s:]/g, ''); const t = name.toLowerCase().replace(/[\s:]/g, ''); if (!q) return true;
    for (let i = 0; i + q.length <= t.length; i++) { let k = 0; while (k < q.length && chMatch(q[k], t[i + k])) k++; if (k === q.length) return true; }
    return false;
  }

  /* 점검용 예시 기록 (?demo 로 열었을 때만. 실제 기록과 따로 저장) */
  function seed() {
    const T = today(), W = (t, w, r) => ({ t, w, r, rest: 90 }), five = (w, r) => Array.from({ length: 5 }, () => W('M', w, r));
    const bp = w => [W('W', 20, 5), W('W', 40, 5), W('W', w - 10, 5), ...five(w, 5)];
    const mk = (id, sets, u) => ({ id: uid(), ex: id, u: u || 'kg', sets });
    const B = '벤치 프레스: 바벨', Q = '스쿼트: 하이바', R = '벤트 오버 로우: 바벨', L = '랫풀다운: 와이드 그립', P = '풀업: 맨몸, 횟수';
    const put = (n, items, min) => {
      const d = addD(T, n), t0 = pd(d).getTime() + 19 * 36e5; let k = 0; const all = items.reduce((a, i) => a + i.sets.length, 0);
      items.forEach(i => i.sets.forEach(s => { s.d = t0 + Math.round(k++ * min * 6e4 / Math.max(1, all - 1)); }));
      state.days[d] = { s: { 1: { items, min } } };
    };
    for (let n = -300; n < -24; n += 3) { const w = 50 + Math.round((n + 300) / 60) * 5; put(n, n % 2 ? [mk(B, bp(w)), mk(L, five(55, 10))] : [mk(Q, five(w + 10, 5)), mk(R, five(50, 10))], 30 + (-n % 17)); }
    put(-60, [mk(B, [W('W', 40, 5), W('M', 70, 5), W('M', 80, 3)])], 25);
    put(-23, [mk(B, bp(60)), mk(R, five(60, 10)), mk(L, five(60, 10))], 36); put(-22, [mk(Q, five(80, 5))], 23);
    put(-21, [mk(P, Array.from({ length: 3 }, () => ({ t: 'M', r: 8, rest: 90 })))], 12);
    put(-20, [mk(B, bp(60)), mk(R, five(60, 10)), mk(L, five(60, 10))], 35); put(-19, [mk(Q, five(80, 5))], 29);
    put(-2, [mk(B, bp(60))], 46);
    state.favs = [B, Q, R, L, P];
    state.templates = [{ id: uid(), name: '가슴, 등', color: '#2196f3', items: [mk(B, bp(60)), mk(R, five(60, 10)), mk(L, five(60, 10))].map(i => (i.sets = copySets(i.sets), i)) }];
  }

  window.DB = {
    DEMO, get S() { return state; }, set S(o) { state = normalize(o); save(); }, load, save, blank, set onError(f) { onError = f; }, set onSave(f) { onSave = f; }, normalize, replace,
    ver: () => ver, failed: () => bad, broken: () => broke, stale: () => { try { return localStorage.getItem(KEY) !== raw; } catch (e) { return false; } }, // stale: 다른 창이 기록을 바꿈
    ds, pd, today, addD, diff, rel, mmss, parseTime, p2, ex, allEx, day, sess, ensure, clean, sessions, nth, uid, isMain, kg, num, vol, oneRM, eff, stats, hist,
    newItem, copySets, copyItems, rtOf, routines, rtName, minutes, totals, volText, match
  };
})();
