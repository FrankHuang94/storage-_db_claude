"""图解 12: how many paused conversations each tier holds (one square = one session, to scale) and what it costs to wake one."""
from common import *

H = 944
KV = 80 * 8 * 128 * 2 * 2 * 131072 / 1e9                      # GB per 128K-token session, 70B-class model, fp16
S = new(H, "p12", tr("显存里能放几个对话", "How many conversations fit in GPU memory"), tr("一个方块代表一个十二万八千字上下文的对话。显存放得下三十一个，主机内存四十六个，本机固态盘七百一十五个，共享闪存每 PB 两万三千个。下方比较把一个暂停的对话唤醒要多久。", "One square stands for one conversation with a 128K context. GPU memory holds thirty-one, host memory forty-six, the local drives seven hundred and fifteen, and shared flash twenty-three thousand per PB. Below: how long it takes to wake a paused conversation."))
frame(S, 0, "一", tr("一台 8 卡服务器，能记住多少个长对话？", "How many long conversations can one 8-GPU server remember?"), tr(f"每个小方块 = 一个 128K 上下文的对话，约 {KV:.0f} GB。方块面积严格按比例。", f"Each small square = one conversation with a 128K context, about {KV:.0f} GB. The areas are strictly to scale."))
u, gp = 11.5, 1.6
wt = 71 / KV


