'use strict';
/* ============ Forms, sheets and actions ============ */

const FORMS = {};

/* ---------- logbook entry ---------- */
FORMS.log = function formLog(args = {}) {
  const ex = args.id && S.data.logs[args.id];
  const l = ex ? clone(ex) : { id: uid(), date: today(), status: 'draft', deptId: args.dept || '', reqId: args.req || '', patientId: args.pt || '', tooth: args.tooth || '' };
  if (!ex && args.pt) { const p = ptOf(args.pt); if (p) { l.patient = p.name; l.rm = p.rm || ''; } }
  if (!ex && l.reqId && !l.deptId) l.deptId = reqOf(l.reqId)?.dept.id || '';
  const ds = depts();
  if (!l.deptId && ds.length) l.deptId = ds[0].id;
  const reqOpts = did => (deptOf(did)?.reqs || []).map(r => opt(r.id, r.name, l.reqId)).join('');
  const dlg = openModal({
    title: ex ? t('editLog') : t('newLog'), kind: 'log', args,
    body: `<div class="fgrid">
      <div class="full">${segHtml('lg_status', STATUS.map(s => [s, stLabel(s)]), l.status)}<p class="small muted" style="margin-top:6px">${esc(t('statusHint'))}</p></div>
      ${fld(t('date'), inp('lg_date', l.date, 'type="date"'))}
      ${fld(t('tooth'), inp('lg_tooth', l.tooth || '', 'placeholder="36"'))}
      ${fld(t('department'), `<select id="lg_dept">${ds.map(d => opt(d.id, d.name, l.deptId)).join('')}</select>`)}
      ${fld(t('requirement'), `<select id="lg_req">${reqOpts(l.deptId)}</select>`)}
      ${fld(t('patientNameInit'), inp('lg_pt', l.patient || '', `list="ptList" placeholder="${esc(t('ptInitPh'))}" autocomplete="off"`))}
      ${fld('No. RM', inp('lg_rm', l.rm || ''))}
      ${fld(t('diagnosisCode'), inp('lg_dx', l.dx || '', `list="icdList" placeholder="K02.1"`), 'full')}
      ${fld(t('treatment'), inp('lg_tx', l.tx || '', `placeholder="${esc(t('txPh'))}"`), 'full')}
      ${dpjpField('lg_dpjp', l.dpjp)}
      ${fld(t('stage'), inp('lg_stage', l.stage || '', `placeholder="${esc(t('stagePh'))}"`), 'full')}
      <div class="full ${l.status === 'acc' ? '' : 'hide'}" id="lg_accwrap">${fld(t('accDate'), inp('lg_acc', l.accDate || today(), 'type="date"'))}</div>
      ${fld(t('notes'), `<textarea id="lg_note">${esc(l.note || '')}</textarea>`, 'full')}
    </div>
    <datalist id="ptList">${patients().map(p => `<option value="${esc(p.name)}">`).join('')}</datalist>
    <datalist id="icdList">${ICD.map(([c, n]) => `<option value="${esc(c + ' ' + L(n))}">`).join('')}</datalist>
`,
    foot: `${ex ? `<button class="btn danger" type="button" id="lg_del">${ic('trash', 'sm')}${esc(t('delete'))}</button>` : ''}<button class="btn" type="button" id="lg_save">${esc(t('save'))}</button>`,
  });
  if (!ds.length) { $('.mb', dlg).insertAdjacentHTML('afterbegin', `<div class="alert warn" style="margin-bottom:12px">${esc(t('noDeptsHint'))}</div>`); }
  bindSeg(dlg, 'lg_status', v => $('#lg_accwrap', dlg).classList.toggle('hide', v !== 'acc'));
  bindDpjp(dlg, 'lg_dpjp');
  $('#lg_dept', dlg).addEventListener('change', e => { $('#lg_req', dlg).innerHTML = reqOpts(e.target.value); });
  $('#lg_pt', dlg).addEventListener('change', e => { const p = patients().find(x => x.name === e.target.value); if (p && !val('lg_rm', dlg)) $('#lg_rm', dlg).value = p.rm || ''; });
  $('#lg_del', dlg)?.addEventListener('click', () => { closeModal(); delUndo('logs', l.id); });
  $('#lg_save', dlg).addEventListener('click', () => {
    const reqId = val('lg_req', dlg);
    if (!reqId) { toast(t('pickReq')); return; }
    const ptName = val('lg_pt', dlg);
    const p = patients().find(x => x.name === ptName);
    const status = segVal(dlg, 'lg_status');
    Object.assign(l, {
      date: val('lg_date', dlg) || today(), deptId: val('lg_dept', dlg), reqId, patient: ptName, patientId: p ? p.id : (l.patientId && ptOf(l.patientId)?.name === ptName ? l.patientId : ''),
      rm: val('lg_rm', dlg), tooth: val('lg_tooth', dlg), dx: val('lg_dx', dlg), tx: val('lg_tx', dlg), dpjp: val('lg_dpjp', dlg), stage: val('lg_stage', dlg),
      status, accDate: status === 'acc' ? (val('lg_acc', dlg) || today()) : '', note: val('lg_note', dlg),
    });
    if (put('logs', l)) { closeModal(); toast(ex ? t('saved') : t('logAdded')); }
  });
};
function cycleLog(id) {
  const l = clone(S.data.logs[id]);
  if (!l) return;
  const i = STATUS.indexOf(l.status);
  l.status = STATUS[(i + 1) % STATUS.length];
  l.accDate = l.status === 'acc' ? today() : '';
  put('logs', l);
  toast(t('statusNow', { s: stLabel(l.status) }));
}

