"""图解 9: the same 1 MB read through four architectures, drawn on the actual boxes."""
from common import *

H = 854
S = new(H, "p9", tr("同一次读取，走四条路", "The same read, four routes"), tr("四个并排的机房示意图：双控制器阵列、无共享集群、DASE、pNFS 并行文件系统。红线画出 1 MB 数据从闪存到 GPU 服务器经过的每一台设备，并标出跨越网络的次数。", "Four machine rooms side by side: a dual-controller array, a shared-nothing cluster, DASE and a pNFS parallel file system. The red line shows every device that 1 MB of data passes on its way from flash to the GPU server, with a count of the network crossings."))
PW = 240
TOPS = dict(cl=92, sw=196, a=282, b=422)


def drives(x, y, w, h, n, hot=(), role="data"):
    g = (w - 4) / n
    for i in range(n):
        R(S, x + 2 + i * g + 1, y, g - 2, h, C[role][1] if i in hot else C[role][0], C[role][2], .8, 1.5)


def server(x, y, w=92, h=40, n=0, hot=(), role="host", dead=False):
    R(S, x, y, w, h, "#F3F5F7", INK, 1.3, 3)
    R(S, x, y, 9, h, "#D5DBE1", INK, .8, 2); R(S, x + w - 9, y, 9, h, "#D5DBE1", INK, .8, 2)
    if n:
        R(S, x + 13, y + 5, w - 26, 9, C[role][1], C[role][2], .8, 1.5)
        drives(x + 12, y + 18, w - 24, h - 23, n, hot)
    else:
        R(S, x + 14, y + 8, w - 28, h - 16, C[role][1] if role != "host" else "#B9C1CA", C[role][2], .9, 2)
        for i in range(5):
            S.raw(f'<path d="M{x+20+i*(w-40)/4} {y+12}v{h-24}" stroke="#fff" stroke-width="1.6" opacity=".75"/>')


