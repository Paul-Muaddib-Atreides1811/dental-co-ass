/* Phone calendar hand-off. iPhone and iPad only show this app's notifications while it is open,
   so upcoming appointments go to the built-in Calendar with their own alarms, which ring while the app is closed.
   This device remembers what it already sent, so only new, changed or cancelled appointments go again. */
'use strict';

const CAL_KEY = 'koasgigi:calsent';
const CAL_OK = (() => { try { localStorage.setItem('koasgigi:t', '1'); localStorage.removeItem('koasgigi:t'); return true; } catch (e) { return false; } })();
const calNeeds = () => (CAL_OK ? calState().n : 0);
function calSent() { try { return JSON.parse(localStorage.getItem(CAL_KEY)) || {}; } catch (e) { return {}; } }
function calStore(m) { try { localStorage.setItem(CAL_KEY, JSON.stringify(m)); } catch (e) { /* storage full: next export resends */ } }
const calLive = a => a && a.date >= today() && (a.status === 'sched' || a.status === 'conf');
function calSig(a) {
  const pr = prefs();
  return JSON.stringify([a.date, a.time || '', num(a.dur) || 60, apptSummary(a), a.loc || '', !a.rem || a.rem.d1 !== false, !a.rem || a.rem.h1 !== false, pr.remindHour ?? 9, !!pr.initialsInCal, pr.notif.lead]);
}
function calState() {
  const sent = calSent(), now = today();
  const add = [], upd = [], gone = [];
  for (const a of appts()) {
    const s = sent[a.id];
    if (calLive(a)) { if (!s || s.x) add.push(a); else if (s.sig !== calSig(a)) upd.push(a); }
    else if (s && !s.x && s.date >= now && a.status === 'cancel') gone.push(a.id);
  }
  for (const [id, s] of Object.entries(sent)) if (!S.data.appts[id] && !s.x && s.date >= now) gone.push(id);
  const sentLive = appts().filter(a => calLive(a) && sent[a.id] && !sent[a.id].x).length;
  return { add, upd, gone, n: add.length + upd.length + gone.length, sentLive };
}

// mode: 'pending' (new, changed, cancelled), 'all' (every upcoming appointment again) or an appointment id
function calBuild(mode) {
  const sent = calSent();
  const st = calState();
  let live, gone;
  if (mode === 'all') { live = sortBy(appts().filter(calLive), a => a.date + (a.time || '')); gone = st.gone; }
  else if (mode === 'pending') { live = [...st.add, ...st.upd]; gone = st.gone; }
  else { const a = S.data.appts[mode]; live = a ? [a] : []; gone = []; }
  const seq = {}, cancel = [];
  for (const a of live) { const s = sent[a.id]; seq[a.id] = !s ? 0 : s.sig !== calSig(a) || s.x ? (s.seq || 0) + 1 : s.seq || 0; }
  for (const id of gone) { const s = sent[id]; cancel.push({ id, date: s.date, time: s.time, dur: s.dur, sum: s.sum, seq: (s.seq || 0) + 1 }); }
  const ics = buildIcs(live, { seq, cancel });
  const commit = () => {
    const m = calSent();
    for (const a of live) m[a.id] = { sig: calSig(a), seq: seq[a.id], date: a.date, time: a.time || '', dur: num(a.dur) || 60, sum: apptSummary(a) };
    for (const c of cancel) m[c.id] = { ...m[c.id], seq: c.seq, x: 1 };
    const old = addDays(today(), -7);
    for (const [id, s] of Object.entries(m)) if (!s.date || s.date < old) delete m[id];
    calStore(m);
    scheduleRender();
  };
  return { ics, count: live.length + cancel.length, commit };
}

