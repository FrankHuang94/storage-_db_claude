#!/usr/bin/env python3
"""Compare the numbers on every page of the Chinese and the English executive overview.

The two editions are page-for-page twins, so each page must carry the same figures. Units are converted first
(1.6 万 = 16,000; 14.6 亿 = 1.46B), then whatever is on one page only is printed for a person to judge.
Number words ("ten", "三") are not compared, so a listed difference is a question, not automatically an error.

Usage: python3 scripts/check_exec_parity.py [--zh FILE] [--en FILE] [page ...]
"""
import argparse
import re
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NUM = r"(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?"
MONTHS = {m: i for i, m in enumerate("January February March April May June July August September October November December".split(), 1)}
SCALE = {"万亿": 1e12, "亿": 1e8, "万": 1e4, "B": 1e9, "M": 1e6, "K": 1e3, "trillion": 1e12, "billion": 1e9, "million": 1e6}


def pages(pdf):
    out = subprocess.run(["pdftotext", "-raw", str(pdf), "-"], capture_output=True, text=True, check=True).stdout
    return out.split("\f")[:-1]


def values(text):
    text = re.sub(r"Part \d ·", "", text)          # running header and contents
    text = re.sub(r"(?<=\d)\n(?=[万亿%])", "", text).replace("−", "-").replace("\n", " ")
    for name, n in MONTHS.items():
        text = re.sub(rf"(?<![A-Za-z]){name}(?![a-z])", f" {n} ", text)
    unit = r"(?:\s?(万亿|亿|万|(?:trillion|billion|million)\b)|([BMK])(?![A-Z/]))"
    found = []

    def take(m):
        k = SCALE[m[3] or m[4]]
        found.extend(float(x.replace(",", "")) * k for x in (m[1], m[2]) if x)
        return " "

    text = re.sub(rf"(?:({NUM})\s*[–至]\s*(?:US\$)?)?({NUM}){unit}", take, text)
    found += [float(x.replace(",", "")) for x in re.findall(NUM, text)]
    return Counter(float(f"{v:.6g}") for v in found)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--zh", default=ROOT / "Chinese translation/pdf/Everpure-Executive-Overview-zh-CN.pdf")
    ap.add_argument("--en", default=ROOT / "pdf/Everpure-Executive-Overview-EN.pdf")
    ap.add_argument("page", nargs="*", type=int)
    a = ap.parse_args()
    zh, en = pages(a.zh), pages(a.en)
    print(f"pages: zh {len(zh)}, en {len(en)}")
    left = re.findall(r"[\u4e00-\u9fff]+", " ".join(en))
    print("Chinese characters left in the English edition:", left or "none")
    clean, small = 0, []
    for i, (z, e) in enumerate(zip(zh, en), 1):
        if a.page and i not in a.page:
            continue
        vz, ve = values(z), values(e)
        tiny = lambda v: v < 10 and v == int(v)

        def only(x, y, want):
            return ", ".join(f"{v:,.10g}" + (f" (×{n})" if n > 1 else "") for v, n in sorted((x - y).items()) if tiny(v) == want)

        a1, b1, a2, b2 = only(vz, ve, False), only(ve, vz, False), only(vz, ve, True), only(ve, vz, True)
        clean += not (a1 or b1)
        if a1 or b1:
            print(f"p{i:<3} zh only: {a1 or '-':44}  en only: {b1 or '-'}")
        if a2 or b2:
            small.append(f"p{i}: zh {a2 or '-'} / en {b2 or '-'}")
    print(f"{clean} pages carry the same figures")
    print("single digits that differ (often written as words):", "; ".join(small) or "none")