/* ---------- department editor ---------- */
FORMS.dept = function formDept(args = {}) {
  const ex = args.id && S.data.depts[args.id];
  const d = ex ? clone(ex) : { id: uid(), name: '', color: Object.keys(COLORS)[depts().length % 9], order: depts().length, reqs: [] };
  let reqs = (d.reqs || []).map(r => ({ ...r }));
  const rowHtml = (r, i) => `<div class="card flat" style="padding:12px;display:grid;gap:8px" data-i="${i}">
    <div class="row">${inp('rq_n' + i, r.name, `placeholder="${esc(t('reqNamePh'))}" aria-label="${esc(t('requirement'))}"`)}<button class="iconbtn" type="button" data-rdel="${i}" aria-label="${esc(t('delete'))}" style="box-shadow:none">${ic('trash', 'sm')}</button></div>
    <div class="fgrid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${fld(t('target'), inp('rq_t' + i, r.target, 'type="number" min="0" inputmode="numeric"'))}${fld(t('baseDone'), inp('rq_b' + i, r.base || 0, 'type="number" min="0" inputmode="numeric"'))}</div></div>`;
  const dlg = openModal({
    title: ex ? t('editDept') : t('addDept'), kind: 'dept', args,
    body: `<div class="stack">
      ${fld(t('deptName'), inp('dp_name', d.name, `placeholder="${esc(t('deptPh'))}"`))}
      <div class="stack" style="gap:6px"><span class="small muted" style="font-weight:600">${esc(t('color'))}</span><div class="swatches" id="dp_col">${Object.entries(COLORS).map(([k, c]) => `<button type="button" class="sw ${d.color === k ? 'on' : ''}" data-c="${k}" style="background:${c}" aria-label="${k}"></button>`).join('')}</div></div>
      <div class="row between"><h3>${esc(t('requirements'))}</h3><span class="small muted">${esc(t('baseHint'))}</span></div>
      <div class="stack" id="dp_reqs"></div>
      <button class="btn ghost" type="button" id="dp_add">${ic('plus', 'sm')}${esc(t('addReq'))}</button>
      ${ex ? `<div class="row wrap"><button class="btn line sm" type="button" id="dp_up">${ic('up', 'sm')}${esc(t('moveUp'))}</button><button class="btn line sm" type="button" id="dp_down">${ic('down', 'sm')}${esc(t('moveDown'))}</button></div>` : ''}
    </div>`,
    foot: `${ex ? `<button class="btn danger" type="button" id="dp_del">${ic('trash', 'sm')}${esc(t('delete'))}</button>` : ''}<button class="btn" type="button" id="dp_save">${esc(t('save'))}</button>`,
  });
  const read = () => { reqs = reqs.map((r, i) => ({ ...r, name: val('rq_n' + i, dlg), target: num(val('rq_t' + i, dlg)), base: num(val('rq_b' + i, dlg)) })); };
  const draw = () => { $('#dp_reqs', dlg).innerHTML = reqs.map(rowHtml).join('') || `<p class="muted small">${esc(t('noReqs'))}</p>`; };
  draw();
  $('#dp_col', dlg).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; d.color = b.dataset.c; $$('.sw', dlg).forEach(x => x.classList.toggle('on', x === b)); });
  $('#dp_add', dlg).addEventListener('click', () => { read(); reqs.push({ id: uid(), name: '', target: 1, base: 0 }); draw(); $('#rq_n' + (reqs.length - 1), dlg).focus(); });
  $('#dp_reqs', dlg).addEventListener('click', async e => {
    const b = e.target.closest('[data-rdel]'); if (!b) return;
    read();
    const r = reqs[+b.dataset.rdel];
    const used = logs().filter(l => l.reqId === r.id).length;
    if (used && !(await ask(t('reqInUse', { n: used }), { ok: t('delete'), danger: true }))) return;
    reqs.splice(+b.dataset.rdel, 1); draw();
  });
  const move = dir => {
    const ds = depts(); const i = ds.findIndex(x => x.id === d.id); const j = i + dir;
    if (j < 0 || j >= ds.length) return;
    ds.forEach((x, k) => { x.order = k; });
    const a = clone(ds[i]), b = clone(ds[j]);
    [a.order, b.order] = [j, i];
    put('depts', a); put('depts', b); closeModal();
  };
  $('#dp_up', dlg)?.addEventListener('click', () => move(-1));
  $('#dp_down', dlg)?.addEventListener('click', () => move(1));
  $('#dp_del', dlg)?.addEventListener('click', async () => { if (await ask(t('deleteDeptQ', { n: d.name }), { ok: t('delete'), danger: true })) { del('depts', d.id); closeModal(); } });
  $('#dp_save', dlg).addEventListener('click', () => {
    read();
    d.name = val('dp_name', dlg);
    if (!d.name) { toast(t('nameRequired')); return; }
    d.reqs = reqs.filter(r => r.name);
    if (put('depts', d)) closeModal();
  });
};

/* ---------- patient ---------- */
FORMS.patient = function formPatient(args = {}) {
  const ex = args.id && S.data.patients[args.id];
  const p = ex ? clone(ex) : { id: uid(), name: args.name || '', honor: 'Bapak', sex: '', phone: args.phone || '', rm: '', status: 'active', tags: [], med: { cond: [], allergy: '', meds: '', bp: '' }, plan: [], visits: [], photos: [], odo: args.odo || {}, odoMode: 'perm', note: '' };
  p.med = p.med || { cond: [] };
  let tags = new Set(p.tags || []);
  let conds = new Set(p.med.cond || []);
  const a = age(p);
  const custom = (p.tags || []).filter(g => !g.startsWith('r:')).join(', ');
  const dlg = openModal({
    title: ex ? t('editPatient') : t('newPatient'), kind: 'patient', args,
    body: `<div class="fgrid">
      ${fld(t('fullName'), inp('pt_name', p.name, 'autocomplete="off"'), 'full')}
      ${fld(t('honor'), `<select id="pt_honor">${HONORS.map(h => opt(h, t('h_' + h), p.honor)).join('')}</select>`)}
      ${fld(t('sex'), `<select id="pt_sex">${opt('', '-', p.sex)}${opt('L', t('male'), p.sex)}${opt('P', t('female'), p.sex)}</select>`)}
      ${fld(t('ageYears'), inp('pt_age', a ?? '', 'type="number" min="0" max="120" inputmode="numeric"'))}
      ${fld('No. RM', inp('pt_rm', p.rm || ''))}
      ${fld(t('waNumber'), inp('pt_phone', p.phone || '', 'type="tel" placeholder="08…"'), 'full')}
      ${fld(t('address'), inp('pt_addr', p.address || ''), 'full')}
      <div class="full stack" style="gap:6px"><span class="small muted" style="font-weight:600">${esc(t('status'))}</span>${segHtml('pt_status', [['active', t('ps_active')], ['backup', t('ps_backup')], ['done', t('ps_done')]], p.status || 'active')}</div>
      <div class="full stack" style="gap:6px"><span class="small muted" style="font-weight:600">${esc(t('caseTags'))}</span><p class="small muted">${esc(t('caseTagsHint'))}</p>
        ${depts().map(d => `<div class="stack" style="gap:6px"><span class="small" style="font-weight:700">${esc(d.name)}</span><div class="chips">${(d.reqs || []).map(r => `<button type="button" class="chip ${tags.has('r:' + r.id) ? 'on' : ''}" data-tag="r:${r.id}">${esc(r.name)}</button>`).join('')}</div></div>`).join('')}
        ${fld(t('customTags'), inp('pt_ctags', custom, `placeholder="${esc(t('customTagsPh'))}"`))}</div>
      <div class="full"><h3 style="margin:8px 0">${esc(t('medHistory'))}</h3></div>
      <div class="full chips" id="pt_conds">${CONDS.map(c => `<button type="button" class="chip ${conds.has(c) ? 'on' : ''}" data-cond="${c}">${esc(t('cond_' + c))}</button>`).join('')}</div>
      ${fld(t('allergy'), inp('pt_allergy', p.med.allergy || '', `placeholder="${esc(t('allergyPh'))}"`))}
      ${fld(t('bp'), inp('pt_bp', p.med.bp || '', 'placeholder="120/80"'))}
      ${fld(t('meds'), inp('pt_meds', p.med.meds || ''), 'full')}
      ${fld(t('notes'), `<textarea id="pt_note">${esc(p.note || '')}</textarea>`, 'full')}
    </div>`,
    foot: `${ex ? `<button class="btn danger" type="button" id="pt_del">${ic('trash', 'sm')}${esc(t('delete'))}</button>` : ''}<button class="btn" type="button" id="pt_save">${esc(t('save'))}</button>`,
  });
  bindSeg(dlg, 'pt_status');
  $('.mb', dlg).addEventListener('click', e => {
    const b = e.target.closest('[data-tag],[data-cond]');
    if (!b) return;
    const set = b.dataset.tag ? tags : conds, k = b.dataset.tag || b.dataset.cond;
    set.has(k) ? set.delete(k) : set.add(k);
    b.classList.toggle('on', set.has(k));
  });
  $('#pt_del', dlg)?.addEventListener('click', async () => {
    if (!(await ask(t('deletePtQ', { n: p.name }), { ok: t('delete'), danger: true }))) return;
    for (const ph of p.photos || []) dropPhoto(ph);
    del('patients', p.id);
    for (const ap of appts().filter(x => x.patientId === p.id)) del('appts', ap.id);
    S.ui.patientId = null; closeModal();
  });
  $('#pt_save', dlg).addEventListener('click', () => {
    const name = val('pt_name', dlg);
    if (!name) { toast(t('nameRequired')); return; }
    const ag = val('pt_age', dlg);
    const ctags = val('pt_ctags', dlg).split(',').map(s => s.trim()).filter(Boolean);
    Object.assign(p, {
      name, honor: val('pt_honor', dlg), sex: val('pt_sex', dlg), birthYear: ag !== '' ? new Date().getFullYear() - num(ag) : '', rm: val('pt_rm', dlg),
      phone: val('pt_phone', dlg), address: val('pt_addr', dlg), status: segVal(dlg, 'pt_status') || 'active',
      tags: [...[...tags].filter(g => g.startsWith('r:')), ...ctags], note: val('pt_note', dlg),
      med: { cond: [...conds], allergy: val('pt_allergy', dlg), bp: val('pt_bp', dlg), meds: val('pt_meds', dlg) },
    });
    delete p.age;
    if (put('patients', p)) {
      closeModal();
      if (!ex) { S.ui.patientId = p.id; S.ui.ptTab = Object.keys(p.odo || {}).length ? 'odo' : 'sum'; go('patients'); }
      toast(t('saved'));
      if (args.then) args.then(p);
    }
  });
};

