"""图解 5: erasure coding with real numbers, then the two rebuild shapes and the honest time comparison."""
from common import *

H = 850
S = new(H, "p5", tr("坏了一块盘，数据怎么算回来", "One drive is lost: how the data is calculated back"), tr("上半部：八个数据片和两个校验片放在十块盘上，第四块坏掉，用剩下的数相减算回来。下半部：重建写进一块热备盘，和分散到一百块盘的对比。", "Top: eight pieces of data and two of parity on ten drives. The fourth fails, and subtraction brings its number back. Bottom: a rebuild that writes to one hot spare, compared with one spread over a hundred drives."))
D = [7, 3, 9, 5, 2, 8, 4, 6]
P, Q = sum(D), sum((i + 1) * d for i, d in enumerate(D))
frame(S, 0, "一", tr("8+2：八份数据，加两份算出来的校验", "8+2: eight pieces of data plus two pieces of calculated parity"), tr("把每片想成一个数。P 是八个数之和，Q 是乘以 1 到 8 之后再相加。", "Think of each piece as a number. P is the sum of the eight; for Q, multiply them by 1 to 8 first and then add them up."))
bx = lambda i: 34 + i * 91 + (18 if i > 7 else 0)


def disk(x, y, w, h, role="data", dead=False):
    R(S, x, y, w, h, "#EEF1F4", "#9AA4AE" if dead else INK, 1.3, 5)
    R(S, x + w * .3, y + h - 8, w * .4, 4, "#8D97A1", None, 0, 1)


for i in range(10):
    x, dead = bx(i), i == 3
    disk(x, 74, 74, 116, dead=dead)
    role = "data" if i < 8 else "par"
    R(S, x + 9, 90, 56, 62, "#F1F3F5" if dead else C[role][1], "#9AA4AE" if dead else C[role][2], 1.2, 3)
    S.text(x + 37, 129, (D + [P, Q])[i], 26, 700, "middle", "#B4BCC4" if dead else "#fff")
    S.text(x + 37, 173, tr(f"数据 {i+1}", f"data {i+1}") if i < 8 else tr("校验 ", "parity ") + "PQ"[i - 8], 14, 400, "middle", SOFT)
cross(S, bx(3) + 37, 121, 24, 6)
S.text(24, 216, tr("坏一块：", "One lost:"), 16, 650)
S.text(tr(100, 96), tr(214, 216), f"{P} − (" + " + ".join(str(d) for i, d in enumerate(D) if i != 3) + f") = {P - sum(D) + D[3]}", 17, 600)
S.text(tr(500, 540), tr(214, 216), tr("丢掉的“5”算回来了，代价是要读其余的盘。", "The lost “5” is back. The price: reading the other drives."), 15, 400, fill=SOFT)
S.text(24, 242, tr("坏两块：", "Two lost:"), 16, 650); S.text(tr(100, 96), 242, tr("P 和 Q 两个方程，正好解两个未知数。坏第三块就无解。", "P and Q are two equations, just enough for two unknowns. With a third drive lost there is no solution."), 15, 400)

