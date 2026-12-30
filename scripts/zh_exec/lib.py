"""Layout and SVG helpers for the executive overview, shared by both editions.

Chinese: scripts/build_zh_exec.py, content in zh_exec/. English: scripts/build_en_exec.py, content in en_exec/.
The environment variable ATLAS_LANG=en (set by the English builder) switches labels and text measurement.

One Page = one A4 sheet. Figures are inline SVG drawn 712 units wide (4 units = 1 mm).
Colours: blue = data and flash, orange = metadata and control, grey = clients and network.
"""
from __future__ import annotations

import html
import math
import os
import re
from pathlib import Path

EN = os.environ.get("ATLAS_LANG") == "en"

INK, INK2, NAVY = "#1b2430", "#5a6572", "#0b3a5c"
BLUE, ORANGE, AQUA, RED = "#257de0", "#f47230", "#00b894", "#c62f30"
RULE, SOFT, GREY = "#d9dfe6", "#f3f6f9", "#8d98a5"
TINT = {  # fill, stroke
    "data": ("#e3effc", BLUE), "meta": ("#fdeadd", ORANGE), "comp": ("#eceff3", GREY),
    "ok": ("#dcf5ef", "#00997b"), "warn": ("#fbe3e3", RED), "plain": ("#ffffff", "#aab4bf"),
    "dark": (NAVY, NAVY), "none": ("none", "none"),
}
W = 712


# ---------- text ----------
TAGS = "公司自述|媒体报道|估算|算例|本图谱判断|厂商自测|推算|待核实|示意"
if EN:
    TAGS = "company-stated|reported by press|estimate|worked example|atlas judgment|vendor test|derived|unverified|illustrative"
TIGHT = []   # English edition: boxes whose text does not fit, reported by the builder


def inline(s: str) -> str:
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\{(" + TAGS + r")\}", r'<span class="tag">\1</span>', s)
    if EN:   # keep dates, prices and product names on one line
        s = re.sub(r"\d{4}-\d{2}(?:-\d{2})?|\w*//\w+|AI-native|BlueField-\d|US\$[\d.,]+(?:–[\d.,]+)?[MBK]?|\d[\d.]*–\d[\d.]*(?:%|×|[ \u00a0](?:GB/s|TB|PB|kW|ms|MB|µs)\b)", r'<span class="nb">\g<0></span>', s)
    return s.replace("\n", "<br>")


def tw(s: str, size: float, weight=400) -> float:
    if EN:
        from .latin import width
        return width(s, size, weight)
    w = 0.0
    for ch in s:
        if ord(ch) > 0x2E7F:
            w += 1.0
        elif ch.isupper() or ch in "MW%@":
            w += 0.68
        elif ch.isdigit():
            w += 0.56
        elif ch in " .,:;'|il/":
            w += 0.3
        else:
            w += 0.54
    return w * size


def wrap(s: str, maxw: float, size: float, weight=400) -> list[str]:
    if EN:
        return _wrap_words(s, maxw, size, weight)
    out = []
    for para in s.split("\n"):
        toks = re.findall(r"[A-Za-z0-9$%./+\-–&’'×≈<>~]+|.", para)
        cur = ""
        for t in toks:
            if cur and tw(cur + t, size) > maxw and t not in "，。；：、）%”":
                out.append(cur.rstrip())
                cur = t.lstrip()
            else:
                cur += t
        out.append(cur.rstrip())
    return [x for x in out if x] or [""]


def _wrap_words(s, maxw, size, weight):
    out = []
    for para in s.split("\n"):
        cur = ""
        for word in para.split():
            if cur and tw(f"{cur} {word}", size, weight) > maxw:
                out.append(cur)
                cur = word
            else:
                cur = f"{cur} {word}".strip()
        out.append(cur)
    return [x for x in out if x] or [""]


# ---------- svg ----------
def T(x, y, s, size=13, fill=INK, anchor="start", weight=400, maxw=None, lh=1.38):
    lines = wrap(s, maxw, size, weight) if maxw else s.split("\n")
    spans = "".join(f'<tspan x="{x}" dy="{0 if i == 0 else round(size * lh, 1)}">{html.escape(l, quote=False)}</tspan>' for i, l in enumerate(lines))
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}">{spans}</text>'