/* ---------- appointment ---------- */
FORMS.appt = function formAppt(args = {}) {
  const ex = args.id && S.data.appts[args.id];
  const pr = prefs();
  const a = ex ? clone(ex) : { id: uid(), type: 'patient', patientId: args.pt || '', date: args.date || addDays(today(), 1), time: '09:00', dur: 60, loc: pr.loc, proc: '', reqId: '', bring: [...pr.bring], rem: { d1: true, h1: true }, status: 'sched', note: '' };
  let bring = new Set(a.bring || []);
  const bringOpts = [...new Set([...BRING[S.lang], ...pr.bring, ...(a.bring || [])])];
  const ps = sortBy(patients().filter(p => p.status !== 'done' || p.id === a.patientId), p => p.name);
  const ds = depts();
  const dlg = openModal({
    title: ex ? t('editAppt') : t('newAppt'), kind: 'appt', args,
    body: `<div class="fgrid">
      <div class="full">${segHtml('ap_type', [['patient', t('patientAppt')], ['personal', t('personalEvent')]], a.type)}</div>
      <div class="full ${a.type === 'patient' ? '' : 'hide'}" id="ap_ptw">${fld(t('patient'), `<select id="ap_pt">${opt('', t('pickPatientOpt'), a.patientId)}${opt('__new', '+ ' + t('newPatient'), '')}${ps.map(p => opt(p.id, p.name + (p.rm ? ' · ' + p.rm : ''), a.patientId)).join('')}</select>`)}
        <div class="fgrid hide" id="ap_neww" style="margin-top:10px">${fld(t('fullName'), inp('ap_nname'))}${fld(t('waNumber'), inp('ap_nphone', '', 'type="tel" placeholder="08…"'))}</div></div>
      <div class="full ${a.type === 'personal' ? '' : 'hide'}" id="ap_titw">${fld(t('eventTitle'), inp('ap_title', a.title || '', `placeholder="${esc(t('eventPh'))}"`))}</div>
      ${fld(t('date'), inp('ap_date', a.date, 'type="date"'))}
      ${fld(t('time'), inp('ap_time', a.time, 'type="time"'))}
      ${fld(t('duration'), `<select id="ap_dur">${[15, 30, 45, 60, 90, 120, 180].map(m => opt(m, m + ' ' + t('min'), a.dur)).join('')}</select>`)}
      ${fld(t('location'), inp('ap_loc', a.loc || '', `placeholder="${esc(t('locPh'))}"`))}
      ${fld(t('procedure'), inp('ap_proc', a.proc || '', `list="apProc" placeholder="${esc(t('procPh'))}"`), 'full')}
      ${fld(t('linkReq'), `<select id="ap_req">${opt('', '-', a.reqId)}${ds.map(d => `<optgroup label="${esc(d.name)}">${(d.reqs || []).map(r => opt(r.id, r.name, a.reqId)).join('')}</optgroup>`).join('')}</select>`, 'full')}
      <div class="full stack ${a.type === 'patient' ? '' : 'hide'}" id="ap_bringw" style="gap:6px"><span class="small muted" style="font-weight:600">${esc(t('bring'))}</span><div class="chips" id="ap_bring">${bringOpts.map(b => `<button type="button" class="chip ${bring.has(b) ? 'on' : ''}" data-b="${esc(b)}">${esc(b)}</button>`).join('')}</div></div>
      <div class="full stack" style="gap:2px"><span class="small muted" style="font-weight:600">${esc(t('reminders'))}</span>
        <label class="check"><input type="checkbox" id="ap_d1" ${a.rem?.d1 !== false ? 'checked' : ''}>${esc(t('remindD1', { h: pad(pr.remindHour) + ':00' }))}</label>
        <label class="check"><input type="checkbox" id="ap_h1" ${a.rem?.h1 !== false ? 'checked' : ''}>${esc(t('remindH1', { d: leadTxt(pr.notif.lead) }))}</label></div>
      <div class="full stack" style="gap:6px"><span class="small muted" style="font-weight:600">${esc(t('status'))}</span>${segHtml('ap_status', ASTATUS.map(s => [s, t('as_' + s)]), a.status)}</div>
      ${fld(t('notes'), `<textarea id="ap_note">${esc(a.note || '')}</textarea>`, 'full')}
    </div><datalist id="apProc">${allReqNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`,
    foot: `${ex ? `<button class="btn danger" type="button" id="ap_del">${ic('trash', 'sm')}${esc(t('delete'))}</button>` : ''}<button class="btn" type="button" id="ap_save">${esc(t('save'))}</button>`,
  });
  $('#ap_status', dlg).style.overflowX = 'auto';
  bindSeg(dlg, 'ap_type', v => { $('#ap_ptw', dlg).classList.toggle('hide', v !== 'patient'); $('#ap_bringw', dlg).classList.toggle('hide', v !== 'patient'); $('#ap_titw', dlg).classList.toggle('hide', v !== 'personal'); });
  bindSeg(dlg, 'ap_status');
  $('#ap_pt', dlg).addEventListener('change', e => $('#ap_neww', dlg).classList.toggle('hide', e.target.value !== '__new'));
  $('#ap_req', dlg).addEventListener('change', e => { if (!val('ap_proc', dlg) && e.target.value) $('#ap_proc', dlg).value = reqName(e.target.value); });
  $('#ap_bring', dlg).addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b; bring.has(k) ? bring.delete(k) : bring.add(k); b.classList.toggle('on', bring.has(k)); });
  $('#ap_del', dlg)?.addEventListener('click', () => { closeModal(); delUndo('appts', a.id); });
  $('#ap_save', dlg).addEventListener('click', () => {
    const type = segVal(dlg, 'ap_type');
    let pid = val('ap_pt', dlg);
    if (type === 'patient') {
      if (pid === '__new') {
        const nm = val('ap_nname', dlg);
        if (!nm) { toast(t('nameRequired')); return; }
        const np = { id: uid(), name: nm, honor: 'Bapak', phone: val('ap_nphone', dlg), status: 'active', tags: val('ap_req', dlg) ? ['r:' + val('ap_req', dlg)] : [], med: { cond: [] }, plan: [], visits: [], photos: [], odo: {}, odoMode: 'perm' };
        if (!put('patients', np)) return;
        pid = np.id;
      }
      if (!pid) { toast(t('pickPatientOpt')); return; }
    }
    const prev = ex ? ex.status : '';
    Object.assign(a, {
      type, patientId: type === 'patient' ? pid : '', title: type === 'personal' ? val('ap_title', dlg) : '',
      date: val('ap_date', dlg) || today(), time: val('ap_time', dlg), dur: num(val('ap_dur', dlg)) || 60, loc: val('ap_loc', dlg), proc: val('ap_proc', dlg),
      reqId: val('ap_req', dlg), bring: [...bring], rem: { d1: val('ap_d1', dlg), h1: val('ap_h1', dlg) }, status: segVal(dlg, 'ap_status'), note: val('ap_note', dlg),
    });
    if (!put('appts', a)) return;
    closeModal();
    if (a.patientId) {
      const p = ptOf(a.patientId);
      const tags = new Set(p?.tags || []);
      if (p && a.reqId && !tags.has('r:' + a.reqId)) { const x = clone(p); x.tags = [...tags, 'r:' + a.reqId]; put('patients', x); }
    }
    afterApptStatus(a, prev);
    if (typeof calNeeds === 'function' && calNeeds()) toast(t(ex ? 'apptSavedCalUpd' : 'apptSavedCal'), { label: t('calAddShort'), fn: () => FORMS.calSync({}) });
    else if (!ex) toast(t('apptSaved'));
  });
};
function afterApptStatus(a, prev) {
  if (a.status === prev) return;
  if (a.status === 'done' && a.patientId) toast(t('logVisitQ'), { label: t('logVisit'), fn: () => FORMS.visit({ pt: a.patientId, appt: a.id }) });
  if ((a.status === 'cancel' || a.status === 'noshow') && a.type !== 'personal') {
    const p = ptOf(a.patientId);
    if (p) { const x = clone(p); x.visits = [...(x.visits || []), { id: uid(), date: a.date, att: a.status, did: '', next: '', tooth: '', createdAt: Date.now() }]; put('patients', x); }
    toast(t('findReplacement'), { label: t('findPatient'), fn: () => { S.ui.ptTag = a.reqId ? 'r:' + a.reqId : ''; S.ui.ptStatus = 'backup'; S.ui.patientId = null; go('patients'); } });
  }
}
function setApptStatus(id, st) {
  const a = clone(S.data.appts[id]);
  if (!a) return;
  const prev = a.status;
  a.status = st;
  if (put('appts', a)) { closeModal(); afterApptStatus(a, prev); }
}
function apptMenu(id) {
  const a = S.data.appts[id];
  if (!a) return;
  const p = ptOf(a.patientId);
  const isP = a.type !== 'personal' && p;
  const waBtn = (k, label) => `<a href="${esc(waHref(p.phone, fillTpl(k, { p, a })))}" target="_blank" rel="noopener"><span class="ico" style="background:#d9f7e5;color:#1faa59">${ic('wa')}</span><span>${esc(label)}<small>${esc(p.phone || t('noPhone'))}</small></span></a>`;
  const dlg = openModal({
    title: apptName(a),
    body: `<div class="stack">
      <div class="card flat"><div class="row wrap"><b>${esc(fmtLong(a.date))}</b><span>${esc(a.time || '')}</span><span class="st ${aClass(a.status)}">${esc(t('as_' + a.status))}</span></div>
      <div class="muted small">${esc([a.proc || (a.reqId ? reqName(a.reqId) : ''), a.loc].filter(Boolean).join(' · '))}</div>${a.note ? `<p class="small" style="margin-top:6px">${esc(a.note)}</p>` : ''}</div>
      ${isP ? `<div class="sheetlist">${waBtn('confirm', t('tpl_confirm'))}${waBtn('today', t('tpl_today'))}${waBtn('resched', t('tpl_resched'))}</div>` : ''}
      <div><span class="small muted" style="font-weight:600">${esc(t('changeStatus'))}</span><div class="chips" style="margin-top:6px">${ASTATUS.map(s => `<button type="button" class="chip ${a.status === s ? 'on' : ''}" data-st="${s}">${esc(t('as_' + s))}</button>`).join('')}</div></div>
      <div class="sheetlist">
        <a href="${esc(gcalHref(a))}" target="_blank" rel="noopener"><span class="ico">${ic('cal')}</span><span>${esc(t('addGcal'))}<small>${esc(t('gcalHint'))}</small></span></a>
        <button type="button" id="am_ics"><span class="ico">${ic('download')}</span><span>${esc(t('downloadIcs'))}<small>${esc(t('icsHint', { d: leadTxt(prefs().notif.lead) }))}</small></span></button>
        ${isP ? `<button type="button" id="am_pt"><span class="ico">${ic('user')}</span><span>${esc(t('openPatient'))}</span></button>` : ''}
        <button type="button" id="am_edit"><span class="ico">${ic('edit')}</span><span>${esc(t('edit'))}</span></button>
      </div></div>`,
  });
  $('.chips', dlg).addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) setApptStatus(id, b.dataset.st); });
  $('#am_ics', dlg).addEventListener('click', () => FORMS.calSync({ id }));
  $('#am_pt', dlg)?.addEventListener('click', () => { closeModal(); S.ui.patientId = a.patientId; S.ui.ptTab = 'sum'; go('patients'); });
  $('#am_edit', dlg).addEventListener('click', () => FORMS.appt({ id }));
}

