'use strict';
/* ============ Dental co-ass: automatic sync between your own devices ============
   Data is encrypted on the device (AES-GCM, key from your sync password via PBKDF2)
   and stored in YOUR private GitHub repository. GitHub only ever sees encrypted bytes;
   the password never leaves the device. */
const SYNC = {
  CFG: 'koasgigi:sync', TOMB: 'koasgigi:tomb', PUP: 'koasgigi:photoup', DIR: 'dental-co-ass',
  cfg: null, key: null, busy: false, again: false, soon: null, last: 0, state: 'off', err: '',
};
const SL = {
  title: { id: 'Sinkron otomatis iPhone ↔ iPad', en: 'Automatic sync iPhone ↔ iPad' },
  intro: { id: 'Data dienkripsi di perangkat dengan kata sandi sinkronmu, lalu disimpan di repo GitHub privat milikmu. GitHub tidak bisa membaca isinya. Pasang di semua perangkat dengan repo, token, dan kata sandi yang sama.', en: 'Data is encrypted on this device with your sync password, then stored in your own private GitHub repository. GitHub cannot read it. Set up every device with the same repository, token and password.' },
  repo: { id: 'Repo data (pemilik/nama)', en: 'Data repository (owner/name)' },
  token: { id: 'Token GitHub', en: 'GitHub token' },
  pass: { id: 'Kata sandi sinkron', en: 'Sync password' },
  passHint: { id: 'Minimal 8 karakter. Kata sandi ini tidak bisa dipulihkan: catat di tempat aman.', en: 'At least 8 characters. It cannot be recovered: keep it somewhere safe.' },
  code: { id: 'Kode sambung dari perangkat lain (opsional)', en: 'Pairing code from your other device (optional)' },
  connect: { id: 'Sambungkan', en: 'Connect' },
  setup: { id: 'Atur sinkron', en: 'Set up sync' },
  onb: { id: 'Sudah pakai di iPhone/iPad lain? Sambungkan perangkat ini dulu', en: 'Already using it on another device? Connect this one first' },
  onbNote: { id: 'Sambungkan sebelum mengisi apa pun, supaya data tidak dobel.', en: 'Connect before entering anything, so nothing gets duplicated.' },
  copyCode: { id: 'Salin kode sambung', en: 'Copy pairing code' },
  codeNote: { id: 'Kode sambung berisi repo dan token (tanpa kata sandi). Tempel di perangkat lain, lalu ketik kata sandi sinkron yang sama.', en: 'The pairing code holds the repository and token (not the password). Paste it on your other device, then type the same sync password.' },
  now: { id: 'Sinkronkan sekarang', en: 'Sync now' },
  off: { id: 'Putuskan sinkron di perangkat ini', en: 'Stop syncing on this device' },
  offQ: { id: 'Putuskan sinkron? Data di perangkat ini tetap ada, hanya tidak lagi tersinkron.', en: 'Stop syncing? Data on this device stays, it just stops syncing.' },
  st_off: { id: 'Belum disambungkan', en: 'Not connected' },
  st_busy: { id: 'Menyinkronkan…', en: 'Syncing…' },
  st_ok: { id: 'Tersinkron', en: 'Synced' },
  st_err: { id: 'Sinkron gagal', en: 'Sync failed' },
  side: { id: 'Sinkron terenkripsi', en: 'Encrypted sync' },
  e_fill: { id: 'Isi repo, token, dan kata sandi (min. 8 karakter).', en: 'Fill in repository, token and password (min. 8 characters).' },
  e_auth: { id: 'Token tidak valid atau kedaluwarsa. Buat token baru di GitHub.', en: 'Token is invalid or expired. Create a new token on GitHub.' },
  e_repo: { id: 'Repo tidak ditemukan, atau token belum diberi akses ke repo ini (Contents: Read and write).', en: 'Repository not found, or the token has no access to it (Contents: Read and write).' },
  e_pass: { id: 'Kata sandi sinkron salah (tidak cocok dengan perangkat pertama).', en: 'Wrong sync password (it does not match your first device).' },
  e_net: { id: 'Tidak ada internet. Akan dicoba lagi otomatis.', en: 'No internet. Will retry automatically.' },
  e_code: { id: 'Kode sambung tidak dikenali.', en: 'Pairing code not recognised.' },
  e_crypto: { id: 'Perangkat ini tidak mendukung enkripsi yang dibutuhkan (perbarui iOS/browser).', en: 'This device lacks the required encryption support (update iOS/browser).' },
  connected: { id: 'Tersambung. Sinkron berjalan otomatis.', en: 'Connected. Sync now runs automatically.' },
  how: { id: 'Cara menyiapkan (sekali saja)', en: 'How to set it up (once)' },
  steps: { id: 'Di github.com buat repo baru bernama dental-co-ass-data, pilih Private.|Buka Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token. Repository access: Only select repositories > dental-co-ass-data. Permissions: Contents > Read and write. Pilih masa berlaku terlama.|Di iPhone: isi repo (contoh: namakamu/dental-co-ass-data), token, dan kata sandi sinkron baru, lalu Sambungkan.|Ketuk "Salin kode sambung", kirim ke iPad (misalnya lewat AirDrop atau Catatan), tempel di kolom kode sambung di iPad, ketik kata sandi yang sama, lalu Sambungkan.', en: 'On github.com create a new repository named dental-co-ass-data, set to Private.|Open Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token. Repository access: Only select repositories > dental-co-ass-data. Permissions: Contents > Read and write. Pick the longest expiry.|On the iPhone: enter the repository (e.g. yourname/dental-co-ass-data), the token and a new sync password, then Connect.|Tap "Copy pairing code", send it to the iPad (AirDrop or Notes), paste it into the pairing-code field there, type the same password, then Connect.' },
  ago: { id: '{n} lalu', en: '{n} ago' },
};
const sl = (k, v) => { let s = L(SL[k]); if (v) for (const [a, b] of Object.entries(v)) s = s.replace('{' + a + '}', b); return s; };

