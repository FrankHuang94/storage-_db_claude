"""Opening pages: cover, how to use + contents, ten conclusions, one-page map, ten numbers."""
from zh_exec.lib import *


def cover():
    rows = [("AI data platform and agents", .16), ("Data management", .2), ("Control plane", .24), ("KV cache", .28), ("File · object · parallel", .34), ("Array software   Purity", 1), ("Flash management   DirectFlash", 1), ("NAND media", .4)]
    s, y = "", 0
    for t, o in rows:
        hot = o == 1
        s += f'<rect x="0" y="{y}" width="712" height="44" fill="{"#257de0" if hot else "#ffffff"}" opacity="{1 if hot else o * .32:.2f}"/>'
        s += T(18, y + 28, t, 17, "#ffffff", "start", 700 if hot else 400)
        y += 48
    return (f'<div style="padding:34mm 20mm 0"><div style="font-size:11.5pt;color:#a9c4dc;font-weight:500">EVERPURE TECH ATLAS · EXECUTIVE OVERVIEW</div>'
            f'<div style="font-size:37pt;line-height:1.16;font-weight:700;margin-top:7mm">Everpure<br>and AI storage</div>'
            f'<div style="font-size:15pt;line-height:1.5;margin-top:6mm;color:#dbe7f1">Storage technology, Everpure’s moat, its competitors and what it all<br>means for strategy, in about seventy pages and fourteen drawings</div>'
            f'<div style="margin-top:20mm;width:170mm">{svg(y, s)}</div>'
            f'<div style="font-size:9.4pt;color:#a9c4dc;margin-top:3.5mm">The eight layers of the storage value stack. The two highlighted layers, array software and flash management, are the core Everpure truly owns.</div>'
            f'<div style="position:absolute;bottom:17mm;left:20mm;right:20mm;font-size:9.4pt;line-height:1.55;color:#a9c4dc;border-top:.25mm solid #3c6485;padding-top:3.5mm">'
            f'Content as of December 23, 2026, from public information only. Everpure was Pure Storage until February 2026 and trades as NYSE: P (formerly PSTG).<br>'
            f'Condensed from the 62 chapters of the Everpure Tech Atlas; each page footer names its chapters and main sources. Not investment advice.</div></div>')


def fig_map():
    o = ""
    rows = [
        ("Workloads", "who uses storage", ["Databases, VMs", "Backup, archive", "AI training", "Inference, agents"], "comp", "Buyers are organized by workload,\nnot by technology"),
        ("Data services", "manage and understand", ["Fleet management", "Catalog, governance", "Vector search, RAG"], "meta", "Fusion, Pure1, Portworx and Data\nIntelligence (early stage)"),
        ("Architecture", "where the state lives", ["Dual controller", "Shared nothing", "DASE", "Parallel file", "Object", "SDS / HCI"], "data", "FlashArray, FlashBlade, EXA; of the\nsix designs, only DASE is missing"),
        ("Protocols, network", "how the data travels", ["Block", "File", "Object (S3)", "Ethernet, RDMA", "GPU direct"], "comp", "Follows industry standards, pulled\nalong by NVIDIA’s reference designs"),
        ("Devices", "who manages the flash", ["Standard SSD: each drive manages itself", "Raw-NAND module: the system manages all"], "data", "DirectFlash, designed in-house:\nits most distinctive asset"),
        ("Media", "where the bits sit", ["NAND flash", "Hard disk", "Tape"], "comp", "Buys NAND and owns no fab;\nexposed to the price cycle"),
    ]
    y = 26
    o += T(122, 14, "The whole field", 12.5, INK2, "start", 600) + T(526, 14, "Where Everpure stands", 12.5, BLUE, "start", 600)
    for i, (a, b, items, k, e) in enumerate(rows):
        h = 58
        o += T(0, y + 22, a, 13.2, NAVY, "start", 700) + T(0, y + 39, b, 11, INK2)
        x0, wtot = 122, 390
        n = len(items); ww = (wtot - 6 * (n - 1)) / n
        for j, it in enumerate(items):
            o += B(round(x0 + j * (ww + 6), 1), y, round(ww, 1), h - 10, it, "", k, 12.4 if n < 5 else 11.6, pad=4)
        o += T(526, y + 18, e, 11.6, INK, lh=1.4)
        o += L(0, y + h - 3, 712, y + h - 3, RULE) if i < len(rows) - 1 else ""
        y += h + 5
    y += 6
    o += T(0, y + 16, "Three outside\nforces", 13.2, NAVY, "start", 700, lh=1.25)
    fw = (590 - 16) / 3
    for j, (t, s) in enumerate([("NVIDIA", "Certification and reference designs decide who gets into AI deals"), ("Hyperscalers", "Build their own storage; buy only components and IP"), ("NAND makers", "Their price cycle drives array vendors’ margins and cash")]):
        o += B(round(122 + j * (fw + 8), 1), y - 8, round(fw, 1), 54, t, s, "warn", 12.5, 11)
    return svg(y + 50, o)


