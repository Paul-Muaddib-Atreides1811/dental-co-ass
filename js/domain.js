'use strict';
/* ============ KoasGigi domain: requirements, patients, schedule, WhatsApp, calendar files ============ */

const DEPT_TPL = [
  { n: { id: 'Konservasi Gigi', en: 'Conservative Dentistry' }, c: 'pink', r: [[{ id: 'Tumpatan Kelas I', en: 'Class I restoration' }, 5], [{ id: 'Tumpatan Kelas II', en: 'Class II restoration' }, 5], [{ id: 'Tumpatan Kelas III', en: 'Class III restoration' }, 3], [{ id: 'Tumpatan Kelas IV', en: 'Class IV restoration' }, 2], [{ id: 'Tumpatan Kelas V', en: 'Class V restoration' }, 3], [{ id: 'PSA gigi anterior', en: 'Root canal, anterior' }, 2], [{ id: 'PSA gigi posterior', en: 'Root canal, posterior' }, 1], [{ id: 'Restorasi pasca-PSA / mahkota', en: 'Post-endo restoration / crown' }, 1]] },
  { n: { id: 'Prostodonsia', en: 'Prosthodontics' }, c: 'orange', r: [[{ id: 'Gigi tiruan lengkap (GTL)', en: 'Complete denture' }, 1], [{ id: 'GTSL akrilik', en: 'Acrylic RPD' }, 2], [{ id: 'GTSL kerangka logam', en: 'Cast metal RPD' }, 1], [{ id: 'Gigi tiruan cekat (mahkota/jembatan)', en: 'Fixed prosthesis (crown/bridge)' }, 1]] },
  { n: { id: 'Bedah Mulut', en: 'Oral Surgery' }, c: 'coral', r: [[{ id: 'Ekstraksi gigi permanen', en: 'Permanent tooth extraction' }, 20], [{ id: 'Ekstraksi sisa akar', en: 'Root remnant extraction' }, 5], [{ id: 'Odontektomi (asistensi)', en: 'Odontectomy (assisting)' }, 2], [{ id: 'Insisi & drainase abses', en: 'Abscess incision & drainage' }, 1]] },
  { n: { id: 'Periodonsia', en: 'Periodontics' }, c: 'teal', r: [[{ id: 'Scaling & root planing', en: 'Scaling & root planing' }, 10], [{ id: 'Kuretase', en: 'Curettage' }, 2], [{ id: 'Splinting', en: 'Splinting' }, 1], [{ id: 'Gingivektomi', en: 'Gingivectomy' }, 1]] },
  { n: { id: 'Pedodonsia', en: 'Pediatric Dentistry' }, c: 'yellow', r: [[{ id: 'Pit & fissure sealant', en: 'Pit & fissure sealant' }, 5], [{ id: 'Aplikasi fluor topikal', en: 'Topical fluoride' }, 5], [{ id: 'Pulpotomi', en: 'Pulpotomy' }, 2], [{ id: 'Pulpektomi', en: 'Pulpectomy' }, 1], [{ id: 'Ekstraksi gigi sulung', en: 'Primary tooth extraction' }, 5], [{ id: 'Space maintainer', en: 'Space maintainer' }, 1]] },
  { n: { id: 'Ortodonsia', en: 'Orthodontics' }, c: 'blue', r: [[{ id: 'Kasus piranti lepasan', en: 'Removable appliance case' }, 2], [{ id: 'Analisis model', en: 'Model analysis' }, 2], [{ id: 'Analisis sefalometri', en: 'Cephalometric analysis' }, 2]] },
  { n: { id: 'Penyakit Mulut (IPM)', en: 'Oral Medicine' }, c: 'violet', r: [[{ id: 'Kasus lesi mukosa oral', en: 'Oral mucosal lesion case' }, 5], [{ id: 'Laporan kasus', en: 'Case report' }, 1]] },
  { n: { id: 'Radiologi (RKG)', en: 'Dental Radiology' }, c: 'slate', r: [[{ id: 'Foto periapikal', en: 'Periapical radiograph' }, 10], [{ id: 'Interpretasi panoramik', en: 'Panoramic interpretation' }, 5]] },
  { n: { id: 'IKGM', en: 'Dental Public Health' }, c: 'green', r: [[{ id: 'Penyuluhan (DHE)', en: 'Dental health education' }, 3], [{ id: 'Survei OHI-S / DMF-T', en: 'OHI-S / DMF-T survey' }, 1]] },
];

