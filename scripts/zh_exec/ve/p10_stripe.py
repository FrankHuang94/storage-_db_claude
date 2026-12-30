"""图解 8: one 146+4 stripe laid over ten enclosures, two placement rules, one enclosure lost."""
from common import *
from models import stripe
import random

H = 868
S = new(H, "p10", tr("条带多宽，和丢不丢得起一整箱", "How wide the stripe is, and whether a whole enclosure can be lost"), tr("十个闪存机箱各装二十二块盘。上图按盘摆放：一百五十片的条带每箱十五片，丢一箱就丢十五片，超过能修复的四片。下图每箱最多两片：条带只有二十片宽，丢一箱丢两片，仍可读。", "Ten flash enclosures with twenty-two drives each. Top, placed drive by drive: a stripe of 150 pieces puts fifteen in every enclosure, so losing one enclosure loses fifteen, more than the four that can be repaired. Bottom, at most two per enclosure: the stripe is only twenty pieces wide, losing one enclosure loses two, and the data can still be read."))
NB, NS = 10, 22


def layout(y, per, dead, seed):
    rnd = random.Random(seed)
    d, p, ov = stripe(NB, per)
    tot = d + p
    base, extra = divmod(tot, NB)
    par = set(rnd.sample(range(tot), p)); k = 0; lost = 0
    for b in range(NB):
        x = 24 + b * 92
        R(S, x, y, 84, 74, "#F3F5F7" if b != dead else "#FBE9EA", FORCE if b == dead else INK, 2.4 if b == dead else 1.2, 4)
        n = base + (b < extra)
        slots = set(rnd.sample(range(NS), n))
        for s in range(NS):
            sx, sy = x + 6 + (s % 11) * 6.7, y + 7 + (s // 11) * 31
            if s in slots:
                role = "par" if k in par else "data"; fl, st = C[role][1], C[role][2]; k += 1; lost += b == dead
            else:
                fl, st = "#fff", "#C3CBD3"
            R(S, sx, sy, 5.6, 28, fl, st, .7, 1)
        if b == dead:
            cross(S, x + 42, y + 37, 17, 5)
    return d, p, ov, lost


frame(S, 0, "一", tr("按盘摆放（经典布局）：越宽越省", "Classic layout, placed by drive: the wider, the cheaper"), tr("一条 146+4 的条带共 150 片，散在 220 块盘上，不管哪块盘属于哪个机箱。", "One 146+4 stripe has 150 pieces, spread over 220 drives, no matter which enclosure each drive is in."))
a = layout(74, None, 6, 4)
S.text(24, 182, tr(f"开销只有 {a[2]:.1%}，十个机箱就能做到。", f"The overhead is only {a[2]:.1%}, and ten enclosures are enough for it."), 17, 650)
S.text(24, 208, tr(f"但第 7 箱掉线，一次丢 {a[3]} 片，最多只能补 {a[1]} 片：整个集群停止服务，直到机箱恢复。", f"But if enclosure 7 goes offline, {a[3]} pieces are gone and only {a[1]} can be repaired: the whole cluster stops until it is back."), 15, 600, fill=FORCE)
frame(S, 230, "二", tr("每箱最多两片（DBox-HA 布局）：丢得起一整箱", "At most two pieces per enclosure (DBox-HA layout): survives losing one"), tr("十个机箱 × 2 片 = 20 片，条带只能做到 16+4。", "Ten enclosures × 2 pieces = 20 pieces, so the stripe can only be 16+4."))
b = layout(304, 2, 6, 9)
S.text(24, 412, tr(f"第 7 箱掉线只丢 {b[3]} 片，还在 {b[1]} 片以内：照常读写。", f"If enclosure 7 goes offline, only {b[3]} pieces are gone, within the limit of {b[1]}: reads and writes carry on."), 17, 650)
S.text(24, 438, tr(f"代价是开销从 {a[2]:.1%} 升到 {b[2]:.0%}。", f"The price: overhead goes up from {a[2]:.1%} to {b[2]:.0%}."), 15, 600, fill=C["par"][3])

y0 = 462
frame(S, y0, "三", tr("要两样都占，得有多少机箱？", "How many enclosures does it take to have both?"))
X0, X1, Y0, Y1 = 90, 900, y0 + 270, y0 + 70
px = lambda n: X0 + (n - 8) / 82 * (X1 - X0)
py = lambda v: Y0 - v / .27 * (Y0 - Y1)
for v in (0, .1, .2):
    S.raw(f'<path d="M{X0} {f(py(v))}H{X1}" stroke="#E3E7EB"/>'); S.text(X0 - 8, py(v) + 5, f"{v:.0%}", 14, 400, "end", SOFT)
S.raw('<path d="M' + "L".join(f"{f(px(n))} {f(py(stripe(n, 2)[2]))}" for n in range(8, 91)) + f'" fill="none" stroke="{C["par"][2]}" stroke-width="3"/>')
S.raw(f'<path d="M{f(px(8))} {f(py(stripe(8, None)[2]))}H{f(px(90))}" stroke="{C["data"][1]}" stroke-width="3"/>')
for n in (8, 10, 20, 40, 75):
    v = stripe(n, 2)
    S.raw(f'<circle cx="{f(px(n))}" cy="{f(py(v[2]))}" r="5.5" fill="{C["par"][1]}" stroke="#fff" stroke-width="1.6"/>')
    S.text(px(n) + (9 if n < 75 else 0), py(v[2]) - 11, tr(f"{v[0]}+4，{v[2]*100:.3g}%", f"{v[0]}+4, {v[2]*100:.3g}%"), 15, 650, "start" if n < 75 else "middle", halo=True)
    S.text(px(n), Y0 + 20, n, 14, 400, "middle", SOFT)
S.text(X1, Y0 + 42, tr("机箱数量", "number of enclosures"), 14, 400, "end", SOFT)
S.text(px(43), py(0) - 4, tr("按盘摆放：一直是 2.7%，但丢不起一整箱", "classic layout: always 2.7%, but one lost enclosure stops the cluster"), 15, 600, fill=C["data"][3], halo=True)
S.text(px(24), py(.155), tr("每箱最多两片：75 箱才降到 2.7%", "at most two per enclosure: down to 2.7% only at 75 enclosures"), 15, 600, fill=C["par"][3])
S.text(24, Y1 - tr(6, 14), tr("校验开销", "parity overhead"), 14, 400, fill=SOFT)
foot(S, H - 70, tr("规则与 8、20、75 箱三个点来自 VAST 公司博客，其余按同一规则计算。每箱 22 块盘。\n两类布局用同一种可修复 4 片的编码。每箱放两片，是为了整箱离线时还能再坏两块盘。\n开销 = 校验片 ÷ 全部片数（VAST 的算法）。若按校验 ÷ 数据计，16+4 是 25%，与 8+2 相同。", "The rule and the points for 8, 20 and 75 enclosures are from VAST’s blog; the others follow the same rule. 22 drives per enclosure.\nBoth layouts use the same code, which can repair 4 pieces. Two per enclosure, so that two more drives can fail while one is out.\nOverhead = parity ÷ all pieces, as VAST counts it. Counted as parity ÷ data, 16+4 is 25%, the same as 8+2."))

if __name__ == "__main__":
    print(a, b)
    save(S, "p10")
