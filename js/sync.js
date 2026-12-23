/* 구글 드라이브 저장. 내 구글 드라이브의 "앱 전용 숨은 폴더"에 gmz-body.json 하나로 저장합니다.
   바탕화면 달력 앱과 같은 구글 로그인 정보(웹 클라이언트 ID)를 씁니다. 비밀 정보는 없습니다.
   합치기: 마지막으로 맞춘 내용(base)과 비교해 이 휴대폰에서 바뀐 것과 드라이브에서 바뀐 것을 각각 살립니다. */
(function () {
  const CLIENT_ID = '547773099529-qkc5194j6es27jkcg852op6f42mdikdm.apps.googleusercontent.com';
  const SCOPE = 'openid email https://www.googleapis.com/auth/drive.appdata';
  const API = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files', NAME = 'gmz-body.json';
  const KEY = 'gmz-sync', HERE = location.origin + location.pathname.replace(/index\.html$/, '');
  const able = /^https?:$/.test(location.protocol) && !DB.DEMO;

  // st: email 계정, token/exp 한 시간짜리 출입증, baseId 마지막으로 맞춘 내용의 번호, rv 드라이브 파일 번호, last 마지막 동기화, need 다시 로그인 필요
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const put = o => { Object.assign(st, o); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  let hook = { idle: () => true, applied() { }, changed() { }, say() { } }, busy = false, err = '', tm = 0;
  const tokenOk = () => !!st.token && st.exp > Date.now() + 60000;
  const fail = (m, code) => Object.assign(new Error(m), { code });

  /* ---------- 합치기 ---------- */
  const isO = x => !!x && typeof x === 'object' && !Array.isArray(x), copy = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
  function same(a, b) {
    if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    const A = Object.keys(a), B = Object.keys(b); return A.length === B.length && A.every(k => k in b && same(a[k], b[k]));
  }
  const byId = a => Array.isArray(a) && a.every(x => isO(x) && x.id != null);
  // b 지난번에 맞춘 것, l 이 휴대폰, r 드라이브. pref: 둘 다 바뀌어 고를 수 없을 때 남길 쪽
  function merge3(b, l, r, pref, key) {
    if (same(l, r)) return l;
    if (b !== undefined) { if (same(l, b)) return r; if (same(r, b)) return l; }
    if (l === undefined) return r; if (r === undefined) return l; // 한쪽은 지우고 한쪽은 고쳤으면 고친 것을 남김
    if (isO(l) && isO(r)) {
      const o = {}, B = isO(b) ? b : {};
      new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => { const v = merge3(B[k], l[k], r[k], pref, k); if (v !== undefined) o[k] = v; });
      return o;
    }
    if (byId(l) && byId(r) && (l.length || r.length)) {
      const M = a => new Map((byId(a) ? a : []).map(x => [x.id, x])), mb = M(b), ml = M(l), mr = M(r), ids = a => a.map(x => x.id);
      const moved = byId(b) ? !same(ids(l).filter(i => mb.has(i)), ids(b).filter(i => ml.has(i))) : pref === 'l', [p, q] = moved ? [l, r] : [r, l];
      return [...new Set([...ids(p), ...ids(q)])].map(i => merge3(mb.get(i), ml.get(i), mr.get(i), pref)).filter(x => x !== undefined);
    }
    if (key === 'favs' && Array.isArray(l) && Array.isArray(r)) { const B = b || []; return [...new Set([...l, ...r])].filter(x => !B.includes(x) || (l.includes(x) && r.includes(x))); }
    return pref === 'r' ? r : l;
  }
  const strip = o => { o = copy(o); delete o.timer; return o; };
  const tidy = o => { const n = DB.normalize(copy(o)); for (const d in n.days) { const D = n.days[d]; for (const r in D.s || {}) if (!(D.s[r].items || []).length) delete D.s[r]; if (!Object.keys(D.s || {}).length && !D.memo) delete n.days[d]; } return strip(n); };
  const hollow = o => !Object.keys(o.days || {}).length && !(o.templates || []).length;

  /* ---------- 마지막으로 맞춘 내용 보관 (용량이 커서 IndexedDB) ---------- */
  const idb = (mode, f) => new Promise((ok, no) => {
    const q = indexedDB.open('gmz-body', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onerror = () => no(q.error);
    q.onsuccess = () => { const d = q.result, t = d.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => { d.close(); ok(r.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; };
  });
  async function getBase() { if (!st.baseId) return; try { const b = await idb('readonly', s => s.get('base')); if (b && b.id === st.baseId) return b.data; } catch (e) { } }
  async function setBase(data, rv) {
    const id = DB.uid(); try { await idb('readwrite', s => s.put({ id, data }, 'base')); put({ baseId: id, rv, synced: true }); } catch (e) { put({ baseId: '', rv: '', synced: true }); }
  }

  /* ---------- 드라이브 ---------- */
  async function req(method, url, body, type) {
    if (!tokenOk()) throw fail('구글 로그인 시간이 지났습니다', 'auth');
    let res; try { res = await fetch(url, { method, body, headers: Object.assign({ Authorization: 'Bearer ' + st.token }, type ? { 'Content-Type': type } : {}) }); } catch (e) { throw fail('인터넷에 연결되지 않았습니다', 'net'); }
    if (res.status === 401) { put({ token: '', exp: 0 }); throw fail('구글 로그인 시간이 지났습니다', 'auth'); }
    if (!res.ok) {
      const t = await res.text().catch(() => '');
      if (/insufficient|SCOPE/i.test(t)) throw fail('구글 드라이브 권한이 없습니다. 다시 로그인하면서 드라이브 항목에 체크해주세요', 'scope');
      if (/storageQuota/i.test(t)) throw fail('구글 드라이브 용량이 가득 찼습니다'); throw fail(`구글 드라이브 오류 (${res.status})`);
    }
    return res.status === 204 ? null : /alt=media/.test(url) ? res.text() : res.json();
  }
  const list = async () => (await req('GET', `${API}?spaces=appDataFolder&orderBy=createdTime&q=${encodeURIComponent(`name='${NAME}'`)}&fields=${encodeURIComponent('files(id,version)')}`)).files || [];
  async function read(f) {
    let o; try { o = JSON.parse(await req('GET', `${API}/${f.id}?alt=media`)); } catch (e) { if (e.code || !(e instanceof SyntaxError)) throw e; }
    if (!isO(o) || !isO(o.days) || !Array.isArray(o.templates)) throw fail('드라이브의 기록 파일을 읽을 수 없어 멈췄습니다. 휴대폰의 기록은 그대로 있습니다');
    if (o.v > DB.blank().v) throw fail('드라이브의 기록이 더 새로운 앱에서 저장됐습니다. 앱을 닫았다가 다시 열어주세요'); return o;
  }
  async function write(f, data) {
    const text = JSON.stringify(data); if (f) return req('PATCH', `${UP}/${f.id}?uploadType=media&fields=id,version`, text, 'application/json');
    const b = 'gmz' + DB.uid(), P = t => `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${t}\r\n`;
    return req('POST', `${UP}?uploadType=multipart&fields=id,version`, P(JSON.stringify({ name: NAME, parents: ['appDataFolder'], mimeType: 'application/json' })) + P(text) + `--${b}--`, 'multipart/related; boundary=' + b);
  }

  // 한 번 맞추기. 돌려주는 값: true 끝남, false 지금은 화면을 쓰는 중이라 나중에
  async function run() {
    if (DB.stale()) { if (hook.idle()) { DB.load(); hook.applied(); } return false; } // 다른 창에서 기록이 바뀜: 그 기록을 다시 읽은 뒤에
    const v0 = DB.ver(), L = tidy(DB.S); let F = await list(), B = await getBase(), R, f = F[0];
    if (B && hollow(L) && !hollow(B)) B = undefined; // 휴대폰 기록이 통째로 비었으면 지운 것이 아니라 잃어버린 것으로 봄
    const pref = B || (st.synced && !hollow(L)) ? 'l' : 'r';
    if (B && F.length === 1 && f.version === st.rv) R = B;
    else for (const x of F) { const o = strip(await read(x)); R = R ? merge3(undefined, R, o, 'l') : o; }
    if (R && hollow(R) && B && !hollow(B)) B = undefined; // 드라이브 쪽이 비었을 때도 마찬가지
    const M = tidy(R ? merge3(B, L, R, pref) : L);
    const take = !same(M, L); if (take && (!hook.idle() || DB.ver() !== v0)) return false;
    let rv = f && f.version;
    if (!R || !same(M, R) || F.length > 1) {
      const now = await list(); if (now.length !== F.length || now.some((x, i) => x.version !== F[i].version)) return false; // 그 사이 다른 기기가 저장함
      rv = (await write(f, M)).version; for (const x of F.slice(1)) await req('DELETE', `${API}/${x.id}`);
    }
    if (take) {
      const C = tidy(DB.S), N = same(C, L) ? M : tidy(merge3(L, C, M, 'l'));
      if (!hook.idle() && DB.ver() !== v0) return false; // 저장은 됐으니 다음번에 받아옴
      DB.replace(N); hook.applied();
    }
    if (DB.failed()) put({ baseId: '', rv: '', synced: false }); else await setBase(M, rv);
    put({ last: Date.now(), need: false }); return !DB.failed() && same(tidy(DB.S), M);
  }
  async function now(loud) {
    if (!able || !st.email) return; clearTimeout(tm); tm = 0;
    if (busy) { later(3000); return; }
    if (!tokenOk()) { if (!renew()) { if (loud) login(); else hook.changed(); } return; }
    busy = true; err = ''; hook.changed();
    try {
      const go = () => run(), r = navigator.locks ? await navigator.locks.request('gmz-sync', { ifAvailable: true }, k => k ? go() : false) : await go();
      if (!r) later(8000); if (loud) hook.say(r ? '구글 드라이브와 맞췄습니다' : '잠시 뒤 다시 맞춥니다');
    } catch (e) {
      err = e.message; if (!e.code) console.warn(e); if (e.code === 'scope') put({ need: true, token: '', exp: 0 });
      if (e.code === 'auth') renew(); else if (e.code !== 'scope') later(e.code === 'net' ? 30000 : 120000); if (loud) hook.say(err);
    } finally { busy = false; hook.changed(); }
  }
  function later(ms) { if (!able || !st.email) return; clearTimeout(tm); tm = setTimeout(() => now(), ms); }

  /* ---------- 구글 로그인 ----------
     구글 화면에 갔다가 이 주소로 돌아오며, 주소 # 뒤에 한 시간짜리 출입증이 붙어 옴 */
  function login(silent) {
    const state = DB.uid() + DB.uid(); put({ state, silent: !!silent });
    const q = new URLSearchParams({ client_id: CLIENT_ID, redirect_uri: HERE, response_type: 'token', scope: SCOPE, include_granted_scopes: 'true', state, prompt: silent ? 'none' : 'select_account' });
    if (st.email) q.set('login_hint', st.email); location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
  }
  // 출입증이 끝났으면 잠깐 다녀와 새로 받음. 쓰는 중이거나 타이머가 돌 때는 하지 않음
  function renew() {
    if (!st.email || st.need || !navigator.onLine || document.hidden || !hook.idle() || DB.S.timer || Date.now() - (st.tried || 0) < 6e5) return false;
    put({ tried: Date.now() }); login(true); return true;
  }
  function returned() {
    const h = new URLSearchParams(location.hash.slice(1)); if (!h.get('access_token') && !h.get('error')) return null;
    history.replaceState(null, '', HERE); const { state, silent } = st; put({ state: '', silent: false });
    if (!able || !state || h.get('state') !== state) return { error: '로그인을 확인하지 못했습니다. 다시 시도해주세요' };
    if (h.get('error')) { if (silent) put({ need: true }); return { error: silent ? '' : h.get('error') === 'access_denied' ? '로그인을 취소했습니다' : `로그인하지 못했습니다 (${h.get('error')})` }; }
    if (!/auth\/drive\.appdata/.test(h.get('scope') || '')) { if (silent) put({ need: true }); return { error: '구글 드라이브 권한에 체크하지 않았습니다. 다시 로그인하면서 드라이브 항목에 체크해주세요' }; }
    return { token: h.get('access_token'), exp: Date.now() + (+h.get('expires_in') || 3600) * 1000 };
  }
  const forget = () => { const k = {}; st = k; try { localStorage.removeItem(KEY); } catch (e) { } idb('readwrite', s => s.delete('base')).catch(() => { }); };
  async function start(h) {
    Object.assign(hook, h); const r = back; if (!able) return;
    if (DB.broken()) put({ baseId: '', rv: '', synced: false }); // 저장된 기록이 깨져 새로 시작했으면 드라이브에서 되살림
    if (r && r.error) hook.say(r.error);
    if (r && r.token) {
      let email = ''; try { const u = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + r.token } }); email = u.ok ? (await u.json()).email || '' : ''; } catch (e) { }
      if (!email) { hook.say('구글 계정을 확인하지 못했습니다. 다시 시도해주세요'); return; }
      const first = st.email !== email; if (st.email && first && !await hook.other(st.email, email)) return;
      if (first) { forget(); } put({ email, token: r.token, exp: r.exp, need: false, tried: 0 }); return now(first);
    }
    hook.changed(); now();
  }
  const back = returned();
  DB.onSave = () => later(3000);
  addEventListener('online', () => later(1000));
  document.addEventListener('visibilitychange', () => { if (!st.email) return; if (document.hidden) { if (tm && tokenOk()) now(); } else later(800); });

  window.SYNC = { able, start, now, login: () => login(false), logout: () => { clearTimeout(tm); forget(); err = ''; hook.changed(); }, get st() { return { email: st.email || '', last: st.last || 0, need: !!st.need, busy, err }; }, merge3 };
})();
