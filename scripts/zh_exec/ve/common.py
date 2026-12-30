"""Shared colours, part list and helpers for the explainer drawings (图解).

One colour per job, matching the rest of the report: blue = flash and data, orange = control and metadata,
grey = hosts, network and structure. Added here: green = fast memory (DRAM, HBM, NVRAM), teal = parity and spare.
Red is only for failure or the one thing to notice.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from r3d import *  # noqa: E402,F401,F403
from svgkit import *  # noqa: E402,F401,F403

roles(data="blue", ctrl="orange", host="gray", mem="green", par="teal")
W = 960
LINE = "#CBD2D9"

PARTS = {  # number: (role, name)
    1: ("host", "主机 / GPU 服务器"), 2: ("host", "网卡"), 3: ("host", "网络"), 4: ("ctrl", "控制器"), 5: ("mem", "NVRAM 写日志"),
    6: ("data", "闪存模块 / SSD"), 7: ("data", "NAND 封装"), 8: ("ctrl", "盘内控制器"), 9: ("mem", "盘内 DRAM"), 10: ("mem", "掉电保护电容"),
    11: ("par", "备用空间"), 12: ("data", "擦除块"), 13: ("data", "页"), 14: ("data", "存储单元"), 15: ("ctrl", "字线"), 16: ("data", "电荷捕获层"),
    17: ("host", "沟道"), 18: ("data", "数据片"), 19: ("par", "校验片"), 20: ("ctrl", "元数据服务"), 21: ("host", "计算节点"), 22: ("host", "闪存机箱"),
    23: ("host", "GPU"), 24: ("mem", "显存 HBM"), 25: ("mem", "内存 DRAM"), 26: ("host", "CPU"), 27: ("host", "PCIe 交换芯片"), 28: ("data", "检查点"),
    29: ("data", "KV 缓存"), 30: ("ctrl", "见证者"), 31: ("host", "机壳"), 32: ("host", "电路板"), 33: ("host", "接口"), 34: ("host", "绝缘层"),
}


def new(h, pid, title, desc, w=W):
    s = Svg(w, h, pid, title, desc)
    s.ts, s.br = 15, 14
    return s


def frame(S, y, n, title, note="", x=24, w=None, line=True):
    """Heading for one step or panel."""
    if y and line:
        S.raw(f'<path d="M0 {f(y)}H{S.w}" stroke="{LINE}" stroke-width="1.3"/>')
    S.text(x, y + 32, n, 20, 700, fill="#0b3a5c")
    from math import ceil  # noqa: F401
    dx = tw(n, 20) + 12
    S.text(x + dx, y + 32, title, 20, 600)
    if note:
        S.text(x, y + 56, note, 14.5, 400, fill=SOFT)


def tw(s, size):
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
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, name + ".svg"), "w").write(S.out())
