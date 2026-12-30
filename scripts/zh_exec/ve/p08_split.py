"""图解 9: two sites, one volume. The same link failure with and without a third vote."""
from common import *

H = tr(842, 858)
S = new(H, "p8", tr("断网时谁说了算", "Who is in charge when the network breaks"), tr("左右两列对比：没有见证者时，两地在断网后都继续写，同一个账户出现两个余额；有见证者时，先抢到票的一方继续，另一方停止，数据只有一个版本。", "Two columns. Without a witness, both sites keep writing after the network breaks, and one account ends up with two balances. With a witness, the side that gets the vote first continues and the other stops, so there is only one version of the data."))
S.raw(f'<path d="M480 12V640" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, 32, tr("左", "Left"), 20, 700, fill="#0b3a5c"); S.text(tr(56, 72), 32, tr("没有裁判：各自都以为对方死了", "No tie-breaker: each decides alone"), 20, 600)
S.text(504, 32, tr("右", "Right"), 20, 700, fill="#0b3a5c"); S.text(tr(536, 566), 32, tr("加第三票：抢到票的才能写", "A third vote: only its winner may write"), 20, 600)


def array(x, y, name, val, ok=True, stop=False):
    R(S, x, y, 128, 88, "#F3F5F7", INK if not stop else "#9AA4AE", 1.5, 5)
    for i in range(8):
        R(S, x + 8 + i * 14.2, y + 8, 11.6, 24, C["data"][1] if not stop else "#DDE3E9", C["data"][2] if not stop else "#9AA4AE", .8, 1.5)
    S.text(x + 64, y + 50, name, 14, 500, "middle", SOFT)
    S.text(x + 64, y + 76, val, tr(21, 20), 700, "middle", INK if ok else FORCE)


def host(x, y, txt, blocked=False):
    R(S, x, y, 108, 28, "#DDE3E9", INK, 1.1, 3); S.text(x + 54, y + 19, txt, 14.5, 600, "middle")


def link(x0, x1, y, cut):
    if not cut:
        S.raw(f'<path d="M{x0} {y}H{x1}" stroke="{C["host"][2]}" stroke-width="6"/>')
    else:
        m = (x0 + x1) / 2
        S.raw(f'<path d="M{x0} {y}H{m-14}M{m+14} {y}H{x1}" stroke="{C["host"][1]}" stroke-width="6"/>'); cross(S, m, y, 11, 4)


def witness(x, y, on):
    pts = " ".join(f"{f(x + 24 * math.cos(math.radians(60 * k - 90)))},{f(y + 24 * math.sin(math.radians(60 * k - 90)))}" for k in range(6))
    S.raw(f'<polygon points="{pts}" fill="{C["ctrl"][1] if on else C["ctrl"][0]}" stroke="{C["ctrl"][2]}" stroke-width="1.6"/>'); S.text(x, y + 6, tr("票", "vote"), 16, 700, "middle", "#fff" if on else C["ctrl"][3])


import math
rows = [(64, tr("平时", "Normal"), ""), (232, tr("两地之间的网络断了", "The network between the sites breaks"), ""), (418, tr("接下来", "What happens next"), "")]
for ox, wit in ((0, False), (480, True)):
    for k, (y, t, note) in enumerate(rows):
        if k:
            S.raw(f'<path d="M{ox+(0 if not ox else 0)} {y-8}H{ox+480}" stroke="{LINE}" stroke-width="1"/>')
        S.text(ox + 24, y + 14, f"{k+1}  {t}", 16, 650)
    # 1 normal
    y = 92
    array(ox + 34, y, tr("甲地阵列", "array at site A"), tr("余额 100", "balance 100")); array(ox + 318, y, tr("乙地阵列", "array at site B"), tr("余额 100", "balance 100")); link(ox + 162, ox + 318, y + 62, False)
    # 2 cut
    y = 262
    array(ox + 34, y, tr("甲地阵列", "array at site A"), tr("余额 100", "balance 100")); array(ox + 318, y, tr("乙地阵列", "array at site B"), tr("余额 100", "balance 100")); link(ox + 162, ox + 318, y + 70, True)
    if wit:
        witness(ox + 240, 124 - 0, False); witness(ox + 240, y + 14, False)
        S.path_arrow([(ox + 162, y + 14), (ox + 212, y + 14)], C["ctrl"][2], 3, 9, px=True); S.path_arrow([(ox + 318, y + 14), (ox + 270, y + 14)], C["ctrl"][0], 3, 9, px=True)
        S.text(ox + 172, y + 4, tr("先到", "first"), 14, 600, fill=C["ctrl"][3]); S.text(ox + tr(276, 272), y + 4, tr("后到", "later"), 14, 400, fill=SOFT)
    # 3 result
    y = 480
    host(ox + 44, y - 36, tr("取走 30", "withdraw 30")); host(ox + 328, y - 36, tr("取走 50", "withdraw 50"))
    S.arrow((ox + 98, y - 7), (ox + 98, y + 4), INK, 2, 6, px=True, halo=False)
    if not wit:
        S.arrow((ox + 382, y - 7), (ox + 382, y + 4), INK, 2, 6, px=True, halo=False)
        array(ox + 34, y + 4, tr("甲地阵列", "array at site A"), tr("余额 70", "balance 70"), False); array(ox + 318, y + 4, tr("乙地阵列", "array at site B"), tr("余额 50", "balance 50"), False)
        S.text(ox + 240, y + 40, tr("两个真相", "two truths"), 18, 700, "middle", FORCE); S.text(ox + 240, y + 64, tr("都对客户说“已写完”", "both replied “done”"), 14, 400, "middle", SOFT)
        for i, line in enumerate(("When the network comes back, no program can know", "which one to believe. The right answer is 20.") if EN else ("网络恢复后，没有任何程序知道该信哪个。正确答案是 20。",)):
            S.text(ox + 24, y + tr(126, 120) + i * 20, line, 15, 600, fill=FORCE)
    else:
        cross(S, ox + 382, y - 1, 7, 3)
        array(ox + 34, y + 4, tr("甲地阵列", "array at site A"), tr("余额 70", "balance 70")); array(ox + 318, y + 4, tr("乙地：停止服务", "site B: stopped"), tr("拒绝写入", "no writes"), True, True); witness(ox + 240, y + 40, True)
        S.path_arrow([(ox + 212, y + 40), (ox + 166, y + 40)], C["ctrl"][2], 3, 9, px=True)
        for i, line in enumerate(("Work at site B moves over to site A. When the network", "comes back, site B only has to catch up.") if EN else ("乙地的业务改连甲地。网络恢复后，乙地补上差额即可。",)):
            S.text(ox + 24, y + tr(126, 120) + i * 20, line, 15, 600)
S.label(30, tr("见证者", "witness"), (738, 112), (752, 82), "ctrl", "l", px=True, size=15)

y0 = 640
S.raw(f'<path d="M0 {y0}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y0 + 30, tr("为什么票数要是奇数？", "Why should the number of votes be odd?"), 18, 650)
for i, n in enumerate((2, 3, 4, 5)):
    x = 24 + i * 232
    need = n // 2 + 1
    for k in range(n):
        R(S, x + k * 25, y0 + 48, 20, 20, C["ctrl"][1] if k < need else C["ctrl"][0], C["ctrl"][2], 1, 3)
    S.text(x, y0 + 92, tr(f"{n} 票：过半要 {need} 票", f"{n} votes: a majority is {need}"), 15, 500); S.text(x, y0 + 114, tr(f"能坏 {n-need} 个", f"can lose {n-need}"), 16, 700, fill=FORCE if n - need == 0 else INK)
foot(S, H - tr(54, 66) , tr("余额数字为示意。见证者不存数据，只投票，应放在两地之外。\n左列是最坏的做法。没有见证者时，真实的阵列宁可停掉一边或两边；有了见证者，才敢让一边继续。\n阵列自身损坏、或见证者也失联时，各家处理方式不同。", "The balances are illustrative. The witness stores no data; it only votes, and it belongs outside both sites.\nThe left column is the worst case. Without a witness, real arrays stop one or both sites instead; the witness lets one side carry on.\nWhat happens if an array itself fails, or if the witness is lost as well, differs from vendor to vendor."))

if __name__ == "__main__":
    save(S, "p08")
