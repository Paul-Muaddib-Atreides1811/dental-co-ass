'use strict';
/* ============ Interactive odontogram (FDI numbering) ============ */

const ODO_ROWS = {
  UP: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  LP: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
  UD: [55, 54, 53, 52, 51, 61, 62, 63, 64, 65],
  LD: [85, 84, 83, 82, 81, 71, 72, 73, 74, 75],
};
const SURF_TOOLS = [
  { k: 'car', c: '#e5484d', l: { id: 'Karies', en: 'Caries' } },
  { k: 'cof', c: '#3b82f6', l: { id: 'Tumpatan komposit', en: 'Composite' } },
  { k: 'gif', c: '#14b8a6', l: { id: 'Tumpatan GIC', en: 'GIC filling' } },
  { k: 'amf', c: '#525a6b', l: { id: 'Tumpatan amalgam', en: 'Amalgam' } },
  { k: 'fis', c: '#f5b400', l: { id: 'Sealant', en: 'Sealant' } },
];
const WHOLE_TOOLS = [
  { k: 'mis', l: { id: 'Gigi hilang', en: 'Missing' } },
  { k: 'rrx', l: { id: 'Sisa akar', en: 'Root remnant' } },
  { k: 'rct', l: { id: 'Sudah PSA', en: 'Root-filled' } },
  { k: 'nvt', l: { id: 'Non-vital', en: 'Non-vital' } },
  { k: 'poc', l: { id: 'Mahkota', en: 'Crown' } },
  { k: 'cfr', l: { id: 'Fraktur', en: 'Fracture' } },
  { k: 'une', l: { id: 'Belum erupsi', en: 'Unerupted' } },
  { k: 'imp', l: { id: 'Impaksi', en: 'Impacted' } },
];
const SURF_COLOR = Object.fromEntries(SURF_TOOLS.map(x => [x.k, x.c]));
const isWholeTool = k => WHOLE_TOOLS.some(x => x.k === k);

