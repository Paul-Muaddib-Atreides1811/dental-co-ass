'use strict';
/* ============ Boot, routing, render loop, events, reminders ============ */

const ROUTES = NAV.map(n => n.r);
let RQ = 0;
function scheduleRender() { if (RQ) return; RQ = requestAnimationFrame(() => { RQ = 0; render(); }); }
const routeFromHash = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : ''; };

function go(route, anchor) {
  if (!ROUTES.includes(route)) route = 'home';
  S.route = route;
  if (location.hash.slice(1) !== route) location.hash = route;
  render();
  window.scrollTo(0, 0);
  if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ block: 'start' }), 60);
}

function setLang(l) {
  S.lang = l; S.langSet = true;
  lsSet('koasgigi:lang', l);
  document.documentElement.lang = l;
  if (profile() && profile().lang !== l) saveProfile({ lang: l });
  if (S.screen === 'onb') renderOnb(true); else render();
}

/* ---------- screens ---------- */
function allConfirmed() { return Store.mode === 'local' || COLS.every(c => Store.confirmed[c]); }
function render() {
  if (Store.mode === 'loading' || (Store.mode === 'cloud' && !profile() && !allConfirmed())) {
    if (S.screen !== 'boot' || S.bootSlow !== Store.slow) renderBoot();
    if (Store.slow && window.splashReady) window.splashReady();
    return;
  }
  if (window.splashReady) window.splashReady();
  if (!profile()) { if (S.screen !== 'onb') renderOnb(); return; }
  if (!S.langSet && profile().lang) { S.lang = profile().lang; S.langSet = true; document.documentElement.lang = S.lang; }
  if (S.screen !== 'app') buildShell();
  const ae = document.activeElement;
  const view = $('#view');
  const keep = ae && ae.id && view.contains(ae) ? { id: ae.id, s: ae.selectionStart, e: ae.selectionEnd } : null;
  renderSide(); renderNav(); renderTop();
  view.className = S.ui.privacy ? 'blur' : '';
  view.innerHTML = (VIEWS[S.route] || vHome)();
  bindView(view);
  if (keep) {
    const el = document.getElementById(keep.id);
    if (el) { el.focus({ preventScroll: true }); try { if (keep.s != null) el.setSelectionRange(keep.s, keep.e); } catch (e) { /* not a text field */ } }
  }
  if (S.pendingModal) restoreModal();
}
function buildShell() {
  S.screen = 'app';
  if (S.ui.privacy == null || !S.privInit) { S.ui.privacy = S.ui.privacy || prefs().privacy; S.privInit = true; }
  $('#root').innerHTML = `<div id="app"><aside id="side" aria-label="${esc(t('menu'))}"></aside><main id="main"><header id="top"></header><div id="view"></div></main></div>
    <nav id="nav" aria-label="${esc(t('menu'))}"></nav>
    <button id="fab" type="button" data-act="quickAdd" aria-label="${esc(t('quickAdd'))}">${ic('plus')}</button>`;
  setTimeout(checkReminders, 1500);
}
function renderBoot() {
  S.screen = 'boot'; S.bootSlow = Store.slow;
  $('#root').innerHTML = `<div id="boot"><div class="stack" style="justify-items:center"><img class="brandimg big" src="icons/icon-192.png" alt=""><h2>Dental co-ass</h2>
    <p class="muted">${esc(Store.slow ? t('bootSlow') : t('booting'))}</p>
    ${Store.slow ? `<button class="btn ghost" type="button" id="bootlocal">${esc(t('useLocal'))}</button>` : ''}</div></div>`;
  $('#bootlocal')?.addEventListener('click', () => { Store.note = 'chosen'; startLocal(); });
}
function renderOnb(keepVals) {
  const prev = keepVals ? { n: val('ob_name'), i: val('ob_inst'), tpl: S.obTpl, s: val('ob_sample') } : { n: '', i: '', tpl: true, s: false };
  S.screen = 'onb';
  S.obTpl = prev.tpl;
  $('#root').innerHTML = `<div class="onb">
    <section class="hero"><div class="hi"><div><h1>${esc(t('welcome'))}</h1><p class="sub">${esc(t('welcomeSub'))}</p></div><button class="mascbtn" type="button" data-act="dance" aria-label="${esc(t('danceLabel'))}">${mascot('masc')}</button></div></section>
    <div class="card stack">
      ${segHtml('ob_lang', [['id', 'Bahasa Indonesia'], ['en', 'English']], S.lang)}
      ${fld(t('yourName'), inp('ob_name', prev.n, `placeholder="${esc(t('namePh'))}" autocomplete="name"`))}
      ${fld(t('institution'), inp('ob_inst', prev.i, `placeholder="${esc(t('instPh'))}"`))}
      <div class="stack" style="gap:8px"><b>${esc(t('setupReq'))}</b>
      <div class="tpl" id="ob_tpl">
        <button type="button" data-v="1" class="${S.obTpl ? 'on' : ''}">${blob(0, 'pink', 'happy', 'blob" style="width:44px;height:44px')}<span><b>${esc(t('tplStd'))}</b><small>${esc(t('tplStdSub'))}</small></span></button>
        <button type="button" data-v="0" class="${S.obTpl ? '' : 'on'}">${blob(4, 'blue', 'ok', 'blob" style="width:44px;height:44px')}<span><b>${esc(t('tplBlank'))}</b><small>${esc(t('tplBlankSub'))}</small></span></button>
      </div></div>
      <label class="check"><input type="checkbox" id="ob_sample" ${prev.s ? 'checked' : ''}>${esc(t('withSample'))}</label>
      <button class="btn block" type="button" id="ob_go">${esc(t('start'))}</button>
      ${typeof syncOnbButton === 'function' ? syncOnbButton() : ''}
      ${Store.mode === 'cloud' && hasLocalData() ? `<button class="btn ghost block" type="button" id="ob_mig">${ic('cloud', 'sm')}${esc(t('migrate'))}</button>` : ''}
    </div>
    <p class="small muted">${esc(Store.mode === 'cloud' ? t('cloudInfo') : t('localInfo'))}</p>
    <p class="small muted">${esc(t('onbNote'))}</p>
  </div>`;
  bindSeg($('#root'), 'ob_lang', v => setLang(v));
  $('#ob_tpl').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.obTpl = b.dataset.v === '1'; $$('#ob_tpl button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#ob_mig')?.addEventListener('click', async () => { await migrateLocal(); });
  $('#ob_go').addEventListener('click', () => {
    const name = val('ob_name');
    if (!name) { toast(t('nameRequired')); $('#ob_name').focus(); return; }
    const sample = val('ob_sample');
    if (!saveProfile({ name, inst: val('ob_inst'), lang: S.lang, bring: BRING[S.lang].slice(0, 2), waLang: 'id', remindHour: 9, initialsInCal: true })) return;
    S.langSet = true;
    createDepts(S.obTpl);
    if (sample) addSample();
    render();
    window.scrollTo(0, 0);
  });
}

