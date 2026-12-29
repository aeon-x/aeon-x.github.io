/* aeon-x shared page script: site shell (top bar, sidebar, prev/next, theme) and the guide
   components (step-through scenes, copy buttons, tables, phone fit). Needs assets/nav.js first.
   In Chinese (the button in the top bar, or ?lang=zh) it first swaps in the text of assets/zh/, see
   assets/i18n.js; tr() does the same for the words of the shell. */
(async () => {
const NAV = window.SITE_NAV || { site: 'aeon-x', guides: [] };
const ROOT = (document.currentScript && document.currentScript.src || '').replace(/assets\/site\.js(\?.*)?$/, '');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} } };
const LANG = (() => { const q = new URLSearchParams(location.search).get('lang'); if (q === 'zh' || q === 'en') store.set('lang', q); return store.get('lang') === 'zh' ? 'zh' : 'en'; })();
const norm = u => { const x = new URL(u, ROOT || location.href); return (x.origin + x.pathname).replace(/index\.html$/, ''); };
const here = norm(location.href);
const abs = h => new URL(h, ROOT || location.href).href;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

/* ---- Chinese text: load it and swap it in; any failure leaves the page in English */
let ZH = null;
if (LANG === 'zh') {
  const load = f => new Promise((ok, no) => { const e = document.createElement('script'); e.src = abs(f); e.onload = ok; e.onerror = no; document.head.append(e); });
  const page = (here.slice(ROOT.length).replace(/\/$/, '/index') || 'index').replace(/\.html$/, '');
  try {
    await Promise.all([load('assets/i18n.js'), load('assets/zh/nav.js'), load(`assets/zh/${page}.js`)]);
    ZH = window.ZH;
    document.documentElement.lang = 'zh-CN';
    I18N.translate(document.querySelector('main'), ZH.page);
    if (ZH.page[document.title]) document.title = ZH.page[document.title];
  } catch (e) { console.warn('No Chinese text for this page', e); }
}
document.documentElement.classList.remove('tr');
const tr = (s, ...v) => ((ZH && ZH.shell[s]) || s).replace(/%(\d)/g, (_, i) => v[i - 1]);

/* ---- which guide and page is this */
let guide = null, cur = null, flat = [];
for (const g of NAV.guides) {
  const list = [{ href: g.href, title: 'Overview', overview: true }, ...g.parts.flatMap((p, pi) => p.pages.map(x => ({ ...x, part: pi })))];
  const hit = list.find(x => norm(x.href) === here);
  if (hit || document.body.dataset.guide === g.id) { guide = g; cur = hit || null; flat = list; break; }
}

