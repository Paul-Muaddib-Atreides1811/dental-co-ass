/* Export one patient: printable summary (.html), data file (.json) that Restore can read, or plain text. */
'use strict';

const ptLogs = p => sortBy(Object.values(S.data.logs).filter(l => l.patientId === p.id), l => l.date || '', -1);
const ptAppts = p => sortBy(appts().filter(a => a.patientId === p.id), a => (a.date || '') + (a.time || ''), -1);
const safeFileName = s => String(s || 'pasien').normalize('NFKD').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'pasien';

async function photoDataUrl(ph) {
  try {
    if (ph.local) { const b = await localPhotoBlob(ph.local); return b ? await blobToDataUrl(b) : ''; }
    if (ph.asset) { const r = await fetch(photoSrc(ph)); return r.ok ? await blobToDataUrl(await r.blob()) : ''; }
  } catch (e) { /* photo unavailable */ }
  return '';
}

function ptExportName(p, anon) { return anon ? dotInitials(p.name) : p.name; }

function ptExportText(p, anon) {
  const med = p.med || {};
  const a = age(p);
  const L1 = [];
  L1.push(`${t('ptExportDoc')}: ${ptExportName(p, anon)}`);
  const id = [!anon && p.rm ? 'RM ' + p.rm : '', p.sex === 'L' ? t('male') : p.sex === 'P' ? t('female') : '', a != null ? t('ageY', { n: a }) : ''].filter(Boolean).join(' · ');
  if (id) L1.push(id);
  if (!anon && p.phone) L1.push(`${t('contact')}: ${p.phone}`);
  const conds = (med.cond || []).map(c => t('cond_' + c));
  if (med.allergy || conds.length || med.meds || med.bp) {
    L1.push('', `*${t('medAlert')}*`);
    if (med.allergy) L1.push(`- ${t('allergy')}: ${med.allergy}`);
    if (conds.length) L1.push(`- ${conds.join(', ')}`);
    if (med.meds) L1.push(`- ${t('meds')}: ${med.meds}`);
    if (med.bp) L1.push(`- ${t('bp')}: ${med.bp}`);
  }
  if ((p.tags || []).length) L1.push('', `${t('caseTags')}: ${p.tags.map(tagLabel).join(', ')}`);
  const odo = p.odo || {};
  const teeth = Object.keys(odo).filter(n => odo[n] && (odo[n].w || odo[n].n || Object.keys(odo[n].s || {}).length));
  if (teeth.length) {
    const r = dmf(odo);
    L1.push('', `*${t('odontogram')}* (DMF-T ${r.D + r.M + r.F}: D${r.D} M${r.M} F${r.F})`);
    for (const n of teeth.sort()) {
      const d = odo[n];
      const by = {};
      for (const [s, c] of Object.entries(d.s || {})) (by[c] = by[c] || []).push(surfName(Number(n), s));
      const parts = [d.w ? odoLab(d.w) : '', ...Object.entries(by).map(([c, ss]) => `${odoLab(c)} (${ss.join(', ')})`)].filter(Boolean);
      L1.push(`- ${n}: ${parts.join('; ')}${d.n ? ' - ' + d.n : ''}`);
    }
  }
  if ((p.plan || []).length) {
    L1.push('', `*${t('tabPlan')}*`);
    for (const x of p.plan) L1.push(`${x.done ? '[x]' : '[ ]'} ${[x.tooth ? t('tooth') + ' ' + x.tooth : '', x.proc].filter(Boolean).join(' · ')}`);
  }
  const vs = sortBy([...(p.visits || [])], v => v.date + (v.createdAt || ''), -1);
  if (vs.length) {
    L1.push('', `*${t('tabVisits')}*`);
    for (const v of vs) L1.push(`- ${fmtDate(v.date)}${v.att && v.att !== 'came' ? ' (' + t('att_' + v.att) + ')' : ''}${v.tooth ? ' · ' + t('tooth') + ' ' + v.tooth : ''}${v.did ? ': ' + v.did : ''}${v.next ? ` → ${t('nextPlan')}: ${v.next}` : ''}`);
  }
  const logs = ptLogs(p);
  if (logs.length) {
    L1.push('', `*${t('tabLogbook')}*`);
    for (const l of logs) L1.push(`- ${fmtDate(l.date)} · ${reqName(l.reqId)}${l.tooth ? ' · ' + l.tooth : ''}${l.tx ? ' · ' + l.tx : ''} [${stLabel(l.status)}]`);
  }
  const nx = nextAppt(p.id);
  if (nx) L1.push('', `${t('nextAppt')}: ${fmtLong(nx.date)} ${nx.time || ''}${nx.proc ? ' · ' + nx.proc : ''}`);
  if (p.note) L1.push('', `${t('notes')}: ${p.note}`);
  return L1.join('\n');
}
const odoLab = k => L((SURF_TOOLS.find(x => x.k === k) || WHOLE_TOOLS.find(x => x.k === k) || {}).l) || k;

