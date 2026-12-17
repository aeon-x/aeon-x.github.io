# aeon-x.github.io

Personal GitHub Pages site: illustrated, source-grounded guides to LLM serving systems.
Plain static HTML, no build step. `.nojekyll` means every file is served as-is.

- `index.html`: home page, one card per guide.
- `lmcache/index.html`: "LMCache explained", the reference guide. One self-contained file
  (inline CSS and JS, Google Fonts only). About 700 KB: grep it and read line ranges; never read it whole.
- `.claude/skills/new-guide/`: the `/new-guide` skill (study-buddy workflow), `template.html` (page shell
  with every component) and `check.cjs` (Playwright QA).

## Adding or changing a guide

Use the `new-guide` skill. In short: research from pinned source commits, cite `path:line` for every
claim, follow one concrete example through every chapter, build from `template.html`, pass
`check.cjs`, add a card to `index.html`.

Keep each guide self-contained in `<slug>/index.html`. Don't add frameworks, bundlers or shared CSS:
a guide must keep working when another one changes.

Check any page with:

    node .claude/skills/new-guide/check.cjs <slug>/index.html --shots --out <scratch dir>
