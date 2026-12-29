#!/usr/bin/env node
/*
  QA for aeon-x pages.

    node .claude/skills/new-guide/check.cjs [page.html | dir ...] [--out DIR] [--shots]

  With no page, checks every .html page of the site (skipping .claude/, node_modules/ and
  redirect stubs marked noindex). A directory means every page in it.
  Static checks (per page):
    - duplicate ids
    - tokens whose data-path names no element
    - scene attributes (data-show / data-hi / data-dim / data-step) that name a step
      past the scene's last caption
    - svg.dk wider than 500 units with no svg.ph phone version next to it (warning)
    - svg role="img" without aria-label
    - local links (including the ones site.js draws) that name a missing page or #id
    - Chinese text (assets/zh/<page>.js): English pieces with no entry, entries whose English is gone,
      placeholders that don't match, nav.js titles and blurbs with no entry in assets/zh/nav.js (warnings)
  Per page (per view for old single-file guides), at desktop and phone width, in light and dark,
  and again in Chinese (desktop/light and phone/dark):
    - console errors and page errors
    - horizontal overflow of the page
    - SVG text that runs outside its viewBox (checked at every scene step)
  --shots saves a full-page screenshot per page: desktop/light and phone/dark (-zh for Chinese).
  --missing prints the missing and stale Chinese keys in full.
  Exits 1 when there is an error; warnings alone exit 0.
*/
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const targets = args.filter((a, i) => !a.startsWith('--') && !(outIdx >= 0 && i === outIdx + 1));
const ROOT = path.resolve(__dirname, '../../..');
const out = outIdx >= 0 ? args[outIdx + 1] : path.join(ROOT, '.shots');
const shots = args.includes('--shots');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) return ['.git', '.claude', 'node_modules', '.shots'].includes(e.name) ? [] : walk(p);
  return e.name.endsWith('.html') ? [p] : [];
});
const isStub = f => /name="robots" content="noindex"/.test(fs.readFileSync(f, 'utf8'));
const files = (targets.length ? targets : [ROOT]).flatMap(t => fs.statSync(t).isDirectory() ? walk(path.resolve(t)).filter(f => !isStub(f)) : [path.resolve(t)]);
const idsOf = new Map();
const hasId = (f, id) => { if (!idsOf.has(f)) idsOf.set(f, fs.existsSync(f) ? new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])) : null); const s = idsOf.get(f); return s && s.has(id); };

const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