const BRING = { id: ['KTP', 'Kartu berobat', 'Surat rujukan', 'Kartu BPJS', 'Foto rontgen', 'Masker'], en: ['ID card', 'Patient card', 'Referral letter', 'BPJS card', 'X-ray', 'Face mask'] };
const CONDS = ['ht', 'dm', 'heart', 'asthma', 'preg', 'anticoag', 'hep', 'bisph', 'kidney', 'epi', 'allergyDrug'];
const HONORS = ['Bapak', 'Ibu', 'Sdr', 'Sdri', 'Kak', 'Ortu'];

const ICD = [
  ['K02.0', { id: 'Karies terbatas email', en: 'Caries limited to enamel' }],
  ['K02.1', { id: 'Karies dentin', en: 'Caries of dentine' }],
  ['K02.2', { id: 'Karies sementum', en: 'Caries of cementum' }],
  ['K02.3', { id: 'Karies terhenti', en: 'Arrested dental caries' }],
  ['K02.9', { id: 'Karies, tidak spesifik', en: 'Dental caries, unspecified' }],
  ['K03.0', { id: 'Atrisi berlebih', en: 'Excessive attrition' }],
  ['K03.1', { id: 'Abrasi', en: 'Abrasion of teeth' }],
  ['K03.2', { id: 'Erosi', en: 'Erosion of teeth' }],
  ['K03.6', { id: 'Deposit (kalkulus/stain)', en: 'Deposits on teeth (calculus/stain)' }],
  ['K04.0', { id: 'Pulpitis', en: 'Pulpitis' }],
  ['K04.1', { id: 'Nekrosis pulpa', en: 'Necrosis of pulp' }],
  ['K04.4', { id: 'Periodontitis apikalis akut', en: 'Acute apical periodontitis' }],
  ['K04.5', { id: 'Periodontitis apikalis kronis', en: 'Chronic apical periodontitis' }],
  ['K04.6', { id: 'Abses periapikal dengan sinus', en: 'Periapical abscess with sinus' }],
  ['K04.7', { id: 'Abses periapikal tanpa sinus', en: 'Periapical abscess without sinus' }],
  ['K04.8', { id: 'Kista radikuler', en: 'Radicular cyst' }],
  ['K05.0', { id: 'Gingivitis akut', en: 'Acute gingivitis' }],
  ['K05.1', { id: 'Gingivitis kronis', en: 'Chronic gingivitis' }],
  ['K05.2', { id: 'Periodontitis akut / abses periodontal', en: 'Acute periodontitis / periodontal abscess' }],
  ['K05.3', { id: 'Periodontitis kronis', en: 'Chronic periodontitis' }],
  ['K06.0', { id: 'Resesi gingiva', en: 'Gingival recession' }],
  ['K06.1', { id: 'Pembesaran gingiva', en: 'Gingival enlargement' }],
  ['K07.2', { id: 'Anomali hubungan lengkung (maloklusi)', en: 'Anomalies of dental arch relationship' }],
  ['K07.3', { id: 'Anomali posisi gigi', en: 'Anomalies of tooth position' }],
  ['K08.1', { id: 'Kehilangan gigi (ekstraksi/trauma/perio)', en: 'Loss of teeth (extraction/accident/perio)' }],
  ['K08.3', { id: 'Sisa akar', en: 'Retained dental root' }],
  ['K01.1', { id: 'Gigi impaksi', en: 'Impacted teeth' }],
  ['K00.6', { id: 'Gangguan erupsi (persistensi)', en: 'Disturbances in tooth eruption' }],
  ['K12.0', { id: 'Stomatitis aftosa rekuren (SAR)', en: 'Recurrent oral aphthae' }],
  ['K12.2', { id: 'Selulitis & abses mulut', en: 'Cellulitis and abscess of mouth' }],
  ['K13.0', { id: 'Penyakit bibir (keilitis)', en: 'Diseases of lips (cheilitis)' }],
  ['B37.0', { id: 'Kandidiasis oral', en: 'Candidal stomatitis' }],
  ['S02.5', { id: 'Fraktur gigi', en: 'Fracture of tooth' }],
  ['S03.2', { id: 'Luksasi/dislokasi gigi', en: 'Dislocation of tooth' }],
  ['Z01.2', { id: 'Pemeriksaan gigi', en: 'Dental examination' }],
];

