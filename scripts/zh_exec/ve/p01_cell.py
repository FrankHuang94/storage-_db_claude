"""图解 1: what a NAND cell physically is, then the same voltage window cut into 2, 8 and 16 states."""
from common import *
from models import cell
import math

H = tr(900, 916)
S = new(H, "p1", tr("NAND 单元与电压窗口", "NAND cells and the voltage window"), tr("上半部是三维 NAND 的剖面：一个垂直的孔穿过交替堆叠的字线和绝缘层，孔壁由外到内是阻挡层、电荷捕获层、隧道层和沟道。下半部是同一电压窗口里 SLC、TLC、QLC 的电压分布，以及 QLC 磨损后的分布。", "Top: a cross-section of 3D NAND. A vertical hole passes through alternating word lines and insulators; its wall is made of a blocking layer, a charge-trap layer, a tunnel layer and the channel. Bottom: the voltage states of SLC, TLC and QLC in the same window, and of QLC after wear."))
frame(S, 0, "一", tr("把芯片竖着切开：一个孔，串起上百个单元", "Cut the chip open: one hole strings together over a hundred cells"))
# --- cut block: front face through the axis of the hole
x0, x1, yT, cx = 40, 400, 104, 220
r = dict(block=74, trap=62, tun=48, chan=40, core=24)
LH, GH, N = 25, 13, 9
sk = 34                                                   # oblique depth of the top face
S.raw(f'<path d="M{x0} {yT}L{x0+sk*1.5} {yT-sk}H{x1+sk*1.5}L{x1} {yT}Z" fill="#E9EDF1" stroke="{INK}" stroke-width="1.1"/>')
yB = yT + N * (LH + GH) + GH
for i in range(N + 1):
    y = yT + i * (LH + GH)
    for a, b in ((x0, cx - r["block"]), (cx + r["block"], x1)):
        R(S, a, y, b - a, GH, "#E3E7EB", "#9AA4AE", .8, 0)
        if i < N:
            R(S, a, y + GH, b - a, LH, C["ctrl"][0], C["ctrl"][2], 1, 0)
    if i < N:                                              # side face of the word line, for depth
        S.raw(f'<path d="M{x1} {y+GH}l{sk*1.5} {-sk}v{LH}l{-sk*1.5} {sk}Z" fill="{C["ctrl"][1]}" stroke="{C["ctrl"][2]}" stroke-width=".9"/>')
    S.raw(f'<path d="M{x1} {y}l{sk*1.5} {-sk}v{GH}l{-sk*1.5} {sk}Z" fill="#CBD2D9" stroke="#9AA4AE" stroke-width=".7"/>')
cols = [("block", "#F3F5F7", "#9AA4AE"), ("trap", C["data"][1], C["data"][2]), ("tun", "#FFFFFF", "#9AA4AE"), ("chan", "#8D97A1", "#5B6670"), ("core", "#F7F8FA", "#C3CBD3")]
for k, fl, st in cols:
    R(S, cx - r[k], yT, 2 * r[k], yB - yT, fl, st, .9, 0)
    S.raw(f'<ellipse cx="{cx}" cy="{yT}" rx="{r[k]}" ry="{r[k]*.3}" fill="{fl}" stroke="{st}" stroke-width="1"/>')
S.raw(f'<ellipse cx="{cx}" cy="{yT}" rx="{r["block"]}" ry="{r["block"]*.3}" fill="none" stroke="{INK}" stroke-width="1.2"/>')
# one cell, with its trapped electrons
ci = 4
yc = yT + ci * (LH + GH) + GH
rnd = __import__("random").Random(3)
for side in (-1, 1):
    for _ in range(7):
        S.raw(f'<circle cx="{f(cx + side * (55 + rnd.uniform(-4, 4)))}" cy="{f(yc + rnd.uniform(4, LH - 4))}" r="2.3" fill="#fff" stroke="{C["data"][3]}" stroke-width=".9"/>')