(async () => {
  const browser = await chromium.launch();
  let nviews = 0;
  {
    const read = f => { const window = {}; new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^ZH\./gm, 'window.ZH.'))(window); return window; };
    const nav = read('assets/nav.js').SITE_NAV, shell = read('assets/zh/nav.js').ZH.shell;
    const all = nav.guides.flatMap(g => [g, ...g.parts, ...g.parts.flatMap(p => p.pages)]).flatMap(x => [x.title, x.blurb]).filter(Boolean);
    all.filter(t => !shell[t]).forEach(t => warn(`assets/zh/nav.js: no Chinese for "${t}"`));
  }
  for (const file of files) {
  const url = 'file://' + file;
  const rel = path.relative(ROOT, file);
  const err = m => errors.push(`${rel}: ${m}`), warn = m => warns.push(`${rel}: ${m}`);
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
      if (!out.views.length) out.views = [null];
      out.links = [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith('file:'));
      return out;
    });
    r.e.forEach(err); r.w.forEach(warn);
    modes.views = r.views;
    for (const h of new Set(r.links)) {
      const u = new URL(h); let f = decodeURIComponent(u.pathname);
      if (f.endsWith('/')) f += 'index.html';
      const id = decodeURIComponent(u.hash.slice(1));
      if (!fs.existsSync(f)) err(`link to missing page ${path.relative(ROOT, f)}`);
      else if (id && id !== 'main' && !hasId(f, id) && !(f === file && modes.views.includes(id))) err(`link to missing #${id} in ${path.relative(ROOT, f)}`);
    }
    await ctx.close();
  }

  // ---- Chinese text, compared with the English source before site.js changes the page
  {
    const zh = path.join(ROOT, 'assets/zh', rel.replace(/\.html$/, '.js'));
    const page = await browser.newPage();
    await page.route(/assets\/(site|nav)\.js|fonts\.g/, r => r.abort());
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.addScriptTag({ path: path.join(ROOT, 'assets/i18n.js') });
    if (!fs.existsSync(zh)) warn(`no Chinese text (${path.relative(ROOT, zh)})`);
    else {
      await page.addScriptTag({ path: zh });
      const z = await page.evaluate(() => {
        const main = document.querySelector('main'), map = window.ZH.page, keys = new Set(I18N.pieces(main).map(p => p.key));
        const ph = s => (s.match(/\{\d+(?=[|}])/g) || []).sort().join();
        return { missing: [...new Set(I18N.missing(main, map)), ...(document.title in map ? [] : [document.title])], stale: Object.keys(map).filter(k => !keys.has(k) && k !== document.title), bad: Object.entries(map).filter(([k, v]) => v && ph(k) !== ph(v)).map(e => e[0]) };
      });
      const show = a => args.includes('--missing') ? a.map(k => '\n        ' + JSON.stringify(k)).join('') : ` (first: "${a[0].slice(0, 60)}")`;
      if (z.missing.length) warn(`${z.missing.length} pieces with no Chinese${show(z.missing)}`);
      if (z.stale.length) warn(`${z.stale.length} Chinese entries whose English is gone${show(z.stale)}`);
      z.bad.forEach(k => err(`Chinese placeholders differ from the English: "${k.slice(0, 80)}"`));
    }
    await page.close();
  }

  if (shots) fs.mkdirSync(out, { recursive: true });

  for (const m of [...modes, ...modes.map(m => ({ ...m, zh: true }))]) {
    for (const scheme of m.zh ? [m.name === 'desktop' ? 'light' : 'dark'] : ['light', 'dark']) {
      const ctx = await browser.newContext({ ...m.ctx, colorScheme: scheme });
      const page = await ctx.newPage();
      page.on('console', msg => { if (msg.type() === 'error' && !/fonts\.g/.test(msg.text()) && !/net::ERR_FAILED/.test(msg.text())) err(`[${m.name}/${scheme}${m.zh ? '/zh' : ''}] console: ${msg.text()}`); });
      page.on('pageerror', e => err(`[${m.name}/${scheme}${m.zh ? '/zh' : ''}] page error: ${e.message}`));
      await page.goto(url + (m.zh ? '?lang=zh' : ''), { waitUntil: 'domcontentloaded' });
      if (m.zh) await page.waitForFunction(() => document.querySelector('#top .brand'));
      // diagram text is measured, so wait for the web fonts (up to 8 s)
      const fontsOk = await page.evaluate(() => Promise.race([document.fonts.ready.then(() => !document.querySelector('svg text') || document.fonts.check('14px "Schibsted Grotesk"')), new Promise(r => setTimeout(() => r(false), 8000))]));
      if (!fontsOk) warn(`[${m.name}/${scheme}${m.zh ? '/zh' : ''}] web fonts did not load: text measurements use fallback fonts`);
      for (const id of modes.views) {
        if (id) { await page.evaluate(id => { location.hash = id; }, id); }
        await page.waitForTimeout(250);
        const tag = `[${m.name}/${scheme}${m.zh ? '/zh' : ''}]${id ? ' #' + id : ''}`;
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (ov > 1) err(`${tag}: page overflows sideways by ${ov}px`);
        // text outside viewBox, at every step of every scene in this view
        const spills = await page.evaluate(async () => {
          const v = document.querySelector('.view.act') || document.querySelector('main') || document.body; const res = new Set();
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
        spills.forEach(s => (m.name === 'desktop' && scheme === 'light') && err(`${m.zh ? '[zh] ' : ''}${id ? '#' + id + ' ' : ''}${s}`));
        if (shots && ((m.name === 'desktop' && scheme === 'light') || (m.name === 'phone' && scheme === 'dark'))) {
          const name = rel.replace(/\.html$/, '').replace(/[\/]/g, '_') + (id ? '_' + id : '');
          await page.screenshot({ path: path.join(out, `${name}-${m.name}-${scheme}${m.zh ? '-zh' : ''}.png`), fullPage: true });
        }
      }
      await ctx.close();
    }
  }
  nviews += modes.views.length;
  }
  await browser.close();

  const uniq = a => [...new Set(a)];
  uniq(warns).forEach(w => console.log('warn  ' + w));
  uniq(errors).forEach(e => console.log('ERROR ' + e));
  console.log(`\n${files.length} pages, ${nviews} views, ${uniq(errors).length} errors, ${uniq(warns).length} warnings${shots ? `, screenshots in ${out}` : ''}`);
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
