"""图解 8: one 146+4 stripe laid over ten enclosures, two placement rules, one enclosure lost."""
from common import *
from models import stripe
import random

H = 830
S = new(H, "p10", "条带多宽，和丢不丢得起一整箱", "十个闪存机箱各装二十二块盘。上图按盘摆放：一百五十片的条带每箱十五片，丢一箱就丢十五片，超过能修复的四片。下图每箱最多两片：条带只有二十片宽，丢一箱丢两片，仍可读。")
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


frame(S, 0, "一", "按盘摆放（经典布局）：越宽越省", "一条 146+4 的条带共 150 片，散在 220 块盘上，不管哪块盘属于哪个机箱。")
a = layout(74, None, 6, 4)
S.text(24, 182, f"开销只有 {a[2]:.1%}，十个机箱就能做到。", 17, 650)
S.text(24, 208, f"但第 7 箱掉线，一次丢 {a[3]} 片，最多只能补 {a[1]} 片：整个集群停止服务，直到机箱恢复。", 15, 600, fill=FORCE)
frame(S, 230, "二", "每箱最多两片（DBox-HA 布局）：丢得起一整箱", "十个机箱 × 2 片 = 20 片，条带只能做到 16+4。")
b = layout(304, 2, 6, 9)
S.text(24, 412, f"第 7 箱掉线只丢 {b[3]} 片，还在 {b[1]} 片以内：照常读写。", 17, 650)
S.text(24, 438, f"代价是开销从 {a[2]:.1%} 升到 {b[2]:.0%}。", 15, 600, fill=C["par"][3])

y0 = 462
frame(S, y0, "三", "要两样都占，得有多少机箱？")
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
    S.text(px(n) + (9 if n < 75 else 0), py(v[2]) - 11, f"{v[0]}+4，{v[2]*100:.3g}%", 15, 650, "start" if n < 75 else "middle", halo=True)
    S.text(px(n), Y0 + 20, n, 14, 400, "middle", SOFT)
S.text(X1, Y0 + 42, "机箱数量", 14, 400, "end", SOFT)
S.text(px(43), py(0) - 4, "按盘摆放：一直是 2.7%，但丢不起一整箱", 15, 600, fill=C["data"][3], halo=True)
S.text(px(24), py(.155), "每箱最多两片：75 箱才降到 2.7%", 15, 600, fill=C["par"][3])
S.text(24, Y1 - 6, "校验开销", 14, 400, fill=SOFT)
foot(S, H - 34, "规则与 8、20、75 箱三个点来自 VAST 公司博客，其余按同一规则计算。每箱 22 块盘。\n两类布局用同一种可修复 4 片的编码。蓝色 = 数据片，青色 = 校验片。")

if __name__ == "__main__":
    print(a, b)
    save(S, "p10")