async function ptExportHtml(p, { anon, photos }) {
  const med = p.med || {};
  const a = age(p);
  const conds = (med.cond || []).map(c => t('cond_' + c));
  const name = ptExportName(p, anon);
  const sec = (title, inner) => inner ? `<section><h2>${esc(title)}</h2>${inner}</section>` : '';
  const tbl = (head, rows) => rows.length ? `<table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';

  const idRows = [
    [t('fullName'), esc(name)],
    !anon && p.rm ? ['RM', esc(p.rm)] : null,
    [t('sex'), esc(p.sex === 'L' ? t('male') : p.sex === 'P' ? t('female') : '-')],
    a != null ? [t('ageYears'), esc(a)] : null,
    !anon && p.phone ? [t('contact'), esc(p.phone)] : null,
    !anon && p.address ? [t('address').replace(/\s*\(.*\)$/, ''), esc(p.address)] : null,
    ['Status', esc(t('ps_' + (p.status || 'active')))],
    (p.tags || []).length ? [t('caseTags'), esc(p.tags.map(tagLabel).join(', '))] : null,
  ].filter(Boolean);
  const identity = `<table class="kv"><tbody>${idRows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;

  const medItems = [
    med.allergy ? `<b>${esc(t('allergy'))}:</b> ${esc(med.allergy)}` : '',
    conds.length ? esc(conds.join(', ')) : '',
    med.meds ? `<b>${esc(t('meds'))}:</b> ${esc(med.meds)}` : '',
    med.bp ? `<b>${esc(t('bp'))}:</b> ${esc(med.bp)}` : '',
  ].filter(Boolean);
  const medHtml = medItems.length ? `<div class="alert">${medItems.map(x => `<div>${x}</div>`).join('')}</div>` : `<p class="muted">-</p>`;

  const odo = p.odo || {};
  const hasOdo = Object.keys(odo).length > 0;
  const odoHtml = hasOdo ? `<div class="odowrap">${odoSvg(odo, p.odoMode || 'perm', null)}</div>${odoSummary(odo)}${dmfHtml(odo)}` : `<p class="muted">${esc(t('odoEmpty'))}</p>`;

  const planRows = (p.plan || []).map(x => [x.done ? '✓' : '○', esc(x.tooth || ''), esc(x.proc || ''), esc(x.reqId ? reqName(x.reqId) : '')]);
  const vs = sortBy([...(p.visits || [])], v => v.date + (v.createdAt || ''), -1);
  const visitRows = vs.map(v => [esc(fmtDate(v.date)), esc(t('att_' + (v.att || 'came'))), esc(v.tooth || ''), esc(v.did || ''), esc(v.next || '')]);
  const logRows = ptLogs(p).map(l => [esc(fmtDate(l.date)), esc(deptOf(l.deptId)?.name || ''), esc(reqName(l.reqId)), esc(l.tooth || ''), esc([l.dx, l.tx].filter(Boolean).join(' / ')), esc(l.dpjp || ''), esc(stLabel(l.status))]);
  const apptRows = ptAppts(p).map(x => [esc(fmtDate(x.date)), esc(x.time || ''), esc(x.proc || ''), esc(x.loc || ''), esc(t('as_' + x.status))]);

  let photoHtml = '';
  if (photos && (p.photos || []).length) {
    const items = [];
    for (const ph of sortBy([...p.photos], x => x.date || '')) {
      const src = await photoDataUrl(ph);
      if (!src) continue;
      items.push(`<figure><img src="${esc(src)}" alt=""><figcaption>${esc(t('ph_' + (ph.label || 'before')))}${ph.tooth ? ' · ' + esc(ph.tooth) : ''}${ph.date ? ' · ' + esc(fmtDate(ph.date)) : ''}${ph.note ? '<br>' + esc(ph.note) : ''}</figcaption></figure>`);
    }
    photoHtml = items.length ? `<div class="photos">${items.join('')}</div>` : '';
  }

  const pr = prefs();
  const css = `:root{--ink:#14213d;--muted:#5b6478;--line:#d9dee8;--card:#fff;--pri:#206BCA;--pri-soft:#e6effb;--bad:#c62f34}
*{box-sizing:border-box}body{font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);margin:0;background:#fff}
main{max-width:860px;margin:0 auto;padding:28px 22px 40px}header{border-bottom:3px solid var(--pri);padding-bottom:12px;margin-bottom:18px}
h1{font-size:24px;margin:0 0 4px}h2{font-size:16px;color:var(--pri);margin:0 0 8px;border-bottom:1px solid var(--line);padding-bottom:4px}
section{margin:0 0 20px;break-inside:avoid-page}.muted{color:var(--muted)}.small{font-size:12px}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid var(--line);padding:5px 7px;text-align:left;vertical-align:top}thead th{background:#f3f5f9}
table.kv th{width:32%;background:#f7f8fb;font-weight:600}.alert{background:#fff4f2;border:1px solid #f3c7c3;border-left:4px solid var(--bad);padding:8px 12px;border-radius:6px}
.odowrap{border:1px solid var(--line);border-radius:8px;padding:6px;margin-bottom:10px}.odo{width:100%;height:auto;display:block}
.odo .sf{stroke:var(--ink);stroke-width:1;fill:var(--card);stroke-opacity:.55}.odo .num{font:700 11px sans-serif;fill:var(--muted);text-anchor:middle}
.odo .code{font:800 9.5px ui-monospace,monospace;fill:var(--bad);text-anchor:middle}.odo .ov{stroke:var(--ink);stroke-width:3;fill:none;stroke-linecap:round}
.odo .mid{stroke:var(--line);stroke-width:1.5}.odo .hit{fill:transparent}.sumtbl{margin-bottom:8px}
.dmf{display:flex;gap:8px}.dmf>div{border:1px solid var(--line);border-radius:6px;padding:4px 12px;text-align:center}.dmf b{display:block;font-size:18px}.dmf span{font-size:11px;color:var(--muted)}
.photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}figure{margin:0;break-inside:avoid}figure img{width:100%;border-radius:6px;border:1px solid var(--line)}figcaption{font-size:12px;color:var(--muted)}
footer{margin-top:26px;border-top:1px solid var(--line);padding-top:8px;font-size:11px;color:var(--muted)}
@media print{main{padding:0}@page{margin:14mm}}`;

  return `<!DOCTYPE html>
<html lang="${esc(S.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(t('ptExportDoc'))} - ${esc(name)}</title><style>${css}</style></head>
<body><main>
<header><h1>${esc(name)}</h1><div class="muted small">${esc(t('ptExportDoc'))} · ${esc(fmtLong(today()))}${pr.name ? ' · ' + esc(t('ptExportBy', { n: pr.name })) : ''}</div></header>
${sec(t('ptIdentity'), identity)}
${sec(t('medAlert'), medHtml)}
${sec(t('odontogram'), odoHtml)}
${sec(t('tabPlan'), tbl(['', t('tooth'), t('procedure'), t('requirement')], planRows))}
${sec(t('tabVisits'), tbl([t('date'), t('attendance'), t('tooth'), t('ptDid'), t('nextPlan')], visitRows))}
${sec(t('tabLogbook'), tbl([t('date'), t('department'), t('requirement'), t('tooth'), t('diagnosis') + ' / ' + t('treatment'), 'DPJP', t('status')], logRows))}
${sec(t('ptApptHistory'), tbl([t('date'), t('time'), t('procedure'), t('location'), t('status')], apptRows))}
${p.note ? sec(t('notes'), `<p style="white-space:pre-wrap">${esc(p.note)}</p>`) : ''}
${photoHtml ? sec(t('tabPhotos'), photoHtml) : ''}
<footer>${esc(t('ptExportFoot'))}</footer>
</main></body></html>`;
}

async function ptExportJson(p, { photos }) {
  const data = { patients: { [p.id]: clone(p) }, logs: {}, appts: {} };
  for (const l of ptLogs(p)) data.logs[l.id] = l;
  for (const a of ptAppts(p)) data.appts[a.id] = a;
  const ph = {};
  if (photos) for (const x of p.photos || []) if (x.local) { const b = await localPhotoBlob(x.local); if (b) ph[x.local] = await blobToDataUrl(b); }
  if (!photos) data.patients[p.id].photos = [];
  return JSON.stringify({ app: 'koasgigi', v: 2, at: new Date().toISOString(), scope: 'patient', data, photos: ph });
}

FORMS.ptExport = function ptExportSheet(args = {}) {
  const p = ptOf(args.id);
  if (!p) return;
  const nPh = (p.photos || []).length;
  const dlg = openModal({
    title: t('ptExportTitle', { n: ptLabel(p) }),
    body: `<div class="stack">
      <p class="small muted">${esc(t('ptExportHint'))}</p>
      <label class="check"><input type="checkbox" id="px_anon" ${S.ui.privacy ? 'checked' : ''}>${esc(t('ptExportAnon'))}</label>
      ${nPh ? `<label class="check"><input type="checkbox" id="px_photos">${esc(t('ptExportPhotos', { n: nPh }))}</label>` : ''}
      <div class="stack" style="gap:8px">
        <button class="btn" type="button" id="px_html">${ic('clip', 'sm')}${esc(t('ptExportHtml'))}</button>
        <p class="small muted" style="margin-top:-2px">${esc(t('ptExportHtmlHint'))}</p>
        <button class="btn line" type="button" id="px_json">${ic('download', 'sm')}${esc(t('ptExportJson'))}</button>
        <p class="small muted" style="margin-top:-2px">${esc(t('ptExportJsonHint'))}</p>
        <button class="btn line" type="button" id="px_text">${ic('copy', 'sm')}${esc(t('ptExportText'))}</button>
      </div>
      <div class="alert warn">${ic('alert', 'sm')}<span>${esc(t('ptExportWarn'))}</span></div>
    </div>`,
  });
  const opt = () => ({ anon: !!$('#px_anon', dlg)?.checked, photos: !!$('#px_photos', dlg)?.checked });
  const base = () => `dental-co-ass-${safeFileName(opt().anon ? initials(p.name) : p.name)}-${today()}`;
  const busy = async (btn, fn) => { if (btn.disabled) return; btn.disabled = true; try { await fn(); } catch (e) { toast(t('tryAgain')); } finally { btn.disabled = false; } };
  $('#px_html', dlg).addEventListener('click', e => busy(e.currentTarget, async () => saveFile(base() + '.html', await ptExportHtml(p, opt()), 'text/html')));
  $('#px_json', dlg).addEventListener('click', e => busy(e.currentTarget, async () => saveFile(base() + '.json', await ptExportJson(p, opt()), 'application/json')));
  $('#px_text', dlg).addEventListener('click', () => copyText(ptExportText(p, opt().anon)));
};
