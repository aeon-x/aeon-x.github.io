---
name: bilingual-lesson
description: Write an English and Chinese study page (a published artifact) that teaches one technical topic: English first, then translated to Chinese, with a language switch, a step-through example, comparisons, self-test questions and exercises. Use when the user is learning something and asks for a bilingual or English-Chinese artifact, lesson or study page, asks to turn what was just discussed into one, or says "中英文学习材料", "做个 artifact 帮我学". For a chapter on the aeon-x.github.io site, use new-guide instead.
---

# Bilingual lesson

One page that teaches one topic, in English and Chinese. English is the source; Chinese is translated
from the finished English. The result is an artifact, private to the user, not a page of this site.

Files here:
- `build.py`: merges the English page and the Chinese text. It fails if a piece has no translation.
- `example/lesson.en.html`, `example/lesson.zh.json`: a finished lesson (lmcache-mini vs LMCache).
  Copy its structure, styles and language switch; replace the content. The switch shows one language
  at a time, English or 中文. Do not add a side-by-side view: the user does not want it.

## Steps

1. **Topic.** Take it from the conversation. Ask only if it is unclear what to teach. Use the questions
   the user already asked: they show what was confusing. Reuse answers already checked.
2. **Check the facts.** For code, read the latest commit of the default branch unless the user names a
   version, and record the short SHA. Every claim about code gets a `path:line` in `<p class="src">`.
   If a claim can be run cheaply, run it. Keep "I ran this" apart from "I read this" on the page.
3. **Write the English page** in the scratchpad, starting from the example. Give each piece of text its
   own element with `data-t="id"`; do not nest one inside another. Names that are the same in both
   languages (code, product names, numbers) need no `data-t`. Finish and reread it before step 4.
4. **Translate** into `lesson.zh.json`, id to Chinese. Write natural, plain Chinese, not word for word.
   Keep `<code>` parts identical, and keep terms the user uses in English (token, chunk, block, KV
   cache). If a sentence is hard to translate, the English is probably unclear: fix the English.
5. **Build**: `python3 build.py lesson.en.html lesson.zh.json index.html`. Fix all it reports.
6. **Look at it** with Playwright: in English and in Chinese; about 390, 720 and 1280 px wide; light
   and dark. Check for sideways scroll, script errors, and text of the wrong language.
7. **Publish** with the artifacts connector (read its `guide` first, topics `pages` and `design`).
   To update a lesson, republish to the same artifact. Give the user the link, what to read first, and
   anything not verified.

## What a good lesson has

- The answer in the first two or three sentences.
- One concrete example with real numbers, followed step by step through the whole mechanism.
- For each part: what it does, how the alternative differs, and why that matters.
- A few questions with hidden answers, and exercises from easy to hard.
- A last line with the versions checked and what was not run.

Leave out a section that does not help this topic. Short sentences and common words: the user reads
both languages to learn, so both must be easy.
