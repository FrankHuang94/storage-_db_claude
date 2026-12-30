"""Part 1: storage basics."""
import math

from zh_exec.lib import *


# ---------- p: block / file / object ----------
def fig_bfo():
    o = ""
    cols = [("Block storage", "a numbered “raw disk”", "the host"), ("File storage", "one shared tree of folders", "the storage system"), ("Object storage", "a bucket full of key-value pairs", "the storage system")]
    for i, (t, s, who) in enumerate(cols):
        x = i * 242
        o += R(x, 0, 228, 214, "none", 6, fill=SOFT, stroke=RULE) + T(x + 114, 24, t, 15.5, NAVY, "middle", 700) + T(x + 114, 43, s, 12, INK2, "middle")
        if i == 0:
            for r in range(3):
                for c in range(6):
                    hot = (r, c) in ((0, 1), (1, 4), (2, 2))
                    o += f'<rect x="{x + 27 + c * 30}" y="{58 + r * 28}" width="25" height="23" rx="2" fill="{BLUE if hot else "#cfe0f3"}"/>' + T(x + 39.5 + c * 30, 74 + r * 28, str(r * 6 + c), 11, "#fff" if hot else INK2, "middle")
        elif i == 1:
            for tx, dx, dy, k in (("/", 12, 58, "meta"), ("projects", 40, 86, "meta"), ("model.pt", 80, 114, "data"), ("home", 146, 86, "meta")):
                o += B(x + dx, dy, 74 if tx != "/" else 28, 22, tx, "", k, 11.5, rx=3, pad=2)
            o += L(x + 26, 80, x + 26, 97, "#aab4bf") + L(x + 26, 97, x + 40, 97, "#aab4bf") + L(x + 60, 108, x + 60, 125, "#aab4bf") + L(x + 60, 125, x + 80, 125, "#aab4bf") + L(x + 40, 69, x + 183, 69, "#aab4bf") + L(x + 183, 69, x + 183, 86, "#aab4bf")
        else:
            for j, k in enumerate(("img/001.jpg", "logs/2026-12", "ckpt/step900")):
                o += B(x + 14, 58 + j * 28, 98, 23, k, "", "meta", 11.2, rx=3, pad=2) + A(x + 114, 69.5 + j * 28, x + 142, 69.5 + j * 28, color=GREY) + B(x + 144, 58 + j * 28, 70, 23, "whole object", "", "data", 10.8, rx=3, pad=2)
        o += L(x + 14, 150, x + 214, 150, RULE)
        o += T(x + 14, 170, "Name table kept by", 11.4, INK2) + T(x + 214, 170, who, 12, NAVY, "end", 700)
        op = ["read block 17, write block 42", "open, read, write, rename, lock", "PUT, GET, LIST (over HTTP)"][i]
        o += T(x + 14, 194, "Verbs", 11.4, INK2) + T(x + 214, 194, op, 11.6, INK, "end")
    return svg(216, o)