/* ---------- view bindings ---------- */
function bindView(v) {
  bindOdo(v);
  bindSeg(v, 'reqtab', x => { S.ui.reqTab = x; render(); });
  bindSeg(v, 'pf_lang', x => setLang(x));
  bindSeg(v, 'tpl_lang', x => { S.ui.tplLang = x; render(); });
  const fab = $('#fab');
  if (fab) fab.hidden = S.route === 'prefs';
}

/* ---------- actions ---------- */
const ACT = {
  lang: () => setLang(S.lang === 'id' ? 'en' : 'id'),
  privacy: () => { S.ui.privacy = !S.ui.privacy; render(); },
  reminders: () => remindersPanel(),
  more: () => moreSheet(),
  inboxClear: () => { lsSet(INBOX, []); renderTop(); closeModal(); remindersPanel(); },
  notifPrefs: () => { closeModal(); go('prefs'); },
  notifTest: () => notify([{ title: t('nfTestTitle'), body: t('nfTestBody') }], true),
  changelog: () => openModal({ title: t('whatsNew'), body: `<ol class="clog">${CHANGELOG.map(([v, id, en], i) => `<li><b>v${v}</b>${i ? '' : ` <span class="tag">${esc(t('latest'))}</span>`}<p>${esc(S.lang === 'id' ? id : en)}</p></li>`).join('')}</ol>` }),
  quickAdd: () => quickAdd(),
  newAppt: el => FORMS.appt({ pt: el.dataset.pt || '', date: el.dataset.date || '' }),
  apptMenu: el => apptMenu(el.dataset.id),
  goLogs: el => { S.ui.reqTab = 'logbook'; S.ui.logStatus = el.dataset.v || ''; go('progress'); },
  openDept: el => { S.ui.reqTab = 'progress'; S.ui.collapsed[el.dataset.id] = false; go('progress', 'dept-' + el.dataset.id); },
  clearSample: async () => { if (await ask(t('removeSampleQ'), { ok: t('removeSample'), danger: true })) removeSample(); },
  addSample: () => { addSample(); toast(t('sampleAdded')); },
  findPt: el => { S.ui.ptTag = 'r:' + el.dataset.req; S.ui.ptStatus = ''; S.ui.ptQ = ''; S.ui.patientId = null; go('patients'); },
  editLog: el => FORMS.log({ id: el.dataset.id }),
  cycleLog: el => cycleLog(el.dataset.id),
  newLog: el => FORMS.log({ dept: el.dataset.dept || '', req: el.dataset.req || '', pt: el.dataset.pt || '' }),
  newDept: () => FORMS.dept({}),
  editDept: el => FORMS.dept({ id: el.dataset.id }),
  useTpl: () => { createDepts(true); scheduleRender(); },
  toggleDept: el => { S.ui.collapsed[el.dataset.id] = S.ui.collapsed[el.dataset.id] === false; render(); },
  dance: el => {
    const m = el.querySelector('.mascot');
    m.classList.remove('dance'); void m.getBoundingClientRect(); // restart the dance on every tap
    m.classList.add('dance');
    m.onanimationend = e => { if (e.target.classList.contains('mbody')) m.classList.remove('dance'); };
  },
  ptMore: el => {
    const id = el.dataset.id;
    const row = (act, attr, icon, label) => `<button type="button" data-act="${act}" ${attr}="${esc(id)}"><span class="ico">${ic(icon)}</span><span>${esc(label)}</span></button>`;
    openModal({ title: t('more'), body: `<div class="sheetlist">${row('newVisit', 'data-pt', 'clip', t('logVisit'))}${row('newLog', 'data-pt', 'checks', t('toLogbook'))}${row('ptExport', 'data-id', 'download', t('exportBtn'))}${row('editPt', 'data-id', 'edit', t('edit'))}</div>` });
  },
  logStatus: el => { S.ui.logStatus = el.dataset.v; render(); },
  recapCsv: () => saveFile(`rekap-logbook-${today()}.csv`, csvOf(recapTable()), 'text/csv'),
  recapCopy: () => copyText(tsvOf(recapTable())),
  newPt: () => FORMS.patient({}),
  openPt: el => { S.ui.patientId = el.dataset.id; S.ui.ptTab = 'sum'; render(); if (!matchMedia(SPLIT_MQ).matches) window.scrollTo(0, 0); },
  closePt: () => { S.ui.patientId = null; render(); },
  editPt: el => FORMS.patient({ id: el.dataset.id }),
  ptStatus: el => { S.ui.ptStatus = el.dataset.v; render(); },
  ptTab: el => { S.ui.ptTab = el.dataset.v; render(); },
  filterTag: el => { S.ui.ptTag = el.dataset.v; S.ui.patientId = null; render(); },
  waSheet: el => FORMS.wa({ pt: el.dataset.id }),
  ptExport: el => FORMS.ptExport({ id: el.dataset.id }),
  newVisit: el => FORMS.visit({ pt: el.dataset.pt }),
  editVisit: el => FORMS.visit({ pt: el.dataset.pt, id: el.dataset.id }),
  planToggle: el => {
    const p = clone(ptOf(S.ui.patientId)); if (!p) return;
    const it = p.plan[+el.dataset.i]; if (!it) return;
    it.done = !it.done;
    if (put('patients', p) && it.done) toast(t('planDoneQ'), { label: t('toLogbook'), fn: () => FORMS.log({ pt: p.id, req: it.reqId, tooth: it.tooth }) });
  },
  planMove: el => {
    const p = clone(ptOf(S.ui.patientId)); const i = +el.dataset.i;
    if (!p || i < 1) return;
    [p.plan[i - 1], p.plan[i]] = [p.plan[i], p.plan[i - 1]];
    put('patients', p);
  },
  planDel: el => {
    const before = ptOf(S.ui.patientId); if (!before) return;
    const p = clone(before); p.plan.splice(+el.dataset.i, 1); putUndo('patients', before, p);
  },
  planAdd: () => {
    const proc = val('pl_proc');
    if (!proc) { toast(t('procRequired')); return; }
    const p = clone(ptOf(S.ui.patientId)); if (!p) return;
    const reqId = val('pl_req');
    p.plan = [...(p.plan || []), { id: uid(), tooth: val('pl_tooth'), proc, reqId, done: false }];
    if (reqId && !(p.tags || []).includes('r:' + reqId)) p.tags = [...(p.tags || []), 'r:' + reqId];
    put('patients', p);
  },
  compare: el => comparePhotos(el.dataset.pt),
  viewPhoto: el => viewPhoto(el.dataset.pt, el.dataset.id),
  calDay: el => { S.ui.calDay = el.dataset.v; S.ui.calMonth = el.dataset.v.slice(0, 7); render(); },
  calNav: el => { const [y, m] = S.ui.calMonth.split('-').map(Number); S.ui.calMonth = ymd(new Date(y, m - 1 + Number(el.dataset.v), 1)).slice(0, 7); render(); },
  calToday: () => { S.ui.calDay = today(); S.ui.calMonth = today().slice(0, 7); render(); },
  icsAll: () => FORMS.calSync({}),
  calSync: () => FORMS.calSync({}),
  newNote: () => FORMS.note({}),
  openNote: el => FORMS.note({ id: el.dataset.id }),
  noteCat: el => { S.ui.noteCat = el.dataset.v; render(); },
  refCat: el => { S.ui.refCat = el.dataset.v; render(); },
  askAi: () => askAi(),
  ohisReset: () => { S.ui.tools.ohis = {}; render(); },
  screenClear: () => { S.ui.screenOdo = {}; render(); },
  screenSave: () => screenSave(),
  saveProfile: () => { if (saveProfile({ name: val('pf_name'), nim: val('pf_nim'), inst: val('pf_inst'), phone: val('pf_phone') })) toast(t('saved')); },
  savePrefs: () => {
    if (saveProfile({ waLang: val('pf_walang'), loc: val('pf_loc'), bring: val('pf_bring').split(',').map(s => s.trim()).filter(Boolean), initialsInCal: val('pf_initials'), privacy: val('pf_privacy') })) toast(t('saved'));
  },
  notifPerm: async () => {
    const st = $$('#notifst').pop();
    const say = m => { if (st) st.textContent = m; else toast(m); };
    if (!('Notification' in window)) { say(t('notifNo')); return; }
    try { const r = await Notification.requestPermission(); say(r === 'granted' ? t('notifOn') : t('notifBlocked')); if (S.route === 'prefs') render(); }
    catch (e) { say(t('notifBlocked')); }
  },
  saveTpl: () => {
    const lang = segVal(document, 'tpl_lang') || prefs().waLang;
    const tpl = { ...prefs().tpl };
    for (const k of TPL_KEYS) {
      const v = $('#tpl_' + k)?.value ?? '';
      if (!v.trim() || v === WA_TPL[lang][k]) delete tpl[lang + ':' + k]; else tpl[lang + ':' + k] = v;
    }
    if (saveProfile({ tpl })) toast(t('saved'));
  },
  tplReset: el => { const lang = segVal(document, 'tpl_lang') || prefs().waLang; const ta = $('#tpl_' + el.dataset.v); if (ta) ta.value = WA_TPL[lang][el.dataset.v]; },
  exportJson: () => exportJson(),
  migrate: () => migrateLocal(),
  wipe: () => wipeAll(),
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); if (g.closest('#modal')) closeModal(); go(g.dataset.go); return; }
  if (e.target.closest('a[href]')) return;
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const fn = ACT[a.dataset.act];
  if (fn) { if (a.dataset.act === 'cycleLog') e.stopPropagation(); fn(a, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#ask').classList.contains('open')) return;
    if (MOD || $('#modal').classList.contains('open')) closeModal();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  const el = e.target, id = el.id;
  if (!id) return;
  if (id === 'logq') { S.ui.logQ = el.value; render(); }
  else if (id === 'ptq') { S.ui.ptQ = el.value; render(); }
  else if (id === 'noteq') { S.ui.noteQ = el.value; render(); }
  else if (id === 'refq') { S.ui.refQ = el.value; render(); }
  else if (id === 'aiq') S.ui.aiQ = el.value;
  else if (S.route === 'tools' && el.closest('#view') && el.type !== 'checkbox' && el.tagName !== 'SELECT') updateTool(id);
});
document.addEventListener('change', e => {
  const el = e.target, id = el.id;
  if (id === 'logdept') { S.ui.logDept = el.value; render(); }
  else if (id === 'pttag') { S.ui.ptTag = el.value; render(); }
  else if (id === 'recapall') { S.ui.recapAll = el.checked; render(); }
  else if (id === 'phfile') { const f = el.files && el.files[0]; el.value = ''; if (f && S.ui.patientId) photoEditor(f, S.ui.patientId); }
  else if (el.dataset.nf) saveNotif(el);
  else if (id === 'importfile') { const f = el.files && el.files[0]; el.value = ''; if (f) importJson(f); }
  else if (S.route === 'tools' && el.closest('#view') && (el.type === 'checkbox' || el.tagName === 'SELECT')) updateTool(id);
});
window.addEventListener('hashchange', () => { const r = routeFromHash(); if (r && r !== S.route) go(r); });
matchMedia(SPLIT_MQ).addEventListener?.('change', () => { if (S.route === 'patients') render(); });
addEventListener('claude:export', e => {
  try {
    if (S.route === 'progress' && S.ui.reqTab === 'logbook') {
      e.detail.setRows('#loglist', filteredLogs().map(l => ({ [t('date')]: l.date, [t('department')]: deptOf(l.deptId)?.name || '', [t('requirement')]: reqName(l.reqId), [t('patient')]: l.patient || '', [t('tooth')]: l.tooth || '', [t('diagnosis')]: l.dx || '', [t('treatment')]: l.tx || '', DPJP: l.dpjp || '', [t('status')]: stLabel(l.status), [t('stage')]: l.stage || '' })));
    }
  } catch (err) { /* export not offered */ }
});