def R(x, y, w, h, kind="plain", rx=5, sw=1.2, dash=None, fill=None, stroke=None):
    f, s = TINT[kind]
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill or f}" stroke="{stroke or s}" stroke-width="{sw}"{d}/>'


def B(x, y, w, h, title, sub="", kind="plain", size=13, ssize=11, rx=5, dash=None, pad=8):
    """Box with a centred title and optional sub-text, both wrapped to fit."""
    ink = "#ffffff" if kind == "dark" else INK
    ink2 = "#d6e4f0" if kind == "dark" else INK2
    tl = wrap(title, w - 2 * pad, size, 600)
    sl = wrap(sub, w - 2 * pad, ssize) if sub else []
    th, sh = len(tl) * size * 1.32, len(sl) * ssize * 1.38
    total = th + (3 + sh if sl else 0)
    if EN and (total > h - 1 or any(tw(a, size, 600) > w - 4 for a in tl) or any(tw(a, ssize) > w - 4 for a in sl)):
        TIGHT.append(f"{title!r}: text {total:.0f} high in a box of {h}, widest line {max([tw(a, size, 600) for a in tl] + [tw(a, ssize) for a in sl]):.0f} of {w}")
    y0 = y + (h - total) / 2 + size * 0.98
    o = R(x, y, w, h, kind, rx, dash=dash)
    o += T(x + w / 2, round(y0, 1), "\n".join(tl), size, ink, "middle", 600, lh=1.32)
    if sl:
        o += T(x + w / 2, round(y0 + th + 2 + (ssize - size) * 0.5, 1), "\n".join(sl), ssize, ink2, "middle")
    return o