# ---------- p: media hierarchy ----------
def fig_media():
    tiers = [("HBM", 350, 350, "~$8–18", "~0.1–0.3 TB per GPU", "comp"), ("DRAM", 80, 120, "~$10–25", "0.5–4 TB per server", "comp"), ("CXL memory", 200, 300, "≈ DRAM or lower", "0.25–16 TB per device", "comp"),
             ("Local NVMe flash", 5e4, 1.5e5, "~$0.30–0.80", "8–245 TB per drive", "data"), ("Networked flash (array)", 1e5, 1e6, "SSD + system premium", "PB to EB per system", "data"),
             ("Hard disk (HDD)", 5e6, 1.5e7, "~$0.015–0.04", "20–44 TB per drive", "meta"), ("Tape", 6e10, 6e10, "~$0.01", "30 TB per cartridge", "meta")]
    x0, x1 = 140, 450
    X = lambda ns: x0 + (math.log10(ns) - 1.5) / (11 - 1.5) * (x1 - x0)
    o = T(0, 14, "Tier", 12, INK2) + T((x0 + x1) / 2, 14, "Access latency (log scale, 100× per line)", 12, INK2, "middle") + T(466, 14, "Price per GB", 12, INK2) + T(598, 14, "Typical capacity", 12, INK2)
    for e, lb in ((2, "100 ns"), (4, "10 µs"), (6, "1 ms"), (8, "100 ms"), (10, "10 s")):
        o += L(X(10 ** e), 24, X(10 ** e), 262, RULE) + T(X(10 ** e), 276, lb, 11, INK2, "middle")
    o += f'<rect x="{X(100):.1f}" y="24" width="{X(1e5) - X(100):.1f}" height="238" fill="#fbe3e3" opacity=".75"/>' + T((X(100) + X(1e5)) / 2, 202, "a cliff of\nabout 1,000×", 13, RED, "middle", 700)
    for i, (n, a, b, p, c, k) in enumerate(tiers):
        y = 40 + i * 33
        o += T(0, y + 5, n, 12.6, INK, "start", 600)
        col = {"comp": "#5a6572", "data": BLUE, "meta": ORANGE}[k]
        xa, xb = X(a), max(X(b), X(a) + 9)
        o += f'<rect x="{xa - (4 if a == b else 0):.1f}" y="{y - 7}" width="{xb - xa:.1f}" height="14" rx="4" fill="{col}"/>'
        o += T(466, y + 5, p, 12) + T(598, y + 5, c, 12)
        o += L(0, y + 16.5, 712, y + 16.5, "#eef1f4")
    return svg(282, o)


# ---------- p: NAND & SSD ----------
def fig_ssd():
    o = N(9, 10, 1) + T(24, 14, "NAND is lopsided: write by page, erase by block", 11.6, NAVY, "start", 700)
    for i in range(18):
        r, c = divmod(i, 6)
        st = "valid" if i in (0, 3, 7, 10, 14) else "stale"
        o += f'<rect x="{12 + c * 34}" y="{34 + r * 26}" width="30" height="21" rx="2" fill="{BLUE if st == "valid" else "#d5dbe2"}"/>'
    o += R(4, 26, 216, 88, "none", 4, 1.6, stroke=NAVY) + T(4, 131, "One erase block (real ones hold thousands of pages)", 11, INK2)
    o += legend([(BLUE, "valid data"), ("#d5dbe2", "stale")], 4, 152)
    o += T(4, 175, "To reclaim the gray space, first move the\nblue pages, then erase the whole block. The\nmoving is extra writing, known as write\namplification (WAF).", 11.8, INK, lh=1.36)
    o += N(287, 10, 2) + T(302, 14, "An SSD is a small computer", 12.8, NAVY, "start", 700)
    o += R(276, 26, 436, 200, "none", 6, fill=SOFT, stroke=RULE)
    o += B(288, 44, 98, 70, "Host interface", "sees only one run\nof addresses", "comp", 12.2, 11, pad=4)
    o += B(406, 36, 160, 86, "Controller + FTL", "address translation, garbage collection, wear leveling, error correction", "meta", 13.2, 11.2)
    o += B(406, 136, 160, 42, "On-drive DRAM: the map", "at 4 KB: about 1 GB per TB", "meta", 11.8, 11)
    for r in range(4):
        o += B(594, 36 + r * 36, 106, 30, "NAND channel", "", "data", 11.8, rx=3)
    o += A(386, 79, 406, 79) + A(566, 79, 594, 79) + A(486, 122, 486, 136, both=True)
    o += B(406, 188, 294, 30, "Over-provisioning: spare flash users never see, ~15–37%", "", "warn", 11.8, rx=3, pad=4)
    return svg(230, o)


