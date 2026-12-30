"""Small models behind the explainer drawings. Every number printed on a drawing comes from here."""
import math
import random
import zlib


def gc_waf(op, blocks=600, pages=64, passes=9, seed=1):
    """Greedy garbage collection, uniform random single-page overwrites on a full drive. Returns steady-state WAF."""
    rnd = random.Random(seed)
    phys = blocks * pages
    user = int(phys / (1 + op))
    where = [-1] * user                     # logical page -> block
    valid = [0] * blocks
    content = [[] for _ in range(blocks)]
    free = list(range(blocks))
    buckets = [set() for _ in range(pages + 1)]
    cur = free.pop()
    host = nand = 0
    count = False

    def put(lp):
        nonlocal cur, nand
        if len(content[cur]) == pages:
            buckets[valid[cur]].add(cur)
            cur = free.pop()
        content[cur].append(lp)
        where[lp] = cur
        valid[cur] += 1
        nand += count

    def drop(lp):
        b = where[lp]
        if b >= 0:
            if len(content[b]) == pages and b != cur:
                buckets[valid[b]].discard(b)
                buckets[valid[b] - 1].add(b)
            valid[b] -= 1
            where[lp] = -1

    def clean():
        k = next(i for i in range(pages + 1) if buckets[i])
        v = buckets[k].pop()
        live = [lp for lp in content[v] if where[lp] == v]
        seen = set()
        live = [lp for lp in live if not (lp in seen or seen.add(lp))]
        content[v] = []
        valid[v] = 0
        for lp in live:
            put(lp)
        free.append(v)

    for lp in range(user):
        put(lp)
    total = passes * user
    for i in range(total):
        if i == total // 2:
            count, host, nand = True, 0, 0
        lp = rnd.randrange(user)
        drop(lp)
        while len(free) < 3:
            clean()
        put(lp)
        host += count
    return nand / host


def q(x):
    return 0.5 * math.erfc(x / math.sqrt(2))


def cell(bits, window=6.0, sigma=0.075):
    """Evenly spaced states in one voltage window. Returns gap and share of cells read wrongly at a boundary."""
    n = 2 ** bits
    gap = window / (n - 1)
    return n, gap, 2 * (n - 1) / n * q(gap / 2 / sigma)


def checkpoint(M, C, background=False):
    """Young/Daly: best interval between saves, and share of time lost to saving plus redoing work.

    background=True: the save drains to shared storage until the next one starts. Until it has landed, a failure
    falls back to the save before it, so the work to redo is half an interval plus the time of the drain.
    """
    tau = math.sqrt(2 * C * M)
    drain = tau - C if background else 0
    return tau, C / tau, (tau / 2 + drain) / M


def stripe(boxes, per_box, max_data=146, parity=4, ssd_per_box=22):
    """Widest VAST-style stripe: total strips limited by strips allowed per box (None = by number of SSDs)."""
    lim = boxes * (per_box or ssd_per_box)
    tot = min(max_data + parity, lim)
    return tot - parity, parity, parity / tot


def reduction(seed=7):
    """Four 32 KB blocks through four methods, measured with real bytes (zlib)."""
    rnd = random.Random(seed)
    hosts = [f"srv-{i:03d}" for i in range(40)]
    line = lambda i: f"2026-12-23T10:{i // 60 % 60:02d}:{i % 60:02d} {rnd.choice(hosts)} volume=vol{rnd.randrange(900):03d} op={rnd.choice(['read', 'write'])} lat_us={rnd.randrange(80, 900)} bytes={rnd.choice([4096, 8192, 32768])}\n"
    a = "".join(line(i) for i in range(500)).encode()[:32768]
    b = a
    c = bytearray(a)
    for _ in range(40):
        c[rnd.randrange(len(c))] = rnd.randrange(33, 126)
    c = bytes(c)
    d = bytes(rnd.randrange(256) for _ in range(32768))
    z = lambda x: min(len(zlib.compress(x, 9)), len(x))

    delta = lambda x, ref: len(zlib.compress(bytes(p ^ r for p, r in zip(x, ref)), 9))   # difference from the reference, then compressed
    return dict(raw=[32768] * 4, dedup=[32768, 0, 32768, 32768], comp=[z(a), z(b), z(c), z(d)], dedup_comp=[z(a), 0, z(c), z(d)], sim=[z(a), 0, delta(c, a), z(d)]), sum(x != y for x, y in zip(a, c))


if __name__ == "__main__":
    print("WAF (report: 7.8 at 7%, 2.1 at 37%)", {op: round(gc_waf(op), 2) for op in (.07, .145, .2, .28, .37)})
    for b in (1, 2, 3, 4, 5):
        print("cell", b, "bit", [round(x, 6) for x in cell(b)], "worn", round(cell(b, sigma=.10)[2], 6))
    for n, M, C in (("16K sync", 3.1 * 3600, 60), ("16K async", 3.1 * 3600, 2), ("100K sync", 3.1 * 3600 * 16384 / 1e5, 60), ("100K async", 3.1 * 3600 * 16384 / 1e5, 2)):
        t, a, b = checkpoint(M, C, C < 10); print("ckpt", n, f"tau {t / 60:.1f} min, saving {a:.1%} + redo {b:.1%} = {a + b:.1%}; drain {6480 / t:.0f} GB/s")
    for k in (8, 10, 20, 75):
        print("stripe", k, "classic", stripe(k, None), "HA", stripe(k, 2))
    r, diff = reduction(); print("reduction", r, "changed bytes", diff, {k: f"{sum(v) / 1024:.1f}KB {131072 / sum(v):.2f}:1" for k, v in r.items()})
    kv = 80 * 8 * 128 * 2 * 2 * 131072 / 1e9; print("KV per 128K session GB", round(kv, 2), "sessions fp8 weights", (1440 - 71) / kv, "bf16", (1440 - 141) / kv, "NVMe", 30720 / kv, "read s", kv / 320, kv / 56, kv / 440)
    print("rebuild h single", 245760 / 1 / 3600, "100 drives x4GB/s /8", 245760 / (100 * 4 / 8) / 3600, "100 x 1GB/s /8", 245760 / (100 / 8) / 3600)
    print("map DRAM GB for 245.76TB", [round(245.76e12 / g * 4 / 1e9, 1) for g in (4096, 16384, 32768)], "per TB", [round(1e12 / g * 4 / 1e9, 3) for g in (4096, 16384, 32768)])
    print("rack", 7 * 106 * 44 / 1000, 7 * 106 * 100 / 1000, 30 * 24 * 122.88 / 1000, 30 * 24 * 245.76 / 1000, "kW", 742 * .015, 30 * (24 * 25 + 450) / 1000)
    print("sync km RTT ms per 100km", 2 * 100 / 200000 * 1000, "94%", 15 / 16)
