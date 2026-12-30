"""图解 12: how many paused conversations each tier holds (one square = one session, to scale) and what it costs to wake one."""
from common import *

H = 888
KV = 80 * 8 * 128 * 2 * 2 * 131072 / 1e9                      # GB per 128K-token session, 70B-class model, fp16
S = new(H, "p12", "显存里能放几个对话", "一个方块代表一个十二万八千字上下文的对话。显存放得下三十一个，主机内存四十六个，本机固态盘七百一十五个，共享闪存每 PB 两万三千个。下方比较把一个暂停的对话唤醒要多久。")
frame(S, 0, "一", "一台 8 卡服务器，能记住多少个长对话？", f"每个小方块 = 一个 128K 上下文的对话，约 {KV:.0f} GB。方块面积严格按比例。")
u, gp = 11.5, 1.6
wt = 71 / KV


def grid(x, y, n, cols, role, extra=0):
    for i in range(int(extra + .999)):
        R(S, x + (i % cols) * (u + gp), y + (i // cols) * (u + gp), u, u, "#8D97A1", "#5B6670", .7, 1)
    k0 = int(extra + .999)
    for i in range(k0, k0 + n):
        R(S, x + (i % cols) * (u + gp), y + (i // cols) * (u + gp), u, u, C[role][1], C[role][2], .6, 1)


tiers = [("G1", 24, "显存 HBM", 1440, "mem", 176), ("G2", 25, "内存 DRAM", 2000, "mem", 244), ("G3", 6, "本机 NVMe", 30720, "data", 302)]
ns = {}
for g, num, nm, cap, role, y in tiers:
    n = int((cap - 71) / KV) if g == "G1" else int(cap / KV)
    ns[g] = n
    yy = y - 84
    S.text(24, yy + 14, g, 17, 700, fill="#0b3a5c"); S.text(56, yy + 14, nm, 16, 650)
    S.text(24, yy + 36, f"{cap/1000:.4g} TB", 14.5, 400, fill=SOFT)
    grid(250, yy, n, 50, role, wt if g == "G1" else 0)
    if g != "G3":
        S.text(250 + (24 if g != "G1" else 34) * 0 + min(50, n + (2 if g == "G1" else 0)) * (u + gp) + 14, yy + 11, f"{n} 个", 17, 700)
    else:
        S.text(250 + 15 * (u + gp) + 12, yy + 14 * (u + gp) + 15, f"{n} 个，但只有这台服务器看得见", 16, 700)
S.text(250, 176 - 84 + 34, "灰色两格 = 模型权重 71 GB（8 位精度）。换成 16 位精度占 141 GB，剩约 30 个。", 14, 400, fill=SOFT)
y = 302 - 84 + 15 * (u + gp) + 26
S.text(24, y + 14, "G4", 17, 700, fill="#0b3a5c"); S.text(56, y + 14, "共享闪存", 16, 650); S.text(24, y + 36, "每 1 PB", 14.5, 400, fill=SOFT)
sc = (1e6 / KV) ** .5 * (u + gp)
S.text(250, y + 14, f"{1e6/KV:,.0f} 个，任何一台服务器都能取。", 17, 700)
S.text(250, y + 36, f"照这个比例画，需要边长 {sc/960:.1f} 倍页宽的正方形，画不下。", 14.5, 400, fill=SOFT)

y1 = y + 58
frame(S, y1, "二", "用户回来了：把他的对话重新装进显存要多久？", "重算 = 让 GPU 把整段上下文再读一遍。取回 = 从便宜的地方搬 43 GB。")
rec = 2.6
rows = [("重新计算", rec, "host", "全机算力"), ("内存，440 GB/s", KV / 440, "mem", ""), ("本机 NVMe，56 GB/s", KV / 56, "data", ""), ("共享闪存，走 8 个集群网口 320 GB/s", KV / 320, "data", "20 倍"), ("共享闪存，走存储网 40 GB/s", KV / 40, "data", "2.4 倍")]
for i, (nm, t, role, note) in enumerate(rows):
    yy = y1 + 72 + i * 32
    S.text(326, yy + 17, nm, 15, 500, "end")
    R(S, 338, yy, max(t * 180, 3), 23, FORCE if i == 0 else C[role][1], FORCE if i == 0 else C[role][2], 1, 1)
    S.text(348 + t * 180, yy + 17, f"{t:.2g} 秒", 17, 700)
    if note:
        S.text(348 + t * 180 + (64 if i == 0 else 76), yy + 17, note if i == 0 else f"比重算快 {rec/t:.2g} 倍", 15, 600, fill=FORCE if i in (0, 4) else SOFT)
y2 = y1 + 72 + 5 * 32 + 14
S.raw(f'<path d="M0 {y2}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y2 + 30, "“快 20 倍”要看走哪张网。走存储专用网，优势可能只剩两倍多。", 18, 650)
S.text(24, y2 + 56, "NVIDIA 参考架构对存储网的要求是每台服务器超过 40 GB/s；320 GB/s 要占用 GPU 之间互联的 8 个网口。", 15, 400)
foot(S, H - 34, "70B 级模型，每个词元 320 KB，16 位精度的 KV。2.6 秒假设整机实际算力 16 PFLOPS。\n均为单台、单请求的理论时间，未计排队、查找和软件开销。")

if __name__ == "__main__":
    print(KV, ns, 1e6 / KV, [(r[0], round(r[1], 3), round(rec / r[1], 1)) for r in rows], "end", y2)
    save(S, "p12")
