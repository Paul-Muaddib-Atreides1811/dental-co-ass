'use strict';
/* ============ Views ============ */

const NAV = [
  { r: 'home', i: 'home', k: 'navHome' },
  { r: 'progress', i: 'checks', k: 'navProgress' },
  { r: 'patients', i: 'users', k: 'navPatients' },
  { r: 'calendar', i: 'cal', k: 'navCalendar' },
  { r: 'notes', i: 'note', k: 'navNotes' },
  { r: 'library', i: 'book', k: 'navLibrary' },
  { r: 'tools', i: 'calc', k: 'navTools' },
  { r: 'prefs', i: 'sliders', k: 'navPrefs' },
];
const MORE = ['notes', 'library', 'tools', 'prefs'];
/* update log, newest first: add an entry here with each release */
const CHANGELOG = [
  ['1.9', 'Pengaturan notifikasi lengkap: nyala/mati, bunyi & nada, getar, pilih bagian yang diingatkan, waktu pengingat, jam tenang, dan tombol tes', 'Full notification settings: on/off, sound & tone, vibration, choose what to be reminded about, reminder timing, quiet hours, and a test button'],
  ['1.8', 'Log "Yang baru", tarian gigi yang lebih lucu, dan ketuk layar pembuka untuk melewati intro', 'Update log, a cuter tooth dance, and tap the opening screen to skip it'],
  ['1.7', 'Tampilan iPhone & iPad lebih rapi, departemen bisa dilipat, tombol Urungkan setelah hapus, gigi di Beranda menari kalau diketuk', 'Tidier iPhone & iPad layout, collapsible departments, Undo after delete, the home tooth dances when tapped'],
  ['1.6', 'Pilih DPJP dari daftar, tambah DPJP baru, atau hapus dari daftar', 'Pick a supervisor from a list, add a new one, or remove one from the list'],
  ['1.5', 'Perbaikan sinkron: lebih hemat, hapus foto ikut tersinkron, impor lebih aman', 'Sync fixes: fewer uploads, deleted photos sync, safer import'],
  ['1.4', 'Kirim jadwal ke Kalender HP supaya alarm bunyi walau aplikasi tertutup', 'Send appointments to the phone Calendar so alarms ring while the app is closed'],
  ['1.3', 'Gambar gigi molar baru di Beranda', 'New molar drawing on Home'],
  ['1.2', 'Export data per pasien (HTML, JSON, teks)', 'Per-patient export (HTML, JSON, text)'],
  ['1.1', 'Sinkron otomatis terenkripsi antara iPhone dan iPad', 'Encrypted automatic sync between iPhone and iPad'],
  ['1.0', 'Rilis pertama: logbook, pasien, odontogram, referensi, jadwal, catatan', 'First release: logbook, patients, odontogram, reference, schedule, notes'],
];
const verBtn = cls => `<button class="${cls}" type="button" data-act="changelog"><span>${esc(t('whatsNew'))} · v${CHANGELOG[0][0]}</span></button>`;

function renderSide() {
  $('#side').innerHTML = `<div class="brand"><img class="brandimg" src="icons/icon-192.png" alt=""><span>Dental co-ass</span></div>
    ${NAV.map(n => `<button class="nv ${S.route === n.r ? 'on' : ''}" type="button" data-go="${n.r}">${ic(n.i)}${esc(t(n.k))}</button>`).join('')}
    <div class="foot"><button class="langbtn" type="button" data-act="lang">${ic('globe', 'sm')}<span>${S.lang === 'id' ? '<b>ID</b> · EN' : 'ID · <b>EN</b>'}</span></button>
    <span class="small muted" id="syncst"></span>${verBtn('verbtn')}</div>`;
  syncDot();
}
function renderNav() {
  const items = NAV.slice(0, 4).map(n => `<button type="button" class="${S.route === n.r ? 'on' : ''}" data-go="${n.r}">${ic(n.i)}<span>${esc(t(n.k + 'S') !== n.k + 'S' ? t(n.k + 'S') : t(n.k))}</span></button>`).join('');
  $('#nav').innerHTML = items + `<button type="button" class="${MORE.includes(S.route) ? 'on' : ''}" data-act="more">${ic('grid')}<span>${esc(t('navMore'))}</span></button>`;
}
function remindCount() {
  const T = today();
  const pend = logs().filter(l => l.status === 'pending' && l.date && daysAgo(l.date) > 7).length;
  return tomorrowUnconfirmed().length + apptsOn(T).filter(a => a.status === 'sched' || a.status === 'conf').length + pend;
}
const daysAgo = d => Math.round((parseD(today()) - parseD(d)) / 864e5);
function renderTop() {
  const n = NAV.find(x => x.r === S.route);
  const showEye = ['home', 'patients', 'calendar', 'progress'].includes(S.route);
  const rc = remindCount();
  $('#top').innerHTML = `<div class="ttl"><span class="logo"><img class="brandimg" src="icons/icon-192.png" alt=""></span><span>${esc(S.route === 'home' ? 'Dental co-ass' : t(n ? n.k : 'navHome'))}</span></div>
    ${showEye ? `<button class="iconbtn" type="button" data-act="privacy" aria-pressed="${S.ui.privacy}" aria-label="${esc(t('privacyMode'))}" title="${esc(t('privacyMode'))}">${ic(S.ui.privacy ? 'eyeoff' : 'eye')}</button>` : ''}
    <button class="iconbtn" type="button" data-act="reminders" aria-label="${esc(t('reminders'))}">${ic('bell')}${rc ? `<span class="dot">${rc}</span>` : ''}</button>`;
}