const calFileName = () => `dental-co-ass-jadwal-${today()}-${Date.now().toString(36).slice(-4)}.ics`;
// Opens the calendar file the way the device handles best. In the installed app the file is served by the
// app's own offline worker, so Safari can hand it straight to Calendar ("Add All") without leaving the app.
async function calOpen(ics) {
  const name = calFileName();
  if (!window.claude && 'caches' in window && navigator.serviceWorker && navigator.serviceWorker.controller) {
    try {
      const url = new URL('cal/' + name, location.href).href;
      const c = await caches.open('dental-co-ass-cal');
      for (const k of await c.keys()) await c.delete(k);
      await c.put(url, new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"` } }));
      const a = document.createElement('a');
      a.href = url;
      document.body.appendChild(a); a.click(); a.remove();
      return;
    } catch (e) { /* fall back to a plain file */ }
  }
  await saveFile(name, ics, 'text/calendar');
}
const calFile = ics => saveFile(calFileName(), ics, 'text/calendar');

FORMS.calSync = function calSyncSheet(args = {}) {
  const st = calState();
  const pr = prefs();
  const mode = args.id ? args.id : st.n ? 'pending' : 'all';
  const one = args.id ? S.data.appts[args.id] : null;
  const allN = appts().filter(calLive).length;
  if (!one && !st.n && !allN) { toast(t('noUpcoming')); return; }
  const chips = one ? `<div class="card flat"><b>${esc(apptName(one))}</b><div class="small muted">${esc(fmtLong(one.date))} ${esc(one.time || '')}</div></div>`
    : st.n ? `<div class="row wrap">${st.add.length ? `<span class="st pri">${esc(t('calNew', { n: st.add.length }))}</span>` : ''}${st.upd.length ? `<span class="st pending">${esc(t('calChanged', { n: st.upd.length }))}</span>` : ''}${st.gone.length ? `<span class="st bad">${esc(t('calGone', { n: st.gone.length }))}</span>` : ''}</div>`
    : `<div class="alert info">${ic('check', 'sm')}<span>${esc(t('calAllSent'))}</span></div>`;
  const dlg = openModal({
    title: t('calTitle'),
    body: `<div class="stack">
      <p>${esc(t('calWhy', { h: pad(num(pr.remindHour ?? 9)) + ':00', d: leadTxt(pr.notif.lead) }))}</p>
      ${chips}
      <div class="alert ${pr.initialsInCal ? 'info' : 'warn'}">${ic(pr.initialsInCal ? 'eyeoff' : 'alert', 'sm')}<span>${esc(t(pr.initialsInCal ? 'calPrivOk' : 'calPrivWarn'))}</span></div>
      <div class="stack" style="gap:8px">
        <button class="btn" type="button" id="cs_open">${ic('cal', 'sm')}${esc(one ? t('calAddOne') : st.n ? t('calAddN', { n: st.n }) : t('calResendAll', { n: allN }))}</button>
        <button class="btn line" type="button" id="cs_file">${ic('download', 'sm')}${esc(t('calSaveFile'))}</button>
        ${!one && st.n && st.sentLive ? `<button class="link" type="button" id="cs_all" style="justify-self:start">${esc(t('calResendAll', { n: allN }))}</button>` : ''}
      </div>
      <ol class="steps small">${t('calSteps').split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <p class="small muted">${esc(t('calUpdNote'))}</p>
    </div>`,
  });
  const run = async (how, m) => {
    const b = calBuild(m);
    if (!b.count) { toast(t('noUpcoming')); return; }
    closeModal();
    try { await (how === 'file' ? calFile(b.ics) : calOpen(b.ics)); b.commit(); toast(t('calDone', { n: b.count })); }
    catch (e) { toast(t('tryAgain')); }
  };
  $('#cs_open', dlg).addEventListener('click', () => run('open', mode));
  $('#cs_file', dlg).addEventListener('click', () => run('file', mode));
  $('#cs_all', dlg)?.addEventListener('click', () => run('open', 'all'));
};

function calNudge() {
  if (!CAL_OK) return '';
  const st = calState();
  if (!st.n) return '';
  return `<div class="alert info calnudge">${ic('bell', 'sm')}<span>${esc(t('calPending', { n: st.n }))}</span><button class="btn sm" type="button" data-act="calSync">${esc(t('calAddShort'))}</button></div>`;
}
function calStatusLine() {
  if (!CAL_OK) return '';
  const st = calState();
  if (st.n) return calNudge();
  if (!st.sentLive) return '';
  return `<p class="small muted row" style="gap:6px">${ic('check', 'sm')}${esc(t('calAllSentShort'))}</p>`;
}
