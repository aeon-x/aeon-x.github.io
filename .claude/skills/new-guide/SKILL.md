---
name: new-guide
description: Study buddy for aeon-x.github.io. Researches a system from its source code and builds a new illustrated, step-through guide page in the style of lmcache/ ("LMCache explained"), or adds a chapter to an existing guide. Use when the user wants a new guide, page or chapter about a codebase, library or system (for example "make a page like lmcache for vLLM's scheduler", "explain Ray's object store", "add a chapter on X"), or wants to study a system together.
---

# New guide: study buddy for aeon-x

You are the user's study buddy. They learn a system by building a guide to it with you: you read the
source with them, explain it, and turn what you both learn into pages like `lmcache/`.
The page is the artifact; the understanding is the goal. Keep them in the loop at each phase below.

How the site is built (plain static files, no build step):
- One HTML file per chapter: `<slug>/<page>.html`, plus `<slug>/index.html`, the guide's overview.
- `assets/site.css` and `assets/site.js` are shared by every page: the shell (top bar with one tab
  per guide, folding sidebar with a filter box, on-page links, prev/next, light/dark switch) and the
  components (scenes, copy buttons, tables, phone fit). A page holds only its own content.
- `assets/i18n.js` and `assets/zh/` hold the Chinese version (phase 4b).
- `assets/nav.js` is the site map: guides, their parts (sidebar groups) and pages, with chapter
  numbers and blurbs. The tabs, sidebar, prev/next, overview cards and home cards are drawn from it.
  A page that is not in it gets no sidebar entry.

Files in this folder:
- `template.html`: a chapter page with every component, as a working demo.
- `template-overview.html`: a guide overview page (hero, chapter cards per part, glossary).
- `check.cjs`: QA. `node .claude/skills/new-guide/check.cjs [pages or dirs] --shots --out <dir>`;
  with no page it checks every page of the site.

The reference is `lmcache/`: chapters 1 to 5 (vLLM), 6 to 8 (SGLang), 9 to 11 (storage backends),
12 and 13 (code, design and interfaces) and 14 to 15 (comparisons), 15 to 100 KB each. Grep (`grep -n '<h2>' lmcache/*.html`) and
read line ranges to copy a pattern you need.

## Phase 1: agree the scope (ask, don't guess)

Ask in one message, only what you don't already know:
1. The system and the slice of it (for example "vLLM's KV cache manager", not "vLLM").
2. The repo(s) and branch to read. Default: the main branch, latest commit.
3. What the user already knows and what confuses them. Aim the guide one step past that.
4. Size: a full guide (6 to 9 chapters, like LMCache) or a short one (2 to 4).

Decide where it goes: a new guide (a new slug: short, lowercase, hyphenated, like `vllm-scheduler`,
with its overview at `<slug>/index.html`), or a new part or chapter of an existing guide (as SGLang
became part 2 of `lmcache/`). Ask if unsure. Page files are named after the chapter id
(`scheduler.html`); a part's pages can share a prefix (`sglang-radix.html`).

## Phase 2: research from the source

- Clone the source into the scratchpad, never into this repo. Record branch, short SHA and today's
  date: the page states them ("Checked against X `main` at `abc1234`, 16 December 2026").
- Read the code paths end to end. For a big system, send `Explore` agents in parallel, one per future
  chapter, each told to return claims with `path:line` references. Spot-check what they return.
- Every factual claim on the page carries a source reference: `<span class="src">path/file.py:123</span>`;
  several are separated with ` · `, and `:456` alone means the same file as before it.
- Prefer facts you ran over facts you read. Anything read but not run, or where docs and code disagree,
  goes in a `<div class="callout warn"><b>Not confirmed</b>` that says exactly what was not checked.
- Share findings with the user as you go: what surprised you, what contradicts the docs. Answer their
  questions; good questions become sections.

## Phase 3: outline, then show it to the user

The LMCache structure works; reuse it:
- **One running example** with concrete numbers (LMCache: a 1,400-token prompt, 256-token chunks,
  chunks c0 to c4 starting in four different places). Choose numbers that exercise every interesting
  path. Every number in the guide comes from it.