S.raw(f'<rect x="{cx-r["block"]-10}" y="{yc-5}" width="{2*r["block"]+20}" height="{LH+10}" rx="6" fill="none" stroke="{FORCE}" stroke-width="2.6"/>')
lab(S, 15, (426, yT + 6), (490, 128), "l", tr("字线：选中一层", "word line: selects|one layer"))
lab(S, 14, (cx + r["block"] + 10, yc + 6), (490, yc + 14), "l", tr("一个存储单元|（红框，绕孔一圈）", "one memory cell|(red box: a ring|round the hole)"))
lab(S, 34, (376, yB - 5), (490, yB - 14), "l", tr("绝缘层：隔开上下两层", "insulator: separates|the layers"))
lab(S, 16, (cx - 55, yT + 7 * (LH + GH) + 6), (40, yB + 24), "l", tr("电荷捕获层：电子停在这里", "charge-trap layer: electrons stay here"))
lab(S, 17, (cx + 32, yT + 7.6 * (LH + GH)), (tr(300, 342), yB + 24), "l", tr("沟道：读电流的路", "channel: the path of the read current"))
S.text(tr(650, 646), 100, tr("一层字线 × 一个孔 = 一个单元", "One word line × one hole = one cell"), 17, 650)
LINES = (("Write: a high voltage on the word line pulls", "electrons from the channel into the layer.", "Erase: with the voltage reversed, the channel", "sends in holes, which cancel the electrons", "of a whole block at once.", "Read: try different voltages on the word line", "and see whether the channel conducts.", "Wear: every passage hurts the thin layer in", "between; more electrons leak, voltages drift.") if EN else
         ("写入：字线加高压，把沟道里的电子", "吸进捕获层。", "擦除：电压反过来，沟道送入空穴，", "把整块的电子一起中和掉。", "读取：在字线上试不同电压，看沟道通不通，", "从而推断里面关了多少电子。", "磨损：电子每进出一次，薄隔层就受伤，", "电子越来越容易漏，电压越来越不准。"))
for i, line in enumerate(LINES):
    S.text(tr(650, 646), 130 + i * tr(24, 23), line, tr(15, 15.5), 400, fill=INK)
S.text(tr(650, 646), tr(328, 346), tr("图中只画 9 层，实物约 200 层以上。", "9 layers drawn; real chips have about 200 or more."), 14, 400, fill=SOFT)

# ---- voltage windows, computed
y0 = 500
frame(S, y0, "二", tr("同一个电压窗口，要塞进多少种状态？", "How many states have to fit into the same voltage window?"), tr("横轴是单元电压，每座小山是一种状态。山与山之间的空隙，就是出错前的余量。", "From left to right is the voltage of the cell; each hill is one state. The gap between two hills is the margin before errors begin."))
X0, X1 = 250, 720
rows = [(1, .075, "SLC", tr("2 种状态", "2 states")), (3, .075, "TLC", tr("8 种状态", "8 states")), (4, .075, "QLC", tr("16 种状态", "16 states")), (4, .10, tr("QLC 磨损后", "QLC, worn"), tr("山变胖，开始重叠", "the hills widen and overlap"))]
for i, (b, sg, nm, note) in enumerate(rows):
    n, gap, err = cell(b, sigma=sg)
    yb = y0 + 142 + i * 74
    S.raw(f'<path d="M{X0} {yb}H{X1}" stroke="{INK}" stroke-width="1.2"/>')
    pk = 50 * .075 / sg
    vx = lambda v: X0 + 14 + v / 6 * (X1 - X0 - 28)
    for k in range(n):
        mu = k * gap
        pts = [(vx(mu + d * sg / 5), yb - pk * math.exp(-.5 * (d / 5) ** 2)) for d in range(-18, 19)]
        S.raw('<path d="M' + "L".join(f"{f(a)} {f(c)}" for a, c in pts) + f'Z" fill="{C["data"][0]}" fill-opacity=".85" stroke="{C["data"][2]}" stroke-width="1.1"/>')
    if sg >= .1:                                           # overlap = misread
        for k in range(n - 1):
            m = (k + .5) * gap
            pts = [(vx(m + d * gap / 12), yb - pk * math.exp(-.5 * ((abs(d) * gap / 12 + gap / 2) / sg) ** 2)) for d in range(-6, 7)]
            S.raw(f'<path d="M{f(pts[0][0])} {yb}L' + "L".join(f"{f(a)} {f(c)}" for a, c in pts) + f'L{f(pts[-1][0])} {yb}Z" fill="{FORCE}"/>')
    S.text(232, yb - 24, nm, 17, 700, "end"); S.text(232, yb - 4, note, 14, 400, "end", SOFT)
    S.text(740, yb - 24, tr(f"峰间距 = 窗口的 {gap/6*100:.0f}%", f"peak spacing {gap/6*100:.0f}% of window") if n > 2 else tr("峰间距 = 整个窗口", "peak spacing = full window"), 15, 650)
    S.text(740, yb - 4, tr("几乎不会读错", "almost never misread") if err < 1e-5 else tr(f"约 {err:.1%} 的单元会被读错", f"about {err:.1%} of cells are misread"), 14, 400, fill=FORCE if err > .001 else SOFT)
foot(S, tr(H - 14, H - 27), tr("示意模型：窗口 6 V，新单元离散度 0.075 V，磨损后 0.10 V。真实数值为厂商机密；纠错码会把这些读错改回来，代价是更慢。", "Illustrative model: a 6 V window, with a spread of 0.075 V when new and 0.10 V when worn. Real values are trade secrets.\nError correction repairs these misreads, at the price of being slower."))

if __name__ == "__main__":
    save(S, "p01")
