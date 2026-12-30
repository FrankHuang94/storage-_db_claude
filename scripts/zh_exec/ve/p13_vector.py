"""图解 13: a real nearest-neighbour graph over 400 points, walked by greedy search. Every dot is computed."""
from common import *
import math
import random

H = 880
S = new(H, "p13", tr("向量索引怎么找邻居", "How a vector index finds neighbors"), tr("四百个点组成的真实图：每个点是一段文字的语义坐标，灰线连接近邻。从入口点出发，每一步跳到离问题更近的邻居，几步就到达最近的点，只看了一小部分点。", "A real graph of four hundred points. Each point is the semantic coordinate of a passage, and gray lines connect near neighbors. From the entry point, each step jumps to a neighbor closer to the question; a few steps reach the nearest point after looking at only a small share of them."))
rnd = random.Random(11)
N, DEG = 400, 6
pts = []
while len(pts) < N:                                        # spread points with a minimum spacing
    p = (rnd.uniform(0, 1), rnd.uniform(0, 1))
    if all(math.dist(p, r) > .026 for r in pts):
        pts.append(p)
near = lambda i: sorted(range(N), key=lambda j: math.dist(pts[i], pts[j]))[1:DEG + 1]
adj = [set(near(i)) for i in range(N)]
for i in range(N):                                         # a few long links, as in Vamana / HNSW upper layers
    for j in rnd.sample(range(N), 2):
        if .25 < math.dist(pts[i], pts[j]) < .5:
            adj[i].add(j)
for i in range(N):
    for j in list(adj[i]):
        adj[j].add(i)
qv = (.80, .24)
start = min(range(N), key=lambda i: math.dist(pts[i], (.08, .88)))
true = min(range(N), key=lambda i: math.dist(pts[i], qv))
path_, seen = [start], {start}
while True:
    c = path_[-1]
    seen |= adj[c]
    b = min(adj[c], key=lambda j: math.dist(pts[j], qv))
    if math.dist(pts[b], qv) >= math.dist(pts[c], qv):
        break
    path_.append(b)
top3 = sorted(range(N), key=lambda i: math.dist(pts[i], qv))[:3]

frame(S, 0, "一", tr("把每段文字变成一个坐标，意思相近就靠得近", "Turn each passage into a coordinate; similar meanings lie close together"), tr("400 段资料，画在平面上（真实系统是上千维）。细线是提前建好的“邻居表”。", "400 passages, drawn on a flat plane (real systems have a thousand dimensions or more). Thin lines are the “neighbor lists”, built in advance."))
X0, Y0, SX, SY = 30, 80, 600, 500
P = lambda i: (X0 + pts[i][0] * SX, Y0 + pts[i][1] * SY)
for i in range(N):
    for j in adj[i]:
        if i < j:
            a, b = P(i), P(j); lg = math.dist(pts[i], pts[j]) > .2
            if not lg:
                S.raw(f'<path d="M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}" stroke="#DDE3E9" stroke-width=".9"/>')
for i in range(N):
    a = P(i); s = i in seen
    S.raw(f'<circle cx="{f(a[0])}" cy="{f(a[1])}" r="{4.6 if s else 3.2}" fill="{C["ctrl"][1] if s else C["data"][0]}" stroke="{C["ctrl"][2] if s else C["data"][2]}" stroke-width=".9"/>')
for k in range(len(path_) - 1):
    a, b = P(path_[k]), P(path_[k + 1]); d = math.dist(a, b); ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    S.arrow((a[0] + ux * 6, a[1] + uy * 6), (b[0] - ux * 7, b[1] - uy * 7), FORCE, 3, 8, px=True)
for k, i in enumerate(path_):
    a = P(i)
    S.raw(f'<circle cx="{f(a[0])}" cy="{f(a[1])}" r="7" fill="{FORCE}" stroke="#fff" stroke-width="1.8"/>')
Q = (X0 + qv[0] * SX, Y0 + qv[1] * SY)
S.raw(f'<circle cx="{f(Q[0])}" cy="{f(Q[1])}" r="26" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="5 4"/>')
S.raw(f'<path d="M{f(Q[0]-7)} {f(Q[1])}h14M{f(Q[0])} {f(Q[1]-7)}v14" stroke="{INK}" stroke-width="2.4"/>')
a = P(start)
S.text(a[0] + 12, a[1] + 22, tr("入口", "entry point"), 16, 700, halo=True, fill=FORCE); S.text(Q[0] - tr(10, 62), Q[1] - 34, tr("用户的问题", "the user’s question"), 16, 700, halo=True)

