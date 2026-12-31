'use strict';
/* ============ KoasGigi core: utils, i18n, icons, storage, modal ============ */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const dtOf = (date, time) => { const d = parseD(date); if (time) { const [h, m] = time.split(':').map(Number); d.setHours(h || 0, m || 0, 0, 0); } return d; };
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sortBy = (arr, f, dir = 1) => arr.sort((a, b) => { const x = f(a), y = f(b); return (x > y ? 1 : x < y ? -1 : 0) * dir; });
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmtN = (n, d = 1) => new Intl.NumberFormat(S.lang === 'id' ? 'id-ID' : 'en-GB', { maximumFractionDigits: d }).format(n);

/* ---------- state ---------- */
const S = {
  lang: 'id',
  route: 'home',
  data: { meta: {}, depts: {}, logs: {}, patients: {}, appts: {}, notes: {} },
  ui: {
    reqTab: 'progress', collapsed: {}, logQ: '', logDept: '', logStatus: '', recapAll: false,
    ptQ: '', ptStatus: '', ptTag: '', patientId: null, ptTab: 'sum', privacy: false,
    calMonth: today().slice(0, 7), calDay: today(),
    noteQ: '', noteCat: '',
    refQ: '', refCat: '',
    odoTool: 'car', odoSel: null,
    tools: { w: '', la: 'lido80', cart: '1.8', cardiac: false, conserv: false, pw: '', ohis: {}, dmf: {}, fdi: '' },
  },
  screen: '',
};

