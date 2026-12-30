"""图解 7: swapping both controllers in place, in five frames, and what users feel under two sizing habits."""
from common import *

H = 910
S = new(H, "p7", tr("不停机换控制器", "Replacing the controllers without stopping"), tr("五步图：同一个机箱，两个控制器槽位。先拔出待命的旧控制器，插入新的，切换过去，再换另一个。闪存模块和 NVRAM 从头到尾没有动。下方是两种用法在换控制器期间的可用性能。", "Five steps in one chassis with two controller slots. The old standby controller is pulled out and a new one inserted, work is switched over, and then the other one is replaced. The flash modules and NVRAM never move. Below: the performance available during the swap under two ways of running."))
OLDK, NEWK = tr("旧", "old"), tr("新", "new")
OLD, NEW = (C["ctrl"][0], C["ctrl"][2]), (C["ctrl"][1], C["ctrl"][2])
FW = 182


def chassis(ox, y, a, b, lift=None):
    """a, b = (kind, active) for the two slots; lift = slot whose controller is drawn pulled out."""
    x, w = ox + 6, 164
    R(S, x, y, w, 186, "#F3F5F7", INK, 1.5, 5)
    for i in range(10):                                     # flash modules
        R(S, x + 8 + i * 14.9, y + 10, 12.4, 62, C["data"][1], C["data"][2], .8, 1.5)
        R(S, x + 11 + i * 14.9, y + 14, 6.4, 7, "#fff", None, 0, 1, 'opacity=".55"')
    for i in range(2):                                      # NVRAM
        R(S, x + 8 + i * 75, y + 78, 71, 16, C["mem"][1], C["mem"][2], .9, 2)
    for i, c in enumerate((a, b)):
        cy = y + 101 + i * 40
        R(S, x + 8, cy, 148, 35, "#fff", "#9AA4AE", 1, 2, 'stroke-dasharray="4 3"')
        if c is None:
            continue
        kind, act = c
        dx = 19 if lift == i else 0
        fl, st = NEW if kind == NEWK else OLD
        R(S, x + 8 + dx, cy, 148, 35, fl, st, 1.4, 3)
        for k in range(2):
            R(S, x + 16 + dx + k * 24, cy + 7, 19, 21, "#fff", st, .8, 1.5, 'opacity=".6"')
        S.text(x + tr(104, 107) + dx, cy + 23, tr(f"{kind}·{'工作' if act else '待命'}", f"{kind}, {'active' if act else 'standby'}"), tr(15, 13.3), 700, "middle", "#fff" if kind == NEWK else C["ctrl"][3])


steps = [(tr("起点", "Start"), tr("旧 A 工作，旧 B|待命。", "Old A works; old B|stands by."), (OLDK, 1), (OLDK, 0), None), (tr("拔旧插新", "Replace B"), tr("先动待命的那台，|业务不经过它。", "First the standby one;|no work runs through it."), (OLDK, 1), (NEWK, 0), 1), (tr("切换", "Switch over"), tr("新 B 接过工作，|停顿数秒内。", "New B takes over; a|pause of seconds."), (OLDK, 0), (NEWK, 1), None),
         (tr("再拔再插", "Replace A"), tr("这时旧 A 已经|没有业务。", "By now old A has|no work left."), (NEWK, 0), (NEWK, 1), 0), (tr("完成", "Done"), tr("两台都是新的，|数据没搬过。", "Both are new, and|no data was moved."), (NEWK, 1), (NEWK, 0), None)]
for i, (t, note, a, b, lf) in enumerate(steps):
    ox = 14 + i * 188
    S.text(ox + 6, 32, i + 1, 20, 700, fill="#0b3a5c"); S.text(ox + 26, 32, t, 18, 650)
    for k, s in enumerate(note.split("|")):
        S.text(ox + 6, 56 + k * 20, s, 14.5, 400, fill=SOFT)
    chassis(ox, 96, a, b, lf)
S.arrow((14 + 188 * 2 + 6 + 40, 222), (14 + 188 * 2 + 6 + 40, 246), FORCE, 3.4, 9, px=True)
lab(S, 6, (33, 160), (30, 306), "l", tr("闪存模块", "flash modules")); lab(S, 5, (172, 186), (168, 306), "l", "NVRAM")
lab(S, 4, (378, 270), (342, 306), "l", tr("控制器（可抽出）", "controller (slides out)"))
S.text(560, 311, tr("蓝色和绿色从第 1 步到第 5 步一动不动", "Blue and green never move, from step 1 to step 5"), 15, 650, fill=FORCE)

# --- what users feel: capacity against load over the two hours
y0 = 332
frame(S, y0, "二", tr("换的过程中，用户感觉得到吗？", "Do users notice anything while this happens?"), tr("把一台控制器的能力记作 100。两种用法平时都很正常，区别在拿走一台的时候。", "Call the capacity for work of one controller 100. Both ways of running are fine day to day; the difference shows when one is taken away."))
T = [0, 25, 55, 65, 95, 120]                               # minutes: out 25-55 (B), 65-95 (A)


