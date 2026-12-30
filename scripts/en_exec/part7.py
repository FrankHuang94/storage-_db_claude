"""Part 7: conversation toolkit, glossary, open issues and sources."""
from zh_exec.lib import *

G = [("ARR / RPO", "annual recurring revenue / signed revenue not yet recognized"), ("ALUA", "tells the host which path is faster"), ("CXL", "a memory interconnect that runs over PCIe wiring"), ("DASE", "stateless compute, fully shared flash; pioneered by VAST"), ("DFM", "DirectFlash Module: raw NAND without a brain of its own"), ("DPU", "a smart network card with processors, such as BlueField"), ("DRR", "data-reduction ratio: logical data ÷ physical space"), ("Dynamo / NIXL", "NVIDIA’s inference framework / its library for moving data"), ("EC, erasure coding", "k pieces of data plus m of parity; any m can fail"), ("Evergreen", "Everpure’s subscriptions: //Forever, //Flex, //One"),
     ("FDP", "standard that lets the host hint where an SSD puts data"), ("FTL", "flash translation layer: the management software in an SSD"), ("Fusion", "Everpure’s control plane for a whole fleet"), ("GC, garbage collection", "moves valid data away to free blocks for erasing"), ("GDS", "GPUDirect Storage: data goes straight to GPU memory"), ("HAMR", "new disks that write with the help of a laser"), ("HCI / SDS", "hyperconverged infrastructure / software-defined storage"), ("IOPS", "reads and writes per second"), ("KV cache", "a model’s reusable “notes” on what it has read"), ("Lustre", "open-source parallel file system, the mainstay of supercomputing"),
     ("MCP", "a common protocol for agents to call tools"), ("Neocloud", "a new kind of GPU cloud, such as CoreWeave"), ("NCP", "NVIDIA Cloud Partner; also the top storage certification"), ("NVMe-oF", "NVMe extended over a network"), ("NVRAM", "a fast write buffer that survives a power cut"), ("OP, over-provisioning", "spare flash that users never see"), ("p99", "99% of requests are faster than this latency"), ("pNFS", "NFS that gets a layout first, then goes direct"), ("Purity", "the operating system of Everpure’s arrays"), ("QLC / TLC", "NAND that stores 4 / 3 bits per cell"),
     ("Quorum", "a majority vote, which prevents split brain"), ("RAG", "look up material first, then let the model answer"), ("RDMA / RoCE", "network cards reach remote memory directly / over Ethernet"), ("RPO / RTO", "how much data you can lose / how long recovery takes"), ("SCM", "storage-class memory, between DRAM and NAND"), ("STX / CMX", "NVIDIA’s storage design on BlueField-4 / its context-memory tier"), ("SuperPOD", "NVIDIA’s reference design for a complete AI cluster"), ("TTFT", "time to first token: from the question to the first word"), ("WAF", "write amplification: flash writes ÷ host writes"), ("Raw, usable, effective", "bought / can be used / after an assumed reduction")]


def gloss():
    G2 = sorted(G, key=lambda g: g[0].lower())
    h = (len(G2) + 1) // 2
    f = lambda xs: "<table class='small'><colgroup><col style='width:34%'><col></colgroup><tbody>" + "".join(f"<tr><td><b>{inline(a)}</b></td><td>{inline(b)}</td></tr>" for a, b in xs) + "</tbody></table>"
    return COLS(f(G2[:h]), f(G2[h:]))