/* ---------------- HOME ---------------- */
function smartTip() {
  const tu = tomorrowUnconfirmed().length;
  if (tu) return t('tipConfirm', { n: tu });
  const old = logs().filter(l => l.status === 'pending' && daysAgo(l.date) > 7).length;
  if (old) return t('tipAcc', { n: old });
  const g = gaps(1)[0];
  if (g) return t('tipGap', { req: g.r.name, n: g.s.need });
  if (depts().length && allStats().pct >= 100) return t('tipDone');
  return t('tipDefault');
}
function apptItem(a, opts = {}) {
  const p = ptOf(a.patientId);
  const isP = a.type !== 'personal';
  const wa = isP && p && (a.status === 'sched' || a.status === 'conf') ? `<a class="btn wa sm" href="${esc(waHref(p.phone, fillTpl(a.date === today() ? 'today' : 'confirm', { p, a })))}" target="_blank" rel="noopener">${ic('wa', 'sm')}${esc(a.date === today() ? t('waToday') : t('waConfirm'))}</a>` : '';
  return `<div class="item appt" role="button" tabindex="0" data-act="apptMenu" data-id="${a.id}">
    <div class="time">${esc(a.time || '--:--')}${opts.showDate ? `<div class="small muted" style="font-weight:600">${esc(relDay(a.date))}</div>` : ''}</div>
    <div class="stack" style="gap:6px">
      <div class="row between"><span class="t ${isP ? 'pname' : ''}">${esc(apptName(a))}</span><span class="st ${aClass(a.status)}">${esc(t('as_' + a.status))}</span></div>
      <div class="s">${esc([a.type === 'personal' ? t('personalEvent') : (a.proc || (a.reqId ? reqName(a.reqId) : '')), a.loc].filter(Boolean).join(' · '))}</div>
      ${wa ? `<div class="acts">${wa}</div>` : ''}
    </div></div>`;
}
function vHome() {
  const pr = prefs();
  const st = allStats();
  const T = today();
  const todays = apptsOn(T).filter(a => a.status !== 'cancel');
  const tu = tomorrowUnconfirmed();
  const first = (pr.name || '').split(' ')[0];
  const pendOld = sortBy(logs().filter(l => l.status === 'pending'), l => l.date).slice(0, 5);
  const pins = Object.values(S.data.notes).filter(n => n.pin).slice(0, 3);
  const g = gaps(3);
  const ds = depts();
  return `
  <section class="hero">
    <div class="hi"><div><p class="sub" style="margin:0 0 4px">${esc(fmtLong(T))}</p><h1>${esc(t('hello', { name: first || 'Koas' }))}</h1><p class="sub">${esc(pr.inst || t('heroSub'))}</p></div><button class="mascbtn" type="button" data-act="dance" aria-label="${esc(t('danceLabel'))}">${mascot('masc')}</button></div>
    <div class="bubble">${esc(smartTip())}</div>
    <div class="stats">
      <button class="stat a" type="button" data-go="progress" style="border:0;cursor:pointer"><b>${st.pct}%</b><span>${esc(t('statAcc', { a: st.capA, t: st.target }))}</span></button>
      <button class="stat p" type="button" data-act="goLogs" data-v="pending" style="border:0;cursor:pointer"><b>${st.p}</b><span>${esc(t('statPending'))}</span></button>
      <button class="stat v" type="button" data-go="calendar" style="border:0;cursor:pointer"><b>${todays.length}</b><span>${esc(t('statToday'))}</span></button>
    </div>
  </section>
  ${hasSample() ? `<div class="banner"><span>${esc(t('sampleBanner'))}</span><button class="link" type="button" data-act="clearSample">${esc(t('removeSample'))}</button></div>` : ''}
  ${typeof calNudge === 'function' ? calNudge() : ''}
  ${Store.mode === 'local' && Store.note ? `<div class="banner"><span>${esc(t('localBanner'))}</span></div>` : ''}
  <div class="grid2 sec">
    <div class="stack">
      <div class="card"><div class="sec-h"><h2>${esc(t('todaySchedule'))}</h2><button class="btn ghost sm" type="button" data-act="newAppt">${ic('plus', 'sm')}${esc(t('add'))}</button></div>
        ${todays.length ? `<div class="list">${todays.map(a => apptItem(a)).join('')}</div>` : `<p class="muted">${esc(t('noToday'))}</p>`}</div>
      <div class="card"><div class="sec-h"><h2>${esc(t('confirmTomorrow'))}</h2><span class="st ${tu.length ? 'pending' : 'acc'}">${tu.length ? tu.length + ' ' + esc(t('unconfirmed')) : esc(t('allConfirmed'))}</span></div>
        <p class="muted small" style="margin:-4px 0 10px">${esc(t('antiGhost'))}</p>
        ${tu.length ? `<div class="list">${tu.map(a => apptItem(a)).join('')}</div>` : `<p class="muted small">${esc(t('noTomorrow'))}</p>`}</div>
    </div>
    <div class="stack">
      <div class="card"><div class="sec-h"><h2>${esc(t('focusReq'))}</h2></div>
        ${g.length ? g.map(x => `<div class="req"><div class="nm">${esc(x.r.name)}<div class="small muted">${esc(x.d.name)}</div></div><div class="ct">${x.s.a}/${x.s.target}</div>${barHtml(x.s.a, x.s.p, x.s.d, x.s.target, 'thin')}<div class="meta"><span class="need">${esc(t('needN', { n: x.s.need }))}</span><button class="link" type="button" data-act="findPt" data-req="${x.r.id}">${esc(t('findPatient'))}</button></div></div>`).join('') : `<p class="muted small">${esc(t('noGaps'))}</p>`}</div>
      <div class="card"><div class="sec-h"><h2>${esc(t('waitingAcc'))}</h2><button class="link" type="button" data-act="goLogs" data-v="pending">${esc(t('seeAll'))}</button></div>
        ${pendOld.length ? `<div class="list">${pendOld.map(logItem).join('')}</div>` : `<p class="muted small">${esc(t('noPending'))}</p>`}</div>
      ${pins.length ? `<div class="card"><div class="sec-h"><h2>${esc(t('pinnedNotes'))}</h2><button class="link" type="button" data-go="notes">${esc(t('seeAll'))}</button></div>${pins.map(n => `<button class="note" type="button" data-act="openNote" data-id="${n.id}" style="background:${tintOf(n.color)}"><h3>${esc(n.title || t('untitled'))}</h3><p>${esc(previewBody(n.body))}</p></button>`).join('')}</div>` : ''}
    </div>
  </div>
  ${ds.length ? `<div class="sec"><div class="sec-h"><h2>${esc(t('deptProgress'))}</h2><button class="link" type="button" data-go="progress">${esc(t('seeAll'))}</button></div>
  <div class="mini-depts">${ds.map((d, i) => { const s = deptStats(d); return `<button class="mini" type="button" data-act="openDept" data-id="${d.id}" style="background:${tintOf(d.color)}">${blob(i, d.color, moodOf(s.pct))}<b>${esc(d.name)}</b><span class="pc">${s.pct}%</span>${barHtml(s.capA, 0, 0, s.target, 'thin')}<span class="small" style="opacity:.75;font-weight:600">${s.capA}/${s.target} ACC${s.p ? ' · ' + s.p + ' ' + esc(t('waitShort')) : ''}</span></button>`; }).join('')}</div></div>` : `<div class="sec card empty">${blob(0, 'violet')}<p>${esc(t('noDepts'))}</p><button class="btn" type="button" data-go="progress">${esc(t('setupDepts'))}</button></div>`}`;
}
const previewBody = b => String(b || '').replace(/^- \[x\] /gim, '☑ ').replace(/^- \[ \] /gim, '☐ ');