/* ---------- visit ---------- */
/* DPJP: pick one already used in the logbook, or type a new one (it joins the list once saved).
   Removing a name only hides it from the list: logbook entries keep it. The box #id always holds the value. */
const dpjpHidden = () => (profile() && profile().dpjpHidden) || [];
function dpjpField(id, cur) {
  const hidden = dpjpHidden();
  const names = [...new Set(logs().map(x => x.dpjp).filter(Boolean))].filter(n => !hidden.includes(n)).sort((a, b) => a.localeCompare(b));
  const isNew = !names.length || (!!cur && !names.includes(cur));
  const sel = isNew ? '__new' : cur || '';
  return fld(t('supervisor'), `<select id="${id}_sel">${opt('', t('dpjpPick'), sel)}${names.map(n => opt(n, n, sel)).join('')}${opt('__new', t('dpjpNew'), sel)}</select>
    ${inp(id, cur || '', `placeholder="drg. …, Sp.…" aria-label="${esc(t('dpjpNew'))}" class="${isNew ? '' : 'hide'}" style="margin-top:8px"`)}
    <button class="link small${sel && sel !== '__new' ? '' : ' hide'}" type="button" id="${id}_rm" style="justify-self:start;margin-top:6px">${ic('trash', 'sm')}${esc(t('dpjpRemove'))}</button>`, 'full');
}
function bindDpjp(dlg, id) {
  const sel = $('#' + id + '_sel', dlg), box = $('#' + id, dlg), rm = $('#' + id + '_rm', dlg);
  const sync = () => rm.classList.toggle('hide', !sel.value || sel.value === '__new');
  sel.addEventListener('change', () => {
    const fresh = sel.value === '__new';
    box.classList.toggle('hide', !fresh);
    box.value = fresh ? '' : sel.value;
    sync();
    if (fresh) box.focus();
  });
  rm.addEventListener('click', async () => {
    const n = sel.value;
    if (!n || n === '__new' || !(await ask(t('dpjpRemoveQ', { n }), { ok: t('dpjpRemove'), danger: true }))) return;
    if (!saveProfile({ dpjpHidden: [...dpjpHidden(), n] })) return;
    sel.querySelector(`option[value="${CSS.escape(n)}"]`)?.remove();
    sel.value = ''; box.value = ''; sync();
    toast(t('dpjpRemoved', { n }));
  });
  // typing a removed name again brings it back to the list
  box.addEventListener('change', () => { const v = box.value.trim(); if (dpjpHidden().includes(v)) saveProfile({ dpjpHidden: dpjpHidden().filter(x => x !== v) }); });
}