# ---------- p: performance ----------
def fig_hockey():
    x0, y0, w, h, m = 64, 14, 400, 190, 5000
    X = lambda u: x0 + w * u; Y = lambda v: y0 + h - h * min(v, m) / m
    o = f'<rect x="{X(.7):.1f}" y="{y0}" width="{X(1) - X(.7):.1f}" height="{h}" fill="#fbe3e3" opacity=".6"/>'
    for g in (0, 1000, 2000, 3000, 4000, 5000):
        o += L(x0, Y(g), x0 + w, Y(g), RULE) + T(x0 - 6, Y(g) + 4, f"{g / 1000:g} ms", 11, INK2, "end")
    for u in (0, .2, .4, .6, .8, 1):
        o += T(X(u), y0 + h + 16, f"{int(u * 100)}%", 11, INK2, "middle")
    for k, c in ((1, BLUE), (4.605, ORANGE)):
        pts = [(X(u / 200), Y(k * 100 / (1 - u / 200))) for u in range(0, 197) if k * 100 / (1 - u / 200) <= m]
        o += f'<polyline fill="none" stroke="{c}" stroke-width="2.4" points="' + " ".join(f"{a:.1f},{b:.1f}" for a, b in pts) + '"/>'
    o += T(X(.18), Y(1000), "p99 (slowest 1%)", 12.5, "#b4480f", "start", 600) + T(X(.5), Y(480), "average", 12.5, "#1b5fae", "start", 600)
    o += T(X(.71), y0 + 16, "queueing\nzone", 12.5, RED, "start", 700, lh=1.2) + T(x0 + w / 2, y0 + h + 34, "Device utilization", 12, INK2, "middle")
    o += T(488, 26, "How to read it", 13.4, NAVY, "start", 700)
    o += T(488, 48, "50% busy: average 0.2 ms,\np99 about 0.9 ms.", 12.6, INK, lh=1.42) + T(488, 94, "90% busy: average 1 ms,\np99 about 4.6 ms.", 12.6, INK, lh=1.42)
    o += T(488, 142, "While the average still looks fine,\nthe slowest requests are already\nout of control. Databases and GPU\nclusters both wait for the slowest\nrequest.", 12.6, INK, lh=1.42)
    return svg(252, o)


# ---------- p: capacity ----------
def fig_waterfall():
    st = [("Raw\n1,474.6 TB", 1341.1, 0, "comp"), ("Hot spares", 55.9, 1285.2, "warn"), ("Parity\n20+2", 116.8, 1168.4, "warn"), ("Metadata\nand reserve", 93.5, 1074.9, "warn"), ("Usable", 1074.9, 0, "data"), ("Effective\nat 2:1", 2149.8, 0, "eff"), ("Effective at\nadvertised 4:1", 4299.7, 0, "eff")]
    x0, y0, w, h, m = 56, 18, 650, 178, 4500
    Y = lambda v: y0 + h - h * v / m
    o = ""
    for g in (0, 1000, 2000, 3000, 4000):
        o += L(x0, Y(g), x0 + w, Y(g), RULE) + T(x0 - 6, Y(g) + 4, f"{g:,}", 11, INK2, "end")
    col = {"comp": "#5a6572", "warn": RED, "data": BLUE, "eff": "#a9c9f2"}
    step = w / len(st)
    for i, (n, v, b, k) in enumerate(st):
        x = x0 + step * i + step / 2 - 29
        dash = f' stroke="{BLUE}" stroke-dasharray="4 3"' if k == "eff" else ""
        o += f'<rect x="{x:.1f}" y="{Y(b + v):.1f}" width="58" height="{h * v / m:.1f}" rx="2" fill="{col[k]}"{dash}/>'
        lab = f"−{v:,.0f}" if k == "warn" else f"{v:,.0f}"
        o += T(x + 29, Y(b + v) - 5, lab, 12.4, INK, "middle", 600) + T(x + 29, y0 + h + 17, n, 11.8, INK2, "middle", lh=1.25)
    return svg(236, o)


# ---------- p: data reduction ----------
def fig_drr():
    rows = [("VDI desktops", 12, 20), ("Server VMs", 6, 8), ("Oracle databases", 3.5, 4.1), ("SQL Server", 2.2, 2.9), ("AI checkpoints (special algorithm)", 1.45, 1.55), ("Tokenized text", 1.1, 1.5), ("AI training images, video", 1.0, 1.1), ("Encrypted data", 1.0, 1.0)]
    x0, x1 = 206, 644
    X = lambda v: x0 + (v - 1) / 19 * (x1 - x0)
    o = ""
    for g in (1, 5, 10, 15, 20):
        o += L(X(g), 8, X(g), 226, RULE) + T(X(g), 241, f"{g}:1", 11, INK2, "middle")
    for i, (n, a, b) in enumerate(rows):
        y = 22 + i * 27
        c = "#5a6572" if i > 3 else BLUE
        o += T(x0 - 14, y + 4, n, 12.6, INK, "end") + f'<rect x="{X(a) - 4:.1f}" y="{y - 7}" width="{max(X(b) - X(a), 0) + 8:.1f}" height="14" rx="5" fill="{c}"/>'
        lab = f"{a:g}–{b:g}:1" if b > a and i != 4 else ("~1.5:1" if i == 4 else "1:1")
        o += T(X(b) + 10, y + 4, lab + ("+" if i == 0 else ""), 12.2, INK, "start", 600)
    o += T(664, 22 + 5.5 * 27, "AI data barely\nshrinks at all", 12.8, INK2, "end", 600)
    return svg(246, o)