y0 = 262
S.raw(f'<path d="M0 {y0}H{W}M480 {y0+12}V{y0+350}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y0 + 32, pn("二"), 20, 700, fill="#0b3a5c"); S.text(56, y0 + 32, tr("老办法：写回一块热备盘", "The old way: onto one hot spare"), 20, 600)
S.text(500, y0 + 32, pn("三"), 20, 700, fill="#0b3a5c"); S.text(532, y0 + 32, tr("新办法：分散到所有盘的空位", "The new way: spread over every drive"), 20, 600)
# left: survivors funnel into one spare
for i in range(9):
    x = 36 + i * 47
    disk(x, y0 + 62, 36, 66); R(S, x + 6, y0 + 70, 24, 40, C["data" if i < 7 else "par"][1], None, 0, 2)
    S.arrow((x + 18, y0 + 132), (222 + (i - 4) * 5, y0 + 226), C["host"][1], 2, 7, px=True, halo=False)
disk(182, y0 + 232, 88, 92); R(S, 192, y0 + 242, 68, 60, "#fff", C["par"][2], 1.4, 3); R(S, 192, y0 + 284, 68, 18, C["par"][1], None, 0, 2)
lab(S, 11, (262, y0 + 262), (300, y0 + 250), "l", tr("热备盘：唯一的写入口", "hot spare: the only|place to write"))
S.text(286, y0 + 292, tr("再多盘来帮忙读也没用，", "More readers do not help;"), 15, 400, fill=FORCE); S.text(286, y0 + 314, tr("全堵在这一块盘的写速度上", "all wait for this one drive"), 15, 400, fill=FORCE)
# right: 100 small drives, each with a sliver of free space taking a sliver of the rebuild
import random
rnd = random.Random(2)
for i in range(100):
    x, y = 508 + (i % 20) * 21.6, y0 + 62 + (i // 20) * 46
    R(S, x, y, 18, 40, "#EEF1F4", INK, .9, 2)
    dead = i == 47
    if dead:
        cross(S, x + 9, y + 20, 7, 3); continue
    R(S, x + 3, y + 3, 12, 25, C["data"][0], None, 0, 1)
    hh = rnd.uniform(2, 6)
    R(S, x + 3, y + 3 + hh * 2, 12, 3.4, C["data"][2], None, 0, 0)
    R(S, x + 3, y + 30, 12, 7, C["par"][1], None, 0, 1)
S.text(508, y0 + 314, tr("每块盘只读一点（深蓝），只写一点（青色）。", "Each drive reads a little (dark blue), writes a little (teal)."), 15, 400, fill=SOFT)

y1 = y0 + 362
frame(S, y1, "四", tr("重建一块 245.76 TB 的盘要多久？", "How long does it take to rebuild one 245.76 TB drive?"))
cap = 245760
bars = [(tr("一块热备盘，写 1 GB/s", "one hot spare, writing 1 GB/s"), cap / 1 / 3600, "par"), (tr("99 块盘分担，每块只读 1 GB/s", "99 drives share, each reads 1 GB/s"), cap / (99 * 1 / 8) / 3600, "data"), (tr("99 块盘分担，每块读 4 GB/s", "99 drives share, each reads 4 GB/s"), cap / (99 * 4 / 8) / 3600, "data")]
for i, (n, h, c) in enumerate(bars):
    y = y1 + 54 + i * 34
    S.text(tr(262, 266), y + 18, n, 15, 500, "end")
    R(S, 274, y, h * 7.6, 24, C[c][1], C[c][2], 1, 1)
    S.text(284 + h * 7.6, y + 18, tr(f"{h:.1f} 小时", f"{h:.1f} hours"), 17, 700)
S.text(440, y1 + 54 + 34 + 18, tr("← 只靠分散，快 12 倍", "← 12× faster from spreading alone"), 15, 600, fill=C["data"][3])
S.text(440, y1 + 54 + 68 + 18, tr("← 其余的 4 倍，来自让每块盘跑得更快", "← the other 4× comes from running each drive faster"), 15, 600, fill=FORCE)
foot(S, H - 46, tr(f"每重建 1 字节要读 8 字节：99 × 1 GB/s ÷ 8 ≈ 12.4 GB/s。只计读取，未计写入、网络和给业务让路。\n图中 P、Q 用普通加法示意；真实系统用伽罗瓦域运算，道理相同，但数字不会变大。", "Rebuilding 1 byte takes 8 bytes of reads: 99 × 1 GB/s ÷ 8 ≈ 12.4 GB/s. Reads only; writes, network and making way for work are left out.\nP and Q use ordinary addition here. Real systems use Galois-field arithmetic: the same idea, but the numbers do not grow."))

if __name__ == "__main__":
    print(P, Q, bars)
    save(S, "p05")