const CW = 46, G = 36, MG = 16, PADX = 8;
function slotX(slot) { return PADX + slot * CW + (slot >= 8 ? MG : 0) + (CW - G) / 2; }
function toothSlot(n) {
  const q = Math.floor(n / 10), u = n % 10;
  if (q === 1 || q === 4) return 8 - u;
  if (q === 2 || q === 3) return 7 + u;
  if (q === 5 || q === 8) return 8 - u;
  return 7 + u;
}
function surfMap(n) {
  const q = Math.floor(n / 10);
  const upper = [1, 2, 5, 6].includes(q);
  const vleft = [1, 4, 5, 8].includes(q);
  return { top: upper ? 'B' : 'L', bottom: upper ? 'L' : 'B', left: vleft ? 'D' : 'M', right: vleft ? 'M' : 'D', center: 'O' };
}
function surfName(n, s) {
  const u = n % 10, q = Math.floor(n / 10);
  const anterior = u <= 3;
  const upper = [1, 2, 5, 6].includes(q);
  if (s === 'O') return anterior ? 'I' : 'O';
  if (s === 'L') return upper ? 'P' : 'L';
  if (s === 'B') return anterior ? 'La' : 'B';
  return s;
}
function polys(x, y, g = G) {
  const a = g * 0.3, b = g * 0.7;
  return {
    top: `${x},${y} ${x + g},${y} ${x + b},${y + a} ${x + a},${y + a}`,
    bottom: `${x},${y + g} ${x + g},${y + g} ${x + b},${y + b} ${x + a},${y + b}`,
    left: `${x},${y} ${x + a},${y + a} ${x + a},${y + b} ${x},${y + g}`,
    right: `${x + g},${y} ${x + b},${y + a} ${x + b},${y + b} ${x + g},${y + g}`,
    center: `${x + a},${y + a} ${x + b},${y + a} ${x + b},${y + b} ${x + a},${y + b}`,
  };
}
function overlay(w, x, y, g = G) {
  const k = g / 36;
  const P = (px, py) => `${x + px * k},${y + py * k}`;
  switch (w) {
    case 'mis': return `<path class="ov" d="M${P(4, 4)} L${P(32, 32)} M${P(32, 4)} L${P(4, 32)}"/>`;
    case 'rrx': return `<path class="ov" d="M${P(5, 19)} L${P(13, 30)} L${P(31, 4)}"/>`;
    case 'rct': return `<path d="M${P(11, 12)} L${P(25, 12)} L${P(18, 26)} Z" fill="var(--ink)" pointer-events="none"/>`;
    case 'nvt': return `<circle cx="${x + 18 * k}" cy="${y + 18 * k}" r="${7 * k}" class="ov" style="stroke-width:${2.5 * k}"/>`;
    case 'poc': return `<rect x="${x - 2 * k}" y="${y - 2 * k}" width="${g + 4 * k}" height="${g + 4 * k}" rx="${4 * k}" class="ov" style="stroke:#8b5cf6"/>`;
    case 'cfr': return `<path class="ov" d="M${P(10, 3)} L${P(20, 14)} L${P(13, 20)} L${P(25, 33)}"/>`;
    case 'une': case 'imp': return `<rect x="${x}" y="${y}" width="${g}" height="${g}" fill="var(--card)" opacity=".6" pointer-events="none"/><rect x="${x - 2 * k}" y="${y - 2 * k}" width="${g + 4 * k}" height="${g + 4 * k}" class="ov" style="stroke-dasharray:${4 * k} ${3 * k};stroke-width:${2 * k}"/>`;
    default: return '';
  }
}
function toothSvg(n, data, x, y, sel) {
  const p = polys(x, y), m = surfMap(n), s = (data && data.s) || {};
  let out = `<g data-tooth="${n}" class="${sel ? 'sel' : ''}">`;
  for (const pos of ['top', 'bottom', 'left', 'right', 'center']) {
    const code = s[m[pos]];
    out += `<polygon class="sf" points="${p[pos]}" data-t="${n}" data-s="${m[pos]}"${code ? ` style="fill:${SURF_COLOR[code] || 'var(--card)'}"` : ''}><title>${n} ${surfName(n, m[pos])}</title></polygon>`;
  }
  if (data && data.w) out += overlay(data.w, x, y);
  return out + '</g>';
}
function odoSvg(odo, mode, sel) {
  odo = odo || {};
  const rows = mode === 'prim' ? [['UD', 1], ['LD', 0]] : mode === 'mixed' ? [['UP', 1], ['UD', 1], ['LD', 0], ['LP', 0]] : [['UP', 1], ['LP', 0]];
  const RH = 72;
  const W = PADX * 2 + 16 * CW + MG;
  const H = rows.length * RH + 14;
  let y = 4, out = '', midY = 0;
  rows.forEach(([key, upper], i) => {
    if (i > 0 && rows[i - 1][1] === 1 && upper === 0) { midY = y + 4; y += 10; }
    for (const n of ODO_ROWS[key]) {
      const x = slotX(toothSlot(n));
      const d = odo[n];
      const gy = upper ? y + 16 : y + 18;
      const numY = upper ? y + 11 : y + 68;
      const codeY = upper ? y + 66 : y + 13;
      out += `<text class="num" x="${x + G / 2}" y="${numY}" data-tn="${n}" style="cursor:pointer">${n}</text>`;
      out += toothSvg(n, d, x, gy, String(sel) === String(n));
      const codes = d ? [d.w, ...Object.values(d.s || {})].filter(Boolean) : [];
      if (codes.length) out += `<text class="code" x="${x + G / 2}" y="${codeY}">${esc([...new Set(codes)].slice(0, 2).join(' '))}</text>`;
      if (d && d.n) out += `<circle cx="${x + G - 1}" cy="${gy + 1}" r="3.5" fill="var(--pri)" pointer-events="none"/>`;
    }
    y += RH;
  });
  const mx = PADX + 8 * CW + MG / 2;
  out = `<line class="mid" x1="${mx}" y1="2" x2="${mx}" y2="${H - 2}"/>` + (midY ? `<line class="mid" x1="${PADX}" y1="${midY}" x2="${W - PADX}" y2="${midY}"/>` : '') + out;
  return `<svg class="odo" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('odontogram'))}">${out}</svg>`;
}

function odoToolsHtml() {
  const cur = S.ui.odoTool;
  const s = SURF_TOOLS.map(x => `<button type="button" class="tool ${cur === x.k ? 'on' : ''}" data-tool="${x.k}"><i style="background:${x.c}"></i>${esc(L(x.l))}<code>${x.k}</code></button>`).join('');
  const w = WHOLE_TOOLS.map(x => `<button type="button" class="tool ${cur === x.k ? 'on' : ''}" data-tool="${x.k}">${esc(L(x.l))}<code>${x.k}</code></button>`).join('');
  return `${s}${w}<button type="button" class="tool ${cur === 'clr' ? 'on' : ''}" data-tool="clr">${ic('x', 'sm')}${esc(t('erase'))}</button>`;
}