FORMS.visit = function formVisit(args = {}) {
  const p = ptOf(args.pt);
  if (!p) return;
  const ex = args.id && (p.visits || []).find(v => v.id === args.id);
  const ap = args.appt && S.data.appts[args.appt];
  const v = ex ? { ...ex } : { id: uid(), date: ap ? ap.date : today(), tooth: '', did: ap ? (ap.proc || '') : '', next: '', att: 'came' };
  const ds = depts();
  const dlg = openModal({
    title: ex ? t('editVisit') : t('logVisit'), kind: 'visit', args,
    body: `<div class="fgrid">
      <div class="full">${segHtml('vs_att', [['came', t('att_came')], ['cancel', t('att_cancel')], ['noshow', t('att_noshow')]], v.att || 'came')}</div>
      ${fld(t('date'), inp('vs_date', v.date, 'type="date"'))}${fld(t('tooth'), inp('vs_tooth', v.tooth || '', 'placeholder="36"'))}
      ${fld(t('whatDone'), `<textarea id="vs_did" placeholder="${esc(t('didPh'))}">${esc(v.did || '')}</textarea>`, 'full')}
      ${fld(t('nextPlan'), inp('vs_next', v.next || '', `placeholder="${esc(t('nextPh'))}"`), 'full')}
      ${ex ? '' : `<div class="full card flat stack"><label class="check"><input type="checkbox" id="vs_log" ${ap && ap.reqId ? 'checked' : ''}>${esc(t('alsoLog'))}</label>
        <div class="fgrid">${fld(t('requirement'), `<select id="vs_req">${opt('', '-', '')}${ds.map(d => `<optgroup label="${esc(d.name)}">${(d.reqs || []).map(r => opt(r.id, r.name, ap?.reqId || '')).join('')}</optgroup>`).join('')}</select>`)}
        ${fld(t('status'), `<select id="vs_st">${STATUS.map(s => opt(s, stLabel(s), 'pending')).join('')}</select>`)}
        ${dpjpField('vs_dpjp', '')}</div></div>`}
    </div>`,
    foot: `${ex ? `<button class="btn danger" type="button" id="vs_del">${ic('trash', 'sm')}${esc(t('delete'))}</button>` : ''}<button class="btn" type="button" id="vs_save">${esc(t('save'))}</button>`,
  });
  bindSeg(dlg, 'vs_att');
  if (!ex) bindDpjp(dlg, 'vs_dpjp');
  $('#vs_del', dlg)?.addEventListener('click', () => {
    const before = ptOf(p.id), x = clone(before); x.visits = (x.visits || []).filter(y => y.id !== v.id); closeModal(); putUndo('patients', before, x);
  });
  $('#vs_save', dlg).addEventListener('click', () => {
    Object.assign(v, { date: val('vs_date', dlg) || today(), tooth: val('vs_tooth', dlg), did: val('vs_did', dlg), next: val('vs_next', dlg), att: segVal(dlg, 'vs_att') });
    if (!v.createdAt) v.createdAt = Date.now();
    const x = clone(ptOf(p.id));
    x.visits = ex ? x.visits.map(y => (y.id === v.id ? v : y)) : [...(x.visits || []), v];
    if (!put('patients', x)) return;
    if (!ex && val('vs_log', dlg) && val('vs_req', dlg)) {
      const st = val('vs_st', dlg);
      const r = reqOf(val('vs_req', dlg));
      put('logs', { id: uid(), date: v.date, deptId: r?.dept.id || '', reqId: val('vs_req', dlg), patientId: p.id, patient: p.name, rm: p.rm || '', tooth: v.tooth, dx: '', tx: v.did, dpjp: val('vs_dpjp', dlg), status: st, stage: st === 'draft' ? v.next : '', accDate: st === 'acc' ? v.date : '', note: '' });
      toast(t('logAdded'));
    }
    if (ap && ap.status !== 'done' && v.att === 'came') { const y = clone(ap); y.status = 'done'; put('appts', y); }
    closeModal();
    toast(t('saved'));
  });
};

/* ---------- notes ---------- */
FORMS.note = function formNote(args = {}) {
  const ex = args.id && S.data.notes[args.id];
  if (ex && !args.edit) return noteView(ex);
  const n = ex ? clone(ex) : { id: uid(), title: '', body: '', cat: S.ui.noteCat || 'study', color: 'violet', pin: false };
  const dlg = openModal({
    title: ex ? t('editNote') : t('newNote'), kind: 'note', args: { ...args, edit: true },
    body: `<div class="stack">
      ${fld(t('title'), inp('nt_title', n.title, `placeholder="${esc(t('notePh'))}"`))}
      <div class="fgrid">${fld(t('category'), `<select id="nt_cat">${NOTE_CATS.map(c => opt(c, t('nc_' + c), n.cat)).join('')}</select>`)}
      <label class="check" style="align-self:end"><input type="checkbox" id="nt_pin" ${n.pin ? 'checked' : ''}>${esc(t('pinNote'))}</label></div>
      <div class="swatches" id="nt_col">${Object.keys(TINTS).map(k => `<button type="button" class="sw ${n.color === k ? 'on' : ''}" data-c="${k}" style="background:${TINTS[k]}" aria-label="${k}"></button>`).join('')}</div>
      ${fld(t('content'), `<textarea id="nt_body" style="min-height:260px" placeholder="${esc(t('noteBodyPh'))}">${esc(n.body)}</textarea>`)}
      <p class="small muted">${esc(t('checklistHint'))}</p>
    </div>`,
    foot: `${ex ? `<button class="btn danger" type="button" id="nt_del">${ic('trash', 'sm')}${esc(t('delete'))}</button>` : ''}<button class="btn" type="button" id="nt_save">${esc(t('save'))}</button>`,
  });
  $('#nt_col', dlg).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; n.color = b.dataset.c; $$('.sw', dlg).forEach(x => x.classList.toggle('on', x === b)); });
  $('#nt_del', dlg)?.addEventListener('click', () => { closeModal(); delUndo('notes', n.id); });
  $('#nt_save', dlg).addEventListener('click', () => {
    Object.assign(n, { title: val('nt_title', dlg), cat: val('nt_cat', dlg), pin: val('nt_pin', dlg), body: $('#nt_body', dlg).value });
    if (!n.title && !n.body.trim()) { closeModal(); return; }
    if (put('notes', n)) closeModal();
  });
};
function noteView(n) {
  const lines = String(n.body || '').split('\n');
  const html = lines.map((ln, i) => {
    const m = ln.match(/^- \[( |x|X)\] (.*)$/);
    if (m) return `<label><input type="checkbox" data-line="${i}" ${m[1] !== ' ' ? 'checked' : ''}><span class="${m[1] !== ' ' ? 'dn' : ''}">${esc(m[2])}</span></label>`;
    return esc(ln) + '\n';
  }).join('');
  const dlg = openModal({
    title: n.title || t('untitled'),
    body: `<div class="stack"><div class="row wrap"><span class="tag">${esc(t('nc_' + (n.cat || 'other')))}</span>${n.pin ? `<span class="tag c">${esc(t('pinned'))}</span>` : ''}</div><div class="nbody card" style="background:${tintOf(n.color)};color:#1c1630">${html}</div></div>`,
    foot: `<button class="btn line" type="button" id="nv_pin">${ic('star', 'sm')}${esc(n.pin ? t('unpin') : t('pinNote'))}</button><button class="btn" type="button" id="nv_edit">${ic('edit', 'sm')}${esc(t('edit'))}</button>`,
  });
  $('.nbody', dlg).addEventListener('change', e => {
    const i = e.target.dataset.line;
    if (i == null) return;
    const x = clone(S.data.notes[n.id]);
    const ls = x.body.split('\n');
    ls[+i] = ls[+i].replace(/^- \[( |x|X)\]/, e.target.checked ? '- [x]' : '- [ ]');
    x.body = ls.join('\n');
    put('notes', x);
    e.target.nextElementSibling.classList.toggle('dn', e.target.checked);
  });
  $('#nv_pin', dlg).addEventListener('click', () => { const x = clone(S.data.notes[n.id]); x.pin = !x.pin; put('notes', x); closeModal(); });
  $('#nv_edit', dlg).addEventListener('click', () => FORMS.note({ id: n.id, edit: true }));
}