/* ---------- reminders ---------- */
/* notification inbox: this device only, newest first, last 14 days (at most 60) */
const INBOX = 'koasgigi:inbox';
const inbox = () => lsGet(INBOX, []);
function inboxAdd(list) {
  const cut = Date.now() - 14 * 864e5;
  lsSet(INBOX, [...list.map(m => ({ t: m.title, b: m.body || '', at: Date.now(), read: false })), ...inbox()].filter(m => m.at > cut).slice(0, 60));
}
const inboxUnread = () => inbox().filter(m => !m.read).length;
function saveNotif(el) {
  const k = el.dataset.nf;
  const v = el.type === 'checkbox' ? el.checked : k === 'tone' ? el.value : num(el.value);
  if (!saveProfile(k === 'remindHour' ? { remindHour: v } : { notif: { ...prefs().notif, [k]: v } })) return;
  if (k === 'tone' || (k === 'sound' && v)) playTone(prefs().notif.tone);
}
/* notification tones drawn with Web Audio, so no sound files ship with the app: [frequency Hz, start s, length s] */
const TONES = {
  chime: [[880, 0, .45], [1318.5, .13, .7]],
  bell: [[784, 0, 1.3], [1568, 0, .5], [2352, 0, .25]],
  pop: [[620, 0, .12], [930, .09, .18]],
  harp: [[523.3, 0, .6], [659.3, .11, .6], [784, .22, .6], [1046.5, .33, .9]],
};
let AC = null;
function audioCtx() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; }
  return AC;
}
// iPhone only lets a page make sound after a tap, and pauses audio in the background: wake it on every tap
addEventListener('pointerdown', () => { if (S.screen === 'app' && prefs().notif.sound) audioCtx(); }, { passive: true });
function playTone(name) {
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + .02;
  for (const [f, at, d] of TONES[name] || TONES.chime) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(.22, t0 + at + .015);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d);
    o.connect(g); g.connect(ac.destination);
    o.start(t0 + at); o.stop(t0 + at + d + .05);
  }
}
/* test: ignore the on switch and quiet hours, so the test always shows what a reminder looks and sounds like */
function notify(list, test) {
  if (!list.length) return;
  const nf = prefs().notif;
  if (!nf.on && !test) return;
  inboxAdd(list);
  renderTop();
  $('#top [data-act="reminders"]')?.classList.add('shake');
  if (test) toast(t('nfTestSent'), { label: t('view'), fn: remindersPanel });
  if (!test && nf.quiet && inQuiet(new Date().getHours(), nf.qFrom, nf.qTo)) return;
  if (nf.sound) playTone(nf.tone);
  if (nf.vibrate && navigator.vibrate) navigator.vibrate([120, 80, 120]);
  systemNotify(list.slice(0, 3), nf);
}
async function systemNotify(list, nf) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    // installed app (iPhone/iPad home screen) must notify through its service worker
    let reg = null;
    try { reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null; } catch (e) { reg = null; }
    for (const m of list) {
      const o = { body: m.body, icon: 'icons/icon-192.png', tag: m.title, silent: !nf.sound, vibrate: nf.vibrate ? [120, 80, 120] : [] };
      if (reg) await reg.showNotification(m.title, o);
      else new Notification(m.title, o);
    }
  } catch (e) { /* not allowed here: the in-app reminder already showed */ }
}
function checkReminders() {
  if (S.screen !== 'app') return;
  const seen = lsGet('koasgigi:seen', {});
  const now = new Date();
  const hour = prefs().remindHour, nf = prefs().notif;
  let changed = false;
  const out = [];
  for (const a of appts()) {
    if (a.status !== 'sched' && a.status !== 'conf') continue;
    const [s] = apptRange(a);
    if (s < now) continue;
    const nm = apptName(a), mine = a.type === 'personal';
    if ((!a.rem || a.rem.d1 !== false) && (mine ? nf.personal : nf.confirm)) {
      const trig = dtOf(addDays(a.date, -1)); trig.setHours(hour, 0, 0, 0);
      const key = `${a.id}:d1:${a.date}`;
      if (now >= trig && now < dtOf(a.date) && !seen[key]) {
        seen[key] = Date.now(); changed = true;
        out.push({ title: a.type === 'personal' ? t('remEventTomorrow', { n: nm }) : t('remConfirm', { n: nm }), body: `${a.time || ''} ${a.proc || a.title || ''}`.trim() });
      }
    }
    if ((!a.rem || a.rem.h1 !== false) && (mine ? nf.personal : nf.appt)) {
      const key = `${a.id}:h1:${a.date}${a.time}`;
      if (now >= new Date(s.getTime() - nf.lead * 60e3) && !seen[key]) {
        seen[key] = Date.now(); changed = true;
        out.push({ title: t('remSoon', { d: leadTxt(nf.lead), n: nm, t: a.time || '' }), body: a.loc || '' });
      }
    }
  }
  const accKey = 'acc:' + today();
  if (nf.acc && now.getHours() >= hour && !seen[accKey]) {
    const n = logs().filter(l => l.status === 'pending' && daysAgo(l.date) > 7).length;
    seen[accKey] = Date.now(); changed = true;
    if (n) out.push({ title: t('remAcc', { n }), body: '' });
  }
  if (changed) {
    const cut = Date.now() - 30 * 864e5;
    for (const k of Object.keys(seen)) if (seen[k] < cut) delete seen[k];
    lsSet('koasgigi:seen', seen);
    renderTop();
  }
  notify(out);
}
setInterval(checkReminders, 60000);
setInterval(() => { if (S.screen === 'app' && S.lastDay !== today()) { S.lastDay = today(); render(); } }, 60000);

