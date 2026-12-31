#!/usr/bin/env python3
"""Merge an English page and its Chinese text into one bilingual page.

    python3 build.py lesson.en.html lesson.zh.json out.html

Every translatable element in the English page has data-t="some-id". The JSON
maps each id to its Chinese. Exits 1, and writes nothing, when an id has no
Chinese, the JSON has an id the page lacks, an id repeats, or the <code> parts
of the two languages differ.
"""
import json
import re
import sys

ELEMENT = re.compile(r'<(\w+)([^>]*?) data-t="([^"]+)"([^>]*)>(.*?)</\1>', re.S)
CODE = re.compile(r"<code>(.*?)</code>", re.S)


def merge(html, zh):
    seen, problems = set(), []

    def pair(match):
        tag, before, key, after, english = match.groups()
        if key in seen:
            problems.append(f"repeated id: {key}")
        seen.add(key)
        chinese = zh.get(key)
        if not chinese:
            problems.append(f"no Chinese: {key}")
            return match.group(0)
        if sorted(CODE.findall(english)) != sorted(CODE.findall(chinese)):
            problems.append(f"<code> differs: {key}")
        return (f'<{tag}{before}{after}><span lang="en">{english}</span>'
                f'<span lang="zh-Hans">{chinese}</span></{tag}>')

    out = ELEMENT.sub(pair, html)
    if left := re.findall(r'data-t="([^"]+)"', out):
        problems += [f"not merged (nested or unclosed?): {k}" for k in left if k in zh]
    problems += [f"Chinese for an id not in the page: {k}" for k in zh if k not in seen]
    return out, len(seen), problems


def main():
    source, chinese, target = sys.argv[1:4]
    with open(source, encoding="utf-8") as f:
        html = f.read()
    with open(chinese, encoding="utf-8") as f:
        zh = json.load(f)
    out, count, problems = merge(html, zh)
    if problems:
        sys.exit("\n".join(problems))
    with open(target, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"{target}: {count} pieces in both languages")


if __name__ == "__main__":
    main()