/* ---------- WhatsApp composer ---------- */
FORMS.wa = function waSheet(args = {}) {
  const p = ptOf(args.pt);
  if (!p) return;
  const a = (args.appt && S.data.appts[args.appt]) || nextAppt(p.id);
  let lang = prefs().waLang, key = a ? 'confirm' : 'control';
  const dlg = openModal({
    title: t('waTo', { n: ptLabel(p) }), kind: 'wa', args,
    body: `<div class="stack">
      ${p.phone ? '' : `<div class="alert warn">${ic('alert', 'sm')}<span>${esc(t('noPhoneHint'))}</span></div>`}
      ${a ? `<p class="small muted">${esc(t('waUsingAppt', { d: fmtLong(a.date), t: a.time || '' }))}</p>` : `<p class="small muted">${esc(t('waNoAppt'))}</p>`}
      <div class="row between wrap">${segHtml('wa_lang', [['id', 'ID'], ['en', 'EN']], lang)}</div>
      <div class="chips" id="wa_keys">${TPL_KEYS.map(k => `<button type="button" class="chip ${k === key ? 'on' : ''}" data-k="${k}">${esc(t('tpl_' + k))}</button>`).join('')}</div>
      ${fld(t('message'), `<textarea id="wa_text" style="min-height:260px"></textarea>`)}
      <p class="small muted">${esc(t('waEditHint'))}</p>
    </div>`,
    foot: `<button class="btn line" type="button" id="wa_copy">${ic('copy', 'sm')}${esc(t('copy'))}</button><a class="btn wa" id="wa_send" target="_blank" rel="noopener">${ic('wa', 'sm')}${esc(t('sendWa'))}</a>`,
  });
  const ta = $('#wa_text', dlg), send = $('#wa_send', dlg);
  const fill = () => { ta.value = fillTpl(key, { p, a, lang }); upd(); };
  const upd = () => { send.href = waHref(p.phone, ta.value); };
  fill();
  bindSeg(dlg, 'wa_lang', v => { lang = v; fill(); });
  $('#wa_keys', dlg).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; key = b.dataset.k; $$('#wa_keys .chip', dlg).forEach(x => x.classList.toggle('on', x === b)); fill(); });
  ta.addEventListener('input', upd);
  $('#wa_copy', dlg).addEventListener('click', () => copyText(ta.value));
};

/* ---------- photos ---------- */
function photoEditor(file, pid) {
  const url = URL.createObjectURL(file);
  let mode = 'crop', crop = null, covers = [], drag = null;
  const dlg = openModal({
    title: t('addPhoto'), wide: true,
    body: `<div class="stack">
      <div class="alert info">${ic('eyeoff', 'sm')}<span>${esc(t('cropHint'))}</span></div>
      ${segHtml('ph_mode', [['crop', t('cropMode')], ['cover', t('coverMode')]], 'crop')}
      <div class="cropbox" id="cbox"><img id="cimg" src="${esc(url)}" alt=""><div class="sel hide" id="csel"></div></div>
      <div class="row wrap"><button class="btn line sm" type="button" id="ph_reset">${ic('refresh', 'sm')}${esc(t('reset'))}</button></div>
      <div class="fgrid">
        <div class="full">${segHtml('ph_label', [['before', t('ph_before')], ['progress', t('ph_progress')], ['after', t('ph_after')]], 'before')}</div>
        ${fld(t('tooth'), inp('ph_tooth', '', 'placeholder="36"'))}${fld(t('date'), inp('ph_date', today(), 'type="date"'))}
        ${fld(t('notes'), inp('ph_note', ''), 'full')}
      </div>
      <label class="check"><input type="checkbox" id="ph_ok">${esc(t('photoConfirm'))}</label>
    </div>`,
    foot: `<button class="btn" type="button" id="ph_save">${esc(t('save'))}</button>`,
  });
  bindSeg(dlg, 'ph_mode', v => { mode = v; });
  bindSeg(dlg, 'ph_label');
  const box = $('#cbox', dlg), sel = $('#csel', dlg), img = $('#cimg', dlg);
  const norm = e => { const r = img.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  const rectOf = (a, b) => ({ x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) });
  const place = (el, r) => { el.style.left = r.x * 100 + '%'; el.style.top = r.y * 100 + '%'; el.style.width = r.w * 100 + '%'; el.style.height = r.h * 100 + '%'; };
  const drawCovers = () => { $$('.cov', box).forEach(x => x.remove()); covers.forEach(r => { const d = document.createElement('div'); d.className = 'cov'; place(d, r); box.appendChild(d); }); };
  box.addEventListener('pointerdown', e => { e.preventDefault(); box.setPointerCapture(e.pointerId); drag = norm(e); sel.classList.remove('hide'); place(sel, rectOf(drag, drag)); });
  box.addEventListener('pointermove', e => { if (drag) place(sel, rectOf(drag, norm(e))); });
  box.addEventListener('pointerup', e => {
    if (!drag) return;
    const r = rectOf(drag, norm(e)); drag = null;
    if (r.w < 0.03 || r.h < 0.03) { if (mode === 'crop') { crop = null; sel.classList.add('hide'); } return; }
    if (mode === 'crop') { crop = r; place(sel, r); } else { covers.push(r); drawCovers(); sel.classList.toggle('hide', !crop); if (crop) place(sel, crop); }
  });
  $('#ph_reset', dlg).addEventListener('click', () => { crop = null; covers = []; sel.classList.add('hide'); drawCovers(); });
  $('#ph_save', dlg).addEventListener('click', async () => {
    if (!val('ph_ok', dlg)) { toast(t('photoConfirmNeed')); return; }
    const btn = $('#ph_save', dlg); btn.disabled = true; btn.textContent = t('saving');
    try {
      const W = img.naturalWidth, H = img.naturalHeight;
      const c = crop || { x: 0, y: 0, w: 1, h: 1 };
      const sx = c.x * W, sy = c.y * H, sw = c.w * W, sh = c.h * H;
      const maxSide = Store.mode === 'cloud' ? 1600 : 1000;
      const k = Math.min(1, maxSide / Math.max(sw, sh));
      const cv = document.createElement('canvas');
      cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
      const g = cv.getContext('2d');
      g.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
      g.fillStyle = '#000';
      covers.forEach(r => g.fillRect((r.x * W - sx) * k, (r.y * H - sy) * k, r.w * W * k, r.h * H * k));
      const q = Store.mode === 'cloud' ? 0.85 : 0.7;
      const blobOut = await new Promise(res => cv.toBlob(res, 'image/jpeg', q));
      const dataUrl = Store.mode === 'cloud' ? '' : cv.toDataURL('image/jpeg', q);
      const ref = await storePhoto(blobOut, dataUrl);
      const x = clone(ptOf(pid));
      x.photos = [...(x.photos || []), { id: uid(), ...ref, label: segVal(dlg, 'ph_label'), tooth: val('ph_tooth', dlg), date: val('ph_date', dlg) || today(), note: val('ph_note', dlg) }];
      put('patients', x);
      URL.revokeObjectURL(url);
      closeModal();
      toast(t('photoSaved'));
    } catch (e) {
      btn.disabled = false; btn.textContent = t('save');
      toast(e && e.message === 'full' ? t('storageFull') : e && e.message === 'noassets' ? t('noAssets') : t('photoFail'));
    }
  });
}
function viewPhoto(pid, id) {
  const p = ptOf(pid);
  const ph = (p?.photos || []).find(x => x.id === id);
  if (!ph) return;
  const dlg = openModal({
    title: `${t('ph_' + (ph.label || 'before'))}${ph.tooth ? ' · ' + t('tooth') + ' ' + ph.tooth : ''}`, wide: true,
    body: `<div class="stack"><img src="${esc(photoSrc(ph))}" alt="" style="border-radius:16px;margin:0 auto;max-height:70vh"><p class="small muted">${esc(fmtLong(ph.date))}${ph.note ? ' · ' + esc(ph.note) : ''}</p></div>`,
    foot: `<button class="btn danger" type="button" id="pv_del">${ic('trash', 'sm')}${esc(t('delete'))}</button><button class="btn line" type="button" data-close>${esc(t('close'))}</button>`,
  });
  $('[data-close]', $('.mf', dlg)).addEventListener('click', closeModal);
  $('#pv_del', dlg).addEventListener('click', async () => {
    if (!(await ask(t('confirmDelete'), { ok: t('delete'), danger: true }))) return;
    const x = clone(ptOf(pid)); x.photos = x.photos.filter(y => y.id !== id); put('patients', x); dropPhoto(ph); closeModal();
  });
}
function comparePhotos(pid) {
  const p = ptOf(pid);
  const ph = sortBy([...(p?.photos || [])], x => x.date || '');
  if (ph.length < 2) return;
  let a = (ph.find(x => x.label === 'before') || ph[0]).id;
  let b = ([...ph].reverse().find(x => x.label === 'after') || ph[ph.length - 1]).id;
  const optsOf = cur => ph.map(x => opt(x.id, `${t('ph_' + (x.label || 'before'))} · ${x.tooth || '-'} · ${fmtDate(x.date)}`, cur)).join('');
  const fig = id => { const x = ph.find(y => y.id === id); return `<img src="${esc(photoSrc(x))}" alt="">`; };
  const dlg = openModal({
    title: t('compare'), wide: true,
    body: `<div class="cmp"><figure><select id="cmp_a">${optsOf(a)}</select><div id="cmp_ia">${fig(a)}</div></figure><figure><select id="cmp_b">${optsOf(b)}</select><div id="cmp_ib">${fig(b)}</div></figure></div>`,
  });
  $('#cmp_a', dlg).addEventListener('change', e => { a = e.target.value; $('#cmp_ia', dlg).innerHTML = fig(a); });
  $('#cmp_b', dlg).addEventListener('change', e => { b = e.target.value; $('#cmp_ib', dlg).innerHTML = fig(b); });
}

