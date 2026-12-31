# aeon-x.github.io

Personal GitHub Pages site: illustrated, source-grounded guides to LLM serving systems.
Plain static HTML, no build step. `.nojekyll` means every file is served as-is.

- `index.html`: home page; its guide cards are drawn from `assets/nav.js`.
- `assets/site.css`, `assets/site.js`: shared by every page. The shell (top bar with a tab per guide,
  folding sidebar with a filter, on-page links, prev/next, light/dark) and the guide components
  (step-through scenes, copy buttons, tables, phone fit).
- `assets/nav.js`: the site map. Guides, their parts (sidebar groups) and pages. Add every new page here.
- `assets/i18n.js`, `assets/zh/`: the Chinese version (button in the top bar, `?lang=zh`). The English HTML is
  the only source; `assets/zh/<page>.js` maps each English piece to Chinese and `assets/zh/nav.js` does the same
  for the shell and `nav.js`. A piece with no entry shows in English.
- `lmcache/`: "LMCache explained". `index.html` is the overview; one file per chapter, in five parts: chapters
  1 to 5 cover vLLM, 6 to 8 (`sglang-*.html`) SGLang, 9 to 11 (`l1`, `l2-storage`, `gds`) storage backends,
  12 and 13 (`patterns`, `apis`) code, design and interfaces, 14 and 15 (`sglang-choose`, `vs-mooncake`)
  LMCache compared with other KV cache stores. Pages are 15 to 100 KB: grep them and read line ranges.
- `sglang-lmcache/index.html`: redirect stub for the old SGLang guide URL (now part 2 of `lmcache/`).
- `.claude/skills/new-guide/`: the `/new-guide` skill (study-buddy workflow), `template.html` (a chapter
  page with every component), `template-overview.html` and `check.cjs` (Playwright QA).
- `.claude/skills/bilingual-lesson/`: the `/bilingual-lesson` skill. Writes an English and Chinese study page
  published as an artifact (not a page of this site); `build.py` merges the two languages, `example/` is a finished one.

## Adding or changing a guide

Use the `new-guide` skill. In short: research from pinned source commits, cite `path:line` for every
claim, follow one concrete example through every chapter, build each page from the templates, add it
to `assets/nav.js`, pass `check.cjs`.

After changing English text, update its Chinese: `check.cjs <page> --missing` lists the pieces with no
Chinese and the entries whose English is gone.

A page holds only its own content; don't add frameworks or bundlers. A change to `assets/` affects
every page, so check the whole site after one. Keep old URLs working when a page moves (redirect stub,
or the old-hash map at the top of `lmcache/index.html`).

Check the whole site, or some pages or folders:

    node .claude/skills/new-guide/check.cjs [pages or dirs] --shots --out <scratch dir>