/* ---- top bar */
const top = document.getElementById('top');
if (top) {
  top.innerHTML = `<button class="tb" id="navbtn" type="button" aria-label="${tr('Show or hide the guide menu')}" aria-controls="sb">${icon('<path d="M4 6h16M4 12h16M4 18h16"/>')}</button>
<a class="brand" href="${ROOT}"><i></i><span>${esc(NAV.site)}</span></a>
<nav id="tabs" aria-label="${tr('Guides')}">${NAV.guides.map(g => `<a href="${abs(g.href)}"${g === guide ? ' aria-current="true"' : ''}>${esc(tr(g.tab || g.title))}</a>`).join('')}</nav>
<button class="tb" id="langbtn" type="button" lang="${ZH ? 'en' : 'zh-CN'}" aria-label="${ZH ? 'Read in English' : '切换到中文'}" title="${ZH ? 'Read in English' : '切换到中文'}">${ZH ? 'EN' : '中文'}</button>
<button class="tb" id="themebtn" type="button" aria-label="${tr('Switch between light and dark')}">${icon('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>')}</button>
<i id="progress" aria-hidden="true"></i>${NAV.github ? `<a class="tb" href="${NAV.github}" aria-label="${tr('Source on GitHub')}">${icon('<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>')}</a>` : ''}`;
  document.getElementById('themebtn').onclick = () => {
    const d = document.documentElement;
    const dark = d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    d.dataset.theme = dark ? 'light' : 'dark'; store.set('theme', d.dataset.theme);
  };
  document.getElementById('langbtn').onclick = () => {
    store.set('lang', ZH ? null : 'zh');
    /* reload in the other language, at the same place: the section on screen and how far into it */
    const s = [...document.querySelectorAll('main .sec[id]')].filter(x => x.getBoundingClientRect().top <= innerHeight * 0.3).pop();
    try { sessionStorage.setItem('langpos', JSON.stringify(s ? { id: s.id, k: -s.getBoundingClientRect().top / s.offsetHeight } : { y: scrollY })); } catch {}
    const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u); location.reload();
  };
  top.querySelector('#tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/* ---- sections of this page */
const secs = [...document.querySelectorAll('main .sec[id]')].filter(s => s.querySelector(':scope>h2'));
const secTitles = new Map(secs.map(s => [s, s.querySelector(':scope>h2').textContent.trim()]));
const secTitle = s => secTitles.get(s);
/* numbered sections; .sec.end (Summary, Check yourself) are not numbered */
const secNum = new Map(); { let n = 0; secs.forEach(s => { if (!s.classList.contains('end')) secNum.set(s, ++n); }); }
secs.forEach(s => { if (secNum.has(s)) s.querySelector(':scope>h2').insertAdjacentHTML('afterbegin', `<span class="sn">${secNum.get(s)}.</span>`); });
document.querySelectorAll('.onpage').forEach(op => { op.hidden = !secs.length; op.innerHTML = `<b>${tr('Contents')}</b><ol>${secs.map(s => `<li${secNum.has(s) ? '' : ' class="end"'}><a href="#${s.id}">${esc(secTitle(s))}</a></li>`).join('')}</ol>`; });

/* ---- sidebar */
const sb = document.getElementById('sb');
if (sb && guide) {
  const nch = flat.filter(x => x.num != null).length;
  const pageItem = x => {
    const isCur = !!cur && x.href === cur.href;
    const secList = isCur && secs.length ? `<ul class="secs" id="sb-secs">${secs.map(s => `<li><a href="#${s.id}">${esc(secTitle(s))}</a></li>`).join('')}</ul>` : '';
    return `<li data-t="${esc((x.title + ' ' + (x.blurb || '') + (ZH ? ' ' + tr(x.title) + ' ' + tr(x.blurb || '') : '')).toLowerCase())}"><div class="pg"><a href="${abs(x.href)}"${isCur ? ' aria-current="page"' : ''}><span class="n">${x.num ?? ''}</span><span>${esc(tr(x.title))}</span></a>${secList ? `<button type="button" aria-expanded="true" aria-controls="sb-secs" aria-label="${tr("Show or hide this page's sections")}">${CHEV}</button>` : ''}</div>${secList}</li>`;
  };
  sb.innerHTML = `<input class="find" type="search" placeholder="${tr('Filter pages')}" aria-label="${tr('Filter pages')}">
<a class="gtitle" href="${abs(guide.href)}"${cur && cur.overview ? ' aria-current="page"' : ''}><span>${esc(tr(guide.title))}</span><small>${tr('%1 chapters', nch)}</small></a>
${guide.parts.map((p, pi) => {
    const key = `sb:${guide.id}:${pi}`, saved = store.get(key);
    const open = cur && cur.part === pi ? true : saved != null ? saved === '1' : !cur || cur.overview || guide.parts.length < 4;
    return `<div class="part"><button class="ptog" type="button" aria-expanded="${open}" aria-controls="sb-p${pi}" data-key="${key}">${esc(tr(p.title))}${CHEV}</button><ul class="pages" id="sb-p${pi}"${open ? '' : ' hidden'}>${p.pages.map(pageItem).join('')}</ul></div>`;
  }).join('')}<p class="none" hidden>${tr('No page matches.')}</p>`;
  const toggle = (btn, force) => { const open = force ?? btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', open); document.getElementById(btn.getAttribute('aria-controls')).hidden = !open; return open; };
  sb.addEventListener('click', e => {
    const b = e.target.closest('button[aria-controls]');
    if (b) { const o = toggle(b); if (b.dataset.key) store.set(b.dataset.key, o ? '1' : '0'); return; }
    if (e.target.closest('a') && document.body.classList.contains('sb-open')) setOpen(false);
  });
  const find = sb.querySelector('.find');
  find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase(); let any = false;
    sb.querySelectorAll('.part').forEach(part => {
      let n = 0;
      part.querySelectorAll('.pages>li').forEach(li => { const m = !q || li.dataset.t.includes(q); li.hidden = !m; n += m; });
      part.hidden = !n; any ||= n > 0;
      const b = part.querySelector('.ptog');
      if (q) part.querySelector('.pages').hidden = false; else toggle(b, b.getAttribute('aria-expanded') === 'true');
    });
    sb.querySelector('.none').hidden = any;
  });
  /* drawer on narrow screens, collapsible column on wide ones */
  const wide = matchMedia('(min-width:1100px)');
  const setOpen = o => { document.body.classList.toggle('sb-open', o); document.getElementById('navbtn')?.setAttribute('aria-expanded', o); };
  document.getElementById('navbtn')?.addEventListener('click', () => {
    if (wide.matches) { const c = document.documentElement.classList.toggle('sb-closed'); store.set('sb-closed', c ? '1' : null); }
    else setOpen(!document.body.classList.contains('sb-open'));
  });
  document.getElementById('scrim')?.addEventListener('click', () => setOpen(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('sb-open')) { setOpen(false); document.getElementById('navbtn')?.focus(); } });
  wide.addEventListener('change', () => setOpen(false));
  sb.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
} else if (sb) { sb.remove(); document.body.classList.remove('has-sb'); }

