"""Part 4: AI storage."""
from zh_exec.lib import *


def fig_pipe():
    st = [("Ingest", "download, gather", "big sequential writes", "cost per TB", "object, disk"), ("Curate", "clean, deduplicate", "repeated full scans", "scan bandwidth", "object + flash"), ("Training", "feed the GPUs", "random reads of samples", "no GPU may fall behind", "flash, local drives"), ("Checkpoint", "save training state", "sudden large writes", "**burst bandwidth**", "parallel file, flash"),
          ("Fine-tune", "many small jobs", "mixed", "tenant isolation", "shared flash"), ("Inference", "answer users", "KV-cache reads and writes", "**time to first token**", "GPU memory → flash"), ("RAG", "look up, then answer", "tiny random reads", "query latency", "index on flash"), ("Agents", "use tools on their own", "masses of tiny requests", "permissions, metadata", "every tier")]
    o, w = "", 82
    for i, s in enumerate(st):
        x = i * 90
        hot = i in (3, 5)
        o += B(x, 0, w, 52, s[0], s[1], "warn" if hot else "data", 12.6, 10.8, pad=2)
        if i < 7: o += A(x + w, 25, x + 90, 25, sw=1.2)
        for j in range(3):
            y = 64 + j * 46
            o += R(x, y, w, 40, "none", 3, fill="#fdeadd" if hot and j < 2 else SOFT, stroke="none")
            v = s[2 + j].replace("**", "")
            wt = 600 if "**" in s[2 + j] else 400
            ls = wrap(v, w - 6, 11.6, wt)
            o += T(x + w / 2, y + (24 if len(ls) == 1 else 17), "\n".join(ls), 11.6, INK, "middle", wt, lh=1.25)
    o += T(0, 214, "Row 1: how it reads and writes.   Row 2: what matters most.   Row 3: where the data usually lives.", 12, INK2)
    return svg(218, o)


def fig_ckpt():
    parts = [("Weights, bf16", 2, BLUE), ("Master weights, fp32", 4, "#5d9fe8"), ("First moment m", 4, ORANGE), ("Second moment v", 4, "#f8a578"), ("Gradients", 2, "#aab4bf")]
    o = T(0, 12, "Training state: 16 bytes per parameter", 13, NAVY, "start", 700)
    y = 26
    for n, v, c in parts:
        h = v * 9.6
        o += f'<rect x="0" y="{y:.1f}" width="70" height="{h - 2:.1f}" fill="{c}"/>' + T(80, y + h / 2 + 4, f"{n}: {v} bytes", 12.4)
        y += h
    o += T(0, 196, "Weights are only one-eighth; the optimizer is most of it", 12, INK2)
    o += T(300, 12, "Full training state (TB)", 13, NAVY, "start", 700) + T(712, 12, "Bandwidth to write it in 60 s", 13, NAVY, "end", 700)
    for i, (m, tb, g) in enumerate([("70B model", 1.12, 18.7), ("405B model", 6.48, 108), ("1T model", 16, 267), ("2T model", 32, 533)]):
        yy = 32 + i * 38
        o += T(368, yy + 15, m, 12.6, INK, "end", 600) + f'<path d="{bar_path(376, yy, tb * 5.1, 21)}" fill="{BLUE}"/>' + T(382 + tb * 5.1, yy + 15, f"{tb:g} TB", 12.4, INK, "start", 600)
        o += T(712, yy + 15, f"{g:g} GB/s", 13, "#b4480f", "end", 700)
    return svg(202, o)


