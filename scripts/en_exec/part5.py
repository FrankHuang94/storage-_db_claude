"""Part 5: market and competition."""
from zh_exec.lib import *


def fig_share():
    r = [("Dell", 22.4, 23.9, "+48.9%"), ("NetApp", 9.3, 10.5, "+58.2%"), ("Huawei", 11.8, 10.4, "+23.0%"), ("Everpure", 7.9, 8.8, "+54.6%"), ("HPE", 5.6, 6.3, "+59.2%"), ("IBM", 4.8, 6.3, "+85.0%")]
    o = T(74, 12, "Share of external storage (%)", 12.6, INK2, "start", 600) + T(356, 12, "Revenue, YoY", 12.6, INK2, "end", 600)
    for i, (n, a, b, g) in enumerate(r):
        y = 24 + i * 31; hot = n == "Everpure"
        o += T(68, y + 16, n, 12.8, INK, "end", 700 if hot else 400) + f'<path d="{bar_path(74, y, a * 8, 10, 2)}" fill="#cfd7df"/><path d="{bar_path(74, y + 12, b * 8, 12, 2)}" fill="{BLUE if hot else "#6f7c8a"}"/>'
        o += T(80 + b * 8, y + 22, f"{b:g}", 12.4, INK, "start", 600) + T(356, y + 18, g, 12.6, "#1b5fae" if hot else INK, "end", 600)
    o += legend([("#cfd7df", "3Q25"), ("#6f7c8a", "3Q26")], 74, 222, 12)
    o += T(400, 12, "Market revenue by quarter (US$ billion)", 12.6, INK2, "start", 600)
    o += vbars([[8.08, 9.7, 9.23, 10.34, 11.29]], 396, 40, 316, 150, 12, lambda v: f"{v:.1f}", [BLUE], ["3Q25", "4Q25", "1Q26", "2Q26", "3Q26"], bw=38, size=12.6, lab=12)
    o += T(554, 222, "3Q26: +39.8% year on year, mostly price", 12.4, "#b4480f", "middle", 600)
    return svg(228, o)


def fig_val():
    o = T(0, 12, "Valuation (US$ billion)", 12.6, INK2, "start", 600)
    r = [("VAST, 2026-04", 30), ("DDN, 2025-01", 5), ("WEKA, 2024-05", 1.6)]
    o += hbars(r, 118, 330, 26, 22, 14, fmt=lambda v: f"{v:g}", color=ORANGE, size=13, lab=12.8)
    o += T(372, 12, "Signals of revenue (US$ billion; definitions differ)", 12.6, INK2, "start", 600)
    r2 = [("VAST committed ARR", .5, "> 0.5 (company-stated)"), ("DDN 2025 revenue", .5, "~0.5 (reported by press)"), ("WEKA 2024 ARR", .1, "> 0.1 (company-stated)")]
    for i, (n, v, s) in enumerate(r2):
        y = 26 + i * 36
        o += T(520, y + 16, n, 12.8, INK, "end") + f'<path d="{bar_path(528, y, v * 7.07, 22, 1)}" fill="{BLUE}"/>' + T(540, y + 16, s, 12.6, INK, "start", 600)
    o += L(528, 22, 528, 124, "#aab4bf") + T(0, 146, "Both panels use the same scale. About US$37B of valuation stands on about US$1.1B of revenue signals.", 12.8, "#b4480f", "start", 600)
    return svg(152, o)


def vals(title, items, x=470, fmt=lambda v: f"{v:g}", color=ORANGE, m=None):
    lb, v = [a for a, _ in items], [b for _, b in items]
    return T(x, 12, title, 12.6, INK2, "start", 600) + vbars([v], x, 36, 712 - x, 118, m or max(v) * 1.12, fmt, [color], lb, bw=min(38, (712 - x) / len(v) * .6), size=12.6, lab=12)


