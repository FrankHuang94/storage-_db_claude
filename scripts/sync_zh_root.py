#!/usr/bin/env python3
"""Regenerate the derived files of the Simplified Chinese edition.

- Chinese translation/docs/glossary.md -> Chinese translation/glossary.md
- Chinese translation/README.md        -> Chinese translation/docs/index.md
- docs/assets/**                       -> Chinese translation/docs/assets/** (changed files only)
- meta/sources.md, meta/qa-report.md   -> Chinese translation/meta/ (entries stay in English;
  the Chinese headings already in the target file are kept). Run after build_meta.py and qa_report.py.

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


def sync_meta() -> None:
    """Refresh the bibliography and QA table under their existing Chinese headings."""
    en, dst = (ROOT / "meta/sources.md").read_text(), ZH / "meta/sources.md"
    head = dst.read_text().split("\n- ", 1)[0]
    count = re.search(r"(\d[\d,]*) unique sources", en).group(1)
    head = re.sub(r"引用的 [\d,]+ 条", f"引用的 {count} 条", head)
    dst.write_text(head + "\n- " + en.split("\n- ", 1)[1])

    en, dst = (ROOT / "meta/qa-report.md").read_text(), ZH / "meta/qa-report.md"
    old = dst.read_text()
    head = old[: old.index("|---|") + old[old.index("|---|"):].index("\n") + 1]
    rows = [r for r in en.split("\n") if re.match(r"\| \d", r)]
    rows = [r.replace("| PASS |", "| 通过 |").replace("| FAIL |", "| 未通过 |") for r in rows]
    total = re.search(r"([\d,]+) words · (\d+) visuals · (\d+) VERIFY markers · (\d+) failing", en)
    dst.write_text(head + "\n".join(rows) + "\n\n**合计（已撰写章节）：** {} 词 · {} 个图表 · {} 个 VERIFY 标记 · {} 个未通过章节\n".format(*total.groups()))


def main() -> int:
    missing: list[str] = []
    sync_meta()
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
    print(f"synced Chinese glossary.md, docs/index.md, meta/sources.md, meta/qa-report.md; {copied} asset(s) updated")
    for m in missing:
        print("missing target:", m)
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
