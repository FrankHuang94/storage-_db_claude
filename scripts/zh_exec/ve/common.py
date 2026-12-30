"""Shared colours, part list and helpers for the explainer drawings (图解).

One script draws both editions: tr(chinese, english) picks the text, and ATLAS_LANG=en (set by build_en_exec.py)
selects English. Geometry and simulated numbers are the same code, so the two editions cannot drift apart.

One colour per job, matching the rest of the report: blue = flash and data, orange = control and metadata,
grey = hosts, network and structure. Added here: green = fast memory (DRAM, HBM, NVRAM), teal = parity and spare.
Red is only for failure or the one thing to notice.
"""
import os
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]
from latin import width  # noqa: E402
from r3d import *  # noqa: E402,F401,F403
from svgkit import *  # noqa: E402,F401,F403

EN = os.environ.get("ATLAS_LANG") == "en"


def tr(zh, en):
    return en if EN else zh


def pn(n):
    """Panel number: 一 二 三 四 in Chinese, 1 2 3 4 in English."""
    return {"一": "1", "二": "2", "三": "3", "四": "4"}.get(n, n) if EN else n


roles(data="blue", ctrl="orange", host="gray", mem="green", par="teal")
W = 960
LINE = "#CBD2D9"

PARTS = {  # number: (role, name)
    1: ("host", tr("主机 / GPU 服务器", "host / GPU server")), 2: ("host", tr("网卡", "NIC")), 3: ("host", tr("网络", "network")), 4: ("ctrl", tr("控制器", "controller")),
    5: ("mem", tr("NVRAM 写日志", "NVRAM")), 6: ("data", tr("闪存模块 / SSD", "flash module / SSD")), 7: ("data", tr("NAND 封装", "NAND package")), 8: ("ctrl", tr("盘内控制器", "on-drive controller")),
    9: ("mem", tr("盘内 DRAM", "on-drive DRAM")), 10: ("mem", tr("掉电保护电容", "power-loss capacitors")), 11: ("par", tr("备用空间", "spare space")), 14: ("data", tr("存储单元", "memory cell")),
    15: ("ctrl", tr("字线", "word line")), 16: ("data", tr("电荷捕获层", "charge-trap layer")), 17: ("host", tr("沟道", "channel")), 20: ("ctrl", tr("元数据服务", "metadata service")),
    21: ("host", tr("计算节点", "compute node")), 22: ("host", tr("闪存机箱", "flash enclosure")), 23: ("host", "GPU"), 24: ("mem", tr("显存 HBM", "GPU memory (HBM)")), 25: ("mem", tr("内存 DRAM", "DRAM")),
    26: ("host", "CPU"), 27: ("host", tr("PCIe 交换芯片", "PCIe switch")), 30: ("ctrl", tr("见证者", "witness")), 31: ("host", tr("机壳", "case")), 32: ("host", tr("电路板", "circuit board")),
    33: ("host", tr("接口", "connector")), 34: ("host", tr("绝缘层", "insulator")),
}


def new(h, pid, title, desc, w=W):
    s = Svg(w, h, pid + ("en" if EN else ""), title, desc)
    s.ts, s.br = tr(15, 15.5), 14
    if EN:
        s.k = 1.06
        s.font = "&quot;Source Sans 3&quot;, &quot;Noto Sans CJK SC&quot;, sans-serif"
    return s


def frame(S, y, n, title, note="", x=24, w=None, line=True):
    """Heading for one step or panel."""
    if y and line:
        S.raw(f'<path d="M0 {f(y)}H{S.w}" stroke="{LINE}" stroke-width="1.3"/>')
    n = pn(n)
    S.text(x, y + 32, n, 20, 700, fill="#0b3a5c")
    dx = tw(n, 20, 700) + 12
    S.text(x + dx, y + 32, title, 20, 600)
    if note:
        S.text(x, y + 56, note, 14.5, 400, fill=SOFT)


def tw(s, size, weight=400):
    if EN:
        return width(s, size, weight)
    return sum(1.0 if ord(c) > 0x2E7F else .56 for c in str(s)) * size


def foot(S, y, text):
    for i, t in enumerate(text.split("\n")):
        S.text(24, y + i * 20, t, 14, 400, fill="#6B7580")


def lab(S, num, at, pos, side=None, name=None, px=True, **k):
    role, nm = PARTS[int(str(num).rstrip("abcdef"))]
    S.label(num, nm if name is None else name, at, pos, role, side, px=px, size=15, **k)


def R(S, x, y, w, h, fill, stroke=INK, sw=1.1, rx=2, extra=""):
    """Rectangle in page pixels."""
    S.raw(f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{rx}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else "") + f" {extra}/>")


def cross(S, x, y, r=9, w=3.4):
    S.raw(f'<path d="M{f(x-r)} {f(y-r)}L{f(x+r)} {f(y+r)}M{f(x+r)} {f(y-r)}L{f(x-r)} {f(y+r)}" stroke="#fff" stroke-width="{w+3}" stroke-linecap="round"/><path d="M{f(x-r)} {f(y-r)}L{f(x+r)} {f(y+r)}M{f(x+r)} {f(y-r)}L{f(x-r)} {f(y+r)}" stroke="{FORCE}" stroke-width="{w}" stroke-linecap="round"/>')


def swatches(S, items, x, y, size=14.5):
    for fill, stroke, t in items:
        R(S, x, y - 12, 14, 14, fill, stroke, 1)
        S.text(x + 21, y, t, size, 400, fill=SOFT)
        x += 21 + tw(t, size) + 22


def save(S, name):
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), tr("out", "out_en"))
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, name + ".svg"), "w").write(S.out())