/* ---------- i18n ---------- */
function t(k, v) {
  let s = (I18N[S.lang] && I18N[S.lang][k]) ?? I18N.id[k] ?? k;
  if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] ?? m));
  return s;
}
const L = o => (o == null ? '' : typeof o === 'string' ? o : (o[S.lang] ?? o.id ?? o.en ?? ''));
const locale = () => (S.lang === 'id' ? 'id-ID' : 'en-GB');
const fmtDate = (s, o = { day: 'numeric', month: 'short', year: 'numeric' }, lang) => (s ? new Intl.DateTimeFormat(lang ? (lang === 'id' ? 'id-ID' : 'en-GB') : locale(), o).format(parseD(s)) : '');
const fmtShort = s => fmtDate(s, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtLong = s => fmtDate(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
function relDay(s) {
  const d = Math.round((parseD(s) - parseD(today())) / 864e5);
  if (d === 0) return t('today');
  if (d === 1) return t('tomorrow');
  if (d === -1) return t('yesterday');
  return fmtShort(s);
}

/* ---------- icons ---------- */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  checks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  note: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9 10c.5 2 2.5 4 5 5l1.2-1.2c.3-.3.7-.3 1 0l1 .8c.3.3.3.7 0 1-.8.9-2 1.2-3.2.8-2.6-.9-4.8-3.1-5.7-5.7-.4-1.2-.1-2.4.8-3.2.3-.3.7-.3 1 0l.8 1c.3.3.3.7 0 1Z" stroke-width="1.4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4M12 17h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  star: '<path d="M12 17v5"/><path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V17h14v-1.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.9 9.9a3 3 0 1 0 4.2 4.2"/><path d="M10.7 5.1A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.7 2.7"/><path d="M6.6 6.6A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="m2 2 20 20"/>',
  tooth: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.5 1 6 2.5 6s1.8-3 2.3-5c.3-1 .7-1.5 2.2-1.5s1.9.5 2.2 1.5c.5 2 .8 5 2.3 5s2.1-3.5 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z"/>',
  spark: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------- colours & characters ---------- */
const COLORS = { pink: '#f78fb3', orange: '#ffa94d', coral: '#ff7b61', teal: '#2ec4b6', yellow: '#ffd23f', blue: '#6c9cf2', violet: '#a48bf5', green: '#5fd39a', slate: '#a3adc4' };
const TINTS = { pink: '#ffe0ec', orange: '#ffe8cf', coral: '#ffdcd3', teal: '#d2f4ef', yellow: '#fff2c2', blue: '#dde8fd', violet: '#e8e0ff', green: '#d6f6e5', slate: '#e6e9f1' };
const colorOf = k => COLORS[k] || COLORS.violet;
const tintOf = k => TINTS[k] || TINTS.violet;
const AVC = ['#ffd6e5', '#ffe3c4', '#d2f4ef', '#dde8fd', '#e8e0ff', '#fff2c2', '#d6f6e5', '#ffdcd3'];
const avColor = s => AVC[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length];
function initials(name) {
  const p = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return '?';
  return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
const dotInitials = name => initials(name).split('').join('.') + '.';

function mascot(cls = '') {
  // fixed width/height attributes so no browser can squash it
  return `<svg class="mascot ${cls}" width="120" height="120" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <ellipse class="mshadow" cx="60" cy="113" rx="30" ry="4.5" fill="rgb(20 10 60/.18)"/>
  <g class="mbody"><path d="M24 42C22 24 30 14 42 15c7 1 11 5 18 5s11-4 18-5c12-1 20 9 18 27-1 12-6 20-8 28-2 12-3 26-8 34-3 5-8 3-9-4-1-8-2-16-6-20-3-3-7-3-10 0-4 4-5 12-6 20-1 7-6 9-9 4-5-8-6-22-8-34-2-8-7-16-8-28Z" fill="#fff" stroke="#d8cdf7" stroke-width="2" stroke-linejoin="round"/>
  <path d="M78 15c12-1 20 9 18 27-1 12-6 20-8 28-2 12-3 26-8 34-3 5-8 3-9-4 4-20 11-42 13-60 1-12-2-20-6-25Z" fill="#ece6ff"/>
  <path d="M32 31c1-7 6-10 12-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
  <g class="meyes"><ellipse cx="48" cy="50" rx="4.2" ry="5.2" fill="#2b1f55"/><ellipse cx="72" cy="50" rx="4.2" ry="5.2" fill="#2b1f55"/>
  <circle cx="49.6" cy="48" r="1.6" fill="#fff"/><circle cx="73.6" cy="48" r="1.6" fill="#fff"/></g>
  <g class="mjoy" opacity="0"><path d="M43.5 52q4.5-6.5 9 0M67.5 52q4.5-6.5 9 0" stroke="#2b1f55" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  <path d="M53 58.5h14q0 9.5-7 9.5t-7-9.5Z" fill="#2b1f55"/><ellipse cx="60" cy="65.4" rx="3.6" ry="2.1" fill="#ff7d9c"/></g>
  <ellipse class="mcheek" cx="39" cy="60" rx="5.5" ry="3.2" fill="#ff9fb8" opacity=".85"/><ellipse class="mcheek" cx="81" cy="60" rx="5.5" ry="3.2" fill="#ff9fb8" opacity=".85"/>
  <path class="msmile" d="M54 60q6 6 12 0" stroke="#2b1f55" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
  <path class="mfloat f1" d="M26.0 28.9C24.5 26.2 21.5 27.8 23.0 30.0L26.0 33.0L29.0 30.0C30.5 27.8 27.5 26.2 26.0 28.9Z" fill="#ff9fb8" opacity="0"/>
  <path class="mfloat f2" d="M92.0 39.1C90.8 37.0 88.4 38.2 89.6 40.0L92.0 42.4L94.4 40.0C95.6 38.2 93.2 37.0 92.0 39.1Z" fill="#fff" opacity="0"/>
  <g class="mfloat f3" opacity="0" fill="#ffd23f"><ellipse cx="84" cy="30" rx="3" ry="2.3" transform="rotate(-20 84 30)"/><path d="M86.6 29.4V19l5 1.6v3l-3.4-1v6.8Z"/></g>
  <path class="mfloat f4" d="M34.0 21.2C33.0 19.5 31.0 20.5 32.0 22.0L34.0 24.0L36.0 22.0C37.0 20.5 35.0 19.5 34.0 21.2Z" fill="#ffd23f" opacity="0"/>
  <path class="mspark" d="M104 12l2.6 6.4L113 21l-6.4 2.6L104 30l-2.6-6.4L95 21l6.4-2.6Z" fill="#ffd23f"/>
  <path class="mspark s2" d="M12 46l1.6 3.9 3.9 1.6-3.9 1.6L12 57l-1.6-3.9-3.9-1.6 3.9-1.6Z" fill="#ffd23f" opacity=".8"/>
</svg>`;
}

const BLOB_SHAPES = [
  '<circle cx="24" cy="24" r="21"/>',
  '<rect x="4" y="4" width="40" height="40" rx="13"/>',
  '<path d="M24 5 43 19 36 42H12L5 19Z" stroke-width="6" stroke-linejoin="round"/>',
  '<circle cx="16" cy="16" r="11"/><circle cx="32" cy="16" r="11"/><circle cx="16" cy="32" r="11"/><circle cx="32" cy="32" r="11"/><circle cx="24" cy="24" r="10"/>',
  '<circle cx="15" cy="29" r="11"/><circle cx="33" cy="29" r="11"/><circle cx="24" cy="19" r="13"/><rect x="6" y="27" width="36" height="15" rx="7.5"/>',
  '<path d="M24 6 43 40H5Z" stroke-width="7" stroke-linejoin="round"/>',
  '<rect x="10" y="10" width="28" height="28" rx="8" transform="rotate(45 24 24)"/>',
  '<path d="M24 3s19 19 19 28a19 19 0 0 1-38 0C5 22 24 3 24 3Z"/>',
  '<path d="M14 5h20l11 19-11 19H14L3 24Z" stroke-width="5" stroke-linejoin="round"/>',
];
function blob(i, color, mood = 'ok', cls = 'blob') {
  const c = colorOf(color);
  const shape = BLOB_SHAPES[i % BLOB_SHAPES.length].replace(/<(circle|rect|path)/g, `<$1 fill="${c}" stroke="${c}"`);
  const y = (i % BLOB_SHAPES.length) === 5 ? 30 : 25;
  let eyes;
  if (mood === 'happy') eyes = `<path d="M14.5 ${y + 1}q3.5-4 7 0M26.5 ${y + 1}q3.5-4 7 0" stroke="#2b1f55" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'sleepy') eyes = `<path d="M14.5 ${y}q3.5 3 7 0M26.5 ${y}q3.5 3 7 0" stroke="#2b1f55" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else eyes = `<circle cx="18" cy="${y}" r="4.6" fill="#fff"/><circle cx="30" cy="${y}" r="4.6" fill="#fff"/><circle cx="18.8" cy="${y + .6}" r="2.6" fill="#2b1f55"/><circle cx="30.8" cy="${y + .6}" r="2.6" fill="#2b1f55"/>`;
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true">${shape}${eyes}<path d="M21 ${y + 6.5}q3 2.6 6 0" stroke="#2b1f55" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}

/* ---------- storage (cloud db when served in Claude, else this device) ---------- */
const COLS = ['meta', 'depts', 'logs', 'patients', 'appts', 'notes'];
const LSK = 'koasgigi:v1:';
const SAFE_ID = /^[\w-]{1,64}$/;
const SPLIT_MQ = '(min-width:760px)'; // patient list and detail side by side (iPad portrait and up); keep in step with .pgrid.split in app.css
const Store = { mode: 'loading', db: null, base: '', confirmed: {}, err: null, slow: false, note: '', assets: undefined };
const WQ = { pending: new Map(), running: new Set() };

function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

async function initStore() {
  const C = window.claude;
  if (C && typeof C.use === 'function') {
    try {
      const r = await Promise.race([
        (async () => {
          const db = await C.use('db');
          if (!db) return null;
          const user = await C.use('user');
          const id = user ? await user.id() : null;
          return id ? { db, id } : null;
        })(),
        sleep(15000).then(() => 'timeout'),
      ]);
      if (r && r !== 'timeout') return startCloud(r.db, r.id);
      Store.note = r === 'timeout' ? 'timeout' : 'nodb';
    } catch (e) { Store.note = 'nodb'; }
  }
  startLocal();
}

function startLocal() {
  Store.mode = 'local';
  for (const c of COLS) { S.data[c] = lsGet(LSK + c, {}); Store.confirmed[c] = true; }
  scheduleRender();
  loadLocalPhotos().then(scheduleRender, () => {});
}

function startCloud(db, id) {
  Store.mode = 'cloud';
  Store.db = db;
  Store.base = `data/users/${id}/lists/`;
  const timer = setTimeout(() => { if (!Store.confirmed.meta) { Store.slow = true; scheduleRender(); } }, 10000);
  for (const c of COLS) {
    db.collection(Store.base + c).onSnapshot(snap => {
      if (Store.mode !== 'cloud') return;
      const m = {};
      snap.docs.forEach(d => { m[d.id] = d.data(); });
      S.data[c] = m;
      if (!snap.metadata.fromCache) Store.confirmed[c] = true;
      if (c === 'meta' && Store.confirmed.meta) { clearTimeout(timer); Store.slow = false; }
      scheduleRender();
    }, err => {
      Store.err = err && err.code;
      clearTimeout(timer); Store.slow = true;
      scheduleRender();
    });
  }
  scheduleRender();
}

function writable(col) {
  if (Store.mode === 'cloud' && !Store.confirmed[col]) { toast(t('syncWait')); return false; }
  return Store.mode !== 'loading';
}

function put(col, obj, quiet) {
  if (!writable(col)) return false;
  obj = clone(obj);
  obj.updatedAt = Date.now();
  if (!obj.createdAt) obj.createdAt = obj.updatedAt;
  S.data[col] = { ...S.data[col], [obj.id]: obj };
  if (Store.mode === 'cloud') queueWrite(col, obj.id, obj);
  else { if (!lsSet(LSK + col, S.data[col])) toast(t('storageFull')); if (typeof syncChanged === 'function') syncChanged(col, obj.id, false); }
  if (!quiet) scheduleRender();
  return true;
}
function del(col, id) {
  if (!writable(col)) return false;
  const m = { ...S.data[col] };
  delete m[id];
  S.data[col] = m;
  if (Store.mode === 'cloud') queueWrite(col, id, null);
  else { lsSet(LSK + col, m); if (typeof syncChanged === 'function') syncChanged(col, id, true); }
  scheduleRender();
  return true;
}
/* delete now, offer Undo for a few seconds (for items whose deletion loses nothing else) */
function delUndo(col, id) {
  const o = S.data[col][id];
  if (!o || !del(col, id)) return;
  toast(t('deletedUndo'), { label: t('undo'), fn: () => put(col, o) });
}
function putUndo(col, before, after) {
  if (!put(col, after)) return;
  toast(t('deletedUndo'), { label: t('undo'), fn: () => put(col, before) });
}
function queueWrite(col, id, obj) {
  WQ.pending.set(col + '/' + id, { col, id, obj });
  pump();
}
function pump() {
  for (const [k, job] of WQ.pending) {
    if (WQ.running.size >= 3) break;
    if (WQ.running.has(k)) continue;
    WQ.pending.delete(k);
    WQ.running.add(k);
    (async () => {
      try {
        const ref = Store.db.doc(Store.base + job.col + '/' + job.id);
        if (job.obj === null) await ref.delete(); else await ref.set(job.obj);
      } catch (e) {
        const code = e && e.code;
        if ((code === 'unavailable' || code === 'resource_exhausted') && !job.retry) {
          job.retry = 1;
          await sleep(900 + Math.random() * 1200);
          if (!WQ.pending.has(k)) WQ.pending.set(k, job);
        } else if (code === 'quota_exceeded') toast(t('quotaFull'));
        else toast(t('saveFail'));
      } finally {
        WQ.running.delete(k);
        syncDot();
        pump();
      }
    })();
  }
  syncDot();
}
function syncDot() {
  const el = $('#syncst');
  if (!el) return;
  const busy = WQ.pending.size + WQ.running.size > 0;
  el.textContent = Store.mode === 'cloud' ? (busy ? t('syncing') : t('synced')) : typeof syncStatusText === 'function' && SYNC.cfg ? syncStatusText() : t('localMode');
}

/* photos: assets in cloud, compressed data URL on this device otherwise */
async function getAssets() {
  if (Store.assets !== undefined) return Store.assets;
  try { Store.assets = window.claude && window.claude.use ? await window.claude.use('assets') : null; } catch (e) { Store.assets = null; }
  return Store.assets;
}
/* device-only photos live in IndexedDB (localStorage is too small on iPhone/iPad) */
const IDB = { p: null, urls: {} };
function idbOpen() {
  if (!IDB.p) IDB.p = new Promise(res => {
    try {
      const r = indexedDB.open('dental-co-ass', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos');
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
      r.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
  return IDB.p;
}
async function idbTx(mode, fn) {
  const db = await idbOpen();
  if (!db) throw new Error('noidb');
  return new Promise((res, rej) => {
    const tx = db.transaction('photos', mode);
    const r = fn(tx.objectStore('photos'));
    tx.oncomplete = () => res(r && r.result);
    tx.onerror = tx.onabort = () => rej(tx.error || new Error('idb'));
  });
}
async function loadLocalPhotos() {
  const db = await idbOpen();
  if (!db) return;
  await new Promise(res => {
    try {
      const r = db.transaction('photos').objectStore('photos').openCursor();
      r.onsuccess = () => { const c = r.result; if (!c) return res(); if (!IDB.urls[c.key]) IDB.urls[c.key] = URL.createObjectURL(c.value); c.continue(); };
      r.onerror = () => res();
    } catch (e) { res(); }
  });
}
const blobToDataUrl = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
async function localPhotoBlob(id) {
  try { const b = await idbTx('readonly', st => st.get(id)); if (b) return b; } catch (e) { /* fall through */ }
  try { const d = localStorage.getItem('koasgigi:photo:' + id); if (d) return await (await fetch(d)).blob(); } catch (e) { /* none */ }
  return null;
}
async function putLocalPhoto(id, blob) {
  await idbTx('readwrite', st => st.put(blob, id));
  if (IDB.urls[id]) URL.revokeObjectURL(IDB.urls[id]);
  IDB.urls[id] = URL.createObjectURL(blob);
}
async function storePhoto(blob, dataUrl) {
  if (Store.mode === 'cloud') {
    const a = await getAssets();
    if (!a) throw new Error('noassets');
    const r = await a.upload(blob);
    return { asset: r.id };
  }
  const id = uid();
  try { await putLocalPhoto(id, blob); }
  catch (e) { try { localStorage.setItem('koasgigi:photo:' + id, dataUrl); } catch (e2) { throw new Error('full'); } }
  return { local: id };
}
function photoSrc(p) {
  if (!p) return '';
  if (p.asset) return '/_blob/' + encodeURIComponent(p.asset);
  if (p.local) { if (IDB.urls[p.local]) return IDB.urls[p.local]; try { return localStorage.getItem('koasgigi:photo:' + p.local) || ''; } catch (e) { return ''; } }
  return '';
}
async function dropPhoto(p) {
  try {
    if (p.asset) { const a = await getAssets(); a && await a.delete(p.asset); }
    if (p.local) {
      if (typeof syncPhotoGone === 'function') syncPhotoGone(p.local);
      localStorage.removeItem('koasgigi:photo:' + p.local);
      if (IDB.urls[p.local]) { URL.revokeObjectURL(IDB.urls[p.local]); delete IDB.urls[p.local]; }
      await idbTx('readwrite', st => st.delete(p.local)).catch(() => {});
    }
  } catch (e) { /* ignore */ }
}

/* downloads: platform save when available, plain link otherwise */
async function saveFile(name, text, type = 'text/plain') {
  if (window.claude && window.claude.use) {
    let dl = null;
    try { dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
    if (dl) {
      try { await dl.save({ filename: name, data: text }); toast(t('fileSaved')); return; }
      catch (e) {
        if (e && e.code === 'declined') return;
        if (e && e.code === 'rate_limited') { toast(t('tryAgain')); return; }
      }
    }
  }
  if (!window.claude) {
    // installed app on iPhone/iPad: the share sheet offers "Save to Files", AirDrop and more
    try {
      const f = new File([text], name, { type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { copyText(text); }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t('copied')); }
  catch (e) {
    openModal({ title: t('copyManual'), body: `<textarea id="cpy" style="min-height:240px">${esc(text)}</textarea>` });
    setTimeout(() => { const x = $('#cpy'); x && x.select(); }, 60);
  }
}

/* ---------- modal, confirm, toast ---------- */
let MOD = null;
function openModal({ title, body, foot = '', wide = false, kind = null, args = null, mount = null }) {
  const m = $('#modal');
  m.className = 'open' + (wide ? ' wide' : '');
  m.innerHTML = `<div class="bd" data-close></div><div class="dlg" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><h2>${esc(title)}</h2><button class="iconbtn" type="button" data-close aria-label="${esc(t('close'))}">${ic('x')}</button></div><div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ''}</div>`;
  MOD = { kind, args };
  $$('[data-close]', m).forEach(b => b.addEventListener('click', closeModal));
  document.body.style.overflow = 'hidden';
  if (mount) mount($('.dlg', m));
  return $('.dlg', m);
}
function closeModal() {
  const m = $('#modal');
  m.className = ''; m.innerHTML = ''; MOD = null;
  document.body.style.overflow = '';
}
function ask(msg, { ok, danger } = {}) {
  return new Promise(res => {
    const a = $('#ask');
    a.className = 'open';
    a.innerHTML = `<div class="box" role="alertdialog" aria-modal="true"><p style="font-weight:600">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn line" type="button" data-v="0">${esc(t('cancel'))}</button><button class="btn ${danger ? 'danger' : ''}" type="button" data-v="1">${esc(ok || t('ok'))}</button></div></div>`;
    $$('button', a).forEach(b => b.addEventListener('click', () => { a.className = ''; a.innerHTML = ''; res(b.dataset.v === '1'); }));
    setTimeout(() => $('button[data-v="1"]', a)?.focus(), 30);
  });
}
function toast(msg, action) {
  const box = $('#toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  const sp = document.createElement('span');
  sp.textContent = msg;
  el.appendChild(sp);
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.addEventListener('click', () => { el.remove(); action.fn(); });
    el.appendChild(b);
  }
  box.appendChild(el);
  setTimeout(() => el.remove(), action ? 7000 : 3200);
}

/* form helpers */
const val = (id, root = document) => { const e = root.querySelector('#' + id); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
const opt = (v, label, sel) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(label)}</option>`;
const fld = (label, inner, cls = '') => `<label class="f ${cls}"><span>${esc(label)}</span>${inner}</label>`;
const inp = (id, value = '', attrs = '') => `<input id="${id}" value="${esc(value)}" ${attrs}>`;
function segHtml(id, items, cur) {
  return `<div class="seg" id="${id}" data-val="${esc(cur)}">${items.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${v === cur ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
}
function bindSeg(root, id, onChange) {
  const s = root.querySelector('#' + id);
  if (!s) return;
  s.addEventListener('click', e => {
    const b = e.target.closest('button[data-v]');
    if (!b) return;
    $$('button', s).forEach(x => x.classList.toggle('on', x === b));
    s.dataset.val = b.dataset.v;
    onChange && onChange(b.dataset.v);
  });
}
const segVal = (root, id) => root.querySelector('#' + id)?.dataset.val || '';