/* ---------- profile & preferences ---------- */
const profile = () => S.data.meta.profile || null;
const NOTIF_DEF = { on: true, sound: true, tone: 'chime', vibrate: true, lead: 60, appt: true, confirm: true, personal: true, acc: true, quiet: false, qFrom: 22, qTo: 6 };
const leadTxt = m => m % 60 ? t('nMins', { n: m }) : t('nHours', { n: m / 60 });
/* quiet hours may run past midnight (22 -> 6); equal hours mean never quiet */
const inQuiet = (h, from, to) => from !== to && (from < to ? h >= from && h < to : h >= from || h < to);
function prefs() {
  const p = profile() || {};
  return {
    name: p.name || '', inst: p.inst || '', nim: p.nim || '', phone: p.phone || '',
    loc: p.loc || '', bring: Array.isArray(p.bring) ? p.bring : BRING[S.lang].slice(0, 2),
    remindHour: p.remindHour ?? 9, initialsInCal: p.initialsInCal ?? true, notif: { ...NOTIF_DEF, ...(p.notif || {}) },
    waLang: p.waLang || 'id', tpl: p.tpl || {}, privacy: !!p.privacy,
  };
}
function saveProfile(patch) {
  const p = { ...(profile() || { id: 'profile' }), ...patch, id: 'profile' };
  return put('meta', p);
}

/* ---------- requirements ---------- */
const depts = () => sortBy(Object.values(S.data.depts), d => d.order ?? 0);
const deptOf = id => S.data.depts[id];
function reqOf(reqId) {
  for (const d of Object.values(S.data.depts)) {
    const r = (d.reqs || []).find(x => x.id === reqId);
    if (r) return { dept: d, req: r };
  }
  return null;
}
const reqName = id => reqOf(id)?.req.name || t('reqDeleted');
const logs = () => Object.values(S.data.logs);
function reqStats(req) {
  const ls = logs().filter(l => l.reqId === req.id);
  const a = ls.filter(l => l.status === 'acc').length + (num(req.base) || 0);
  const p = ls.filter(l => l.status === 'pending').length;
  const d = ls.filter(l => l.status === 'draft').length;
  const target = Math.max(0, num(req.target));
  const need = Math.max(0, target - a - p - d);
  const stages = ls.filter(l => l.status === 'draft' && l.stage).map(l => l.stage);
  return { a, p, d, target, need, stages, done: target > 0 && a >= target };
}
function deptStats(d) {
  let a = 0, p = 0, dr = 0, target = 0, capA = 0;
  for (const r of d.reqs || []) {
    const s = reqStats(r);
    a += s.a; p += s.p; dr += s.d; target += s.target; capA += Math.min(s.a, s.target);
  }
  const pct = target ? Math.round(capA / target * 100) : 0;
  return { a, p, d: dr, target, capA, pct };
}
function allStats() {
  let a = 0, p = 0, d = 0, target = 0, capA = 0;
  for (const dp of depts()) { const s = deptStats(dp); a += s.a; p += s.p; d += s.d; target += s.target; capA += s.capA; }
  return { a, p, d, target, capA, pct: target ? Math.round(capA / target * 100) : 0 };
}
const moodOf = pct => (pct >= 100 ? 'happy' : pct < 20 ? 'sleepy' : 'ok');
function barHtml(a, p, d, target, cls = '') {
  const T = Math.max(target, a + p + d, 1);
  const w = x => (Math.min(x, T) / T * 100).toFixed(1) + '%';
  return `<div class="bar ${cls}" role="img" aria-label="${esc(t('barAria', { a, p, d, target }))}"><i class="a" style="width:${w(a)}"></i><i class="p" style="width:${w(p)}"></i><i class="d" style="width:${w(d)}"></i></div>`;
}
function gaps(n = 3) {
  const out = [];
  for (const d of depts()) for (const r of d.reqs || []) { const s = reqStats(r); if (s.need > 0) out.push({ d, r, s }); }
  return sortBy(out, x => x.s.need / Math.max(1, x.s.target), -1).slice(0, n);
}
const STATUS = ['draft', 'pending', 'acc'];
const stLabel = s => t('st_' + s);

