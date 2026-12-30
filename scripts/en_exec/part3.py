"""Part 3: Everpure: company, technology, products, business model, financials."""
from zh_exec.lib import *


def fig_timeline():
    ev = [(2009, "Founded", "all-flash only", 0), (2012, "FlashArray", "first product ships", 1), (2015, "Evergreen + IPO", "at US$17 a share", 0), (2017, "FlashBlade", "into file and object", 1), (2020, "Buys Portworx", "into Kubernetes", 0), (2024, "Meta design win", "starts to sell IP", 1), (2025, "EXA", "for AI scale", 0), (2026, "Renamed Everpure", "buys 1touch; second\nhyperscaler signs", 1)]
    ys = [e[0] for e in ev]
    X = lambda y: 44 + ys.index(y) * 612 / 7  # even spacing: recent years are too close on a true scale
    o = f'<rect x="{X(2009)}" y="92" width="{X(2015) - X(2009):.0f}" height="8" fill="{BLUE}"/><rect x="{X(2015):.0f}" y="92" width="{X(2024) - X(2015):.0f}" height="8" fill="{AQUA}"/><rect x="{X(2024):.0f}" y="92" width="{X(2026) - X(2024):.0f}" height="8" fill="{ORANGE}"/>'
    for y, a, b, d in ev:
        x = X(y); up = d == 0
        o += L(x, 62 if up else 100, x, 92 if up else 130, "#aab4bf") + f'<circle cx="{x:.0f}" cy="96" r="6" fill="#fff" stroke="{NAVY}" stroke-width="2.4"/>'
        if up:
            o += T(x, 14, str(y), 13, NAVY, "middle", 700) + T(x, 32, a, 12.6, INK, "middle", 600) + T(x, 49, b, 11.4, INK2, "middle")
        else:
            o += T(x, 146, str(y), 13, NAVY, "middle", 700) + T(x, 164, a, 12.6, INK, "middle", 600) + T(x, 181, b, 11.4, INK2, "middle", lh=1.25)
    o += legend([(BLUE, "Phase 1: sell faster boxes"), (AQUA, "Phase 2: sell subscriptions"), (ORANGE, "Phase 3: sell IP and a data platform")], 82, 222, 12)
    return svg(228, o)


def fig_dfm():
    o = T(0, 14, "Commodity SSD array: every drive for itself", 13.8, NAVY, "start", 700) + T(372, 14, "DirectFlash: one brain runs everything", 13.8, NAVY, "start", 700)
    o += B(0, 26, 340, 42, "Array software", "map + garbage collection + spare space (first set)", "meta", 13.2, 11.6)
    for i in range(3):
        x = i * 116
        o += A(x + 54, 68, x + 54, 84) + R(x, 84, 108, 134, "none", 5, fill=SOFT, stroke=RULE) + T(x + 54, 100, f"SSD {i + 1}", 12, INK2, "middle", 600)
        o += B(x + 5, 108, 98, 44, "Controller, DRAM", "second map and GC", "warn", 11.6, 10.6, pad=2) + B(x + 5, 156, 98, 22, "hidden spare flash", "", "warn", 11, rx=3, pad=2) + B(x + 5, 182, 98, 28, "NAND", "", "data", 12, rx=3)
    o += B(372, 26, 340, 60, "Purity: global flash management", "one map, one garbage collector, one pool of spare space; it sees every erase block and places data by how long it will live", "meta", 14, 11.6)
    for i in range(3):
        x = 372 + i * 116
        o += A(x + 54, 86, x + 54, 104) + R(x, 104, 108, 114, "none", 5, fill=SOFT, stroke=RULE) + T(x + 54, 120, f"DFM {i + 1}", 12, INK2, "middle", 600)
        for r in range(3):
            o += B(x + 8, 128 + r * 28, 92, 24, "raw NAND", "", "data", 11.6, rx=3)
    o += L(356, 6, 356, 220, RULE, 1.5)
    return svg(222, o)


