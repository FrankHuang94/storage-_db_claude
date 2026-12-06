// Smoke test for the built learning guide.
// Usage: [GUIDE=path/to.html] NODE_PATH=$(npm root -g) node learning/test_guide.js [outdir] [section-id ...]
// Visits every section in EN and ZH, clicks through walkthrough steps/modes, nudges calculator
// inputs, clicks matrix cells and scenario chips; reports console/page errors; saves screenshots.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/guide-shots';
  const only = process.argv.slice(3);
  fs.mkdirSync(out, { recursive: true });
  const file = 'file://' + (process.env.GUIDE ? path.resolve(process.env.GUIDE) : path.resolve(__dirname, 'everpure-storage-learning-guide.html'));
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
  const errors = [];
  for (const vp of [{ w: 1360, h: 900, tag: 'desk' }, { w: 390, h: 844, tag: 'phone' }]) {
    const p = await b.newPage({ viewport: { width: vp.w, height: vp.h } });
    p.on('console', m => { if (m.type() === 'error') errors.push(`[${vp.tag}] console: ${m.text()}`); });
    p.on('pageerror', e => errors.push(`[${vp.tag}] pageerror: ${e.message}`));
    await p.goto(file);
    const ids = await p.evaluate(() => Atlas.sections.map(s => s.id));
    for (const lang of ['en', 'zh']) {
      await p.evaluate(l => document.querySelector(`#lang button[data-lang="${l}"]`).click(), lang);
      for (const id of ids) {
        if (only.length && !only.includes(id)) continue;
        await p.evaluate(i => { location.hash = '#' + i; }, id);
        await p.waitForTimeout(150);
        // exercise components
        const stats = await p.evaluate(async () => {
          const page = [...document.querySelectorAll('#pages .page')].find(x => !x.hidden);
          const r = { wt: 0, steps: 0, calc: 0, mx: 0, scn: 0, todo: (page.innerText.match(/TODO/g) || []).length, overflow: 0 };
          for (const wt of page.querySelectorAll('.wt')) {
            r.wt++;
            const modes = wt.querySelectorAll('.wt-modes button');
            for (const m of modes) { m.click(); let guard = 0; while (!wt.querySelector('.next').disabled && guard++ < 30) { wt.querySelector('.next').click(); r.steps++; } }
            modes[0] && modes[0].click();
          }
          for (const c of page.querySelectorAll('.calc')) {
            r.calc++;
            for (const inp of c.querySelectorAll('input[type=range]')) { inp.value = inp.max; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.value = inp.min; inp.dispatchEvent(new Event('input', { bubbles: true })); }
            for (const pb of c.querySelectorAll('.presets button')) pb.click();
            if (/NaN|undefined|Infinity/.test(c.querySelector('.calc-out').innerText)) r.calcBad = (r.calcBad || 0) + 1;
          }
          for (const mx of page.querySelectorAll('.mx')) { r.mx++; const cell = mx.querySelector('td.cell'); cell && cell.click(); }
          for (const s of page.querySelectorAll('.scn-chips')) { r.scn++; s.querySelectorAll('button').forEach(b => b.click()); }
          // text that leaked untranslated object/undefined
          const txt = page.innerText; r.bad = (txt.match(/\[object Object\]|undefined|NaN/g) || []).length;
          r.overflow = document.documentElement.scrollWidth > window.innerWidth + 2 ? 1 : 0;
          return r;
        });
        const flag = (stats.bad || stats.calcBad || stats.todo || stats.overflow) ? '  <-- CHECK' : '';
        console.log(`[${vp.tag}/${lang}] ${id}: wt=${stats.wt} steps=${stats.steps} calc=${stats.calc} mx=${stats.mx} scn=${stats.scn} todo=${stats.todo} badText=${stats.bad} calcBad=${stats.calcBad || 0} hOverflow=${stats.overflow}${flag}`);
        if (vp.tag === 'desk' || lang === 'en') await p.screenshot({ path: `${out}/${vp.tag}-${lang}-${id}.png`, fullPage: vp.tag === 'desk' });
      }
    }
    await p.close();
  }
  await b.close();
  console.log(errors.length ? 'ERRORS:\n' + [...new Set(errors)].join('\n') : 'No console/page errors.');
})().catch(e => { console.error(e); process.exit(1); });