# ---------- p: protection ----------
def fig_protect():
    rows = [("Hardware failed", "an SSD or a controller died", "Erasure coding / RAID, dual controllers", "An accidental delete: it faithfully protects the mistake"),
            ("A person or program erred", "a bad script, an application bug", "Snapshots and clones", "Losing the whole array or the whole site"),
            ("The site is gone", "fire, power loss, flood", "Synchronous or asynchronous replication", "Errors and encryption, which replicate too"),
            ("You were attacked", "ransomware, a malicious admin", "Immutable snapshots, separation of duties", "Anything written after the snapshot")]
    o = T(4, 12, "What happened", 12, INK2) + T(238, 12, "The layer that protects you", 12, INK2) + T(478, 12, "What this layer cannot stop", 12, INK2)
    for i, (a, b, c, d) in enumerate(rows):
        y = 22 + i * 47
        o += B(0, y, 206, 39, a, b, "warn", 13, 11.4) + A(206, y + 19.5, 236, y + 19.5) + B(238, y, 214, 39, c, "", "ok", 12.3)
        ls = wrap(d, 228, 12.4)
        o += T(478, y + (24 if len(ls) == 1 else 16), "\n".join(ls), 12.4, INK, lh=1.28)
    return svg(210, o)


def fig_ec():
    rows = [("Three copies", 3.0, "can lose 2"), ("Mirror (two copies)", 2.0, "can lose 1"), ("Erasure code 8+2", 1.25, "can lose 2"), ("Erasure code 16+2", 1.125, "can lose 2"), ("Erasure code 146+4 (VAST’s widest)", 1.027, "can lose 4")]
    o, x = "", 206
    for i, (n, v, s) in enumerate(rows):
        y = 6 + i * 27
        o += T(x - 10, y + 14, n, 12.6, INK, "end") + f'<rect x="{x}" y="{y}" width="118" height="19" fill="{BLUE}"/>'
        if v > 1.02:
            o += f'<path d="{bar_path(x + 120, y, 118 * (v - 1), 19)}" fill="{ORANGE}"/>'
        o += T(x + 118 * v + 10, y + 14, f"{v:g}×, {s}", 12.4, INK, "start", 500)
    o += legend([(BLUE, "your data"), (ORANGE, "extra capacity bought for protection")], x, 156)
    return svg(162, o)


# ---------- p: protocols & GPU path ----------
def fig_gds():
    o = ""
    for j, (t, y) in enumerate((("Traditional path: the data makes a stop in CPU memory", 0), ("GPUDirect: the network card writes straight into GPU memory", 132))):
        o += T(0, y + 14, t, 13.4, NAVY, "start", 700)
        o += B(0, y + 30, 112, 66, "Shared storage", "NVMe / NFS / S3", "data", 13, 11.4)
        o += R(160, y + 22, 552, 82, "none", 6, fill=SOFT, stroke=RULE, dash="5 4") + B(176, y + 30, 92, 66, "NIC", "RDMA", "comp", 13, 11.4) + T(706, y + 118, "GPU server", 11.6, INK2, "end")
        o += B(352, y + 30, 128, 66, "CPU and host memory", "bounce buffer" if j == 0 else "control only", "warn" if j == 0 else "comp", 13, 11.4) + B(578, y + 30, 118, 66, "GPU memory (HBM)", "", "data", 13)
        o += A(112, y + 63, 176, y + 63, color=BLUE, sw=2.4)
        if j == 0:
            o += A(268, y + 63, 352, y + 63, "copy 1", BLUE, sw=2.4, size=11.6) + A(480, y + 63, 578, y + 63, "copy 2", BLUE, sw=2.4, size=11.6)
        else:
            o += f'<path d="M268,{y + 50} C330,{y + 8} 500,{y + 8} 572,{y + 46}" fill="none" stroke="{BLUE}" stroke-width="2.6"/><polygon points="578,{y + 50} 566,{y + 48} 572,{y + 39}" fill="{BLUE}"/>'
            o += A(268, y + 78, 352, y + 78, "", GREY, dash="4 3")
    return svg(256, o)


