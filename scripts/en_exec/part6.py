"""Part 6: outlook, strategic options (public information only), diligence."""
from zh_exec.lib import *


def fig_trend():
    cols = ["Deal with it now", "2027–28", "2029–32"]
    rows = [("Likely", [["Disk lives on (HAMR)", "Compute and flash split apart\n(DPU version not shipping yet)", "Sovereign and edge AI"], ["Flash modules in the 600 TB class", "KV cache as a standard tier", "Objects first, S3 over RDMA"], []]),
            ("Even odds", [[], ["Data management everywhere;\ndoubtful as a business of its own", "Operations run by AI"], ["PLC and NAND with more layers", "CXL memory pooling", "Co-packaged optics"]]),
            ("Unlikely", [[], [], ["DNA and glass archives: just watch"]])]
    o, y = "", 26
    for j, c in enumerate(cols): o += T(74 + j * 214 + 104, 14, c, 13.2, NAVY, "middle", 700)
    for i, (n, cells) in enumerate(rows):
        h = [118, 118, 44][i]
        o += T(0, y + h / 2 + 4, n, 13.2, NAVY, "start", 700)
        for j, items in enumerate(cells):
            o += R(74 + j * 214, y, 208, h, "none", 4, fill=SOFT, stroke="none")
            for k, it in enumerate(items):
                o += B(80 + j * 214, y + 6 + k * 37, 196, 33, it, "", ["data", "meta", "comp"][i], 11.8, rx=4, pad=3)
        y += h + 6
    return svg(y, o)


LAY = [("8 AI data platform and agents", "Just starting", "Mainly partner"), ("7 Data management and governance", "Just starting (1touch)", "Buy or partner"), ("6 Control plane", "Has Fusion and Pure1", "Build"), ("5 KV cache", "Just starting (PureKVA)", "Build + NVIDIA’s ecosystem"), ("4 File, object, parallel", "Fierce competition", "Build; be careful about buying a second system"), ("3 Array software: Purity", "Core it owns", "Build"), ("2 Flash management: DirectFlash", "Core it owns", "Build + license to others"), ("1 NAND media", "Depends on suppliers", "Hedge with long-term contracts")]


def fig_gates():
    g = [("Strategic fit", "Which layer does it\nfill? Will customers\nstay because of it?"), ("Technical fit", "Can it connect to\nPurity and Fusion?"), ("Valuation", "Does it make sense\nagainst ARR and\ngross margin?"), ("Integration risk", "Would it bring in a\nsecond operating\nsystem?"), ("Regulation", "Antitrust and\nforeign-investment\nreview")]
    o = ""
    for i, (a, b) in enumerate(g):
        x = i * 143
        o += R(x, 0, 134, 88, "warn" if i in (1, 3) else "data", 5) + T(x + 67, 23, f"{i + 1} {a}", 13.8, NAVY, "middle", 700) + T(x + 67, 42, b, 12, INK2, "middle", lh=1.25)
        if i < 4: o += A(x + 134, 42, x + 143, 42, sw=1.2)
    return svg(92, o)