/* ---------- reload-safe state ---------- */
function collectModalValues() {
  const o = {};
  $$('#modal .mb input, #modal .mb textarea, #modal .mb select').forEach(e => { if (e.id && e.type !== 'file') o[e.id] = e.type === 'checkbox' ? e.checked : e.value; });
  return o;
}
function restoreModal() {
  const m = S.pendingModal; S.pendingModal = null;
  if (!m || !FORMS[m.kind]) return;
  try {
    FORMS[m.kind](m.args || {});
    for (const [id, v] of Object.entries(m.values || {})) {
      const el = document.querySelector('#modal #' + CSS.escape(id));
      if (!el) continue;
      if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
    }
  } catch (e) { closeModal(); }
}
function start(data) {
  data = data || {};
  if (data.ui) { const tools = { ...S.ui.tools, ...(data.ui.tools || {}) }; Object.assign(S.ui, data.ui); S.ui.tools = tools; }
  if (data.modal) S.pendingModal = data.modal;
  S.lang = lsGet('koasgigi:lang', null) || ((navigator.language || 'id').toLowerCase().startsWith('en') ? 'en' : 'id');
  document.documentElement.lang = S.lang;
  S.route = routeFromHash() || data.route || 'home';
  S.lastDay = today();
  const H = window.claude && window.claude.hot;
  if (H && H.snapshot) H.snapshot(() => JSON.parse(JSON.stringify({ ui: S.ui, route: S.route, modal: MOD && MOD.kind ? { kind: MOD.kind, args: MOD.args || {}, values: collectModalValues() } : null })));
  render();
  initStore().then(() => {
    if (window.claude && window.claude.use) window.claude.use('sample').then(s => { S.aiOK = !!s; if (S.route === 'library') scheduleRender(); }).catch(() => {});
  });
}
{
  const H = window.claude && window.claude.hot;
  if (H && H.ready) H.ready(start); else start((H && H.data) || {});
}
