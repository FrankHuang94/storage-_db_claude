#!/usr/bin/env python3
"""Build the Chinese executive overview PDF. The English edition (build_en_exec.py) uses the same engine.

Content lives in scripts/zh_exec/part*.py (one Page object per A4 sheet) and draws on the
reviewed atlas chapters. This script assembles the pages, checks that nothing overflows its
sheet and that no two labels in a figure collide, and prints the PDF with Chromium (bookmarks included).

Usage: python3 scripts/build_zh_exec.py [--out PATH] [--html PATH] [--only 3,14-18]
Requires: node + playwright, Noto CJK fonts.
"""
from __future__ import annotations

import argparse
import importlib
import itertools
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from zh_exec.lib import TIGHT, inline, insert_plates  # noqa: E402

ZH = SimpleNamespace(
    pkg="zh_exec", lang="zh-CN", out=ROOT / "Chinese translation/pdf/Everpure-Executive-Overview-zh-CN.pdf", title="Everpure 与 AI 存储：高管速读",
    parts={0: "开篇", 1: "第一部分 · 存储基础", 2: "第二部分 · 架构", 3: "第三部分 · Everpure",
           4: "第四部分 · AI 存储", 5: "第五部分 · 市场与竞争", 6: "第六部分 · 未来与战略", 7: "第七部分 · 对话工具"},
    drawings="图解 · 十四张原理图", prefix="图解 ")
ED = ZH          # the edition being built

JS = r"""
const { chromium } = require('playwright');
(async () => {
  const [html, pdf, title] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + html);
  await p.evaluate(() => document.fonts.ready);
  const rep = await p.evaluate(() => [...document.querySelectorAll('.pg')].map((s, i) => {
    const body = s.querySelector('.body') || s, foot = s.querySelector('.foot');
    const kids = [...body.children], last = kids[kids.length - 1];
    const lim = foot ? foot.getBoundingClientRect().top : s.getBoundingClientRect().bottom;
    const free = last ? (lim - last.getBoundingClientRect().bottom) / 3.7795 : 0;
    const wide = !s.classList.contains('cover') && [...s.querySelectorAll('table,svg,p,div')].some(e => e.getBoundingClientRect().right > s.getBoundingClientRect().right - 40);
    const clash = [];
    for (const g of s.querySelectorAll('svg')) {
      const o = g.getBoundingClientRect();
      const T = [...g.querySelectorAll('text')].flatMap(e => e.querySelector('tspan') ? [...e.querySelectorAll('tspan')] : [e]).filter(e => e.textContent.trim()).map(e => {
        const b = e.getBoundingClientRect(), k = b.height * .17; return { n: e.textContent.trim(), a: b.left, b: b.top + k, c: b.right, d: b.bottom - k }; });
      T.forEach((p, i) => { if (p.a < o.left - 1 || p.c > o.right + 1 || p.b < o.top - 1 || p.d > o.bottom + 1) clash.push(`outside: ${p.n}`);
        for (const q of T.slice(i + 1)) if (Math.min(p.c, q.c) - Math.max(p.a, q.a) > 1 && Math.min(p.d, q.d) - Math.max(p.b, q.b) > 1) clash.push(`${p.n} / ${q.n}`); });
    }
    return { page: +s.dataset.n, free: Math.round(free), wide, clash };
  }));
  await p.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  console.log(JSON.stringify(rep));
  await b.close();
})();
"""


def load():
    pages = []
    for n in range(8):
        try:
            pages += importlib.import_module(f"{ED.pkg}.part{n}").PAGES
        except ModuleNotFoundError as e:
            print("skip", e)
    return insert_plates(pages, importlib.import_module(f"{ED.pkg}.plates").P)