def fig_cap():
    x0, y0, w, h, m = 52, 12, 590, 196, 550
    X = lambda y: x0 + (y - 2019) / 8.6 * w; Y = lambda v: y0 + h - h * v / m
    o = ""
    for g in (0, 100, 200, 300, 400, 500):
        o += L(x0, Y(g), x0 + w, Y(g), RULE) + T(x0 - 6, Y(g) + 4, str(g), 11, INK2, "end")
    for y in range(2019, 2028):
        o += T(X(y + .5), y0 + h + 17, str(y), 11.4, INK2, "middle")
    d = [(2019.7, 18.3), (2020.6, 24.7), (2020.9, 49), (2023.45, 75), (2024.9, 150), (2025.8, 300)]
    s = [(2023.5, 61.44), (2024.9, 122.88), (2026.35, 245.76)]
    for pts, c in ((s, "#5a6572"), (d, BLUE)):
        o += f'<polyline fill="none" stroke="{c}" stroke-width="2.4" points="' + " ".join(f"{X(a):.1f},{Y(b):.1f}" for a, b in pts) + '"/>'
        o += "".join(f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="4.6" fill="{c}" stroke="#fff" stroke-width="2"/>' for a, b in pts)
    o += L(X(2026.35), Y(245.76), X(2027.2), Y(512), "#5a6572", 1.8, "5 4") + f'<circle cx="{X(2027.2):.1f}" cy="{Y(512):.1f}" r="4.6" fill="#fff" stroke="#5a6572" stroke-width="2"/>'
    o += T(X(2027.2) - 10, Y(512) + 5, "512 TB (Sandisk roadmap, not shipping)", 12, INK2, "end")
    o += T(X(2025.8) - 10, Y(300) - 6, "DirectFlash Module, 300 TB", 13, "#1b5fae", "end", 700) + T(X(2024.9) - 10, Y(150) - 5, "150 TB", 12, "#1b5fae", "end", 600) + T(X(2023.45) - 8, Y(75) - 7, "75 TB", 12, "#1b5fae", "end", 600)
    o += T(X(2026.35) + 9, Y(245.76) + 12, "Standard SSD,\n245.76 TB", 12.2, INK, "start", 600) + T(X(2024.9) + 9, Y(122.88) + 13, "122.88 TB", 11.8, INK2)
    o += T(x0 - 6, y0 - 1, "TB", 11, INK2, "end")
    return svg(232, o)


def fig_line():
    o = T(162, 14, "FlashArray (dual controller): block, plus file and S3", 12.8, NAVY, "middle", 700) + T(544, 14, "FlashBlade (scale-out): file and object", 12.8, NAVY, "middle", 700)

    def text(x, yc, s):
        ls = wrap(s, 252, 12.2)
        return T(x, yc + 4.2 - (len(ls) - 1) * 7.6, "\n".join(ls), 12.2, INK, lh=1.25)
    L1 = [("//ST", "Ultra-low latency: in-memory databases, logs. Uses commercial SSDs, no data reduction", "warn"), ("//XL", "The largest core databases and virtualized estates", "data"), ("//X", "Mainstream enterprise: core databases and VMs", "data"), ("//C", "QLC for capacity: dev/test, VM capacity", "data"), ("//E", "Replaces disk: backup and second copies", "data")]
    for i, (n, s, k) in enumerate(L1):
        o += B(0, 26 + i * 42, 62, 36, n, "", k, 14.5) + text(72, 44 + i * 42, s)
    L2 = [("//EXA", "GPU clusters: metadata on blades, data on third-party servers", "meta"), ("//S", "Performance tier: AI, analytics, design, fast recovery", "data"), ("//E", "Capacity tier: data lakes, archives, backup stores", "data")]
    for i, (n, s, k) in enumerate(L2):
        o += B(376, 26 + i * 70, 74, 62, n, "", k, 14.5) + text(460, 57 + i * 70, s)
    o += L(356, 4, 356, 236, RULE, 1.5)
    o += A(344, 30, 344, 232, "", GREY, sw=1.4)
    return svg(238, o)


def fig_exa():
    o = B(0, 74, 124, 60, "GPU server", "pNFS built into Linux", "comp", 13.4, 11.6, pad=4)
    o += R(200, 2, 300, 72, "none", 6, fill="#fff7f1", stroke=ORANGE) + T(350, 20, "Metadata core: FlashBlade blades with DFMs", 12.6, INK, "middle", 600)
    for i in range(6): o += B(212 + i * 47, 30, 41, 34, "blade", "", "meta", 11.4, rx=3, pad=2)
    o += R(200, 128, 300, 72, "none", 6, fill="#f4f9ff", stroke=BLUE) + T(350, 146, "Data nodes: third-party NVMe servers", 12.6, INK, "middle", 600)
    for i in range(6): o += B(212 + i * 47, 156, 41, 34, "node", "", "data", 11.4, rx=3, pad=2)
    o += A(124, 90, 200, 44, "", ORANGE, both=True) + N(134, 58, 1, "#c2540f") + T(100, 48, "get the map", 12, "#b4480f", "middle", 600) + A(124, 120, 200, 160, "", BLUE, sw=2.6, both=True) + N(134, 146, 2, "#1b5fae") + T(118, 168, "read and write\ndirect (RDMA)", 12, "#1b5fae", "middle", 600, lh=1.25)
    o += T(530, 14, "Checkpoint writes (GiB/s)", 12.6, INK2, "start", 600)
    o += vbars([[327.6, 877.5]], 540, 34, 160, 140, 950, lambda v: f"{v:g}", [BLUE], ["10 data\nnodes", "30 data\nnodes"], bw=44, size=12.6, lab=12)
    return svg(212, o)


def fig_cash():
    a, b = [600, 72, 72, 219.4, 89.7], [144, 172.8, 207.4, 248.8, 298.6]
    o = vbars([a, b], 50, 26, 420, 160, 650, lambda v: f"{v:.0f}", [BLUE, ORANGE], [f"Year {i}" for i in range(1, 6)], bw=32, grid=[0, 200, 400, 600], size=12, lab=12)
    o += legend([(BLUE, "one-time purchase"), (ORANGE, "storage as a service")], 60, 12, 12) + T(470, 13, "US$ thousand", 11.6, INK2, "end")
    o += T(494, 40, "Five-year total", 13.6, NAVY, "start", 700) + T(494, 62, "Purchase: US$1.05M\nSubscription: US$1.07M", 13.2, INK, lh=1.45)
    o += T(494, 112, "The totals are almost the same.\nWhat differs is when the money is\npaid, and who carries the risk of\nhaving bought too much, or of\nthe equipment going out of date.", 12.6, INK, lh=1.4)
    return svg(212, o)


def fig_stack():
    ls = [("Data Intelligence (formerly 1touch)", "what the data is and who may use it: discover, classify, govern", "meta", "Available since June 2026; just getting started"), ("Portworx · Everpure Cloud", "take data services into Kubernetes and the public cloud", "meta", "Do not depend on Everpure hardware"), ("Fusion · Pure1", "run the whole fleet as one pool: policy, telemetry, automation", "meta", "1,200+ customers use Fusion, about 8% (2026-05)"),
          ("Purity operating system", "the software core of every array, in //FA and //FB versions", "data", "One software family is the strongest selling point"), ("DirectFlash and the arrays", "FlashArray, FlashBlade, EXA", "data", "Where most of the revenue is")]
    o = ""
    for i, (a, b, k, n) in enumerate(ls):
        o += B(0, i * 45, 430, 39, a, b, k, 13.4, 11.6) + T(444, i * 45 + 24, n, 12, INK2)
    o += R(0, 228, 430, 30, "ok", 5) + T(215, 248, "Evergreen subscriptions run through every layer", 13.4, "#006b56", "middle", 600) + T(444, 248, "The business model", 12, INK2)
    return svg(260, o)


def fig_hyper():
    o = B(0, 20, 150, 60, "NAND makers", "Micron, Kioxia and others", "comp", 13.4, 11.6) + B(0, 124, 150, 60, "Everpure", "DirectFlash design, software, some of the parts", "data", 13.4, 11.4, pad=4)
    o += B(290, 68, 170, 72, "Hyperscaler", "buys the NAND itself; an integrator does the assembly", "dark", 14, 11.6) + B(562, 68, 150, 72, "Its own data centers", "mainly replaces SSDs, not yet disk", "comp", 12.8, 11.4)
    o += A(150, 50, 290, 88, "", GREY, sw=2) + T(160, 46, "NAND (on the customer’s books)", 12, INK2) + A(150, 154, 290, 120, "", BLUE, sw=2) + T(236, 160, "IP + software + support", 12, "#1b5fae", "middle", 600) + A(460, 104, 562, 104, "deploys", NAVY, sw=2, size=12)
    o += A(330, 140, 330, 206, "", "#00997b", sw=2) + L(330, 206, 75, 206, "#00997b", 2) + A(75, 206, 75, 184, "", "#00997b", sw=2) + T(340, 202, "License fees and royalties, booked as product revenue", 12.4, "#006b56", "start", 600)
    return svg(214, o)


def fig_rev():
    v = [.44, .73, 1.02, 1.36, 1.64, 1.68, 2.18, 2.75, 2.83, 3.17, 3.66, 5.2]
    lb = [f"FY{y}" for y in range(16, 27)] + ["FY27\nguidance"]
    cols = [[BLUE] * 11 + ["#a9c9f2"]]
    return svg(216, T(0, 12, "Annual revenue (US$ billion; fiscal years end around the end of January)", 12.6, INK2, "start", 600), vbars([v], 10, 34, 700, 142, 5.4, lambda x: f"{x:.2f}".rstrip("0") if x != 5.2 else "5.2", cols, lb, bw=34, size=12.4, lab=12))


def fig_mix():
    o = T(0, 12, "Revenue mix (US$ billion)", 12.6, INK2, "start", 600)
    o += vbars([[1.79, 1.62, 1.70, 1.97, 2.21], [.96, 1.21, 1.47, 1.69, 1.49]], 6, 46, 330, 122, 4.0, lambda x: f"{x:.2f}", [BLUE, ORANGE], ["FY23", "FY24", "FY25", "FY26", "FY27, first\n3 quarters"], bw=38, stacked=True, size=12.2, lab=12) + legend([(BLUE, "product"), (ORANGE, "subscription")], 176, 13, 12)
    o += T(376, 12, "Subscription ARR (US$ billion, end of period)", 12.6, INK2, "start", 600)
    o += vbars([[1.10, 1.37, 1.66, 1.92, 2.20]], 380, 46, 326, 122, 2.45, lambda x: f"{x:.2f}", [ORANGE], ["FY23", "FY24", "FY25", "FY26", "Q3 FY27"], bw=38, size=12.2, lab=12)
    return svg(206, o)


def fig_gm():
    x0, y0, w, h = 40, 34, 292, 130
    q = ["Q3 FY26", "Q4 FY26", "Q1 FY27", "Q2 FY27", "Q3 FY27"]
    X = lambda i: x0 + 22 + i * (w - 44) / 4; Y = lambda v: y0 + h - h * (v - 62) / 16
    o = T(0, 12, "Gross margin, non-GAAP (%)", 12.6, INK2, "start", 600)
    for g in (65, 70, 75):
        o += L(x0, Y(g), x0 + w, Y(g), RULE) + T(x0 - 6, Y(g) + 4, str(g), 11, INK2, "end")
    o += f'<rect x="{x0}" y="{Y(70):.1f}" width="{w}" height="{Y(65) - Y(70):.1f}" fill="#e3effc" opacity=".6"/>'
    p, s = [72.9, 67.3, 65.5, 66.2, 67.3], [None, None, 75.6, 74.9, 72.6]
    for v, c in ((p, BLUE), (s, ORANGE)):
        pts = [(X(i), Y(a), a) for i, a in enumerate(v) if a]
        o += f'<polyline fill="none" stroke="{c}" stroke-width="2.4" points="' + " ".join(f"{a:.1f},{b:.1f}" for a, b, _ in pts) + '"/>'
        for a, b, val in pts:
            up = not (c == BLUE and val in (65.5, 66.2))
            o += f'<circle cx="{a:.1f}" cy="{b:.1f}" r="4.4" fill="{c}" stroke="#fff" stroke-width="2"/>' + T(a, b - 9 if up else b + 18, f"{val:g}", 12, INK, "middle", 600)
    o += "".join(T(X(i), y0 + h + 17, a, 11.4, INK2, "middle") for i, a in enumerate(q)) + legend([(BLUE, "product"), (ORANGE, "subscription")], 184, 13, 12)
    o += T(380, 12, "Cash flow and inventory (US$ million)", 12.6, INK2, "start", 600)
    rows = [("Q2 FY27 free cash flow", -238), ("Q3 FY27 free cash flow", 264.8), ("Inventory, end of Q3", 379.5), ("Inventory, end of FY26", 75.9)]
    zx = 580
    for i, (n, v) in enumerate(rows):
        y = 34 + i * 32
        ww = abs(v) * .24
        o += T(378, y + 14, n, 12.2, INK) + (f'<rect x="{zx - ww:.1f}" y="{y}" width="{ww:.1f}" height="19" fill="{RED}"/>' if v < 0 else f'<path d="{bar_path(zx, y, ww, 19)}" fill="{BLUE if i < 2 else GREY}"/>')
        o += T(zx + (ww + 6 if v > 0 else 6), y + 14, f"{v:+,.0f}" if i < 2 else f"{v:,.0f}", 12.2, INK, "start", 600)
    o += L(zx, 28, zx, 158, "#aab4bf") + T(378, 180, "FY27 guidance for full-year free cash flow: 600–800", 12.2, INK2)
    return svg(190, o)


PAGES = [
    Page(3, "Everpure: seventeen years, three acts", "First it sold faster boxes, then subscriptions; now it wants to sell IP and a data platform. The first two worked. The third is still proving itself.",
         FIG(fig_timeline(), "From Pure Storage to Everpure. The ticker was PSTG until it changed to P on April 17, 2026."),
         TILES([("US$3.66B", "FY26 revenue", "US$0.44B in FY16; ~24% CAGR"), ("14,500+", "customers", "at the end of FY26"), ("~US$0.6B", "spent on acquisitions so far", "four deals, all capability tuck-ins"), ("S&P 500", "joined in September 2026", "")]),
         TBL(["Acquisition", "Date", "Price", "What it bought", "What became of it"], [["StorReduce", "2018", "US$20.5M", "Cloud-native deduplication", "Became a backup appliance, later quietly withdrawn"], ["Compuverde", "2019", "~US$64M", "A file-system team", "Basis of FlashArray’s native file services"], ["**Portworx**", "2020", "US$353M, plus retention incentives", "Data services for Kubernetes", "Still selling; VM migration offers a new opening"], ["**1touch**", "2026", "US$125M in cash", "Data discovery and classification", "Renamed Data Intelligence; just launched"]], [14, 8, 21, 24, 33]),
         P("**How should you read this record?** For a company with US$3.7B of revenue, it is very restrained: small deals that buy technology and teams, paid for out of free cash flow, and never an installed base. Everpure has also never bought anyone else’s array operating system. Everything revolves around one Purity software family (in //FA and //FB versions), and that is why the products are simple and cheap to support. Any idea of a large deal must first answer one question: would it break this?"),
         P("**The new name is a claim, not yet a result.** It is meant to say “data management company”, but revenue still comes mainly from arrays and the subscriptions that go with them."),
         BOX("ask", "“Which deal did the platform win that we would have lost with an array alone?”"),
         src="Atlas Ch 25; Everpure 10-K FY2026 and 10-Q; Q1 FY27 results materials", short="Everpure: seventeen years", key="co"),
    Page(3, "DirectFlash: taking the brain out of the SSD", "This is Everpure’s core technology, and the shared root of its margins, its density and its hyperscale business.",
         FIG(fig_dfm(), "The red parts on the left are duplicated work: every SSD has its own map, garbage collection and hidden spare space, and none knows about the others. The modules on the right keep only one lean controller; all that work goes to Purity and is done once."),
         TBL(["", "Commodity SSD array", "DirectFlash", "Why it matters"], [["Map memory", "About 1 GB per TB at 4 KB granularity; high-capacity QLC uses coarser units, down to about 0.12 GB", "None on the module", "Saves memory, and avoids the slower small writes that coarse units cause"], ["Spare flash", "15–37% hidden in every drive", "One pool for the whole system", "The same NAND yields more capacity to sell"], ["Garbage collection", "Two layers, each on its own", "One layer, placing data by lifetime", "One less round of writes; QLC lasts longer and latency is steadier"], ["Handling failures", "Firmware in the drive deals with bad blocks, unseen by the array; a failed drive is replaced whole", "Sees the health of every block and moves data early", "Fewer sudden failures"], ["Qualifying new NAND", "The SSD maker’s job", "Everpure’s own job", "The price: engineering effort and time"]], [14, 31, 23, 32], "small"),
         P("**Purity itself** is a log-structured operating system that works like a database. It never overwrites in place; every write is appended at the end. Data is deduplicated and compressed before it reaches flash (on FlashArray), and all the mappings are kept in one key-value store. By nature it only makes large sequential writes, which is exactly how QLC likes to be written."),
         BOX("semi", "Think of the storage controller as a memory controller. In the 1990s it sat in the motherboard’s northbridge; later it was pulled into the CPU, because the processor knows best which data comes next. DirectFlash does the same thing: it pulls the flash controller into the layer that knows the data best."),
         BOX("warn", "“Everpure uses DirectFlash everywhere” is wrong. FlashArray//ST and EXA’s data nodes use commercial SSDs."),
         src="Atlas Ch 3, 26", short="DirectFlash: no brain on board", key="dfm"),
    Page(3, "A two-sided moat: bigger modules, more NAND risk", "Controlling flash management brings a lead in density and IP that can be licensed. It also means qualifying the NAND and securing the supply yourself.",
         FIG(fig_cap(), "Capacity of a single module. DirectFlash is about 22% larger than the largest standard SSD shipping, but standard SSDs are catching up fast, and the 2027 roadmap already shows 512 TB.", "300 TB module: the 10-K says it was released in 2025, but no list of supported arrays was found. Dates are approximate."),
         COLS(H("The moat has four layers") + UL(["**Global flash-management software:** more than ten years of engineering, and the hardest part to copy.", "**Module design:** one lean controller, with no drive-level FTL and no large map memory.", "**Knowing how to qualify NAND:** products from Micron, Kioxia and others are already qualified.", "**Supply relationships:** long-term work with several NAND makers."]),
              H("Three real threats") + UL(["**Standard FDP SSDs:** the host tells the SSD how to place data. That cuts write amplification without new hardware, to nearly 1 when used well.", "**Hyperscalers learning to do it themselves:** licensing is also teaching.", "**NAND suppliers are rivals too:** the companies that sell you NAND also sell finished SSDs."])),
         P("**Is bigger always better?** Not necessarily. When a 300 TB module fails, hundreds of TB have to be rebuilt: at 80% full and 10 GB/s, about 6.7 hours {worked example}. What becomes scarce is rebuild time, power and NAND supply; slots are not the problem."),
         BOX("semi", "Everpure is like a fabless system company. It buys “wafers” (raw NAND), designs its own modules and sets itself apart in software. It enjoys the flexibility of being fabless and shares its weak point: in a shortage, it waits in line behind those who own fabs."),
         BOX("ask", "“If FDP SSDs also bring write amplification close to 1, which advantages of DirectFlash will customers still pay for?”"),
         src="Atlas Ch 12, 26, 53; Micron, 2026-05-05; Blocks & Files, 2025-08, 2026-08", short="Two sides of the moat", key="moat"),
    Page(3, "The product line: two families, one flash strategy", "Two things to remember. FlashArray is dual-controller and FlashBlade is scale-out. The letters after the slashes stand for a choice between performance and capacity.",
         FIG(fig_line(), "Within each family, performance is at the top and capacity at the bottom. Orange and red mark the two special cases that do not rely entirely on DirectFlash."),
         TBL(["Product", "Usual rivals", "Everpure’s argument", "Where the rival is truly strong"], [["FlashArray//X, //C", "NetApp, Dell PowerStore", "High density, upgrades in place, one system for block, file and S3", "NetApp has deeper file features and a larger installed base"], ["FlashArray//XL", "Dell PowerMax, Hitachi VSP", "Simple to run, high reduction ratio", "Mainframe connections and decades of multi-site replication"], ["//E series", "Disk and hybrid arrays", "Power, floor space, fewer drive swaps", "Disk is still much cheaper per TB to buy"], ["FlashBlade//S", "Dell PowerScale, VAST", "//S500 is on every level of NVIDIA’s list (NCP for HGX designs only)", "PowerScale’s installed base; VAST’s global reduction and database"], ["FlashBlade//EXA", "VAST, WEKA, DDN", "Standard client, published benchmark results", "Large references, higher certification, available in the cloud"]], [17, 20, 32, 31], "small"),
         TBL(["At a glance", "FlashArray", "FlashBlade"], [["Architecture", "Two controllers sharing one set of flash", "Many blades forming a cluster"], ["How it grows", "Swap in stronger controllers, add flash", "Add blades, add chassis"], ["Good at", "Low-latency block storage", "Highly parallel file and object"], ["Operating system", "Purity//FA", "Purity//FB"]], [20, 40, 40], "small"),
         P("**The number after R** (R4, R5) is the controller generation; customers can move up in place. With **effective capacity**, watch the assumed reduction ratio: //XL’s maximum of 7.4 PB is effective, not raw."),
         BOX("key", "When a product comes up, classify it first. Is it defending the core business (//X, //XL), taking ground from disk (//E, //C) or fighting the new AI battle (//S, //EXA)? The customers, the rivals and the logic of profit are different in each."),
         src="Atlas Ch 27, 60", short="FlashArray and FlashBlade", key="line"),
    Page(3, "FlashBlade//EXA: an AI bet on direct, parallel access", "Launched in 2025 for large GPU clusters. Its results are impressive, but it still lacks large references and higher certification.",
         FIG(fig_exa(), "Left: the client first asks the metadata core for a map, then goes direct to the data nodes. Right: going from 10 to 30 data nodes raised write bandwidth 2.7×, a scaling efficiency of about 89%.", "MLPerf Storage v3.0, September 2026; the average of two runs."),
         TILES([("877.5", "GiB/s of checkpoint writes", "first among entrants, about 942 GB/s"), ("1,623", "GiB/s of KV-cache reads", "the better of two runs; the other was 1,191"), ("≤256", "GPUs, the certified ceiling", "NVIDIA Foundation level"), ("0", "public references of 10,000 GPUs", "as of 2026-12-23")]),
         COLS(H("Where it is strong") + UL(["It uses the client built into Linux; nothing to install on the GPU servers.", "Its results are peer-reviewed, and the configurations are public.", "The metadata core inherits mature Purity software.", "Customers can buy the data nodes themselves, so supply is flexible."]),
              H("What is still missing") + UL(["Certification has to be earned in order: Enterprise first, then NCP.", "The data nodes are third-party servers, not DirectFlash; the planned in-house node has not been seen shipping.", "Multi-tenancy arrived only in June 2026.", "There is no public-cloud version, and S3 over RDMA still has early limits."])),
         P("**How to quote the results fairly.** “In MLPerf Storage v3.0, in September 2026, EXA ranked first among the entrants in checkpoint writes and KV-cache reads. VAST, WEKA and DDN did not take part in that round, and EXA submitted no training results.” Leave out the second half and someone will call you on it."),
         BOX("ask", "“How much of the pipeline is stuck on the certification level, and how much on our own data node? In which quarter should each one clear?”"),
         src="Atlas Ch 27, 37, 45; MLCommons v3.0 raw files; NVIDIA certified list, read 2026-12", short="FlashBlade//EXA: the AI bet", key="exa"),
    Page(3, "Evergreen: architecture turned into a business model", "Traditional arrays are torn out and replaced every three to five years. Evergreen sells a subscription to an architecture that keeps being renewed. No part of Everpure is harder to imitate.",
         FIG(fig_cash(), "Five years of cash flow for the same customer. A purchase concentrates payment in year 1 and in the year of expansion; a subscription rises smoothly with use.", "Worked example: use starts at 1 PB and grows 20% a year."),
         TBL(["Tier", "Who owns the hardware", "What the customer pays", "What Everpure promises {company-stated}"], [["//Forever", "Customer", "Buys the array, then pays an annual fee", "Controllers are refreshed at contract renewal, without downtime; capacity once bought is never bought again"], ["//Flex", "Customer", "Pays for actual use", "Capacity can be shared among several systems"], ["**//One**", "Everpure", "A service fee by usage, with a minimum commitment", "Up to ten guarantees, including 99.9999% availability, a 25% buffer and energy efficiency"]], [11, 20, 27, 42], "small"),
         H("Why it is hard for rivals to follow"),
         P("Contract terms are easy to copy; the architecture is not. Controllers can be replaced in place because **they never hold the only copy of any data**; all the state is in flash and NVRAM. Without that, a subscription is just an installment plan for replacing the whole machine. By 2022 the company had done more than 10,000 upgrades without downtime for more than 3,000 customers {company-stated}.\n**In fairness,** NetApp and Dell have largely caught up on contract terms, and both can also replace controllers without moving data (page @@pl_swap@@). Everpure’s advantage is the stateless architecture and ten years of keeping the promise {atlas judgment}."),
         H("What it does to the financial statements"),
         UL(["Selling a box books most of the revenue in that year; selling //One spreads it over several. A rising share of subscriptions **holds down** growth now and lifts ARR and RPO.", "In //One the hardware belongs to Everpure and the price is fixed by contract. **It absorbs any rise in NAND prices**, and gains when they fall.", "Net dollar retention fell from 117% to 113% (FY26), partly because contracts got longer."]),
         BOX("ask", "“How much extra hardware does //One’s 25% buffer really take? If reduction falls short, who pays?”"),
         src="Atlas Ch 23, 28, 29; Everpure 10-K FY2026", short="Evergreen: the subscription", key="eg"),
    Page(3, "The platform: from selling arrays to managing data", "Fusion, Portworx and Data Intelligence all have to answer the same question: once hardware becomes much the same, why would the customer stay?",
         FIG(fig_stack(), "The higher the layer, the less it depends on Everpure’s own hardware, and the less familiar the ground: the buyer is no longer the storage administrator but the platform engineer, the chief data officer and the chief information security officer."),
         UL(["**Fusion and Pure1** treat dozens or hundreds of arrays as one pool and apply policies automatically through “presets”. The real stickiness is in the automation scripts customers write against them, which are far harder to replace than an array.", "**Portworx** provides storage for containers. VMware’s price rises gave it a second wind, because some companies want to move virtual machines into Kubernetes; more than 100,000 VM volumes already run on it {company-stated}.", "**Everpure Cloud** runs the same software on AWS and Azure, mainly for hybrid cloud and disaster recovery; its coverage is narrower than NetApp’s.", "**Data Intelligence** finds out what is in the data and who may use it. A storage vendor’s advantage is that it sees every write."]),
         H("Does the story hold? The case on each side"),
         TBL(["For", "Against"], [["The array sits in the write path, so data can be classified as soon as it lands, with no weekly crawl", "Data-catalog and security vendors can see storage from **every** vendor, not just one"], ["More than ten thousand existing customers, to whom it can be sold at renewal", "The buyers are unfamiliar departments, and the sales force has to learn again"], ["AI agents need to know which data can be trusted and used, so the need is real", "Dell, NetApp, HPE and VAST are all telling the same story"]], [50, 50]),
         P("The company’s outlook: by FY30 these newer businesses, including EXA and hyperscale, will make up about 20% of revenue. Revenue from software alone is not disclosed today."),
         BOX("ask", "“What share of Data Intelligence orders covers data on storage that is **not** Everpure’s?” That share decides whether it is a platform or an accessory."),
         src="Atlas Ch 22, 28, 39; Everpure, 2026-05-27, 2026-09-23", short="Platform: Fusion, Portworx", key="plat"),
    Page(3, "Hyperscale: licensing the design, not selling boxes", "When the giants build at scale they do not buy finished arrays, but they will pay a license fee for flash management. This business has high margins, ties up no NAND, and is the least transparent of all.",
         FIG(fig_hyper(), "In the hyperscale model, NAND never passes through Everpure’s books. That is why revenue per EB is low and gross margin is high."),
         TBL(["What is public", "What is not"], [["First customer: Meta, with more than 2 EB deployed in FY26 (the plan was 1–2 EB)", "The dollar revenue of this business"], ["A second top-five hyperscaler, signed in August 2026, with shipments expected around the middle of 2027", "The customer’s name; the announcement warns that it may not buy the volumes envisaged"], ["Gross margin of 75–85% {company-stated}; sales “increased substantially” in Q3 FY27", "Whether it is priced per EB or per module; the length of the contracts"], ["Revenue from the newer businesses will be disclosed, combined, once at the end of each fiscal year", "Separate quarterly figures"]], [54, 46]),
         BOX("ex", "How fast can it lift margins? Suppose it is 5% of revenue at an 85% margin and the rest earns 69.9%: the blended gross margin rises by only about 0.8 points. At 10% of revenue, it rises by about 1.5 {worked example}. The effect shows only once its share is in double digits."),
         P("**Its strategic value is greater than its revenue today.** It proves that DirectFlash is IP that can be sold separately from a box, and it lets Everpure take part in hyperscale construction without supplying any NAND. No other array vendor has publicly done this so far."),
         P("**The risks are clear as well.** There are only two customers, and the pace of their construction decides how revenue swings. They are capable of learning the software and taking the work back in-house. For now it mainly replaces SSDs; the large market, replacing disk, has not opened. Meta’s latest cluster, Prometheus, still keeps disk as its source of truth."),
         BOX("semi", "This is the Arm model: license the design, charge by volume, and let customers find their own manufacturers. The benefit is being asset-light. The difficulty is the same as well: the largest customers are often also the ones most able to go around you."),
         src="Atlas Ch 26, 29, 36; Everpure, 2026-08-10, 2026-11-18; Blocks & Files, 2025-12-03", short="Hyperscale: licensing the design", key="hyper"),
    Page(3, "Financials (1): where the growth comes from", "Revenue growth jumped from 16% in FY26 to about 42% in the FY27 guidance. The growth is real, but price, share and one-off effects have to be told apart.",
         FIG(fig_rev(), "More than a decade of revenue. FY27 guidance of US$5.20–5.21B has been raised three times during the year; it started at US$4.3–4.4B."),
         FIG(fig_mix(), "Left: product revenue has taken the lead again in FY27, and subscriptions fell to 40% of revenue in the first three quarters. Right: subscription ARR has grown about 20% a year compounded; in FY26 it slowed to 16%."),
         H("Three readings, each with some truth"),
         TBL(["View", "Evidence"], [["**Price drove it**", "Everpure says it raised prices by about 70% on average from January to April 2026 and lowered them on most models from November; IDC says customers spent more in 2Q26 and got less capacity"], ["**Demand came early**", "IDC says some buyers in 3Q26 ordered ahead of price rises; part of the growth may be borrowed from the future"], ["**Share went up**", "Share of external storage rose from 7.9% to 8.8% in a year; but IBM, HPE and NetApp grew faster in the same period"]], [18, 82], "small"),
         P("**A common misreading:** “Subscriptions are a smaller share, so recurring revenue is getting weaker.” In fact subscription revenue still grew 19% in Q3; product simply grew 77%."),
         P("The company’s preliminary outlook for FY28 is revenue of US$7.0–7.3B, growth of about 34–40% over the raised FY27 guidance {derived}."),
         BOX("ask", "“How much of this year’s growth is price, how much is volume and how much is hyperscale? When NAND prices fall back, which part will stay?”"),
         src="Atlas Ch 25, 29, 40; Everpure 10-K and Q3 FY27 press release, 2026-11-18; IDC, 2026-09-10, 2026-12-10", short="Financials (1): growth", key="fin1"),
    Page(3, "Financials (2): margins, cash, the 2028 commitment", "The NAND cycle shows up in gross margin, inventory and purchase commitments all at once. The item most worth asking about is the US$5.8–6.7B.",
         FIG(fig_gm(), "Left: product gross margin has bottomed out and is recovering, while subscription gross margin slips each quarter; the pale blue band is the company’s long-term range for product, 65–70%. Right: stocking up first used cash, then cash flow turned positive again.", "Royalties helped the 72.9% of Q3 FY26. Subscription gross margin is shown from Q1 FY27."),
         H("The purchase commitment for 2028"),
         P("In Q3 FY27 Everpure signed an agreement that commits it to **buying US$5.8–6.7B of components in calendar 2028**, more than all the revenue guided for FY27. There is also about US$1.1B up to the end of 2027. The company expects its contract manufacturers to buy nearly all of it, but it has to make up any shortfall."),
         TBL(["If, in 2028…", "the commitment means"], [["Supply is still tight (the view of Micron and HPE; IDC says only that relief is unlikely before 2028)", "A scarce ability to deliver on time, which can be turned into market share"], ["Prices fall sharply (TrendForce forecasts that declines start in 2027)", "It may have paid too much and bought too much; inventory write-downs and pressure on margins"], ["Demand is lower than expected", "A volume that must be absorbed, whatever the price"]], [48, 52]),
         BOX("warn", "Do not say “Everpure prepaid for its NAND”. The 10-Q shows that true prepayments are only about US$81M. What swelled on the balance sheet is mainly money that contract manufacturers owe it for components."),
         P("**Management’s choice.** Since November it has lowered average selling prices on most models, and it is deliberately holding core product gross margin at the low end of its 65–70% range, giving up profit for share."),
         BOX("ask", "“In the 2028 commitment, are prices fixed or do they follow the market? If we use only 70% of it, what happens to the rest?”"),
         src="Atlas Ch 26, 29, 48; Everpure 10-Q, 2026-12-09 (Notes 5, 8); Q3 FY27 prepared remarks, 2026-11-18", short="Financials (2): margins, cash", key="fin2"),
]
