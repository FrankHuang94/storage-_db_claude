"""图解 2: garbage collection in four frames on a real little log, with the measured write amplification underneath."""
from common import *
from models import gc_waf

H = 906
S = new(H, "p2", tr("垃圾回收：为什么腾地方要先搬家", "Garbage collection: why making room means moving first"), tr("四步图：六个擦除块，每块八页。写满之后改写数据会留下作废页；要腾出空块，必须先把有效页搬走再整块擦除。下方曲线是模拟得到的写放大与备用空间的关系。", "Four steps with six erase blocks of eight pages each. Overwriting leaves stale pages behind; to free a block, its valid pages must be moved out before the whole block is erased. The curve below shows simulated write amplification against spare space."))
NB, NP, PW, PH = 6, 8, 25, 21

# a tiny log, run for real: 40 logical pages on 48 physical pages (one block kept free)
blocks = [[None] * NP for _ in range(NB)]
where = {}


def put(lp, b, p, tag="old"):
    if lp in where:
        ob, op = where[lp]; blocks[ob][op] = (lp, "stale")
    blocks[b][p] = (lp, tag); where[lp] = (b, p)


for lp in range(NP * 4):
    put(lp, lp // NP, lp % NP)
frames = [[row[:] for row in blocks]]
upd = [9, 2, 12, 15, 20, 10, 27, 13]                     # the host overwrites eight pages; block 2 loses most
for i, lp in enumerate(upd):
    put(lp, 4, i, "new")
frames.append([row[:] for row in blocks])
victim = max(range(4), key=lambda b: sum(c[1] == "stale" for c in blocks[b]))
live = [c[0] for c in blocks[victim] if c[1] != "stale"]
for i, lp in enumerate(live):
    put(lp, 5, i, "moved")
frames.append([row[:] for row in blocks])
frames.append([[None] * NP if b == victim else row[:] for b, row in enumerate(blocks)])
freed = NP - len(live)
WAF = NP / freed

FILL = {"old": (C["data"][0], C["data"][2]), "new": (C["data"][1], C["data"][2]), "moved": (C["ctrl"][1], C["ctrl"][2]), "stale": ("#E3E7EB", "#9AA4AE")}
BX = lambda b: 24 + b * 154
heads = [(tr("写满", "Fill"), tr("主机写入 32 页，依次填满前四块。", "The host writes 32 pages and fills the first four blocks in turn.")), (tr("改写", "Overwrite"), tr("主机改写其中 8 页。闪存不能原地改，新版本写进第 5 块，旧页作废。", "The host changes 8 of them. Flash cannot edit in place, so the new versions go to block 5 and the old pages become stale.")),
         (tr("搬家", "Move"), tr(f"要腾地方，挑作废最多的第 {victim + 1} 块。里面还有 {len(live)} 页有效，先抄到第 6 块。", f"To make room, pick the block with the most stale pages: block {victim + 1}. It still holds {len(live)} valid pages; first copy them to block 6.")), (tr("擦除", "Erase"), tr(f"整块擦掉，得到 8 个空页。但其中 {len(live)} 页的写入量已经花在搬家上。", f"Erase the whole block and gain 8 empty pages. But the writing of {len(live)} pages has already been spent on moving."))]
FH = 146
for k, fr in enumerate(frames):
    y = k * FH
    frame(S, y, tr(f"第 {k + 1} 步", f"Step {k + 1}"), heads[k][0], heads[k][1])
    for b, row in enumerate(fr):
        x0, y0 = BX(b), y + 70
        hot = k >= 2 and b == victim
        R(S, x0, y0, NP / 2 * 33 + 8, 2 * 25 + 8, "#fff", FORCE if hot else INK, 2.4 if hot else 1.3, 4)
        for p, c in enumerate(row):
            x, yy = x0 + 5 + (p % 4) * 33, y0 + 5 + (p // 4) * 25
            if c is None:
                R(S, x, yy, 31, 23, "#fff", "#C3CBD3", 1, 2, 'stroke-dasharray="3 3"')
            else:
                fl, st = FILL[c[1]]
                R(S, x, yy, 31, 23, fl, st, 1)
                S.text(x + 15.5, yy + 16.5, c[0] + 1, 14, 600 if c[1] in ("new", "moved") else 400, "middle", "#fff" if c[1] in ("new", "moved") else "#9AA4AE" if c[1] == "stale" else INK)
                if c[1] == "stale":
                    S.raw(f'<path d="M{x+5} {yy+18}L{x+26} {yy+5}" stroke="#9AA4AE" stroke-width="1.6"/>')
    if k == 2:
        ax, bx = BX(victim) + 70, BX(5) + 66
        S.raw(f'<path d="M{ax} {y+130}V{y+139}H{BX(5)+54}V{y+136}" fill="none" stroke="{C["ctrl"][1]}" stroke-width="3.4"/>')
        S.arrow((BX(5) + 54, y + 141), (BX(5) + 54, y + 124), C["ctrl"][1], 3.4, 11, px=True, halo=False)

S.text(BX(5) + 134, 32, tr("每个大框 = 一个擦除块，每小格 = 一页", "large box = one erase block, small cell = one page"), 14.5, 400, "end", SOFT)

# ---- result: measured by the same rule on a big drive
y0 = 4 * FH + 10
S.raw(f'<path d="M0 {y0}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y0 + 30, tr("备用空间越多，搬家越少", "The more spare space, the less moving"), 20, 650)
S.text(24, y0 + 54, tr("把同一规则放到 600 块的模拟盘上，随机改写到稳定后测得：", "The same rule on a simulated drive of 600 blocks, overwritten at random until it settles:"), 14.5, 400, fill=SOFT)
ops = [.07, .10, .145, .20, .28, .37]
res = [(o, gc_waf(o)) for o in ops]
X0, X1, Y0, Y1 = 78, 560, y0 + 232, y0 + 78
px = lambda o: X0 + (o - .05) / .35 * (X1 - X0)
py = lambda w: Y0 - (w - 1) / 7.2 * (Y0 - Y1)
for w in (1, 3, 5, 7):
    S.raw(f'<path d="M{X0} {f(py(w))}H{X1}" stroke="#E3E7EB" stroke-width="1"/>'); S.text(X0 - 8, py(w) + 5, f"{w}×", 14, 400, "end", SOFT)
S.raw(f'<path d="M' + "L".join(f"{f(px(o))} {f(py(w))}" for o, w in res) + f'" fill="none" stroke="{C["ctrl"][2]}" stroke-width="2.6"/>')
for o, w in res:
    S.raw(f'<circle cx="{f(px(o))}" cy="{f(py(w))}" r="5" fill="{C["ctrl"][1]}" stroke="#fff" stroke-width="1.6"/>')
    S.text(px(o), Y0 + 20, f"{o * 100:g}%", 14, 400, "middle", SOFT)
    S.text(px(o) + 8, py(w) - 10, f"{w:.1f}", 15, 700, halo=True)
S.text(X1 + 8, Y0 + 20, tr("备用空间", "spare space"), 14, 400, fill=SOFT)
S.text(X0 + 150, Y1 + 8, tr("纵轴：写放大", "vertical axis: write amplification"), 14, 400, fill=SOFT)
S.text(626, y0 + 100, tr(f"上面四步的账", "The bill for the four steps above"), 16, 650)
S.text(626, y0 + 126, tr(f"搬走 {len(live)} 页，腾出 {freed} 页的净空间。", f"Moved {len(live)} pages for a net gain of {freed}."), 15, 400)
S.text(626, y0 + 150, tr(f"以后主机每写 {freed} 页，闪存实际写 {NP} 页：", f"For every {freed} pages from the host, flash writes {NP}:"), 15, 400)
S.text(626, y0 + 180, tr(f"写放大 = {NP} ÷ {freed} = {WAF:.1f}", f"write amplification = {NP} ÷ {freed} = {WAF:.1f}"), 18, 700, fill=C["ctrl"][3])
for i, line in enumerate(("Small random writes are the worst case;", "large sequential writes get close to 1.") if EN else ("随机小写是最坏情况，顺序大写接近 1。",)):
    S.text(626, y0 + 212 + i * 19, line, 14.5, 400, fill=SOFT)
swatches(S, [(FILL["old"][0], FILL["old"][1], tr("有效页", "valid page")), (FILL["new"][0], FILL["new"][1], tr("新写入", "newly written")), (FILL["moved"][0], FILL["moved"][1], tr("搬家写入", "written by moving")), (FILL["stale"][0], FILL["stale"][1], tr("已作废", "stale"))], 24, H - 24)

if __name__ == "__main__":
    print("victim", victim + 1, "live", len(live), "WAF", WAF, res)
    save(S, "p02")
