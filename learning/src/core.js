/* Everpure Storage Learning Guide — core engine (no dependencies).
   Section files call Atlas.addSection({...}); see learning/AUTHORING.md for the API. */
(function () {
  'use strict';

  // ------------------------------------------------------------------ i18n
  const store = {
    get(k, d) { try { const v = localStorage.getItem('epg:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('epg:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const Atlas = window.Atlas = {
    sections: [], terms: {}, lang: 'en', listeners: {}, chapters: window.ATLAS_CHAPTERS || {},
    repo: 'https://github.com/FrankHuang94/storage-_db_claude/blob/claude/affectionate-gates-srw7gi/',
    on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
    emit(ev, arg) { (this.listeners[ev] || []).forEach(fn => { try { fn(arg); } catch (e) { console.error(e); } }); },
    addSection(s) { this.sections.push(s); },
    addTerms(obj) { Object.assign(this.terms, obj); },
  };
  /** Inline bilingual text. */
  const T = window.T = (en, zh) => `<span class="en" lang="en">${en}</span><span class="zh" lang="zh-CN">${zh == null ? en : zh}</span>`;
  /** Block bilingual HTML (each side may contain <p>, <ul>, ...). */
  const TB = window.TB = (en, zh) => `<div class="en" lang="en">${en}</div><div class="zh" lang="zh-CN">${zh == null ? en : zh}</div>`;
  /** Current-language string (for JS-generated text that cannot hold both). */
  const L = window.L = (en, zh) => (Atlas.lang === 'zh' ? (zh == null ? en : zh) : en);
  /** {en, zh} object or plain string -> inline bilingual HTML. */
  const TX = window.TX = (o) => (o == null ? '' : typeof o === 'string' ? o : T(o.en, o.zh));
  const LX = window.LX = (o) => (o == null ? '' : typeof o === 'string' ? o : L(o.en, o.zh));
  /** Glossary term with hover/tap tooltip. key must exist in Atlas.terms. */
  window.G = (key, label) => `<span class="term" tabindex="0" data-term="${key}">${label || key}</span>`;

  const Fmt = window.Fmt = {
    num(v, d = 0) { if (!isFinite(v)) return '—'; return Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); },
    sig(v, s = 3) { if (!isFinite(v)) return '—'; if (v === 0) return '0'; const d = Math.max(0, s - 1 - Math.floor(Math.log10(Math.abs(v)))); return Fmt.num(v, Math.min(d, 6)); },
    usd(v, d = 0) { if (!isFinite(v)) return '—'; const a = Math.abs(v);
      if (a >= 1e9) return '$' + Fmt.sig(v / 1e9, 3) + 'B'; if (a >= 1e6) return '$' + Fmt.sig(v / 1e6, 3) + 'M';
      if (a >= 1e4) return '$' + Fmt.num(v / 1e3, 0) + 'K'; return '$' + Fmt.num(v, d); },
    bytes(gb) { if (!isFinite(gb)) return '—'; if (gb >= 1e6) return Fmt.sig(gb / 1e6, 3) + ' PB'; if (gb >= 1e3) return Fmt.sig(gb / 1e3, 3) + ' TB';
      if (gb >= 1) return Fmt.sig(gb, 3) + ' GB'; return Fmt.sig(gb * 1e3, 3) + ' MB'; },
    pct(v, d = 0) { return isFinite(v) ? Fmt.num(v * 100, d) + '%' : '—'; },
    dur(sec) { if (!isFinite(sec)) return '—'; if (sec < 1) return Fmt.sig(sec * 1000, 2) + ' ms'; if (sec < 120) return Fmt.sig(sec, 3) + ' s';
      if (sec < 7200) return Fmt.sig(sec / 60, 3) + ' min'; return Fmt.sig(sec / 3600, 3) + ' h'; },
  };

  // ------------------------------------------------------------------ SVG helpers
  const Svg = window.Svg = {
    /** Wrap inner SVG markup. */
    wrap(w, h, inner, cls = '') { return `<svg viewBox="0 0 ${w} ${h}" class="${cls}" role="img" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`; },
    /** Bilingual text; label may be string or {en,zh}; '\n' splits lines. */
    text(x, y, label, cls = 'note', anchor = 'start', lh = 15) {
      const one = (s, lang) => {
        const lines = String(s).split('\n');
        const dy0 = -((lines.length - 1) * lh) / 2;
        return `<text class="${cls} ${lang}" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="middle">` +
          lines.map((ln, i) => `<tspan x="${x}" dy="${i === 0 ? dy0 : lh}">${ln}</tspan>`).join('') + `</text>`;
      };
      if (label == null) return '';
      if (typeof label === 'string') return one(label, '').replace('class="' + cls + ' "', 'class="' + cls + '"');
      return one(label.en, 'en') + one(label.zh == null ? label.en : label.zh, 'zh');
    },
    /** Node box with id (for highlighting), centered label and optional sub-label. kind: compute|media|memory|net|client */
    box(id, x, y, w, h, label, opts = {}) {
      const kind = opts.kind ? ' kind-' + opts.kind : '';
      const nl = Math.max(...(typeof label === 'string' || label == null ? [label || ''] : [label.en || '', label.zh || '']).map(s => String(s).split('\n').length));
      const block = nl * 14 + (opts.sub ? 13 : 0), top = y + h / 2 - block / 2;
      const cy = top + nl * 7, sy = top + nl * 14 + 7;
      return `<g id="${id}" class="node${kind}" data-cx="${x + Math.min(16, w / 4)}" data-cy="${y + h / 2}">` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${opts.rx == null ? 8 : opts.rx}"/>` +
        Svg.text(x + w / 2, cy, label, 'nlabel', 'middle', 14) +
        (opts.sub ? Svg.text(x + w / 2, sy, opts.sub, 'nsub', 'middle', 12) : '') +
        `<path class="failmark" d="M${x + w - 18} ${y + 6} l12 12 M${x + w - 6} ${y + 6} l-12 12"/>` +
        `</g>`;
    },
    /** Dashed group outline with a caption at top-left. */
    group(x, y, w, h, label, id) {
      return `<g class="group"${id ? ` id="${id}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
        Svg.text(x + 10, y + 12, label, 'glabel', 'start') + `</g>`;
    },
    /** Edge through points [[x,y],...]. opts: {arrow:true|'both'|false, label, lx, ly} */
    edge(id, pts, opts = {}) {
      const d = 'M' + pts.map(p => p.join(' ')).join(' L');
      const cls = 'edge' + (opts.arrow === 'both' ? ' both' : opts.arrow === false ? '' : ' arrow');
      let lab = '';
      if (opts.label) {
        const mid = pts[Math.floor((pts.length - 1) / 2)], nxt = pts[Math.floor((pts.length - 1) / 2) + 1] || mid;
        const lx = opts.lx != null ? opts.lx : (mid[0] + nxt[0]) / 2, ly = opts.ly != null ? opts.ly : (mid[1] + nxt[1]) / 2 - 8;
        lab = Svg.text(lx, ly, opts.label, 'elabel', 'middle');
      }
      return `<path id="${id}" class="${cls}" d="${d}"/>${lab}`;
    },
  };

  // ------------------------------------------------------------------ UI blocks (string builders)
  const CALLOUT_TITLES = {
    takeaway: { en: 'Key takeaway', zh: '要点', icon: '★' },
    example: { en: 'Worked example', zh: '算例', icon: '∑' },
    bridge: { en: 'Semiconductor bridge', zh: '半导体类比', icon: '⌁' },
    caution: { en: 'Watch out', zh: '注意', icon: '!' },
    why: { en: 'Why it matters for Everpure', zh: '对 Everpure 的意义', icon: '◆' },
  };
  const UI = window.UI = {
    callout(kind, en, zh, title) {
      const t = title || CALLOUT_TITLES[kind] || CALLOUT_TITLES.takeaway;
      return `<div class="callout ${kind}"><div class="ct"><span>${t.icon || '•'}</span>${T(t.en, t.zh)}</div>${TB(en, zh)}</div>`;
    },
    keypoints(items) { return `<ol class="keypoints">${items.map(([en, zh]) => `<li>${T(en, zh)}</li>`).join('')}</ol>`; },
    /** Subsection wrapper with anchor id `${sectionId}-${subId}`. */
    sub(sectionId, subId, title, html) {
      return `<section class="sub" id="${sectionId}-${subId}" data-sub="${subId}"><h2>${TX(title)}</h2>${html}</section>`;
    },
    table(headers, rows, opts = {}) {
      return `<div class="tablewrap"><table class="${opts.cls || ''}"><thead><tr>${headers.map(h => `<th>${TX(h)}</th>`).join('')}</tr></thead>` +
        `<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${TX(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
    acc(title, html, open = false) {
      return `<details class="acc"${open ? ' open' : ''}><summary>${TX(title)}</summary><div class="body">${html}</div></details>`;
    },
    timeline(items) {
      return `<div class="tl">${items.map(i => `<div class="tl-item"><div class="d">${TX(i.date)}</div><div class="tt">${TX(i.title)}</div>` +
        (i.text ? `<div class="tx">${TX(i.text)}</div>` : '') + `</div>`).join('')}</div>`;
    },
    figure(svg, caption) { return `<div class="figure">${svg}${caption ? `<div class="caption">${TX(caption)}</div>` : ''}</div>`; },
    claim(kind) { // labels for private-company / vendor figures
      const m = { company: { en: 'company-stated', zh: '公司自述' }, press: { en: 'reported by press', zh: '媒体报道' },
        estimate: { en: 'estimate', zh: '估算' }, vendor: { en: 'vendor claim', zh: '厂商宣称' }, judgment: { en: 'atlas judgment', zh: '本图谱判断' },
        illustrative: { en: 'illustrative', zh: '示意' } };
      return `<span class="label-claim">${TX(m[kind] || kind)}</span>`;
    },
    src(text) { return `<div class="src">${TX(text)}</div>`; },

    // ------------------------------------------------ mounted components
    tabs(host, items) {
      host.classList.add('tabs');
      host.innerHTML = `<div class="tablist">${items.map((it, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'on' : ''}">${TX(it.label)}</button>`).join('')}</div>` +
        items.map((it, i) => `<div class="tabpanel ${i === 0 ? 'on' : ''}" data-i="${i}">${it.html}</div>`).join('');
      host.querySelector('.tablist').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        host.querySelectorAll('.tablist button').forEach(x => x.classList.toggle('on', x === b));
        host.querySelectorAll(':scope > .tabpanel').forEach(p => p.classList.toggle('on', p.dataset.i === b.dataset.i));
        const it = items[+b.dataset.i]; if (it.onShow) it.onShow(host.querySelector(`:scope > .tabpanel[data-i="${b.dataset.i}"]`));
      });
      items.forEach((it, i) => { if (it.mount) it.mount(host.querySelector(`:scope > .tabpanel[data-i="${i}"]`)); });
      return host;
    },

    /** Step-through architecture diagram. cfg: {title, svg, modes:[{key,label,fail?:bool, failIds?:[], steps:[{title,text,hl,fail,dim,token}]}], note} */
    walkthrough(host, cfg) {
      host.classList.add('wt');
      host.innerHTML = `<div class="wt-head"><div class="wt-title">${TX(cfg.title)}</div><div class="wt-modes">` +
        cfg.modes.map((m, i) => `<button type="button" data-m="${i}" class="${m.fail ? 'fail ' : ''}${i === 0 ? 'on' : ''}">${TX(m.label)}</button>`).join('') +
        `</div></div><div class="wt-body"><div class="wt-stage">${cfg.svg}</div><div class="wt-panel">` +
        `<div class="wt-step"></div><h4></h4><div class="wt-text"></div>` +
        `<div class="wt-ctrl"><button type="button" class="prev">◀</button><button type="button" class="next primary">${T('Next', '下一步')} ▶</button>` +
        `<button type="button" class="play" title="Play">⏵</button><div class="wt-dots"></div></div></div></div>` +
        (cfg.note ? `<div style="padding:8px 14px;border-top:1px solid var(--line)" class="small">${TX(cfg.note)}</div>` : '');
      const svg = host.querySelector('svg');
      const ns = 'http://www.w3.org/2000/svg';
      const token = document.createElementNS(ns, 'circle');
      token.setAttribute('r', '8'); token.setAttribute('class', 'token'); token.style.opacity = '0';
      svg.appendChild(token);
      let mi = 0, si = 0, timer = null;
      const stepLbl = host.querySelector('.wt-step'), h4 = host.querySelector('.wt-panel h4'), txt = host.querySelector('.wt-text');
      const dots = host.querySelector('.wt-dots'), prev = host.querySelector('.prev'), next = host.querySelector('.next'), play = host.querySelector('.play');
      function centerOf(id) {
        const el = svg.getElementById ? svg.getElementById(id) : svg.querySelector('#' + id);
        if (!el) return null;
        if (el.dataset && el.dataset.cx) return [+el.dataset.cx, +el.dataset.cy];
        try { const b = el.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; } catch (e) { return null; }
      }
      function apply() {
        const m = cfg.modes[mi], st = m.steps[si];
        svg.querySelectorAll('.hl,.failed,.dim').forEach(el => el.classList.remove('hl', 'failed', 'dim'));
        const add = (ids, c) => (ids || []).forEach(id => { const el = svg.querySelector('#' + CSS.escape(id)); if (el) el.classList.add(c); });
        add(m.failIds, 'failed'); add(st.fail, 'failed'); add(st.hl, 'hl'); add(st.dim, 'dim');
        const c = st.token ? centerOf(st.token) : null;
        if (c) { token.style.opacity = '1'; token.setAttribute('transform', `translate(${c[0]} ${c[1]})`); token.style.transform = `translate(${c[0]}px, ${c[1]}px)`; token.removeAttribute('transform'); }
        else token.style.opacity = '0';
        stepLbl.innerHTML = T(`Step ${si + 1} of ${m.steps.length}`, `第 ${si + 1} 步 / 共 ${m.steps.length} 步`);
        h4.innerHTML = TX(st.title); txt.innerHTML = st.text ? (typeof st.text === 'string' ? st.text : TB(st.text.en, st.text.zh)) : '';
        dots.innerHTML = m.steps.map((_, i) => `<i data-i="${i}" class="${i === si ? 'on' : ''}"></i>`).join('');
        prev.disabled = si === 0; next.disabled = si === m.steps.length - 1;
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; play.textContent = '⏵'; } }
      host.querySelector('.wt-modes').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; stop();
        mi = +b.dataset.m; si = 0;
        host.querySelectorAll('.wt-modes button').forEach(x => x.classList.toggle('on', x === b)); apply();
      });
      prev.addEventListener('click', () => { stop(); if (si > 0) { si--; apply(); } });
      next.addEventListener('click', () => { stop(); if (si < cfg.modes[mi].steps.length - 1) { si++; apply(); } });
      dots.addEventListener('click', e => { const d = e.target.closest('i'); if (!d) return; stop(); si = +d.dataset.i; apply(); });
      play.addEventListener('click', () => {
        if (timer) return stop();
        if (si >= cfg.modes[mi].steps.length - 1) { si = 0; apply(); }
        play.textContent = '⏸';
        timer = setInterval(() => { if (si < cfg.modes[mi].steps.length - 1) { si++; apply(); } else stop(); }, 2800);
      });
      apply();
      return host;
    },

    /** Interactive calculator. cfg: {title, inputs:[{id,label,min,max,step,value,unit,fmt,help,options}], presets:[{label,values}], compute(v)->{outputs:[{label,value,sub,tone}], explain, chart}} */
    calculator(host, cfg) {
      host.classList.add('calc');
      const vals = {}; cfg.inputs.forEach(i => { vals[i.id] = i.value; });
      const inputHTML = i => {
        const ctrl = i.options
          ? `<select data-id="${i.id}">${i.options.map(o => `<option value="${o.value}"${o.value == i.value ? ' selected' : ''}>${LX(o.label)}</option>`).join('')}</select>`
          : `<input type="range" data-id="${i.id}" min="${i.min}" max="${i.max}" step="${i.step || 1}" value="${i.value}">`;
        return `<div class="calc-in"><div class="lab"><span>${TX(i.label)}</span><span class="val" data-v="${i.id}"></span></div>${ctrl}` +
          (i.help ? `<div class="help">${TX(i.help)}</div>` : '') + `</div>`;
      };
      host.innerHTML = `<div class="calc-head"><div class="t">${TX(cfg.title)}</div>` +
        (cfg.presets ? `<div class="presets">${cfg.presets.map((p, k) => `<button type="button" data-p="${k}">${TX(p.label)}</button>`).join('')}</div>` : '') +
        `</div><div class="calc-body"><div class="calc-inputs">${cfg.inputs.map(inputHTML).join('')}</div><div class="calc-out"></div></div>`;
      const out = host.querySelector('.calc-out');
      const showVal = i => {
        const el = host.querySelector(`[data-v="${i.id}"]`); const v = vals[i.id];
        if (i.options) { el.textContent = ''; return; }
        const u = i.unit ? (typeof i.unit === 'string' ? i.unit : LX(i.unit)) : '';
        el.textContent = (i.fmt ? i.fmt(v) : Fmt.sig(v, 4)) + (u ? ' ' + u : '');
      };
      function render() {
        cfg.inputs.forEach(showVal);
        let r; try { r = cfg.compute(Object.assign({}, vals)); } catch (e) { console.error(e); r = { outputs: [], explain: 'Error: ' + e.message }; }
        out.innerHTML = `<div class="outs">${(r.outputs || []).map(o => `<div class="out ${o.tone || ''}"><div class="ol">${TX(o.label)}</div>` +
          `<div class="ov">${o.value}</div>${o.sub ? `<div class="os">${TX(o.sub)}</div>` : ''}</div>`).join('')}</div>` +
          (r.chart || '') + `<div class="calc-explain">${r.explain || ''}</div>`;
      }
      host.addEventListener('input', e => {
        const id = e.target.dataset && e.target.dataset.id; if (!id) return;
        const inp = cfg.inputs.find(i => i.id === id);
        vals[id] = inp.options ? (isNaN(+e.target.value) ? e.target.value : +e.target.value) : +e.target.value; render();
      });
      host.addEventListener('change', e => { if (e.target.tagName === 'SELECT') e.target.dispatchEvent(new Event('input', { bubbles: true })); });
      if (cfg.presets) host.querySelector('.presets').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        Object.assign(vals, cfg.presets[+b.dataset.p].values);
        cfg.inputs.forEach(i => { const c = host.querySelector(`[data-id="${i.id}"]`); if (c) c.value = vals[i.id]; });
        render();
      });
      Atlas.on('lang', () => {
        cfg.inputs.forEach(i => { if (i.options) { const s = host.querySelector(`select[data-id="${i.id}"]`); [...s.options].forEach((o, k) => { o.textContent = LX(i.options[k].label); }); } });
        render();
      });
      render();
      return host;
    },

    /** Ratings matrix / comparison explorer. cfg: {cols:[{key,label,color}], rows:[{key,label,group,cells:{col:{r,t,d}}}], groups:[{key,label}], legend:true, rowHeader:{en,zh}} */
    matrix(host, cfg) {
      const SYM = { 3: '●', 2: '◐', 1: '○', 0: '✕' };
      let group = 'all', focus = null;
      const head = cfg.rowHeader || { en: '', zh: '' };
      function draw() {
        const rows = cfg.rows.filter(r => group === 'all' || r.group === group);
        host.innerHTML =
          (cfg.groups ? `<div class="mx-controls"><span class="lbl">${T('Show', '显示')}:</span><button type="button" data-g="all" class="${group === 'all' ? 'on' : ''}">${T('All', '全部')}</button>` +
            cfg.groups.map(g => `<button type="button" data-g="${g.key}" class="${group === g.key ? 'on' : ''}">${TX(g.label)}</button>`).join('') + `</div>` : '') +
          `<div class="mx-controls"><span class="lbl">${T('Focus', '聚焦')}:</span>` +
          cfg.cols.map(c => `<button type="button" data-f="${c.key}" class="${focus === c.key ? 'on' : ''}"><span class="swatch" style="background:${c.color || 'var(--accent)'}"></span>${TX(c.label)}</button>`).join('') + `</div>` +
          `<div class="tablewrap mx"><table><thead><tr><th>${TX(head)}</th>${cfg.cols.map(c => `<th class="col${focus === c.key ? ' focus' : ''}" data-f="${c.key}"><span class="swatch" style="background:${c.color || 'var(--accent)'}"></span>${TX(c.label)}</th>`).join('')}</tr></thead><tbody>` +
          rows.map(r => `<tr><td class="rowh">${TX(r.label)}${r.note ? `<div class="small">${TX(r.note)}</div>` : ''}</td>` + cfg.cols.map(c => {
            const cell = (r.cells || {})[c.key] || {}; const rr = cell.r == null ? '' : ' r' + cell.r;
            return `<td class="cell${rr}${focus === c.key ? ' focus' : ''}" data-r="${r.key}" data-c="${c.key}">` +
              (cell.r != null ? `<span class="r">${SYM[cell.r]}</span> ` : '') + (cell.t ? `<span class="ct">${TX(cell.t)}</span>` : '') + `</td>`;
          }).join('') + `</tr>`).join('') + `</tbody></table></div>` +
          (cfg.legend !== false ? `<div class="small">${T('● strong · ◐ good · ○ partial/weak · ✕ poor or absent — click any cell for detail.', '● 强 · ◐ 较好 · ○ 部分/较弱 · ✕ 差或缺失——点击任一单元格查看详情。')}</div>` : '') +
          `<div class="mx-detail">${T('Click a cell to see the reasoning.', '点击单元格查看理由。')}</div>`;
      }
      host.addEventListener('click', e => {
        const g = e.target.closest('[data-g]'), f = e.target.closest('[data-f]'), cell = e.target.closest('td.cell');
        if (g) { group = g.dataset.g; draw(); return; }
        if (f) { focus = focus === f.dataset.f ? null : f.dataset.f; draw(); return; }
        if (cell) {
          const r = cfg.rows.find(x => x.key === cell.dataset.r), c = cfg.cols.find(x => x.key === cell.dataset.c); const v = (r.cells || {})[c.key] || {};
          host.querySelector('.mx-detail').innerHTML = `<strong>${TX(c.label)} × ${TX(r.label)}</strong> — ${TX(v.d || v.t || { en: 'No detail.', zh: '无详情。' })}`;
        }
      });
      draw();
      return host;
    },

    /** Chips that swap a detail card. cfg: {items:[{key,label,card(html)}], prompt} */
    scenarios(host, cfg) {
      host.innerHTML = (cfg.prompt ? `<div class="small">${TX(cfg.prompt)}</div>` : '') +
        `<div class="scn-chips">${cfg.items.map((it, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'on' : ''}">${TX(it.label)}</button>`).join('')}</div><div class="scn-card"></div>`;
      const card = host.querySelector('.scn-card');
      const show = i => { card.innerHTML = cfg.items[i].card; };
      host.querySelector('.scn-chips').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        host.querySelectorAll('.scn-chips button').forEach(x => x.classList.toggle('on', x === b)); show(+b.dataset.i);
      });
      show(0);
      return host;
    },
  };

  // ------------------------------------------------------------------ charts (return HTML strings)
  const PAL = ['var(--c-everpure)', 'var(--c-vast)', 'var(--c-weka)', 'var(--c-ddn)', 'var(--c-netapp)', 'var(--c-dell)', 'var(--c-hpe)', 'var(--violet)'];
  const Charts = window.Charts = {
    legend(series) {
      return `<div class="legend">${series.map((s, i) => `<span><i style="background:${s.color || PAL[i % PAL.length]}"></i>${TX(s.name)}</span>`).join('')}</div>`;
    },
    _niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; },
    /** Grouped bar chart. cfg: {categories:[label], series:[{name,values,color}], unit, fmt, height, horizontal, max, title} */
    bar(cfg) {
      const fmt = cfg.fmt || (v => Fmt.sig(v, 3));
      const series = cfg.series, cats = cfg.categories, n = cats.length, k = series.length;
      const maxV = cfg.max || Charts._niceMax(Math.max(...series.flatMap(s => s.values.filter(isFinite))) * 1.05);
      if (cfg.horizontal) {
        const W = 640, labW = cfg.labelWidth || 170, rowH = Math.max(22, 14 * k + 10), H = 20 + n * rowH + 24, plotW = W - labW - 60;
        let s = '';
        for (let t = 0; t <= 4; t++) { const x = labW + plotW * t / 4; s += `<line class="grid" x1="${x}" y1="12" x2="${x}" y2="${H - 22}"/>` + Svg.text(x, H - 10, fmt(maxV * t / 4), '', 'middle'); }
        cats.forEach((c, i) => {
          const y0 = 16 + i * rowH; s += Svg.text(labW - 8, y0 + rowH / 2 - 2, c, '', 'end');
          series.forEach((se, j) => {
            const v = se.values[i]; if (!isFinite(v)) return; const bw = plotW * v / maxV, bh = Math.min(16, (rowH - 8) / k);
            const y = y0 + 2 + j * bh; s += `<rect x="${labW}" y="${y}" width="${Math.max(0, bw)}" height="${bh - 2}" rx="2" fill="${se.color || PAL[j % PAL.length]}"/>` +
              `<text class="vlabel" x="${labW + bw + 4}" y="${y + bh / 2}" dominant-baseline="middle">${fmt(v)}</text>`;
          });
        });
        return `<div class="chart">${cfg.title ? `<div class="small" style="font-weight:650">${TX(cfg.title)}</div>` : ''}${Svg.wrap(W, H, s)}${k > 1 ? Charts.legend(series) : ''}</div>`;
      }
      const W = 640, H = cfg.height || 260, padL = Charts._padL([0, 1, 2, 3, 4].map(i => fmt(maxV * i / 4))), padB = 46, padT = cfg.unit ? 30 : 16, plotW = W - padL - 12, plotH = H - padT - padB;
      const gw = plotW / n, bw = Math.min(46, (gw - 14) / k);
      let s = '';
      for (let t = 0; t <= 4; t++) { const y = padT + plotH - plotH * t / 4; s += `<line class="grid" x1="${padL}" y1="${y}" x2="${W - 8}" y2="${y}"/>` + Svg.text(padL - 6, y, fmt(maxV * t / 4), '', 'end'); }
      cats.forEach((c, i) => {
        const gx = padL + i * gw + (gw - bw * k) / 2;
        series.forEach((se, j) => {
          const v = se.values[i]; if (!isFinite(v)) return; const h = plotH * v / maxV, x = gx + j * bw, y = padT + plotH - h;
          s += `<rect x="${x}" y="${y}" width="${bw - 3}" height="${Math.max(0, h)}" rx="2" fill="${se.color || PAL[j % PAL.length]}"/>` +
            `<text class="vlabel" x="${x + (bw - 3) / 2}" y="${y - 6}" text-anchor="middle">${fmt(v)}</text>`;
        });
        s += Svg.text(padL + i * gw + gw / 2, padT + plotH + 18, c, '', 'middle', 13);
      });
      s += `<line class="axis" x1="${padL}" y1="${padT + plotH}" x2="${W - 8}" y2="${padT + plotH}"/>`;
      if (cfg.unit) s += Svg.text(8, 8, cfg.unit, '', 'start');
      return `<div class="chart">${cfg.title ? `<div class="small" style="font-weight:650">${TX(cfg.title)}</div>` : ''}${Svg.wrap(W, H, s)}${k > 1 ? Charts.legend(series) : ''}</div>`;
    },
    /** Radar chart. cfg: {axes:[label], series:[{name,values,color}], max} */
    radar(cfg) {
      const W = 520, H = 400, cx = W / 2, cy = 200, R = 140, n = cfg.axes.length, max = cfg.max || 5;
      const pt = (i, v) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + R * v / max * Math.cos(a), cy + R * v / max * Math.sin(a)]; };
      let s = '';
      for (let l = 1; l <= max; l++) s += `<polygon class="grid" fill="none" points="${cfg.axes.map((_, i) => pt(i, l).join(',')).join(' ')}"/>`;
      cfg.axes.forEach((a, i) => {
        const [x, y] = pt(i, max); s += `<line class="axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`;
        const [lx, ly] = pt(i, max + 0.75); const anchor = Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end';
        s += Svg.text(lx, ly, a, '', anchor, 13);
      });
      cfg.series.forEach((se, j) => {
        const col = se.color || PAL[j % PAL.length];
        s += `<polygon points="${se.values.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="${col}" fill-opacity="0.13" stroke="${col}" stroke-width="2.2"/>`;
        se.values.forEach((v, i) => { const [x, y] = pt(i, v); s += `<circle cx="${x}" cy="${y}" r="3.2" fill="${col}"/>`; });
      });
      return `<div class="chart">${Svg.wrap(W, H, s)}${Charts.legend(cfg.series)}</div>`;
    },
    /** Left margin wide enough for the longest y-axis label. */
    _padL(labels) { return Math.max(52, 14 + 9 * Math.max(...labels.map(l => String(l).length))); },
    /** Line chart. cfg: {x:[label], series:[{name,values,color,dashed}], fmt, unit, height, min, max} */
    line(cfg) {
      const fmt = cfg.fmt || (v => Fmt.sig(v, 3));
      const all = cfg.series.flatMap(s => s.values.filter(isFinite)); const lo = cfg.min != null ? cfg.min : 0; const hi = cfg.max || Charts._niceMax(Math.max(...all) * 1.05);
      const W = 640, H = cfg.height || 260, padL = Charts._padL([0, 1, 2, 3, 4].map(i => fmt(lo + (hi - lo) * i / 4))), padB = 40, padT = cfg.unit ? 30 : 16, plotW = W - padL - 20, plotH = H - padT - padB;
      const X = i => padL + plotW * (cfg.x.length === 1 ? 0.5 : i / (cfg.x.length - 1)), Y = v => padT + plotH - plotH * (v - lo) / (hi - lo);
      let s = '';
      for (let t = 0; t <= 4; t++) { const v = lo + (hi - lo) * t / 4, y = Y(v); s += `<line class="grid" x1="${padL}" y1="${y}" x2="${W - 10}" y2="${y}"/>` + Svg.text(padL - 6, y, fmt(v), '', 'end'); }
      const every = Math.ceil(cfg.x.length / 10);
      cfg.x.forEach((x, i) => { if (i % every === 0 || i === cfg.x.length - 1) s += Svg.text(X(i), padT + plotH + 16, x, '', 'middle'); });
      cfg.series.forEach((se, j) => {
        const col = se.color || PAL[j % PAL.length]; const pts = se.values.map((v, i) => isFinite(v) ? [X(i), Y(v)] : null).filter(Boolean);
        s += `<polyline fill="none" stroke="${col}" stroke-width="2.4"${se.dashed ? ' stroke-dasharray="6 5"' : ''} points="${pts.map(p => p.join(',')).join(' ')}"/>`;
        pts.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${col}"/>`; });
      });
      if (cfg.unit) s += Svg.text(8, 8, cfg.unit, '', 'start');
      return `<div class="chart">${cfg.title ? `<div class="small" style="font-weight:650">${TX(cfg.title)}</div>` : ''}${Svg.wrap(W, H, s)}${cfg.series.length > 1 ? Charts.legend(cfg.series) : ''}</div>`;
    },
  };

  // ------------------------------------------------------------------ app shell: nav, routing, progress, tooltips
  const $ = (s, r = document) => r.querySelector(s);
  const done = new Set(store.get('done', []));
  const rendered = {};

  function chapterLinks(nums) {
    if (!nums || !nums.length) return '';
    const link = (n, zh) => {
      const c = Atlas.chapters[String(n)]; if (!c) return '';
      const path = zh ? 'Chinese%20translation/' + c.path : c.path;
      return `<a href="${Atlas.repo}${path}" target="_blank" rel="noopener">${zh ? '第 ' + n + ' 章' : 'Ch ' + n}</a>`;
    };
    return `<div class="card small"><strong>${T('Go deeper in the atlas', '在图谱中深入阅读')}:</strong> ` +
      `<span class="en">${nums.map(n => link(n, false)).join(' · ')}</span><span class="zh">${nums.map(n => link(n, true)).join(' · ')}</span></div>`;
  }

  function buildNav() {
    const nav = $('#nav'); let html = ''; let lastGroup = null;
    Atlas.sections.forEach((s, idx) => {
      if (s.group && s.group !== lastGroup) { html += `<div class="nav-group">${TX(Atlas.groups[s.group] || s.group)}</div>`; lastGroup = s.group; }
      html += `<a href="#${s.id}" data-s="${s.id}" class="${done.has(s.id) ? 'done' : ''}"><span class="num">${s.num || idx}</span><span>${TX(s.navTitle || s.title)}</span><span class="tick">✓</span></a>`;
      if (s.subs && s.subs.length) html += `<div class="subs" data-for="${s.id}" hidden>${s.subs.map(u => `<a href="#${s.id}/${u.id}" data-sub="${u.id}">${TX(u.title)}</a>`).join('')}</div>`;
    });
    nav.innerHTML = html;
    updateProgress();
  }
  function updateProgress() {
    const total = Atlas.sections.length, n = Atlas.sections.filter(s => done.has(s.id)).length;
    const bar = $('#progress > i'); if (bar) bar.style.width = (100 * n / total) + '%';
    const lbl = $('#progress-label'); if (lbl) lbl.innerHTML = T(`${n} of ${total} sections done`, `已完成 ${n} / ${total} 节`);
  }
  function renderSection(s) {
    if (rendered[s.id]) return rendered[s.id];
    const page = document.createElement('div'); page.className = 'page'; page.dataset.s = s.id;
    const idx = Atlas.sections.indexOf(s), prev = Atlas.sections[idx - 1], next = Atlas.sections[idx + 1];
    page.innerHTML = `<div class="page-head"><div class="kicker">${TX(s.kicker || '')}${s.minutes ? ` · ${T('about ' + s.minutes + ' min', '约 ' + s.minutes + ' 分钟')}` : ''}</div>` +
      `<h1>${TX(s.title)}</h1>${s.lede ? `<div class="lede">${TX(s.lede)}</div>` : ''}</div><div class="content"></div>${chapterLinks(s.chapters)}` +
      `<div class="pager">${prev ? `<button type="button" data-go="${prev.id}"><span class="dir">← ${T('Previous', '上一节')}</span>${TX(prev.navTitle || prev.title)}</button>` : '<span></span>'}` +
      `<button type="button" class="done-btn${done.has(s.id) ? ' on' : ''}" data-done="${s.id}">${done.has(s.id) ? T('✓ Done', '✓ 已完成') : T('Mark as done', '标记为已完成')}</button>` +
      `${next ? `<button type="button" data-go="${next.id}" style="text-align:right"><span class="dir">${T('Next', '下一节')} →</span>${TX(next.navTitle || next.title)}</button>` : '<span></span>'}</div>`;
    $('#pages').appendChild(page);
    rendered[s.id] = page;
    page.hidden = false; // must be visible while components measure themselves
    try { s.render(page.querySelector('.content')); } catch (e) { console.error('Section ' + s.id + ' failed:', e); page.querySelector('.content').innerHTML = `<div class="callout caution">Error rendering section: ${e.message}</div>`; }
    return page;
  }
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const [sid, sub] = h.split('/');
    const s = Atlas.sections.find(x => x.id === sid) || Atlas.sections[0];
    Object.values(rendered).forEach(p => { p.hidden = true; });
    const page = renderSection(s); page.hidden = false;
    document.querySelectorAll('#nav > a').forEach(a => a.classList.toggle('on', a.dataset.s === s.id));
    document.querySelectorAll('#nav .subs').forEach(d => { d.hidden = d.dataset.for !== s.id; });
    document.body.classList.remove('nav-open');
    document.title = `${LX(s.navTitle || s.title)} · ${L('Everpure Storage Learning Guide', 'Everpure 存储学习指南')}`;
    if (sub) { const el = document.getElementById(`${s.id}-${sub}`); if (el) { el.scrollIntoView({ behavior: 'instant', block: 'start' }); return; } }
    window.scrollTo(0, 0);
    spy(s, page);
  }
  let observer = null;
  function spy(s, page) {
    if (observer) observer.disconnect();
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) {
        const id = en.target.dataset.sub; document.querySelectorAll(`#nav .subs[data-for="${s.id}"] a`).forEach(a => a.classList.toggle('on', a.dataset.sub === id));
      } });
    }, { rootMargin: '-20% 0px -70% 0px' });
    page.querySelectorAll('section.sub').forEach(el => observer.observe(el));
  }
  function setLang(lang, silent) {
    Atlas.lang = lang; document.documentElement.dataset.lang = lang; document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('#lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    store.set('lang', lang);
    if (!silent) Atlas.emit('lang', lang);
    const s = Atlas.sections.find(x => rendered[x.id] && !rendered[x.id].hidden);
    if (s) document.title = `${LX(s.navTitle || s.title)} · ${L('Everpure Storage Learning Guide', 'Everpure 存储学习指南')}`;
  }
  function setTheme(t) {
    if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    store.set('theme', t);
    const b = $('#theme'); if (b) b.textContent = t === 'dark' ? '☾' : t === 'light' ? '☀' : '◐';
  }
  function tooltips() {
    const tip = $('#tip');
    const show = el => {
      const t = Atlas.terms[el.dataset.term]; if (!t) return;
      tip.innerHTML = `<b>${TX(t.name || { en: el.textContent, zh: el.textContent })}</b>${TX(t.def || t)}`;
      const r = el.getBoundingClientRect(); tip.classList.add('on');
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let x = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2)); let y = r.top - th - 8; if (y < 60) y = r.bottom + 8;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    };
    const hide = () => tip.classList.remove('on');
    document.addEventListener('mouseover', e => { const el = e.target.closest('.term'); if (el) show(el); });
    document.addEventListener('mouseout', e => { if (e.target.closest('.term')) hide(); });
    document.addEventListener('focusin', e => { const el = e.target.closest('.term'); if (el) show(el); });
    document.addEventListener('focusout', hide);
    document.addEventListener('click', e => { const el = e.target.closest('.term'); if (el) { show(el); } else hide(); });
    window.addEventListener('scroll', hide, { passive: true });
  }

  Atlas.groups = {
    start: { en: 'Start', zh: '开始' }, learn: { en: 'Foundations', zh: '基础' }, everpure: { en: 'Everpure', zh: 'Everpure' },
    ai: { en: 'AI storage', zh: 'AI 存储' }, compete: { en: 'Competition', zh: '竞争' }, wrap: { en: 'Wrap-up', zh: '总结' },
  };

  Atlas.start = function () {
    Atlas.sections.sort((a, b) => (a.order || 0) - (b.order || 0));
    setTheme(store.get('theme', 'auto'));
    const saved = store.get('lang', null);
    const guess = saved || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');
    setLang(guess, true);
    buildNav(); tooltips();
    $('#lang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLang(b.dataset.lang); });
    $('#theme').addEventListener('click', () => { const cur = store.get('theme', 'auto'); setTheme(cur === 'auto' ? 'light' : cur === 'light' ? 'dark' : 'auto'); });
    $('#menu').addEventListener('click', () => document.body.classList.toggle('nav-open'));
    document.addEventListener('click', e => {
      const go = e.target.closest('[data-go]'); if (go) { location.hash = '#' + go.dataset.go; return; }
      const d = e.target.closest('[data-done]');
      if (d) { const id = d.dataset.done; if (done.has(id)) done.delete(id); else done.add(id); store.set('done', [...done]);
        d.classList.toggle('on', done.has(id)); d.innerHTML = done.has(id) ? T('✓ Done', '✓ 已完成') : T('Mark as done', '标记为已完成');
        document.querySelectorAll(`#nav > a[data-s="${id}"]`).forEach(a => a.classList.toggle('done', done.has(id))); updateProgress(); }
    });
    window.addEventListener('hashchange', route);
    route();
  };
})();