/* ---------- patients ---------- */
const patients = () => Object.values(S.data.patients);
const ptOf = id => S.data.patients[id];
function ptLabel(p) { if (!p) return ''; return S.ui.privacy ? dotInitials(p.name) : p.name; }
function attendance(p) {
  let came = 0, cancel = 0, noshow = 0;
  for (const a of Object.values(S.data.appts)) {
    if (a.patientId !== p.id) continue;
    if (a.status === 'done') came++; else if (a.status === 'cancel') cancel++; else if (a.status === 'noshow') noshow++;
  }
  return { came, cancel, noshow };
}
function reliability(p) {
  const { cancel, noshow } = attendance(p);
  const score = noshow * 2 + cancel;
  if (score === 0) return ['good', t('relGood')];
  if (score <= 2) return ['mid', t('relMid')];
  return ['bad', t('relBad')];
}
function lastVisit(p) {
  const v = sortBy((p.visits || []).filter(x => x.att !== 'cancel' && x.att !== 'noshow'), x => x.date + (x.createdAt || ''), -1);
  return v[0] || null;
}
function nextAppt(pid) {
  const now = today();
  return sortBy(Object.values(S.data.appts).filter(a => a.patientId === pid && a.date >= now && (a.status === 'sched' || a.status === 'conf')), a => a.date + a.time)[0] || null;
}
function tagLabel(tag) { return tag.startsWith('r:') ? reqName(tag.slice(2)) : tag; }
function allTags() {
  const set = new Map();
  for (const d of depts()) for (const r of d.reqs || []) set.set('r:' + r.id, r.name);
  for (const p of patients()) for (const g of p.tags || []) if (!g.startsWith('r:')) set.set(g, g);
  return [...set.entries()];
}
function age(p) {
  if (p.birthYear) return new Date().getFullYear() - num(p.birthYear);
  return p.age ? num(p.age) : null;
}

/* ---------- appointments ---------- */
const appts = () => Object.values(S.data.appts);
const apptsOn = d => sortBy(appts().filter(a => a.date === d), a => a.time || '');
function upcoming(days = 7) {
  const a = today(), b = addDays(a, days);
  return sortBy(appts().filter(x => x.date >= a && x.date <= b && (x.status === 'sched' || x.status === 'conf')), x => x.date + (x.time || ''));
}
const tomorrowUnconfirmed = () => apptsOn(addDays(today(), 1)).filter(a => a.type !== 'personal' && a.status === 'sched');
function apptName(a, forExport) {
  if (a.type === 'personal') return a.title || t('personalEvent');
  const p = ptOf(a.patientId);
  const nm = p ? (forExport && prefs().initialsInCal ? dotInitials(p.name) : forExport ? p.name : ptLabel(p)) : (a.title || t('patient'));
  return nm;
}
const ASTATUS = ['sched', 'conf', 'done', 'cancel', 'noshow'];
const aClass = s => ({ sched: 'pri', conf: 'acc', done: 'acc', cancel: 'bad', noshow: 'bad' }[s] || 'pri');