def toc(pages) -> str:
    out, cur, plates = "", None, ""
    for i, pg in enumerate(pages, 1):
        if pg.cls in ("cover", "toc"):
            continue
        item = f'<a class="ti" href="#p{i}"><span class="tt">{inline(pg.short)}</span><span class="tn">{i}</span></a>'
        if pg.cls == "plate":
            plates += item.replace(ED.prefix, "")
            continue
        if pg.part != cur:
            out += ("</div>" if cur is not None else "") + f'<div class="tg"><div class="tp">{ED.parts[pg.part]}</div>'
            cur = pg.part
        out += item
    return out + f'</div><div class="tg pt"><div class="tp">{ED.drawings}</div>{plates}</div>'


def render(pages, only=None) -> str:
    body, total, cur = "", len(pages), None
    for i, pg in enumerate(pages, 1):
        if only and i not in only:
            continue
        if pg.cls == "cover":
            body += f'<section class="pg cover" data-n="{i}" id="p{i}">{"".join(pg.blocks)}</section>'
            continue
        mark = ""
        if pg.part != cur:
            mark, cur = f'<h1 class="bm">{ED.parts[pg.part]}</h1>', pg.part
        blocks = "".join(pg.blocks).replace("%%TOC%%", toc(pages))
        src = f'<span class="src">{inline(pg.src)}</span>' if pg.src else '<span class="src"></span>'
        lead = f'<p class="lead">{inline(pg.lead)}</p>' if pg.lead else ""
        body += (f'<section class="pg {pg.cls}" data-n="{i}" id="p{i}"><div class="top"><span>{ED.parts[pg.part]}</span><span>{ED.title}</span></div>'
                 f'{mark}<div class="body"><h2>{inline(pg.title)}</h2>{lead}{blocks}</div>'
                 f'<div class="foot">{src}<span class="pn">{i} / {total}</span></div></section>')
    keys = {pg.key: i for i, pg in enumerate(pages, 1) if pg.key}
    num = itertools.count(1)
    body = re.sub(r"%%F%%", lambda m: str(next(num)), body)
    body = re.sub(r"@@(\w+)@@", lambda m: str(keys.get(m[1], "??")), body)
    if "??" in body:
        print("UNRESOLVED page reference:", set(re.findall(r"@@(\w+)@@", "".join("".join(p.blocks) for p in pages))) - set(keys))
    return f'<!doctype html><html lang="{ED.lang}"><head><meta charset="utf-8"><title>{ED.title}</title><style>{(Path(__file__).parent / ED.pkg / "style.css").read_text()}</style></head><body>{body}</body></html>'


def main(edition=ZH) -> int:
    global ED
    ED = edition
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ED.out)); ap.add_argument("--html"); ap.add_argument("--only"); ap.add_argument("--draw", action="store_true", help="redraw the explainer drawings first")
    a = ap.parse_args()
    only = None
    if a.only:
        only = {n for part in a.only.split(",") for n in (range(int(part.split("-")[0]), int(part.split("-")[-1]) + 1))}
    if a.draw:
        for f in sorted((Path(__file__).parent / "zh_exec" / "ve").glob("p[0-9]*.py")):
            subprocess.run([sys.executable, str(f)], check=True, stdout=subprocess.DEVNULL)
    pages = load()
    with tempfile.TemporaryDirectory() as d:
        h = Path(a.html or f"{d}/exec.html").resolve(); h.write_text(render(pages, only))
        (Path(d) / "print.js").write_text(JS)
        env = {**os.environ, "NODE_PATH": subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()}
        r = subprocess.run(["node", f"{d}/print.js", str(h), a.out, ED.title], capture_output=True, text=True, env=env)
    if r.returncode:
        print(r.stderr); return 1
    rep = json.loads(r.stdout)
    bad = [x for x in rep if x["free"] < 0 or x["wide"]]
    print(f"{len(pages)} pages · {len(rep)} rendered -> {a.out}")
    print("free mm:", " ".join(f'{x["page"]}:{x["free"]}' for x in rep))
    print("OVERFLOW:", [(x["page"], x["free"], x["wide"]) for x in bad] if bad else "none")
    for x in rep:
        for c in x["clash"]:
            print(f"LABELS p{x['page']}: {c}")
    for s in TIGHT:
        print("TIGHT BOX", s)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