def gpu(x, y):
    R(S, x, y, 116, 46, "#F3F5F7", INK, 1.3, 3)
    for i in range(8):
        R(S, x + 8 + (i % 4) * 26, y + 6 + (i // 4) * 18, 22, 15, C["mem"][1], C["mem"][2], .8, 1.5)


def switch(x, y, w=196):
    R(S, x, y, w, 24, "#DDE3E9", INK, 1.2, 3)
    for i in range(14):
        R(S, x + 9 + i * (w - 18) / 14, y + 7, (w - 18) / 14 - 4, 10, "#6B7580", None, 0, 1)


def path(pts, col=FORCE, w=4.2, dash=None):
    if dash:
        S.raw('<path d="M' + "L".join(f"{f(a)} {f(b)}" for a, b in pts) + f'" fill="none" stroke="{col}" stroke-width="{w}" stroke-dasharray="{dash}" stroke-linejoin="round"/>')
    else:
        S.path_arrow(pts, col, w, 11, px=True)


def hop(x, y, n):
    S.raw(f'<circle cx="{x}" cy="{y}" r="11" fill="#fff" stroke="{FORCE}" stroke-width="2.4"/>')
    S.text(x, y + 5.2, n, 15, 700, "middle", FORCE)


names = [(tr("甲", "A"), tr("双控制器阵列", "Dual controller")), (tr("乙", "B"), tr("无共享集群", "Shared nothing")), (tr("丙", "C"), tr("DASE（VAST）", "DASE (VAST)")), (tr("丁", "D"), tr("并行文件系统", "Parallel file system"))]
for i, (a, b) in enumerate(names):
    x0 = i * PW
    if i:
        S.raw(f'<path d="M{x0} 12V{H-126}" stroke="{LINE}" stroke-width="1.3"/>')
    S.text(x0 + 14, 32, a, 20, 700, fill="#0b3a5c"); S.text(x0 + 42, 32, b, 18, 600)
    gpu(x0 + 62, TOPS["cl"] - 24); switch(x0 + 22, TOPS["sw"])

# --- A: dual controller
x = 0
R(S, x + 22, 282, 196, 178, "#F3F5F7", INK, 1.4, 5)
for k, cx in enumerate((x + 34, x + 124)):
    R(S, cx, 294, 82, 48, C["ctrl"][0] if k else C["ctrl"][1], C["ctrl"][2], 1.1, 3)
    S.text(cx + 41, 323, tr("控制器 ", "Ctrl ") + "AB"[k], 14, 600, "middle", "#fff" if not k else C["ctrl"][3])
drives(x + 34, 376, 172, 70, 12, (4,))
path([(x + 34 + 4.5 * 14.1, 384), (x + 34 + 4.5 * 14.1, 344)]); 
path([(x + 74, 292), (x + 74, 208), (x + 110, 208), (x + 110, 118)])
hop(x + 74, 252, 1)

# --- B: shared nothing, ordinary client
x = PW
pos = [(x + 22, 282), (x + 126, 282), (x + 22, 362), (x + 126, 362)]
for k, (sx, sy) in enumerate(pos):
    server(sx, sy, 92, 64, 6, (3,) if k == 3 else (), "ctrl")
path([(x + 175, 386), (x + 175, 354), (x + 120, 354), (x + 120, 215), (x + 86, 215), (x + 86, 284)])
path([(x + 50, 284), (x + 50, 202), (x + 110, 202), (x + 110, 118)])
hop(x + 120, 318, 1); hop(x + 50, 250, 2)

# --- C: DASE
x = 2 * PW
for k in range(3):
    server(x + 22 + k * 68, 282, 60, 40)
switch(x + 22, 350)
for k in range(2):
    R(S, x + 22 + k * 102, 398, 94, 62, "#F3F5F7", INK, 1.3, 3)
    R(S, x + 28 + k * 102, 405, 12, 48, C["mem"][1], C["mem"][2], .8, 1.5)
    drives(x + 42 + k * 102, 405, 70, 48, 8, (4,) if k == 0 else ())
path([(x + 82, 402), (x + 82, 362), (x + 120, 362), (x + 120, 324)])
path([(x + 120, 284), (x + 120, 208), (x + 110, 208), (x + 110, 118)])
hop(x + 82, 386, 1); hop(x + 120, 250, 2)

# --- D: pNFS
x = 3 * PW
R(S, x + 22, 282, 74, 56, "#F3F5F7", INK, 1.3, 3)
for k in range(5):
    R(S, x + 27 + k * 13, 288, 11, 44, C["ctrl"][1], C["ctrl"][2], .8, 1.5)
for k in range(3):
    server(x + 110, 282 + k * 62, 108, 54, 7, (2 + k,))
path([(x + 58, 280), (x + 58, 134), (x + 78, 116)], C["ctrl"][2], 2.4, "6 4")
S.text(x + 50, 168, tr("先问路", "ask"), 14, 600, "end", C["ctrl"][3])
if EN:
    S.text(x + 50, 184, "first", 14, 600, "end", C["ctrl"][3])
for k, (ex, lane, xx) in enumerate(((x + 152, None, x + 152), (x + 112, x + 104, x + 136), (x + 112, x + 98, x + 120))):
    yy = 309 + k * 62
    path([(ex, 284), (ex, 208), (xx, 208), (xx, 118)] if lane is None else [(ex, yy), (lane, yy), (lane, 262 - (k - 1) * 12), (xx, 262 - (k - 1) * 12), (xx, 118)], w=3)
hop(x + 186, 250, 1); S.raw(f'<path d="M{x+175} 250H{x+156}" stroke="{FORCE}" stroke-width="1.6"/>')

lab(S, 1, (66, 90), (30, 74), "b", tr("GPU|服务器", "GPU|server")); lab(S, 3, (26, 208), (tr(26, 34), 244), "b")
lab(S, 6, (190, 420), (150, 490), "l", tr("闪存", "flash"))
S.label(21, tr("计算节点", "compute|node"), (2 * PW + 196, 302), (2 * PW + 224, 254), "host", "r", px=True, size=15)
S.label(22, tr("闪存机箱", "flash enclosure"), (2 * PW + 150, 458), (2 * PW + 96, 490), "host", "l", px=True, size=15)
S.label(20, tr("元数据|服务", "metadata|service"), (3 * PW + 50, 332), (3 * PW + 44, 376), "ctrl", "b", px=True, size=15)

# --- result table under each panel
y0 = 520
S.raw(f'<path d="M0 {y0-8}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
MB, NET, FL = 1e6, 50e9, 130.0 + 1e6 / 7e9 * 1e6   # 1 MB, 400 Gb/s, flash read plus 1 MB off one 7 GB/s drive
rows = [(1, tr("一对控制器的 CPU", "CPUs of one controller pair"), tr("伙伴接管，暂停数秒", "Partner takes over in seconds"), tr("全部读写都挤过这里", "All reads and writes squeeze in here")), (2, tr("节点之间的网络", "The network between nodes"), tr("其余节点重建它的数据", "The other nodes rebuild its data"), tr("16 个节点时 94% 的读取要转手", "16 nodes: 94% of reads are relayed")),
        (2, tr("后端网络", "The back-end network"), tr("计算节点：几乎无感", "Compute node: hardly noticed"), tr("丢一整箱的后果，见图解 7", "Losing an enclosure: see Drawing 7")), (1, tr("元数据服务（只在开头）", "Metadata service (at the start)"), tr("伙伴接手，或重建那台", "A partner steps in, or a rebuild"), tr("大块数据不经过它", "Bulk data does not pass through it"))]
for i, (h, neck, dead, why) in enumerate(rows):
    x = i * PW + 14
    t = FL + h * MB / NET * 1e6
    S.text(x, y0 + 26, tr(f"跨网 {h} 次", f"network hops: {h}"), 20, 700, fill=FORCE)
    S.text(x, y0 + 52, tr(f"约 {round(t, -1):.0f} 微秒", f"about {round(t, -1):.0f} µs"), 16, 600)
    for k, (a, b) in enumerate(((tr("必经之路", "The unavoidable stop"), neck), (tr("坏一台会怎样", "If one machine fails"), dead))):
        S.text(x, y0 + 84 + k * 50, a, 14, 400, fill="#6B7580"); S.text(x, y0 + 105 + k * 50, b, 15, 600)
    S.text(x, y0 + 184, why, 14, 400, fill=SOFT)
y = H - 126
S.raw(f'<path d="M0 {y}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y + 28, tr("多走一跳，1 MB 读取只慢约 7%；真正的代价，是同一份数据要在网络上走两遍。", "One more hop makes a 1 MB read only ~7% slower. The real cost: the data crosses the network twice."), 17, 650)
S.text(24, y + 53, tr("四种架构最该比的，是谁站在必经之路上、坏了谁跟着停。", "What to compare above all: which part everything has to pass, and who stops when it fails."), 15, 400)
foot(S, y + 80, tr("示意计算：闪存读取 130 微秒，从一块盘搬出 1 MB 约 140 微秒，400 Gb/s 网络每跳约 20 微秒，未计排队与软件开销。乙为普通客户端。\n四种都按一块盘的时间计。像丁那样同时读几块盘会更快，任何架构都可以这么做。", "Illustrative: flash read 130 µs, 1 MB off one drive 140 µs, 20 µs per hop at 400 Gb/s; no queueing or software. B: an ordinary client.\nAll four are charged one drive’s time. Reading several drives at once, as drawn in D, is faster in any design."))

if __name__ == "__main__":
    save(S, "p09")