/* ---------- sheets ---------- */
function quickAdd() {
  const items = [['newLog', 'checks', t('newLog'), t('qaLog')], ['newPt', 'users', t('newPatient'), t('qaPt')], ['newAppt', 'cal', t('newAppt'), t('qaAppt')], ['newNote', 'note', t('newNote'), t('qaNote')], ['screen', 'tooth', t('screenTitle'), t('qaScreen')]];
  const dlg = openModal({ title: t('quickAdd'), body: `<div class="sheetlist">${items.map(([a, i, l, s]) => `<button type="button" data-qa="${a}"><span class="ico">${ic(i)}</span><span>${esc(l)}<small>${esc(s)}</small></span></button>`).join('')}</div>` });
  $('.sheetlist', dlg).addEventListener('click', e => {
    const b = e.target.closest('[data-qa]'); if (!b) return;
    const k = b.dataset.qa;
    closeModal();
    if (k === 'newLog') FORMS.log({});
    else if (k === 'newPt') FORMS.patient({});
    else if (k === 'newAppt') FORMS.appt({});
    else if (k === 'newNote') FORMS.note({});
    else go('tools', 'screen');
  });
}
function moreSheet() {
  openModal({ title: t('navMore'), body: `<div class="sheetlist">${NAV.filter(n => MORE.includes(n.r)).map(n => `<button type="button" data-go="${n.r}"><span class="ico">${ic(n.i)}</span><span>${esc(t(n.k))}<small>${esc(t(n.k + 'Sub'))}</small></span></button>`).join('')}</div>${verBtn('verbtn')}` });
}
function remindersPanel() {
  const T = today();
  const tu = tomorrowUnconfirmed();
  const td = apptsOn(T).filter(a => a.status === 'sched' || a.status === 'conf');
  const old = logs().filter(l => l.status === 'pending' && daysAgo(l.date) > 7);
  const box = inbox();
  const when = at => { const d = new Date(at); const hm = pad(d.getHours()) + ':' + pad(d.getMinutes()); return ymd(d) === T ? hm : relDay(ymd(d)) + ' ' + hm; };
  const dlg = openModal({
    title: t('reminders'),
    body: `<div class="stack">
      <div class="sec-h"><h3>${esc(t('nfInbox'))} (${box.length})</h3>${box.length ? `<button class="link" type="button" data-act="inboxClear">${esc(t('nfClear'))}</button>` : ''}</div>
      ${box.length ? `<ul class="inbox">${box.map(m => `<li class="${m.read ? '' : 'new'}"><b>${esc(m.t)}</b>${m.b ? `<span>${esc(m.b)}</span>` : ''}<time>${esc(when(m.at))}</time></li>`).join('')}</ul>` : `<p class="muted small">${esc(t('nfInboxEmpty'))}</p>`}
      <h3>${esc(t('confirmTomorrow'))} (${tu.length})</h3>${tu.length ? `<div class="list">${tu.map(a => apptItem(a)).join('')}</div>` : `<p class="muted small">${esc(t('noTomorrow'))}</p>`}
      <h3>${esc(t('todaySchedule'))} (${td.length})</h3>${td.length ? `<div class="list">${td.map(a => apptItem(a)).join('')}</div>` : `<p class="muted small">${esc(t('noToday'))}</p>`}
      <h3>${esc(t('accOverdue'))} (${old.length})</h3>${old.length ? `<div class="list">${old.map(logItem).join('')}</div>` : `<p class="muted small">${esc(t('noPending'))}</p>`}
      <button class="btn ghost" type="button" data-act="notifPrefs">${ic('sliders', 'sm')}${esc(t('nfSettings'))}</button>
    </div>`,
  });
  if (box.some(m => !m.read)) { lsSet(INBOX, box.map(m => ({ ...m, read: true }))); renderTop(); }
  return dlg;
}
function screenSave() {
  const o = S.ui.screenOdo || {};
  if (!Object.keys(o).length) { toast(t('screenEmpty')); return; }
  const ps = sortBy(patients(), p => p.name);
  const dlg = openModal({
    title: t('saveToPt'),
    body: `<div class="stack">${fld(t('patient'), `<select id="sc_pt">${opt('__new', '+ ' + t('newPatient'), '__new')}${ps.map(p => opt(p.id, p.name, '')).join('')}</select>`)}<p class="small muted">${esc(t('screenMerge'))}</p></div>`,
    foot: `<button class="btn" type="button" id="sc_go">${esc(t('save'))}</button>`,
  });
  $('#sc_go', dlg).addEventListener('click', () => {
    const v = val('sc_pt', dlg);
    if (v === '__new') { FORMS.patient({ odo: o, then: () => { S.ui.screenOdo = {}; } }); return; }
    const x = clone(ptOf(v));
    x.odo = { ...(x.odo || {}), ...o };
    if (S.ui.screenMode) x.odoMode = S.ui.screenMode;
    if (put('patients', x)) { S.ui.screenOdo = {}; closeModal(); S.ui.patientId = v; S.ui.ptTab = 'odo'; go('patients'); }
  });
}