def fig_kv():
    o = T(0, 12, "Where it is kept", 12, INK2) + T(196, 12, "Sessions one 8-GPU server can keep", 12, INK2) + T(462, 12, "Time to bring back a 128K context", 12, INK2)
    rows = [("G1  GPU memory (HBM)", "~31, after 71 GB of model weights", None, "in use; nothing to fetch", "warn"), ("G2  Host memory", "~45–90", .1, "~0.1 s", "meta"), ("G3  Local NVMe", "~700, but only this server can see them", .8, "~0.8 s", "data"), ("G3.5 / G4  Shared flash", "petabytes; any server can fetch them", 1.07, "0.13–1.1 s, by network", "data"), ("Not kept; recompute", "takes no space", 2.6, "~2.6 s, and uses the GPUs", "comp")]
    for i, (a, b, s, tx, k) in enumerate(rows):
        y = 22 + i * 38
        o += B(0, y, 180, 31, a, "", k, 13) + T(196, y + 20, b, 12.4)
        if s: o += f'<path d="{bar_path(462, y + 6, s * 42, 19)}" fill="{RED if i == 4 else BLUE}"/>'
        o += T(462 + (s * 42 + 7 if s else 0), y + 20, tx, 12.4 if i < 4 else 11.8, INK, "start", 600 if s else 400)
    return svg(214, o)


def fig_nv():
    o = ""
    st = [("Foundation", "up to 256 GPUs", "FlashBlade//EXA\nHPE X10000", 60), ("Enterprise", "up to 4,000", "NetApp AFX 1K\nNutanix", 104), ("NCP", "on the order of 100,000", "FlashBlade//S500, VAST, WEKA, DDN,\nNetApp A90, Dell F710, IBM Storage\nScale, Hitachi", 148)]
    for i, (a, b, c, h) in enumerate(st):
        x = i * 240
        o += R(x, 178 - h, 226, h, "data" if i < 2 else "dark", 4) + T(x + 113, 178 - h + 24, a, 15.4, "#fff" if i == 2 else NAVY, "middle", 700) + T(x + 113, 178 - h + 43, b, 12.6, "#d6e4f0" if i == 2 else INK2, "middle")
        o += T(x + 113, 198, "Products that stop here" if i < 2 else "Products that reach the top level", 11.8, INK2, "middle") + T(x + 113, 217, c, 12.2, INK, "middle", 600, lh=1.3)
        if i < 2: o += A(x + 200, 178 - h - 8, x + 236, 178 - h - 30, "", ORANGE, sw=2.2)
    o += T(0, 16, "Levels must be earned in order; none can be skipped →", 13, "#b4480f", "start", 600)
    return svg(258, o)


def fig_mlperf():
    r = [("EXA, 30 data nodes", 877.5), ("Azure Managed Lustre", 642.2), ("EXA, 10 data nodes", 327.6), ("Alluxio + S3 (405B model)", 147.0), ("NVIDIA AIStore, 12 nodes", 133.3)]
    return svg(158, hbars(r, 190, 610, 6, 20, 11, fmt=lambda v: f"{v:g} GiB/s", hi=["EXA, 30 data nodes", "EXA, 10 data nodes"], color="#8d98a5", size=13, lab=13))


def fig_rack():
    r = [("44 TB disk (today)", 32.6, 11), ("100 TB disk (2029 roadmap)", 74.2, 11), ("122.88 TB QLC flash", 88.5, 32), ("245.76 TB QLC flash", 176.9, 32)]
    o = T(210, 12, "Raw capacity per rack (PB)", 12.6, INK2, "start", 600) + T(706, 12, "Power per rack", 12.6, INK2, "end", 600)
    for i, (n, p, k) in enumerate(r):
        y = 24 + i * 32
        o += T(200, y + 15, n, 12.8, INK, "end") + f'<path d="{bar_path(210, y, p * 2, 21)}" fill="{BLUE if i > 1 else "#8d98a5"}"/>' + T(218 + p * 2, y + 15, f"{p:g}", 12.8, INK, "start", 600) + T(706, y + 15, f"~{k} kW", 12.8, "#b4480f" if k > 20 else INK, "end", 600)
    return svg(154, o)


