"""图解 4: four 32 KB blocks, real bytes, four reduction methods. Widths are measured, not drawn by eye."""
from common import *
from models import reduction
import random

H = 760
S = new(H, "p4", tr("同样四块数据，四种缩减办法", "The same four blocks, four ways to reduce them"), tr("最上一行是四块三十二千字节的输入：A 是日志，B 与 A 完全相同，C 与 A 只差四十个字节，D 是加密数据。下面四行按实测宽度画出只去重、只压缩、去重加压缩、再加相似性缩减之后各剩多少。", "Top row: four 32 KB blocks. A is a log, B is identical to A, C differs from A by forty bytes and D is encrypted. The four rows below show, with measured widths, what is left after deduplication only, compression only, both, and similarity reduction added."))
r, diff = reduction()
K = 1024
frame(S, 0, "一", tr("放进来的四块数据，每块 32 KB", "Four blocks of data go in, 32 KB each"))
bw, gx = 206, 24
rnd = random.Random(5)
pat = [[rnd.randrange(3) for _ in range(24 * 6)] for _ in range(1)][0]
fills = [C["data"][0], C["data"][1], "#7FA8F0"]
names = [("A", tr("一段系统日志", "a piece of system log")), ("B", tr("和 A 一模一样", "identical to A")), ("C", tr(f"和 A 只差 {diff} 个字节", f"only {diff} bytes differ from A")), ("D", tr("加密后的数据，像噪声", "encrypted data, like noise"))]
X = [24 + i * (bw + 30) for i in range(4)]
for i, (a, b) in enumerate(names):
    y = 84
    S.text(X[i], y - 12, a, 18, 700, fill="#0b3a5c"); S.text(X[i] + 20, y - 12, b, 15, 500)
    R(S, X[i], y, bw, 78, "#fff", INK, 1.3, 3)
    for k in range(24 * 6):
        cx, cy = X[i] + 4 + (k % 24) * 8.3, y + 4 + (k // 24) * 11.9
        if a == "D":
            v = rnd.randrange(70, 236); fl = f"rgb({v},{v},{min(255, v + 12)})"
        else:
            fl = fills[pat[(k % 24) // 3 * 3 + (k // 24) % 2 * 24 + k % 3]]
        R(S, cx, cy, 7.4, 10.6, fl, None, 0, 1)
    if a == "C":
        for k in (17, 40, 77, 101, 130):
            R(S, X[i] + 4 + (k % 24) * 8.3 - 1, y + 4 + (k // 24) * 11.9 - 1, 9.4, 12.6, FORCE, "#fff", 1, 1)
S.raw(f'<path d="M0 184H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, 216, pn("二"), 20, 700, fill="#0b3a5c"); S.text(56, 216, tr("写到闪存上还剩多少（宽度按实测字节数）", "What is left to write to flash (widths are measured bytes)"), 20, 600)

scale = 600 / 131072
rows = [("dedup", tr("只去重", "Deduplication only"), tr("找出一模一样的块，只留一份。C 只差 40 个字节，也得整块重存。", "Finds identical blocks and keeps one. C differs by only 40 bytes, yet has to be stored again in full.")), ("comp", tr("只压缩", "Compression only"), tr("每块单独找内部重复。A 和 B 各压各的，不知道彼此相同。", "Looks for repeats inside each block. A and B are squeezed separately; neither knows they are the same.")),
        ("dedup_comp", tr("去重 + 压缩", "Deduplication + compression"), tr("今天主流阵列的标准做法。", "What mainstream arrays normally do today.")), ("sim", tr("再加相似性缩减", "Similarity reduction added"), tr("C 只存“和 A 的差别”，从 4.6 KB 变成约 0.2 KB。", "C stores only its difference from A: from 4.6 KB down to about 0.2 KB."))]
for i, (k, nm, note) in enumerate(rows):
    y = 262 + i * 98
    S.text(24, y + 6, nm, 17, 650); S.text(24 + tw(nm, 17, 700) + 16, y + 6, note, 14.5, 400, fill=SOFT)
    x = 24
    for j, v in enumerate(r[k]):
        w = v * scale
        if v == 0:
            continue
        role = "data" if j < 3 else "host"
        hl = (k == "sim" and j == 2)
        R(S, x, y + 20, max(w, 2.4), 38, FORCE if hl else C[role][1] if j != 2 else "#7FA8F0", FORCE if hl else C[role][2], 1, 1)
        if w > 60:
            S.text(x + w / 2, y + 45, "ABCD"[j], 17, 700, "middle", "#fff")
        elif w > 14:
            S.text(x + w / 2, y + 44, "ABCD"[j], 14, 700, "middle", "#fff")
        elif hl:
            S.raw(f'<path d="M{f(x+1.2)} {y+60}v10" stroke="{FORCE}" stroke-width="1.6"/>'); S.text(x + 8, y + 76, tr("C 只剩这一条线", "all that is left of C"), 14, 600, fill=FORCE)
        x += max(w, 2.4) + 2
    R(S, x, y + 20, 24 + 600 + 8 - x, 38, "#fff", "#C3CBD3", 1, 1, 'stroke-dasharray="4 4"')
    tot = sum(r[k])
    S.text(656, y + 46, f"{tot/K:.1f} KB", 18, 700); S.text(760, y + 46, f"{131072/tot:.1f} : 1", 20, 700, fill="#0b3a5c")
y = 262 + 4 * 98
S.raw(f'<path d="M0 {y-8}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
noD = [sum(r[k][:3]) for k in ("dedup_comp", "sim")]
S.text(24, y + 26, tr(f"拿掉加密的 D 再算一次：去重 + 压缩是 {98304/noD[0]:.0f} : 1，加相似性是 {98304/noD[1]:.0f} : 1。", f"Without the encrypted D: deduplication + compression gives {98304/noD[0]:.0f} : 1; with similarity reduction, {98304/noD[1]:.0f} : 1."), 17, 650)
S.text(24, y + 52, tr("数据本身决定了倍数。同一台阵列，换一批数据，结果就天差地别。", "The data decides the ratio. Put different data on the same array and the result is completely different."), 15, 400, fill=INK)
foot(S, H - 16, tr("用 Python zlib 在真实字节上算出，数据为自造样本；厂商算法与块大小不同，倍数不能外推到任何产品。", "Calculated with Python zlib on made-up samples. Vendors use other algorithms and block sizes; do not apply these ratios to any product."))

if __name__ == "__main__":
    print(r, noD, [98304 / v for v in noD])
    save(S, "p04")