/* ---------- AI reference ---------- */
async function askAi() {
  const q = ($('#aiq')?.value || '').trim();
  if (!q) return;
  S.ui.aiQ = q;
  let sample = null;
  try { sample = await window.claude.use('sample'); } catch (e) { sample = null; }
  if (!sample) { S.aiOK = false; scheduleRender(); return; }
  const btn = $('[data-act="askAi"]');
  btn && (btn.disabled = true);
  $('#aiout').classList.remove('hide');
  $('#aians').textContent = t('thinking');
  $('#aisrc').innerHTML = '';
  let web = false;
  try { web = !!(sample.limits && (await sample.limits()).webSearch); } catch (e) { web = false; }
  const prompt = (S.lang === 'id'
    ? 'Kamu asisten referensi klinis untuk koas (mahasiswa profesi) kedokteran gigi di Indonesia. Jawab dalam Bahasa Indonesia, ringkas dan terstruktur dengan subjudul tebal: Ringkasan, Indikasi, Kontraindikasi / perhatian, Dosis (dewasa & anak bila relevan), Catatan klinis. Sebutkan rujukan textbook atau pedoman yang relevan (misalnya Malamed, Little & Falace, Peterson, Cohen, Carranza, McDonald & Avery, pedoman AAPD/ADA/AHA/AAE) dan jurnal bila ada, beserta tahunnya. Sebutkan bila pedoman berbeda pendapat. Akhiri dengan satu kalimat pengingat untuk mengikuti protokol institusi dan arahan DPJP. Jangan meminta data pribadi pasien.\n\nPertanyaan: '
    : 'You are a clinical reference assistant for dental co-assistant (clinical-year) students. Answer in English, concise and structured with bold subheadings: Summary, Indications, Contraindications / cautions, Dosing (adult and child where relevant), Clinical notes. Name the relevant textbooks or guidelines (e.g. Malamed, Little & Falace, Peterson, Cohen, Carranza, McDonald & Avery, AAPD/ADA/AHA/AAE guidance) and journal articles where available, with years. Say where guidelines disagree. End with one sentence reminding the reader to follow institutional protocol and their supervising dentist. Do not ask for patient personal data.\n\nQuestion: ') + q;
  try {
    const r = await sample(prompt, { webSearch: web, cache: false, onText: ({ text }) => { const el = $('#aians'); if (el) el.innerHTML = fmtAi(text); } });
    S.ui.aiA = r.text;
    S.ui.aiSrc = (r.sources || []).filter(s => /^https?:\/\//.test(s.url || '')).slice(0, 8);
    const el = $('#aians'); if (el) el.innerHTML = fmtAi(r.text);
    const sr = $('#aisrc'); if (sr) sr.innerHTML = S.ui.aiSrc.map(srcLink).join('');
  } catch (e) {
    const el = $('#aians');
    if (e && e.code === 'not_granted') { S.aiOK = false; scheduleRender(); }
    else if (el) el.textContent = e && e.code === 'rate_limited' ? t('aiBusy') : t('aiFail');
  } finally { const b = $('[data-act="askAi"]'); b && (b.disabled = false); }
}

/* ---------- data import / export ---------- */
async function exportJson() {
  const data = {};
  for (const c of COLS) data[c] = S.data[c];
  // device-only photos travel inside the backup so they can move to another phone or tablet
  const photos = {};
  for (const p of Object.values(S.data.patients)) for (const ph of p.photos || []) {
    if (!ph.local) continue;
    const b = await localPhotoBlob(ph.local);
    if (b) photos[ph.local] = await blobToDataUrl(b);
  }
  saveFile(`dental-co-ass-backup-${today()}.json`, JSON.stringify({ app: 'koasgigi', v: 2, at: new Date().toISOString(), data, photos }), 'application/json');
}
async function importJson(file) {
  try {
    const j = JSON.parse(await file.text());
    if (!j || j.app !== 'koasgigi' || !j.data) throw new Error('bad');
    if (!(await ask(t('importQ'), { ok: t('restore') }))) return;
    const moved = {};
    for (const [id, d] of Object.entries(j.photos || {})) {
      try {
        if (!SAFE_ID.test(id) || typeof d !== 'string' || !d.startsWith('data:image/')) continue;
        const blob = await (await fetch(d)).blob();
        moved[id] = Store.mode === 'cloud' ? await storePhoto(blob, d) : (await putLocalPhoto(id, blob), { local: id });
      } catch (e) { /* skip one bad photo */ }
    }
    let n = 0;
    const now = Date.now();
    for (const c of COLS) {
      const add = {};
      for (const o of Object.values(j.data[c] || {})) {
        // ids end up in the page's HTML: accept only the shape the app makes
        if (!o || typeof o.id !== 'string' || !SAFE_ID.test(o.id)) continue;
        // a newer copy here (or synced from another device) wins over an old backup
        if ((S.data[c][o.id]?.updatedAt || 0) > (o.updatedAt || 0)) continue;
        if (c === 'patients' && Array.isArray(o.photos)) o.photos = o.photos.map(ph => (ph.local && moved[ph.local] ? { ...ph, local: undefined, ...moved[ph.local] } : ph));
        add[o.id] = o; n++;
      }
      if (Store.mode !== 'local') { Object.values(add).forEach(o => put(c, o, true)); continue; }
      // one write per list: saving item by item rewrites the whole list each time
      for (const o of Object.values(add)) add[o.id] = { ...o, updatedAt: now, createdAt: o.createdAt || now };
      S.data[c] = { ...S.data[c], ...add };
      if (!lsSet(LSK + c, S.data[c])) toast(t('storageFull'));
      if (typeof syncChanged === 'function') syncChanged(c, '', false);
    }
    scheduleRender();
    toast(t('imported', { n }));
  } catch (e) { toast(t('importBad')); }
}
async function migrateLocal() {
  if (!(await ask(t('migrateQ'), { ok: t('migrate') }))) return;
  let n = 0;
  for (const c of COLS) for (const o of Object.values(lsGet(LSK + c, {}))) if (o && o.id && !S.data[c][o.id]) { put(c, o, true); n++; }
  scheduleRender();
  toast(t('imported', { n }));
}
async function wipeAll() {
  if (!(await ask(t('wipeQ'), { ok: t('wipe'), danger: true }))) return;
  if (!(await ask(t('wipeQ2'), { ok: t('wipe'), danger: true }))) return;
  for (const c of COLS) for (const id of Object.keys(S.data[c])) { if (c === 'patients') for (const ph of S.data[c][id].photos || []) dropPhoto(ph); del(c, id); }
}