def fig_rag():
    s = [("Company data", "PDFs, email, code", "comp"), ("Chunk", "a few hundred words", "comp"), ("Embed", "coordinates of meaning", "meta"), ("Vector index", "find the nearest neighbors", "meta"), ("Retrieve", "small random reads", "data"), ("To the model", "answer, with the material", "dark")]
    o = ""
    for i, (a, b, k) in enumerate(s):
        x = i * 121
        o += B(x, 16, 107, 60, a, b, k, 13.2, 11.4, pad=4)
        if i < 5: o += A(x + 107, 46, x + 121, 46)
    o += T(0, 100, "← Done in advance, updated as new files arrive →", 12, INK2) + T(712, 100, "← Run for every question; retrieval in ms →", 12, INK2, "end") + L(477, 8, 477, 88, ORANGE, 1.5, "5 4")
    return svg(106, o)


PAGES = [
    Page(4, "“AI storage” is at least eight workloads", "From ingest to agents, every step reads and writes in its own way. Ask which step the customer is at before you talk about products.",
         FIG(fig_pipe(), "The AI data pipeline. The two steps in red and orange are the ones that really strain storage: saving checkpoints, and the KV cache in inference."),
         H("The data first slims down, then swells"),
         P("Data crawled from the web exceeds 10 PB. Filtering leaves a few tens of TB of training text, and the final model’s weights are less than 1 TB. Then the pipeline starts to swell again: each checkpoint is several TB, KV caches can reach petabytes, and logs, vectors and generated content are added on top. **“Training data keeps growing, so more storage is needed” is only half right.**"),
         TBL(["Stage", "Who usually wins today {atlas judgment}", "Where Everpure stands"], [["Ingest and data lake", "Hyperscalers in the cloud; disk-based object storage on-premises", "FlashBlade//E, competing on density"], ["Training and checkpoints", "Specialists with deep ties to NVIDIA", "//S500 and EXA, catching up"], ["KV cache for inference", "Not settled; WEKA started first", "PureKVA, generally available"], ["RAG and agents", "Database and cloud vendors; still undecided", "Data Stream and Data Intelligence, early days"]], [22, 42, 36]),
         BOX("semi", "See the whole pipeline as a memory hierarchy with a prefetcher. GPU memory is L1, host memory is L2, local NVMe is the last-level cache, shared flash is main memory and object storage is the disk. The access order of training can be worked out in advance; that of inference and agents cannot."),
         BOX("ask", "“At which step do you wait for storage most often? And is the bottleneck bandwidth or latency?”"),
         src="Atlas Ch 30", short="The AI pipeline: eight workloads", key="pipe"),
    Page(4, "Training: the hard part is not reading but saving", "Training a large model is like a long game you cannot afford to lose, so you have to save often. If saving is slow, tens of thousands of GPUs wait together. If loading is slow, the cost is higher still.",
         FIG(fig_ckpt(), "Full training state = number of parameters × 16 bytes, of which about 14 bytes really go to storage. A common mistake is to count only the weights, which gives a seventh or an eighth of the true size.", "Mixed precision with the Adam optimizer. Gradients are usually not saved."),
         BOX("ex", "A 405B model training on 16,384 GPUs reads its text at a total of only about 11 MB/s; a USB stick would do. But its state is about 6.5 TB, and saving that within 60 seconds takes 108 GB/s. **Two workloads on the same system differ by a factor of about ten thousand.**"),
         P("**Why save so often?** Because something will certainly break. While Meta trained Llama 3, it had 419 unexpected interruptions in 54 days, about one every 3 hours. The larger the cluster, the more often it is interrupted."),
         TBL(["405B model, 6.5 TB of state", "Pause per save", "Compute wasted", "Storage bandwidth needed"], [["16,000 GPUs, saved synchronously", "60 s", "**10.4%**", "108 GB/s, in bursts"], ["16,000 GPUs, saved asynchronously", "2 s", "3.8%", "31 GB/s, sustained"], ["100,000 GPUs, saved synchronously", "60 s", "**25.6%**", "108 GB/s, in bursts"], ["100,000 GPUs, saved asynchronously", "2 s", "9.2%", "76 GB/s, sustained"]], [38, 16, 18, 28], "small"),
         P("**Asynchronous saving changed the business.** The GPUs first dump their state into local memory or NVMe and are computing again within seconds; a background process then moves it slowly to shared storage. A peak demand becomes a steady one, and software has removed most of the pause. So a storage vendor cannot sell peak write speed alone. Speed still helps, though: until a save has landed, a failure falls back to the one before."),
         P("The table assumes that failures rise in proportion to the number of GPUs and leaves out restart time; for asynchronous saves it counts the time the newest copy is still on its way. **Recovery is the hardest moment.** After a failure, all the GPUs read the same checkpoint at once, and metadata and cold-read bandwidth are both maxed out. In MLPerf, EXA wrote at 877.5 GiB/s and read back at 588.3 GiB/s."),
         BOX("ask", "“Are your checkpoints synchronous or asynchronous? After your last big failure, how long did recovery take, and which step was it stuck on?”"),
         src="Atlas Ch 31, 37; Meta, Llama 3 paper, 2024-07; the table is a worked example", short="Training and checkpoints", key="ckpt"),
    Page(4, "Inference: the KV cache is becoming a new storage tier", "When a model answers, it keeps a “note” on every word it has read. If the notes can be used again, nothing has to be worked out twice. That is the KV cache.",
         FIG(fig_kv(), "For a 70B-class model, the notes for each 128K context take about 43 GB. Fetching them from shared flash is about 2–20× faster than recomputing, and does not tie up the GPUs.", "Worked example: a DGX B200-class server. About 20× faster if it uses its 8 cluster ports (320 GB/s); 2.4–5× faster over the storage network alone (from NVIDIA’s minimum of 40 GB/s to 80 GB/s). Queueing and lookup are not included."),
         P("**The mechanism in one sentence.** To produce each new word the model reads all the notes again, so those in use must be in GPU memory; those not needed for now can move somewhere cheaper and be fetched when the user comes back. **Storage keeps “paused conversations”. It does not enlarge the GPU memory that is doing the computing.**"),
         P("**When does it pay?** When each GPU gets more than about 2–5 GB/s of read bandwidth, reading is faster than recomputing. Below that, it is better to recompute. So the economics depend on hit rate and bandwidth. Durability hardly matters: anything lost can be recomputed."),
         TBL(["Vendor", "Product", "Claim", "What to watch"], [["**Everpure**", "PureKVA 1.0, released 2026-06; the “20×” version delivered in Q3 FY27", "First token up to 20× faster", "In its own test, 5.4–11.5× faster than vLLM but only 1.7–2× faster than LMCache"], ["WEKA", "Augmented Memory Grid, available since 2025-11", "Up to 20× faster", "The longest commercial record; not independently verified"], ["VAST", "Open-source VUA, 2025-04; a BlueField-4 version", "75% less power", "The BlueField-4 version had not been seen shipping by 2026-12-23"], ["DDN", "Infinia and EXAScaler, connected to Dynamo", "27–55× faster", "Different baselines, so the multiples differ widely"]], [11, 33, 18, 38], "small"),
         BOX("warn", "**Ask about the baseline first.** “20× faster” usually means compared with no cache at all. In Everpure’s own test (one request at a time), the lead over open-source LMCache is only 1.7–2×."),
         P("**NVIDIA has standardized the tiers**, from G1 to G4. NIXL does the moving (the KVBM built into Dynamo was removed in version 1.8.0; users turn to the inference engines’ own offloading or to KVCR), and BlueField-4 STX adds G3.5, a tier shared by the racks of one pod. Storage vendors are competing for the same socket, and it will get harder to stand out."),
         src="Atlas Ch 32; Everpure’s own test, 2026-11-18; all vendor claims are company-stated", short="Inference and the KV cache", key="kv"),
    Page(4, "NVIDIA: the gatekeeper of AI storage deals", "It publishes reference designs, certifies storage products and has invested in several of the vendors. Most customers who buy GPUs buy storage from its list.",
         FIG(fig_nv(), "The three steps of NVIDIA-certified storage. FlashBlade//EXA is on the first; it is still two steps away from NCP.", "Certified list as read in December 2026; only representative products of some vendors are shown. DGX SuperPOD is a separate list."),
         TBL(["What certification tells you", "What it does not tell you"], [["That it works with NVIDIA’s whole hardware and software stack", "Price, cost per TB, power use"], ["That it reaches a minimum throughput at a given scale", "How it behaves when 80% full, during a rebuild or under mixed load; and it does not rank anyone"]], [50, 50]),
         P("**The bar is not really high.** Worked out from one SuperPOD configuration, the read bandwidth per GPU is less than 0.5 GB/s. Certification is a passing grade, and about a dozen vendors have it. What it does is **let you in**: without it, a product usually does not reach the shortlist of a project led by NVIDIA. All four vendors in the table below are STX partners, so that does not set anyone apart."),
         TBL(["", "Certification", "Does NVIDIA hold shares?", "Other ties"], [["VAST", "All levels + SuperPOD", "Yes (since 2021)", "Main platform of the largest neocloud"], ["WEKA", "All levels + SuperPOD", "Yes (since 2019)", "First commercial KV cache"], ["DDN", "All levels + SuperPOD", "None reported", "Storage for NVIDIA’s own Selene and Eos clusters"], ["Everpure //S500", "All levels + SuperPOD", "None reported", "The NCP entry covers HGX designs only"], ["Everpure //EXA", "**Foundation only**", "—", "—"]], [18, 23, 24, 35]),
         P("**It is moving inside storage too.** BlueField-4 STX is meant to run storage software on NVIDIA’s own chip, with 12 vendors taking part. But another design, from December 2026, sends the heaviest scan reads around the DPU: with eight GPUs sharing one BlueField-4, each gets only 12.5 GB/s, against a need of at least 35 GB/s."),
         BOX("ask", "“Of the AI deals we lost, how many were eliminated at the certification stage?”"),
         src="Atlas Ch 34; NVIDIA certified list, 2026-12; Blocks & Files, 2026-12-02", short="NVIDIA: certification and designs", key="nv"),
    Page(4, "Who buys AI storage, and what each one values", "Four kinds of buyer, four very different ways of buying. The largest does not buy finished products at all; another buys in order to rent out.",
         TBL(["Buyer", "How it buys", "What it values most", "Who is ahead now", "Everpure’s position"], [["**Hyperscalers**\nGoogle, Meta, AWS", "Writes its own software; buys components and IP", "Cost per TB, complete control", "Themselves", "Licenses DirectFlash; two customers"], ["**Neoclouds**\nCoreWeave, Lambda, Nebius", "Buys, then rents out to tenants", "Reliability, going live fast, multi-tenancy, NVIDIA certification", "VAST leads; WEKA and DDN share the rest", "Challenger: lacks a large anchor customer"], ["**Enterprise AI**\nbanks, drug makers, manufacturers", "From its existing suppliers, together with GPU servers", "Fit with current systems, easy operations", "Dell, NetApp, HPE, Everpure", "Home turf: existing customers plus FlashBlade//S"], ["**Sovereign and research**\nnational laboratories, sovereign AI", "Public tender, judged on track record", "Lustre tradition, local support", "DDN, IBM, HPE", "Rather weak: few reference cases"]], [21, 20, 22, 18, 19]),
         H("Neoclouds: storage costs little but can stop all the revenue"),
         P("CoreWeave has guided to US$37–39B of capital spending in 2026 and has a backlog of about US$132.5B. Its US$1.17B agreement with VAST is already one of the largest storage contracts made public, but on an annual basis it is only about 1% of this customer’s capital spending. Price matters less than **reliability, speed of deployment and working smoothly with NVIDIA**."),
         P("There is another side to it. CoreWeave has VAST, WEKA, DDN, IBM and Everpure on its shelf at the same time, and has also built object storage of its own. Nebul, in the Netherlands, uses DDN, NetApp and VAST together. **Winning a logo often means only winning one place on the shelf.**"),
         H("Hyperscalers: why they do not buy arrays"),
         P("Google’s Colossus, Meta’s Tectonic and AWS’s S3 are all in-house software on standard drives, at a scale large enough to spread the cost of development. AI is pushing them to use more flash, but disk has not left the stage. The opening for a supplier is in the gaps: a component or a piece of IP that is not worth their while to make."),
         BOX("semi", "The logic is the same as with in-house TPUs and Trainium chips: make the parts that are large enough in volume and can set you apart, and buy the rest. DirectFlash licensing works because flash management happens to fall under “important, but not worth keeping our own team for”."),
         BOX("ask", "“Is this customer buying storage for its own use, or to rent out?” Depending on the answer, the features, the pricing model and the contract to discuss are completely different."),
         src="Atlas Ch 35, 36; CoreWeave Q3 2026 coverage; Reuters, 2025-11-06", short="Four kinds of buyer", key="buyers"),
    Page(4, "How to read a benchmark", "With scale-out systems, the more hardware you submit, the higher the score. Until the result is worked out per rack, per kilowatt and per dollar, first place does not say much.",
         FIG(fig_mlperf(), "MLPerf Storage v3.0, checkpoint writes (September 2026). EXA came first, but VAST, WEKA, DDN, Dell, IBM and NetApp did not take part.", "The systems differ in hardware size, so this is not a ranking of quality. Alluxio used a 405B model and the others models in the 1T class, so the workloads differ."),
         TBL(["Test", "What it tests", "Credibility and blind spots"], [["**MLPerf Storage**", "Training reads, checkpoints, KV cache", "Peer-reviewed; uses simulated GPUs; vendors choose which parts to enter"], ["**SPECstorage**", "Five kinds of file workload", "Reviewed before publication; few entrants"], ["**IO500**", "Bandwidth plus metadata", "The standard in research; read the production list and the research list separately"], ["**A vendor’s own test**", "Whatever it wants to test", "Do not quote it unless you have seen the test script"]], [21, 31, 48], "small"),
         BOX("ex", "System A: 60 servers, 900 GB/s, 4 PB usable, US$9.0M. System B: 10 servers, 300 GB/s, 0.5 PB usable, US$2.4M. A’s total is three times B’s, but per million dollars B delivers 125 GB/s and A only 100. If the customer also needs 4 PB, it has to buy eight of B, which then costs about twice as much {worked example}. **Without the customer’s capacity and bandwidth requirements, there is no “better”.**"),
         H("Absence is information too, and it cuts both ways"),
         P("VAST has never taken part in MLPerf Storage and lets its customer references speak; WEKA took part in some early rounds; DDN had been in every round before this one. With rivals absent, EXA’s first place is worth less. At the same time, a customer that is buying a cluster of 10,000 GPUs may put more trust in one call to a reference customer."),
         H("Five questions to ask when you hear “number one”"),
         OL(["Which round, which test, what date?", "Who was not there?", "How many servers were used, and how many clients?", "What does it come to per rack, per kilowatt and per dollar?", "Has it been reproduced on our own workload?"]),
         src="Atlas Ch 37; MLCommons v3.0, 2026-09", short="Reading benchmarks", key="bench"),
    Page(4, "Power and density: the real case for flash", "AI data centers are short of power, not chips. The advantage of flash is that the same space holds more data. Savings on the electricity bill do not make the numbers work.",
         FIG(fig_rack(), "How much one rack can hold. Flash is about five times as dense as disk, but each rack also needs nearly three times the power, which many older data centers cannot supply. The number of drive slots is about the same; the difference is the capacity in each slot (see page @@pl_rack@@).", "Worked example: a 42U rack with at most 36U available for storage."),
         H("The electricity saved does not close the gap in purchase price"),
         TBL(["Storing 100 PB for five years", "Disk (44 TB)", "QLC flash (245.76 TB)", "Difference"], [["Electricity over five years", "2.59 GWh", "1.36 GWh", "Saves 1.2 GWh"], ["Electricity cost", "US$0.36M", "US$0.19M", "**Saves ~US$0.17M**"], ["Media cost (2026 prices)", "US$2.9M", "US$40.3M", "**Costs ~US$37M more**"], ["Media cost (mid-2025 prices)", "US$2.2M", "US$10.7M", "Costs ~US$8.5M more"], ["Number of racks", "5", "1–2", "Saves 3–4"]], [32, 20, 22, 26]),
         P("The extra spent on media is about two orders of magnitude more than the electricity saved {worked example}. Three arguments do hold up:"),
         UL(["**Bandwidth is a hard requirement.** Disk cannot deliver the read speed needed per TB.", "**Power is already capped.** The watts saved with the largest drives can run more GPUs, which is worth far more than the electricity. Even so, this alone usually does not close the gap.", "**NAND at hyperscale cost.** Customers such as Meta do not pay what enterprises pay."]),
         P("**Cold data still belongs on disk**, whether you look at price per TB or at carbon emissions from manufacturing. Seagate says its nearline capacity is largely sold out through 2028; Western Digital’s roadmap reaches 100 TB in 2029. In 2023 a Pure executive predicted that no new hard drives would be sold after 2028; analysts objected at the time."),
         BOX("warn", "“75% less power than disk”? First ask three things. Which generation of disk is it compared with? Is it one drive or the whole system? Is data reduction included?"),
         BOX("ask", "“What limits this data center: power, rack count or budget?” The three answers lead to three completely different proposals."),
         src="Atlas Ch 38; electricity at the US commercial average of US$0.1385/kWh; media prices are in the chapter", short="Power and density", key="power"),
    Page(4, "RAG and agents: the fight moves from bytes to meaning", "Companies want large models to use their own material. Whoever knows what data there is, what it means and who may see it holds the control point.",
         FIG(fig_rag(), "RAG (retrieval-augmented generation): look things up in company material first, then let the model answer. What is left of the dashed line can be done in advance; what is right of it is done for every question. Generating the answer takes extra time."),
         P("**A vector index is a problem of memory capacity.** A billion vectors of 1,024 dimensions take about 4.1 TB. In memory they cost about 16× as much in media as on flash {worked example}, so large indexes are moving to flash and object storage. That is good for flash vendors, but vector search is now also built into Postgres, Snowflake and even S3, so it is hard to charge for on its own."),
         P("**Agents turn permissions into a workload.** An agent splits one question into dozens of tool calls and hundreds of small reads, each of which must be authorized and logged. A deployment with 5,000 users makes about 10 million permission decisions a day {worked example}. The MCP protocol is becoming the common way for agents to call tools; there are already more than 10,000 public servers."),
         TBL(["Who is competing for this layer", "What they hold", "What they lack"], [["**Storage vendors**\nEverpure, VAST, NetApp, Dell", "See every write; the data is right at hand", "Coverage of other vendors’ systems has only just started; little track record"], ["**Data platforms**\nDatabricks, Snowflake", "Own the tables, the catalog and the developers", "The data has to be moved in first"], ["**Security and governance vendors**\nMicrosoft Purview, Cyera", "Tied to no storage brand; wide coverage; hold the security budget", "Far from the data; rely on periodic scans"], ["**Backup vendors**\nCohesity, Rubrik", "Hold copies of most enterprise data", "The copies are not live"]], [33, 36, 31], "small"),
         H("What it means for Everpure"),
         P("Buying 1touch for US$125M was a bet on this layer. What will decide it is **neutrality**. If Data Intelligence can scan and govern data in other vendors’ arrays, databases and SaaS, it is a business in its own right. If it serves only Everpure’s arrays, it is an extra feature that keeps existing customers a few years longer. Both outcomes are worth something, but they would be valued in completely different ways."),
         BOX("key", "Bytes can be moved. Catalogs, permissions and meaning are hard to move. This layer is stickier than any generation of hardware."),
         BOX("ask", "“When a customer buys Data Intelligence, who signs: the head of storage, or the chief information security officer?”"),
         src="Atlas Ch 33, 39; number of MCP servers: Anthropic, 2025-12", short="RAG and agents", key="rag"),
]