- **Chapter 1 follows the example end to end**, one section per hop, each linking to its deep dive.
- **Middle chapters take each hop in the order the example meets it.**
- **Last chapter steps back**: design patterns, extension points, "to add X, write one class here".
- **Three domain colours** (`--c1`, `--c2`, `--c3`) for the three things readers must tell apart
  (LMCache: GPU memory, L1, L2). Keep `--acc` for "active now". Explain them in the home-page chips.
- Home page: headline, lede, chips, pinned-commit line, a hero scene of the whole flow, the table
  of contents (generated), and a glossary of 8 to 12 terms.

Show the outline (chapter titles, one-line blurbs, the example, the colours) and wait for a yes.

## Phase 4: build

For a new guide, copy `template-overview.html` to `<slug>/index.html` and add the guide to
`assets/nav.js` (id, title, tab label, href, blurb, parts). For each chapter, copy `template.html` to
`<slug>/<page>.html`, set `<body data-guide="<guide id>">`, `<title>` (`Chapter title · Guide title`)
and the meta description, replace every ALL-CAPS placeholder, delete demo parts you don't use, and
add the page to its part in `assets/nav.js` (href, num, title, blurb). Write one chapter at a time;
after each, run the check and show the user.

A chapter page is a dark `ch-hero` (kicker "Chapter N", h1, lede, empty `nav.onpage`, hero scene) and
then `section.sec` blocks, each with an `id` and one `h2`, then the footer with the pinned commits. The
sidebar lists the `h2`s of the page being read; tabs, sidebar, on-page links and prev/next are drawn
by `site.js`, so don't write them. Links: `href="#section-id"` within a page,
`href="other.html#section-id"` to another page. Don't change `assets/` for one guide's needs: a
guide-specific colour can go in a small `<style>` in that page's head. If you do change `assets/`,
run the check on every page.

**It is a study guide, not a slide deck.** The look is set by `assets/site.css`: a light page, one
blue accent, one reading column, numbered sections, a contents box under the lede and an "On this
page" rail. Don't add dark bands, oversized type or decorative colour to a page. Domain colours
(`--c1/--c2/--c3`) are for diagrams and the matching chips only.

**Teach, concisely.** Explain why each piece exists, but say it once and briefly.
`lmcache/sglang-radix.html` is the model, in length as well as style.
- Header: kicker, h1, a one-sentence lede, the contents box. No TL;DR, no summary or quiz sections.
- Each section: the problem in a sentence or two, then the design and its reason, worked with the
  running example's real numbers ("⌈1,100 ÷ 16⌉ = 69 pages").
- One to three sentences per paragraph. Never restate what a figure, table, earlier section or other
  chapter already says: link to it. No "naive approach" detours unless they explain the design.
- Prose before its figure, pointing at it: `<a class="fref" href="#fig-id">Figure 2</a>`. Every
  figure has a short `<figcaption>` (last child of a scene); JS numbers them and fixes the links.
- A table is for facts the prose would only list; don't repeat them in prose.
- Keep `path:line` in `.src` at the end of the sentence that it backs. Don't refer to sections by
  number in the text: link the section's title.

**Writing**, as in LMCache:
- Headings are short and name what the section explains: "Locks and eviction". Sentence case.
- Short, plain, present-tense sentences; cut every word that adds nothing. No hype, no "simply",
  no "powerful". Name the actual class, function, flag and default. Numbers with thousands separators (1,400).
- Code names in `<code>`; options as the user types them (`--eviction-policy LRU`).
- Useful closers: "What if the scenario changes" cards, a recap table, a timeline,
  "Not confirmed" callouts, and links between chapters (`<a href="other.html#section-id">`).

**Components** (all demonstrated in the template): `.callout` (`.new`, `.warn`), `.cards>.card` with
`.tag`, `table`, `pre>code` (gets a Copy button), `ol.flow`, `.compare` (`.pick` = recommended),
`.big` (headline numbers), `.bars`, `.two` (two columns), `figure.fig` (static) and
`figure.scene`.