def grid(x, y, n, cols, role, extra=0):
    for i in range(int(extra + .999)):
        R(S, x + (i % cols) * (u + gp), y + (i // cols) * (u + gp), u, u, "#8D97A1", "#5B6670", .7, 1)
    k0 = int(extra + .999)
    for i in range(k0, k0 + n):
        R(S, x + (i % cols) * (u + gp), y + (i // cols) * (u + gp), u, u, C[role][1], C[role][2], .6, 1)


tiers = [("G1", 24, tr("显存 HBM", "GPU memory (HBM)"), 1440, "mem", 176), ("G2", 25, tr("内存 DRAM", "DRAM"), 2000, "mem", 244), ("G3", 6, tr("本机 NVMe", "local NVMe"), 30720, "data", 302)]
ns = {}
for g, num, nm, cap, role, y in tiers:
    n = int((cap - 71) / KV) if g == "G1" else int(cap / KV)
    ns[g] = n
    yy = y - 84
    S.text(24, yy + 14, g, 17, 700, fill="#0b3a5c"); S.text(56, yy + 14, nm, 16, 650)
    S.text(24, yy + 36, f"{cap/1000:.4g} TB", 14.5, 400, fill=SOFT)
    grid(250, yy, n, 50, role, wt if g == "G1" else 0)
    if g != "G3":
        S.text(250 + min(50, n + (2 if g == "G1" else 0)) * (u + gp) + 14, yy + 11, tr(f"{n} 个", f"{n}"), 17, 700)
    else:
        S.text(250 + 15 * (u + gp) + 12, yy + 14 * (u + gp) + 15, tr(f"{n} 个，但只有这台服务器看得见", f"{n}, but only this server can see them"), 16, 700)
S.text(250, 176 - 84 + 34, tr("灰色两格 = 模型权重 71 GB（8 位精度）。换成 16 位精度占 141 GB，剩约 30 个。", "Two gray squares = 71 GB of model weights (8-bit). At 16-bit they take 141 GB, leaving room for about 30."), 14, 400, fill=SOFT)
y = 302 - 84 + 15 * (u + gp) + 26
S.text(24, y + 14, "G4", 17, 700, fill="#0b3a5c"); S.text(56, y + 14, tr("共享闪存", "shared flash"), 16, 650); S.text(24, y + 36, tr("每 1 PB", "per 1 PB"), 14.5, 400, fill=SOFT)
sc = (1e6 / KV) ** .5 * (u + gp)
S.text(250, y + 14, tr(f"{1e6/KV:,.0f} 个，任何一台服务器都能取。", f"{1e6/KV:,.0f}, and any server can fetch them."), 17, 700)
S.text(250, y + 36, tr(f"照这个比例画，需要边长 {sc/960:.1f} 倍页宽的正方形，画不下。", f"To this scale it would need a square {sc/960:.1f} times as wide as the page, so it cannot be drawn."), 14.5, 400, fill=SOFT)

y1 = y + 58
frame(S, y1, "二", tr("用户回来了：把他的对话重新装进显存要多久？", "The user is back: how long to load the conversation into GPU memory again?"), tr("重算 = 让 GPU 把整段上下文再读一遍。取回 = 从便宜的地方搬 43 GB。", "Recompute = let the GPUs read the whole context again. Fetch = move 43 GB from somewhere cheaper."))
rec = 2.6
rows = [(tr("重新计算", "recompute"), rec, "host", tr("全机算力", "all 8 GPUs")), (tr("内存，440 GB/s", "DRAM, 440 GB/s"), KV / 440, "mem", ""), (tr("本机 NVMe，56 GB/s", "local NVMe, 56 GB/s"), KV / 56, "data", ""), (tr("共享闪存，走 8 个集群网口 320 GB/s", "shared flash, 8 cluster ports, 320 GB/s"), KV / 320, "data", "x"), (tr("共享闪存，走存储网 80 GB/s", "shared flash, storage network, 80 GB/s"), KV / 80, "data", "x"), (tr("共享闪存，走存储网 40 GB/s", "shared flash, storage network, 40 GB/s"), KV / 40, "data", "x")]
for i, (nm, t, role, note) in enumerate(rows):
    yy = y1 + 72 + i * 32
    S.text(326, yy + 17, nm, 15, 500, "end")
    R(S, 338, yy, max(t * 180, 3), 23, FORCE if i == 0 else C[role][1], FORCE if i == 0 else C[role][2], 1, 1)
    S.text(348 + t * 180, yy + 17, tr(f"{t:.2g} 秒", f"{t:.2g} s"), 17, 700)
    if note:
        S.text(348 + t * 180 + (64 if i == 0 else 76), yy + 17, note if i == 0 else tr(f"比重算快 {rec/t:.2g} 倍", f"{rec/t:.2g}× faster than recomputing"), 15, 600, fill=FORCE if i in (0, 5) else SOFT)
y2 = y1 + 72 + 6 * 32 + 14
S.raw(f'<path d="M0 {y2}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y2 + 30, tr("“快 20 倍”要看走哪张网。走存储网：按 NVIDIA 的下限只有 2.4 倍，两个网口都用上约 5 倍。", "“20× faster” depends on the network. Over the storage network it is 2.4× to about 5×."), 18, 650)
S.text(24, y2 + 56, tr("40 GB/s 是 NVIDIA 参考架构对每台服务器的最低要求；80 GB/s 是两个存储网口各跑到线速的八成。", "40 GB/s is the least that NVIDIA’s reference design asks per server; 80 GB/s is both storage ports at 80% of line rate."), 15, 400)
S.text(24, y2 + 80, tr("320 GB/s 要占用 GPU 之间互联的 8 个网口。", "320 GB/s takes the 8 ports that link the GPUs to each other."), 15, 400)
foot(S, H - 34, tr("70B 级模型，每个词元 320 KB，16 位精度的 KV。2.6 秒假设整机实际算力 16 PFLOPS。\n80 与 320 GB/s 按线速的八成计。均为单台、单请求的理论时间，未计排队、查找和软件开销。", "70B-class model, 320 KB per token, KV at 16-bit. The 2.6 s assumes that the whole machine really delivers 16 PFLOPS.\n80 and 320 GB/s are 80% of line rate. All times are theoretical: one server, one request, no queueing, lookup or software."))

if __name__ == "__main__":
    print(KV, ns, 1e6 / KV, [(r[0], round(r[1], 3), round(rec / r[1], 1)) for r in rows], "end", y2)
    save(S, "p12")