def A(x1, y1, x2, y2, label="", color=INK2, dash=None, size=11, sw=1.6, dx=0, dy=-5, both=False, anchor="middle"):
    ang = math.atan2(y2 - y1, x2 - x1)
    def head(x, y, a):
        p = [(x, y)] + [(x - 8 * math.cos(a + d), y - 8 * math.sin(a + d)) for d in (0.42, -0.42)]
        return '<polygon points="' + " ".join(f"{px:.1f},{py:.1f}" for px, py in p) + f'" fill="{color}"/>'
    d = f' stroke-dasharray="{dash}"' if dash else ""
    ex, ey = x2 - 6 * math.cos(ang), y2 - 6 * math.sin(ang)
    sx, sy = (x1 + 6 * math.cos(ang), y1 + 6 * math.sin(ang)) if both else (x1, y1)
    o = f'<line x1="{sx:.1f}" y1="{sy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="{color}" stroke-width="{sw}"{d}/>' + head(x2, y2, ang)
    if both:
        o += head(x1, y1, ang + math.pi)
    if label:
        o += T((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, label, size, color, anchor)
    return o


def L(x1, y1, x2, y2, color=RULE, sw=1, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"{d}/>'


def N(x, y, n, color=NAVY, r=9):
    """Numbered step marker."""
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>' + T(x, y + 4, str(n), 11.5, "#fff", "middle", 700)


def svg(h, *parts, w=W):
    return f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" role="img">{"".join(parts)}</svg>'


def bar_path(x, y, w, h, r=3, end="right"):
    """Bar with a rounded data end anchored to a square baseline."""
    w, h = max(w, 0.5), max(h, 0.5)
    r = min(r, w, h / 2) if end == "right" else min(r, h, w / 2)
    if end == "right":
        return f"M{x},{y}h{w - r:.1f}q{r},0 {r},{r}v{h - 2 * r:.1f}q0,{r} -{r},{r}h-{w - r:.1f}z"
    if end == "top":
        return f"M{x},{y + h:.1f}v-{h - r:.1f}q0,-{r} {r},-{r}h{w - 2 * r:.1f}q{r},0 {r},{r}v{h - r:.1f}z"
    return f"M{x},{y}v{h - r:.1f}q0,{r} {r},{r}h{w - 2 * r:.1f}q{r},0 {r},-{r}v-{h - r:.1f}z"


def hbars(rows, x0=150, x1=640, y0=10, bh=20, gap=12, maxv=None, fmt=str, hi=None, color=GREY, hicolor=BLUE, size=12.5, lab=12.5):
    """rows: (label, value, note). Highlighted labels take hicolor."""
    maxv = maxv or max(r[1] for r in rows)
    o, y = L(x0, y0 - 4, x0, y0 + len(rows) * (bh + gap) - gap + 4, "#aab4bf"), y0
    for r in rows:
        lb, v, note = r[0], r[1], (r[2] if len(r) > 2 else "")
        bw = (x1 - x0) * v / maxv
        c = hicolor if hi and lb in hi else color
        o += T(x0 - 8, y + bh / 2 + lab * 0.36, lb, lab, INK, "end", 600 if hi and lb in hi else 400)
        o += f'<path d="{bar_path(x0, y, bw, bh)}" fill="{c}"/>'
        o += T(x0 + bw + 7, y + bh / 2 + size * 0.36, fmt(v) + (f"  {note}" if note else ""), size, INK if not note else INK, "start", 500)
        y += bh + gap
    return o


def vbars(series, x0, y0, w, h, maxv, fmt, colors, labels, bw=None, size=11.5, stacked=False, grid=None, lab=11.5, minv=0, showval=True):
    """Vertical bars. series: list of value lists (one per colour)."""
    n, k = len(labels), len(series)
    step = w / n
    Y = lambda v: y0 + h - h * (v - minv) / (maxv - minv)
    o = ""
    for g in grid or []:
        o += L(x0, Y(g), x0 + w, Y(g), RULE) + T(x0 - 6, Y(g) + 4, fmt(g), 10.5, INK2, "end")
    bw = bw or min(34, step * 0.62 / (1 if stacked else k))
    for i in range(n):
        cx = x0 + step * (i + 0.5)
        if stacked:
            base = 0
            for j in range(k):
                v = series[j][i]
                t, b = Y(base + v), Y(base)
                hh = b - t - (2 if j else 0)
                last = j == k - 1
                p = bar_path(cx - bw / 2, t, bw, hh, 3, "top") if last else f"M{cx - bw / 2:.1f},{t:.1f}h{bw}v{hh:.1f}h-{bw}z"
                o += f'<path d="{p}" fill="{colors[j]}"/>'
                base += v
            if showval:
                o += T(cx, Y(base) - 5, fmt(base), size, INK, "middle", 600)
        else:
            for j in range(k):
                v = series[j][i]
                if v is None:
                    continue
                x = cx - (bw * k + 2 * (k - 1)) / 2 + j * (bw + 2)
                c = colors[j][i] if isinstance(colors[j], list) else colors[j]
                if v >= 0:
                    o += f'<path d="{bar_path(x, Y(v), bw, Y(0) - Y(v), 3, "top")}" fill="{c}"/>'
                    if showval:
                        o += T(x + bw / 2, Y(v) - 5, fmt(v), size, INK, "middle", 500)
                else:
                    o += f'<path d="{bar_path(x, Y(0), bw, Y(v) - Y(0), 3, "bottom")}" fill="{c}"/>'
                    if showval:
                        o += T(x + bw / 2, Y(v) + size + 2, fmt(v), size, INK, "middle", 500)
        o += T(cx, y0 + h + 16, labels[i], lab, INK2, "middle")
    o += L(x0, Y(0), x0 + w, Y(0), "#aab4bf", 1.2)
    return o


def legend(items, x, y, size=11.5):
    o = ""
    for c, s in items:
        o += f'<rect x="{x}" y="{y - 9}" width="11" height="11" rx="2" fill="{c}"/>' + T(x + 16, y + 1, s, size, INK2)
        x += 16 + tw(s, size) + 18
    return o


# ---------- html blocks ----------
def P(s): return f"<p>{inline(s)}</p>"
def H(s): return f"<h3>{inline(s)}</h3>"
def UL(items, cls=""): return f'<ul class="{cls}">' + "".join(f"<li>{inline(i)}</li>" for i in items) + "</ul>"
def OL(items, cls=""): return f'<ol class="{cls}">' + "".join(f"<li>{inline(i)}</li>" for i in items) + "</ol>"


def FIG(s, cap, note=""):
    n = f'<span class="fnote">{inline(note)}</span>' if note else ""
    return f'<figure>{s}<figcaption><b>{"Figure" if EN else "图"} %%F%%</b>{"&ensp;" if EN else "　"}{inline(cap)}{n}</figcaption></figure>'


def TBL(head, rows, widths=None, cls=""):
    cg = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>" if widths else ""
    h = "".join(f"<th>{inline(c)}</th>" for c in head)
    b = "".join("<tr>" + "".join(f"<td>{c if c.startswith('<') else inline(c)}</td>" for c in r) + "</tr>" for r in rows)
    return f'<table class="{cls}">{cg}<thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'


BOXES = {"key": "记住", "semi": "半导体类比", "warn": "注意", "ask": "可以这样问", "ex": "算一算"}
if EN:
    BOXES = {"key": "Remember", "semi": "Semiconductor analogy", "warn": "Careful", "ask": "Ask this", "ex": "Do the math"}


def BOX(kind, s, title=None):
    return f'<div class="box {kind}"><span class="bt">{title or BOXES[kind]}</span>{inline(s)}</div>'


def TILES(items):
    return '<div class="tiles">' + "".join(
        f'<div class="tile"><div class="n">{inline(n)}</div><div class="l">{inline(l)}</div>' + (f'<div class="s">{inline(s)}</div>' if s else "") + "</div>"
        for n, l, s in items) + "</div>"


def COLS(a, b, ratio="1fr 1fr"):
    return f'<div class="cols" style="grid-template-columns:{ratio}"><div>{a}</div><div>{b}</div></div>'


class Page:
    def __init__(self, part, title, lead, *blocks, src="", short=None, cls="", key=None):
        self.part, self.title, self.lead, self.blocks = part, title, lead, blocks
        self.src, self.short, self.cls, self.key = src, short or title, cls, key


# ---------- explainer drawings: one page each, right after the page they explain ----------
VE = Path(__file__).parent / "ve" / ("out_en" if EN else "out")
COL = {"data": "#1E57C4", "ctrl": "#B45A00", "mem": "#1C7A3E", "par": "#176B6E", "host": "#5B6670"}
ST = {"D": "Documented", "S": "Simplified", "I": "Inferred"} if EN else {"有": "有据可查", "简": "简化示意", "推": "推断"}


def plate(part, after, key, name, title, lead, parts, notes, status, links, short):
    gap, sep, sources = ("&ensp;", "; ", "Sources") if EN else ("　", "；", "出处")
    drawing = re.sub(r"^<\?xml.*?\?>", "", (VE / f"{name}.svg").read_text()).strip()
    rows = "".join(f'<tr><td><i{"" if num else " class=\"sq\""} style="background:{COL[role]}">{num}</i></td><td><b>{inline(nm)}</b></td><td>{inline(what)}</td></tr>' for num, role, nm, what in parts)
    st = "".join(f'<li><span class="st {k}">{ST[k]}</span>{inline(t)}</li>' for k, t in status)
    nt = "".join(f"<p><b>{inline(a)}</b>{gap}{inline(b)}</p>" for a, b in notes)
    ln = sep.join(f'<a href="{u}">{inline(t)}</a>' if u else inline(t) for t, u in links)
    body = (f'<figure class="plate">{drawing}</figure><div class="px"><div><table class="parts"><tbody>{rows}</tbody></table></div>'
            f'<div>{nt}<ul class="sts">{st}</ul></div></div><p class="lk"><b>{sources}</b>{gap}{ln}</p>')
    pg = Page(part, title, lead, body, short=short, cls="plate", key=key)
    pg.after = after
    return pg


def number_plates(plates):
    for i, p in enumerate(plates, 1):
        p.title, p.short = (f"Drawing {i}\u2002{p.title}", f"Drawing {i}: {p.short}") if EN else (f"图解 {i}　{p.title}", f"图解 {i}：{p.short}")


def insert_plates(pages, plates):
    """Put each drawing after the page whose title starts with (or whose key equals) its `after`."""
    pages = list(pages)
    for p in plates:
        hit = [i for i, g in enumerate(pages) if g.key == p.after or g.title.startswith(p.after)]
        assert len(hit) == 1, (p.after, len(hit))
        pages.insert(hit[0] + 1, p)
    return pages