/* ---------------- PROGRESS / LOGBOOK / RECAP ---------------- */
function logItem(l) {
  const r = reqOf(l.reqId);
  return `<div class="item" role="button" tabindex="0" data-act="editLog" data-id="${l.id}">
    <div class="row between"><span class="small muted">${esc(fmtDate(l.date))}${r ? ' · ' + esc(r.dept.name) : ''}</span><button type="button" class="st ${l.status}" data-act="cycleLog" data-id="${l.id}" title="${esc(t('tapToChange'))}">${esc(stLabel(l.status))}</button></div>
    <div class="t">${esc(r ? r.req.name : t('reqDeleted'))}${l.tooth ? ` <span class="muted" style="font-weight:600">· ${esc(t('tooth'))} ${esc(l.tooth)}</span>` : ''}</div>
    <div class="s">${esc([l.patient && (S.ui.privacy ? dotInitials(l.patient) : l.patient), l.dx, l.tx, l.dpjp].filter(Boolean).join(' · '))}</div>
    ${l.stage && l.status !== 'acc' ? `<div class="small" style="color:var(--pend);font-weight:700">${esc(l.stage)}</div>` : ''}
  </div>`;
}
function vProgress() {
  const tab = S.ui.reqTab;
  const seg = segHtml('reqtab', [['progress', t('tabProgress')], ['logbook', t('tabLogbook')], ['recap', t('tabRecap')]], tab);
  let body = '';
  if (tab === 'progress') body = progressBody();
  else if (tab === 'logbook') body = logbookBody();
  else body = recapBody();
  return `<div class="row between wrap" style="gap:12px">${seg}<div class="row">${tab === 'progress' ? `<button class="btn ghost sm" type="button" data-act="newDept">${ic('plus', 'sm')}${esc(t('addDept'))}</button>` : ''}<button class="btn sm" type="button" data-act="newLog">${ic('plus', 'sm')}${esc(t('newLog'))}</button></div></div>${body}`;
}
function progressBody() {
  const ds = depts();
  const st = allStats();
  if (!ds.length) return `<div class="card empty sec">${blob(2, 'teal')}<h2>${esc(t('noDepts'))}</h2><p>${esc(t('noDeptsHint'))}</p><div class="row wrap" style="justify-content:center"><button class="btn" type="button" data-act="useTpl">${esc(t('useTemplate'))}</button><button class="btn ghost" type="button" data-act="newDept">${esc(t('addDept'))}</button></div></div>`;
  return `<div class="card sec row wrap" style="gap:18px">
      <div class="ring" style="--p:${st.pct};--ringc:var(--acc);background:conic-gradient(var(--acc) calc(${st.pct}*1%),var(--draft-soft) 0)"><b style="background:var(--card);color:var(--ink)">${st.pct}%</b></div>
      <div class="grow stack" style="gap:6px"><h2>${esc(t('overall'))}</h2>
      <div class="row wrap small"><span class="st acc">${st.a} ACC</span><span class="st pending">${st.p} ${esc(t('st_pending'))}</span><span class="st draft">${st.d} ${esc(t('st_draft'))}</span><span class="muted">${esc(t('targetTotal', { n: st.target }))}</span></div>
      <p class="muted small">${esc(t('progressHint'))}</p></div></div>
    <div class="depts sec">${ds.map((d, i) => deptCard(d, i)).join('')}</div>`;
}
function deptCard(d, i) {
  const s = deptStats(d);
  const col = S.ui.collapsed[d.id] !== false; // collapsed until opened: the full list is long
  const left = (d.reqs || []).filter(r => !reqStats(r).done).length;
  return `<article class="dcard" id="dept-${d.id}">
    <div class="dhead" role="button" tabindex="0" data-act="toggleDept" data-id="${d.id}" aria-expanded="${!col}">
      ${blob(i, d.color, moodOf(s.pct))}
      <div><h3>${esc(d.name)}</h3><p class="small muted">${esc(t('reqCount', { n: (d.reqs || []).length }))}</p></div>
      <div class="pct" style="color:${s.pct >= 100 ? 'var(--acc)' : 'inherit'}">${s.pct}%<small>${s.capA}/${s.target} ACC</small></div>
      <span class="chev${col ? '' : ' up'}" aria-hidden="true">${ic('down', 'sm')}</span>
    </div>
    ${barHtml(s.capA, s.p, s.d, s.target)}
    ${col ? `<p class="small dsum">${esc(left ? t('deptLeft', { n: left }) : t('reqDone'))}${s.p ? ' · ' + esc(s.p + ' ' + t('st_pending').toLowerCase()) : ''}</p>` : ''}
    ${col ? '' : `<div class="reqs">${(d.reqs || []).map(r => reqRow(d, r)).join('') || `<p class="muted small" style="padding:8px">${esc(t('noReqs'))}</p>`}
      <div class="row between" style="padding:6px 8px 0"><button class="link" type="button" data-act="editDept" data-id="${d.id}">${ic('edit', 'sm')} ${esc(t('editDept'))}</button></div></div>`}
  </article>`;
}
function reqRow(d, r) {
  const s = reqStats(r);
  const meta = [];
  if (s.done) meta.push(`<span class="ok">${ic('check', 'sm')} ${esc(t('reqDone'))}</span>`);
  else if (s.need > 0) meta.push(`<span class="need">${esc(t('needN', { n: s.need }))}</span>`);
  else meta.push(`<span class="muted">${esc(t('quotaFilled'))}</span>`);
  if (s.p) meta.push(`<span>${s.p} ${esc(t('st_pending').toLowerCase())}</span>`);
  if (s.d) meta.push(`<span>${s.d} ${esc(t('inProcess'))}${s.stages.length ? ': ' + esc(s.stages.slice(0, 2).join(', ')) : ''}</span>`);
  return `<div class="req"><div class="nm">${esc(r.name)}</div><div class="ct ${s.done ? 'done' : ''}">${s.a}/${s.target}</div>
    ${barHtml(s.a, s.p, s.d, s.target, 'thin')}
    <div class="meta">${meta.join('')}<span class="grow"></span><button class="link" type="button" data-act="newLog" data-dept="${d.id}" data-req="${r.id}">+ ${esc(t('log'))}</button>${!s.done ? `<button class="link" type="button" data-act="findPt" data-req="${r.id}">${esc(t('findPatient'))}</button>` : ''}</div></div>`;
}
function filteredLogs() {
  const q = S.ui.logQ.toLowerCase();
  return sortBy(logs().filter(l => {
    if (S.ui.logDept && l.deptId !== S.ui.logDept) return false;
    if (S.ui.logStatus && l.status !== S.ui.logStatus) return false;
    if (q) {
      const hay = [l.patient, l.tooth, l.dx, l.tx, l.dpjp, l.stage, l.note, reqName(l.reqId)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), l => l.date + (l.createdAt || ''), -1);
}
function logbookBody() {
  const ls = filteredLogs();
  const ds = depts();
  return `<div class="sec stack">
    <div class="row wrap" style="gap:10px">
      <div class="search grow" style="min-width:220px">${ic('search')}<input type="search" id="logq" value="${esc(S.ui.logQ)}" placeholder="${esc(t('searchLog'))}"></div>
      <select id="logdept" style="max-width:240px">${opt('', t('allDepts'), S.ui.logDept)}${ds.map(d => opt(d.id, d.name, S.ui.logDept)).join('')}</select>
    </div>
    <div class="chips">${[['', t('all')], ...STATUS.map(s => [s, stLabel(s)])].map(([v, l]) => `<button type="button" class="chip ${S.ui.logStatus === v ? 'on' : ''}" data-act="logStatus" data-v="${v}">${esc(l)} <span class="muted" style="opacity:.8">${v ? logs().filter(x => x.status === v).length : logs().length}</span></button>`).join('')}</div>
    <p class="small muted">${esc(t('statusHint'))}</p>
    <div class="list" id="loglist">${ls.length ? ls.map(logItem).join('') : `<div class="card empty">${ic('clip', 'lg')}<p>${esc(t('noLogs'))}</p></div>`}</div>
  </div>`;
}
function recapRows(all) {
  const rows = [];
  for (const d of depts()) for (const r of d.reqs || []) {
    const ls = sortBy(logs().filter(l => l.reqId === r.id && (all || l.status === 'acc')), l => l.date);
    ls.forEach(l => rows.push({ d, r, l }));
  }
  return rows;
}
function recapBody() {
  const all = S.ui.recapAll;
  const rows = recapRows(all);
  const byDept = {};
  rows.forEach(x => (byDept[x.d.id] = byDept[x.d.id] || []).push(x));
  return `<div class="sec stack">
    <div class="row wrap between"><label class="check"><input type="checkbox" id="recapall" ${all ? 'checked' : ''}> ${esc(t('recapAll'))}</label>
    <div class="row wrap"><button class="btn ghost sm" type="button" data-act="recapCopy">${ic('copy', 'sm')}${esc(t('copyTable'))}</button><button class="btn sm" type="button" data-act="recapCsv">${ic('download', 'sm')}CSV</button></div></div>
    <p class="small muted">${esc(t('recapHint'))}</p>
    ${depts().map(d => {
      const xs = byDept[d.id] || [];
      const s = deptStats(d);
      return `<div class="card stack"><div class="row between"><h2>${esc(d.name)}</h2><span class="st ${s.pct >= 100 ? 'acc' : 'pri'}">${s.capA}/${s.target} ACC</span></div>
        ${xs.length ? `<div class="tblwrap" style="box-shadow:none;border:1px solid var(--line)"><table class="t stk"><thead><tr><th>${esc(t('date'))}</th><th>${esc(t('requirement'))}</th><th>${esc(t('patient'))}</th><th>${esc(t('tooth'))}</th><th>${esc(t('diagnosis'))}</th><th>${esc(t('treatment'))}</th><th>DPJP</th><th>${esc(t('status'))}</th></tr></thead><tbody>
        ${xs.map(({ r, l }) => `<tr><td>${esc(fmtDate(l.date))}</td><td>${esc(r.name)}</td><td>${esc(S.ui.privacy ? dotInitials(l.patient) : l.patient || '')}</td><td>${esc(l.tooth || '')}</td><td>${esc(l.dx || '')}</td><td>${esc(l.tx || '')}</td><td>${esc(l.dpjp || '')}</td><td><span class="st ${l.status}">${esc(stLabel(l.status))}</span>${l.accDate ? `<div class="small muted">${esc(fmtDate(l.accDate))}</div>` : ''}</td></tr>`).join('')}
        </tbody></table></div>` : `<p class="muted small">${esc(t('noRecap'))}</p>`}
        ${(d.reqs || []).filter(r => num(r.base) > 0).map(r => `<p class="small muted">${esc(t('baseNote', { req: r.name, n: r.base }))}</p>`).join('')}</div>`;
    }).join('')}
  </div>`;
}
function recapTable() {
  const head = [t('date'), t('department'), t('requirement'), t('patient'), 'No. RM', t('tooth'), t('diagnosis'), t('treatment'), 'DPJP', t('status'), t('accDate'), t('stage'), t('notes')];
  return [head, ...recapRows(S.ui.recapAll).map(({ d, r, l }) => [l.date, d.name, r.name, l.patient || '', l.rm || '', l.tooth || '', l.dx || '', l.tx || '', l.dpjp || '', stLabel(l.status), l.accDate || '', l.stage || '', l.note || ''])];
}

/* ---------------- PATIENTS ---------------- */
function filteredPatients() {
  const q = S.ui.ptQ.toLowerCase();
  return sortBy(patients().filter(p => {
    if (S.ui.ptStatus && p.status !== S.ui.ptStatus) return false;
    if (S.ui.ptTag && !(p.tags || []).includes(S.ui.ptTag)) return false;
    if (q) {
      const hay = [p.name, p.rm, p.phone, ...(p.tags || []).map(tagLabel), p.note].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), p => (nextAppt(p.id)?.date || '9999') + p.name);
}
function ptCard(p) {
  const nx = nextAppt(p.id);
  const [rc, rl] = reliability(p);
  const a = age(p);
  const alert = [p.med?.allergy ? t('allergy') : '', ...(p.med?.cond || []).map(c => t('cond_' + c))].filter(Boolean);
  return `<div class="item pcard ${S.ui.patientId === p.id ? 'on' : ''}" role="button" tabindex="0" data-act="openPt" data-id="${p.id}">
    <div class="av" style="background:${avColor(p.name)}">${esc(initials(p.name))}</div>
    <div class="stack" style="gap:4px">
      <div class="row wrap" style="gap:6px"><span class="t pname">${esc(p.name)}</span>${alert.length ? `<span class="rel bad" title="${esc(t('medAlert'))}">${ic('alert', 'sm')}${esc(alert[0])}${alert.length > 1 ? ' +' + (alert.length - 1) : ''}</span>` : ''}<span class="rel ${rc}">${esc(rl)}</span></div>
      <div class="s">${esc([p.sex === 'L' ? t('male') : p.sex === 'P' ? t('female') : '', a != null ? t('ageY', { n: a }) : '', p.rm ? 'RM ' + p.rm : ''].filter(Boolean).join(' · '))}</div>
      ${(p.tags || []).length ? `<div class="tags">${p.tags.slice(0, 3).map(g => `<span class="tag ${g.startsWith('r:') ? '' : 'c'}">${esc(tagLabel(g))}</span>`).join('')}${p.tags.length > 3 ? `<span class="tag c">+${p.tags.length - 3}</span>` : ''}</div>` : ''}
      ${nx ? `<div class="s" style="color:var(--pri);font-weight:700">${ic('clock', 'sm')} ${esc(relDay(nx.date))} ${esc(nx.time || '')}</div>` : ''}
    </div>
    ${p.phone ? `<a class="iconbtn" href="${esc(waHref(p.phone, ''))}" target="_blank" rel="noopener" aria-label="WhatsApp" style="color:#1faa59">${ic('wa')}</a>` : '<span></span>'}
  </div>`;
}
function vPatients() {
  const wide = matchMedia(SPLIT_MQ).matches;
  const sel = S.ui.patientId && ptOf(S.ui.patientId);
  if (sel && !wide) return ptDetail(sel, true);
  const ps = filteredPatients();
  const counts = { '': patients().length, active: 0, backup: 0, done: 0 };
  patients().forEach(p => { counts[p.status] = (counts[p.status] || 0) + 1; });
  const list = `<div class="stack">
    <div class="row" style="gap:10px"><div class="search grow">${ic('search')}<input type="search" id="ptq" value="${esc(S.ui.ptQ)}" placeholder="${esc(t('searchPt'))}"></div><button class="btn" type="button" data-act="newPt">${ic('plus', 'sm')}<span>${esc(t('add'))}</span></button></div>
    <div class="chips scroll">${[['', t('all')], ['active', t('ps_active')], ['backup', t('ps_backup')], ['done', t('ps_done')]].map(([v, l]) => `<button type="button" class="chip ${S.ui.ptStatus === v ? 'on' : ''}" data-act="ptStatus" data-v="${v}">${esc(l)} <span style="opacity:.7">${counts[v] || 0}</span></button>`).join('')}</div>
    <label class="f"><span>${esc(t('needCase'))}</span><select id="pttag">${opt('', t('anyCase'), S.ui.ptTag)}${allTags().map(([k, l]) => opt(k, l, S.ui.ptTag)).join('')}</select></label>
    ${S.ui.ptTag ? `<div class="alert info">${ic('search', 'sm')}<span>${esc(t('caseFilterOn', { n: ps.length, c: tagLabel(S.ui.ptTag) }))}</span></div>` : ''}
    <div class="list">${ps.length ? ps.map(ptCard).join('') : `<div class="card empty">${ic('users', 'lg')}<p>${esc(patients().length ? t('noMatch') : t('noPatients'))}</p></div>`}</div>
  </div>`;
  if (!wide) return list;
  return `<div class="pgrid split">${list}<div id="pdetail">${sel ? ptDetail(sel, false) : `<div class="card empty">${mascot()}<p>${esc(t('pickPatient'))}</p></div>`}</div></div>`;
}
function ptDetail(p, mobile) {
  const tab = S.ui.ptTab;
  const a = age(p);
  const med = p.med || {};
  const conds = (med.cond || []).map(c => t('cond_' + c));
  const alerts = [];
  if (med.allergy) alerts.push(`${t('allergy')}: ${med.allergy}`);
  if (conds.length) alerts.push(conds.join(', '));
  const tabs = [['sum', t('tabSummary')], ['odo', t('tabTeeth')], ['plan', t('tabPlanShort')], ['visits', t('tabVisits')], ['photos', t('tabPhotos')]];
  let body = '';
  if (tab === 'odo') body = odoBlock({ id: 'pt', get: () => ptOf(p.id)?.odo || {}, save: o => { const x = clone(ptOf(p.id)); x.odo = o; put('patients', x); }, mode: p.odoMode || 'perm', setMode: m => { const x = clone(ptOf(p.id)); x.odoMode = m; put('patients', x); } });
  else if (tab === 'plan') body = planTab(p);
  else if (tab === 'visits') body = visitsTab(p);
  else if (tab === 'photos') body = photosTab(p);
  else body = summaryTab(p);
  return `<div class="card">
    <div class="row" style="gap:12px;align-items:flex-start">
      ${mobile ? `<button class="iconbtn" type="button" data-act="closePt" aria-label="${esc(t('back'))}">${ic('left')}</button>` : ''}
      <div class="av" style="background:${avColor(p.name)};width:52px;height:52px;font-size:18px">${esc(initials(p.name))}</div>
      <div class="grow"><h2 class="pname">${esc(p.name)}</h2><p class="small muted">${esc([p.rm ? 'RM ' + p.rm : '', p.sex === 'L' ? t('male') : p.sex === 'P' ? t('female') : '', a != null ? t('ageY', { n: a }) : '', t('ps_' + (p.status || 'active'))].filter(Boolean).join(' · '))}</p></div>
      <button class="iconbtn" type="button" data-act="editPt" data-id="${p.id}" aria-label="${esc(t('edit'))}">${ic('edit')}</button>
    </div>
    ${alerts.length ? `<div class="alert" style="margin-top:12px">${ic('alert')}<div><b>${esc(t('medAlert'))}</b><div>${esc(alerts.join(' · '))}</div>${med.meds ? `<div style="font-weight:500">${esc(t('meds'))}: ${esc(med.meds)}</div>` : ''}</div></div>` : ''}
    <div class="row wrap" style="margin-top:12px">
      <button class="btn wa sm" type="button" data-act="waSheet" data-id="${p.id}">${ic('wa', 'sm')}WhatsApp</button>
      <button class="btn ghost sm" type="button" data-act="newAppt" data-pt="${p.id}">${ic('cal', 'sm')}${esc(t('schedule'))}</button>
      <button class="btn ghost sm" type="button" data-act="ptMore" data-id="${p.id}" aria-haspopup="dialog" aria-label="${esc(t('more'))}" title="${esc(t('more'))}">${ic('more', 'sm')}</button>
    </div>
    <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-act="ptTab" data-v="${k}">${esc(l)}</button>`).join('')}</div>
    ${body}
  </div>`;
}
function summaryTab(p) {
  const lv = lastVisit(p);
  const nx = nextAppt(p.id);
  const at = attendance(p);
  const [rc, rl] = reliability(p);
  const nextPlan = (p.plan || []).find(x => !x.done);
  return `<div class="stack">
    <div class="last"><span class="small" style="font-weight:700;color:var(--pri)">${esc(t('lastPosition'))}</span>
      ${lv ? `<div style="font-weight:600">${esc(lv.tooth ? t('tooth') + ' ' + lv.tooth + ': ' : '')}${esc(lv.did || '')}</div>${lv.next ? `<div><b>${esc(t('nextPlan'))}:</b> ${esc(lv.next)}</div>` : ''}<div class="small muted">${esc(fmtLong(lv.date))}</div>`
        : nextPlan ? `<div>${esc(t('nextPlan'))}: ${esc([nextPlan.tooth, nextPlan.proc].filter(Boolean).join(' · '))}</div>` : `<div class="muted">${esc(t('noVisits'))}</div>`}
    </div>
    <div class="grid3">
      <div class="card flat"><div class="small muted">${esc(t('nextAppt'))}</div>${nx ? `<div style="font-weight:800;font-size:17px">${esc(relDay(nx.date))}, ${esc(nx.time || '')}</div><div class="small">${esc(nx.proc || '')}</div><div class="small muted">${esc(nx.loc || '')}</div>` : `<div class="muted">-</div><button class="link" type="button" data-act="newAppt" data-pt="${p.id}">${esc(t('schedule'))}</button>`}</div>
      <div class="card flat"><div class="small muted">${esc(t('attendance'))}</div><div class="row wrap" style="margin-top:4px"><span class="st acc">${at.came} ${esc(t('came'))}</span><span class="st pending">${at.cancel} ${esc(t('cancelled'))}</span><span class="st bad">${at.noshow} ${esc(t('noShow'))}</span></div><div style="margin-top:8px"><span class="rel ${rc}">${esc(rl)}</span></div></div>
      <div class="card flat"><div class="small muted">${esc(t('contact'))}</div>${p.phone ? `<div style="font-weight:700">${esc(p.phone)}</div><div class="row" style="margin-top:6px"><a class="btn line sm" href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${ic('phone', 'sm')}${esc(t('call'))}</a></div>` : '<div class="muted">-</div>'}${p.address ? `<div class="small muted" style="margin-top:6px">${esc(p.address)}</div>` : ''}</div>
    </div>
    ${(p.tags || []).length ? `<div><div class="small muted" style="margin-bottom:6px">${esc(t('caseTags'))}</div><div class="tags">${p.tags.map(g => `<button type="button" class="tag ${g.startsWith('r:') ? '' : 'c'}" style="border:0;cursor:pointer" data-act="filterTag" data-v="${esc(g)}">${esc(tagLabel(g))}</button>`).join('')}</div></div>` : ''}
    ${p.med?.bp ? `<p class="small"><b>${esc(t('bp'))}:</b> ${esc(p.med.bp)}</p>` : ''}
    ${p.note ? `<div><div class="small muted">${esc(t('notes'))}</div><p style="white-space:pre-wrap">${esc(p.note)}</p></div>` : ''}
  </div>`;
}
function planTab(p) {
  const plan = p.plan || [];
  const ds = depts();
  return `<div class="stack">
    <p class="small muted">${esc(t('planHint'))}</p>
    <div>${plan.length ? plan.map((x, i) => `<div class="plan ${x.done ? 'done' : ''}"><input type="checkbox" data-act="planToggle" data-i="${i}" ${x.done ? 'checked' : ''} aria-label="${esc(t('done'))}">
      <div class="pt"><b>${esc(x.tooth ? t('tooth') + ' ' + x.tooth + ' · ' : '')}${esc(x.proc)}</b>${x.reqId ? `<div class="small muted">${esc(reqName(x.reqId))}</div>` : ''}</div>
      <div class="row" style="gap:2px"><button class="iconbtn" style="width:36px;height:36px;box-shadow:none" type="button" data-act="planMove" data-i="${i}" data-v="-1" aria-label="${esc(t('moveUp'))}">${ic('up', 'sm')}</button><button class="iconbtn" style="width:36px;height:36px;box-shadow:none" type="button" data-act="planDel" data-i="${i}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div></div>`).join('') : `<p class="muted">${esc(t('noPlan'))}</p>`}</div>
    <div class="card flat stack"><h3>${esc(t('addPlan'))}</h3>
      <div class="fgrid">${fld(t('tooth'), inp('pl_tooth', '', `placeholder="36" inputmode="numeric"`))}${fld(t('procedure'), inp('pl_proc', '', `placeholder="${esc(t('procPh'))}" list="procList"`))}
      ${fld(t('linkReq'), `<select id="pl_req">${opt('', '-', '')}${ds.map(d => `<optgroup label="${esc(d.name)}">${(d.reqs || []).map(r => opt(r.id, r.name, '')).join('')}</optgroup>`).join('')}</select>`, 'full')}</div>
      <button class="btn" type="button" data-act="planAdd">${ic('plus', 'sm')}${esc(t('add'))}</button></div>
    <datalist id="procList">${allReqNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  </div>`;
}
const allReqNames = () => depts().flatMap(d => (d.reqs || []).map(r => r.name));
function visitsTab(p) {
  const vs = sortBy([...(p.visits || [])], v => v.date + (v.createdAt || ''), -1);
  return `<div class="stack"><div class="row between"><p class="small muted">${esc(t('visitsHint'))}</p><button class="btn sm" type="button" data-act="newVisit" data-pt="${p.id}">${ic('plus', 'sm')}${esc(t('logVisit'))}</button></div>
    ${vs.length ? `<div class="tl">${vs.map(v => `<div class="v"><i class="${v.att || ''}"></i><div class="stack" style="gap:2px;cursor:pointer" role="button" tabindex="0" data-act="editVisit" data-pt="${p.id}" data-id="${v.id}">
      <div class="row wrap"><b>${esc(fmtLong(v.date))}</b>${v.att && v.att !== 'came' ? `<span class="st ${v.att === 'noshow' ? 'bad' : 'pending'}">${esc(t('att_' + v.att))}</span>` : ''}${v.tooth ? `<span class="tag">${esc(t('tooth'))} ${esc(v.tooth)}</span>` : ''}</div>
      ${v.did ? `<div>${esc(v.did)}</div>` : ''}${v.next ? `<div class="small"><b style="color:var(--pri)">${esc(t('nextPlan'))}:</b> ${esc(v.next)}</div>` : ''}</div></div>`).join('')}</div>` : `<p class="muted">${esc(t('noVisits'))}</p>`}
  </div>`;
}
function photosTab(p) {
  const ph = sortBy([...(p.photos || [])], x => x.date || '', -1);
  return `<div class="stack">
    <div class="alert info">${ic('eyeoff', 'sm')}<span>${esc(t('photoPrivacy'))}</span></div>
    <div class="row wrap"><label class="btn" style="cursor:pointer">${ic('camera', 'sm')}${esc(t('addPhoto'))}<input type="file" id="phfile" accept="image/*" hidden></label>
    ${ph.length >= 2 ? `<button class="btn ghost" type="button" data-act="compare" data-pt="${p.id}">${ic('image', 'sm')}${esc(t('compare'))}</button>` : ''}</div>
    ${ph.length ? `<div class="photos">${ph.map(x => `<button class="ph" type="button" data-act="viewPhoto" data-pt="${p.id}" data-id="${x.id}"><img src="${esc(photoSrc(x))}" alt="${esc(t('ph_' + (x.label || 'before')))} ${esc(x.tooth || '')}" loading="lazy"><span>${esc(t('ph_' + (x.label || 'before')))}${x.tooth ? ' · ' + esc(x.tooth) : ''}</span></button>`).join('')}</div>` : `<p class="muted">${esc(t('noPhotos'))}</p>`}
  </div>`;
}

/* ---------------- CALENDAR ---------------- */
function vCalendar() {
  const [y, m] = S.ui.calMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const startOff = (first.getDay() + 6) % 7;
  const start = new Date(y, m - 1, 1 - startOff);
  const T = today();
  const byDay = {};
  appts().forEach(a => (byDay[a.date] = byDay[a.date] || []).push(a));
  const dn = [...Array(7)].map((_, i) => new Intl.DateTimeFormat(locale(), { weekday: 'short' }).format(new Date(2024, 0, 1 + i)));
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = ymd(d);
    const list = byDay[k] || [];
    const dots = list.slice(0, 4).map(a => `<i class="${a.type === 'personal' ? 'personal' : a.status === 'done' ? 'done' : (a.status === 'cancel' || a.status === 'noshow') ? 'x' : ''}"></i>`).join('');
    cells += `<button type="button" class="${d.getMonth() !== m - 1 ? 'out' : ''} ${k === T ? 'today' : ''} ${k === S.ui.calDay ? 'sel' : ''}" data-act="calDay" data-v="${k}" aria-label="${esc(fmtLong(k))}${list.length ? ', ' + list.length : ''}">${d.getDate()}<span class="dots">${dots}</span></button>`;
  }
  const day = apptsOn(S.ui.calDay);
  const up = upcoming(14).filter(a => a.date > S.ui.calDay || a.date < S.ui.calDay).slice(0, 8);
  return `<div class="calgrid">
    <div class="card stack">
      <div class="row between"><button class="iconbtn" type="button" data-act="calNav" data-v="-1" aria-label="${esc(t('prevMonth'))}">${ic('left')}</button>
      <h2>${esc(new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(first))}</h2>
      <button class="iconbtn" type="button" data-act="calNav" data-v="1" aria-label="${esc(t('nextMonth'))}">${ic('right')}</button></div>
      <div class="cal">${dn.map(x => `<div class="dn">${esc(x)}</div>`).join('')}${cells}</div>
      <div class="row wrap small muted" style="gap:14px"><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--pri);display:inline-block"></i>${esc(t('patient'))}</span><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--pend);display:inline-block"></i>${esc(t('personalEvent'))}</span><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--acc);display:inline-block"></i>${esc(t('as_done'))}</span><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--bad);display:inline-block"></i>${esc(t('cancelNoShow'))}</span></div>
      <div class="row wrap"><button class="btn ghost sm" type="button" data-act="calToday">${esc(t('today'))}</button><button class="btn line sm" type="button" data-act="calSync">${ic('bell', 'sm')}${esc(t('exportIcs'))}</button></div>
      ${typeof calStatusLine === 'function' ? calStatusLine() : ''}
    </div>
    <div class="stack">
      <div class="sec-h" style="margin:0"><h2>${esc(fmtLong(S.ui.calDay))}</h2><button class="btn sm" type="button" data-act="newAppt" data-date="${S.ui.calDay}">${ic('plus', 'sm')}${esc(t('add'))}</button></div>
      ${day.length ? `<div class="list">${day.map(a => apptItem(a)).join('')}</div>` : `<div class="card empty" style="padding:18px">${ic('cal', 'lg')}<p>${esc(t('noAppts'))}</p></div>`}
      <h3 style="margin-top:8px">${esc(t('next14'))}</h3>
      ${up.length ? `<div class="list">${up.map(a => apptItem(a, { showDate: true })).join('')}</div>` : `<p class="muted small">${esc(t('noUpcoming'))}</p>`}
      <p class="small muted">${esc(t('calHint', { d: leadTxt(prefs().notif.lead) }))}</p>
    </div>
  </div>`;
}

/* ---------------- NOTES ---------------- */
const NOTE_CATS = ['study', 'case', 'exam', 'task', 'other'];
function vNotes() {
  const q = S.ui.noteQ.toLowerCase();
  const ns = sortBy(Object.values(S.data.notes).filter(n => (!S.ui.noteCat || n.cat === S.ui.noteCat) && (!q || (n.title + ' ' + n.body).toLowerCase().includes(q))), n => (n.pin ? '1' : '0') + String(n.updatedAt || 0).padStart(15, '0'), -1);
  return `<div class="stack">
    <div class="row" style="gap:10px"><div class="search grow">${ic('search')}<input type="search" id="noteq" value="${esc(S.ui.noteQ)}" placeholder="${esc(t('searchNotes'))}"></div><button class="btn" type="button" data-act="newNote">${ic('plus', 'sm')}<span>${esc(t('newNote'))}</span></button></div>
    <div class="chips">${[['', t('all')], ...NOTE_CATS.map(c => [c, t('nc_' + c)])].map(([v, l]) => `<button type="button" class="chip ${S.ui.noteCat === v ? 'on' : ''}" data-act="noteCat" data-v="${v}">${esc(l)}</button>`).join('')}</div>
    ${ns.length ? `<div class="notes">${ns.map(n => `<button class="note" type="button" data-act="openNote" data-id="${n.id}" style="background:${tintOf(n.color)}"><div class="nm"><span>${esc(t('nc_' + (n.cat || 'other')))}</span><span>${n.pin ? ic('star', 'sm') : ''}</span></div><h3>${esc(n.title || t('untitled'))}</h3><p>${esc(previewBody(n.body))}</p><div class="nm"><span>${esc(n.updatedAt ? fmtDate(ymd(new Date(n.updatedAt))) : '')}</span></div></button>`).join('')}</div>`
      : `<div class="card empty">${ic('note', 'lg')}<p>${esc(Object.keys(S.data.notes).length ? t('noMatch') : t('noNotes'))}</p></div>`}
  </div>`;
}

/* ---------------- LIBRARY ---------------- */
function refMatches() {
  const q = S.ui.refQ.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  return REF.filter(r => {
    if (S.ui.refCat && r.cat !== S.ui.refCat) return false;
    if (!words.length) return true;
    const hay = [L(r.t), r.t.en, r.t.id, L(r.sum), ...(r.kw || []), ...(r.rows || []).map(x => L(x.x) + ' ' + (x.x.en || '')), ...(r.tbl ? r.tbl.rows.flat().map(L) : [])].join(' ').toLowerCase();
    return words.every(w => hay.includes(w));
  });
}
function refCard(r) {
  const K = { ok: t('k_ok'), warn: t('k_warn'), no: t('k_no'), info: t('k_info'), dose: t('k_dose') };
  return `<article class="card refcard" id="ref-${r.id}">
    <span class="cat">${esc(t('rc_' + r.cat))}</span>
    <h3 style="font-size:18px">${esc(L(r.t))}</h3>
    ${r.sum ? `<p class="muted">${esc(L(r.sum))}</p>` : ''}
    ${r.rows ? `<div class="rl">${r.rows.map(x => `<div class="rr"><b class="k ${x.k}">${esc(K[x.k])}</b><span>${esc(L(x.x))}</span></div>`).join('')}</div>` : ''}
    ${r.tbl ? `<div class="scroll"><table class="reftbl"><thead><tr>${r.tbl.head.map(h => `<th>${esc(L(h))}</th>`).join('')}</tr></thead><tbody>${r.tbl.rows.map(row => `<tr>${row.map(c => `<td>${esc(L(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
    ${r.src ? `<p class="src">${esc(t('source'))}: ${esc(r.src.join('; '))}</p>` : ''}
  </article>`;
}
function journalLinks(q) {
  const e = encodeURIComponent(q || 'dentistry');
  const L2 = [
    ['PubMed', `https://pubmed.ncbi.nlm.nih.gov/?term=${e}`],
    [t('sysReview'), `https://pubmed.ncbi.nlm.nih.gov/?term=${e}&filter=pubt.systematicreview`],
    ['Google Scholar', `https://scholar.google.com/scholar?q=${e}`],
    ['Garuda (Indonesia)', `https://garuda.kemdikbud.go.id/documents?q=${e}`],
    ['Europe PMC', `https://europepmc.org/search?query=${e}`],
  ];
  return L2.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${ic('ext', 'sm')}${esc(n)}</a>`).join('');
}
function vLibrary() {
  const rs = refMatches();
  const q = S.ui.refQ.trim().toLowerCase();
  const myNotes = q ? Object.values(S.data.notes).filter(n => (n.title + ' ' + n.body).toLowerCase().includes(q)).slice(0, 4) : [];
  const cats = [...new Set(REF.map(r => r.cat))];
  return `<div class="stack">
    <div class="search">${ic('search')}<input type="search" id="refq" value="${esc(S.ui.refQ)}" placeholder="${esc(t('searchRef'))}"></div>
    <div class="chips scroll">${[['', t('all')], ...cats.map(c => [c, t('rc_' + c)])].map(([v, l]) => `<button type="button" class="chip ${S.ui.refCat === v ? 'on' : ''}" data-act="refCat" data-v="${v}">${esc(l)}</button>`).join('')}</div>
    <div class="stack" style="gap:8px"><span class="small muted">${esc(q ? t('searchJournalsQ', { q: S.ui.refQ.trim() }) : t('searchJournals'))}</span><div class="jlinks" id="jlinks">${journalLinks(S.ui.refQ.trim())}</div></div>
    <section class="ai ${S.aiOK ? '' : 'hide'}" id="aibox">
      <div class="row" style="gap:10px">${ic('spark', 'lg')}<div><h2 style="color:#fff">${esc(t('aiTitle'))}</h2><p class="small" style="opacity:.85">${esc(t('aiSub'))}</p></div></div>
      <textarea id="aiq" placeholder="${esc(t('aiPh'))}">${esc(S.ui.aiQ || '')}</textarea>
      <div class="row wrap"><button class="btn" type="button" data-act="askAi">${ic('spark', 'sm')}${esc(t('aiAsk'))}</button><span class="small" style="opacity:.85">${esc(t('aiPrivacy'))}</span></div>
      <div id="aiout" class="${S.ui.aiA ? '' : 'hide'}"><div class="ans" id="aians">${S.ui.aiA ? fmtAi(S.ui.aiA) : ''}</div><div class="jlinks" id="aisrc" style="margin-top:8px">${(S.ui.aiSrc || []).map(srcLink).join('')}</div></div>
    </section>
    <div class="alert warn">${ic('alert', 'sm')}<span>${esc(t('refDisclaimer'))}</span></div>
    ${myNotes.length ? `<div><h3 style="margin-bottom:8px">${esc(t('fromNotes'))}</h3><div class="notes">${myNotes.map(n => `<button class="note" type="button" data-act="openNote" data-id="${n.id}" style="background:${tintOf(n.color)}"><h3>${esc(n.title || t('untitled'))}</h3><p>${esc(previewBody(n.body))}</p></button>`).join('')}</div></div>` : ''}
    <div class="grid3" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));align-items:start">${rs.length ? rs.map(refCard).join('') : `<div class="card empty">${ic('book', 'lg')}<p>${esc(t('noRef'))}</p></div>`}</div>
  </div>`;
}
const srcLink = s => (/^https?:\/\//.test(s.url || '') ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${ic('ext', 'sm')}${esc((s.title || s.url).slice(0, 70))}</a>` : '');
function fmtAi(text) {
  return esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,4} (.+)$/gm, '<b>$1</b>').replace(/^[-*] /gm, '• ');
}

/* ---------------- TOOLS ---------------- */
const LA = {
  lido80: { n: { id: 'Lidokain 2% + epinefrin 1:80.000', en: 'Lidocaine 2% + epinephrine 1:80,000' }, mg: 20, mgkg: 7, max: 500, epi: 1 / 80 },
  lido100: { n: { id: 'Lidokain 2% + epinefrin 1:100.000', en: 'Lidocaine 2% + epinephrine 1:100,000' }, mg: 20, mgkg: 7, max: 500, epi: 1 / 100 },
  lidoP: { n: { id: 'Lidokain 2% polos', en: 'Lidocaine 2% plain' }, mg: 20, mgkg: 4.4, max: 300, epi: 0 },
  arti100: { n: { id: 'Artikain 4% + epinefrin 1:100.000', en: 'Articaine 4% + epinephrine 1:100,000' }, mg: 40, mgkg: 7, max: 500, epi: 1 / 100 },
  arti200: { n: { id: 'Artikain 4% + epinefrin 1:200.000', en: 'Articaine 4% + epinephrine 1:200,000' }, mg: 40, mgkg: 7, max: 500, epi: 1 / 200 },
  mepiP: { n: { id: 'Mepivakain 3% polos', en: 'Mepivacaine 3% plain' }, mg: 30, mgkg: 6.6, max: 400, epi: 0 },
  priloP: { n: { id: 'Prilokain 4% polos', en: 'Prilocaine 4% plain' }, mg: 40, mgkg: 8, max: 600, epi: 0 },
  bupi200: { n: { id: 'Bupivakain 0,5% + epinefrin 1:200.000', en: 'Bupivacaine 0.5% + epinephrine 1:200,000' }, mg: 5, mgkg: 1.3, max: 90, epi: 1 / 200 },
};
function laCalc() {
  const T = S.ui.tools;
  const w = num(T.w), a = LA[T.la] || LA.lido80, vol = num(T.cart) || 1.8;
  if (!w) return `<p class="muted">${esc(t('enterWeight'))}</p>`;
  let mgkg = a.mgkg, max = a.max;
  if (T.conserv && T.la.startsWith('lido')) { mgkg = 4.4; max = 300; }
  const mg = Math.min(w * mgkg, max);
  const perCart = a.mg * vol;
  const carts = mg / perCart;
  let epiCarts = Infinity, epiNote = '';
  if (a.epi) {
    const epiPer = a.epi * vol; // mg per cartridge (1:100.000 = 0,01 mg/mL)
    const limit = T.cardiac ? 0.04 : 0.2;
    epiCarts = limit / epiPer;
    epiNote = t('epiLimit', { lim: fmtN(limit, 2), per: fmtN(epiPer, 4), n: fmtN(Math.floor(epiCarts * 10) / 10) });
  }
  const final = Math.floor(Math.min(carts, epiCarts) * 10) / 10;
  return `<div class="out"><span class="small muted">${esc(t('maxDose'))}</span><div class="big">${fmtN(mg, 0)} mg</div>
    <div>${esc(t('perCart', { mg: fmtN(perCart, 1), vol: fmtN(vol, 1) }))} → <b>${fmtN(Math.floor(carts * 10) / 10)}</b> ${esc(t('carts'))}</div>
    ${epiNote ? `<div>${esc(epiNote)}</div>` : ''}
    <div style="font-weight:800;color:var(--pri);font-size:18px">${esc(t('maxCarts', { n: fmtN(final) }))}</div>
    <div class="small muted">${esc(t('laRule', { mgkg: fmtN(mgkg, 1), max }))}</div></div>`;
}
function pedCalc() {
  const w = num(S.ui.tools.pw);
  if (!w) return `<p class="muted">${esc(t('enterWeight'))}</p>`;
  const r = (lo, hi, cap) => [Math.min(lo, cap), Math.min(hi, cap)];
  const amox = r(w * 25 / 3, w * 50 / 3, 500);
  const para = r(w * 10, w * 15, 1000);
  const ibu = r(w * 5, w * 10, 400);
  const ml = (mg, per5) => fmtN(mg / per5 * 5, 1);
  const rows = [
    [t('amox'), `${fmtN(amox[0], 0)}–${fmtN(amox[1], 0)} mg`, t('q8h'), `${ml(amox[0], 125)}–${ml(amox[1], 125)} mL (125 mg/5 mL) · ${ml(amox[0], 250)}–${ml(amox[1], 250)} mL (250 mg/5 mL)`],
    [t('para'), `${fmtN(para[0], 0)}–${fmtN(para[1], 0)} mg`, t('q46h'), `${ml(para[0], 120)}–${ml(para[1], 120)} mL (120 mg/5 mL) · ${ml(para[0], 160)}–${ml(para[1], 160)} mL (160 mg/5 mL)`],
    [t('ibu'), `${fmtN(ibu[0], 0)}–${fmtN(ibu[1], 0)} mg`, t('q68h'), `${ml(ibu[0], 100)}–${ml(ibu[1], 100)} mL (100 mg/5 mL)`],
  ];
  return `<div class="scroll"><table class="reftbl"><thead><tr><th>${esc(t('drug'))}</th><th>${esc(t('perDose'))}</th><th>${esc(t('interval'))}</th><th>${esc(t('syrup'))}</th></tr></thead><tbody>${rows.map(x => `<tr>${x.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="small muted">${esc(t('pedMax', { para: fmtN(Math.min(w * 60, 4000), 0), ibu: fmtN(Math.min(w * 40, 2400), 0) }))}</p>`;
}
const OHIS_TEETH = [['16', 'B'], ['11', 'La'], ['26', 'B'], ['36', 'L'], ['31', 'La'], ['46', 'L']];
function ohisCalc() {
  const o = S.ui.tools.ohis;
  const di = OHIS_TEETH.map(([n]) => o['d' + n]).filter(v => v !== '' && v != null);
  const ci = OHIS_TEETH.map(([n]) => o['c' + n]).filter(v => v !== '' && v != null);
  if (!di.length && !ci.length) return `<p class="muted small">${esc(t('ohisFill'))}</p>`;
  const DI = di.length ? di.reduce((a, b) => a + num(b), 0) / di.length : 0;
  const CI = ci.length ? ci.reduce((a, b) => a + num(b), 0) / ci.length : 0;
  const tot = DI + CI;
  const cat = tot <= 1.2 ? t('good') : tot <= 3 ? t('fair') : t('poor');
  return `<div class="out"><div class="row wrap" style="gap:16px"><div><span class="small muted">DI-S</span><div style="font-weight:800;font-size:20px">${fmtN(DI, 2)}</div></div><div><span class="small muted">CI-S</span><div style="font-weight:800;font-size:20px">${fmtN(CI, 2)}</div></div><div><span class="small muted">OHI-S</span><div class="big">${fmtN(tot, 2)}</div></div></div><div style="font-weight:800">${esc(cat)}</div><div class="small muted">${esc(t('ohisCrit'))}</div></div>`;
}
function dmfCalc() {
  const o = S.ui.tools.dmf;
  const D = num(o.D), M = num(o.M), F = num(o.F);
  const tot = D + M + F;
  const cat = tot <= 1.1 ? t('vlow') : tot <= 2.6 ? t('low') : tot <= 4.4 ? t('moderate') : tot <= 6.5 ? t('high') : t('vhigh');
  return `<div class="out"><span class="small muted">DMF-T</span><div class="big">${fmtN(tot, 1)}</div><div style="font-weight:700">${esc(t('whoCat'))}: ${esc(cat)}</div><div class="small muted">${esc(t('dmfCrit'))}</div></div>`;
}
const TOOTH_NAMES = { 1: 'tn1', 2: 'tn2', 3: 'tn3', 4: 'tn4', 5: 'tn5', 6: 'tn6', 7: 'tn7', 8: 'tn8' };
function fdiConvert() {
  const v = String(S.ui.tools.fdi || '').trim();
  if (!v) return `<p class="muted small">${esc(t('fdiHint'))}</p>`;
  const n = parseInt(v, 10), q = Math.floor(n / 10), u = n % 10;
  const prim = q >= 5 && q <= 8;
  if (!(q >= 1 && q <= 8) || !(u >= 1 && u <= (prim ? 5 : 8))) return `<p class="muted small">${esc(t('fdiBad'))}</p>`;
  let uni;
  if (!prim) uni = q === 1 ? 9 - u : q === 2 ? 8 + u : q === 3 ? 25 - u : 24 + u;
  else uni = String.fromCharCode(65 + (q === 5 ? 5 - u : q === 6 ? 4 + u : q === 7 ? 15 - u : 14 + u));
  const sym = { 1: '┘', 2: '└', 3: '┌', 4: '┐' }[prim ? q - 4 : q];
  const pc = prim ? 'ABCDE'[u - 1] : u;
  const palmer = [1, 4].includes(prim ? q - 4 : q) ? `${pc}${sym}` : `${sym}${pc}`;
  const side = { 1: t('ur'), 2: t('ul'), 3: t('ll'), 4: t('lr') }[prim ? q - 4 : q];
  const name = prim ? t(u <= 3 ? TOOTH_NAMES[u] : u === 4 ? 'tnm1' : 'tnm2') : t(TOOTH_NAMES[u]);
  return `<div class="out"><div class="row wrap" style="gap:18px"><div><span class="small muted">FDI</span><div class="big">${n}</div></div><div><span class="small muted">Universal</span><div class="big">${esc(uni)}</div></div><div><span class="small muted">Palmer</span><div class="big">${esc(palmer)}</div></div></div><div style="font-weight:700">${esc(name)} ${esc(side)} (${esc(prim ? t('primary') : t('permanent'))})</div></div>`;
}
function vTools() {
  const T = S.ui.tools;
  const ohisSel = (k) => `<select id="oh_${k}">${opt('', '-', T.ohis[k] ?? '')}${[0, 1, 2, 3].map(x => opt(x, x, T.ohis[k] ?? '')).join('')}</select>`;
  return `<div class="grid3" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));align-items:start">
    <section class="card calc stack"><h2>${esc(t('laTitle'))}</h2><p class="small muted">${esc(t('laSub'))}</p>
      <div class="fgrid">${fld(t('weightKg'), inp('t_w', T.w, 'type="number" inputmode="decimal" min="1" placeholder="60"'))}${fld(t('cartVol'), inp('t_cart', T.cart, 'type="number" inputmode="decimal" step="0.1" min="0.5"'))}
      ${fld(t('agent'), `<select id="t_la">${Object.entries(LA).map(([k, a]) => opt(k, L(a.n), T.la)).join('')}</select>`, 'full')}</div>
      <label class="check"><input type="checkbox" id="t_cardiac" ${T.cardiac ? 'checked' : ''}>${esc(t('cardiacPt'))}</label>
      <label class="check"><input type="checkbox" id="t_conserv" ${T.conserv ? 'checked' : ''}>${esc(t('conservLido'))}</label>
      <div id="o_la">${laCalc()}</div></section>
    <section class="card calc stack"><h2>${esc(t('pedTitle'))}</h2><p class="small muted">${esc(t('pedSub'))}</p>
      ${fld(t('weightKg'), inp('t_pw', T.pw, 'type="number" inputmode="decimal" min="1" placeholder="18"'))}
      <div id="o_ped">${pedCalc()}</div></section>
    <section class="card calc stack"><h2>OHI-S (Greene & Vermillion)</h2><p class="small muted">${esc(t('ohisSub'))}</p>
      <b class="small">${esc(t('debris'))} (DI)</b><div class="ohis">${OHIS_TEETH.map(([n, s]) => `<label>${n} ${s}${ohisSel('d' + n)}</label>`).join('')}</div>
      <b class="small">${esc(t('calculus'))} (CI)</b><div class="ohis">${OHIS_TEETH.map(([n, s]) => `<label>${n} ${s}${ohisSel('c' + n)}</label>`).join('')}</div>
      <div id="o_ohis">${ohisCalc()}</div><button class="link" type="button" data-act="ohisReset">${esc(t('reset'))}</button></section>
    <section class="card calc stack"><h2>DMF-T</h2><p class="small muted">${esc(t('dmfSub'))}</p>
      <div class="fgrid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${['D', 'M', 'F'].map(k => fld(k, inp('dm_' + k, T.dmf[k] ?? '', 'type="number" min="0" inputmode="numeric"'))).join('')}</div>
      <div id="o_dmf">${dmfCalc()}</div></section>
    <section class="card calc stack"><h2>${esc(t('fdiTitle'))}</h2>
      ${fld(t('fdiInput'), inp('t_fdi', T.fdi, 'inputmode="numeric" maxlength="2" placeholder="36"'))}
      <div id="o_fdi">${fdiConvert()}</div></section>
    <section class="card stack" id="screen" style="grid-column:1/-1"><div class="row between wrap"><div><h2>${esc(t('screenTitle'))}</h2><p class="small muted">${esc(t('screenSub'))}</p></div>
      <div class="row wrap"><button class="btn ghost sm" type="button" data-act="screenClear">${esc(t('reset'))}</button><button class="btn sm" type="button" data-act="screenSave">${ic('user', 'sm')}${esc(t('saveToPt'))}</button></div></div>
      ${odoBlock({ id: 'screen', get: () => S.ui.screenOdo || {}, save: o => { S.ui.screenOdo = o; scheduleRender(); }, mode: S.ui.screenMode || 'perm', setMode: m => { S.ui.screenMode = m; scheduleRender(); } })}</section>
  </div>`;
}
function updateTool(id) {
  const T = S.ui.tools;
  const v = $('#' + id);
  if (!v) return;
  const value = v.type === 'checkbox' ? v.checked : v.value;
  if (id === 't_w') T.w = value; else if (id === 't_cart') T.cart = value; else if (id === 't_la') T.la = value;
  else if (id === 't_cardiac') T.cardiac = value; else if (id === 't_conserv') T.conserv = value; else if (id === 't_pw') T.pw = value;
  else if (id === 't_fdi') T.fdi = value;
  else if (id.startsWith('oh_')) T.ohis[id.slice(3)] = value;
  else if (id.startsWith('dm_')) T.dmf[id.slice(3)] = value;
  else return false;
  $('#o_la').innerHTML = laCalc(); $('#o_ped').innerHTML = pedCalc(); $('#o_ohis').innerHTML = ohisCalc(); $('#o_dmf').innerHTML = dmfCalc(); $('#o_fdi').innerHTML = fdiConvert();
  return true;
}

/* ---------------- PREFERENCES ---------------- */
function notifPermText() {
  if (!('Notification' in window)) return t('notifNo');
  return Notification.permission === 'granted' ? t('notifOn') : Notification.permission === 'denied' ? t('notifBlocked') : t('nfPermAsk');
}
function notifCard(p) {
  const nf = p.notif;
  const ck = (k, label, hint) => `<label class="check"><input type="checkbox" data-nf="${k}" ${nf[k] ? 'checked' : ''}><span>${esc(label)}${hint ? `<small class="nfh">${esc(hint)}</small>` : ''}</span></label>`;
  const sel = (k, opts, cur) => `<select data-nf="${k}">${opts.map(([v, l]) => opt(v, l, cur)).join('')}</select>`;
  const hrs = Array.from({ length: 24 }, (_, h) => [h, pad(h) + ':00']);
  const granted = 'Notification' in window && Notification.permission === 'granted';
  return `<section class="card stack nfcard"><h2>${esc(t('notifications'))}</h2>
    <div class="row between wrap" style="gap:8px"><span class="small muted" id="notifst">${esc(notifPermText())}</span>${granted || !('Notification' in window) ? '' : `<button class="btn ghost sm" type="button" data-act="notifPerm">${ic('bell', 'sm')}${esc(t('enableNotif'))}</button>`}</div>
    ${ck('on', t('nfOn'))}
    <fieldset class="nfset" ${nf.on ? '' : 'disabled'}>
      <h3>${esc(t('nfSound'))}</h3>
      ${ck('sound', t('nfSoundOn'), t('nfSoundHint'))}
      <div class="row" style="gap:8px;align-items:end">${fld(t('nfTone'), sel('tone', ['chime', 'bell', 'pop', 'harp'].map(k => [k, t('tone_' + k)]), nf.tone))}<button class="btn ghost" type="button" data-act="notifTest">${ic('bell', 'sm')}${esc(t('nfTest'))}</button></div>
      ${ck('vibrate', t('nfVibrate'), t('nfVibrateHint'))}
      <h3>${esc(t('nfWhat'))}</h3>
      ${ck('appt', t('nfAppt', { d: leadTxt(nf.lead) }))}
      ${ck('confirm', t('nfConfirm', { h: pad(p.remindHour) + ':00' }))}
      ${ck('personal', t('nfPersonal'))}
      ${ck('acc', t('nfAcc'))}
      <h3>${esc(t('nfWhen'))}</h3>
      <div class="fgrid">${fld(t('nfLead'), sel('lead', [15, 30, 60, 120].map(m => [m, leadTxt(m)]), nf.lead))}${fld(t('remindHour'), sel('remindHour', [6, 7, 8, 9, 10, 12, 15, 17, 19, 20].map(h => [h, pad(h) + ':00']), p.remindHour))}</div>
      ${ck('quiet', t('nfQuiet'), t('nfQuietHint'))}
      ${nf.quiet ? `<div class="fgrid">${fld(t('nfFrom'), sel('qFrom', hrs, nf.qFrom))}${fld(t('nfTo'), sel('qTo', hrs, nf.qTo))}</div>` : ''}
    </fieldset>
    <p class="small muted">${esc(t('notifHint'))}</p>
  </section>`;
}
function vPrefs() {
  const p = prefs();
  const tplLang = S.ui.tplLang || p.waLang;
  return `<div class="grid2">
  <div class="stack">
    <section class="card stack"><h2>${esc(t('profile'))}</h2>
      <div class="fgrid">${fld(t('yourName'), inp('pf_name', p.name, `placeholder="${esc(t('namePh'))}"`))}${fld('NIM', inp('pf_nim', p.nim))}
      ${fld(t('institution'), inp('pf_inst', p.inst, `placeholder="${esc(t('instPh'))}"`), 'full')}${fld(t('yourPhone'), inp('pf_phone', p.phone, 'type="tel" placeholder="08…"'), 'full')}</div>
      <button class="btn" type="button" data-act="saveProfile">${esc(t('save'))}</button></section>
    <section class="card stack"><h2>${esc(t('language'))}</h2>
      ${segHtml('pf_lang', [['id', 'Bahasa Indonesia'], ['en', 'English']], S.lang)}
      ${fld(t('waLang'), `<select id="pf_walang">${opt('id', 'Bahasa Indonesia', p.waLang)}${opt('en', 'English', p.waLang)}</select>`)}</section>
    <section class="card stack"><h2>${esc(t('apptDefaults'))}</h2>
      ${fld(t('defaultLoc'), inp('pf_loc', p.loc, `placeholder="${esc(t('locPh'))}"`))}
      ${fld(t('defaultBring'), inp('pf_bring', p.bring.join(', '), `placeholder="${esc(BRING[S.lang].join(', '))}"`))}
      <label class="check"><input type="checkbox" id="pf_initials" ${p.initialsInCal ? 'checked' : ''}>${esc(t('initialsInCal'))}</label>
      <label class="check"><input type="checkbox" id="pf_privacy" ${p.privacy ? 'checked' : ''}>${esc(t('privacyDefault'))}</label>
      <button class="btn" type="button" data-act="savePrefs">${esc(t('save'))}</button>
    </section>
    ${notifCard(p)}
  </div>
  <div class="stack">
    <section class="card stack"><h2>${esc(t('waTemplates'))}</h2><p class="small muted">${esc(t('tplHint'))}</p>
      ${segHtml('tpl_lang', [['id', 'ID'], ['en', 'EN']], tplLang)}
      ${TPL_KEYS.map(k => `<label class="f"><span>${esc(t('tpl_' + k))}</span><textarea id="tpl_${k}" style="min-height:150px">${esc(tplText(k, tplLang))}</textarea></label><div class="row"><button class="link" type="button" data-act="tplReset" data-v="${k}">${esc(t('resetDefault'))}</button></div>`).join('')}
      <button class="btn" type="button" data-act="saveTpl">${esc(t('saveTemplates'))}</button></section>
    <section class="card stack"><h2>${esc(t('data'))}</h2>
      <div class="alert info">${ic(Store.mode === 'cloud' ? 'cloud' : 'alert', 'sm')}<span>${esc(Store.mode === 'cloud' ? t('cloudInfo') : window.claude ? t('localInfo') : t('appInfo'))}</span></div>
      <div class="row wrap"><button class="btn ghost" type="button" data-act="exportJson">${ic('download', 'sm')}${esc(t('backup'))}</button><label class="btn ghost" style="cursor:pointer">${ic('upload', 'sm')}${esc(t('restore'))}<input type="file" id="importfile" accept="application/json,.json" hidden></label></div>
      ${Store.mode === 'cloud' && hasLocalData() ? `<button class="btn ghost" type="button" data-act="migrate">${ic('cloud', 'sm')}${esc(t('migrate'))}</button>` : ''}
      <div class="row wrap">${hasSample() ? `<button class="btn line" type="button" data-act="clearSample">${esc(t('removeSample'))}</button>` : `<button class="btn line" type="button" data-act="addSample">${esc(t('addSample'))}</button>`}<button class="btn danger" type="button" data-act="wipe">${ic('trash', 'sm')}${esc(t('wipe'))}</button></div>
      <p class="small muted">${esc(t('privacyNote'))}</p>
      ${window.claude ? '<claude-share></claude-share>' : ''}
    </section>
    ${typeof syncSection === 'function' ? syncSection() : ''}
    <section class="card stack" id="install"><h2>${esc(t('installTitle'))}</h2>
      ${isInstalled() ? `<div class="alert info">${ic('check', 'sm')}<span>${esc(t('installed'))}</span></div>` : `<ol class="steps">${t(window.claude ? 'installClaude' : 'installApp').split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ol>`}
    </section>
    <section class="card stack"><h2>${esc(t('about'))}</h2><p class="small muted">${esc(t('aboutText'))}</p></section>
  </div></div>`;
}
function isInstalled() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
function hasLocalData() { return COLS.some(c => Object.keys(lsGet(LSK + c, {})).length); }

const VIEWS = { home: vHome, progress: vProgress, patients: vPatients, calendar: vCalendar, notes: vNotes, library: vLibrary, tools: vTools, prefs: vPrefs };
