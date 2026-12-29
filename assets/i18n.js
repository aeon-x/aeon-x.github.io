/* Chinese text for the pages. The English HTML is the only source; assets/zh/<page>.js maps each piece
   of English text to Chinese, and site.js swaps it in before it draws the shell. A piece with no entry
   (new or edited English) stays English, and check.cjs reports it.

   A piece is a run of text and inline elements inside one block, or one SVG <text>. In its key and its
   translation, {0} stands for a child kept as it is (code, a file reference, <br>) and {1|words} for a
   child whose words are translated; numbers follow the English order and may be reordered. */
window.I18N = (() => {
  const INLINE = new Set(['A', 'B', 'I', 'EM', 'STRONG', 'CODE', 'SPAN', 'SMALL', 'BR', 'SUP', 'SUB', 'KBD', 'tspan']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'PRE', 'NOSCRIPT', 'defs']);
  const isInline = n => n.nodeType === 3 || n.nodeType === 8 || (n.nodeType === 1 && INLINE.has(n.tagName) && [...n.childNodes].every(isInline));
  const words = s => /[A-Za-z]{2}/.test(s);
  const prose = s => /\b[A-Za-z]+ [a-z]+ [a-z]+ [a-z]+/.test(s); /* a file reference that is really a sentence */
  const opaque = e => e.tagName === 'CODE' || e.tagName === 'BR' || e.classList.contains('src') || !words(e.textContent) || (e.children.length === 1 && e.firstElementChild.tagName === 'CODE' && e.textContent === e.firstElementChild.textContent);
  /* one piece: its key, and the child elements the placeholders stand for */
  function read(nodes) {
    const els = [];
    const ser = ns => ns.map(n => {
      if (n.nodeType === 3) return n.data;
      if (n.nodeType !== 1) return '';
      const i = els.push(n) - 1;
      return opaque(n) ? `{${i}}` : `{${i}|${ser([...n.childNodes])}}`;
    }).join('');
    const key = ser(nodes).replace(/\s+/g, ' ').trim();
    return { nodes, els, key };
  }
  function pieces(root) {
    const out = [];
    const add = ns => { if (!ns.length) return; const p = read(ns); if (words(p.key.replace(/\{\d+\|?/g, ''))) out.push(p); };
    const visit = el => {
      if (SKIP.has(el.tagName) || (el.classList.contains('src') && !prose(el.textContent))) return;
      if (el.tagName === 'text') return add([...el.childNodes]);
      let run = [];
      for (const n of [...el.childNodes]) {
        if (isInline(n)) run.push(n);
        else { add(run); run = []; if (n.nodeType === 1) visit(n); }
      }
      add(run);
    };
    visit(root);
    return out;
  }
  /* build the translated nodes; a child the translation leaves out is appended, so no reference is lost */
  function apply(p, zh) {
    const used = new Set(), src = zh; let pos = 0;
    const parse = depth => {
      const out = []; let buf = '';
      const flush = () => { if (buf) out.push(document.createTextNode(buf)); buf = ''; };
      while (pos < src.length) {
        const m = src.slice(pos).match(/^\{(\d+)(\||\})/);
        if (m && p.els[+m[1]]) {
          flush(); pos += m[0].length; const e = p.els[+m[1]]; used.add(e);
          if (m[2] === '|') { const kids = parse(depth + 1); e.replaceChildren(...kids); }
          out.push(e);
        } else if (depth && src[pos] === '}') { pos++; flush(); return out; }
        else buf += src[pos++];
      }
      flush(); return out;
    };
    const first = p.nodes[0], parent = first.parentNode, mark = document.createComment('');
    parent.insertBefore(mark, first);
    p.nodes.forEach(n => n.remove());
    const nodes = parse(0);
    p.els.forEach(e => { if (!used.has(e) && (e.classList.contains('src'))) nodes.push(document.createTextNode(' '), e); });
    mark.replaceWith(...nodes);
  }
  /* "Chapter 3" and the like need no entry */
  const rule = k => {
    const one = k.match(/^\{0\|([^{}]+)\}$/); if (one) { const r = rule(one[1]); return r && `{0|${r}}`; }
    const m = k.match(/^(Chapters?|Figure|Step) (\d+)(?:( to | and )(\d+))?(\.?)$/); if (!m) return null;
    const [, w, a, j, b, dot] = m, n = b ? `${a}${j === ' to ' ? '–' : '、'}${b}` : a;
    return (w === 'Figure' ? `图 ${n}` : `第 ${n} ${w === 'Step' ? '步' : '章'}`) + (dot ? '。' : '');
  };
  /* an entry of 0 means "the same in Chinese" */
  function translate(root, map) { for (const p of pieces(root)) { const zh = map[p.key] ?? rule(p.key); if (zh) apply(p, zh); } }
  /* keys with no entry, for check.cjs; a lone identifier needs none */
  const plain = k => /^[^\s{}]+$/.test(k) && (/[_/=()\[\]<>]|--|\.\w|:\d/.test(k) || /[a-z][A-Z]/.test(k));
  const missing = (root, map) => pieces(root).map(p => p.key).filter(k => !(k in map) && !rule(k) && !plain(k));
  return { pieces, translate, missing, rule, plain };
})();