def fig_vast():
    o = B(0, 0, 430, 32, "Agents, retrieval, tuning engines (announced in turn; some not yet on sale)", "", "comp", 12.2, pad=4) + B(0, 38, 430, 32, "Database · event triggers · global namespace", "", "comp", 12.4)
    o += B(0, 76, 430, 40, "Element Store: files, objects, tables and blocks share one set of metadata", "", "meta", 12.6, pad=4)
    for i in range(4): o += B(i * 109, 124, 103, 30, "Stateless compute", "", "comp", 11.8, rx=3, pad=2)
    o += B(0, 162, 212, 34, "Flash enclosure: ~1% SCM + 99% QLC", "", "data", 12, pad=4) + B(218, 162, 212, 34, "Flash enclosure: ~1% SCM + 99% QLC", "", "data", 12, pad=4)
    return svg(200, o, vals("Valuation (US$ billion)", [("2020", 1.2), ("2021", 3.7), ("2023", 9.1), ("2026", 30)]))


def fig_weka():
    o = T(0, 12, "One piece of software, four places to live", 12.6, INK2, "start", 600)
    for i, (a, b) in enumerate([("Dedicated servers", "Dell, Supermicro, others"), ("WEKApod", "its own appliance"), ("Inside GPU servers", "borrows local NVMe"), ("Public cloud", "AWS, Azure, GCP, OCI")]):
        o += B(i * 109, 22, 103, 50, a, b, "comp", 11.8, 10.6, pad=1) + A(i * 109 + 51, 72, i * 109 + 51, 90)
    o += B(0, 90, 430, 46, "NeuralMesh: parallel file system", "metadata hashed over every node; bypasses the OS to drive NICs and flash", "meta", 13.2, 11, pad=6)
    o += B(0, 146, 212, 40, "Augmented Memory Grid", "KV-cache tier", "warn", 12.8, 11.4) + B(218, 146, 212, 40, "Object storage for cold data", "S3 and others", "data", 12.8, 11.4)
    return svg(200, o, vals("Valuation (US$ billion)", [("2022", .75), ("2024", 1.6)], x=520, m=2))


def fig_ddn():
    o = B(0, 0, 430, 30, "DDN CORE: one control plane (November 2025)", "", "comp", 12.6)
    o += R(0, 38, 210, 152, "none", 5, fill=SOFT, stroke=RULE) + T(105, 56, "EXAScaler (Lustre)", 13.4, NAVY, "middle", 700) + B(10, 66, 190, 34, "Metadata servers", "", "meta", 12.4) + B(10, 106, 190, 34, "Data servers, 2U appliances", "", "data", 12.4) + T(105, 158, "Training, HPC, checkpoints; needs\na special client on every GPU server", 11.8, INK2, "middle", lh=1.3)
    o += R(220, 38, 210, 152, "none", 5, fill=SOFT, stroke=RULE) + T(325, 56, "Infinia (new key-value platform)", 13, NAVY, "middle", 700) + B(230, 66, 190, 74, "Key-value store with the metadata built in", "S3, SDK, limited POSIX", "meta", 12.4, 11.4) + T(325, 158, "Inference, KV cache,\nmulti-tenant object data", 11.8, INK2, "middle", lh=1.3)
    return svg(200, o, vals("Revenue (US$ billion, per press)", [("2024", .4), ("2025", .5), ("2026\ntarget", 1.0)], x=500, m=1.15))


AX = [("Proven scale", 2, 5, 3, 5), ("Peer-reviewed benchmarks", 5, 1, 3, 3), ("Capacity economics", 2, 5, 3, 2), ("Simple client and operations", 4, 4, 2, 2), ("Deployment flexibility", 2, 4, 5, 3), ("KV-cache maturity", 3, 3, 4, 3), ("Standing with NVIDIA", 2, 5, 4, 5), ("Breadth of platform", 2, 5, 3, 3)]


def dots(n): return f'<span class="dots sy" style="font-size:12pt">{"●" * n}<i>{"●" * (5 - n)}</i></span>'