/* ---------- WhatsApp ---------- */
const TPL_KEYS = ['confirm', 'today', 'control', 'resched', 'postExo', 'postEndo', 'recruit'];
function tplText(key, lang) {
  const custom = prefs().tpl[lang + ':' + key];
  return custom || (WA_TPL[lang] && WA_TPL[lang][key]) || '';
}
function waNumber(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0')) d = '62' + d.slice(1);
  else if (d.startsWith('8')) d = '62' + d;
  return d;
}
function waHref(phone, text) {
  const n = waNumber(phone);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
function greeting(lang) {
  const h = new Date().getHours();
  if (lang === 'en') return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
}
function honorific(p, lang) {
  const n = p?.name || '';
  const h = p?.honor || 'Bapak';
  if (lang === 'en') {
    const s = { Bapak: 'Mr. ' + n, Ibu: 'Ms. ' + n, Sdr: n, Sdri: n, Kak: n, Ortu: 'parent/guardian of ' + n }[h] || n;
    return { sapaan: s, panggil: h === 'Ortu' ? n + "'s" : 'your' };
  }
  const s = { Bapak: 'Bapak ' + n, Ibu: 'Ibu ' + n, Sdr: 'Saudara ' + n, Sdri: 'Saudari ' + n, Kak: 'Kak ' + n, Ortu: 'Bapak/Ibu orang tua/wali Adik ' + n }[h] || n;
  const c = { Bapak: 'Bapak', Ibu: 'Ibu', Sdr: 'Saudara', Sdri: 'Saudari', Kak: 'Kakak', Ortu: 'Adik ' + n }[h] || 'Bapak/Ibu';
  return { sapaan: s, panggil: c };
}
function fillTpl(key, { p, a, lang }) {
  lang = lang || prefs().waLang;
  const pr = prefs();
  const h = honorific(p, lang);
  const vars = {
    salam: greeting(lang), sapaan: h.sapaan, panggil: h.panggil, nama: p?.name || '',
    koas: pr.name || (lang === 'en' ? 'your dental student' : 'koas'), institusi: pr.inst || 'RSGM',
    hari: a ? fmtDate(a.date, { weekday: 'long' }, lang) : '', tanggal: a ? fmtDate(a.date, { day: 'numeric', month: 'long', year: 'numeric' }, lang) : '',
    jam: a?.time ? a.time.replace(':', lang === 'id' ? '.' : ':') : '', lokasi: a?.loc || pr.loc || '',
    tindakan: a?.proc || (a?.reqId ? reqName(a.reqId) : '') || (lang === 'en' ? 'dental treatment' : 'perawatan gigi'),
    bawaan: (a?.bring && a.bring.length ? a.bring : pr.bring).join(', ') || '-',
    hp: pr.phone || '',
  };
  return tplText(key, lang).replace(/\{(\w+)\}/g, (m, x) => (vars[x] ?? m));
}

/* ---------- calendar export ---------- */
function icsEsc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
const icsTime = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
function apptRange(a) {
  const s = dtOf(a.date, a.time || '08:00');
  const e = new Date(s.getTime() + (num(a.dur) || 60) * 60000);
  return [s, e];
}
function apptSummary(a) {
  const what = a.type === 'personal' ? (a.title || '') : [apptName(a, true), a.proc || (a.reqId ? reqName(a.reqId) : '')].filter(Boolean).join(' · ');
  return what;
}
const icsUtc = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
// RFC 5545: lines longer than 75 bytes are folded (UTF-8 aware, never splits a character)
function icsFold(line) {
  const enc = new TextEncoder();
  let out = '', cur = '', n = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > 74) { out += cur + '\r\n '; cur = ''; n = 1; }
    cur += ch; n += b;
  }
  return out + cur;
}
/* list: appointments to add or update; opts.seq: {id: sequence}; opts.cancel: [{id, date, time, dur, sum, seq}] */
function buildIcs(list, opts = {}) {
  const now = new Date();
  const stamp = icsUtc(now);
  const pr = prefs();
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dental co-ass//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Dental co-ass'];
  for (const a of list) {
    const [s, e] = apptRange(a);
    const sum = apptSummary(a);
    const desc = [a.type === 'personal' ? '' : (a.proc || (a.reqId ? reqName(a.reqId) : '')), pr.initialsInCal ? '' : (a.note || ''), 'Dental co-ass'].filter(Boolean).join('\n');
    lines.push('BEGIN:VEVENT', `UID:${a.id}@dental-co-ass`, `DTSTAMP:${stamp}`, `SEQUENCE:${(opts.seq && opts.seq[a.id]) || 0}`, `DTSTART:${icsTime(s)}`, `DTEND:${icsTime(e)}`,
      `SUMMARY:${icsEsc(sum)}`, `LOCATION:${icsEsc(a.loc || '')}`, `DESCRIPTION:${icsEsc(desc)}`, 'STATUS:CONFIRMED');
    if (!a.rem || a.rem.d1 !== false) {
      // the day before at the chosen reminder hour: time to send the WhatsApp confirmation
      const at = dtOf(addDays(a.date, -1), pad(num(pr.remindHour ?? 9)) + ':00');
      const msg = a.type === 'personal' ? t('calD1Personal', { n: sum, t: a.time || '' }) : t('calD1', { n: sum, t: a.time || '' });
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(msg)}`, `TRIGGER;VALUE=DATE-TIME:${icsUtc(at)}`, 'END:VALARM');
    }
    if (!a.rem || a.rem.h1 !== false) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(t('remSoon', { d: leadTxt(pr.notif.lead), n: sum, t: a.time || '' }))}`, `TRIGGER:-PT${pr.notif.lead}M`, 'END:VALARM');
    lines.push('END:VEVENT');
  }
  for (const c of opts.cancel || []) {
    // same UID with a higher SEQUENCE and no alarms, so the calendar updates the old event instead of ringing
    const [s, e] = apptRange(c);
    lines.push('BEGIN:VEVENT', `UID:${c.id}@dental-co-ass`, `DTSTAMP:${stamp}`, `SEQUENCE:${c.seq}`, `DTSTART:${icsTime(s)}`, `DTEND:${icsTime(e)}`,
      `SUMMARY:${icsEsc(t('calCancelledPrefix') + ' ' + (c.sum || ''))}`, 'STATUS:CANCELLED', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(icsFold).join('\r\n') + '\r\n';
}
function gcalHref(a) {
  const [s, e] = apptRange(a);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(apptSummary(a))}&dates=${icsTime(s)}/${icsTime(e)}&location=${encodeURIComponent(a.loc || '')}&details=${encodeURIComponent(a.note || '')}`;
}

/* ---------- CSV ---------- */
function csvOf(rows) {
  return '\ufeff' + rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
}
const tsvOf = rows => rows.map(r => r.map(c => String(c ?? '').replace(/[\t\n]/g, ' ')).join('\t')).join('\n');

/* ---------- setup & sample data ---------- */
function createDepts(useTpl) {
  if (!useTpl) return [];
  return DEPT_TPL.map((d, i) => {
    const dep = { id: uid(), name: L(d.n), color: d.c, order: i, reqs: d.r.map(([n, target]) => ({ id: uid(), name: L(n), target, base: 0 })) };
    put('depts', dep, true);
    return dep;
  });
}

function addSample() {
  const ds = depts();
  const R = (di, ri) => ds[di] && ds[di].reqs && ds[di].reqs[ri] ? { deptId: ds[di].id, reqId: ds[di].reqs[ri].id } : null;
  const T = today();
  const en = S.lang === 'en';
  const P = [
    { name: 'Siti Rahmawati', honor: 'Ibu', sex: 'P', birthYear: 1991, phone: '0812-5550-1023', rm: '23-004512', status: 'active', tags: [R(0, 1), R(0, 6)], med: { cond: ['ht'], allergy: '', meds: 'Amlodipin 5 mg', bp: '138/86' }, visit: [addDays(T, -6), en ? '36 access opening, canal preparation (crown-down), calcium hydroxide dressing' : 'Gigi 36 open access, preparasi saluran akar (crown-down), dressing Ca(OH)₂', en ? 'Obturation of 36 next visit' : 'Kunjungan berikutnya obturasi 36', '36'] },
    { name: 'Budi Santoso', honor: 'Bapak', sex: 'L', birthYear: 1968, phone: '0813-5550-2290', rm: '23-004533', status: 'active', tags: [R(2, 0), R(2, 1)], med: { cond: ['dm'], allergy: en ? 'Penicillin' : 'Penisilin', meds: 'Metformin 500 mg', bp: '126/80' }, visit: [addDays(T, -3), en ? 'Extraction 46 under local anaesthesia, haemostasis achieved' : 'Ekstraksi 46 dengan anestesi lokal, hemostasis baik', en ? 'Root remnant 37 extraction' : 'Ekstraksi sisa akar 37', '46'] },
    { name: 'Rafi Pratama', honor: 'Ortu', sex: 'L', birthYear: 2019, phone: '0857-5550-7781', rm: '24-000917', status: 'active', tags: [R(4, 0), R(4, 2)], med: { cond: [], allergy: '', meds: '', bp: '' }, visit: [addDays(T, -10), en ? 'Sealant 36 and 46, topical fluoride' : 'Sealant 36 dan 46, aplikasi fluor topikal', en ? 'Pulpotomy 84' : 'Pulpotomi 84', '84'] },
    { name: 'Dewi Lestari', honor: 'Ibu', sex: 'P', birthYear: 1979, phone: '0819-5550-3345', rm: '23-003871', status: 'active', tags: [R(1, 1)], med: { cond: [], allergy: '', meds: '', bp: '120/78' }, visit: [addDays(T, -8), en ? 'Final impression for acrylic RPD (upper)' : 'Cetak model kerja GTSL akrilik RA', en ? 'Bite registration' : 'Pencatatan gigit (bite rim)', ''] },
    { name: 'Andi Saputra', honor: 'Sdr', sex: 'L', birthYear: 2001, phone: '0821-5550-6610', rm: '24-001122', status: 'backup', tags: [R(3, 0), R(0, 1)], med: { cond: [], allergy: '', meds: '', bp: '' } },
    { name: 'Maya Anggraini', honor: 'Sdri', sex: 'P', birthYear: 1999, phone: '0878-5550-4402', rm: '24-001208', status: 'backup', tags: [R(0, 4), R(3, 0)], med: { cond: ['preg'], allergy: '', meds: en ? 'Prenatal vitamins' : 'Vitamin kehamilan', bp: '110/70' } },
  ];
  const pts = P.map(x => {
    const p = { id: uid(), sample: true, name: x.name, honor: x.honor, sex: x.sex, birthYear: x.birthYear, phone: x.phone, rm: x.rm, status: x.status,
      tags: x.tags.filter(Boolean).map(r => 'r:' + r.reqId), med: x.med, plan: [], visits: [], photos: [], odo: {}, odoMode: x.birthYear > 2014 ? 'mixed' : 'perm', note: '' };
    if (x.visit) p.visits.push({ id: uid(), date: x.visit[0], did: x.visit[1], next: x.visit[2], tooth: x.visit[3], att: 'came', createdAt: Date.now() });
    return p;
  });
  pts[0].odo = { 36: { s: { O: 'car', M: 'car' }, w: 'rct' }, 46: { s: { O: 'cof' } }, 17: { s: { O: 'amf' } }, 25: { s: { D: 'car' } } };
  pts[0].plan = [{ id: uid(), tooth: '36', proc: en ? 'Root canal treatment' : 'Perawatan saluran akar', reqId: R(0, 6)?.reqId || '', done: false }, { id: uid(), tooth: '25', proc: en ? 'Class II composite' : 'Tumpatan kelas II komposit', reqId: R(0, 1)?.reqId || '', done: false }];
  pts[1].odo = { 46: { w: 'mis' }, 37: { w: 'rrx' }, 48: { w: 'mis' }, 16: { s: { O: 'car' } } };
  pts[1].plan = [{ id: uid(), tooth: '46', proc: en ? 'Extraction' : 'Ekstraksi', reqId: R(2, 0)?.reqId || '', done: true }, { id: uid(), tooth: '37', proc: en ? 'Root remnant extraction' : 'Ekstraksi sisa akar', reqId: R(2, 1)?.reqId || '', done: false }];
  pts[2].odo = { 84: { s: { O: 'car', D: 'car' } }, 36: { s: { O: 'fis' } }, 46: { s: { O: 'fis' } }, 74: { s: { O: 'car' } } };
  pts.forEach(p => put('patients', p, true));

  const A = [
    [pts[0], 0, '09:00', en ? 'Obturation 36' : 'Obturasi 36', R(0, 6), 'conf'],
    [pts[3], 0, '13:00', en ? 'Bite registration RPD' : 'Pencatatan gigit GTSL', R(1, 1), 'sched'],
    [pts[1], 1, '08:30', en ? 'Root remnant extraction 37' : 'Ekstraksi sisa akar 37', R(2, 1), 'sched'],
    [pts[2], 1, '10:00', en ? 'Pulpotomy 84' : 'Pulpotomi 84', R(4, 2), 'sched'],
    [pts[5], 3, '09:30', en ? 'Scaling' : 'Scaling', R(3, 0), 'sched'],
    [pts[1], -3, '08:30', en ? 'Extraction 46' : 'Ekstraksi 46', R(2, 0), 'done'],
    [pts[4], -2, '10:00', en ? 'Class II restoration 26' : 'Tumpatan kelas II 26', R(0, 1), 'noshow'],
  ];
  const loc = prefs().loc || (en ? 'Dental hospital, 3rd floor' : 'RSGM Lt. 3');
  A.forEach(([p, dd, time, proc, r, status]) => put('appts', { id: uid(), sample: true, type: 'patient', patientId: p.id, date: addDays(T, dd), time, dur: 60, loc, proc, reqId: r?.reqId || '', bring: BRING[S.lang].slice(0, 2), rem: { d1: true, h1: true }, status, note: '' }, true));
  put('appts', { id: uid(), sample: true, type: 'personal', title: en ? 'Sign-off with supervisor (Conservative)' : 'ACC & tanda tangan DPJP Konservasi', date: addDays(T, 2), time: '14:00', dur: 30, loc, status: 'sched', rem: { d1: true, h1: true } }, true);

  const Lg = [
    [R(0, 0), -40, 'acc', pts[0], '16', 'K02.1', en ? 'Class I composite' : 'Tumpatan kelas I komposit'],
    [R(0, 0), -33, 'acc', pts[4], '26', 'K02.1', en ? 'Class I composite' : 'Tumpatan kelas I komposit'],
    [R(0, 0), -20, 'acc', pts[5], '36', 'K02.1', en ? 'Class I composite' : 'Tumpatan kelas I komposit'],
    [R(0, 1), -26, 'acc', pts[3], '15', 'K02.1', en ? 'Class II composite' : 'Tumpatan kelas II komposit'],
    [R(0, 1), -18, 'acc', pts[0], '24', 'K02.1', en ? 'Class II composite' : 'Tumpatan kelas II komposit'],
    [R(0, 1), -12, 'acc', pts[4], '35', 'K02.1', en ? 'Class II composite' : 'Tumpatan kelas II komposit'],
    [R(0, 1), -9, 'pending', pts[5], '45', 'K02.1', en ? 'Class II composite' : 'Tumpatan kelas II komposit'],
    [R(0, 6), -6, 'draft', pts[0], '36', 'K04.1', en ? 'Root canal treatment' : 'Perawatan saluran akar', en ? 'Canal preparation done' : 'Preparasi selesai, tunggu obturasi'],
    [R(1, 1), -8, 'draft', pts[3], '', 'K08.1', en ? 'Acrylic RPD upper' : 'GTSL akrilik RA', en ? 'Impression stage' : 'Proses cetak'],
    [R(2, 0), -30, 'acc', pts[1], '18', 'K08.3', en ? 'Extraction' : 'Ekstraksi'],
    [R(2, 0), -25, 'acc', pts[3], '28', 'K04.1', en ? 'Extraction' : 'Ekstraksi'],
    [R(2, 0), -14, 'acc', pts[4], '38', 'K01.1', en ? 'Extraction' : 'Ekstraksi'],
    [R(2, 0), -3, 'pending', pts[1], '46', 'K04.7', en ? 'Extraction' : 'Ekstraksi'],
    [R(3, 0), -22, 'acc', pts[5], 'RA/RB', 'K03.6', 'Scaling'],
    [R(3, 0), -16, 'acc', pts[3], 'RA/RB', 'K05.1', 'Scaling'],
    [R(4, 0), -10, 'acc', pts[2], '36, 46', 'Z01.2', 'Sealant'],
    [R(4, 1), -10, 'pending', pts[2], 'RA/RB', 'Z01.2', en ? 'Topical fluoride' : 'Topikal aplikasi fluor'],
  ];
  const dpjp = ['drg. Hendra, Sp.KG', 'drg. Ratna, Sp.Pros', 'drg. Yusuf, Sp.BM', 'drg. Laila, Sp.Perio', 'drg. Nia, Sp.KGA'];
  Lg.forEach(([r, dd, status, p, tooth, dx, tx, stage]) => {
    if (!r) return;
    const di = ds.findIndex(d => d.id === r.deptId);
    put('logs', { id: uid(), sample: true, date: addDays(T, dd), deptId: r.deptId, reqId: r.reqId, patientId: p.id, patient: dotInitials(p.name), rm: p.rm, tooth, dx, tx, dpjp: dpjp[di] || dpjp[0], status, stage: stage || '', accDate: status === 'acc' ? addDays(T, dd + 2) : '', note: '' }, true);
  });

  const N = en ? [
    ['Class II cavity checklist', '- [x] Rubber dam / isolation\n- [x] Matrix band + wedge\n- [ ] Bevel enamel margin\n- [ ] Incremental 2 mm layers\n- [ ] Check contact with floss', 'case', 'pink', true],
    ['Comprehensive exam: periodontitis staging', 'Stage by interdental CAL at the worst site.\nGrade by % bone loss / age.\nRemember risk factors: smoking, diabetes.', 'study', 'blue', false],
    ['Things to ask Dr. Yusuf', 'Odontectomy 38 next week: need panoramic?\nCan I take the root remnant case on Thursday?', 'task', 'yellow', false],
  ] : [
    ['Checklist preparasi kelas II', '- [x] Isolasi rubber dam\n- [x] Matriks + wedge\n- [ ] Bevel tepi email\n- [ ] Inkremental 2 mm\n- [ ] Cek kontak pakai benang', 'case', 'pink', true],
    ['Kompre: staging periodontitis', 'Stage dari CAL interdental terparah.\nGrade dari % kehilangan tulang / usia.\nIngat faktor risiko: merokok, DM.', 'study', 'blue', false],
    ['Tanya ke drg. Yusuf', 'Odontektomi 38 minggu depan: perlu panoramik?\nBoleh ambil kasus sisa akar hari Kamis?', 'task', 'yellow', false],
  ];
  N.forEach(([title, body, cat, color, pin]) => put('notes', { id: uid(), sample: true, title, body, cat, color, pin }, true));
  scheduleRender();
}

async function removeSample() {
  for (const c of ['logs', 'patients', 'appts', 'notes']) for (const o of Object.values(S.data[c])) if (o.sample) del(c, o.id);
}
const hasSample = () => ['logs', 'patients', 'appts', 'notes'].some(c => Object.values(S.data[c]).some(o => o.sample));