/* ---- chapter meta row: part, reading time */
const kick = document.querySelector('main .kicker');
if (kick && cur && !cur.overview) {
  const text = document.querySelector('main').innerText, han = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const mins = (text.replace(/[\u4e00-\u9fff]+/g, ' ').match(/\S+/g) || []).length / 220 + han / 400;
  const row = document.createElement('div'); row.className = 'ameta';
  kick.replaceWith(row); row.append(kick);
  row.insertAdjacentHTML('beforeend', `<span>${esc(tr(guide.parts[cur.part].title))}</span><span>·</span><span>${tr('%1 min read', Math.max(1, Math.round(mins)))}</span>`);
}

/* ---- right rail: on this page */
if (secs.length > 1 && document.querySelector('.shell')) {
  const rail = document.createElement('aside'); rail.id = 'rail'; rail.setAttribute('aria-label', tr('On this page'));
  rail.innerHTML = `<b>${tr('On this page')}</b><ol>${secs.map(s => `<li><a href="#${s.id}">${secNum.has(s) ? secNum.get(s) + '. ' : ''}${esc(secTitle(s))}</a></li>`).join('')}</ol>`;
  document.querySelector('.shell').append(rail);
  if (document.body.classList.contains('has-sb')) document.body.classList.add('has-rail');
}
const spyLinks = [...document.querySelectorAll('#sb .secs a, #rail a')];
if (spyLinks.length) {
  let last = null;
  const spy = () => {
    const y = innerHeight * 0.3; let on = secs[0];
    for (const s of secs) { if (s.getBoundingClientRect().top <= y) on = s; else break; }
    if (on && on.id !== last) { last = on.id; spyLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + on.id)); }
  };
  addEventListener('scroll', spy, { passive: true }); spy();
}

/* ---- reading progress and back to top */
{
  const bar = document.getElementById('progress');
  const up = document.createElement('button'); up.id = 'totop'; up.type = 'button'; up.setAttribute('aria-label', tr('Back to top'));
  up.innerHTML = icon('<path d="M12 19V5M5 12l7-7 7 7"/>'); document.body.append(up);
  up.onclick = () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%';
    up.classList.toggle('show', scrollY > innerHeight);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

/* ---- guide overview: chapter cards per part; site home: guide cards */
document.querySelectorAll('.toc[data-part]').forEach(t => {
  const p = guide && guide.parts[+t.dataset.part]; if (!p) return;
  t.innerHTML = p.pages.map(x => `<a href="${abs(x.href)}"><span class="n">${x.num ?? '·'}</span><h3>${esc(tr(x.title))}</h3><p>${esc(tr(x.blurb || ''))}</p></a>`).join('');
});
document.querySelectorAll('.guides').forEach(el => {
  el.innerHTML = NAV.guides.map(g => `<a class="gcard" href="${abs(g.href)}"><h3>${esc(tr(g.title))}</h3><p>${esc(tr(g.blurb || ''))}</p><ul>${g.parts.map(p => `<li><span>${esc(tr(p.title))}</span><small>${tr('%1 chapters', p.pages.filter(x => x.num != null).length)}</small></li>`).join('')}</ul></a>`).join('');
});

/* ---- previous / next */
if (guide && cur) {
  const i = flat.indexOf(cur), p = flat[i - 1], n = flat[i + 1];
  const lab = x => `${x.num != null ? x.num + '. ' : ''}${esc(tr(x.title))}`;
  if (p || n) {
    const pn = document.createElement('div'); pn.className = 'band';
    pn.innerHTML = `<nav class="wrap pn" aria-label="${tr('Previous and next page')}">${p ? `<a href="${abs(p.href)}"><small>${tr('Previous')}</small><b>${lab(p)}</b></a>` : ''}${n ? `<a class="nx" href="${abs(n.href)}"><small>${tr('Next')}</small><b>${lab(n)}</b></a>` : ''}</nav>`;
    const foot = document.querySelector('main>footer'); foot ? foot.before(pn) : document.querySelector('main')?.append(pn);
  }
}

/* ---- copy buttons */
document.querySelectorAll('main pre').forEach(pre => {
  const w = document.createElement('div'); w.className = 'code'; pre.replaceWith(w); w.appendChild(pre);
  const b = document.createElement('button'); b.type = 'button'; b.textContent = tr('Copy'); w.appendChild(b);
  b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(pre.innerText); b.textContent = tr('Copied') } catch { b.textContent = tr('Select and copy') } setTimeout(() => b.textContent = tr('Copy'), 1600) });
});