def score():
    rows = [[f"**{a}**"] + [dots(v) for v in vs] for a, *vs in AX]
    return TBL(["Dimension (1–5 points)", "FlashBlade//EXA", "VAST", "WEKA", "DDN"], rows, [28, 18, 18, 18, 18], "big")


def fig_nand():
    q = ["1Q23", "2Q23", "3Q23", "4Q23", "1Q24", "2Q24", "3Q24", "4Q24", "1Q25", "2Q25", "3Q25", "4Q25", "1Q26", "2Q26", "3Q26", "4Q26", "1Q27", "2Q27"]
    v = [-12.5, -7.5, -5.5, 10.5, 17.5, 15.5, 7.5, -5.5, -12.5, None, 7.5, 22.5, 57.5, 72.5, 12.5, 10.5, -2.5, -2.5]
    cols = [["#8d98a5"] * 11 + [BLUE] * 5 + [ORANGE] * 2]
    o = T(0, 12, "Forecast change in NAND contract prices from quarter to quarter (%, middle of the range)", 12.6, INK2, "start", 600)
    o += vbars([v], 4, 28, 704, 164, 82, lambda x: f"{x:+g}", cols, q, bw=26, size=11.4, lab=11, minv=-24)
    o += T(4 + 704 / 18 * 9.5, 138, "no overall\nfigure", 10.4, INK2, "middle", lh=1.2)
    return svg(214, o)


NOTE = '<p style="font-family:\'Source Sans 3\',sans-serif;font-size:9.8pt;color:#5a6572;margin-top:-1mm">'

