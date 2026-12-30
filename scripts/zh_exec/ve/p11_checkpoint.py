"""图解 11: where the GPU hours go. One average failure interval, then one save opened out, then the bill."""
from common import *
from models import checkpoint

H = 800
S = new(H, "p11", "存档占掉多少算力", "同一时间轴上的两条长带，表示一万六千块 GPU 在一个平均故障间隔内的工作：蓝色是训练，橙色是停下来存档，红色是故障后要重做的部分。下方把一次存档放大到秒。")
M = 3.1 * 3600
X0, X1 = 24, 922
px = lambda t: X0 + t / M * (X1 - X0)
frame(S, 0, "一", "一次平均故障间隔：3.1 小时，16,384 块 GPU", "每条带子的高度代表全部 GPU。训练到最右端时，一块硬件坏了，全体退回上一次存档。")


def strip(y, C_, title, note):
    tau, sv, rd = checkpoint(M, C_)
    S.text(X0, y - 10, title, 16, 650); S.text(X0 + tw(title, 16) + 14, y - 10, note.format(tau=tau / 60, n=int(M // tau)), 14.5, 400, fill=SOFT)
    R(S, X0, y, X1 - X0, 54, C["data"][0], C["data"][2], 1.2, 2)
    last = M - tau / 2                         # failure falls exactly between two saves: the average case
    t, n = last, 0
    while t > 0:
        R(S, px(t - C_), y, max(px(C_) - X0, .9), 54, C["ctrl"][1], None, 0, 0); n += 1
        t -= tau
    R(S, px(last), y, px(M) - px(last), 54, S.hatch("host", 7, 45, "#F6C9CC", 1.2) if False else "#F2A3A8", FORCE, 1.2, 1)
    return tau, sv, rd, n


a = strip(98, 60, "同步存档", "每 {tau:.0f} 分钟停 60 秒，全体等着写完")
b = strip(196, 2, "异步存档", "每 {tau:.1f} 分钟停 2 秒，后台慢慢写")
for y, r in ((98, a), (196, b)):
    lost = r[0] / 2 / 60
    S.text(X1, y - 10, f"重做 {lost:.1f} 分钟", 15, 650, "end", FORCE)
cross(S, X1 + 6, 125); cross(S, X1 + 6, 223)
for h in (0, 1, 2, 3):
    S.raw(f'<path d="M{f(px(h*3600))} 254v7" stroke="{INK}" stroke-width="1.2"/>'); S.text(px(h * 3600) + (4 if not h else 0), 280, f"{h} 小时", 14, 400, "start" if not h else "middle", SOFT)

y0 = 300
frame(S, y0, "二", "把一次存档放大到秒", "同样是 6.5 TB 的状态，要写进共享存储。")
Z = 240
zx = lambda t: 130 + t / Z * 790
for t in range(0, Z + 1, 30):
    S.raw(f'<path d="M{f(zx(t))} {y0+74}V{y0+222}" stroke="#E3E7EB" stroke-width="1"/>'); S.text(zx(t), y0 + 240, f"{t} 秒", 14, 400, "middle", SOFT)


def lane(y, name, segs, h=26):
    S.text(118, y + 18, name, 14.5, 500, "end")
    for t0, t1, role, txt in segs:
        fl = {"train": C["data"][0], "stop": C["ctrl"][1], "write": C["mem"][1], "idle": "#F4F6F8"}[role]
        R(S, zx(t0), y, zx(t1) - zx(t0), h, fl, "#9AA4AE" if role == "idle" else INK, 1, 2)
        if txt:
            S.text((zx(t0) + zx(t1)) / 2, y + 18, txt, 14.5, 600, "middle", "#fff" if role in ("stop", "write") else INK if role == "train" else SOFT)


lane(y0 + 80, "同步 GPU", [(0, 60, "stop", "全体停下 60 秒"), (60, 240, "train", "继续训练")])
lane(y0 + 110, "同步 存储", [(0, 60, "write", "108 GB/s"), (60, 240, "idle", "闲着")])
lane(y0 + 156, "异步 GPU", [(0, 2, "stop", ""), (2, 240, "train", "停 2 秒，把状态甩进本机内存，马上继续")])
lane(y0 + 186, "异步 存储", [(2, 211, "write", "后台搬 209 秒，只要 31 GB/s"), (211, 240, "idle", "")])

y1 = 566
frame(S, y1, "三", "账单：多少 GPU 时间没有用在训练上")
bx = lambda v: 250 + v * 2150
for i, (nm, m, c) in enumerate((("1.6 万块，同步", M, 60), ("1.6 万块，异步", M, 2), ("10 万块，同步", M * 16384 / 100000, 60), ("10 万块，异步", M * 16384 / 100000, 2))):
    y = y1 + 54 + i * 32
    t, s, r = checkpoint(m, c)
    S.text(240, y + 17, nm, 15, 500, "end")
    R(S, bx(0), y, bx(s) - bx(0), 23, C["ctrl"][1], C["ctrl"][2], 1, 1); R(S, bx(s), y, bx(r) - bx(0), 23, "#F2A3A8", FORCE, 1, 1)
    S.text(bx(s + r) + 10, y + 17, f"{s + r:.1%}", 17, 700)
swatches(S, [(C["ctrl"][1], C["ctrl"][2], "停下来存档"), ("#F2A3A8", FORCE, "故障后重做")], 560, y1 + 168)
foot(S, H - 34, "按 Young/Daly 公式计算：最佳间隔 = √(2 × 单次停顿 × 平均故障间隔)。故障率假设随 GPU 数量线性上升，未计重启与读档时间。")

if __name__ == "__main__":
    print(a, b)
    save(S, "p11")