/* ---------- bytes & crypto ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
function b64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const bin = atob(s.replace(/\s+/g, '')); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
async function deriveKey(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}
async function seal(bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, SYNC.key, bytes));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return out;
}
async function open_(bytes) {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, SYNC.key, bytes.subarray(12)));
}

/* ---------- GitHub contents API ---------- */
function apiBase() {
  // a local test server may stand in for GitHub during development only
  try { if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && localStorage.getItem('koasgigi:syncapi')) return localStorage.getItem('koasgigi:syncapi'); } catch (e) { /* none */ }
  return 'https://api.github.com';
}
async function gh(method, path, body, accept) {
  const c = SYNC.cfg;
  const url = `${apiBase()}/repos/${c.repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  let r;
  try {
    r = await fetch(url, {
      method, cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: { Authorization: 'Bearer ' + c.token, Accept: accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) { const er = new Error('net'); er.code = 'net'; throw er; }
  if (r.status === 404 && method === 'GET') return null;
  if (!r.ok) {
    const er = new Error('http ' + r.status); er.status = r.status;
    er.code = r.status === 401 ? 'auth' : r.status === 403 || r.status === 404 ? 'repo' : r.status === 409 || r.status === 422 ? 'conflict' : 'http';
    throw er;
  }
  return accept ? new Uint8Array(await r.arrayBuffer()) : r.json();
}
async function getFile(path) {
  const meta = await gh('GET', `${SYNC.DIR}/${path}`);
  if (!meta || Array.isArray(meta)) return null;
  const bytes = meta.content && meta.encoding === 'base64' ? unb64(meta.content) : await gh('GET', `${SYNC.DIR}/${path}`, null, 'application/vnd.github.raw+json');
  return { sha: meta.sha, bytes };
}
async function putFile(path, bytes, sha) {
  const r = await gh('PUT', `${SYNC.DIR}/${path}`, { message: 'sync', content: b64(bytes), ...(sha ? { sha } : {}) });
  return r && r.content ? r.content.sha : null;
}

/* ---------- config ---------- */
function loadCfg() {
  const c = lsGet(SYNC.CFG, null);
  if (!c || !c.repo || !c.token || !c.k) return null;
  return c;
}
async function useCfg(c) {
  SYNC.cfg = c;
  SYNC.key = await crypto.subtle.importKey('raw', unb64(c.k), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}
async function connect(repo, token, pass) {
  repo = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/, '').replace(/\/+$/, '');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token.trim() || pass.length < 8) throw Object.assign(new Error('fill'), { code: 'fill' });
  if (!(window.crypto && crypto.subtle)) throw Object.assign(new Error('crypto'), { code: 'crypto' });
  SYNC.cfg = { repo, token: token.trim() };
  const kf = await gh('GET', `${SYNC.DIR}/key.json`);
  let key;
  if (kf && kf.content) {
    const info = JSON.parse(dec.decode(unb64(kf.content)));
    key = await deriveKey(pass, unb64(info.salt), info.iter);
    SYNC.key = key;
    try { const ok = dec.decode(await open_(unb64(info.check))); if (ok !== 'dental-co-ass') throw 0; }
    catch (e) { SYNC.key = null; SYNC.cfg = null; throw Object.assign(new Error('pass'), { code: 'pass' }); }
  } else {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iter = 310000;
    key = await deriveKey(pass, salt, iter);
    SYNC.key = key;
    const check = b64(await seal(enc.encode('dental-co-ass')));
    await putFile('key.json', enc.encode(JSON.stringify({ v: 1, salt: b64(salt), iter, check, note: 'Dental co-ass encrypted sync. Data files are AES-GCM encrypted; this file holds no secret.' })), null);
  }
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
  const c = { repo, token: token.trim(), k: b64(raw) };
  lsSet(SYNC.CFG, c);
  lsSet(SYNC.PUP, []);
  await useCfg(c);
  await syncNow();
}
function pairCode() { const c = SYNC.cfg; return 'DCA1-' + btoa(JSON.stringify({ r: c.repo, t: c.token })); }
function readPairCode(s) {
  const m = String(s || '').trim().match(/^DCA1-([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  try { const j = JSON.parse(atob(m[1])); return j.r && j.t ? j : null; } catch (e) { return null; }
}

/* ---------- merge ---------- */
const same = (x, y) => (!x && !y) || (!!x && !!y && (x.updatedAt || 0) === (y.updatedAt || 0));
function mergeAll(Lc, Lt, Rc, Rt) {
  const tomb = { ...Rt };
  for (const [k, v] of Object.entries(Lt)) if (!(tomb[k] >= v)) tomb[k] = v;
  const cut = Date.now() - 730 * 864e5; // long enough for a device left unused for a whole rotation
  for (const k of Object.keys(tomb)) if (tomb[k] < cut) delete tomb[k];
  const cols = {};
  let toLocal = false, toRemote = false;
  for (const c of COLS) {
    const l = Lc[c] || {}, r = Rc[c] || {}, out = {};
    for (const id of new Set([...Object.keys(l), ...Object.keys(r)])) {
      const a = l[id], b = r[id];
      let w = !a ? b : !b ? a : (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
      const dead = tomb[c + '/' + id];
      if (w && dead && dead >= (w.updatedAt || 0)) w = null;
      if (w) out[id] = w;
      if (!same(w, a)) toLocal = true;
      if (!same(w, b)) toRemote = true;
    }
    cols[c] = out;
  }
  if (Object.keys(tomb).length !== Object.keys(Rt).length) toRemote = true;
  return { cols, tomb, toLocal, toRemote };
}

/* ---------- the sync run ---------- */
function setState(s, err) { SYNC.state = s; SYNC.err = err || ''; syncDot(); const el = $('#syncstate'); if (el) el.textContent = syncStatusText(); }
function syncStatusText() {
  if (!SYNC.cfg) return sl('st_off');
  if (SYNC.state === 'busy') return sl('st_busy');
  if (SYNC.state === 'err') return sl('st_err') + ': ' + (SL['e_' + SYNC.err] ? sl('e_' + SYNC.err) : SYNC.err);
  if (SYNC.last) { const m = Math.round((Date.now() - SYNC.last) / 60000); return sl('st_ok') + ' · ' + (m < 1 ? (S.lang === 'en' ? 'just now' : 'baru saja') : sl('ago', { n: m < 60 ? m + (S.lang === 'en' ? ' min' : ' menit') : Math.round(m / 60) + (S.lang === 'en' ? ' h' : ' jam') })); }
  return sl('st_ok');
}
async function syncNow() {
  if (!SYNC.cfg || !SYNC.key || Store.mode !== 'local') return;
  if (SYNC.busy) { SYNC.again = true; return; }
  SYNC.busy = true; setState('busy');
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const remote = await getFile('data.enc');
      const R = remote ? JSON.parse(dec.decode(await open_(remote.bytes))) : { cols: {}, tomb: {} };
      const Lc = {}; for (const c of COLS) Lc[c] = S.data[c];
      const M = mergeAll(Lc, lsGet(SYNC.TOMB, {}), R.cols || {}, R.tomb || {});
      if (M.toLocal) {
        for (const c of COLS) { S.data[c] = M.cols[c]; lsSet(LSK + c, M.cols[c]); }
        scheduleRender();
      }
      lsSet(SYNC.TOMB, M.tomb);
      if (!M.toRemote && remote) break;
      try { await putFile('data.enc', await seal(enc.encode(JSON.stringify({ v: 1, at: Date.now(), cols: M.cols, tomb: M.tomb }))), remote && remote.sha); break; }
      catch (e) { if (e.code !== 'conflict' || attempt === 3) throw e; await sleep(400 + Math.random() * 600); }
    }
    await syncPhotos();
    SYNC.last = Date.now();
    setState('ok');
  } catch (e) {
    setState('err', e.code === 'net' || !navigator.onLine ? 'net' : e.code === 'auth' || e.code === 'repo' ? e.code : (e.message || 'error'));
  } finally {
    SYNC.busy = false;
    if (SYNC.again) { SYNC.again = false; syncSoon(500); }
  }
}
async function syncPhotos() {
  const ids = new Set();
  for (const p of Object.values(S.data.patients)) for (const ph of p.photos || []) if (ph.local) ids.add(ph.local);
  if (!ids.size) return;
  // this device remembers what is already on GitHub, so no folder listing is needed
  const up = new Set(lsGet(SYNC.PUP, []));
  let got = false;
  try {
    for (const id of ids) {
      const name = id + '.enc';
      const have = !!IDB.urls[id] || !!(await localPhotoBlob(id));
      if (have && !up.has(id)) {
        const b = await localPhotoBlob(id);
        // a conflict means the file is already there
        if (b) { await putFile('photos/' + name, await seal(new Uint8Array(await b.arrayBuffer())), null).catch(e => { if (e.code !== 'conflict') throw e; }); up.add(id); }
      } else if (!have) {
        const f = await getFile('photos/' + name);
        if (f) { await putLocalPhoto(id, new Blob([await open_(f.bytes)], { type: 'image/jpeg' })); up.add(id); got = true; }
      }
    }
  } finally { lsSet(SYNC.PUP, [...up]); }
  if (got) scheduleRender();
}
function syncSoon(ms) {
  if (!SYNC.cfg) return;
  clearTimeout(SYNC.soon);
  SYNC.soon = setTimeout(() => { SYNC.soon = null; syncNow(); }, ms == null ? 60000 : ms); // each upload is a full commit: batch edits
}
/* called when a photo is deleted on this device */
async function syncPhotoGone(id) {
  if (!SYNC.cfg || !id) return;
  lsSet(SYNC.PUP, lsGet(SYNC.PUP, []).filter(x => x !== id));
  // shortcut: offline deletes leave the encrypted file on GitHub; add a retry list if that matters
  try { const m = await gh('GET', `${SYNC.DIR}/photos/${id}.enc`); if (m && m.sha) await gh('DELETE', `${SYNC.DIR}/photos/${id}.enc`, { message: 'sync', sha: m.sha }); } catch (e) { /* stays encrypted */ }
}
/* called by the store on every local change */
function syncChanged(col, id, deleted) {
  if (!SYNC.cfg) return;
  if (deleted) { const tb = lsGet(SYNC.TOMB, {}); tb[col + '/' + id] = Date.now(); lsSet(SYNC.TOMB, tb); }
  syncSoon();
}

/* ---------- UI ---------- */
function syncSection() {
  const on = !!SYNC.cfg;
  return `<section class="card stack" id="sync"><h2>${esc(sl('title'))}</h2>
    <p class="small muted">${esc(sl('intro'))}</p>
    <div class="alert ${SYNC.state === 'err' ? 'warn' : 'info'}">${ic(on ? 'cloud' : 'alert', 'sm')}<span id="syncstate">${esc(syncStatusText())}</span></div>
    ${on ? `<p class="small muted">${esc(SYNC.cfg.repo)}</p>
      <div class="row wrap"><button class="btn" type="button" data-act="syncNow">${esc(sl('now'))}</button><button class="btn ghost" type="button" data-act="syncCode">${esc(sl('copyCode'))}</button></div>
      <p class="small muted">${esc(sl('codeNote'))}</p>
      <button class="link" type="button" data-act="syncOff">${esc(sl('off'))}</button>`
    : `<button class="btn" type="button" data-act="syncSetup">${esc(sl('setup'))}</button>`}
  </section>`;
}
function syncOnbButton() {
  return `<button class="btn ghost block" type="button" data-act="syncSetup">${ic('cloud', 'sm')}${esc(sl('onb'))}</button><p class="small muted">${esc(sl('onbNote'))}</p>`;
}
function syncSetupModal() {
  openModal({
    title: sl('setup'),
    body: `<div class="stack">
      <details><summary><b>${esc(sl('how'))}</b></summary><ol class="steps" style="margin-top:10px">${sl('steps').split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>
      ${fld(sl('code'), `<input id="sy_code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="DCA1-…">`)}
      ${fld(sl('repo'), `<input id="sy_repo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="namakamu/dental-co-ass-data">`)}
      ${fld(sl('token'), `<input id="sy_token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…">`)}
      ${fld(sl('pass'), `<input id="sy_pass" type="password" autocomplete="new-password">`)}
      <p class="small muted">${esc(sl('passHint'))}</p>
      <p class="small" id="sy_msg" role="status"></p>
    </div>`,
    foot: `<button class="btn block" type="button" id="sy_go">${esc(sl('connect'))}</button>`,
    mount: root => {
      const code = root.querySelector('#sy_code');
      code.addEventListener('input', () => {
        const j = readPairCode(code.value);
        if (j) { root.querySelector('#sy_repo').value = j.r; root.querySelector('#sy_token').value = j.t; root.querySelector('#sy_pass').focus({ preventScroll: true }); }
        else if (code.value.trim()) root.querySelector('#sy_msg').textContent = sl('e_code');
      });
    },
  });
  const go = $('#sy_go');
  go && go.addEventListener('click', async () => {
    const msg = $('#sy_msg');
    go.disabled = true; msg.textContent = sl('st_busy');
    try {
      await connect(val('sy_repo'), $('#sy_token').value, $('#sy_pass').value);
      closeModal(); toast(sl('connected')); scheduleRender();
    } catch (e) {
      msg.textContent = SL['e_' + e.code] ? sl('e_' + e.code) : (e.message || 'error');
    } finally { go.disabled = false; }
  });
}

Object.assign(ACT, {
  syncSetup: () => syncSetupModal(),
  syncNow: () => syncNow(),
  syncCode: () => copyText(pairCode()),
  syncOff: async () => {
    if (!(await ask(sl('offQ'), { ok: sl('off') }))) return;
    try { localStorage.removeItem(SYNC.CFG); localStorage.removeItem(SYNC.PUP); } catch (e) { /* none */ }
    SYNC.cfg = null; SYNC.key = null; setState('off'); scheduleRender();
  },
});

/* ---------- start ---------- */
(async function startSync() {
  const c = loadCfg();
  if (!c || !(window.crypto && crypto.subtle)) return;
  try { await useCfg(c); } catch (e) { return; }
  const kick = () => { if (Store.mode === 'local') syncNow(); else setTimeout(kick, 300); };
  kick();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncSoon(200); else if (SYNC.soon) { clearTimeout(SYNC.soon); SYNC.soon = null; syncNow(); } });
  addEventListener('online', () => syncSoon(200));
  addEventListener('pageshow', () => syncSoon(200));
  setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 180000);
  setInterval(() => { const el = $('#syncstate'); if (el) el.textContent = syncStatusText(); }, 30000);
})();
/* the first screen may have been drawn before this file loaded: draw it again with the sync option */
if (S.screen === 'onb') renderOnb(true); else scheduleRender();
