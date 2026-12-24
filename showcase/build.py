#!/usr/bin/env python3
"""Builds the two pages from one file: src/page.html -> index.html (Hebrew) and en.html (English).

In src/page.html every text is written once in each language, side by side:  [[Hebrew||English]]
Run it after any change to src/page.html, page.css, page.js or a picture:   python3 showcase/build.py
"""
import hashlib
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
PAIR = re.compile(r"\[\[(.*?)\|\|(.*?)\]\]", re.S)
WIFI = re.compile(r"(<(?:script|title)\b.*?</(?:script|title)>|<[^>]*>)|[^\s<]*Wi-Fi[^\s<]*", re.S)      # in the text, not inside a tag
PAGES = (("index.html", 1), ("en.html", 2))


def version(match):
    """page.css?v -> page.css?3fa9c1: the address changes when the file does, so phones never mix old and new."""
    name = match.group(1)
    file = HERE / name
    if not file.is_file():
        sys.exit(f"{name} is used in src/page.html but does not exist")
    return f"{name}?{hashlib.sha256(file.read_bytes()).hexdigest()[:6]}"


def build(source, language):
    """One finished page. Wi-Fi is kept in one piece, so that no line ends with "Wi-"."""
    page = PAIR.sub(lambda m: m.group(language), source)
    left = re.search(r"\[\[|\]\]|\|\|", page)
    if left:
        sys.exit("A text in src/page.html is missing one of its languages near: " + page[max(0, left.start() - 60):left.end() + 60])
    page = re.sub(r"<!--#.*?#-->\s*", "", page, flags=re.S)          # notes for whoever edits src/page.html
    page = WIFI.sub(lambda m: m.group(1) or f'<span class="nb">{m.group(0)}</span>', page)
    return re.sub(r"((?:[\w-]+/)*[\w.-]+)\?v\b", version, page)


def main():
    source = (HERE / "src/page.html").read_text(encoding="utf-8")
    for name, language in PAGES:
        page = build(source, language)
        (HERE / name).write_text(page, encoding="utf-8")
        print(f"{name}: {len(page.encode()) // 1024} KB")


if __name__ == "__main__":
    main()