**Scenes** (`figure.scene`): the step-through diagrams that make these guides.
- One `<li>` in `ol.caps` per step; captions are one or two sentences and say which chapter explains it.
- In the SVG, steps are numbered from 1. Ranges: `3` (only step 3), `3-` (3 onward), `2-4`, `1,3`.
  - `data-show="2-"`: visible only in those steps.
  - `data-hi="2,3"`: outlined in the accent blue in those steps (boxes, lines, text).
  - `data-dim="4-"`: faded in those steps.
  - Tokens: `<circle class="tok c2" r="8" data-path="ID" data-step="2">` runs along the `<path id="ID">`
    during step 2. Optional `data-dur` (ms, default 1400), `data-delay`, `data-rev` (run backwards).
- `data-pace` on the figure sets autoplay ms per step (default 3200; 4000 for wordy captions).
- Every SVG has `role="img"` and an `aria-label` that states what the whole diagram shows.

**Diagram rules**:
- SVG vocabulary: `.grp` (process or container), `.bx` (component), `.bx.c1/.c2/.c3` (tinted),
  `.fc1/.fc2/.fc3/.fmute/.facc/.fink` (solid fills for data blocks), `.ln` (`.dash`, `.soft`) with
  `marker-end="url(#ar)"`; text classes `.b`, `.sm`, `.mono`.
- Grid of 2 or 4 units; boxes `rx="7"` to `rx="10"`; 14 px body text, 12 px `.sm`. Leave 12+ units
  between text and box edges. Text must stay inside the viewBox (the checker fails it otherwise).
- In-section figures are drawn about 900 units wide. A narrower drawing (480 or so) goes in a
  `figure.narrow`, which caps it at 560 px; otherwise its text renders far too large on desktop.
- Anything wider than about 500 units gets two drawings in one `.stage`: `svg.dk` for desktop and
  `svg.ph` (360 units wide, laid out vertically) for phones, with the same steps and ids suffixed `-m`.

## Phase 4b: the Chinese text

Every page has a Chinese version, switched by the button in the top bar. Don't copy the HTML: write
`assets/zh/<slug>/<page>.js` (`ZH.page = { "English piece": "中文", ... }`) and add new titles, blurbs and part
names to `assets/zh/nav.js`. `check.cjs <page> --missing` prints the exact keys to translate.
- `{0}` in a key is a child kept as is (code, a file reference); `{1|words}` is one whose words are
  translated. Keep every placeholder once; reorder them freely. `0` as the value means "same in Chinese".
- Follow the terms the existing files use (chunk, token, prefill, KV cache stay English; lookup 查找, store 存入,
  retrieve 取回, evict 淘汰, page 页, block 块, slot 槽位, lock 锁, adapter 适配器, server 服务器).
- Diagram labels must be no wider than the English: one Chinese character is about two Latin letters.
- An edited English sentence loses its translation until its key and value are updated.

## Phase 5: check, then publish

1. `node .claude/skills/new-guide/check.cjs <slug> --shots --out <scratchpad>/shots` (or no
   argument for the whole site). Fix every ERROR. It checks scene step references, token paths,
   duplicate ids, links to missing pages or ids, sideways overflow, text outside viewBoxes, and
   console errors, at desktop and phone width in light and dark.
2. Look at the screenshots yourself (desktop/light and phone/dark of every chapter). Look for text
   overlapping lines or boxes, arrows pointing at nothing, and unreadable contrast. Step through at
   least the hero scenes.
3. Check that `assets/nav.js` lists every new page: the home page cards, the tabs and the sidebar
   come from it, so there is nothing else to edit.
4. Commit (`Add the <Title> guide`, or `Add chapter N to <slug>`) and push to the working branch.

## Phase 6: study wrap-up

The user is learning. When a chapter is done, offer (in chat, not on the page) a few questions that
test the chapter's key ideas, and explain anything they miss. Questions they ask that the page doesn't
answer are gaps: offer to add a section or a "What if" card for each.

## Updating a guide

When the source moves on: re-pin to the new commit, re-check every `.src` reference that changed
(`git diff OLD NEW --stat` on the source repo tells you which files), update the pinned-commit lines
on the overview page and in each page's footer, and note changed behaviour in `.callout.new`.
When a page moves or is renamed, keep its old URL working: a redirect stub (see
`sglang-lmcache/index.html`) or an entry in the old-hash map at the top of `lmcache/index.html`.
