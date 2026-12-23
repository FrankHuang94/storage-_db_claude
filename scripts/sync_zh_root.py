#!/usr/bin/env python3
"""Regenerate the derived files of the Simplified Chinese edition.

- Chinese translation/docs/glossary.md -> Chinese translation/glossary.md
- Chinese translation/README.md        -> Chinese translation/docs/index.md
- docs/assets/**                       -> Chinese translation/docs/assets/** (changed files only)

The English counterparts are handled by scripts/sync_root.py. Relative links are recomputed
from the real file locations, so a target that does not exist is reported rather than hidden.
"""
from __future__ import annotations

import os
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
ZH = ROOT / "Chinese translation"
LINK = re.compile(r"(\]\()([^)\s]+)(\))")


def relocate(text: str, src: Path, dst: Path, missing: list[str]) -> str:
    def fix(m: re.Match) -> str:
        target = m.group(2)
        if re.match(r"^[a-z]+:|^#|^/", target):
            return m.group(0)
        path, _, frag = target.partition("#")
        real = (src.parent / unquote(path)).resolve()
        if not real.exists():
            missing.append(f"{src.relative_to(ROOT)} -> {target}")
        rel = os.path.relpath(real, dst.parent).replace(" ", "%20")
        if path.endswith("/"):
            rel += "/"
        return m.group(1) + rel + (f"#{frag}" if frag else "") + m.group(3)
    return LINK.sub(fix, text)


def main() -> int:
    missing: list[str] = []
    for src, dst, note in (
        (ZH / "docs/glossary.md", ZH / "glossary.md", "<!-- 由 docs/glossary.md 生成（链接已改写） -->\n"),
        (ZH / "README.md", ZH / "docs/index.md", "<!-- 由 Chinese translation/README.md 生成（链接已改写） -->\n"),
    ):
        dst.write_text(note + relocate(src.read_text(), src, dst, missing))
    copied = 0
    for f in (ROOT / "docs/assets").rglob("*"):
        if f.is_file():
            out = ZH / f.relative_to(ROOT)
            if not out.exists() or out.read_bytes() != f.read_bytes():
                out.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(f, out)
                copied += 1
    print(f"synced Chinese glossary.md, docs/index.md; {copied} asset(s) updated")
    for m in missing:
        print("missing target:", m)
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