def plot(x0, title, note, load, cap2, col):
    X = lambda t: x0 + 52 + t / 120 * 370
    Y = lambda v: y0 + 330 - v * .98
    S.text(x0, y0 + 92, title, 17, 650); S.text(x0, y0 + 114, note, 14, 400, fill=SOFT)
    for v in (0, 100, 200):
        S.raw(f'<path d="M{X(0)} {f(Y(v))}H{X(120)}" stroke="#E3E7EB"/>'); S.text(X(0) - 8, Y(v) + 5, v, 14, 400, "end", SOFT)
    cap = [(0, cap2), (25, cap2), (25, 100), (55, 100), (55, cap2), (65, cap2), (65, 100), (95, 100), (95, cap2), (120, cap2)]
    S.raw(f'<path d="M{f(X(0))} {f(Y(0))}L' + "L".join(f"{f(X(t))} {f(Y(min(load, c)))}" for t, c in cap) + f'L{f(X(120))} {f(Y(0))}Z" fill="{C["data"][0]}" stroke="none"/>')
    if load > 100:
        for a, b in ((25, 55), (65, 95)):
            R(S, X(a), Y(load), X(b) - X(a), Y(100) - Y(load), "#F2A3A8", FORCE, 1.2, 0)
            S.text((X(a) + X(b)) / 2, Y((load + 100) / 2) + 5, tr(f"缺 {(load-100)/load:.0%}", f"{(load-100)/load:.0%} short"), 15, 700, "middle", C["ctrl"][3] if False else "#8E1420")
    S.raw('<path d="M' + "L".join(f"{f(X(t))} {f(Y(c))}" for t, c in cap) + f'" fill="none" stroke="{C["ctrl"][2]}" stroke-width="2.6"/>')
    S.raw(f'<path d="M{X(0)} {f(Y(load))}H{X(120)}" stroke="{INK}" stroke-width="2" stroke-dasharray="7 5"/>')
    S.text(X(2), Y(load) - 8 if load < 100 else Y(load) - 8, tr(f"需要 {load}", f"need {load}"), 15, 650)
    for t in (0, 60, 120):
        S.text(X(t), Y(0) + 20, tr(f"{t} 分钟", f"{t} min"), 14, 400, "middle", SOFT)
    for a, b, s in ((25, 55, tr("换 B", "B swapped")), (65, 95, tr("换 A", "A swapped"))):
        S.text((X(a) + X(b)) / 2, Y(0) - 10, s, 14, 600, "middle", C["data"][3])


plot(24, tr("只按一台的能力卖（FlashArray 的做法）", "Sized for one controller (FlashArray’s way)"), tr("另一台平时待命，手册数字就是一台的数字", "The other stands by; the datasheet number is for one"), 70, 100, 0)
plot(504, tr("两台一起干活，合计跑到 70%", "Both work, together at 70%"), tr("平时更快：能力 200，业务用到 140", "Faster day to day: 200 available, 140 in use"), 140, 200, 1)
y1 = y0 + 368
S.raw(f'<path d="M0 {y1}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
swatches(S, [("#fff", C["ctrl"][2], tr("可用能力（橙线）", "available (orange line)")), (C["data"][0], C["data"][2], tr("实际完成的业务", "work actually done")), ("#F2A3A8", FORCE, tr("做不完，排队变慢", "work left waiting, so everything slows"))], 24, y1 + 28)
S.text(24, y1 + 66, tr("所以数据手册上的数字，要先问清楚是一台的，还是两台合计的。", "So ask first whether a datasheet number is for one controller or for the two together."), 18, 650)
S.text(24, y1 + 94, tr("两台合计不超过 50% 时，右边的做法也不会掉速。代价是要有人一直盯着这条线。", "If the two together stay under 50%, the way on the right does not slow down either. The price: someone has to keep watching that line."), 15, 400)
foot(S, y1 + 130, tr("换控制器的顺序据 Everpure 公司博客，公司称全程约 1–2 小时、性能不受影响；分钟数为示意。\n画的是同代控制器原位更换。从 //X 换到 //XL 时机箱也要换，闪存模块需要搬过去。\n右图为通用双活阵列的算例，不代表某一家的实测。", "The order of steps is from Everpure’s blog, which says the job takes about 1–2 hours without affecting performance. Minutes are illustrative.\nDrawn: controllers replaced in place. Going from //X to //XL also changes the chassis, and the flash modules have to be moved over.\nThe right-hand chart is a worked example for a generic active-active array, not a measurement of any vendor."))

if __name__ == "__main__":
    save(S, "p07")