PAGES = [
    Page(0, "Cover", "", cover(), cls="cover"),
    Page(0, "How to use this overview", "",
         COLS(P("Written for a reader who knows chips, NAND basics, data-center economics and deals, but not storage systems. You will not learn to build anything. You will be able to **explain a mechanism on a whiteboard, name the trade-offs and ask good questions**.") +
              P("Each page title is its conclusion; the footer gives the source. The fourteen **drawings** show the mechanisms that words explain badly, and mark what is documented, what is simplified and what is inferred."),
              TBL(["Time", "What to read"], [["10 minutes", "Pages @@ten@@–@@nums@@: ten sentences, one map, ten numbers"], ["1 hour", "Add Parts 2 and 3: architecture and Everpure"], ["Half a day", "Read it all, then test yourself on pages @@dont@@–@@glos@@"], ["The night before", "Pages @@ask@@–@@dont@@: questions to ask, things not to say"]], [26, 74]), "1.05fr 1fr"),
         P("**Number labels.** {company-stated} comes from the vendor and is not independently verified; {reported by press} comes from the media; {worked example} is calculated from stated assumptions; {atlas judgment} is analysis. {derived} means calculated from public figures, and {illustrative} is for explanation only. For numbers without a label, see the page footer; order-of-magnitude ranges are the atlas’s own estimates. When you quote a number, quote its date and label too."),
         '<div class="tgs">%%TOC%%</div>', src="Atlas Ch 0.1", cls="toc"),
    Page(0, "If you remember only ten sentences", "The conclusions of the whole document. Each later part explains two or three of them.",
         OL([
             "**Storage design hides a cliff.** Memory answers in about 100 nanoseconds and flash in about 100 microseconds, a gap of roughly 1,000×. Caches, logs and parallelism all exist so that applications never feel the drop.",
             "**Every architecture debate comes down to one question: where do the data and metadata live, and who owns them?** There are six mainstream architectures. Each has its home turf, and each has a wall it cannot scale past.",
             "**What is truly distinctive about Everpure is flash management.** One global software layer manages raw NAND directly; everyone else lets each SSD manage itself. The result is larger modules, less waste and IP that can be licensed on its own.",
             "**Evergreen turned the architecture into a business model.** Controllers can be replaced in place because they never hold the only copy of any data, and that is what makes it safe to sell a subscription to perpetual upgrades. Subscription ARR has reached US$2.2B.",
             "**Arrays are still most of the revenue.** Q3 FY27 revenue was US$1.46B, up 51%, with product up 77%. Hyperscale licensing has high margins, but the company does not disclose the revenue.",
             "**“AI storage” is at least eight workloads.** What really strains storage is saving and restoring checkpoints, and the KV cache in inference. Reading training text is light work.",
             "**NVIDIA is the gatekeeper of AI deals.** A product that is not on its certified list often cannot get through the door. FlashBlade//EXA so far has only the entry-level certification, for up to 256 GPUs.",
             "**There are two kinds of rival.** VAST, WEKA and DDN hold the customers with the largest GPU clusters. Dell, NetApp and HPE defend the enterprise with installed base, channel and bundling.",
             "**The NAND cycle is the variable everyone shares.** Compounded forecasts put contract prices at about 4.4× their level a year and a half earlier. Whether they fall back in 2027 is disputed. Everpure has committed to buy US$5.8–6.7B of components in 2028.",
             "**Value is moving to both ends.** Up, to data catalogs and governance; down, to networks and DPUs. The “storage box” in the middle has to prove it will not become a commodity.",
         ], "ten"),
         BOX("key", "If you can explain sentences 2, 3 and 7 clearly, you can hold a good conversation with a product manager or an engineering lead."),
         key="ten", src="Synthesis of all chapters. Financials: Everpure Q3 FY27 press release, 2026-11-18; 10-Q, 2026-12-09"),
    Page(0, "The whole field on one page", "Read it from the bottom up, as a stack. Everpure is unusual in going very low (it manages its own flash) and very wide (two array families plus a subscription).",
         FIG(fig_map(), "Blue is data and flash, orange is metadata and control, gray is workloads and networks, red is outside forces. The figures that follow use the same colors."),
         H("Three ways to read this map"),
         UL(["**From the bottom up, for the technology:** each extra layer a request passes through adds latency; each extra layer a vendor controls adds margin.", "**From left to right, for the competition:** VAST is climbing up from the architecture layer, NVIDIA is pushing up from the network layer, and the cloud providers have built the whole stack themselves.", "**Down the right-hand side, for Everpure:** the bottom three layers are the most solid; the top two have only just begun."]),
         BOX("semi", "Everpure’s approach is like pulling the memory controller into your own chip. It does not buy finished SSDs with controllers inside; it buys NAND and writes the scheduling itself. It gains global optimization. The price is qualifying every NAND generation itself and carrying the supply risk."),
         src="Atlas Ch 0.2, 13, 54"),
    Page(0, "Ten numbers to know by heart", "Every number carries a date. Numbers with different definitions cannot be compared directly, least of all a private company’s commitments or ARR with a public company’s revenue.",
         TBL(["Number", "What it is", "Why it matters", "Source"], [
             ["**US$1.46B**, +51%", "Everpure Q3 FY27 revenue (quarter ended 2026-11-01)", "Product +77%, subscription +19%; FY27 guidance US$5.20–5.21B, about +42%", "Company, 2026-11-18"],
             ["**US$2.2B / 4.2B**", "Subscription ARR / contracted revenue not yet recognized (RPO)", "Up 20% / 44% year over year. ARR is the recurring base; RPO is business already signed", "Company, 2026-11-18"],
             ["**67.3% / 72.6%**", "Product / subscription gross margin (non-GAAP)", "NAND costs and pricing strategy show up directly here", "Company, 2026-11-18"],
             ["**8.8%, No. 4**", "Share of external enterprise storage, 3Q26", "7.9% a year earlier; Dell leads with 23.9%", "IDC, 2026-12-10"],
             ["**300 TB**", "Largest DirectFlash Module", "The largest standard SSD shipping is 245.76 TB", "10-K FY26; Micron, 2026-05"],
             ["**877.5 GiB/s**", "EXA checkpoint writes, MLPerf Storage v3.0", "First among the entrants; VAST, WEKA and DDN did not take part", "MLCommons, 2026-09"],
             ["**≤256 GPUs**", "EXA’s level on NVIDIA’s certified list", "Foundation, the entry level; its three main rivals hold every level", "NVIDIA, read 2026-12"],
             ["**US$5.8–6.7B**", "Component purchases committed for calendar 2028", "More than all the revenue guided for FY27; it locks in supply, and it locks in risk", "10-Q, 2026-12-09"],
             ["**US$30B / >US$0.5B**", "VAST valuation / committed ARR {company-stated}", "About 60×, a measure of how much is expected of AI-native vendors", "CNBC, VAST, 2026-04"],
             ["**2.4%**", "Storage’s share of AI infrastructure spending", "A small share that can leave every GPU waiting", "IDC, 1Q26"],
         ], [19, 27, 34, 20], "big"),
         BOX("warn", "GiB is not GB. 877.5 GiB/s is about 942 GB/s, a difference of about 7%. Mix the units in front of engineers and you lose credibility at once."),
         key="nums", src="Atlas Ch 0.2, 29, 40, 41, 45"),
]