x = tr(660, 652)
S.text(x, 104, tr("走法只有一条规则", "There is only one rule"), 17, 650)
for i, line in enumerate(("Look at all the neighbors of this point.", "Jump to the one nearest to the question.", "If none is nearer, stop.") if EN else ("看看当前点的所有邻居，", "跳到离问题最近的那个。", "没有更近的，就停。")):
    S.text(x, 130 + i * 24, line, 15, 400)
S.text(x, 226, tr("这一次搜索", "This search"), 17, 650)
for i, (a_, b_) in enumerate(((tr(f"{len(path_) - 1} 跳", f"{len(path_) - 1} hops"), tr("红色路线", "the red route")), (tr(f"{len(seen)} 个点", f"{len(seen)} points"), tr("算过距离（橙色）", "compared (orange)")), (tr(f"{N - len(seen)} 个点", f"{N - len(seen)} points"), tr("从头到尾没碰过", "never touched at all")))):
    S.text(x, 258 + i * 34, a_, 20, 700, fill=FORCE if i == 0 else INK); S.text(x + tr(100, 112), 258 + i * 34, b_, 15, 400, fill=SOFT)
S.text(x, 372, tr("找到的是真正最近的点。", "It did find the nearest point of all.") if path_[-1] == true else tr("停在了附近，但不是最近的点。", "It stopped nearby, but not at the nearest point."), 15, 600)
for i, line in enumerate(("With denser points and more dimensions it", "is likelier to stop near the best point, not at", "it. Hence the name “approximate” search.") if EN else ("点越密、维度越高，越可能停在", "附近而不是最近，所以叫近似搜索。")):
    S.text(x, 398 + i * tr(22, 20), line, 14.5, 400, fill=SOFT)
S.text(x, tr(462, 480), tr("为什么这是存储的事？", "Why is this a matter for storage?"), 17, 650)
for i, line in enumerate(("The next step is known only after this one has", "been read, so every hop waits for a read.", "More bandwidth does not speed it up.") if EN else ("下一步去哪，要读完这一步才知道，", "所以每一跳都要等一次读取，", "没法靠多买带宽来加速。")):
    S.text(x, tr(488, 505) + i * tr(24, 22), line, 15, 400)

y0 = 604
frame(S, y0, "二", tr("放大到十亿条：假设 30 轮读取，一轮等一轮", "At a billion entries: say 30 rounds of reads, one after another"), tr("只看等待读取的时间。30 轮是本图谱的假设，不是论文里的数字。", "Only the time spent waiting for reads. Thirty rounds is the atlas’s assumption, not a figure from the paper."))
rows = [(tr("全放内存，0.1 微秒", "all in memory, 0.1 µs"), 30 * .1 / 1000, "mem"), (tr("本机闪存，100 微秒", "local flash, 100 µs"), 3.0, "data"), (tr("网络闪存，200–600 微秒", "networked flash, 200–600 µs"), 18.0, "data"), (tr("机械硬盘，8 毫秒", "hard disk, 8 ms"), 240.0, "host")]
for i, (nm, ms, role) in enumerate(rows):
    y = y0 + 74 + i * 32
    S.text(220, y + 17, nm, 15, 500, "end")
    w = min(ms * 14, 540)
    R(S, 232, y, max(w, 2), 23, C[role][1], C[role][2], 1, 1)
    if ms == 18:
        R(S, 232, y, 6 * 14, 23, C[role][2], C[role][2], 1, 1)
    if ms > 40:
        S.raw(f'<path d="M700 {y-4}l-9 31M712 {y-4}l-9 31" stroke="#fff" stroke-width="5"/><path d="M698 {y-4}l-9 31M714 {y-4}l-9 31" stroke="{INK}" stroke-width="1.4"/>')
    S.text(242 + w, y + 17, tr("几乎不用等", "almost no wait") if ms < .1 else tr("6–18 毫秒" if ms == 18 else f"{ms:.0f} 毫秒", "6–18 ms" if ms == 18 else f"{ms:.0f} ms") + (tr("（截断）", " (cut off)") if ms > 40 else ""), 16, 700)
foot(S, H - 54, tr(f"图由程序生成：{N} 个随机点，每点连 {DEG} 个近邻，另加少量长距离连线（未画出）。\nDiskANN 论文在十亿条上测得平均不到 3 毫秒；它的设计目标是少于 10 轮，每轮同时读几个点。\n各介质延迟为典型值假设，未计排队。", f"Generated by a program: {N} random points, each linked to its {DEG} nearest neighbors, plus a few long-distance links (not drawn).\nThe DiskANN paper measured under 3 ms on average at a billion points. It aims for fewer than ten rounds, each reading several points at once.\nThe latency of each medium is an assumed typical value, without queueing."))

if __name__ == "__main__":
    print("hops", len(path_) - 1, "seen", len(seen), "exact", path_[-1] == true)
    save(S, "p13")