/* ---- tables scroll sideways inside a frame */
document.querySelectorAll('main table').forEach(t => { if (!t.parentElement.classList.contains('tbl')) { const w = document.createElement('div'); w.className = 'tbl scroll'; t.replaceWith(w); w.appendChild(t) } });

/* ---- step-through scenes */
const inRange = (spec, s) => spec.split(',').some(r => { r = r.trim(); if (!r) return false; const m = r.match(/^(\d+)?(-)?(\d+)?$/); if (!m) return false; const a = m[1] ? +m[1] : 1, b = m[2] ? (m[3] ? +m[3] : 1e9) : a; return s >= a && s <= b });
class Scene {
  constructor(f) {
    this.f = f; this.svg = f.querySelector('svg'); this.caps = [...f.querySelectorAll('ol.caps>li')]; this.n = this.caps.length || 1; this.s = 1; this.timer = 0; this.raf = 0;
    this.caps.forEach((li, i) => { if (!(li.children.length === 1 && li.firstElementChild.tagName === 'SPAN' && !li.textContent.replace(li.firstElementChild.textContent, '').trim())) { const sp = document.createElement('span'); sp.append(...li.childNodes); li.append(sp) } li.dataset.n = i + 1; li.tabIndex = 0; li.addEventListener('click', () => { this.stop(); this.go(i + 1) }); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.stop(); this.go(i + 1) } }) });
    const c = document.createElement('div'); c.className = 'ctl';
    c.innerHTML = `<button type="button" class="prev" aria-label="${tr('Previous step')}">←</button><button type="button" class="play">${tr('Play')}</button><button type="button" class="next" aria-label="${tr('Next step')}">→</button><span class="cnt"></span><span class="prog"><i></i></span>`;
    (f.querySelector('.stage') || this.svg).after(c);
    this.cnt = c.querySelector('.cnt'); this.bar = c.querySelector('.prog i'); this.pb = c.querySelector('.play');
    c.querySelector('.prev').onclick = () => { this.stop(); this.go(Math.max(1, this.s - 1)) };
    c.querySelector('.next').onclick = () => { this.stop(); this.go(Math.min(this.n, this.s + 1)) };
    this.pb.onclick = () => this.timer ? this.stop() : this.play();
    this.toks = [...this.f.querySelectorAll('svg .tok')];
    this.go(1, true);
  }
  go(s) {
    this.s = s; cancelAnimationFrame(this.raf);
    this.f.querySelectorAll('svg [data-show]').forEach(e => e.classList.toggle('off', !inRange(e.dataset.show, s)));
    this.f.querySelectorAll('svg [data-hi]').forEach(e => e.classList.toggle('on', inRange(e.dataset.hi, s)));
    this.f.querySelectorAll('svg [data-dim]').forEach(e => e.classList.toggle('dim', inRange(e.dataset.dim, s)));
    this.caps.forEach((li, i) => li.classList.toggle('cur', i + 1 === s));
    this.cnt.textContent = tr('Step %1 of %2', s, this.n); this.bar.style.width = (s / this.n * 100) + '%';
    const act = this.toks.filter(t => inRange(t.dataset.step || '', s));
    this.toks.forEach(t => { if (!act.includes(t)) t.classList.add('off') });
    const t0 = performance.now();
    const tick = now => {
      let more = false;
      act.forEach(t => {
        const p = document.getElementById(t.dataset.path); if (!p || !t.getClientRects().length) return; try {
          const L = p.getTotalLength(); const d = +(t.dataset.dur || 1400), dl = +(t.dataset.delay || 0);
          let k = RM ? 1 : Math.min(1, Math.max(0, (now - t0 - dl) / d)); if (k < 1) more = true;
          if (t.hasAttribute('data-rev')) k = 1 - k; const e = k < .5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2; const pt = p.getPointAtLength(e * L);
          t.setAttribute('cx', pt.x); t.setAttribute('cy', pt.y); t.classList.toggle('off', (now - t0) < dl)
        } catch (e) {}
      });
      if (more) this.raf = requestAnimationFrame(tick)
    };
    this.raf = requestAnimationFrame(tick);
  }
  play() {
    if (this.s >= this.n) this.go(1); this.pb.textContent = tr('Pause');
    const step = () => { this.timer = setTimeout(() => { if (this.s < this.n) { this.go(this.s + 1); step() } else this.stop() }, +(this.f.dataset.pace || 3200)) }; step()
  }
  stop() { clearTimeout(this.timer); this.timer = 0; this.pb.textContent = tr('Play') }
}
/* ---- figure numbers: a figure with a figcaption is "Figure N"; a.fref links to it get that number */
{
  let n = 0; const num = {};
  document.querySelectorAll('main figure').forEach(f => {
    const c = f.querySelector(':scope>figcaption'); if (!c) return;
    n++; if (f.id) num[f.id] = n;
    const b = document.createElement('b'); b.className = 'fnum'; b.textContent = tr('Figure %1.', n); c.prepend(b, ' ');
  });
  document.querySelectorAll('main a.fref').forEach(a => { const id = (a.getAttribute('href') || '').slice(1); if (num[id]) a.textContent = tr('Figure %1', num[id]) });
}