PAGES = [
    Page(6, "The next five years: sort by confidence, then direction", "Vendor roadmaps often slip. A strategy discussion starts by separating “deal with it now”, “will probably happen” and “sounds lovely”.",
         FIG(fig_trend(), "Twelve trends, placed by confidence and time. Blue is likely, orange is even odds, gray is unlikely.", "Atlas judgment."),
         TBL(["Four bets most worth tracking", "What would make them more credible", "What would shake them"], [["**Larger flash modules**\n600 TB class, 2027–28", "Everpure announces a 600 TB product with a date", "512 TB standard SSDs ship first; large customers switch to FDP SSDs"], ["**KV cache as a standard tier**", "Benchmark results can be converted into cost per token", "Changes in model design shrink the cache sharply"], ["**Data management merges with storage**", "Customers pay for data on **other vendors’** arrays", "Databricks, Snowflake or the cloud providers bundle it for free"], ["**Storage software moves into the DPU**", "Several neoclouds put it into production", "Customers refuse to be locked in by NVIDIA"]], [30, 34, 36]),
         H("Four patterns from seventy years of history"),
         UL(["**Cost falls by about a quarter a year on average, but the cycle interrupts it.** In 2026 disk and flash both became more expensive.", "**A new medium makes a new company only with the right software.** Violin sold speed and went bankrupt; Pure sold data reduction and a business model, and survived.", "**Incumbents seldom collapse; most are acquired.** EMC joined Dell for about US$67B.", "**The pendulum swings between centralized and distributed.** Today’s disaggregated architectures are one more swing, and not the last."]),
         BOX("warn", "Intel’s Optane is the best cautionary tale. Its performance was excellent, but its price was stuck between DRAM and flash, its ecosystem was tied to one CPU, and there was only one factory in the world. Any “new storage tier” has to get past these three obstacles first, and the KV-cache tier is no exception."),
         src="Atlas Ch 12, 51, 52, 53", short="Trends for the next five years", key="trend", cls="dense"),
    Page(6, "A map of strategic options: the eight-layer value stack", "Based only on public information. These are options a strategy team might evaluate. They do not represent Everpure’s plans and do not hint at any transaction.",
         TBL(["Layer (from the top down)", "Everpure’s public position", "What is usually more natural {atlas judgment}"], [[f"**{a}**", b, c] for a, b, c in LAY], [36, 26, 38], "small"),
         P("**Layers 2–6 are mainly for building in-house; the two ends depend on others.** Layers 2 and 3 are the lifeblood, and outsourcing them would mean giving up. For layer 1 Everpure has no fab, so it can only hedge, with long-term contracts, several sources and the licensing model. Layers 7 and 8 are furthest from today’s abilities, and the scarce assets are in other hands, so that is where the options to buy or to partner cluster."),
         FIG(fig_gates(), "An option has to pass through five gates in a row. Most ideas fall at the red ones, gates 2 and 4; few fall at “strategic fit”."),
         H("The higher the layer, the steeper the price"),
         TBL(["Public deals for reference", "Price", "Note"], [["Everpure buys Portworx, 2020", "US$353M + retention incentives", "The largest in the company’s history"], ["Everpure buys 1touch, 2026", "US$125M", "Data discovery and classification"], ["Veeam buys Securiti AI, 2025", "US$1.725B", "About 2.8× Everpure’s free cash flow in FY26"], ["IBM buys Confluent, 2025–26", "About US$11B", "Real-time data streaming"]], [36, 28, 36], "small"),
         P("**“Do nothing” is a serious option as well.** Guidance implies growth of about 42%, the purchase commitment for 2028 already takes up a lot of resources, and the company has only ever made small additions, with mixed results. The argument on the other side is neutrality: whoever owns the data catalog above the arrays owns the customer."),
         BOX("ask", "“If we push only one thing this year, should we strengthen layers 2–3, or go for layer 7?”"),
         src="Atlas Ch 54; deal prices are from company announcements or filings", short="A map of strategic options", key="opt"),
    Page(6, "Technical diligence: from engineering to deal questions", "For a storage target there is only one core question: at ten times the scale, can this code still keep other people’s data safe, fast enough, and looked after?",
         TBL(["What to look at", "What evidence to ask for", "Warning signs"], [["**The architecture’s wall**", "Topology of the largest cluster, map of failure domains", "The team cannot say where its own wall is"], ["**Performance claims**", "Raw configurations, peer-reviewed results, our own tests", "Only the vendor’s own tests; it has left public benchmarks"], ["**Metadata**", "Tests with small files and renames, partitioning design", "Only one metadata server"], ["**Durability**", "Log of data-loss events, distribution of rebuild times", "“Eleven nines” offered in place of field records"], ["**Code and team**", "Commit history, tenure of key people, license scan", "The core authors have left; copyleft open-source licenses inside"], ["**Support burden**", "Tickets per system, share first found by telemetry", "Most problems are found by customers first"], ["**Customer concentration**", "Revenue and contract terms of the top five customers", "One customer above 30%"], ["**Unit economics**", "A bridge from commitments to ARR to revenue", "Growth bought by selling hardware at cost"]], [22, 41, 37], "small"),
         H("Four seams in an integration with Everpure"),
         COLS(UL(["**Control plane:** can Fusion manage it? The easiest, so do it first.", "**Licensing:** can it be merged into Evergreen’s way of metering?"]), UL(["**Channel:** do the OEM contracts have change-of-control clauses?", "**Data path:** can it run on Purity and raw NAND? **The most expensive**; often it amounts to a second product line."])),
         BOX("ex", "As an exercise, scoring WEKA from public material: 13 weighted dimensions give 2.8 points out of 5, with a reasonable range of 2.1–3.7. The range is so wide because 38% of the weight rests on judgments of low confidence. **Conclusion: public information is enough to screen, but not enough to price.** This only demonstrates the method and does not hint at any interest in a transaction."),
         H("Put the numbers on the same definition first"),
         TBL(["What you hear", "Convert it first into"], [["“US$10B of commitments”", "Have orders been placed? Is partners’ hardware included? How many years does it cover, and how much can be recognized as revenue?"], ["“US$500M of committed ARR”", "How much is already live? How much is the largest customer?"], ["“500,000 GPUs”", "Is it the number installed, the number licensed, or a figure in a reference design?"]], [28, 72], "small"),
         BOX("semi", "When you buy a fabless company, you look at tape-out success, clean IP and foundry contracts. For storage, the equivalents are upgrade success, code licenses and NAND supply contracts."),
         src="Atlas Ch 50", short="Technical diligence", key="dd"),
]
