"""图解 11: where the GPU hours go. One average failure interval, then one save opened out, then the bill."""
from common import *
from models import checkpoint

H = 820
S = new(H, "p11", tr("存档占掉多少算力", "How much computing power checkpoints take"), tr("同一时间轴上的两条长带，表示一万六千块 GPU 在一个平均故障间隔内的工作：蓝色是训练，橙色是停下来存档，红色是故障后要重做的部分。下方把一次存档放大到秒。", "Two long bands on the same time axis show the work of sixteen thousand GPUs during one average interval between failures: blue is training, orange is stopping to save, red is what has to be redone after the failure. Below, one save is shown second by second."))
M = 3.1 * 3600
X0, X1 = 24, 922
px = lambda t: X0 + t / M * (X1 - X0)
frame(S, 0, "一", tr("一次平均故障间隔：3.1 小时，16,384 块 GPU", "One average interval between failures: 3.1 hours, 16,384 GPUs"), tr("每条带子的高度代表全部 GPU。训练到最右端时，一块硬件坏了，全体退回上一次已经写完的存档。", "Each band stands for all the GPUs. At the far right a part fails, and everyone goes back to the last save that was fully written."))


def strip(y, C_, title, note, background=False):
    tau, sv, rd = checkpoint(M, C_, background)
    S.text(X0, y - 10, title, 16, 650); S.text(X0 + tw(title, 16, 700) + 14, y - 10, note.format(tau=tau / 60, n=int(M // tau)), 14.5, 400, fill=SOFT)
    R(S, X0, y, X1 - X0, 54, C["data"][0], C["data"][2], 1.2, 2)
    last = M - rd * M                          # failure falls midway between two saves; the newest one may still be on its way
    t, n = last, 0
    while t > 0:
        R(S, px(t - C_), y, max(px(C_) - X0, .9), 54, C["ctrl"][1], None, 0, 0); n += 1
        t -= tau
    R(S, px(last), y, px(M) - px(last), 54, S.hatch("host", 7, 45, "#F6C9CC", 1.2) if False else "#F2A3A8", FORCE, 1.2, 1)
    if background:                             # the newest save, cut off by the failure while still being written
        R(S, px(M - tau / 2 - C_), y, 2, 54, C["ctrl"][1], None, 0, 0)
    return tau, sv, rd, n


a = strip(98, 60, tr("同步存档", "Synchronous saving"), tr("每 {tau:.0f} 分钟停 60 秒，全体等着写完", "stop for 60 s every {tau:.0f} minutes; everyone waits until it is written"))
b = strip(196, 2, tr("异步存档", "Asynchronous saving"), tr("每 {tau:.1f} 分钟停 2 秒；最新一份还在写", "stop for 2 s every {tau:.1f} minutes; the newest save is still being written"), True)
for y, r in ((98, a), (196, b)):
    lost = r[2] * M / 60
    S.text(X1, y - 10, tr(f"重做 {lost:.1f} 分钟", f"redo {lost:.1f} min"), 15, 650, "end", FORCE)
cross(S, X1 + 6, 125); cross(S, X1 + 6, 223)
for h in (0, 1, 2, 3):
    S.raw(f'<path d="M{f(px(h*3600))} 254v7" stroke="{INK}" stroke-width="1.2"/>'); S.text(px(h * 3600) + (4 if not h else 0), 280, tr(f"{h} 小时", f"{h} h"), 14, 400, "start" if not h else "middle", SOFT)

y0 = 300
frame(S, y0, "二", tr("把一次存档放大到秒", "One save, second by second"), tr("同样是 6.5 TB 的状态（含梯度），要写进共享存储。没写完之前，这次存档还不算数。", "The same state, 6.5 TB with gradients, has to reach shared storage. Until all of it has, the save does not count."))
Z = 240
zx = lambda t: 130 + t / Z * 790
for t in range(0, Z + 1, 30):
    S.raw(f'<path d="M{f(zx(t))} {y0+74}V{y0+222}" stroke="#E3E7EB" stroke-width="1"/>'); S.text(zx(t), y0 + 240, tr(f"{t} 秒", f"{t} s"), 14, 400, "middle", SOFT)


def lane(y, name, segs, h=26):
    S.text(118, y + 18, name, 14.5, 500, "end")
    for t0, t1, role, txt in segs:
        fl = {"train": C["data"][0], "stop": C["ctrl"][1], "write": C["mem"][1], "idle": "#F4F6F8"}[role]
        R(S, zx(t0), y, zx(t1) - zx(t0), h, fl, "#9AA4AE" if role == "idle" else INK, 1, 2)
        if txt:
            S.text((zx(t0) + zx(t1)) / 2, y + 18, txt, 14.5, 600, "middle", "#fff" if role in ("stop", "write") else INK if role == "train" else SOFT)


lane(y0 + 80, tr("同步 GPU", "sync, GPUs"), [(0, 60, "stop", tr("全体停下 60 秒", "all stop for 60 s")), (60, 240, "train", tr("继续训练", "training goes on"))])
lane(y0 + 110, tr("同步 存储", "sync, storage"), [(0, 60, "write", "108 GB/s"), (60, 240, "idle", tr("闲着", "idle"))])
lane(y0 + 156, tr("异步 GPU", "async, GPUs"), [(0, 2, "stop", ""), (2, 240, "train", tr("停 2 秒，把状态甩进本机内存，马上继续", "stop 2 s, dump the state into local memory, and carry on at once"))])
lane(y0 + 186, tr("异步 存储", "async, storage"), [(2, 211, "write", tr("后台搬 209 秒，只要 31 GB/s", "moved in the background for 209 s, at only 31 GB/s")), (211, 240, "idle", "")])

y1 = 566
frame(S, y1, "三", tr("账单：多少 GPU 时间没有用在训练上", "The bill: how much GPU time does not go into training"))
bx = lambda v: 250 + v * 2150
for i, (nm, m, c) in enumerate(((tr("1.6 万块，同步", "16,000 GPUs, sync"), M, 60), (tr("1.6 万块，异步", "16,000 GPUs, async"), M, 2), (tr("10 万块，同步", "100,000 GPUs, sync"), M * 16384 / 100000, 60), (tr("10 万块，异步", "100,000 GPUs, async"), M * 16384 / 100000, 2))):
    y = y1 + 54 + i * 32
    t, s, r = checkpoint(m, c, c < 10)
    S.text(240, y + 17, nm, 15, 500, "end")
    R(S, bx(0), y, bx(s) - bx(0), 23, C["ctrl"][1], C["ctrl"][2], 1, 1); R(S, bx(s), y, bx(r) - bx(0), 23, "#F2A3A8", FORCE, 1, 1)
    S.text(bx(s + r) + 10, y + 17, f"{s + r:.1%}", 17, 700)
swatches(S, [(C["ctrl"][1], C["ctrl"][2], tr("停下来存档", "stopped to save")), ("#F2A3A8", FORCE, tr("故障后重做", "redone after a failure"))], 560, y1 + 168)
foot(S, H - 54, tr("按 Young/Daly 公式计算：最佳间隔 = √(2 × 单次停顿 × 平均故障间隔)。\n异步的重做时间含“最新一份还在路上”的部分。若在邻居内存里再放一份，两个合计可降到 1.9% 与 4.7%。\n故障率假设随 GPU 数量线性上升，未计重启与读档时间。", "Young/Daly formula: best interval = √(2 × pause per save × mean time between failures).\nAsynchronous: redo includes the time the newest copy is still on its way. With a second copy in a neighbor’s memory: 1.9% and 4.7%.\nThe failure rate is assumed to rise in proportion to the number of GPUs; restarting and loading are not included."))

if __name__ == "__main__":
    print(a, b)
    save(S, "p11")
