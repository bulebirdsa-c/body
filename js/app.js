/* 화면과 동작 */
(function () {
  'use strict';
  if (!window.EXDB || !window.FIG || !window.DB || !window.EXPORT || !window.SYNC) return; // 파일이 덜 받아졌으면 시작하지 않음(기록 보호). 안내는 index.html
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const { ds, pd, today, addD, rel, mmss, p2, ex, num, isMain } = DB;
  const VERSION = '1.6.1';

  /* ---------- 아이콘 ---------- */
  const P = {
    grip: 'M4 15h16v2H4zm0-4h16v2H4zm0-4h16v2H4z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z', add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', down: 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z', up: 'M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z',
    right: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z', play: 'M9 6v12l7-6z', drop: 'M7 10l5 5 5-5z', del: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z', check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z', star0: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
    info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z', menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
    search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    cloud: 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z',
    more: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z', mute: 'M3 9v6h4l5 5V4L7 9H3zm18 .4L19.6 8 17 10.6 14.4 8 13 9.4l2.6 2.6-2.6 2.6 1.4 1.4 2.6-2.6 2.6 2.6 1.4-1.4-2.6-2.6z',
    skip: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z', img: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
    gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
    gym: 'M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z',
    note: 'M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h10v2H7zm0 4h7v2H7z', timer: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z',
    cam: 'M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z', reply: 'M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z',
    unfold: 'M12 5.83L15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z', tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    chart: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z', x: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18.2a8.2 8.2 0 1 1 0-16.4 8.2 8.2 0 0 1 0 16.4zM15.6 7L12 10.6 8.4 7 7 8.4l3.6 3.6L7 15.6 8.4 17l3.6-3.6 3.6 3.6 1.4-1.4-3.6-3.6L17 8.4z',
    calc: 'M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 16H5V5h14v14zM6.2 7.7h5v1.5h-5zM13 15.7h5v1.5h-5zM13 13.2h5v1.5h-5zM8 18h1.5v-2h2v-1.5h-2v-2H8v2H6V16h2zM14 11l1.5-1.5L17 11l1-1-1.5-1.5L18 7l-1-1-1.5 1.5L14 6l-1 1 1.5 1.5L13 10z',
    save: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z', load: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z', phone: 'M16 1H8a2 2 0 0 0-2 2v18c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 17H8V5h8v13z', list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z'
  };
  const I = n => `<svg class="ic" viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;
  const IB = (n, a, label, x) => `<button class="ib" data-a="${a}" aria-label="${label}" ${x || ''}>${I(n)}</button>`;

  /* ---------- 화면 쌓기 ---------- */
  const cur = { d: today(), r: 1 };
  let stack = [{ n: 'day' }], overlays = [];
  const top = () => stack[stack.length - 1];
  const SCR = {}, ACT = {}, INP = {}, AFTER = {};
  function render(resetScroll) {
    const s = top(), box = $('#screen'), old = $('.scroll', box), y = old && !resetScroll ? old.scrollTop : 0;
    box.innerHTML = SCR[s.n](s); const el = $('.scroll', box); if (el) el.scrollTop = y;
    if (AFTER[s.n]) AFTER[s.n](s);
    syncBar();
    floatUpdate(); wake();
  }
  // 구글 로그인이 풀려 기록이 올라가지 않을 때 첫 화면 위에 알림
  function syncBar() { const o = $('.syncbar'); if (o) o.remove(); if (SYNC.st.need && stack.length === 1) $('#screen').insertAdjacentHTML('afterbegin', `<button class="syncbar" data-a="gLogin">${I('cloud')}<span>기록이 구글 드라이브에 저장되지 않고 있습니다. 눌러서 다시 로그인하세요</span></button>`); }
  const go = s => { stack.push(s); render(true); };
  const setRoot = n => { stack = [{ n }]; render(true); };
  function back() {
    if (overlays.length) { closeOv(); return true; }
    const s = top();
    if (s.onBack && s.onBack(s)) return true;
    if (stack.length > 1) { stack.pop(); render(true); return true; }
    return false;
  }
  ACT.back = () => back();
  // 휴대폰의 뒤로 가기 버튼
  let guard = false;
  const arm = () => { if (!guard) { history.pushState({ g: 1 }, ''); guard = true; } };
  addEventListener('popstate', () => { guard = false; if (back()) arm(); else toast('한 번 더 누르면 앱이 종료됩니다'); });
  document.addEventListener('click', arm, true);

  // 네모 밖을 누르면 취소. 글자를 끌어 고르다가 밖에서 손을 뗀 경우는 닫지 않음. 넓은 화면의 앱 바깥 검은 부분도 포함
  let downAt = null, downOut = false; const outside = t => !(t.closest && t.closest('#app'));
  document.addEventListener('pointerdown', e => { downAt = e.target; downOut = outside(e.target); }, true);
  document.addEventListener('click', e => { if (overlays.length && downOut && outside(e.target)) closeOv(); }, true);
  function openOv(html, cls, bind) {
    const el = document.createElement('div'); el.className = 'lay ' + (cls || ''); el.innerHTML = html;
    el.addEventListener('click', e => { if (e.target === el && downAt === el) closeOv(el); });
    $('#ov').appendChild(el); overlays.push(el); if (bind) bind(el); return el;
  }
  function closeOv(el) { el = el || overlays[overlays.length - 1]; if (!el) return; overlays = overlays.filter(o => o !== el); el.remove(); }
  function dialog(title, body, btns, bind) {
    const el = openOv(`<div class="dlg" role="dialog" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="bd">${body}</div><div class="bt">${(btns || [['닫기']]).map((b, i) => `<button data-b="${i}" class="${b[2] || ''}">${b[0]}</button>`).join('')}</div></div>`, '', bind);
    $$('[data-b]', el).forEach(b => b.onclick = () => { const f = (btns || [['닫기']])[b.dataset.b][1]; if (!f || f(el) !== false) closeOv(el); });
    return el;
  }
  const confirmD = (t, m, yes, fn) => dialog(t, `<p>${esc(m)}</p>`, [['취소'], [yes, fn, 'red']]);
  function sheet(items) { // [아이콘 또는 html, 이름, 함수]
    const el = openOv(`<div class="sheet">${items.map((i, k) => `<button class="o" data-k="${k}">${P[i[0]] ? I(i[0]) : i[0]}<span>${esc(i[1])}</span></button>`).join('')}</div>`, 'btm');
    $$('[data-k]', el).forEach(b => b.onclick = () => { closeOv(el); items[b.dataset.k][2](); });
  }
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2300); }
  DB.onError = toast;
  const commit = () => { DB.save(); render(); };

  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset, b, e); });
  document.addEventListener('input', e => { const b = e.target.closest('[data-i]'); if (b) INP[b.dataset.i](b, b.dataset); });
  document.addEventListener('focusin', e => { if (e.target.matches('.ed input,.te input')) setTimeout(() => e.target.select && e.target.select(), 0); });
  // 좌우로 밀기
  let tx = null;
  document.addEventListener('touchstart', e => { const z = e.target.closest('[data-swipe]'); tx = z && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, a: z.dataset.swipe } : null; }, { passive: true });
  document.addEventListener('touchend', e => { if (!tx) return; const t = e.changedTouches[0], dx = t.clientX - tx.x, dy = t.clientY - tx.y; if (Math.abs(dx) > 70 && Math.abs(dy) < 45) ACT[tx.a]({ s: dx < 0 ? 1 : -1 }); tx = null; });

  /* ---------- 끌어서 순서 바꾸기 ----------
     [data-sl] 안의 [data-sort] 들. 손잡이(.hd)는 바로, 나머지 부분은 길게 누르면 끌 수 있음 */
  const move = (L, a, b) => L.splice(b, 0, L.splice(a, 1)[0]);
  const DROP = { day: (a, b) => { move(DB.sess(cur.d, cur.r).items, a, b); commit(); }, tpl: (a, b) => { move(top().t.items, a, b); render(); }, tray: (a, b) => { const p = top(); move(p.sel, a, b); p.mv = null; draw(p, true); } };
  let so = null, noClick = 0;
  function soStart() {
    const el = so.el, box = el.closest('[data-sl]'); let sc = box; while (sc && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    const L = $$('[data-sort]', box); if (L.length < 2) { so = null; return; }
    const X = box.dataset.sl === 'tray', SP = X ? 'scrollLeft' : 'scrollTop'; if (X) { so.y0 = so.x0; so.y = so.x; }
    Object.assign(so, { on: true, X, SP, box, sc, L, i: L.indexOf(el), st: sc ? sc[SP] : 0, R: L.map(x => { const r = x.getBoundingClientRect(); return X ? { t: r.left, h: r.width } : { t: r.top, h: r.height }; }) });
    so.gap = L.length > 1 ? Math.max(0, so.R[1].t - so.R[0].t - so.R[0].h) : 0; so.to = so.i; tx = null; el.classList.add('drag'); box.classList.add('sorting'); if (navigator.vibrate) navigator.vibrate(12); so.raf = requestAnimationFrame(soScroll);
  }
  function soMove() {
    const { L, R, i, el, sc, SP } = so, F = so.X ? 'translateX' : 'translateY', dy = so.y - so.y0 + (sc ? sc[SP] - so.st : 0), mid = R[i].t + R[i].h / 2 + dy; el.style.transform = `${F}(${dy}px)`;
    let to = 0; R.forEach((r, k) => { if (k !== i && r.t + r.h / 2 < mid) to++; }); so.to = to; const s = R[i].h + so.gap;
    L.forEach((x, k) => { if (k !== i) x.style.transform = k > i && k <= to ? `${F}(${-s}px)` : k < i && k >= to ? `${F}(${s}px)` : ''; });
  }
  function soScroll() { // 화면 끝에 가져가면 저절로 스크롤
    if (!so || !so.on) return; const sc = so.sc; if (sc) { const r = sc.getBoundingClientRect(), P = so.SP, b = sc[P], e = so.X ? 34 : 50; if (so.y < (so.X ? r.left : r.top) + e) sc[P] -= 7; else if (so.y > (so.X ? r.right : r.bottom) - e) sc[P] += 7; if (sc[P] !== b) soMove(); } so.raf = requestAnimationFrame(soScroll);
  }
  function soEnd(ok) {
    if (!so) return; const s = so; so = null; clearTimeout(s.tm); if (!s.on) return; cancelAnimationFrame(s.raf); if (!s.X || s.to !== s.i || Math.abs(s.x - s.x0) > 8) noClick = Date.now(); /* 담긴 운동을 천천히 누르고 그대로 떼면 누른 것으로 침 */ s.L.forEach(x => { x.style.transform = ''; }); s.el.classList.remove('drag'); s.box.classList.remove('sorting');
    if (ok && s.to !== s.i) (s.box._sort || DROP[s.box.dataset.sl])(s.i, s.to);
  }
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-sort]'); if (!el || so || e.button || !e.isPrimary || e.target.closest('input,select')) return; const h = e.target.closest('.hd');
    so = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, tray: !!el.closest('[data-sl=tray]') }; if (h) soStart(); else so.tm = setTimeout(() => so && soStart(), so.tray ? 220 : 380);
  });
  document.addEventListener('pointermove', e => { if (!so || e.pointerId !== so.id) return; so.x = e.clientX; so.y = so.on && so.X ? e.clientX : e.clientY; if (so.on) soMove(); else if (Math.hypot(e.clientX - so.x0, e.clientY - so.y0) > 8) { clearTimeout(so.tm); if (so.tray && e.pointerType === 'mouse') { soStart(); if (so) { so.y = e.clientX; soMove(); } } else so = null; } });
  document.addEventListener('pointerup', e => { if (so && e.pointerId === so.id) soEnd(true); }); document.addEventListener('pointercancel', () => soEnd(false));
  document.addEventListener('touchmove', e => { if (so && so.on && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('click', e => { if (Date.now() - noClick < 300) { noClick = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('[data-sort]')) e.preventDefault(); });

  /* ---------- 공통 조각 ---------- */
  const TN = { M: '메인세트', W: '웜업세트', D: '드랍세트', F: '실패세트', S: '스킵세트' };
  const TI = { M: '본 운동 세트입니다. 세트 수와 볼륨에 포함됩니다.', W: '몸을 푸는 가벼운 세트입니다. 세트 수와 볼륨에는 포함되지 않습니다.', D: '쉬지 않고 무게를 낮춰 이어서 하는 세트입니다.', F: '더 들 수 없을 때까지 하는 세트입니다.', S: '건너뛴 세트입니다. 세트 수와 볼륨에는 포함되지 않습니다.' };
  const hasR = k => k === 'wr' || k === 'lr' || k === 'r' || k === 'rt', hasS = k => k === 't' || k === 'rt' || k === 'cd';
  const vals = (it, s) => {
    const k = ex(it.ex).kind, o = [];
    if (k === 'wr' || k === 'lr') o.push([num(s.w || 0), k === 'lr' ? '단계' : it.u || 'kg']); if (hasR(k)) o.push([s.r || 0, '회']);
    if (hasS(k)) o.push([mmss(s.s), '']); if (k === 'cd') o.push([num(s.km || 0), 'km']); return o;
  };
  const setNo = (it, i) => { const s = it.sets[i]; return s.t !== 'M' ? s.t : String(it.sets.slice(0, i + 1).filter(x => x.t === 'M').length); };
  const grid5 = it => `<div class="grid5">${it.sets.map((s, i) => `<div class="${s.d ? 'dn' : ''}"><div class="h t${s.t}">${s.t === 'M' ? setNo(it, i) + '세트' : TN[s.t].slice(0, 2)}</div>${vals(it, s).map(v => `<div>${v[0]}<small>${v[1]}</small></div>`).join('')}${s.rest ? `<div>${mmss(s.rest)}</div>` : ''}</div>`).join('')}</div>`;
  const ssName = (items, it) => { if (!it.ss) return ''; const g = [...new Set(items.filter(x => x.ss).map(x => x.ss))]; return '슈퍼세트 ' + String.fromCharCode(65 + g.indexOf(it.ss)); };
  const dateLine = d => { const n = DB.nth(d); return `${rel(d)}${n ? `  ·  ${n}번째 기록` : ''}`; };
  const COLORS = ['#2196f3', '#3f51b5', '#7e57c2', '#c2418c', '#d9534f', '#e67e22', '#c9a227', '#43a047', '#00897b', '#607d8b'];
  function pickColor(c, fn) { const el = dialog('색 선택', `<div class="pal">${COLORS.map(x => `<button style="background:${x}" class="${x === c ? 'on' : ''}" data-c="${x}" aria-label="${x}"></button>`).join('')}</div>`, [['취소']]); $$('[data-c]', el).forEach(b => b.onclick = () => { closeOv(el); fn(b.dataset.c); }); }
  function ask(title, val, fn, o) {
    o = o || {}; const el = dialog(title, (o.note ? `<p class="sub">${o.note}</p>` : '') + (o.area ? `<textarea maxlength="1000">${esc(val)}</textarea>` : `<input type="${o.type || 'text'}" ${o.type === 'number' ? 'inputmode="numeric" min="0"' : ''} maxlength="60" value="${esc(val)}">`), [['취소'], ['확인', d => fn($('textarea,input', d).value.trim())]]);
    const i = $('textarea,input', el); if (o.type !== 'date') i.focus(); i.onkeydown = e => { if (e.key === 'Enter' && !o.area && !e.isComposing) $('[data-b="1"]', el).click(); };
  }

  /* ---------- 하루 화면 ---------- */
  function headDay() {
    return `<div class="dayh">${IB('down', 'toCal', '달력 열기')}<button class="grow" data-a="toCal" style="text-align:left"><div class="d">${cur.d}</div><div class="sub">${dateLine(cur.d)}</div></button>
      <div class="r">${cur.d !== today() ? '<button class="pill" data-a="today">오늘</button>' : ''}<button class="pill" data-a="routine">루틴</button></div></div>`;
  }
  const navBar = (on, n) => `<nav class="nav"><button class="t ${on === 0 ? 'on' : ''}" data-a="tabDay" aria-label="운동">${I('gym')}${n ? `<span class="bdg">${n}</span>` : ''}</button><button class="t ${on === 1 ? 'on' : ''}" data-a="tabMemo" aria-label="메모">${I('note')}</button>${on === 0 ? `<button class="fab" data-a="addEx" aria-label="운동 추가">${I('add')}</button>` : ''}</nav>`;
  const HD = `<span class="hd" aria-hidden="true">${I('grip')}</span>`;
  const lite = c => `color-mix(in srgb, ${esc(c)} 62%, #fff)`; // 어두운 바탕에서 읽히도록 밝게
  SCR.day = p => {
    const S = DB.sess(cur.d, cur.r), D = DB.day(cur.d), rn = DB.S.settings.rounds, has = S && S.items.length; let body;
    if (!has) body = `<div style="text-align:right;padding:8px 16px 0">${esc(rn[cur.r - 1])}</div><div class="empty">${I('gym')}<div><b>${esc(rn[cur.r - 1])} 운동 기록</b>이 없습니다<br>우측 하단 + 버튼을 눌러 추가해보세요</div></div><div class="hint">하루에 운동을 여러번 하시나요?<br>회차를 선택해서 구분해보세요<br>운동 시간 등이 별도로 기록됩니다</div>`;
    else {
      const T = DB.totals([S]), RT = DB.routines(S); p.open = p.open || {};
      body = `<div class="dayact"><button class="out" data-a="export">내보내기</button><button class="out" data-a="delSess">삭제</button></div>
      <div class="rname"><div class="rts">${RT.length ? RT.map(r => `<div><span class="sw" style="background:${esc(r.color)}"></span><span class="ell" ${RT.length > 1 ? `style="color:${lite(r.color)}"` : ''}>${esc(r.name)}</span>${RT.length > 1 ? `<small>${r.sets}세트</small>` : ''}</div>`).join('') : '<div>자유 운동</div>'}</div><button class="ib" data-a="sessMenu" aria-label="기록 메뉴" style="color:var(--blue)">${I('more')}</button></div>
      <div class="rsum"><span>운동시간: ${T.min}분</span><button class="link" data-a="editMin">수정</button><span class="n"><span>${T.sets}세트</span><span>${DB.volText(T.vol)}</span></span></div>
      <div data-sl="day">${S.items.map((it, i) => { const e = ex(it.ex), m = it.sets.filter(isMain), o = p.open[it.id], rt = RT.length > 1 && DB.rtOf(S, it); return `<section class="card ${it.ss ? 'ss' : ''}" data-sort="${i}" ${rt ? `style="border-left:4px solid ${esc(rt.color)}"` : ''}><button class="dc-t" data-a="openWk" data-n="${i}">${HD}<span class="grow">${rt ? `<span class="rtag" style="color:${lite(rt.color)}">${esc(rt.name)}</span>` : ''}${it.ss ? `<span class="sstag">${ssName(S.items, it)}</span>` : ''}${esc(e.id)}</span>${FIG.figure(e, 0)}${FIG.figure(e, 1)}</button>
        <div class="dc-b"><span>${m.filter(s => s.d).length}/${m.length} 세트</span><button class="link" data-a="fold" data-id="${it.id}" style="margin-left:6px">${o ? '접기' : '펼치기'}</button><span class="grow"></span><button class="link" data-a="delItem" data-n="${i}">삭제</button></div>${o ? grid5(it) : ''}</section>`; }).join('')}</div>${S.items.length > 1 ? '<div class="sub" style="text-align:center;padding:2px 0 12px">운동 왼쪽의 ≡ 를 끌면 순서가 바뀝니다</div>' : ''}`;
    }
    return headDay() + `<div class="scroll" data-swipe="dayMove" style="display:flex;flex-direction:column">${body}</div>
      <div class="rounds"><div class="seg">${rn.map((n, i) => { const c = (DB.sess(cur.d, i + 1) || { items: [] }).items.length; return `<button class="ell ${cur.r === i + 1 ? 'on' : ''}" style="overflow:visible" data-a="round" data-n="${i + 1}">${esc(n)}${c ? `<span class="bdg">${c}</span>` : ''}</button>`; }).join('')}</div>${IB('edit', 'roundNames', '회차 이름 바꾸기', 'style="color:#9b9ba0"')}</div>
      ${navBar(0, has ? S.items.length : 0)}`;
  };
  ACT.toCal = () => { const [y, m] = cur.d.split('-').map(Number); calYM = [y, m]; setRoot('cal'); };
  ACT.today = () => { cur.d = today(); const [y, m] = cur.d.split('-').map(Number); calYM = [y, m]; render(true); };
  ACT.dayMove = o => { cur.d = addD(cur.d, o.s); render(true); };
  ACT.tabDay = () => setRoot('day'); ACT.tabMemo = () => setRoot('memo');
  ACT.round = o => { cur.r = +o.n; render(true); };
  ACT.fold = o => { const p = top(); p.open[o.id] = !p.open[o.id]; render(); };
  ACT.roundNames = () => { const r = DB.S.settings.rounds; dialog('회차 이름', r.map((n, i) => `<label class="lb">${i + 1}번째<input type="text" maxlength="8" value="${esc(n)}"></label>`).join(''), [['취소'], ['확인', el => { DB.S.settings.rounds = $$('input', el).map((x, i) => x.value.trim() || (i + 1) + '회차'); commit(); }]]); };
  ACT.addEx = () => { const d = cur.d, r = cur.r; pick(sel => { const S = DB.ensure(d, r); S.items.push(...toItems(sel)); DB.save(); }); };
  ACT.delSess = () => confirmD('기록 삭제', `${cur.d} ${DB.S.settings.rounds[cur.r - 1]} 기록을 모두 삭제할까요? 되돌릴 수 없습니다.`, '삭제', () => { delete DB.day(cur.d).s[cur.r]; DB.clean(cur.d); stopTimer(); commit(); });
  ACT.delItem = o => { const S = DB.sess(cur.d, cur.r), it = S.items[o.n]; confirmD('운동 삭제', `'${it.ex}' 기록을 삭제할까요?`, '삭제', () => { S.items.splice(o.n, 1); if (DB.S.timer && DB.S.timer.id === it.id) stopTimer(); fixSS(S.items); DB.clean(cur.d); commit(); }); };
  const fixSS = items => items.forEach(i => { if (i.ss && items.filter(x => x.ss === i.ss).length < 2) delete i.ss; });
  ACT.editMin = () => { const S = DB.sess(cur.d, cur.r); ask('운동시간(분)', DB.minutes(S), v => { if (v === '') delete S.min; else S.min = Math.min(1440, Math.max(0, Math.round(+v || 0))); commit(); }, { type: 'number', note: '비우고 확인하면 세트를 체크한 시간으로 자동 계산합니다.' }); };
  ACT.sessMenu = () => {
    const S = DB.sess(cur.d, cur.r), RT = DB.routines(S), many = RT.length > 1;
    // 루틴 하나의 이름이나 색을 바꾸면 그 루틴의 운동에 모두 적용
    const upd = (r, k, v) => { if (many && !v) { toast('이름을 입력해주세요'); return false; } if (!r) { if (k === 'rn') { if (v) S.name = v; else delete S.name; } else S.color = v; return commit(); }
      S.items.forEach(it => { const q = DB.rtOf(S, it); if (q && q.name === r.name && q.color === r.color && it.rn) { if (k === 'rn' && !v) { delete it.rn; delete it.rc; } else it[k] = v; } });
      if (S.name === r.name && (S.color || '#2196f3') === r.color) { if (k === 'rc') S.color = v; else if (v) S.name = v; else { delete S.name; delete S.color; } } commit(); };
    const LR = many ? RT : [RT[0]];
    sheet([...LR.flatMap(r => [['edit', (many ? `'${r.name}' ` : '') + '이름 바꾸기', () => ask('운동 이름', r ? r.name : '', v => upd(r, 'rn', v))],
      [`<i style="background:${esc(r ? r.color : S.color || 'transparent')}"></i>`, (many ? `'${r.name}' ` : '') + '색 바꾸기', () => pickColor(r ? r.color : S.color, c => upd(r, 'rc', c))]]),
      ['list', '운동 순서 바꾸기', () => reorder(S.items, commit)], ['tune', '슈퍼세트 묶기', () => superset(S.items, commit)],
      ['save', '템플릿으로 저장', () => ask('템플릿 이름', DB.rtName(S), v => { if (!v) { toast('이름을 입력해주세요'); return false; } DB.S.templates.push({ id: DB.uid(), name: v, color: (RT[0] || S).color || COLORS[0], items: DB.copyItems(S.items) }); DB.save(); toast('템플릿에 저장했습니다'); })],
      ['note', '다른 날짜로 복사', () => ask('복사할 날짜', today(), v => { if (!v) return false; const N = DB.ensure(v, cur.r); const C = DB.copyItems(S.items); S.items.forEach((x, i) => { const q = DB.rtOf(S, x); if (q) { C[i].rn = q.name; C[i].rc = q.color; } }); if (!N.items.length) { N.name = S.name; N.color = S.color; } N.items.push(...C); cur.d = v; commit(); toast(v + ' 에 복사했습니다'); }, { type: 'date' })]]);
  };
  function reorder(items, done) {
    const el = dialog('운동 순서', '<div></div>', [['완료', done]]), bx = $('.bd div', el);
    (function draw() {
      bx.innerHTML = items.map((it, i) => `<div class="li" data-sort="${i}">${HD}<span class="grow">${i + 1}. ${esc(it.ex)}</span><button class="ib" data-m="-1" data-n="${i}" aria-label="위로" ${i ? '' : 'disabled style="opacity:.25"'}>${I('up')}</button><button class="ib" data-m="1" data-n="${i}" aria-label="아래로" ${i < items.length - 1 ? '' : 'disabled style="opacity:.25"'}>${I('down')}</button></div>`).join('');
      bx.dataset.sl = 'dlg'; bx._sort = (a, b) => { move(items, a, b); draw(); };
      $$('[data-m]', bx).forEach(b => b.onclick = () => { const a = +b.dataset.n, c = a + +b.dataset.m; [items[a], items[c]] = [items[c], items[a]]; draw(); });
    })();
  }
  function superset(items, done) {
    if (items.length < 2) return toast('운동이 2개 이상 있어야 묶을 수 있습니다');
    dialog('슈퍼세트', `<p class="sub">쉬지 않고 번갈아 할 운동을 2개 이상 고르세요. 묶인 운동을 한 바퀴 돌면 휴식 타이머가 시작됩니다.</p>` + items.map((it, i) => `<label class="chk"><input type="checkbox" value="${i}" ${it.ss ? 'checked' : ''}><span>${it.ss ? `<span class="sstag">${ssName(items, it)}</span>` : ''}${esc(it.ex)}</span></label>`).join(''),
      [['모두 풀기', () => { items.forEach(i => delete i.ss); done(); }], ['취소'], ['묶기', el => { const n = $$('input:checked', el).map(x => +x.value); if (n.length < 2) { toast('2개 이상 골라주세요'); return false; } const id = DB.uid(); n.forEach(k => items[k].ss = id); fixSS(items); done(); }]]);
  }

  /* ---------- 메모 ---------- */
  SCR.memo = () => {
    const D = DB.day(cur.d), o = Object.keys(DB.S.days).filter(d => DB.S.days[d].memo && d !== cur.d).sort().reverse(), S = DB.sess(cur.d, cur.r);
    return headDay() + `<textarea class="memo" data-i="memo" maxlength="3000" placeholder="오늘 컨디션, 식단, 몸무게 등을 간단히 적어보세요. 자동으로 저장됩니다.">${esc(D && D.memo)}</textarea>${o.length ? `<div class="mlist"><div class="sub" style="padding-bottom:6px">다른 날 메모</div>${o.slice(0, 50).map(d => `<button data-a="memoGo" data-d="${d}"><span class="sub">${d}</span><div class="ell">${esc(DB.S.days[d].memo)}</div></button>`).join('')}</div>` : ''}${navBar(1, S ? S.items.length : 0)}`;
  };
  INP.memo = el => { const d = cur.d, D = DB.S.days[d] || (DB.S.days[d] = { s: {} }); if (el.value.trim()) D.memo = el.value; else delete D.memo; DB.clean(d); DB.save(); };
  ACT.memoGo = o => { cur.d = o.d; render(true); };

  /* ---------- 운동 고르기 ---------- */
  function pick(done, o) { go(Object.assign({ n: 'pick', tab: 'cat', cat: null, group: null, tag: '전체', q: '', sort: 'recent', asc: {}, fav: false, sel: [], done, onBack: pickBack }, o)); }
  function toItems(sel) { const ss = {}; return sel.map(x => { const it = DB.newItem(x.ex); if (x.ss) it.ss = ss[x.ss] || (ss[x.ss] = DB.uid()); return it; }); }
  function pickBack(p) {
    if (p.group) { p.group = null; p.tag = '전체'; draw(p); return true; }
    if (p.q) { p.q = ''; $('.srch').value = ''; draw(p); return true; }
    if (p.tab === 'cat' && p.cat) { p.cat = null; draw(p); return true; }
    if (p.sel.length && !p.sure) { confirmD('운동 추가 취소', '고른 운동을 추가하지 않고 나갈까요?', '나가기', () => { p.sure = 1; setTimeout(back); }); return true; }
  }
  const isFav = id => DB.S.favs.includes(id);
  const recentIds = () => { const m = DB.stats(), t = today(), a = addD(t, -30); return new Set(DB.allEx().map(e => e.id).filter(id => m[id] && m[id].hist.some(h => h.d >= a && h.d <= t))); };
  const isCardio = e => e.part === '유산소';
  function pool(p) {
    const A = DB.allEx();
    if (p.q) return A.filter(e => DB.match(p.q, e.group) || (e.variant && DB.match(p.q, e.variant)) || (!/^[ㄱ-ㅎ\s]+$/.test(p.q) && DB.match(p.q, e.id)));
    if (p.tab === 'recent') { const r = recentIds(); return A.filter(e => r.has(e.id)); }
    if (p.tab === 'fav') return A.filter(e => isFav(e.id));
    if (p.tab === 'cardio') return A.filter(isCardio);
    if (p.tab === 'cat') return A.filter(e => e.part === p.cat);
    return A;
  }
  const cntText = o => o && o.n ? `${o.n}번, ${rel(o.last)}` : '';
  SCR.pick = p => `<header class="top" style="background:none">${IB('back', 'back', '뒤로')}<input class="srch" data-i="search" type="text" enterkeyhint="search" autocomplete="off" placeholder="Search(스쿼트, ㅅㅋㅌ ...)" aria-label="운동 검색" value="${esc(p.q)}">${IB('add', 'newEx', '새 운동 만들기')}</header>
    <div class="tabs" id="pt"></div><div id="ps"></div><div class="scroll" id="pb"></div>${p.one ? '' : '<div class="tray" id="py"></div>'}<div class="foot" id="pf"></div>`;
  AFTER.pick = p => draw(p, true);
  function draw(p, keep) {
    const tab = (k, t) => `<button class="${!p.q && p.tab === k ? 'on' : ''}" data-a="ptab" data-k="${k}">${t}</button>`, on = !p.q;
    $('#pt').innerHTML = `<button class="${on && p.tab === 'cat' && !p.cat ? 'on' : ''}" data-a="ptab" data-k="cat">분류</button><span class="sep"></span><div class="ts">` + tab('all', '전체') + tab('recent', '최근 30일') + tab('fav', '즐겨찾기') + tab('cardio', '유산소') + [...EXDB.parts, '전신', '스트레칭'].map(k => `<button class="${on && p.tab === 'cat' && p.cat === k ? 'on' : ''}" data-a="pcat" data-k="${k}">${k}</button>`).join('') + '</div>';
    const tb = $('#pt .ts'), ta = $('.on', tb); tb.scrollLeft = p.tsx || 0; if (ta && p.tsk !== p.tab + p.cat) tb.scrollLeft = ta.offsetLeft - (tb.clientWidth - ta.offsetWidth) / 2; p.tsk = p.tab + p.cat; p.tsx = tb.scrollLeft; tb.onscroll = () => { p.tsx = tb.scrollLeft; };
    const cats = on && p.tab === 'cat' && !p.cat && !p.group, so = (k, t) => { const u = p.sort === k, a = p.asc[k] ? '↓' : '↑'; return `<button class="${u ? 'on' : ''}" data-a="psort" data-k="${k}">${k === 'name' ? (p.asc.name ? '↑' : '↓') : a} ${t}</button>`; };
    $('#ps').innerHTML = cats ? '' : `<div class="sorts">${so('recent', '최근')}${so('freq', '빈도')}${so('name', '이름')}<span class="grow"></span><button class="${p.fav ? 'st' : ''}" data-a="pfav" aria-label="즐겨찾기만 보기" aria-pressed="${p.fav}">${I(p.fav ? 'star' : 'star0')}</button></div>`;
    const bx = $('#pb'), y = bx.scrollTop; bx.innerHTML = cats ? catView() : p.group ? groupView(p) : listView(p); bx.scrollTop = keep ? y : p.group ? 0 : p.y || 0;
    if (!p.one) {
      const ty = $('#py'), tl = ty.scrollLeft, grew = p.sel.length > (p.seln || 0); p.seln = p.sel.length; if (p.mv != null && !p.sel[p.mv]) p.mv = null; ty.dataset.sl = 'tray';
      ty.innerHTML = p.sel.map((x, i) => `<div class="tr ${p.mv === i ? 'mv' : ''}" data-sort="${i}">${`<button class="bx" data-a="pmove" data-n="${i}" aria-label="${esc(x.ex)} 순서 옮기기">${FIG.figure(ex(x.ex), 0)}</button>`}<span class="nn">N</span><span class="no">${p2(i + 1)}</span><button class="x" data-a="punsel" data-n="${i}" aria-label="${esc(x.ex)} 빼기">${I('x')}</button><p class="ell">${x.ss ? '🔗' : ''}${esc(x.ex)}</p></div>`).join('') + (p.mv != null ? '<button class="tr ph" data-a="pmove" data-n="-1">맨 뒤로<br>옮기기</button>' : '<div class="tr ph">이 위치에<br>추가됩니다</div>');
      ty.scrollLeft = grew ? 1e5 : tl;
      $('#pf').innerHTML = `${IB('info', 'pinfo', '도움말')}<button class="link" data-a="pss" ${p.sel.length > 1 ? '' : 'disabled'}>슈퍼세트</button><button class="big" data-a="pdone" style="${p.sel.length ? 'background:#1b1d25;color:var(--blue)' : ''}" ${p.sel.length ? '' : 'disabled'}>완료</button>`;
    } else $('#pf').innerHTML = '<span class="sub grow">바꿀 운동을 하나 고르세요</span>';
  }
  function catView() {
    const A = DB.allEx(), n = f => A.filter(f).length, b = (k, t, c) => `<button data-a="${EXDB.extra.includes(k) && k !== '유산소' ? 'pcat' : 'ptab'}" data-k="${k}">${t} <i>${c}</i></button>`;
    return `<div class="cat"><div class="l">${b('all', '전체', A.length)}${b('recent', '최근 30일', recentIds().size)}${b('fav', '즐겨찾기', A.filter(e => isFav(e.id)).length)}${b('cardio', '유산소', n(isCardio))}${b('전신', '전신', n(e => e.part === '전신'))}${b('스트레칭', '스트레칭', n(e => e.part === '스트레칭'))}</div>
      <div class="p">${EXDB.parts.map((k, i) => `${i === 2 ? '<span style="width:100%"></span>' : ''}<button data-a="pcat" data-k="${k}">${FIG.bodyPart(k)}${k} <i>${n(e => e.part === k)}</i></button>`).join('')}</div></div>`;
  }
  function sorter(p) {
    const f = p.asc[p.sort] ? -1 : 1;
    return (a, b) => p.sort === 'name' ? f * a.name.localeCompare(b.name, 'ko') : p.sort === 'freq' ? f * (b.n - a.n) : (!a.last - !b.last) || f * (a.last < b.last ? 1 : a.last > b.last ? -1 : 0);
  }
  function listView(p) {
    const m = DB.stats(), G = {}, L = [];
    pool(p).forEach(e => { if (p.fav && !isFav(e.id)) return; const gk = e.part + '|' + e.group; let g = G[gk]; if (!g) L.push(g = G[gk] = { name: e.group, part: e.part, v: [], n: 0, last: '' }); g.v.push(e); const s = m[e.id]; if (s) { g.n += s.n; if (s.last > g.last) { g.last = s.last; } if (!g.b || s.n > g.bn) { g.b = e; g.bn = s.n; } } });
    if (!L.length) return `<div class="empty" style="height:100%"><div>${p.q ? '찾는 운동이 없습니다<br>오른쪽 위 + 로 새 운동을 만들 수 있습니다' : p.tab === 'fav' || p.fav ? '즐겨찾기한 운동이 없습니다<br>운동 옆의 별을 눌러보세요' : p.tab === 'recent' ? '최근 30일 동안 한 운동이 없습니다' : `${p.tab === 'cardio' ? '유산소' : p.cat} 운동이 아직 없습니다<br>오른쪽 위 + 로 새 운동을 만들 수 있습니다`}</div></div>`;
    return L.sort(sorter(p)).map(g => { const f = g.v.some(e => isFav(e.id)); return `<div class="row"><button class="m" data-a="pgroup" data-g="${esc(g.name)}" data-p="${g.part}">${FIG.figure(g.b || g.v[0], 0)}<span class="grow"><div class="ell">${esc(g.name)}</div><div class="sub">${g.n ? `총 ${g.n}번, ${rel(g.last)}` : '-'}${!p.cat || p.tab !== 'cat' || p.q ? ' · ' + g.part : ''}</div></span></button><button class="ib ${f ? 'st' : 'st0'}" data-a="gfav" data-g="${esc(g.name)}" data-p="${g.part}" data-id="${esc((g.b || g.v[0]).id)}" aria-label="${esc(g.name)} 즐겨찾기" aria-pressed="${f}">${I(f ? 'star' : 'star0')}</button><button class="ib go" data-a="pgroup" data-g="${esc(g.name)}" data-p="${g.part}" aria-label="${esc(g.name)} 종류 보기"><span>${g.v.length > 1 ? g.v.length : ''}</span>${I('play')}</button></div>`; }).join('');
  }
  function groupView(p) {
    const V = DB.allEx().filter(e => e.group === p.group && (!p.gp || e.part === p.gp)), m = DB.stats(), tags = [...new Set(V.flatMap(e => e.tags))], L = V.filter(e => p.tag === '전체' || e.tags.includes(p.tag)).filter(e => !p.fav || isFav(e.id)).map(e => ({ e, name: e.id, n: (m[e.id] || { n: 0 }).n, last: (m[e.id] || { last: '' }).last })).sort(sorter(p));
    return `<div class="chips">${['전체', ...tags].map(t => `<button class="${p.tag === t ? 'on' : ''}" data-a="ptag" data-t="${t}">${p.tag === t ? I('check') : ''}${t}</button>`).join('')}</div><div class="g2"><button class="vc back" data-a="back"><span>${esc(p.group)} 그룹</span><span>${L.length}개</span>${I('reply')}<span style="color:#b5b6bd;font-size:15px">뒤로 가기</span></button>
      ${L.map(({ e }) => `<div class="vc ${p.sel.some(x => x.ex === e.id) ? 'in' : ''}"><button data-a="psel" data-id="${esc(e.id)}" aria-label="${esc(e.id)} 선택"><span class="cnt">${cntText(m[e.id])}</span><span class="im">${FIG.figure(e, 0)}${FIG.figure(e, 1)}</span></button><div class="a"><button class="ib ${isFav(e.id) ? 'st' : 'st0'}" data-a="vfav" data-id="${esc(e.id)}" aria-label="즐겨찾기" aria-pressed="${isFav(e.id)}">${I(isFav(e.id) ? 'star' : 'star0')}</button><button class="ib" data-a="vmenu" data-id="${esc(e.id)}" aria-label="더보기" style="color:var(--sub)">${I('more')}</button></div><button class="n" data-a="psel" data-id="${esc(e.id)}"><div>${esc(e.id)}</div><div class="sub">${e.part} | ${EXDB.kinds[e.kind]}</div></button></div>`).join('')}</div>`;
  }
  INP.search = el => { const p = top(); p.q = el.value.trim(); p.group = null; p.tag = '전체'; p.y = 0; draw(p); };
  const clearQ = p => { p.q = ''; $('.srch').value = ''; };
  ACT.ptab = o => { const p = top(); clearQ(p); Object.assign(p, { tab: o.k, cat: null, group: null, tag: '전체', y: 0 }); draw(p); };
  ACT.pcat = o => { const p = top(); clearQ(p); Object.assign(p, { tab: 'cat', cat: o.k, group: null, tag: '전체', y: 0 }); draw(p); };
  ACT.psort = o => { const p = top(); if (p.sort === o.k) p.asc[o.k] = !p.asc[o.k]; p.sort = o.k; draw(p); };
  ACT.pfav = () => { const p = top(); p.fav = !p.fav; draw(p); };
  ACT.pgroup = o => { const p = top(); p.y = $('#pb').scrollTop; p.group = o.g; p.gp = o.p; p.tag = '전체'; draw(p); };
  ACT.ptag = o => { const p = top(); p.tag = o.t; draw(p); };
  ACT.gfav = o => { const ids = DB.allEx().filter(e => e.group === o.g && e.part === o.p).map(e => e.id), any = ids.some(isFav); DB.S.favs = any ? DB.S.favs.filter(x => !ids.includes(x)) : [...DB.S.favs, o.id]; DB.save(); toast(any ? '즐겨찾기에서 뺐습니다' : '즐겨찾기에 저장했습니다'); draw(top(), true); };
  ACT.vfav = o => { DB.S.favs = isFav(o.id) ? DB.S.favs.filter(x => x !== o.id) : [...DB.S.favs, o.id]; DB.save(); draw(top(), true); };
  ACT.psel = o => {
    const p = top(); if (p.one) { stack.pop(); p.done([{ ex: o.id }]); return render(); }
    if (p.sel.some(x => x.ex === o.id)) return toast('이미 고른 운동입니다'); p.mv = null; p.sel.push({ ex: o.id }); draw(p, true);
  };
  // 담긴 운동을 누르면 고르고, 옮길 자리를 누르면 그리로 이동. 끌어서 옮길 수도 있음
  ACT.pmove = o => {
    const p = top(), n = +o.n; if (p.sel.length < 2) return;
    if (p.mv == null) { p.mv = n; toast('옮길 자리를 눌러주세요'); } else { if (n !== p.mv) move(p.sel, p.mv, n < 0 ? p.sel.length - 1 : n); p.mv = null; } draw(p, true);
  };
  ACT.punsel = o => { const p = top(); p.mv = null; p.sel.splice(o.n, 1); fixSS(p.sel); draw(p, true); };
  ACT.pss = () => { const p = top(); superset(p.sel, () => draw(p, true)); };
  ACT.pdone = () => { const p = top(); stack.pop(); p.done(p.sel); render(true); };
  ACT.pinfo = () => dialog('운동 고르기', '<p>운동을 누르면 종류가 나오고, 종류를 누르면 아래에 담깁니다. 여러 개를 담은 뒤 완료를 누르세요.</p><p>담긴 운동을 누르고 옮길 자리를 누르면 순서가 바뀝니다. 꾹 눌러 끌어도 됩니다.</p><p>이름은 초성으로도 찾을 수 있습니다. 예: ㅂㅊㅍㄹㅅ</p><p>전에 했던 운동은 지난번 세트를 그대로 가져옵니다.</p><p>슈퍼세트는 쉬지 않고 번갈아 하는 운동을 묶는 기능입니다.</p>');
  ACT.vmenu = o => { const e = ex(o.id), a = [['list', '지난 기록 보기', () => showHist(o.id)]]; if (e.custom) a.push(['del', '이 운동 지우기', () => confirmD('운동 지우기', '목록에서 지웁니다. 이미 기록한 내용은 남습니다.', '지우기', () => { DB.S.custom = DB.S.custom.filter(c => c.id !== o.id); DB.S.favs = DB.S.favs.filter(x => x !== o.id); DB.save(); const p = top(); p.sel = p.sel.filter(x => x.ex !== o.id); p.group = null; draw(p); })]); sheet(a); };
  ACT.newEx = () => {
    const p = top(), opt = (a, s) => a.map(x => Array.isArray(x) ? `<option value="${x[0]}">${x[1]}</option>` : `<option ${x === s ? 'selected' : ''}>${x}</option>`).join('');
    dialog('새 운동 만들기', `<label class="lb">운동 이름<input type="text" maxlength="30" value="${esc(p.q)}"></label><label class="lb">부위<select id="np">${opt([...EXDB.parts, ...EXDB.extra], p.cat || '가슴')}</select></label><label class="lb">기록 방식<select id="nk">${opt(Object.entries(EXDB.kinds))}</select></label>`, [['취소'], ['만들기', el => {
      const n = $('input', el).value.trim(); if (!n) { toast('이름을 입력해주세요'); return false; } if (DB.allEx().some(e => e.id === n || e.group === n)) { toast('같은 이름의 운동이 있습니다'); return false; }
      DB.S.custom.push({ id: n, part: $('#np', el).value, kind: $('#nk', el).value }); DB.save(); clearQ(p); p.group = n; p.gp = null; p.tag = '전체'; p.fav = false; draw(p);
    }]]);
  };
  const setText = (it, s) => vals(it, s).map(v => v[0] + v[1]).join(' x ');
  function showHist(id) { const h = DB.hist(id).slice(-40).reverse(); dialog(id, h.length ? h.map(x => `<div class="li"><div><div class="sub">${x.d} · ${rel(x.d)}</div>${x.it.sets.map(s => `<span class="t${s.t}">${esc(setText(x.it, s))}</span>`).join(', ')}</div></div>`).join('') : '<p>아직 기록이 없습니다.</p>'); }

  /* ---------- 세트 기록 화면 ---------- */
  ACT.openWk = o => go({ n: 'wk', d: cur.d, r: cur.r, i: +o.n, open: null });
  const W = () => { const p = top(), S = DB.sess(p.d, p.r); return { p, S, it: S && S.items[p.i] }; };
  const nextIdx = it => it.sets.findIndex(s => !s.d && s.t !== 'S');
  SCR.wk = p => {
    const S = DB.sess(p.d, p.r); if (!S || !S.items.length) { stack.pop(); return SCR[top().n](top()); } p.i = Math.min(p.i, S.items.length - 1);
    const it = S.items[p.i], e = ex(it.ex), memo = DB.S.exMemo[it.ex];
    return `<header class="top">${IB('back', 'back', '뒤로')}<h1><button data-a="moveDate" style="display:flex;align-items:center">${p.d}${I('drop')}</button></h1>${IB('gear', 'settings', '설정')}${IB('add', 'wkAdd', '운동 추가')}</header>
    <div class="dots">${S.items.map((x, i) => `<button class="${i === p.i ? 'on' : nextIdx(x) < 0 ? 'fin' : ''}" data-a="wkGo" data-n="${i}" aria-label="${esc(x.ex)}"></button>`).join('')}</div>
    <div class="scroll" data-swipe="wkMove"><div class="wh"><span class="grow">${it.ss ? `<span class="sstag">${ssName(S.items, it)}</span>` : ''}${esc(e.id)}</span>${IB('info', 'exInfo', '운동 정보', 'style="color:#a3a4ab"')}<button class="link" data-a="swap">교체</button></div>
      <div class="ws" id="ws">${statHtml(p, it)}</div><button class="xm" data-a="exMemo">${memo ? esc(memo) : '운동별 메모를 등록해보세요'}</button>
      ${it.sets.map((s, i) => setHtml(p, it, s, i)).join('')}<div style="height:62px"></div></div>
    <div class="wt"><button data-a="bulk">${I('tune')}일괄수정</button><button data-a="loadSets">${I('note')}세트 불러오기</button><button data-a="addSet">${I('add')}세트 추가</button></div>
    <div class="bar wrap" id="bar">${barHtml(p, S, it)}</div>`;
  };
  function statHtml(p, it) {
    const k = ex(it.ex).kind, u = it.u || 'kg', cv = w => u === 'lb' ? w / .45359237 : w, r1 = x => num(Math.round(x * 10) / 10);
    const H = DB.hist(it.ex).filter(h => h.d < p.d).map(h => ({ it: h.it, s: DB.eff(h.it, h.d) })).filter(h => h.s.length), curS = it.sets.filter(isMain);
    const best = (a, f) => a.reduce((m, s) => { const v = f(s); return !m || v[0] > m[0] || (v[0] === m[0] && v[1] > m[1]) ? v : m; }, null);
    const col = (label, f, show, unit, extra) => {
      const c = f(curS, u), pv = H.length ? f(H[H.length - 1].s, H[H.length - 1].it.u) : null, bs = H.reduce((m, h) => { const v = f(h.s, h.it.u); return v && (!m || v[0] > m[0] || (v[0] === m[0] && v[1] > m[1])) ? v : m; }, null);
      const pr = c && bs && (c[0] > bs[0] + .001 || (Math.abs(c[0] - bs[0]) < .001 && c[1] > bs[1])); const t = v => v ? show(v) : '-';
      return `<div><div class="lb">${label}<span class="${pr ? 'st' : ''}" ${pr ? 'title="최고 기록"' : ''}>${I(pr ? 'star' : 'star0')}</span></div><div class="v">${t(c)}${c ? `<small>${unit}</small>` : ''}${extra || ''}</div>이전 ${t(pv)}${pv ? unit : ''}<br>최고 ${t(bs)}${bs ? unit : ''}</div>`;
    };
    const sum = (f) => (a) => a.length ? [a.reduce((x, s) => x + (f(s) || 0), 0), 0] : null, mx = f => a => a.length ? [Math.max(...a.map(s => f(s) || 0)), 0] : null;
    if (k === 'wr') return col('최대 무게', (a, q) => best(a, s => [DB.kg(s.w || 0, q), s.r || 0]), v => `${r1(cv(v[0]))} x ${v[1]}`, '') + col('최대 1RM', (a, q) => best(a, s => [DB.oneRM(DB.kg(s.w || 0, q), s.r || 0), 0]), v => r1(cv(v[0])), u, `<button class="calc" data-a="rm" aria-label="1RM 계산기">${I('calc')}</button>`) + col('볼륨', (a, q) => a.length ? [a.reduce((x, s) => x + DB.kg(s.w || 0, q) * (s.r || 0), 0), 0] : null, v => num(Math.round(cv(v[0]))), u);
    if (k === 'lr') return col('최대 단계', (a) => best(a, s => [s.w || 0, s.r || 0]), v => `${num(v[0])} x ${v[1]}`, '') + col('최대 횟수', mx(s => s.r), v => v[0], '회') + col('총 횟수', sum(s => s.r), v => v[0], '회');
    if (k === 'r') return col('최대 횟수', mx(s => s.r), v => v[0], '회') + col('총 횟수', sum(s => s.r), v => v[0], '회');
    if (k === 'rt') return col('최대 횟수', mx(s => s.r), v => v[0], '회') + col('최장 시간', mx(s => s.s), v => mmss(v[0]), '') + col('총 시간', sum(s => (s.r || 0) * (s.s || 0)), v => mmss(v[0]), '');
    return col('최장 시간', mx(s => s.s), v => mmss(v[0]), '') + col('총 시간', sum(s => s.s), v => mmss(v[0]), '') + (k === 'cd' ? col('총 거리', sum(s => s.km), v => num(v[0]), 'km') : '');
  }
  const vHtml = (it, s) => vals(it, s).map(v => `<span>${v[0]}<small>${v[1]}</small></span>`).join('');
  function setHtml(p, it, s, i) {
    const T = DB.S.timer, run = T && !T.end0 && T.id === it.id && T.set === i, o = p.open === i;
    return `<div class="set ${s.d ? 'dn' : ''} tp${s.t}"><div class="l" data-a="chk" data-n="${i}"><button class="ck ${s.d ? 't' + s.t : ''}" ${s.d ? 'style="color:var(--green)"' : ''} data-a="chk" data-n="${i}" aria-label="${setNo(it, i)} 세트 완료" aria-pressed="${!!s.d}">${I(run ? 'timer' : 'check')}</button><button class="ty t${s.t}" data-a="setType" data-n="${i}" aria-label="세트 종류">${setNo(it, i)}${I('drop')}</button><button class="v" data-a="openSet" data-n="${i}" id="sv${i}">${vHtml(it, s)}</button><button class="ib del" data-a="delSet" data-n="${i}" aria-label="세트 삭제">${I('del')}</button><button class="ib op" data-a="openSet" data-n="${i}" aria-label="${o ? '접기' : '무게, 횟수, 휴식 바꾸기'}" aria-expanded="${o}">${I(o ? 'up' : 'down')}</button></div>
      <div class="rs t${s.t}" id="sr${i}" data-a="chk" data-n="${i}">${s.rest ? '휴식 ' + mmss(s.rest) : ''}</div>${o ? editHtml(it, s, i) : ''}</div>`;
  }
  const stepOf = (it, k) => { const S = DB.S.settings; return { w: ex(it.ex).kind === 'lr' ? 1 : S.step[it.u || 'kg'], r: 1, s: ({ cd: 60, rt: 5 })[ex(it.ex).kind] || 10, km: .5, rest: S.restStep }[k]; };
  function editHtml(it, s, i) {
    const F = [], k = ex(it.ex).kind, g = (a, l) => `<button class="ib" data-a="${a}" aria-label="${l}">${I('gear')}</button>`;
    if (k === 'wr') F.push(['w', '', '무게', g('stepW', '무게 변화량 조절'), num(s.w || 0), it.u || 'kg']);
    if (k === 'lr') F.push(['w', '', '단계', '', num(s.w || 0), '단계']);
    if (hasR(k)) F.push(['r', '', '횟수', '', s.r || 0, '회']);
    if (hasS(k)) F.push(['s', '', '시간', '', mmss(s.s), '']);
    if (k === 'cd') F.push(['km', '', '거리', '', num(s.km || 0), 'km']);
    F.push(['rest', I('timer'), '휴식', g('stepR', '휴식 변화량 조절'), mmss(s.rest), '']);
    return `<div class="ed">${F.map(f => `<div class="f"><label><span class="pre">${f[1]}</span>${f[2]}${f[3]}</label><input data-i="setV" data-f="${f[0]}" data-n="${i}" aria-label="${f[2]}" inputmode="${f[0] === 'w' || f[0] === 'km' ? 'decimal' : 'numeric'}" value="${f[4]}"><span class="u">${f[5]}</span>${[-1, 1].map(m => `<button class="b" data-a="inc" data-f="${f[0]}" data-n="${i}" data-m="${m}">${m < 0 ? '-' : '+'}${num(stepOf(it, f[0]))}</button>`).join('')}</div>`).join('')}</div>`;
  }
  function barHtml(p, S, it) {
    const T = DB.S.timer;
    if (T && !T.end0) return `<span class="fill" id="tf"></span><button data-a="timerMore" style="text-align:left"><small>휴식 타이머</small><div class="n"><span id="tl">${mmss((T.end - Date.now()) / 1e3)}</span>/${mmss(T.total)}</div></button><button class="ib" data-a="timerMore" aria-label="타이머 조절">${I('right')}</button><span class="grow"></span>${IB(DB.S.settings.volume ? 'vol' : 'mute', 'volume', '소리 크기')}${IB('skip', 'skipRest', '휴식 건너뛰기')}`;
    // 끝난 세트 비율만큼 파란색으로 채움(웜업 포함, 건너뛴 세트 제외). 쉬는 동안에는 위의 초록 타이머가 나옴
    const n = nextIdx(it), A = it.sets.filter(s => s.t !== 'S'), pc = n < 0 ? 100 : 100 * A.filter(s => s.d).length / A.length, fill = `<span class="fill done" id="df" style="width:${pc}%"></span>`;
    if (n >= 0) return `${fill}<button data-a="openSet" data-n="${n}" data-force="1" style="text-align:left"><small>다음 세트 &nbsp;<span style="font-size:15px">${setNo(it, n)}</span></small><div class="n">${vals(it, it.sets[n]).map(v => `${v[0]}<small> ${v[1]}</small>`).join(' &nbsp;')}</div></button><button class="ib" data-a="openSet" data-n="${n}" data-force="1" aria-label="다음 세트 펼치기">${I('right')}</button><button class="pill" data-a="chk" data-n="${n}">다음 세트 체크</button>`;
    const nx = S.items.findIndex(x => nextIdx(x) >= 0);
    return `${fill}<span>모든 세트 완료함</span><button class="pill" ${nx < 0 ? 'data-a="back">완료' : `data-a="wkGo" data-n="${nx}">다음 운동`}</button>`;
  }
  ACT.wkGo = o => { const p = top(); p.i = +o.n; p.open = null; render(true); };
  ACT.wkMove = o => { const { p, S } = W(), i = p.i + o.s; if (i >= 0 && i < S.items.length) ACT.wkGo({ n: i }); };
  ACT.wkAdd = () => { const { S } = W(); pick(sel => { S.items.push(...toItems(sel)); DB.save(); }); };
  ACT.swap = () => { const { S, p, it } = W(); pick(sel => { const f = () => { const N = DB.newItem(sel[0].ex); N.id = it.id; if (it.ss) N.ss = it.ss; if (it.rn) { N.rn = it.rn; N.rc = it.rc; } S.items[p.i] = N; if (DB.S.timer && DB.S.timer.id === it.id) stopTimer(); p.open = null; commit(); }; it.sets.some(s => s.d) ? setTimeout(() => confirmD('운동 교체', `체크한 세트가 있습니다. '${sel[0].ex}'(으)로 바꾸면 이 운동의 세트 기록이 지워집니다.`, '교체', f)) : f(); }, { one: true, tab: 'cat', cat: ex(it.ex).part }); };
  ACT.moveDate = () => { const { p, S } = W(); ask('기록 날짜 옮기기', p.d, v => { if (!v || v === p.d) return; const t = DB.sess(v, p.r); if (t && t.items.length) { toast('그 날짜에 이미 기록이 있습니다'); return false; } delete DB.day(p.d).s[p.r]; DB.clean(p.d); const D = DB.S.days[v] || (DB.S.days[v] = { s: {} }); D.s[p.r] = S; p.d = cur.d = v; commit(); toast(v + ' 로 옮겼습니다'); }, { type: 'date' }); };
  ACT.exInfo = () => { const { it } = W(); infoEx(it.ex); };
  function infoEx(id) { const e = ex(id), s = DB.stats()[id]; dialog(e.id, `<div style="display:flex;justify-content:center">${FIG.figure(e, 0, 130)}${FIG.figure(e, 1, 130)}</div><p style="margin-top:12px">부위: ${e.part}<br>기록 방식: ${EXDB.kinds[e.kind]}<br>${s ? `총 ${s.n}번, 마지막 ${rel(s.last)}` : '아직 기록이 없습니다'}</p>`, [['지난 기록', () => { setTimeout(() => showHist(id)); }], ['닫기']]); }
  ACT.exMemo = () => { const { it } = W(); ask('운동별 메모', DB.S.exMemo[it.ex] || '', v => { if (v) DB.S.exMemo[it.ex] = v; else delete DB.S.exMemo[it.ex]; commit(); }, { area: true, note: '이 운동을 할 때마다 보입니다.' }); };
  ACT.openSet = o => { const p = top(), n = +o.n; p.open = p.open === n && !o.force ? null : n; render(); if (o.force) { const el = $('#sv' + n); el && el.scrollIntoView({ block: 'center' }); } };
  const LIM = { w: 2000, r: 9999, s: 359999, km: 9999, rest: 3600 };
  const lim = (f, v) => Math.min(LIM[f], Math.max(0, Math.round((+v || 0) * 100) / 100));
  function patch(p, S, it, i) { $('#sv' + i).innerHTML = vHtml(it, it.sets[i]); $('#sr' + i).textContent = it.sets[i].rest ? '휴식 ' + mmss(it.sets[i].rest) : ''; $('#ws').innerHTML = statHtml(p, it); if (!DB.S.timer || DB.S.timer.end0) $('#bar').innerHTML = barHtml(p, S, it); }
  INP.setV = (el, o) => { const { p, S, it } = W(), f = o.f, v = f === 's' || f === 'rest' ? DB.parseTime(el.value) : String(el.value).replace(',', '.'); it.sets[o.n][f] = f === 'r' ? Math.round(lim(f, v)) : lim(f, v); DB.save(); patch(p, S, it, +o.n); };
  ACT.inc = o => { const { it } = W(), s = it.sets[o.n]; s[o.f] = lim(o.f, (s[o.f] || 0) + o.m * stepOf(it, o.f)); commit(); };
  ACT.delSet = o => { const { it } = W(); if (it.sets.length < 2) return toast('세트가 하나는 있어야 합니다'); const p = top(), n = +o.n, T = DB.S.timer; it.sets.splice(n, 1); if (T && T.id === it.id) { if (T.set === n) stopTimer(); else if (T.set > n) T.set--; } p.open = null; commit(); };
  ACT.addSet = () => { const { it } = W(), c = DB.copySets([it.sets[it.sets.length - 1]])[0]; if (c.t === 'S') c.t = 'M'; it.sets.push(c); commit(); const s = $('.scroll'); s.scrollTop = s.scrollHeight; };
  ACT.setType = (o, b) => {
    const { it } = W(), r = b.getBoundingClientRect(), a = $('#app').getBoundingClientRect(), h = 246, y = Math.min(r.bottom - a.top + 12, a.height - h - 8);
    const el = openOv(`<div class="pop" style="left:${r.left - a.left - 6}px;top:${y}px">${Object.keys(TN).map(k => `<div class="rw"><button class="o" data-k="${k}"><span class="k t${k}">${k}</span><span>${TN[k]}</span></button><button class="ib" data-q="${k}" aria-label="${TN[k]} 설명">${I('info')}</button></div>`).join('')}</div>`, 'clear');
    $$('[data-k]', el).forEach(x => x.onclick = () => { closeOv(el); it.sets[o.n].t = x.dataset.k; commit(); }); $$('[data-q]', el).forEach(x => x.onclick = () => dialog(TN[x.dataset.q], `<p>${TI[x.dataset.q]}</p>`));
  };
  ACT.chk = o => {
    const { p, S, it } = W(), n = +o.n, s = it.sets[n]; audio();
    if (s.d) { delete s.d; if (DB.S.timer && DB.S.timer.id === it.id && DB.S.timer.set === n) stopTimer(); return commit(); }
    s.d = Date.now(); p.open = null; let rest = s.rest;
    if (it.ss) { // 슈퍼세트: 덜 한 운동이 있으면 쉬지 않고 넘어감
      const c = x => x.sets.filter(y => y.d).length, G = S.items.filter(x => x.ss === it.ss && nextIdx(x) >= 0), nx = G.find(x => x !== it && c(x) < c(it));
      const to = nx || (G.includes(S.items.find(x => x.ss === it.ss)) ? S.items.find(x => x.ss === it.ss) : G[0]); if (nx) rest = 0; if (to) p.i = S.items.indexOf(to);
    }
    if (rest) startTimer(rest, { d: p.d, r: p.r, id: it.id, set: n }); else stopTimer(); commit();
  };
  ACT.bulk = () => { const { it } = W(); bulk(it, commit); };
  function bulk(it, done) {
    const k = ex(it.ex).kind, m = it.sets.find(isMain) || it.sets[0], f = []; if (k === 'wr') f.push(['w', `무게(${it.u || 'kg'})`, num(m.w || 0)]); if (k === 'lr') f.push(['w', '단계', num(m.w || 0)]); if (hasR(k)) f.push(['r', '횟수', m.r || 0]); if (hasS(k)) f.push(['s', '시간(분:초)', mmss(m.s)]); if (k === 'cd') f.push(['km', '거리(km)', num(m.km || 0)]); f.push(['rest', '휴식(분:초)', mmss(m.rest)]);
    const n = it.sets.filter(isMain).length;
    dialog('일괄수정', `<label class="lb">메인 세트 수<input type="text" inputmode="numeric" data-f="n" value="${n}"></label>` + f.map(x => `<label class="lb">${x[1]}<input type="text" inputmode="decimal" data-f="${x[0]}" value="${x[2]}"></label>`).join('') + '<label class="chk"><input type="checkbox"> 웜업 세트에도 휴식 적용</label>', [['취소'], ['적용', el => {
      const v = {}; $$('[data-f]', el).forEach(i => { v[i.dataset.f] = i.dataset.f === 's' || i.dataset.f === 'rest' ? DB.parseTime(i.value) : parseFloat(i.value.replace(',', '.')) || 0; }); let cnt = Math.min(30, Math.max(0, Math.round(v.n))); delete v.n; if (v.r != null) v.r = Math.round(v.r); for (const q in v) v[q] = lim(q, v[q]);
      if (!cnt && it.sets.every(isMain)) cnt = 1;
      it.sets.forEach(s => { if (isMain(s)) Object.assign(s, v); else if ($('.chk input', el).checked) s.rest = v.rest; });
      let c = it.sets.filter(isMain).length; while (c < cnt) { it.sets.push(Object.assign({ t: 'M' }, v)); c++; } while (c > cnt) { const i = it.sets.map(isMain).lastIndexOf(true); it.sets.splice(i, 1); c--; }
      if (DB.S.timer && DB.S.timer.id === it.id && DB.S.timer.set >= it.sets.length) stopTimer(); done();
    }]]);
  }
  ACT.loadSets = () => {
    const { p, it } = W(), h = DB.hist(it.ex).filter(x => x.it !== it).slice(-30).reverse(); if (!h.length) return toast('불러올 지난 기록이 없습니다');
    const el = dialog('세트 불러오기', h.map((x, i) => `<button class="li" data-h="${i}"><div><div class="sub">${x.d} · ${rel(x.d)}</div>${x.it.sets.map(s => `<span class="t${s.t}">${esc(setText(x.it, s))}</span>`).join(', ')}</div></button>`).join(''), [['취소']]);
    $$('[data-h]', el).forEach(b => b.onclick = () => { closeOv(el); const f = () => { const x = h[b.dataset.h].it; it.sets = DB.copySets(x.sets); it.u = x.u; if (DB.S.timer && DB.S.timer.id === it.id) stopTimer(); p.open = null; commit(); }; it.sets.some(s => s.d) ? confirmD('세트 불러오기', '지금 체크한 세트가 지난 기록으로 바뀝니다.', '불러오기', f) : f(); });
  };
  const STEPS = { kg: [.1, .5, 1, 1.25, 2, 2.5, 5, 7, 10, 20], lb: [.5, 1, 2.5, 5, 10, 15, 25, 45] };
  ACT.stepW = () => {
    const { it } = W(), S = DB.S.settings; let u = it.u || 'kg'; const st = Object.assign({}, S.step);
    const el = dialog('무게 변화량 조절', '<div></div>', [['취소'], ['수정', () => { S.step = st; if (u !== (it.u || 'kg')) { it.sets.forEach(s => { s.w = Math.round((u === 'lb' ? s.w / .45359237 : s.w * .45359237) * 10) / 10; }); it.u = u; S.unit = u; } commit(); }]]), bx = $('.bd div', el);
    (function dr() { bx.innerHTML = `<div class="ku">${['kg', 'lb'].map(x => `<button class="${x === u ? 'on' : ''}" data-u="${x}">${x}</button>`).join('')}</div>` + STEPS[u].map(x => `<button class="rad ${st[u] === x ? 'on' : ''}" data-s="${x}">${Number.isInteger(x) ? x.toFixed(1) : x}${u}</button>`).join(''); $$('[data-u]', bx).forEach(b => b.onclick = () => { u = b.dataset.u; dr(); }); $$('[data-s]', bx).forEach(b => b.onclick = () => { st[u] = +b.dataset.s; dr(); }); })();
  };
  ACT.stepR = () => {
    const { it, p } = W(), S = DB.S.settings; let v = S.restStep;
    const el = dialog('휴식 변화량 조절', '<div></div><label class="chk"><input type="checkbox"> 이 휴식 시간을 모든 세트에 적용</label>', [['취소'], ['수정', d => { S.restStep = v; if ($('.chk input', d).checked && p.open != null) { const r = it.sets[p.open].rest; it.sets.forEach(s => s.rest = r); } commit(); }]]), bx = $('.bd div', el);
    (function dr() { bx.innerHTML = [5, 10, 15, 30, 60].map(x => `<button class="rad ${v === x ? 'on' : ''}" data-s="${x}">${x}초</button>`).join(''); $$('[data-s]', bx).forEach(b => b.onclick = () => { v = +b.dataset.s; dr(); }); })();
  };
  ACT.rm = () => {
    const { it } = W(), u = it.u || 'kg', m = it.sets.filter(isMain).reduce((a, s) => DB.oneRM(s.w, s.r) > DB.oneRM(a.w, a.r) ? s : a, { w: 0, r: 0 });
    const el = dialog('1RM 계산기', `<p class="sub">한 번에 들 수 있는 최대 무게를 추정합니다.</p><div style="display:flex;gap:10px"><label class="lb grow">무게(${u})<input type="text" inputmode="decimal" value="${num(m.w || 0)}"></label><label class="lb grow">횟수<input type="text" inputmode="numeric" value="${m.r || 0}"></label></div><div id="rmo"></div>`), a = $$('input', el);
    const f = () => { const x = DB.oneRM(parseFloat(a[0].value) || 0, parseInt(a[1].value) || 0); $('#rmo', el).innerHTML = `<div class="kv"><div><small>추정 1RM</small>${num(Math.round(x * 10) / 10)}${u}</div></div>` + [[95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [60, 15]].map(q => `<div class="br"><span>${q[0]}%</span><span><i style="width:${q[0]}%"></i></span><span>${num(Math.round(x * q[0]) / 100)}${u}</span></div>`).join(''); }; a.forEach(i => i.oninput = f); f();
  };
  ACT.settings = () => {
    const S = DB.S.settings;
    dialog('설정', `<label class="lb">새 운동의 기본 휴식 시간(분:초)<input type="text" inputmode="numeric" id="s1" value="${mmss(S.rest)}"></label><label class="lb">새 운동의 무게 단위<select id="s2"><option ${S.unit === 'kg' ? 'selected' : ''}>kg</option><option ${S.unit === 'lb' ? 'selected' : ''}>lb</option></select></label><label class="lb">타이머 소리 크기</label><div><input type="range" id="s3" min="0" max="100" step="5" value="${S.volume}" style="width:100%"></div><label class="chk"><input type="checkbox" id="s4" ${S.vibrate ? 'checked' : ''}> 휴식이 끝나면 진동</label><label class="chk"><input type="checkbox" id="s5" ${S.wake ? 'checked' : ''}> 운동 중 화면 켜두기</label>`,
      [['취소'], ['저장', el => { S.rest = lim('rest', DB.parseTime($('#s1', el).value)); S.unit = $('#s2', el).value; setVol(+$('#s3', el).value); S.vibrate = $('#s4', el).checked; S.wake = $('#s5', el).checked; commit(); }]]);
  };

  /* ---------- 휴식 타이머 ---------- */
  let ac, gain, osc = [], bellAt = 0;
  function audio() { try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; ac = new A(); gain = ac.createGain(); gain.connect(ac.destination); gain.gain.value = DB.S.settings.volume / 100; } if (ac.state !== 'running') ac.resume(); } catch (e) { } }
  // 맑은 종소리 '띠링 띠링'. 종은 배음이 정수배가 아니고(2.76, 5.4배) 높은 배음이 먼저 사라진다
  function ring(c, out, t) {
    const L = [];
    [[0, 1568, .3], [.11, 2093, .6], [.46, 1568, .3], [.57, 2093, .8]].forEach(([o, f, d]) => [[1, .5, 1], [2.76, .16, .5], [5.4, .05, .25]].forEach(([m, v, k]) => {
      const w = c.createOscillator(), g = c.createGain(), a = t + o, e = a + d * k; w.frequency.value = f * m;
      g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .004); g.gain.exponentialRampToValueAtTime(.0005, e); w.connect(g); g.connect(out); w.start(a); w.stop(e + .01); L.push(w);
    }));
    return L;
  }
  function bell(inSec) { // 정해진 시각에 울리도록 미리 예약
    hush(); if (!ac) return; const t = ac.currentTime + Math.max(0, inSec); bellAt = t;
    osc = ring(ac, gain, t);
  }
  function hush() { osc.forEach(o => { try { o.stop(); } catch (e) { } o.disconnect(); }); osc = []; bellAt = 0; }
  function setVol(v) { DB.S.settings.volume = v; if (gain) gain.gain.value = v / 100; }
  function startTimer(sec, o) { DB.S.timer = Object.assign({ end: Date.now() + sec * 1e3, total: sec }, o); audio(); bell(sec); }
  function stopTimer() { DB.S.timer = null; hush(); }
  function shift(n) { const T = DB.S.timer; if (!T || T.end0) return; const left = Math.max(1, (T.end - Date.now()) / 1e3 + n); T.end = Date.now() + left * 1e3; T.total = Math.max(5, T.total + n, Math.ceil(left)); DB.save(); bell(left); render(); }
  function tick() {
    const T = DB.S.timer; if (!T) return; const left = (T.end - Date.now()) / 1e3;
    if (!T.end0 && left <= 0) {
      const late = left < -20; if (!late && ac && (!bellAt || ac.currentTime < bellAt - .4 || ac.state !== 'running')) { audio(); bell(0); }
      if (!late && DB.S.settings.vibrate && navigator.vibrate) navigator.vibrate([300, 120, 300]);
      if (top().n === 'wk') DB.S.timer = null; else T.end0 = true; DB.save();
      if (top().n === 'wk') { const f = document.activeElement; if (f && f.matches('.ed input')) { const { p, S, it } = W(); $('#bar').innerHTML = barHtml(p, S, it); } else render(); } else floatUpdate();
      return;
    }
    if (T.end0) return;
    const l = $('#tl'); if (l) { l.textContent = mmss(Math.ceil(left)); $('#tf').style.width = Math.min(100, 100 * (1 - left / T.total)) + '%'; } floatUpdate();
  }
  setInterval(tick, 250); document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); wake(); } });
  const fl = $('#float');
  function floatUpdate() {
    const T = DB.S.timer, on = T && top().n !== 'wk'; fl.hidden = !on; if (!on) return;
    const left = Math.max(0, (T.end - Date.now()) / 1e3), pc = T.end0 ? 100 : 100 * (1 - left / T.total), c = T.end0 ? '#3f68d8' : '#0a9a0a';
    fl.className = T.end0 ? 'end' : ''; fl.textContent = T.end0 ? '종료' : mmss(Math.ceil(left)); fl.style.background = `radial-gradient(#d4d5d6 0 26.5px,transparent 27px),conic-gradient(${c} ${pc}%,#a9cdaa 0)`; if (!drag) place();
  }
  function place() { const a = $('#app'), t = DB.S.settings.tpos || [.21, .02], w = a.clientWidth - 62, h = a.clientHeight - 62; fl.style.left = t[0] * w + 'px'; fl.style.top = t[1] * h + 'px'; }
  let drag = null;
  fl.onpointerdown = e => { fl.setPointerCapture(e.pointerId); drag = { x: e.clientX - fl.offsetLeft, y: e.clientY - fl.offsetTop, sx: e.clientX, sy: e.clientY, mv: false }; };
  fl.onpointermove = e => { if (!drag) return; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.mv = true; if (!drag.mv) return; const a = $('#app'), w = a.clientWidth - 62, h = a.clientHeight - 62, x = Math.min(w, Math.max(0, e.clientX - drag.x)), y = Math.min(h, Math.max(0, e.clientY - drag.y)); fl.style.left = x + 'px'; fl.style.top = y + 'px'; DB.S.settings.tpos = [x / w, y / h]; };
  fl.onpointerup = () => { const m = drag && drag.mv; drag = null; if (m) { fl.dataset.mv = 1; DB.save(); } }; fl.onpointercancel = () => { drag = null; };
  fl.onclick = () => {
    if (fl.dataset.mv) { delete fl.dataset.mv; return; } const T = DB.S.timer; if (!T) return; if (T.end0) { stopTimer(); DB.save(); return floatUpdate(); }
    const S = DB.sess(T.d, T.r), i = S ? S.items.findIndex(x => x.id === T.id) : -1; if (i < 0) { stopTimer(); DB.save(); return floatUpdate(); }
    if (['pick', 'tEdit'].includes(top().n)) return timerDlg(); while (overlays.length) closeOv(); cur.d = T.d; cur.r = T.r; stack = [{ n: 'day' }]; go({ n: 'wk', d: T.d, r: T.r, i, open: null });
  };
  addEventListener('resize', () => { if (!fl.hidden) place(); });
  ACT.skipRest = () => { stopTimer(); commit(); };
  ACT.volume = () => { const el = dialog('소리 크기', `<div style="display:flex;align-items:center;gap:12px;padding:10px 0">${I('vol')}<input type="range" min="0" max="100" step="5" value="${DB.S.settings.volume}" style="flex:1;width:auto" aria-label="소리 크기"><span id="vv" style="width:44px;text-align:right">${DB.S.settings.volume}%</span></div><p class="sub">휴대폰의 미디어 소리 크기도 함께 확인해주세요.</p>`, [['들어보기', () => { audio(); test(); return false; }], ['닫기', commit]]); $('input', el).oninput = e => { setVol(+e.target.value); $('#vv', el).textContent = e.target.value + '%'; DB.save(); }; };
  let tst = []; function test() { if (!ac) return; tst.forEach(w => { try { w.stop(); } catch (e) { } w.disconnect(); }); tst = ring(ac, gain, ac.currentTime + .03); }
  ACT.timerMore = () => timerDlg();
  function timerDlg() { const el = dialog('휴식 타이머', `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${[-30, -10, 10, 30].map(n => `<button class="big" style="min-width:0;padding:0" data-t="${n}">${n > 0 ? '+' : ''}${n}초</button>`).join('')}</div>`, [['건너뛰기', () => { stopTimer(); DB.save(); if (top().n === 'wk') render(); else floatUpdate(); }], ['닫기']]); $$('[data-t]', el).forEach(b => b.onclick = () => { if (top().n === 'wk') shift(+b.dataset.t); else { const T = DB.S.timer; if (T && !T.end0) { const l = Math.max(1, (T.end - Date.now()) / 1e3 + +b.dataset.t); T.end = Date.now() + l * 1e3; T.total = Math.max(5, T.total + +b.dataset.t, Math.ceil(l)); DB.save(); bell(l); floatUpdate(); } } }); }
  let wl = null, wlBusy = false;
  async function wake() { const want = DB.S.settings.wake && !document.hidden && (top().n === 'wk' || (DB.S.timer && !DB.S.timer.end0)); if (!navigator.wakeLock || wlBusy) return; wlBusy = true; try { if (want && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } else if (!want && wl) { const w = wl; wl = null; await w.release(); } } catch (e) { wl = null; } wlBusy = false; }

  /* ---------- 달력 ---------- */
  let calYM = cur.d.split('-').slice(0, 2).map(Number);
  const weekNo = sun => { const d = pd(sun), j = new Date(d.getFullYear(), 0, 1); return Math.floor(Math.round((d - j) / 864e5) / 7) + 1; };
  const hs = m => (m >= 60 ? num(Math.round(m / 6) / 10) + 'h' : m + 'm');
  SCR.cal = () => {
    const [y, m] = calYM, f = new Date(y, m - 1, 1), st = addD(ds(f), -f.getDay()), n = Math.ceil((f.getDay() + new Date(y, m, 0).getDate()) / 7), t = today(), sh = DB.S.settings.show; let h = '';
    for (let w = 0; w < n; w++) {
      const s = addD(st, w * 7), W7 = Array.from({ length: 7 }, (_, i) => addD(s, i)), T = DB.totals(W7.flatMap(DB.sessions));
      h += `<div class="wk ${W7.includes(t) ? 'now' : ''}"><b>${weekNo(s)}주</b>${T.sets ? `<span>${T.min ? hs(T.min) + '<br>' : ''}${T.sets}s</span><button data-a="week" data-d="${s}">분석</button>` : ''}</div>`;
      W7.forEach((d, i) => {
        const L = DB.sessions(d), D = DB.day(d), q = L.length && DB.totals(L);
        h += `<button class="cd ${i === 0 ? 'su' : i === 6 ? 'sa' : ''} ${+d.slice(5, 7) !== m ? 'ot' : ''} ${d === t ? 'td' : ''} ${d === cur.d ? 'sel' : ''}" data-a="calDay" data-d="${d}" aria-label="${d}"><span class="no"><u>${+d.slice(8)}</u>${D && D.memo ? `<svg class="mm" viewBox="0 0 24 24"><path d="${P.note}"/></svg>` : ''}</span>${q ? `${sh.name ? L.flatMap(DB.routines).map(x => `<span class="ev rt" style="background:${esc(x.color)}cc;border-color:${esc(x.color)}">${esc(x.name)}</span>`).join('') : ''}${sh.time ? `<span class="ev">${q.min}분</span>` : ''}${sh.sets ? `<span class="ev">${q.sets}세트</span>` : ''}${sh.parts ? Object.entries(q.parts).filter(x => x[1]).slice(0, 5).map(x => `<span class="ev pt">${x[0]} ${x[1]}</span>`).join('') : ''}` : ''}</button>`;
      });
    }
    return `<header class="top">${IB('menu', 'menu', '메뉴')}<h1><button data-a="calPick" style="display:flex;align-items:center">${y}.${p2(m)}${I('drop')}</button></h1>${IB('chart', 'month', '이번 달 통계')}${IB('search', 'find', '기록 찾기')}${IB('more', 'calOpt', '표시 항목')}</header>
      <div class="cal scroll" data-swipe="calMove">${h}</div><div class="calb">${IB('up', 'tabDay', '하루 기록 열기')}<button class="grow" data-a="tabDay" style="text-align:left"><div class="d">${cur.d}</div><div class="sub">${dateLine(cur.d)}</div></button><div style="display:flex;gap:4px">${cur.d !== t || calYM[0] !== +t.slice(0, 4) || calYM[1] !== +t.slice(5, 7) ? '<button class="pill" data-a="today">오늘</button>' : ''}<button class="pill" data-a="routine">루틴</button></div></div>`;
  };
  ACT.calDay = o => { if (cur.d === o.d) return setRoot('day'); cur.d = o.d; render(); };
  ACT.calMove = o => { const d = new Date(calYM[0], calYM[1] - 1 + o.s, 1); calYM = [d.getFullYear(), d.getMonth() + 1]; render(true); };
  ACT.calPick = () => { let y = calYM[0]; const el = dialog('달 선택', '<div></div>', [['취소']]), b = $('.bd div', el); (function dr() { b.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between"><button class="ib" data-y="-1" aria-label="이전 해" style="transform:scaleX(-1)">${I('right')}</button><span style="font-size:18px">${y}년</span><button class="ib" data-y="1" aria-label="다음 해">${I('right')}</button></div><div class="pal" style="grid-template-columns:repeat(4,1fr);margin-top:8px">${Array.from({ length: 12 }, (_, i) => `<button data-m="${i + 1}" style="background:${y === calYM[0] && i + 1 === calYM[1] ? 'var(--pri)' : '#1a1b1f'}">${i + 1}월</button>`).join('')}</div>`; $$('[data-y]', b).forEach(x => x.onclick = () => { y += +x.dataset.y; dr(); }); $$('[data-m]', b).forEach(x => x.onclick = () => { calYM = [y, +x.dataset.m]; closeOv(el); render(true); }); })(); };
  function report(title, days, prev, pl) {
    const L = days.flatMap(DB.sessions), T = DB.totals(L), V = DB.totals(prev.flatMap(DB.sessions)), n = days.filter(d => DB.sessions(d).length).length, pn = prev.filter(d => DB.sessions(d).length).length, mx = Math.max(1, ...Object.values(T.parts));
    const c = (l, a, b, f) => `<div><small>${l}</small>${f(a)}<small>${pl} ${f(b)}</small></div>`;
    dialog(title, `<div class="kv">${c('운동한 날', n, pn, x => x + '일')}${c('운동시간', T.min, V.min, x => x + '분')}${c('세트', T.sets, V.sets, x => x + '세트')}${c('볼륨', T.vol, V.vol, DB.volText)}</div><div class="sub">부위별 세트 (괄호는 ${pl})</div>` + ([...new Set([...Object.keys(T.parts), ...Object.keys(V.parts)])].sort((a, b) => (T.parts[b] || 0) - (T.parts[a] || 0)).map(k => `<div class="br"><span>${k}</span><span><i style="width:${100 * (T.parts[k] || 0) / mx}%"></i></span><span>${T.parts[k] || 0} (${V.parts[k] || 0})</span></div>`).join('') || '<p>기록이 없습니다.</p>'));
  }
  const span = (s, n) => Array.from({ length: n }, (_, i) => addD(s, i));
  ACT.week = o => report(`${weekNo(o.d)}주 분석`, span(o.d, 7), span(addD(o.d, -7), 7), '지난주');
  ACT.month = () => { const [y, m] = calYM; const a = new Date(y, m - 1, 1), b = new Date(y, m - 2, 1); report(`${y}년 ${m}월 통계`, span(ds(a), new Date(y, m, 0).getDate()), span(ds(b), new Date(y, m - 1, 0).getDate()), '지난달'); };
  ACT.calOpt = () => { const s = DB.S.settings.show, N = { name: '루틴 이름', time: '운동 시간', sets: '세트 수', parts: '부위별 세트' }; dialog('달력 표시 항목', Object.keys(N).map(k => `<label class="chk"><input type="checkbox" value="${k}" ${s[k] ? 'checked' : ''}> ${N[k]}</label>`).join(''), [['취소'], ['확인', el => { $$('input', el).forEach(i => s[i.value] = i.checked); commit(); }]]); };
  ACT.find = () => {
    const el = dialog('기록 찾기', '<input type="text" placeholder="운동, 루틴 이름, 메모"><div></div>'), i = $('input', el), b = $('.bd div', el); i.focus();
    i.oninput = () => { const q = i.value.trim(); if (!q) { b.innerHTML = ''; return; } const R = []; Object.keys(DB.S.days).sort().reverse().forEach(d => { const D = DB.S.days[d], h = []; DB.sessions(d).forEach(s => { DB.routines(s).forEach(r => DB.match(q, r.name) && h.push(r.name)); s.items.forEach(x => DB.match(q, x.ex) && h.push(x.ex)); }); if (D.memo && D.memo.toLowerCase().includes(q.toLowerCase())) h.push('메모: ' + D.memo.slice(0, 40)); if (h.length && R.length < 60) R.push([d, h]); }); b.innerHTML = R.map(r => `<button class="li" data-d="${r[0]}"><div><div class="sub">${r[0]} · ${rel(r[0])}</div>${esc(r[1].join(', '))}</div></button>`).join('') || '<p>찾은 기록이 없습니다.</p>'; $$('[data-d]', b).forEach(x => x.onclick = () => { closeOv(el); cur.d = x.dataset.d; cur.r = +(Object.keys((DB.day(cur.d) || {}).s || {}).sort()[0] || 1); setRoot(DB.sessions(cur.d).length ? 'day' : 'memo'); }); };
  };
  let install = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e; });
  /* ---------- 구글 드라이브 저장 ---------- */
  ACT.gLogin = () => SYNC.login();
  let gEl = null;
  const gText = () => { const s = SYNC.st, L = s.last ? new Date(s.last) : null; return `<p>${esc(s.email)}</p><p>${s.busy ? '맞추는 중입니다' : s.need ? '로그인이 풀렸습니다. 다시 로그인해주세요' : s.err ? esc(s.err) : L ? '기록이 드라이브에 저장되어 있습니다' : '아직 저장하지 않았습니다'}</p><p class="sub">${L ? `마지막 저장: ${rel(ds(L))} ${p2(L.getHours())}:${p2(L.getMinutes())}` : ''}</p>`; };
  ACT.gsync = () => {
    if (!SYNC.able) return dialog('구글 드라이브 저장', '<p>점검 화면에서는 쓸 수 없습니다. 휴대폰에 설치한 앱에서 로그인해주세요.</p>');
    if (!SYNC.st.email) return dialog('구글 드라이브 저장', '<p>구글 계정으로 로그인하면 기록이 내 구글 드라이브에 저절로 저장됩니다.</p><p>휴대폰을 바꿔도 같은 계정으로 로그인하면 기록이 돌아옵니다. 지금 휴대폰에 있는 기록은 드라이브의 기록과 합쳐집니다.</p><p class="sub">권한 화면에서 구글 드라이브 항목에 꼭 체크해주세요. 이 앱은 자기가 만든 기록 파일만 볼 수 있고, 드라이브의 다른 파일은 보지 못합니다.</p>', [['취소'], ['구글 로그인', () => SYNC.login()]]);
    gEl = dialog('구글 드라이브 저장', `<div id="gst">${gText()}</div>`, [['로그아웃', () => { setTimeout(() => confirmD('로그아웃', '이 휴대폰의 기록은 그대로 두고 드라이브 저장만 멈춥니다. 드라이브에 저장된 기록도 남습니다.', '로그아웃', () => { SYNC.logout(); toast('로그아웃했습니다'); })); }], ['닫기'], [SYNC.st.need ? '다시 로그인' : '지금 저장', () => { if (SYNC.st.need) SYNC.login(); else SYNC.now(true); return false; }]]);
  };
  const idle = () => !overlays.length && stack.length === 1 && !so && !drag && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
  const reread = () => { if (!DB.DEMO && DB.stale()) { closeAll(); DB.load(); setRoot('day'); } };
  const closeAll = () => { while (overlays.length) closeOv(); };
  addEventListener('storage', e => { if (document.hidden && e.key === 'gmz-body') reread(); }); // 크롬 창과 설치한 앱을 함께 열어 둔 경우
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reread(); });
  const syncHook = { idle, say: toast, applied: () => { setVol(DB.S.settings.volume); render(); }, changed: () => { syncBar(); const g = gEl && $('#gst', gEl); if (g) g.innerHTML = gText(); },
    other: (a, b) => new Promise(ok => dialog('다른 구글 계정', `<p>지금까지 ${esc(a)} 계정에 저장했습니다. 이 휴대폰의 기록을 ${esc(b)} 계정에도 합칠까요?</p>`, [['취소', () => ok(false)], ['합치기', () => ok(true)]])) };
  ACT.menu = () => sheet([['cloud', SYNC.st.email ? '구글 드라이브 저장 (켜짐)' : '구글 드라이브에 저장하기', () => ACT.gsync()], ['list', '루틴 템플릿', () => ACT.routine()], ['gear', '설정', () => ACT.settings()], ['save', '기록 백업하기', backup], ['load', '백업 불러오기', () => $('#f-bak').click()],
    ['phone', '휴대폰에 설치하기', async () => { if (install) { install.prompt(); install = null; } else dialog('설치 방법', '<p><b>갤럭시(크롬):</b> 오른쪽 위 ⋮ 메뉴에서 [홈 화면에 추가] 또는 [앱 설치]를 누르세요.</p><p><b>아이폰(사파리):</b> 아래 공유 버튼에서 [홈 화면에 추가]를 누르세요.</p><p class="sub">이미 설치했다면 홈 화면의 아이콘으로 열면 됩니다.</p>'); }],
    ['info', '앱 정보', () => dialog('그마이지 body', `<p>버전 ${VERSION}${DB.DEMO ? ' (점검용 예시 기록)' : ''}</p><p>${SYNC.st.email ? '기록은 이 휴대폰과 내 구글 드라이브에 저장됩니다.' : '기록은 이 휴대폰에만 저장됩니다. 메뉴의 [구글 드라이브에 저장하기]를 켜면 휴대폰을 바꿔도 기록이 이어집니다.'}</p>`)]]);
  async function backup() { const b = new Blob([JSON.stringify(Object.assign({}, DB.S, { timer: null }))], { type: 'application/json' }); EXPORT.download(b, `그마이지body_백업_${today()}.json`); toast('다운로드 폴더에 백업 파일을 저장했습니다'); }
  $('#f-bak').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const o = JSON.parse(await f.text()); if (!o || typeof o.days !== 'object' || !Array.isArray(o.templates)) throw 0; confirmD('백업 불러오기', `백업 파일의 기록 ${Object.keys(o.days).length}일치로 바꿉니다. 지금 휴대폰에 있는 기록은 사라집니다.${SYNC.st.email ? ' 구글 드라이브에 저장된 기록도 함께 바뀝니다.' : ''}`, '바꾸기', () => { hush(); o.timer = null; DB.S = o; setVol(DB.S.settings.volume); setRoot('cal'); toast('백업을 불러왔습니다'); }); } catch (x) { toast('이 앱의 백업 파일이 아닙니다'); } };

  /* ---------- 루틴 템플릿 ---------- */
  ACT.routine = () => go({ n: 'tpls' });
  const T0 = id => DB.S.templates.find(t => t.id === id);
  SCR.tpls = () => `<header class="top">${IB('back', 'back', '뒤로')}<h1>루틴</h1></header><div class="scroll" style="padding-top:12px;display:flex;flex-direction:column"><div class="sub" style="padding:0 16px 10px">${cur.d} 에 추가할 템플릿을 고르세요</div>${DB.S.templates.map(t => `<section class="card" style="display:flex;align-items:center;padding:6px 2px 6px 14px"><button class="grow" style="text-align:left;padding:8px 0" data-a="tOpen" data-id="${t.id}"><div style="display:flex;align-items:center;gap:9px;font-size:17px"><i style="width:14px;height:14px;border-radius:3px;background:${esc(t.color)}"></i><span class="ell">${esc(t.name)}</span></div><div class="sub ell" style="margin-top:3px">${esc(t.items.map(i => ex(i.ex).group).join(', '))}</div></button><button class="link" data-a="tUse" data-id="${t.id}">추가</button><button class="ib" data-a="tOpen" data-id="${t.id}" aria-label="${esc(t.name)} 자세히">${I('right')}</button></section>`).join('') || '<div class="empty"><div>저장된 템플릿이 없습니다<br>아래 버튼으로 자주 하는 운동을 묶어두세요</div></div>'}</div><div class="foot h"><button class="big" data-a="tNew">+ 템플릿 생성</button></div>`;
  ACT.tOpen = o => go({ n: 'tView', id: o.id, open: {} });
  ACT.tUse = o => {
    const t = T0(o.id), S = DB.ensure(cur.d, cur.r), add = () => { const S = DB.ensure(cur.d, cur.r); if (!S.items.length) { S.name = t.name; S.color = t.color; } S.items.push(...DB.copyItems(t.items).map(i => Object.assign(i, { rn: t.name, rc: t.color }))); DB.save(); setRoot('day'); toast(`${cur.d} 에 추가했습니다`); };
    if (S.items.length) confirmAdd(t, add); else add();
  };
  const confirmAdd = (t, f) => dialog('캘린더에 추가', `<p>${cur.d} 에 이미 운동이 있습니다. '${esc(t.name)}' 운동을 뒤에 이어서 추가할까요?</p>`, [['취소'], ['추가', f]]);
  const tCard = (it, o, items, foot, body, n) => { const e = ex(it.ex); return `<section class="card ${it.ss ? 'ss' : ''}" style="margin:0 12px 12px" ${n != null ? `data-sort="${n}"` : ''}><div class="th">${n != null ? HD : ''}${FIG.figure(e, 0)}<button class="grow" style="text-align:left;padding:12px 0" data-a="tFold" data-id="${it.id}">${it.ss ? `<span class="sstag">${ssName(items, it)}</span>` : ''}<div>${esc(e.id)}</div><div class="sub" style="color:#c9c9cf">${it.sets.length}세트</div></button><button class="ib" data-a="tInfo" data-e="${esc(it.ex)}" aria-label="운동 정보" style="color:#a3a4ab">${I('info')}</button><button class="ib" data-a="tFold" data-id="${it.id}" aria-label="세부 내용" aria-expanded="${!!o}" ${o ? 'style="color:var(--blue)"' : ''}>${I(o ? 'up' : 'down')}</button></div>${o ? body : ''}${foot || ''}</section>`; };
  SCR.tView = p => { const t = T0(p.id); return `<header class="top">${IB('back', 'back', '뒤로')}<h1>템플릿 상세</h1>${IB('del', 'tDel', '템플릿 삭제', 'style="color:#a3a4ab"')}</header><div class="tn"><span class="nm ell" style="color:${esc(t.color)}">${esc(t.name)}</span><span class="cs"><i style="background:${esc(t.color)}"></i></span></div><div class="scroll" style="padding-top:26px">${t.items.map(it => tCard(it, p.open[it.id], t.items, '', `<div style="border-top:1px solid #3a393f">${grid5(it)}</div>`)).join('')}</div><div class="foot h">${IB('unfold', 'tAll', '모두 펼치기')}<span class="grow"></span><button class="link" data-a="tEdit">수정</button><button class="big" data-a="tUse" data-id="${t.id}">캘린더에 추가</button></div>`; };
  ACT.tFold = o => { const p = top(); p.open[o.id] = !p.open[o.id]; render(); };
  ACT.tInfo = o => infoEx(o.e);
  ACT.tAll = () => { const p = top(), t = T0(p.id), all = t.items.every(i => p.open[i.id]); t.items.forEach(i => p.open[i.id] = !all); render(); };
  ACT.tDel = () => { const p = top(), t = T0(p.id); confirmD('템플릿 삭제', `'${t.name}' 템플릿을 삭제할까요? 달력에 추가한 기록은 남습니다.`, '삭제', () => { stack.pop(); DB.S.templates = DB.S.templates.filter(x => x !== t); commit(); }); };
  const openEdit = (t, isNew) => { const s = { n: 'tEdit', t: JSON.parse(JSON.stringify(t)), isNew, open: {}, onBack: p => { if (JSON.stringify(p.t) === p.orig || p.sure) return false; confirmD('저장하지 않고 나가기', '바꾼 내용이 저장되지 않습니다.', '나가기', () => { p.sure = 1; setTimeout(back); }); return true; } }; s.orig = JSON.stringify(s.t); go(s); };
  ACT.tNew = () => openEdit({ id: DB.uid(), name: '', color: COLORS[DB.S.templates.length % COLORS.length], items: [] }, true);
  ACT.tEdit = () => openEdit(T0(top().id));
  const tOk = t => t.name.trim() && t.items.length;
  SCR.tEdit = p => { const t = p.t; return `<header class="top">${IB('back', 'back', '뒤로')}<h1>템플릿 ${p.isNew ? '생성' : '수정'}</h1></header><div class="tn"><input data-i="tName" maxlength="30" placeholder="템플릿 이름을 입력해주세요" aria-label="템플릿 이름" value="${esc(t.name)}"><button class="cs" data-a="tColor" aria-label="색 바꾸기"><i style="background:${esc(t.color)}"></i></button></div>
    <div class="scroll" style="padding-top:26px;display:flex;flex-direction:column">${t.items.length ? '<div data-sl="tpl">' + t.items.map((it, i) => tCard(it, p.open[it.id], t.items, `<div class="dc-b" style="justify-content:flex-end;gap:10px"><button class="link" data-a="tBulk" data-n="${i}">일괄수정</button><button class="link" data-a="tRm" data-n="${i}">삭제</button></div>`, tRows(it, i), i)).join('') + '</div>' + (t.items.length > 1 ? '<div class="sub" style="text-align:center;padding-bottom:12px">운동 왼쪽의 ≡ 를 끌면 순서가 바뀝니다</div>' : '') : `<div class="empty"><div>추가된 운동이 없습니다<br>하단의 '불러오기' 또는 '운동추가' 버튼을 통해<br>운동을 추가해주세요</div></div>`}</div>
    <div class="foot h"><button class="link" data-a="tSS" ${t.items.length > 1 ? '' : 'disabled'}>슈퍼세트</button><button class="link" data-a="tLoad">불러오기</button><button class="link" data-a="tAdd">운동추가</button><button class="big" id="tsave" data-a="tSave" ${tOk(t) ? '' : 'disabled'}>완료</button></div>`; };
  function tRows(it, n) {
    const k = ex(it.ex).kind, F = []; if (k === 'wr') F.push(['w', it.u || 'kg']); if (k === 'lr') F.push(['w', '단계']); if (hasR(k)) F.push(['r', '회']); if (hasS(k)) F.push(['s', '시간']); if (k === 'cd') F.push(['km', 'km']); F.push(['rest', '휴식']);
    const v = (s, f) => f === 's' || f === 'rest' ? mmss(s[f]) : num(s[f] || 0);
    return `<div class="te"><div class="q" style="text-align:center;margin:0"><span>종류</span>${F.map(f => `<span>${f[1]}</span>`).join('')}<span class="ib" style="height:auto"></span></div>${it.sets.map((s, i) => `<div class="q"><select data-i="tType" data-n="${n}" data-s="${i}" aria-label="세트 종류">${Object.keys(TN).map(x => `<option value="${x}" ${x === s.t ? 'selected' : ''}>${TN[x].slice(0, 2)}</option>`).join('')}</select>${F.map(f => `<input data-i="tVal" data-n="${n}" data-s="${i}" data-f="${f[0]}" inputmode="decimal" aria-label="${f[1]}" value="${v(s, f[0])}">`).join('')}<button class="ib" data-a="tDelSet" data-n="${n}" data-s="${i}" aria-label="세트 삭제">${I('del')}</button></div>`).join('')}<button class="link" data-a="tAddSet" data-n="${n}">+ 세트 추가</button></div>`;
  }
  INP.tName = el => { const p = top(); p.t.name = el.value; $('#tsave').disabled = !tOk(p.t); };
  INP.tType = (el, o) => { top().t.items[o.n].sets[o.s].t = el.value; };
  INP.tVal = (el, o) => { const f = o.f; top().t.items[o.n].sets[o.s][f] = f === 's' || f === 'rest' ? lim(f, DB.parseTime(el.value)) : f === 'r' ? Math.round(lim(f, el.value)) : lim(f, el.value.replace(',', '.')); };
  ACT.tColor = () => { const p = top(); pickColor(p.t.color, c => { p.t.color = c; render(); }); };
  ACT.tAdd = () => { const p = top(); pick(sel => { p.t.items.push(...toItems(sel)); }); };
  ACT.tRm = o => { const p = top(); p.t.items.splice(o.n, 1); fixSS(p.t.items); render(); };
  ACT.tBulk = o => bulk(top().t.items[o.n], () => render());
  ACT.tSS = () => superset(top().t.items, () => render());
  ACT.tDelSet = o => { const it = top().t.items[o.n]; if (it.sets.length < 2) return toast('세트가 하나는 있어야 합니다'); it.sets.splice(o.s, 1); render(); };
  ACT.tAddSet = o => { const it = top().t.items[o.n]; it.sets.push(Object.assign({}, it.sets[it.sets.length - 1])); render(); };
  ACT.tLoad = () => {
    const p = top(), L = []; Object.keys(DB.S.days).sort().reverse().forEach(d => DB.sessions(d).forEach(s => L.length < 60 && L.push([d, s]))); if (!L.length) return toast('불러올 지난 기록이 없습니다');
    const el = dialog('지난 기록 불러오기', L.map((x, i) => `<button class="li" data-h="${i}"><div><div class="sub">${x[0]} · ${rel(x[0])}${DB.rtName(x[1]) ? ' · ' + esc(DB.rtName(x[1])) : ''}</div>${esc(x[1].items.map(i => i.ex).join(', '))}</div></button>`).join(''), [['취소']]);
    $$('[data-h]', el).forEach(b => b.onclick = () => { closeOv(el); const s = L[b.dataset.h][1]; p.t.items.push(...DB.copyItems(s.items)); if (!p.t.name) p.t.name = DB.rtName(s).slice(0, 30); render(); });
  };
  ACT.tSave = () => { const p = top(), t = p.t; t.name = t.name.trim(); const i = DB.S.templates.findIndex(x => x.id === t.id); if (i < 0) DB.S.templates.push(t); else DB.S.templates[i] = t; DB.save(); stack.pop(); if (p.isNew) stack.push({ n: 'tView', id: t.id, open: {} }); render(true); toast('템플릿을 저장했습니다'); };

  /* ---------- 내보내기 ---------- */
  ACT.export = () => go({ n: 'exp', d: cur.d, r: cur.r, tab: 'detail', on: { name: 1, time: 1, sets: 1, vol: 1, items: 1 }, bg: 'black', al: .5, pos: {} });
  SCR.exp = p => { const N = [['name', '루틴이름'], ['time', '운동시간'], ['sets', '총 세트수'], ['vol', '볼륨']]; if (p.tab === 'sum') N.push(['items', '운동내용']); return `<header class="top">${IB('back', 'back', '뒤로')}<h1>운동기록 내보내기</h1>${IB('info', 'expInfo', '도움말', 'style="color:#c9c9cf"')}</header><div class="et"><button class="${p.tab === 'detail' ? 'on' : ''}" data-a="expTab" data-k="detail">상세</button><button class="${p.tab === 'sum' ? 'on' : ''}" data-a="expTab" data-k="sum">요약</button></div>
    <div class="scroll"><div class="tg">${N.map(n => `<button class="${p.on[n[0]] ? 'on' : ''}" aria-pressed="${!!p.on[n[0]]}" data-a="expOn" data-k="${n[0]}">${n[1]}</button>`).join('')}</div>${p.tab === 'sum' ? `<button class="bgb" data-a="bg">${I('img')}배경 선택</button>${typeof p.bg === 'object' ? `<div class="opa"><span>투명도</span><input type="range" min="0" max="1" step=".1" value="${p.al}" data-i="expAl" aria-label="글자 배경 투명도"></div>` : ''}` : ''}<div class="pv"><div class="cw ${p.tab === 'sum' ? 'sm' : 'dt'}"><canvas id="cv"></canvas><div id="mb"></div></div>${p.tab === 'sum' ? `<div class="mvh"><span class="sub">글자 상자를 누른 채 끌면 위치가 바뀝니다</span><button class="link" id="mvr" data-a="expPos" ${Object.keys(p.pos).length ? '' : 'hidden'}>처음 위치로</button></div>` : ''}</div></div><div class="xb"><button data-a="expSave">저장</button><button data-a="expShare">공유</button></div>`; };
  AFTER.exp = p => paint(p);
  async function paint(p) { const c = document.createElement('canvas'), S = DB.sess(p.d, p.r); p.busy = (p.tab === 'sum' ? EXPORT.summary(c, p.d, S, p.on, p.bg, p.al, p.pos) : EXPORT.detail(c, p.d, S, p.on)); const my = p.busy, B = await my; if (p.busy !== my) return; p.cv = c; const v = $('#cv'); if (!v || top() !== p) return; v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); if (p.tab === 'sum') boxes(p, B); }
  // 요약 그림 위에 투명한 손잡이를 겹쳐서 상자를 끌어 옮김
  const BN = { app: '앱 이름과 날짜', name: '루틴 이름', stat: '시간, 세트, 볼륨', items: '운동 내용' };
  function boxes(p, B) {
    const w = $('#mb'); if (!w) return; $$('i', w).forEach(i => { if (!B.some(b => b.k === i.dataset.k)) i.remove(); });
    B.forEach(b => {
      let i = $(`[data-k=${b.k}]`, w);
      if (!i) {
        i = document.createElement('i'); i.dataset.k = b.k; i.setAttribute('aria-label', BN[b.k] + ' 옮기기'); w.appendChild(i); let g = null;
        i.onpointerdown = e => { e.preventDefault(); i.setPointerCapture(e.pointerId); const q = i._b; g = { x: e.clientX, y: e.clientY, bx: q.x, by: q.y, W: w.clientWidth }; i.classList.add('on'); };
        i.onpointermove = e => { if (!g) return; const q = i._b, dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.mv && Math.hypot(dx, dy) < 4) return; g.mv = true; p.pos[b.k] = [Math.min(1 - q.w, Math.max(0, g.bx + dx / g.W)), Math.min(1 - q.h, Math.max(0, g.by + dy / g.W))]; $('#mvr').hidden = false; if (!p.raf) p.raf = requestAnimationFrame(() => { p.raf = 0; paint(p); }); };
        i.onpointerup = i.onpointercancel = () => { g = null; i.classList.remove('on'); };
      }
      i._b = b; i.style.cssText = `left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%`;
    });
  }
  ACT.expPos = () => { top().pos = {}; render(); };
  ACT.expTab = o => { const p = top(); p.tab = o.k; render(true); };
  ACT.expOn = o => { const p = top(); p.on[o.k] = !p.on[o.k]; render(); };
  INP.expAl = el => { const p = top(); p.al = +el.value; paint(p); };
  ACT.expInfo = () => dialog('내보내기', '<p>위 버튼으로 그림에 넣을 항목을 켜고 끌 수 있습니다.</p><p>요약에서는 글자 상자를 끌어 원하는 자리로 옮길 수 있습니다.</p><p><b>저장</b>은 휴대폰에 사진 파일로 저장합니다.</p><p><b>공유</b>는 카카오톡, 네이버 등 휴대폰에 깔린 앱을 골라 보냅니다.</p>');
  const fname = p => `그마이지body_${p.d}_${p.tab === 'sum' ? '요약' : '상세'}.jpg`;
  ACT.expSave = async () => { const p = top(); try { await p.busy; EXPORT.download(await EXPORT.blob(p.cv), fname(p)); toast('사진을 저장했습니다 (다운로드 폴더, 갤러리에서 확인)'); } catch (e) { toast('저장하지 못했습니다'); } };
  ACT.expShare = async () => { const p = top(); try { await p.busy; const r = await EXPORT.share(await EXPORT.blob(p.cv), fname(p)); if (r === 'unsupported') dialog('공유할 수 없습니다', '<p>이 브라우저는 앱 골라 보내기를 지원하지 않습니다. 휴대폰에 설치한 뒤에 쓰거나, 저장한 사진을 직접 보내주세요.</p>'); } catch (e) { toast('공유하지 못했습니다. 다시 눌러주세요'); } };
  ACT.bg = () => { const p = top(); sheet([['cam', '카메라', () => $('#f-cam').click()], ['img', '사진첩', () => $('#f-pic').click()], ['<i style="background:#fff"></i>', '흰색 배경', () => { p.bg = 'white'; render(); }], ['<i style="background:#121317"></i>', '검은색 배경', () => { p.bg = 'black'; render(); }]]); };
  ['#f-cam', '#f-pic'].forEach(s => $(s).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const im = new Image(), u = URL.createObjectURL(f); im.onload = () => { if (top().n === 'exp') go({ n: 'crop', im, u }); }; im.onerror = () => { URL.revokeObjectURL(u); toast('이 사진은 열 수 없습니다. 다른 사진을 골라주세요'); }; im.src = u; });
  SCR.crop = () => `<header class="top">${IB('back', 'back', '뒤로')}<h1>배경 선택</h1>${IB('check', 'cropOk', '이 크기로 사용')}</header><div class="crop" id="crop"><div class="fr"><i data-c="00"></i><i data-c="10"></i><i data-c="01"></i><i data-c="11"></i></div></div><div class="sub" style="text-align:center;padding:14px 10px calc(18px + env(safe-area-inset-bottom))">모서리를 끌어 크기를, 가운데를 끌어 위치를 바꾸세요</div>`;
  AFTER.crop = p => {
    const bx = $('#crop'), fr = $('.fr', bx), im = p.im, m = 26, W = bx.clientWidth - m * 2, H = bx.clientHeight - m * 2, k = Math.min(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k, X = m + (W - w) / 2, Y = m + (H - h) / 2, s0 = Math.min(w, h);
    im.style.cssText = `left:${X}px;top:${Y}px;width:${w}px;height:${h}px`; bx.prepend(im); const c = p.c = p.c && p.k === k ? p.c : { x: (w - s0) / 2, y: (h - s0) / 2, s: s0 }; p.k = k;
    const lay = () => { fr.style.cssText = `left:${X + c.x}px;top:${Y + c.y}px;width:${c.s}px;height:${c.s}px`; }; lay();
    $$('i', fr).forEach(i => { const [a, b] = i.dataset.c; i.style.cssText = `${+a ? 'right' : 'left'}:-22px;${+b ? 'bottom' : 'top'}:-22px`; });
    let g = null; fr.onpointerdown = e => { fr.setPointerCapture(e.pointerId); const t = e.target.dataset.c; g = { x: e.clientX, y: e.clientY, c: Object.assign({}, c), t }; };
    fr.onpointermove = e => {
      if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y, o = g.c;
      if (!g.t) { c.x = Math.min(w - c.s, Math.max(0, o.x + dx)); c.y = Math.min(h - c.s, Math.max(0, o.y + dy)); }
      else { const r = g.t[0] === '1', d = g.t[1] === '1', ax = r ? o.x : o.x + o.s, ay = d ? o.y : o.y + o.s, gx = r ? dx : -dx, gy = d ? dy : -dy, s = Math.max(Math.min(60, s0), Math.min(o.s + (Math.abs(gx) > Math.abs(gy) ? gx : gy), r ? w - ax : ax, d ? h - ay : ay)); c.s = s; c.x = r ? ax : ax - s; c.y = d ? ay : ay - s; }
      lay();
    }; fr.onpointerup = fr.onpointercancel = () => { g = null; };
  };
  ACT.cropOk = () => { const p = top(), c = document.createElement('canvas'); c.width = c.height = 1080; c.getContext('2d').drawImage(p.im, p.c.x / p.k, p.c.y / p.k, p.c.s / p.k, p.c.s / p.k, 0, 0, 1080, 1080); URL.revokeObjectURL(p.u); stack.pop(); top().bg = c; top().tab = 'sum'; render(); };

  /* ---------- 시작 ---------- */
  DB.load(); render(); window.APP_OK = true; arm(); tick(); SYNC.start(syncHook);
  if (navigator.storage && navigator.storage.persist && !DB.DEMO) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
})();
