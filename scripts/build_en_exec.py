#!/usr/bin/env python3
"""Build the English edition of the executive overview PDF.

Same pages, figures and drawings as the Chinese edition, page for page. Text lives in scripts/en_exec/,
the engine is build_zh_exec.py, and the drawings come from the same scripts in zh_exec/ve/.
After changing either edition, run scripts/check_exec_parity.py: it compares the numbers on every page.

Usage: python3 scripts/build_en_exec.py [--out PATH] [--html PATH] [--only 3,14-18] [--draw]
Requires: node + playwright, fontTools, Source Sans 3 and Source Serif 4 (see zh_exec/latin.py).
"""
import os
import sys
from types import SimpleNamespace

os.environ["ATLAS_LANG"] = "en"      # must be set before zh_exec.lib is imported
import build_zh_exec as engine  # noqa: E402

EN = SimpleNamespace(
    pkg="en_exec", lang="en", out=engine.ROOT / "pdf/Everpure-Executive-Overview-EN.pdf", title="Everpure and AI storage: executive overview",
    parts={0: "Opening", 1: "Part 1 · Storage basics", 2: "Part 2 · Architecture", 3: "Part 3 · Everpure",
           4: "Part 4 · AI storage", 5: "Part 5 · Market and competition", 6: "Part 6 · Outlook and strategy", 7: "Part 7 · Conversation toolkit"},
    drawings="Fourteen drawings", prefix="Drawing ")

if __name__ == "__main__":
    EN.out.parent.mkdir(exist_ok=True)
    sys.exit(engine.main(EN))
