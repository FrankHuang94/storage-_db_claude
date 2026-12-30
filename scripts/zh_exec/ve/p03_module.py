"""图解 3: a commodity SSD and a DirectFlash Module pulled apart, same camera, same scale."""
from common import *

H = 800
S = new(H, "p3", tr("拆开看：通用 SSD 与 DirectFlash 模块", "Taken apart: a commodity SSD and a DirectFlash Module"), tr("两块闪存设备的爆炸图。左边的通用 SSD 从上到下是上盖、装有控制器、DRAM、电容和 NAND 封装的电路板、下盖。右边的 DirectFlash 模块只有更多的 NAND 封装和一颗小控制器，没有存放映射表的 DRAM。", "Exploded view of two flash devices. Left, a commodity SSD: top case, a circuit board with controller, DRAM, capacitors and NAND packages, bottom case. Right, a DirectFlash Module: more NAND packages and one small controller, with no DRAM for a map."))
frame(S, 0, tr("左", "Left"), tr("通用 SSD：自带一台小电脑", "Commodity SSD: a small computer inside"), "", x=24)
S.text(500, 32, tr("右", "Right"), 20, 700, fill="#0b3a5c"); S.text(tr(532, 562), 32, tr("DirectFlash 模块：基本只有闪存", "DirectFlash Module: almost only flash"), 20, 600)
S.raw(f'<path d="M480 12V{H-150}" stroke="{LINE}" stroke-width="1.3"/>')

AZ, EL, SC = 24, 36, 2.55
cL = lambda oy: Cam(AZ, EL, SC, 232, oy)
cR = lambda oy: Cam(AZ, EL, SC, 716, oy)
plate = lambda role, x, y, z, w, d, h, **k: extrude(role, rrect(x - w / 2, y - d / 2, x + w / 2, y + d / 2, 1.1), (0, 0, z), X, Y, h, bevel=.45, **k)
PCB = "#3E8E6B"


def dash(c0, c1, pts):
    for x, y in pts:
        a, b = c0.p((x, y, 0)), c1.p((x, y, 0))
        S.raw(f'<path d="M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}" stroke="#9AA4AE" stroke-width="1.3" stroke-dasharray="6 5"/>')


# ---- left: U.2 class SSD, 70 x 100 mm
top, mid, bot = 150, 335, 535
dash(cL(top), cL(bot), [(-33, -48), (33, -48), (33, 48)])
draw(S, cL(bot), [plate("host", 0, 0, 0, 70, 100, 5)])
draw(S, cL(mid), [extrude("host", rrect(-33, -48, 33, 46, 1), (0, 0, 0), X, Y, 1.6, base=PCB), extrude("host", box(-17, 46, 17, 52), (0, 0, 0), X, Y, 3.2, base="#8D97A1")])
parts = []
for y in (-38, -22):                      # NAND packages: 2 rows of 4, painted far to near
    pass
nand = [(x, y) for y in (36, 20) for x in (-24, -8, 8, 24)] + [(x, y) for y in (-6,) for x in (-24, 24)]
order = sorted([("n", x, y) for x, y in nand] + [("c", 0, -6)] + [("d", x, -25) for x in (-22, -8)] + [("e", x, -40) for x in (-26, -18, -10, -2, 6, 14, 22)] + [("d", x, -25) for x in (8, 22)], key=lambda t: (-t[2], t[1]))
for k, x, y in order:
    if k == "n":
        draw(S, cL(mid), [plate("data", x, y, 1.6, 13, 13.5, 2.6)], sw=.8)
    elif k == "c":
        draw(S, cL(mid), [plate("ctrl", x, y, 1.6, 21, 18, 2.8)], sw=.9)
    elif k == "d":
        draw(S, cL(mid), [plate("mem", x, y, 1.6, 11, 9.5, 2)], sw=.8)
    else:
        draw(S, cL(mid), [lathe("mem", (x, y, 1.6), Z, [(0, 3.1), (6.5, 3.1)], base="#7FBF97", n=16)], sw=.8)
draw(S, cL(top), [plate("host", 0, 0, 0, 70, 100, 4, base="#C9D0D7")])