PAGES = [
    Page(1, "Storage does three jobs for three kinds of buyer", "Storage has to keep bytes safe, find them, and hand them back fast. The three ways of accessing it decide who buys, how far it can grow and what it is judged on.",
         FIG(fig_bfo(), "What really separates the three is who keeps the table that turns a name into a location. Object storage dropped the folder tree and the locks, so it grows most easily; the price is that nothing can be edited in place."),
         TBL(["", "Typical workload", "Who buys", "What they value most", "Everpure product"], [
             ["**Block**", "Databases, virtual machines", "Database and virtualization admins", "Latency, availability", "FlashArray"],
             ["**File**", "Research, design, AI training", "HPC and AI platform teams", "Bandwidth, shared access", "FlashBlade, EXA"],
             ["**Object**", "Data lakes, backup, cloud-native apps", "Data and cloud platform teams", "Cost per TB, scale", "FlashBlade S3"]], [9, 24, 25, 21, 21]),
         P("Data also has a temperature. **Primary storage** serves live applications; **secondary storage** holds backups and recovery copies; **archive** keeps data for years at the lowest cost. The three used to be clearly separate. AI is scrambling them: cold archives are reheated into training sets, and training data wants the speed of files and the scale of objects at once. That is the opening for flash vendors and AI-native challengers."),
         H("Three everyday examples"),
         UL(["**An online bank transfer.** The database changes a few 8 KB blocks on block storage. They must be safely stored within a millisecond, and not one byte may be wrong.", "**Training a large model.** A thousand or more GPUs open the same files at once. Total bandwidth has to be high enough, and no GPU may fall behind.", "**Phone photos in the cloud.** Each photo is an object: written once, read many times, almost never changed. Cost per TB matters most."]),
         BOX("key", "Ask first what the workload is and who is buying; only then talk product. Inside one customer, block storage and object storage are often bought by two teams with two budgets."),
         src="Atlas Ch 1, 8, 9", short="Block, file, object: three ways in"),
    Page(1, "Between memory and flash lies a thousandfold cliff", "Think of storage as a longer cache hierarchy. HBM and DRAM, which you know, are at the top; flash, disk and tape are at the bottom.",
         FIG(fig_media(), "Each step down changes cost and capacity by roughly ten times. Only the step from memory to flash costs about 1,000× in latency.", "Orders of magnitude only, at the shortage prices of 2026. HBM wins on bandwidth; its latency is no lower than DRAM’s. Tape shows time to first byte."),
         P("Most of the design in a storage system exists to hide this cliff. A write is acknowledged as soon as it lands in memory that survives a power loss (NVRAM). Reads are served from cache where possible. Large jobs are split across many devices. Every architecture later in this document is one way of hiding the cliff."),
         UL(["**For writes:** collect them in memory, then write to flash in large pieces. The application sees speed, and the flash wears less.", "**For reads:** predict, and fetch early. Training reads in an order known in advance, so it can be prefetched. An agent’s reads are hard to predict, so only genuinely low latency helps.", "**For bandwidth:** if one path is not enough, use a hundred. That is scale-out, and the parallel file system."]),
         H("Flash has not beaten disk on purchase price"),
         P("In 2026 enterprise flash costs about 18–23× as much per TB as disk, compared with about 10× in 2020. Flash wins on latency, density, power and operations, and because hot data can be compressed and deduplicated. Disk is still the home of bulk cold data, and vendor roadmaps point to 100 TB drives in 2029."),
         BOX("semi", "You already understand the trade-off among HBM, DRAM, CXL and NAND: bandwidth, latency and cost per GB cannot all be had at once. Storage architects solve the same problem, only in microseconds and milliseconds instead of nanoseconds."),
         src="Atlas Ch 2, 52; price ratio: Blocks & Files and Hardware Busters, a single-vendor index, 2026", short="The media hierarchy: a 1,000× cliff"),
    Page(1, "Why flash needs a “brain”", "NAND is written by the page, erased by the block, and wears out. Some piece of software has to manage that. Who runs it is the key to understanding Everpure.",
         FIG(fig_ssd(), "The flash translation layer (FTL) makes erase-before-write NAND look like an ordinary disk. The price is extra writes, spare flash and DRAM."),
         TBL(["Cell", "Bits per cell", "Voltage states", "Endurance (P/E cycles)", "Page read", "Role in 2026"], [
             ["SLC", "1", "2", "~50,000–100,000", "20–30 µs", "Cache, write buffer"], ["TLC", "3", "8", "~3,000–10,000", "40–80 µs", "Main performance tier"],
             ["**QLC**", "4", "16", "~1,000–3,000", "100–160 µs", "Capacity tier; drives of 122–256 TB"], ["PLC", "5", "32", "Lower", "Slower", "No commercial product yet"]], [9, 13, 15, 23, 15, 25]),
         P("Each extra bit doubles the number of states and cuts the voltage gap between neighbors to less than half: cheaper, but slower and more fragile. For QLC to hold its own in the enterprise, software has to gather scattered random writes into large sequential ones."),
         P("The trouble is duplication. Modern array software already writes like a log, with its own map and its own garbage collection. Underneath, every SSD does it all again. **Two maps, two reserves of spare flash, two garbage collectors that know nothing of each other.** The industry has three answers: FDP, where the host gives the SSD hints; ZNS, where the host writes each zone sequentially and reclaims it itself; or, like Everpure, taking the FTL off the drive altogether (see page @@dfm@@)."),
         BOX("ex", "Spare flash buys endurance. In an illustrative random-write model, raising the reserve from 7% to 37% cuts write amplification from about 7.8 to about 2.1 {illustrative}."),
         BOX("semi", "The 3D NAND race you know has a direct consequence here. Leading products are past 400 layers, but the figure to watch is bits per square millimeter, not layers. Every new generation of NAND means re-tuning the management software, and whoever writes the FTL pays for that qualification."),
         src="Atlas Ch 2, 3, 12", short="NAND, SSDs and the FTL", key="ftl"),
    Page(1, "Performance is an equation, not three specs", "Throughput = IOPS × the size of each I/O. Without the I/O size, the queue depth and the latency, a performance number means nothing.",
         TILES([("IOPS", "reads and writes per second", "Databases and VMs care"), ("GB/s", "data moved per second", "AI training and backup care"), ("Latency", "how long one I/O takes", "Everyone cares, above all about the tail")]),
         FIG(fig_hockey(), "Above about 70% utilization, queueing takes over. The latency curve bends up like a hockey stick, and the slowest 1% suffers first.", "Illustrative model (M/M/1 queue, 0.1 ms per operation), not vendor data."),
         BOX("ex", "A database that does 100,000 I/Os a second at 8 KB each moves only 0.8 GB/s. With 1 MB reads, the same 0.8 GB/s takes just 800 I/Os a second. The two strain storage in completely different ways."),
         P("**Little’s law** ties the three together: requests in flight = IOPS × latency. To deliver 100,000 IOPS at 0.5 ms, the system must always have 50 requests in flight. If the application is not parallel enough, even the fastest array will not reach its advertised number."),
         H("Before believing a performance claim, fill in four blanks"),
         UL(["**I/O size.** “A million IOPS” at 4 KB and “GB/s” at 1 MB test two different abilities.", "**Mix of reads and writes.** Pure reads look best; real workloads usually mix the two.", "**Latency limit.** At what p99 was the number reached? A peak with no latency limit is of no use.", "**State of the system.** Was it empty or 80% full? Was it rebuilding or taking snapshots?"]),
         BOX("ask", "“At what I/O size, with how many clients and at what p99 latency was this number measured?”"),
         src="Atlas Ch 4", short="Performance and tail latency"),
    Page(1, "Capacity has three prices; vendors quote the rosiest", "Raw, usable and effective capacity can differ by a factor of four. Agree on the definition before comparing prices.",
         UL(["**Raw:** how much NAND was bought.", "**Usable:** what can really be written after parity, hot spares, metadata and reserve. Usually 20–30% less.", "**Effective:** usable capacity multiplied by an **assumed** data-reduction ratio. This is the easiest step to inflate."]),
         FIG(fig_waterfall(), "One pile of flash. It is 1,475 TB raw; after unit conversion, hot spares, parity and reserve, about 1,075 TiB is usable; multiplied by an assumed reduction ratio, it becomes 2,150 or 4,300.", "Worked example, in TiB. The height of the last two bars depends entirely on the assumed ratio."),
         H("Total cost of ownership: at early-2026 prices, cold data still belongs on disk"),
         TBL(["10 PB of cold data, five years", "All-flash QLC", "Hybrid disk"], [["Assumed reduction ratio", "2:1", "1.3:1"], ["Purchase cost", "US$2.83M", "US$0.77M"], ["Power and space", "~US$0.05M", "~US$0.12M"], ["**Five-year total**", "**US$4.29M**", "**US$1.33M**"], ["Per effective TB", "US$429", "US$133"], ["Random-read ability", "Millions of IOPS", "~58,000 IOPS"]], [36, 32, 32]),
         P("Flash costs about 3.2× as much in total {worked example}; recalculated with the higher disk prices of 3Q26, about 2.7×. Power and space together are less than a tenth of the total, so they cannot close the gap. Flash breaks even only if NAND is cheap **and** the reduction ratio reaches about 4:1. The case for flash should be performance, density and data-center power limits, not “it saves money”."),
         BOX("ask", "“Please quote me a price per **usable** TB, list the reduction ratio separately, and say what kind of data it was measured on.”"),
         src="Atlas Ch 4; assumes QLC at US$302/TB and disk at US$22/TB (1Q 2026); platform and support rates are in the chapter", short="Capacity: raw, usable, effective"),
    Page(1, "Data reduction depends on the data, not the array", "Deduplication and compression can make 1 TB do the work of several. How many is decided mainly by your data.",
         FIG(fig_drr(), "Virtual desktops are almost all alike and can shrink to a twentieth. AI images and encrypted data stay close to 1:1, and nobody’s algorithm can help.", "Databases and VMs: Everpure guidance based on telemetry. Checkpoints: measured in a paper. The rest: engineering estimates."),
         P("There are four common methods: removing runs of zeros and repeated fill; **deduplication**, which stores identical blocks once; **similarity reduction**, which stores only the differences between near-identical blocks; and **compression**. VAST, WEKA and Everpure (DeepReduce) are all betting on the third, one of the few ways left to squeeze anything out of AI data."),
         H("The cheaper quote can cost more"),
         TBL(["Same customer: databases, VMs and AI data mixed", "Vendor X", "Vendor Y"], [["Quote per usable TB", "US$600", "US$450"], ["Advertised ratio → price per effective TB", "5:1 → **US$120**", "3:1 → US$150"], ["Ratio calculated from the real mix of data", "2.54:1", "2.21:1"], ["**Actual price per effective TB (with 20% headroom)**", "US$283", "**US$244**"]], [50, 25, 25]),
         P("In the brochure X is a fifth cheaper; on the real data it costs 16% more {worked example}. In a mixed workload, the data that shrinks least decides the result."),
         P("Most traditional array vendors offer a guarantee: Dell 6:1 (PowerStore Gen 3), NetApp 4:1 (SAN), HPE 4:1. Everpure guarantees effective capacity by workload (//X and //XL only). VAST guarantees no ratio, only better reduction than any commercial system on unencrypted data; WEKA announced a contractual guarantee with NeuralMesh 6, for which no release had been found by 2026-12-23. The fine print is the real price: most cover only “reducible data” and pay out in extra capacity, not money."),
         BOX("warn", "“Total efficiency” is not the reduction ratio. Count thin provisioning and snapshots, and the ratio can double without the data changing at all. Everpure’s own datasheet lists reduction of about 5:1 separately from “total efficiency” of about 10:1."),
         src="Atlas Ch 5, 43; VAST white paper, read 2026-12", short="Data reduction"),
    Page(1, "Each layer of data protection stops one kind of disaster", "Hardware redundancy, snapshots, replication and immutable copies each cover only part of the risk. The layer you leave out decides which accident loses your data.",
         FIG(fig_protect(), "Four disasters, four defenses. Look at the last column: no single layer can protect you alone."),
         FIG(fig_ec(), "Erasure coding cuts data into k pieces and adds m of parity; lose any m, and the data can still be rebuilt. Wider stripes need less extra capacity, but a rebuild has to read more."),
         P("**Rebuild time is becoming the new risk.** Rebuilding a 245 TB SSD onto one hot spare at 1 GB/s takes about 68 hours. Shared among 100 drives, still at 1 GB/s each, it takes about 5.5 hours, and at 4 GB/s each about 1.4 {worked example}. The bigger the drive, the more the whole system has to share the rebuild."),
         P("**Two abbreviations to know.** RPO is how much data you can lose; RTO is how long until you are back in business. Synchronous replication can bring RPO to zero, but every 100 km adds about 1 ms of round trip, so it suits only sites in the same metro area."),
         TBL(["Vendor", "Metro active-active (RPO zero)", "Immutable copies", "Contractual promise"], [["**Everpure**", "ActiveCluster", "SafeMode snapshots", "Evergreen//One recovery SLA (optional add-on)"], ["**NetApp**", "MetroCluster", "Tamperproof snapshots, SnapLock", "Ransomware recovery guarantee"], ["**Dell**", "SRDF/Metro", "Secure Snaps", "Up to US$10M, for backup-vault products only"]], [14, 28, 28, 30]),
         BOX("key", "Ransomware turned storage into a security product. Snapshots that even an administrator cannot delete (SafeMode, at Everpure), plus a recovery promise in the contract, are now part of the sales pitch."),
         src="Atlas Ch 6", short="Data protection in four layers", key="prot"),
    Page(1, "How data reaches the GPU", "The protocol decides which language is spoken; the network decides which road is taken. In an AI cluster, the network is part of the storage system.",
         FIG(fig_gds(), "GPUDirect Storage removes the stop in CPU memory and frees CPU and memory bandwidth. It raises the ceiling of one server; it does not make the storage itself faster."),
         TBL(["Protocol", "In one line", "What to know"], [
             ["NVMe/TCP", "Where enterprise block storage is heading by default", "Ordinary Ethernet is enough; about 20–35 µs more than a local drive"], ["NVMe/RoCE", "Block storage over RDMA", "About 5–15 µs more; needs a well-tuned network; common in AI clusters"], ["Fibre Channel", "The long-established dedicated storage network", "Not dead: sales still grew 6% in 2025"],
             ["NFS / pNFS", "The file protocol of Linux and AI", "pNFS gets the map first, then reads and writes many servers directly, in parallel"], ["S3", "The common language of object storage", "Becoming the default AI data interface; RDMA has closed its performance gap"]], [15, 34, 51]),
         P("**RDMA** is DMA stretched across the whole network: one machine’s network card reads and writes another’s memory without going through the operating system. Ethernet now takes more than two-thirds of sales of switches for AI back-end networks, up from about 20% two years earlier. DPUs such as BlueField move part of the storage software into the network card."),
         P("Supporting GPUDirect is now only **the price of entry**; almost every AI storage vendor claims it. What separates them is bandwidth across the whole cluster, checkpoint performance, and whether they can plug into the inference KV cache."),
         BOX("ex", "Why is it worth the money? At US$2–6 per GPU-hour, each second that 1,024 H100s stand waiting costs about US$0.6–1.8. Storage is only 2.4% of AI infrastructure spending, but it can idle all the rest."),
         src="Atlas Ch 7–11; Ethernet share: Dell’Oro, 2025; share of spending: IDC, 1Q26", short="Protocols and the path to GPUs"),
]
