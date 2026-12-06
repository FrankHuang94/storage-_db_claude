#!/usr/bin/env python3
"""Build the single-file, offline learning guide.

Inlines learning/src/styles.css, core.js and every learning/src/sections/*.js (sorted by file name;
each section sets its own `order`) into learning/src/shell.html, and embeds a chapter map
(number -> docs path) from meta/chapters.yml so sections can link back to the atlas.

Usage: python3 learning/build.py            -> learning/everpure-storage-learning-guide.html
       python3 learning/build.py --check    -> also runs `node --check` on every script
       python3 learning/build.py --check --only 10-primer.js --out /path/test.html
                                            -> isolated build with just that section (for parallel authoring)
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = HERE / "src"
OUT = HERE / "everpure-storage-learning-guide.html"

sys.path.insert(0, str(ROOT / "scripts"))
from atlas_lib import load_registry  # noqa: E402


def chapter_map() -> dict:
    m = {}
    for part in load_registry():
        for ch in part["chapters"]:
            m[ch["num"]] = {"path": str(ch["path"].relative_to(ROOT)), "title": ch["title"]}
    return m


def main(argv: list[str]) -> int:
    sections = sorted((SRC / "sections").glob("*.js"))
    out = OUT
    if "--only" in argv:
        names = argv[argv.index("--only") + 1].split(",")
        sections = [s for s in sections if s.name in names]
    if "--out" in argv:
        out = Path(argv[argv.index("--out") + 1]).resolve()
    scripts = [SRC / "core.js", *sections]
    if "--check" in argv:
        for s in scripts:
            r = subprocess.run(["node", "--check", str(s)], capture_output=True, text=True)
            if r.returncode != 0:
                print(f"SYNTAX ERROR in {s.name}:\n{r.stderr}")
                return 1
    shell = (SRC / "shell.html").read_text()
    html = (shell
            .replace("/*__STYLES__*/", (SRC / "styles.css").read_text())
            .replace("/*__CHAPTERS__*/{}", json.dumps(chapter_map(), ensure_ascii=False))
            .replace("/*__CORE__*/", (SRC / "core.js").read_text())
            .replace("/*__SECTIONS__*/", "\n;\n".join(f"/* ---- {s.name} ---- */\n" + s.read_text() for s in sections)))
    if "</script" in "".join(s.read_text() for s in sections).lower():
        print("ERROR: a section contains '</script' which would break inlining")
        return 1
    out.write_text(html)
    print(f"wrote {out} ({out.stat().st_size/1024:.0f} KB, {len(sections)} section files)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