# ---- right: module, drawn with the same outline
topR, midR = 170, 395
draw(S, cR(midR), [extrude("host", rrect(-33, -48, 33, 46, 1), (0, 0, 0), X, Y, 1.6, base=PCB), extrude("host", box(-17, 46, 17, 52), (0, 0, 0), X, Y, 3.2, base="#8D97A1")])
nandR = [(x, y) for y in (37, 22.5, 8, -6.5, -21) for x in (-24, -8, 8, 24)] + [(x, -36) for x in (-24, 8, 24)]
for x, y, k in sorted([(x, y, "n") for x, y in nandR] + [(-8, -36, "c")], key=lambda t: (-t[1], t[0])):
    draw(S, cR(midR), [plate("data", x, y, 1.6, 13, 12.6, 2.6) if k == "n" else plate("ctrl", x, y, 1.6, 9, 8, 2)], sw=.8)

# the array controller that now holds the only map
dash(cR(topR), cR(midR), [(-33, -48), (33, -48), (33, 46)])
draw(S, cR(topR), [extrude("host", rrect(-42, -52, 42, 52, 1), (0, 0, 0), X, Y, 1.6, base="#5E8FA8")])
for x, y, k in [(-13, 30, "c"), (13, 30, "c")] + [(x, -4, "m") for x in (-33, -25, -17, -9, 9, 17, 25, 33)] + [(0, -36, "n")]:
    draw(S, cR(topR), [plate("ctrl", x, y, 1.6, 20, 20, 4)] if k == "c" else [plate("mem", x, y, 1.6, 3.4, 34, 8)] if k == "m" else [plate("host", x, y, 1.6, 50, 14, 2)], sw=.8)
L, Rr, Rt = cL(mid), cR(midR), cR(topR)
lab(S, 31, cL(top).p((-8, 6, 4)), (tr(92, 72), tr(92, 100)), tr("l", "t"), tr("机壳（上下两片）", "case (two halves)"))
lab(S, 8, L.p((4, -6, 4.4)), (tr(60, 78), 208), "t")
lab(S, 7, L.p((24, 20, 4.2)), (410, 420), "b", tr("NAND 封装", "NAND package"))
lab(S, 9, L.p((-22, -25, 3.6)), (54, 440), "b", tr("盘内 DRAM|放映射表", "on-drive DRAM|holds the map"))
lab(S, 10, L.p((6, -40, 8.1)), (200, 478), "b", tr("掉电保护电容", "power-loss capacitors"))
lab(S, 33, L.p((0, 50, 3.2)), (tr(440, 434), 262), "b")
lab(S, 4, Rt.p((-13, 30, 5.6)), (548, 92), "t", tr("阵列控制器", "array controller"))
lab(S, 25, Rt.p((25, -4, 9.6)), (tr(826, 812), 262), "l", tr("控制器内存：|缓存全系统|统一的映射", "controller|memory: caches|the one map"))
lab(S, 7, Rr.p((24, 37, 4.2)), (898, 470), "b", tr("NAND 封装|占满整块板", "NAND packages|fill the board"))
lab(S, 8, Rr.p((-8, -36, 3.6)), (tr(556, 575), 502), "b", tr("只剩小控制器|（内部未公布）", "only a small controller|(internals not public)"))
S.text(tr(740, 752), tr(566, 578), tr("没有 9：映射由阵列统一管理", "No 9: the array manages the one map"), 15, 600, "middle", FORCE)
S.text(tr(740, 752), tr(590, 602), tr("没有逐盘的 11：备用空间全系统共用一池", "No 11 in each module: one pool of spare space for all"), 15, 600, "middle", FORCE)

# ---- result strip: the map memory a drive would need
y0 = H - 146
S.raw(f'<path d="M0 {y0-6}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y0 + 24, tr("一块 245.76 TB 的盘，映射表要占多少 DRAM？", "How much DRAM would the map of one 245.76 TB drive need?"), 18, 650)
for i, (g, v, note) in enumerate(((tr("每 4 KB 记一条", "one entry per 4 KB"), 240, tr("普通做法放大到今天的容量，装不下", "the usual way, at today’s capacity: does not fit")), (tr("每 16 KB 记一条", "one entry per 16 KB"), 60, tr("大容量 QLC 的常见做法，小块写变慢", "common in high-capacity QLC; small writes slow down")), (tr("每 32 KB 记一条", "one entry per 32 KB"), 30, tr("122.88 TB 级盘已采用，小块写更慢", "used in the 122.88 TB class; small writes even slower")))):
    y = y0 + 46 + i * 27
    S.text(150, y + 14, g, 15, 500, "end")
    R(S, 160, y, v * 1.45, 18, C["mem"][1], C["mem"][2], 1)
    S.text(168 + v * 1.45, y + 14, f"{v} GB", 15, 700)
    S.text(590, y + 14, note, 14.5, 400, fill=SOFT)

if __name__ == "__main__":
    save(S, "p03")