function odoSummary(odo) {
  const keys = Object.keys(odo || {}).map(Number).filter(n => {
    const d = odo[n];
    return d && (d.w || d.n || Object.keys(d.s || {}).length);
  });
  if (!keys.length) return `<p class="muted small">${esc(t('odoEmpty'))}</p>`;
  const order = [...ODO_ROWS.UP, ...ODO_ROWS.UD, ...ODO_ROWS.LD, ...ODO_ROWS.LP];
  keys.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const lab = k => L((SURF_TOOLS.find(x => x.k === k) || WHOLE_TOOLS.find(x => x.k === k) || {}).l) || k;
  const rows = keys.map(n => {
    const d = odo[n];
    const by = {};
    for (const [s, c] of Object.entries(d.s || {})) (by[c] = by[c] || []).push(surfName(n, s));
    const parts = [];
    if (d.w) parts.push(`<b>${esc(d.w)}</b> ${esc(lab(d.w))}`);
    for (const [c, ss] of Object.entries(by)) parts.push(`<b>${esc(c)}</b> ${esc(lab(c))} (${esc(ss.join(', '))})`);
    return `<tr><td><b>${n}</b></td><td>${parts.join(' · ')}${d.n ? `<div class="muted small">${esc(d.n)}</div>` : ''}</td></tr>`;
  }).join('');
  return `<table class="sumtbl"><thead><tr><th>${esc(t('tooth'))}</th><th>${esc(t('condition'))}</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function dmf(odo) {
  const r = { D: 0, M: 0, F: 0, d: 0, e: 0, f: 0 };
  for (const [k, v] of Object.entries(odo || {})) {
    const n = Number(k), q = Math.floor(n / 10), prim = q >= 5;
    if (!v) continue;
    const codes = Object.values(v.s || {});
    const car = codes.includes('car') || v.w === 'rrx' || v.w === 'cfr';
    const fill = codes.some(c => ['cof', 'gif', 'amf'].includes(c)) || v.w === 'poc' || v.w === 'rct';
    if (v.w === 'mis') prim ? r.e++ : r.M++;
    else if (car) prim ? r.d++ : r.D++;
    else if (fill) prim ? r.f++ : r.F++;
  }
  return r;
}
function dmfHtml(odo) {
  const r = dmf(odo);
  const perm = `<div><b>${r.D}</b><span>D</span></div><div><b>${r.M}</b><span>M</span></div><div><b>${r.F}</b><span>F</span></div><div><b style="color:var(--pri)">${r.D + r.M + r.F}</b><span>DMF-T</span></div>`;
  const prim = `<div><b>${r.d}</b><span>d</span></div><div><b>${r.e}</b><span>e</span></div><div><b>${r.f}</b><span>f</span></div><div><b style="color:var(--pri)">${r.d + r.e + r.f}</b><span>def-t</span></div>`;
  return `<div class="dmf">${perm}</div>${r.d + r.e + r.f ? `<div class="dmf" style="margin-top:8px">${prim}</div>` : ''}<p class="muted small" style="margin-top:6px">${esc(t('dmfNote'))}</p>`;
}

/* odontogram block: tools + chart + summary. ctx = {id, get(), save(odo), mode, setMode(m)} */
const ODO_CTX = {};
function odoBlock(ctx) {
  ODO_CTX[ctx.id] = ctx;
  const mode = ctx.mode || 'perm';
  return `<div class="odoblk" data-odo="${ctx.id}">
    <div class="row between wrap" style="margin-bottom:8px">${segHtml('odomode-' + ctx.id, [['perm', t('odoPerm')], ['mixed', t('odoMixed')], ['prim', t('odoPrim')]], mode)}
    <span class="muted small">${esc(t('odoHint'))}</span></div>
    <div class="odo-tools" role="toolbar">${odoToolsHtml()}</div>
    <div class="odo-wrap">${odoSvg(ctx.get(), mode, S.ui.odoSel)}</div>
    <div class="grid2 sec" style="margin-top:16px"><div>${odoSummary(ctx.get())}</div><div>${dmfHtml(ctx.get())}</div></div>
  </div>`;
}
function bindOdo(root) {
  $$('.odoblk', root).forEach(blk => {
    const ctx = ODO_CTX[blk.dataset.odo];
    if (!ctx) return;
    bindSeg(blk, 'odomode-' + ctx.id, m => ctx.setMode(m));
    $('.odo-tools', blk).addEventListener('click', e => {
      const b = e.target.closest('[data-tool]');
      if (!b) return;
      S.ui.odoTool = b.dataset.tool;
      $$('.tool', blk).forEach(x => x.classList.toggle('on', x === b));
    });
    const svg = $('svg.odo', blk);
    svg.addEventListener('click', e => {
      const tn = e.target.closest('[data-tn]');
      if (tn) { toothSheet(ctx, Number(tn.dataset.tn)); return; }
      const sf = e.target.closest('[data-t]');
      if (!sf) return;
      const n = Number(sf.dataset.t), s = sf.dataset.s;
      const tool = S.ui.odoTool;
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      const big = G * scale >= 30;
      if (isWholeTool(tool)) { applyOdo(ctx, n, null, tool); return; }
      if (big) applyOdo(ctx, n, s, tool);
      else toothSheet(ctx, n);
    });
  });
}
function applyOdo(ctx, n, s, tool) {
  const odo = clone(ctx.get() || {});
  const d = odo[n] || { s: {} };
  d.s = d.s || {};
  if (isWholeTool(tool)) d.w = d.w === tool ? '' : tool;
  else if (tool === 'clr') { if (s) delete d.s[s]; else { d.s = {}; d.w = ''; } }
  else if (s) d.s[s] = d.s[s] === tool ? undefined : tool;
  for (const k of Object.keys(d.s)) if (!d.s[k]) delete d.s[k];
  if (!d.w) delete d.w;
  if (!Object.keys(d.s).length && !d.w && !d.n) delete odo[n]; else odo[n] = d;
  S.ui.odoSel = n;
  ctx.save(odo);
}
function toothSheet(ctx, n) {
  S.ui.odoSel = n;
  const draw = () => {
    const d = (ctx.get() || {})[n] || {};
    const p = polys(2, 2, 36), m = surfMap(n), s = d.s || {};
    const cent = { top: [20, 8], bottom: [20, 33], left: [7, 20.5], right: [33, 20.5], center: [20, 21] };
    let g = '';
    for (const pos of ['top', 'bottom', 'left', 'right', 'center']) {
      const code = s[m[pos]];
      g += `<polygon class="sf" points="${p[pos]}" data-s="${m[pos]}"${code ? ` style="fill:${SURF_COLOR[code]}"` : ''}/><text class="lbl" x="${cent[pos][0]}" y="${cent[pos][1]}">${surfName(n, m[pos])}</text>`;
    }
    if (d.w) g += overlay(d.w, 2, 2, 36);
    return `<svg viewBox="0 0 40 40" role="img" aria-label="${esc(t('tooth'))} ${n}">${g}</svg>`;
  };
  const d0 = (ctx.get() || {})[n] || {};
  const dlg = openModal({
    title: `${t('tooth')} ${n}`,
    body: `<div class="tsheet stack"><div id="tsvg">${draw()}</div>
      <p class="muted small" style="text-align:center">${esc(t('tsheetHint'))}</p>
      <div class="odo-tools" style="flex-wrap:wrap" id="tstools">${odoToolsHtml()}</div>
      ${fld(t('toothNote'), inp('tnote', d0.n || '', `placeholder="${esc(t('toothNotePh'))}"`))}</div>`,
    foot: `<button class="btn danger" type="button" id="tclr">${esc(t('clearTooth'))}</button><button class="btn" type="button" id="tdone">${esc(t('done'))}</button>`,
  });
  const refresh = () => { $('#tsvg', dlg).innerHTML = draw(); };
  $('#tstools', dlg).addEventListener('click', e => {
    const b = e.target.closest('[data-tool]');
    if (!b) return;
    S.ui.odoTool = b.dataset.tool;
    $$('#tstools .tool', dlg).forEach(x => x.classList.toggle('on', x === b));
    if (isWholeTool(b.dataset.tool)) { applyOdo(ctx, n, null, b.dataset.tool); refresh(); }
  });
  $('#tsvg', dlg).addEventListener('click', e => {
    const sf = e.target.closest('[data-s]');
    if (!sf) return;
    if (isWholeTool(S.ui.odoTool)) { toast(t('pickSurfTool')); return; }
    applyOdo(ctx, n, sf.dataset.s, S.ui.odoTool);
    refresh();
  });
  $('#tclr', dlg).addEventListener('click', () => { applyOdo(ctx, n, null, 'clr'); refresh(); });
  $('#tdone', dlg).addEventListener('click', () => {
    const note = val('tnote', dlg);
    const odo = clone(ctx.get() || {});
    const d = odo[n] || { s: {} };
    if ((d.n || '') !== note) {
      d.n = note;
      if (!note) delete d.n;
      if (!Object.keys(d.s || {}).length && !d.w && !d.n) delete odo[n]; else odo[n] = d;
      ctx.save(odo);
    }
    closeModal();
  });
}