PAGES = [
    Page(5, "The market: up 40%, and most of it is price", "External enterprise storage is worth about US$33B a year. Revenue shot up in 2026; the capacity shipped may not have. Everpure is fourth and gaining share, but it is not the fastest.",
         FIG(fig_share(), "External enterprise storage, 3Q26. IDC counts branded arrays sold to enterprises; the storage hyperscalers build for themselves is not included.", "IDC, 2026-12-10. About a third of the market belongs to other vendors."),
         BOX("ex", "Revenue growth = price × capacity. Revenue rose 39.8% in 3Q26. If capacity did not change, each TB became 40% dearer; if capacity fell by 10%, it became 55% dearer. IDC said that in 2Q26 customers spent more money and bought less capacity, so this is not a boom in demand."),
         H("Three markets that are easily confused"),
         TBL(["What people say", "Size", "Can you use it?"], [["External enterprise storage (IDC)", "US$33.0B in 2025; US$11.3B in 3Q26 alone", "The most reliable; use it whenever you talk about share"], ["Storage within AI infrastructure (IDC)", "About US$2.2B in 1Q26, or 2.4%", "Yes, if you state the definition"], ["Research reports on “the AI storage market”", "US$74B to 118B in 2030, depending on the report", "Loose definitions; do not quote them"]], [34, 34, 32], "small"),
         P("**Where is the growth?** All-flash is already 53.7% of the market and grew 55% on the year; large systems priced above US$250K nearly doubled. Big customers, big orders, all-flash: that is Everpure’s home ground, and Dell’s and NetApp’s too."),
         P("**Tell the whole story about Everpure’s share.** It rose from 7.9% to 8.8% in a year, faster than the market. In the same period IBM grew 85%, HPE 59% and NetApp 58%, all of them faster than Everpure. “We are the fastest-growing vendor” was no longer true in 3Q26."),
         BOX("warn", "“Everpure has nearly 9% of the storage market” is true only by IDC’s definition of external storage. Count the cloud and what hyperscalers build themselves, and the share is far smaller; and that part of the market is the larger one."),
         BOX("ask", "“If we take out the price rises, how much did the capacity we shipped grow this year? And compared with the industry?”"),
         src="Atlas Ch 40; IDC, 2026-03-12, 2026-07-21, 2026-09-10, 2026-12-10", short="Market size and share", key="mkt"),
    Page(5, "Why the AI-native vendors could rise", "VAST, WEKA and DDN caught three things that happened at the same time: the architecture fit, they were tied to NVIDIA, and an entirely new group of buyers appeared.",
         FIG(fig_val(), "Valuations are running far ahead of revenue. What investors are buying is an option on who will become the default storage of the AI era.", "Reports of DDN’s 2025 revenue disagree; for VAST, the figure is committed ARR as of January 2026."),
         TBL(["Driving force", "Strength {atlas judgment}", "Evidence on the other side"], [["**The architecture fits:** built for GPU reads and writes that are parallel and heavy on metadata", "Strong, but fading", "EXA, AFX and X10000 have closed the architecture gap"], ["**Ties to NVIDIA:** reference designs, certification, shareholdings", "Strong, not exclusive", "Established vendors are getting every level of certification too"], ["**New buyers:** neoclouds carry no old systems", "Strong", "CoreWeave uses five vendors at once and builds its own as well"], ["Software on standard hardware", "Medium", "WEKA has started to sell appliances"], ["HPC heritage and talent", "Medium", "VAST won without an HPC background"], ["Established vendors were slow to react", "Medium, fading", "In 3Q26 five of the six largest vendors beat the market"]], [40, 21, 39], "small"),
         H("The four weakest points in this story"),
         UL(["**Customers are highly concentrated.** The more than US$10B of commitments that VAST states came from 14 customers; DDN’s growth is reported to depend on xAI and sovereign projects.", "**Enterprise AI still buys from the established vendors.** By revenue, the three together equal about 2.4% of the external storage market at its current annual rate.", "**NVIDIA can make them, and can also dilute them.** It is handing the same design to twelve partners.", "**An architectural advantage has an expiry date.** In the story of GPUs against CPUs, CUDA locked customers in. In storage, NFS and S3 are standard interfaces, so it is much easier to switch."]),
         BOX("semi", "This is very like GPUs challenging CPUs in the 2010s: the incumbents optimized single threads, the challengers bet on throughput. The analogy fails at one point. Storage has no software lock like CUDA."),
         BOX("ask", "“If money gets tighter for the neoclouds, how much revenue would these three lose? Which of them has enterprise customers to fall back on?”"),
         src="Atlas Ch 41; valuations: CNBC 2026-04, Blackstone 2025-01, WEKA 2024-05; revenue signals as noted under the figure", short="Why the AI-native vendors rose", key="why"),
    Page(5, "VAST Data: from flash enclosures up to a data platform", "The most highly valued company in AI storage. DASE is its foundation; its ambition is to be the “AI operating system”.",
         FIG(fig_vast(), "Left: the higher you go, the more it looks like a data-platform company. Right: in six years its valuation rose from US$1.2B to US$30B."),
         TILES([("US$30B", "valuation, April 2026", "about half secondary shares (reported by press)"), ("> US$0.5B", "committed ARR {company-stated}", "as of January 2026"), ("> US$10B", "commitments in nine months {company-stated}", "with partners’ hardware; **not revenue**"), ("US$1.17B", "agreement with CoreWeave", "over several years")]),
         COLS(H("Why it wins") + UL(["Performance and capacity are bought separately, so all the data fits on flash.", "No hardware sales since 2021, so margins should be close to a software company’s (not disclosed).", "It offered multi-tenancy early, just what neoclouds need.", "The same data serves as files, objects or tables."]),
              H("Where the risks are") + UL(["Its valuation is about 60× committed ARR.", "One customer is about 29% of cumulative bookings {worked example}.", "Its database business enters the territory of Databricks and Snowflake.", "It has never taken part in MLPerf Storage."])),
         P("**What does “US$10B of commitments” mean?** Discount it three times. A commitment is not necessarily an order; it includes partners’ hardware; and it is a nine-month total, not an annual rate. It shows strong demand, but it cannot be used to work out a valuation multiple."),
         TBL(["Head to head", "VAST", "Everpure"], [["Data path", "Two hops: client → compute node → flash enclosure", "EXA, one hop: the client goes straight to the data node"], ["Reference at scale", "Claims the 100,000-GPU class", "No public reference of 10,000 GPUs yet"], ["Financial transparency", "Private; every figure is its own statement", "Listed company, audited"], ["NAND", "Passed on at cost; claims supply agreements for 200+ EB through 2029", "Buys it and carries the risk"]], [22, 42, 36], "small"),
         BOX("semi", "VAST has taken the classic fabless route: first a reference board (its own appliance), then licensing the design to partners (the Gemini model), and finally putting its IP in somebody else’s chip (BlueField-4)."),
         src="Atlas Ch 42; CNBC and VAST press release, 2026-04; Blocks & Files, 2025-11, 2026-11-05", short="VAST Data", key="vast", cls="dense"),
    Page(5, "WEKA: wherever there are GPUs, install the software", "It began as pure software and was the first to turn the KV cache into a product. Its technology is well regarded, but in size and funding it is no longer in the same class as VAST.",
         FIG(fig_weka(), "The same software can run on dedicated servers, on WEKA’s own appliance, inside GPU servers or in the public cloud. This is its sharpest contrast with EXA.", "The 2022 valuation was reported by press; the 2024 one was announced by the company."),
         TILES([("US$1.6B", "valuation, May 2024", "no new funding seen since"), ("> US$100M", "2024 ARR {company-stated}", "no newer figure"), ("2025-11", "KV-cache product on sale", "about seven months ahead of rivals"), ("4 clouds", "supported natively", "AWS, Azure, GCP, OCI")]),
         COLS(H("Why it wins") + UL(["Low latency: it bypasses the operating system and drives network cards and flash directly.", "It can live inside GPU servers and use their idle local NVMe.", "The same system in the cloud and on-premises, which suits customers with bursts of demand.", "NVIDIA is a shareholder, and it has every level of certification."]),
              H("Where the risks are") + UL(["It replaced its top management in 2024–25.", "HPE stopped reselling it in March 2026.", "The fast path needs a special client on every GPU server.", "It has had no MLPerf results since 2024."])),
         P("**Its most tempting calculation.** 128 GPU servers with about 30 TB of flash each hold about 3.9 PB in all, normally used only as temporary space. With WEKA installed, that can become about 3.1 PB of shared storage with no extra storage servers to buy {worked example}. The price is CPU and network capacity taken from the GPU servers; and when a GPU server fails, some of the storage goes with it."),
         TBL(["Head to head", "WEKA", "Everpure"], [["Client", "The fast path needs a driver installed", "pNFS, built into Linux"], ["Hardware", "Any certified server, or the cloud", "The metadata core must be Everpure hardware"], ["KV cache", "Longest on sale", "Peer-reviewed results, but a young product"]], [24, 38, 38], "small"),
         BOX("warn", "NeuralMesh 6 was planned for the second half of 2026; by 2026-12-23 no announcement of its release had been seen. Say so when you refer to its features."),
         src="Atlas Ch 43; WEKA, 2024-05-15, 2025-02, 2026-07-21", short="WEKA", key="weka", cls="dense"),
    Page(5, "DDN: supercomputing veteran, NVIDIA’s own choice", "Founded in 1998 and still led by its two founders. The supercomputers that NVIDIA uses itself run on it, an endorsement that no advertising can buy.",
         FIG(fig_ddn(), "Left: two engines side by side. Right: revenue as reported by press; the sources contradict each other.", "2024, 2025 and the target for 2026: reported by Forbes. Blocks & Files earlier gave US$500M for 2023 and an estimate of US$750M for 2024."),
         TILES([("US$5B", "valuation, January 2025", "Blackstone invested US$300M"), ("500,000+", "NVIDIA GPUs supported {company-stated}", ""), ("~4 TB/s", "NVIDIA’s Eos cluster {company-stated}", "48 AI400X2 systems"), ("17", "entries on the IO500 production list", "the most of any vendor, but the best is only 10th")]),
         COLS(H("Why it wins") + UL(["A familiar face in NVIDIA’s reference designs; customers who copy the design naturally choose it.", "It employs the core engineers of Lustre.", "Governments and laboratories have trusted it for decades.", "It says it has long been profitable and does not live on funding."]),
              H("Where the risks are") + UL(["Lustre is hard to run, and enterprise features came late.", "Two platforms both need investment, which divides its attention.", "With an appliance model, it carries NAND price rises itself.", "Succession of the founders; growth reportedly relies on a few large orders such as xAI."])),
         P("**A turning point.** In November 2026 DDN announced that EXAScaler 7 will support third-party servers as pure software, with small-scale tests in early 2027 and release in the first half. That removes the objection that you must buy DDN hardware. It also weakens a point that sets EXA apart: that customers can buy the data nodes themselves."),
         TBL(["Head to head", "DDN", "Everpure"], [["Client", "Lustre kernel module", "pNFS, built into Linux"], ["Data reduction", "Essentially none in EXAScaler; Infinia claims up to 10×", "FlashBlade//S has it; not published for EXA’s data nodes"], ["References at very large scale", "NVIDIA’s own use, national laboratories", "Mostly at enterprise scale"], ["Enterprise features and operations", "Weaker", "A strength"]], [28, 36, 36], "small"),
         P("**The xAI puzzle.** DDN and VAST both say that they support Colossus. The split has not been made public, so mark either claim as company-stated."),
         src="Atlas Ch 44; Blackstone, 2025-01; Forbes, 2026-08 (reported); Blocks & Files, 2026-11-17; IO500 SC26", short="DDN", key="ddn", cls="dense"),
    Page(5, "Four-way comparison: where EXA is strong and weak", "EXA leads on published results and ties with VAST on ease of use. It trails on references at scale, NVIDIA certification, cloud and breadth of platform. Most of the gaps come from maturity; nothing in the architecture is a dead end.",
         score(),
         NOTE + 'The scores are an <span class="tag">atlas judgment</span> based on public evidence, not test results.</p>',
         TBL(["", "FlashBlade//EXA", "VAST", "WEKA", "DDN"], [["**Where metadata is**", "Purity blades", "Shared SCM", "Spread over every node", "Dedicated servers"], ["**How data travels**", "Client goes direct, 1 hop", "Through a compute node, 2 hops", "Straight to the node in charge, which gathers the pieces from the drives", "Client goes direct, 1 hop"], ["**Client**", "Standard pNFS", "Standard NFS, S3", "Its own driver is fastest", "Lustre kernel module"], ["**Hardware**", "Blades + third-party servers", "Partners’ hardware, at cost", "Certified servers or the cloud", "Its own appliances"], ["**NVIDIA certification**", "Entry level only", "Every level", "Every level", "Every level"], ["**Public cloud**", "None", "Google Cloud; Azure announced", "The four big clouds", "Google Cloud Managed Lustre"]], [19, 20, 20, 22, 19], "small"),
         H("Which gaps could change quickly"),
         P("**Certification** and **its own data node** could change fairly fast, though the company has published no timetable. With Enterprise and NCP, EXA’s score for NVIDIA would clearly go up. Only with DirectFlash Modules in the data nodes do its capacity economics make sense. **Cloud coverage** and **breadth of platform** are strategic choices, not a matter of engineering progress."),
         P("**Everyone is converging.** WEKA and DDN are adding data reduction, EXA is adding S3 and multi-tenancy, and all four have a KV cache and are STX partners. In 2027 the contest will be about large references, cost per TB and operations."),
         BOX("key", "In one line: VAST sells a platform, WEKA sells flexibility, DDN sells trust, and EXA sells speed that can be verified."),
         src="Atlas Ch 45, scores in data/ch45_radar.csv; certification and product status as of 2026-12-23", short="Four-way comparison", key="four", cls="dense"),
    Page(5, "Which kind of deal, and who usually wins it", "Nobody wins everything. One constraint usually decides who wins and who loses. Find it first; then talk about features.",
         TBL(["Type of deal", "Usual winner", "Second", "What decides it", "Everpure’s real position"], [
             ["**Training clusters of 10,000 GPUs and more**\nneoclouds", "VAST", "DDN, WEKA", "References at the same scale, mature multi-tenancy", "A serious challenger that lacks references and higher certification"],
             ["**Enterprise AI factory copied from NVIDIA’s design**", "DDN", "VAST", "Whether you are on the certified list", "Takes part with FlashBlade//S, not EXA"],
             ["**Sovereign and national laboratories**", "DDN", "VAST", "Lustre tradition, procurement record", "Weak; no public sovereign reference seen"],
             ["**Inference with heavy use of KV cache**", "WEKA (for now)", "EXA", "Integration in production, measured time to first token", "The only one of the four with peer-reviewed results; the product is young"],
             ["**Bringing enterprise files and objects together**", "VAST", "Everpure //S", "Multi-protocol, reduction, operations", "//S is the way in; Dell and NetApp are there as well"],
             ["**Existing customers who start with AI**", "**Everpure**", "VAST", "Existing relationship, one way to operate, one contract", "**Strong: start with //S, add EXA when it gets large**"]], [25, 12, 12, 24, 27], "small"),
         NOTE + 'The winners are an <span class="tag">atlas judgment</span>: base rates, not forecasts. Price, delivery dates and relationships can turn any deal around.</p>',
         H("Two invented scenes"),
         P("**Scene 1.** A neocloud has to choose storage for 16,000 GPUs. It has three hundred tenants, and the data center gets power in six weeks. The constraint is **multi-tenancy and references at the same scale**. VAST is ahead. To reach the final, EXA has to show a multi-tenant case in production and explain its certification timetable."),
         P("**Scene 2.** An insurance company that has used FlashArray for eight years wants 256 GPUs for models that handle claims. The constraint is **staff to run it, and trust**. Everpure is ahead: FlashBlade//S500 has every certification and uses the same management tools and Evergreen contract. The biggest threat is Dell, which can put servers, network and storage into one order."),
         H("Three questions that reveal the constraint"),
         OL(["“If only one requirement could be met, which would you choose: speed, the go-live date, price, or a supplier you know?”", "“Who set the reference design for this system? Can it be changed?”", "“In three years, will the data still be here, or will it have moved to the cloud?”"]),
         BOX("key", "After losing a deal, first ask what the deciding constraint was, and only then how far short we fell. If the constraint was certification or references, a lower price would not have helped."),
         src="Atlas Ch 45, 41", short="Who wins which kind of deal", key="deals"),
    Page(5, "Established vendors and others: the everyday rivals", "Most of Everpure’s revenue comes from enterprises, where it meets Dell and NetApp every day. Their weapons are commercial, not architectural.",
         TBL(["Vendor", "3Q26 share", "AI products", "Where it is truly strong", "Weak spot"], [
             ["**Dell**", "23.9%", "AI Data Platform: PowerScale, Lightning, ObjectScale", "Servers, network, storage and financing in one order", "Five or more storage operating systems"],
             ["**NetApp**", "10.5%", "AFX, Novus, AI Data Engine", "The deepest file storage; native services in the three big clouds", "Its core software is old; its AI system is first-generation"],
             ["**Huawei**", "10.4%", "OceanStor A series", "China and sovereign markets; its own full stack", "On the US Entity List; no partnership with NVIDIA"],
             ["**HPE**", "6.3%", "Alletra X10000", "Servers + Juniper networking + GreenLake subscription", "Has long relied on VAST for AI files"],
             ["**IBM**", "6.3%", "Storage Scale", "Track record in HPC; mainframe customers", "Narrow coverage of AI"],
             ["**Hitachi Vantara**", "Not listed separately", "Hitachi iQ", "Reliable high-end block storage", "Weak in scale-out file; relies on partners"]], [14, 11, 24, 28, 23], "small"),
         P("**Ranking of threats** {atlas judgment}: Dell > NetApp > HPE > Huawei (outside the US) > IBM > Hitachi. Dell wins by bundling, NetApp with file storage and its installed base. For scale: Dell’s storage revenue was US$4.93B in the quarter, NetApp’s as a whole company US$2.30B and Everpure’s US$1.46B (definitions differ)."),
         BOX("ex", title="Change places", s="Argue the case for Dell. A customer wants to build an AI factory; GPU servers are most of the budget, and Dell has already won the servers. If storage is added as an option, the customer has one contract less, one supplier less and one quarrel less. So what if the storage is a little worse? That is the question Everpure has to answer directly."),
         H("Four rivals that are easy to overlook"),
         TBL(["", "Why they matter"], [["**The cloud providers’ own storage**", "The largest substitute. Data created in the cloud is seldom put out to tender"], ["**Hammerspace**", "Lays one namespace over arrays of every brand. If it wins, the arrays underneath become replaceable parts. It could also be a partner"], ["**Nutanix**", "Competes for the platform budget, but also brings in sales of FlashArray; more than 100 joint deployments"], ["**Ceph, MinIO, Cloudian**", "Set the price floor for general object storage; since MinIO stopped maintaining its free community edition, some customers are looking for a new home"]], [27, 73], "small"),
         BOX("ask", "“Of the deals we lost to Dell in the past year, how many were lost on the storage itself, and how many on the bundle?”"),
         src="Atlas Ch 46, 47; IDC, 2026-12-10; Dell, 2026-11-24; NetApp, 2026-12-01; Everpure, 2026-11-18", short="Dell, NetApp and the rest", key="inc"),
    Page(5, "The NAND cycle: the weather everyone shares", "From mid-2025 to the end of 2026, contract prices rose to about 4.4 times where they started, if the forecasts are compounded. On whether 2027 brings sun or rain, sellers, buyers and analysts disagree.",
         FIG(fig_nand(), "Blue is this run of price rises; orange is the forecast for 2027. Prices rose 55–60% in 1Q26 and 70–75% in 2Q26. Those two quarters together exceed the whole recovery of 2023–24.", "TrendForce forecasts, not transaction prices; the figures for 1Q26 and 2Q26 come from second-hand reports and are unverified."),
         TBL(["Who", "View of 2027–28", "Where it stands"], [["TrendForce", "1Q27 flat to 5% down; every category falls from 2Q27", "Tracks prices"], ["Micron", "2027 as tight as 2026, continuing into 2028", "A seller"], ["Kioxia", "Its output for 2027 is sold out", "A seller; speaks of volume, not price"], ["IDC", "A peak in 2027; no real relief before 2028", "Analysts"]], [16, 50, 34], "small"),
         P("**Why such a steep rise?** AI servers mean that enterprise SSDs now take about 48% of NAND output. Suppliers had only just recovered from the losses of 2022–23 and are careful about adding capacity. Disks are in short supply, and that demand is spilling over to flash."),
         TBL(["Business model", "Who bears a price rise", "Who benefits from a fall"], [["Everpure’s enterprise arrays", "Everpure, cushioned by price increases and stock", "Everpure, after using up its expensive stock"], ["Evergreen//One", "Everpure; the contract price is fixed", "Everpure"], ["Hyperscale licensing", "The customer", "The customer"], ["Pure software: VAST, WEKA and others", "The customer or the hardware partner", "The customer or the hardware partner"], ["Dell, NetApp", "The vendor, which buys finished SSDs", "The vendor, some months later"]], [31, 36, 33], "small"),
         P("**For array vendors, the cycle comes with a delay.** Costs rise first and price lists follow, so margins first fall and then rise, and revenue swells passively. On the way down, the order is reversed."),
         BOX("semi", "NAND has five large makers and DRAM only three, which is one reason NAND swings more. For an array vendor, holding stock is like being long NAND, and a fixed-price subscription is like being short. Everpure has both positions."),
         src="Atlas Ch 48, 52; TrendForce, 2026-09-30, 2026-11-19; Micron, 2026-12-17; IDC; Counterpoint, 2Q26", short="The NAND cycle", key="nand"),
]