PAGES = [
    Page(7, "How to ask good questions", "Ask about deals that were lost, not deals that were won; about mechanisms and numbers, not visions. Take five to seven questions along each time, and pursue only one goal.",
         TBL(["Whom to ask", "Question", "What a good answer sounds like"], [
             ["**Product manager**\nanswers for the trade-offs", "In our last three lost deals, to whom did we lose, and what decided it?", "Names the rival, the price gap and the one ability that was missing"],
             ["", "How much of EXA’s pipeline is stuck on certification, and how much on our own data node?", "Gives a share for each, and the quarter in which each should clear"],
             ["", "What does the 25% buffer in //One really cost?", "Gives a range, and the effect if reduction misses its target"],
             ["", "PureKVA is only 1.7–2× faster than LMCache. Why should customers pay?", "Talks about sharing, operations and hit rate, and does not dodge the baseline"],
             ["**Engineering lead**\nanswers for the mechanism", "Please walk me through the write path and tell me what I have drawn wrong.", "Corrects the point of acknowledgment and the number of copies on the spot, and volunteers the bottleneck"],
             ["", "What is the highest limit you have tested? Beyond it, what breaks first?", "One number, plus the resource that fills up first"],
             ["", "A 300 TB module fails, 80% full and under load. How long is the rebuild?", "Hours, assumptions, and the effect on latency"],
             ["", "When FDP SSDs are used well, how much of DirectFlash’s advantage is left?", "Admits that the gap will shrink, and says clearly what remains"],
             ["**Office of the CTO**\nanswers for the direction", "Which technical judgment would be the most expensive if it turned out wrong?", "Names a concrete bet and the evidence that could overturn it"],
             ["", "If storage software moves into the DPU, which parts of Purity go with it?", "Separates data services from flash management, and admits that it is not settled"],
             ["", "How does engineering make sure that the volume bought for 2028 is used?", "Talks about module design, sources of NAND and the flexibility of licensing"]], [19, 42, 39], "small"),
         H("While listening, tell two voices apart"),
         COLS(UL(["**Danger:** “linear scaling”, “no single point of failure”, “upgrades nobody notices”, but no numbers.", "**Danger:** only a multiple, no baseline."]), UL(["**Credible:** states the limits first, then the strengths.", "**Credible:** “I have to look that up. You will have it on Thursday.”"])),
         BOX("key", "Your credibility comes from being able to draw the path, getting the order of magnitude right, and then asking to be corrected. Engineers can forgive “I don’t know the on-disk format”. They will not forgive bluffing."),
         BOX("warn", "These questions are for colleagues. Do not use them to draw non-public information out of competitors."),
         src="Atlas Ch 55, 56, 57 (the atlas also has a bank of 150 questions)", short="How to ask good questions", key="ask"),
    Page(7, "Do not say it like this", "The twelve statements that are heard most often and cost the most credibility. The version on the right is safer, and you can use it as it stands.",
         TBL(["Do not say", "Why it is wrong", "Say this instead"], [
             ["EXA beat VAST and WEKA in MLPerf", "They did not take part in v3.0", "EXA came first among the **entrants**; its main rivals were absent"],
             ["EXA is certified for NCP or SuperPOD", "That is FlashBlade//S500", "On NVIDIA’s list, EXA is at Foundation level"],
             ["EXA has no NVIDIA certification at all", "This, too, is out of date", "As above; up to 256 GPUs"],
             ["877 GB/s", "The unit is wrong", "877.5 GiB/s, about 942 GB/s"],
             ["VAST has US$10B of revenue", "Those are customer commitments, including partners’ hardware", "VAST states committed ARR of more than US$500M"],
             ["Everpure is growing fastest", "In 3Q26, IBM, HPE and NetApp were faster", "Its share rose to 8.8%, and it is growing faster than the market"],
             ["Everpure sells arrays to Meta", "It sells the design, software and some of the parts", "It licenses DirectFlash; Meta buys the NAND itself"],
             ["Everpure prepaid for its NAND", "It is mainly money owed by contract manufacturers", "It has committed to US$5.8–6.7B of components in 2028, mostly bought by contract manufacturers; it makes up any shortfall"],
             ["FlashBlade is a shared-everything architecture", "The company calls it partitioned-writer", "//S and //E are partitioned scale-out; EXA separates metadata from data"],
             ["Flash is already cheaper than disk", "By one single-vendor index, it was about 18–23× dearer per TB in 2026", "Flash wins on density, on performance and where power is limited"],
             ["The more training data, the more storage matters", "Reading text for training is very light work", "The pressure comes from checkpoints, recovery and the KV cache"],
             ["Storage extends GPU memory", "The KV cache in use must be in GPU memory", "Storage keeps paused sessions and saves recomputing them"]], [28, 31, 41], "small"),
         H("Five sentences for the board"),
         OL(["**Who is Everpure?** It makes enterprise storage with flash management of its own, renewed by subscription. By IDC’s measure of external enterprise storage it is fourth in the world (3Q26, 8.8%), and its share is rising.", "**What is the moat?** One piece of software that manages raw NAND directly. It makes Everpure’s own products denser, and it can be licensed to the cloud giants.", "**How big is the AI opportunity?** Real, but contested. It leads a public benchmark from which its main rivals were absent; it is behind on references and certification.", "**What is the largest outside variable?** The price of NAND. The purchase commitment for 2028 has magnified it.", "**What one thing should we watch most?** When EXA gets a higher certification and its first customer with 10,000 GPUs."]),
         src="Atlas Ch 27, 29, 32, 40, 42, 58", short="Do not say it like this", key="dont"),
    Page(7, "Glossary: forty words that are enough", "If you can explain these forty terms in your own words, you can follow most internal discussions. Cover the right-hand column and test yourself first.",
         gloss(),
         BOX("key", "How to test yourself: point at any word and say in one sentence what it is and why it matters. If you get stuck, go back to the contents and find the page. The full atlas has 870 terms and 279 flashcards."),
         src="Atlas glossary; Ch 59, 60", short="Glossary", key="glos", cls="dense"),
    Page(7, "What is not settled, and the main sources", "Credible analysis makes clear what is not yet known. When you quote what follows, keep the qualifiers.",
         TBL(["Not yet settled", "What can be said for now"], [["Who really provides the storage for xAI", "VAST and DDN each say they do; both are company-stated"], ["Where NAND prices go in 2027", "TrendForce expects declines; Micron, Kioxia, IDC and HPE expect tight supply"], ["DDN’s true revenue", "About US$0.5B in 2025 and a target of about US$1B for 2026, both reported by press; the sources contradict each other"], ["How much of VAST’s commitments will become revenue", "The company has given no way to convert one into the other"], ["Price terms of the 2028 purchase commitment", "Not found in the filings read; it is unclear whether prices are fixed or follow the market"], ["Which arrays support the 300 TB module", "The 10-K says it has been released; no list of supported arrays was found"], ["EXA’s own data node, WEKA NeuralMesh 6 and storage hardware with BlueField-4", "By 2026-12-23, none had been seen shipping or formally announced as released"]], [40, 60], "small"),
         H("Dates worth watching"),
         UL(["**First quarter of 2027:** Everpure’s Q4 FY27 results, with the first combined annual disclosure of its newer businesses; IDC’s share figures for 4Q26.", "**First half of 2027:** DDN EXAScaler 7; whether NAND contract prices turn down as forecast.", "**Middle of 2027:** first shipments to the second hyperscale customer.", "**At any time:** a higher certification for EXA; a VAST filing to go public; new funding for WEKA or DDN."]),
         H("Main sources"),
         '<div style="font-family:\'Source Sans 3\',sans-serif;font-size:9.2pt;line-height:1.42;color:#3a4653;margin-bottom:3mm">' + inline(
         'Everpure: Form 10-K FY2026; Form 10-Q (2026-12-09); Q3 FY27 press release and prepared remarks (2026-11-18); announcement of the hyperscale partnership (2026-08-10); its own PureKVA test (2026-11-18). '
         'IDC: Worldwide Quarterly Enterprise Storage Systems Tracker (2026-03-12, 2026-09-10, 2026-12-10); AI infrastructure tracker (2026-07-21). TrendForce: NAND contract prices and revenue (2026-09-30, 2026-11-19, 2026-12-02). '
         'MLCommons: raw results of MLPerf Storage v3.0 (2026-09-01). NVIDIA: list of certified storage (read 2026-12), reference architectures for SuperPOD and NCP. IO500: SC26 production list. '
         'Results of Dell (2026-11-24), NetApp (2026-12-01), HPE (2026-11-23) and Micron (2026-12-17). Reports by Blocks & Files, StorageReview, CNBC, Reuters, Bloomberg and Forbes. '
         'Meta, Llama 3 paper (2024-07). Footnotes, URLs and retrieval dates for each item are under “Sources” in the chapters of the Everpure Tech Atlas; after removing duplicates there are 1,325 sources.') + '</div>',
         P("**About this edition.** Content as of December 23, 2026, from public information only. Numbers marked “worked example” rest on the assumptions given; what is marked “judgment” is analysis. This is the English edition of the Chinese executive overview: same content, same pictures, same page numbers. If it differs from a chapter of the atlas, the chapter prevails."),
         src="Atlas Ch 48, 54; meta/open-questions.md", short="Open questions, main sources", key="open"),
]