const scenes = [...document.querySelectorAll('figure.scene')].map(f => new Scene(f));
scenes.forEach(sc => sc.f.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); sc.stop(); sc.go(Math.min(sc.n, sc.s + 1)) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); sc.stop(); sc.go(Math.max(1, sc.s - 1)) }
}));

/* ---- file refs: allow line breaks only after a slash */
document.querySelectorAll('.src').forEach(e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) n.data = n.data.replace(/\//g, '/\u200b') });

/* ---- phone fit: wide diagrams keep readable text and scroll sideways */
function fit() {
  document.querySelectorAll('main figure svg').forEach(svg => {
    if (!svg.getClientRects().length) return;
    const W = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal.width : 0; if (!W) return;
    let box = svg.parentElement;
    if (box.tagName === 'FIGURE') { const d = document.createElement('div'); d.className = 'stage'; svg.replaceWith(d); d.appendChild(svg); box = d }
    svg.style.minWidth = '';
    const cw = box.clientWidth;
    if (cw && cw / W < 0.7) svg.style.minWidth = Math.round(W * 0.7) + 'px';
    let h = box.nextElementSibling;
    if (!h || !h.classList.contains('hint')) { h = document.createElement('p'); h.className = 'hint'; h.textContent = tr('Swipe sideways to see the whole diagram.'); box.after(h) }
    h.classList.toggle('show', box.scrollWidth > box.clientWidth + 4);
  });
}
let ft; addEventListener('resize', () => { clearTimeout(ft); ft = setTimeout(fit, 150) });
fit();
/* back to the place the language button was pressed at */
{
  let p = null; try { p = JSON.parse(sessionStorage.getItem('langpos')); sessionStorage.removeItem('langpos'); } catch {}
  const go = () => { const e = p.id && document.getElementById(p.id); scrollTo({ top: e ? e.getBoundingClientRect().top + scrollY + p.k * e.offsetHeight : p.y || 0, behavior: 'instant' }); };
  if (p) {
    history.scrollRestoration = 'manual'; go();
    /* fonts and diagrams still change heights for a moment: hold the place until they settle or the reader moves */
    const ro = new ResizeObserver(go); ro.observe(document.querySelector('main'));
    const end = () => { ro.disconnect(); history.scrollRestoration = 'auto'; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, end, { once: true, passive: true }));
    setTimeout(end, 2500); return;
  }
}
/* the shell is drawn after the browser jumped to #fragment: jump again */
if (location.hash.length > 1) { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) requestAnimationFrame(() => el.scrollIntoView()); }
})();
