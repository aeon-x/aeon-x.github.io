#!/usr/bin/env node
/*
  QA for an aeon-x guide page.

    node .claude/skills/new-guide/check.cjs <slug>/index.html [--out DIR] [--shots]

  Static checks (whole file):
    - duplicate ids
    - tokens whose data-path names no element
    - scene attributes (data-show / data-hi / data-dim / data-step) that name a step
      past the scene's last caption
    - svg.dk wider than 500 units with no svg.ph phone version next to it (warning)
    - svg role="img" without aria-label
  Per chapter, at desktop and phone width, in light and dark:
    - console errors and page errors
    - horizontal overflow of the page
    - SVG text that runs outside its viewBox (checked at every scene step)
  --shots saves a full-page screenshot per chapter: desktop/light and phone/dark.
  Exits 1 when there is an error; warnings alone exit 0.
*/
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');

const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
if (!file) { console.error('usage: check.cjs <page.html> [--out DIR] [--shots]'); process.exit(2); }
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : path.join(path.dirname(path.resolve(file)), '.shots');
const shots = args.includes('--shots');
const url = 'file://' + path.resolve(file);

const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

(async () => {
  const browser = await chromium.launch();
  const modes = [
    { name: 'desktop', ctx: { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 } },
    { name: 'phone', ctx: { ...devices['iPhone 13'] } },
  ];

  // ---- static checks, once
  {
    const ctx = await browser.newContext(modes[0].ctx);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const r = await page.evaluate(() => {
      const out = { e: [], w: [] };
      const seen = new Map();
      document.querySelectorAll('[id]').forEach(e => seen.set(e.id, (seen.get(e.id) || 0) + 1));
      seen.forEach((n, id) => { if (n > 1) out.e.push(`duplicate id "${id}" (${n}x)`); });
      const nums = spec => (spec || '').split(',').flatMap(r => r.match(/\d+/g) || []).map(Number);
      document.querySelectorAll('figure.scene').forEach(f => {
        const n = f.querySelectorAll('ol.caps>li').length;
        const where = f.id || f.getAttribute('aria-label') || '(scene)';
        if (!n) out.e.push(`scene ${where}: no ol.caps captions`);
        f.querySelectorAll('[data-show],[data-hi],[data-dim],[data-step]').forEach(el => {
          for (const k of ['show', 'hi', 'dim', 'step']) {
            const v = el.dataset[k]; if (v == null) continue;
            const bad = nums(v).filter(x => x > n || x < 1);
            if (bad.length) out.e.push(`scene ${where}: data-${k}="${v}" names step ${bad[0]}, scene has ${n}`);
          }
        });
        f.querySelectorAll('.tok').forEach(t => {
          if (!t.dataset.path || !document.getElementById(t.dataset.path)) out.e.push(`scene ${where}: token data-path="${t.dataset.path}" not found`);
          if (!t.dataset.step) out.w.push(`scene ${where}: token on ${t.dataset.path} has no data-step`);
        });
      });
      document.querySelectorAll('svg.dk').forEach(s => {
        const W = s.viewBox.baseVal && s.viewBox.baseVal.width;
        const ph = s.parentElement.querySelector(':scope>svg.ph');
        const fig = s.closest('figure');
        if (W > 500 && !ph) out.w.push(`svg.dk ${W} wide with no svg.ph in ${fig && (fig.id || fig.closest('section')?.id) || '?'}`);
      });
      document.querySelectorAll('svg[role=img]').forEach(s => { if (!s.getAttribute('aria-label')) out.e.push(`svg role=img without aria-label in #${s.closest('[id]')?.id}`); });
      out.views = [...document.querySelectorAll('.view')].map(v => v.dataset.id);
      return out;
    });
    r.e.forEach(err); r.w.forEach(warn);
    modes.views = r.views;
    await ctx.close();
  }

  if (shots) fs.mkdirSync(out, { recursive: true });

  for (const m of modes) {
    for (const scheme of ['light', 'dark']) {
      const ctx = await browser.newContext({ ...m.ctx, colorScheme: scheme });
      const page = await ctx.newPage();
      page.on('console', msg => { if (msg.type() === 'error' && !/fonts\.g/.test(msg.text()) && !/net::ERR_FAILED/.test(msg.text())) err(`[${m.name}/${scheme}] console: ${msg.text()}`); });
      page.on('pageerror', e => err(`[${m.name}/${scheme}] page error: ${e.message}`));
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      // diagram text is measured, so wait for the web fonts (up to 8 s)
      const fontsOk = await page.evaluate(() => Promise.race([document.fonts.ready.then(() => document.fonts.check('14px "Schibsted Grotesk"')), new Promise(r => setTimeout(() => r(false), 8000))]));
      if (!fontsOk) warn(`[${m.name}/${scheme}] web fonts did not load: text measurements use fallback fonts`);
      for (const id of modes.views) {
        await page.evaluate(id => { location.hash = id; }, id);
        await page.waitForTimeout(250);
        const tag = `[${m.name}/${scheme}] #${id}`;
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (ov > 1) err(`${tag}: page overflows sideways by ${ov}px`);
        // text outside viewBox, at every step of every scene in this view
        const spills = await page.evaluate(async () => {
          const v = document.querySelector('.view.act'); const res = new Set();
          const scan = () => v.querySelectorAll('figure svg').forEach(svg => {
            if (!svg.getClientRects().length) return;
            const vb = svg.viewBox.baseVal; if (!vb || !vb.width) return;
            svg.querySelectorAll('text').forEach(t => {
              if (t.closest('.off') || !t.getClientRects().length) return;
              let b; try { b = t.getBBox(); } catch { return; }
              if (b.x < vb.x - 1 || b.y < vb.y - 1 || b.x + b.width > vb.x + vb.width + 1 || b.y + b.height > vb.y + vb.height + 1)
                res.add(`${svg.closest('figure').id || svg.closest('section[id]')?.id || '?'} ${svg.classList.contains('ph') ? 'ph' : 'dk'}: "${t.textContent.trim().slice(0, 40)}" runs outside the viewBox`);
            });
          });
          scan();
          for (const f of v.querySelectorAll('figure.scene')) {
            const caps = f.querySelectorAll('ol.caps>li');
            for (let i = 0; i < caps.length; i++) { caps[i].click(); scan(); }
            caps[0]?.click();
          }
          return [...res];
        });
        spills.forEach(s => (m.name === 'desktop' && scheme === 'light') && err(`#${id} ${s}`));
        if (shots && ((m.name === 'desktop' && scheme === 'light') || (m.name === 'phone' && scheme === 'dark'))) {
          await page.screenshot({ path: path.join(out, `${id}-${m.name}-${scheme}.png`), fullPage: true });
        }
      }
      await ctx.close();
    }
  }
  await browser.close();

  const uniq = a => [...new Set(a)];
  uniq(warns).forEach(w => console.log('warn  ' + w));
  uniq(errors).forEach(e => console.log('ERROR ' + e));
  console.log(`\n${modes.views.length} views, ${uniq(errors).length} errors, ${uniq(warns).length} warnings${shots ? `, screenshots in ${out}` : ''}`);
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
