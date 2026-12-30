# 42. VAST Data deep dive

> **Depth:** L2 · **Reading time:** ~20 min · **Last verified:** 2026-12-23
> **Prerequisites:** [Disaggregated shared-everything architectures](../03-system-architecture/16-disaggregated-shared-everything.md) · [Data reduction](../01-storage-fundamentals/05-data-reduction.md) · [Data protection and resilience](../01-storage-fundamentals/06-data-protection-and-resilience.md) · [AI factories and neoclouds](../05-ai-storage/35-ai-factories-and-neoclouds.md) · [Why AI-native storage vendors gained traction](41-why-ai-native-vendors-won.md)

## TL;DR

- **VAST is a software company that built a hardware architecture, then climbed up the stack.** Its base is DASE: stateless compute nodes sharing SCM plus QLC flash over NVMe-oF. On top sit the Element Store (one metadata structure for files, objects, tables and blocks), and then a growing set of "engines" sold together as the VAST AI Operating System.
- **The economics come from three mechanisms: very wide erasure codes, similarity-based data reduction, and cheap QLC.** At large scale, protection overhead falls to about 3% and data reduction is cluster-wide. That makes all-flash credible for whole datasets, not just hot tiers.
- **The business numbers are company-stated and large.** VAST cites more than US$500M in committed ARR, more than US$4B in cumulative bookings, positive operating margin and free cash flow, and a US$30B valuation in an April 2026 Series F of about US$1B, roughly half of it secondary (reported by Bloomberg). It also cites more than US$10B of customer commitments in nine months. That includes partner hardware and is neither ARR nor revenue[^81].
- **The customer base leans heavily on neoclouds and frontier labs.** CoreWeave signed a US$1.17B agreement. VAST says 9 of the top 10 frontier AI labs are users[^81] and that it is the main data platform for xAI's Colossus, a claim DDN contests. Google Cloud and Microsoft Azure routes were announced in late 2025.
- **The risks mirror the strengths.** VAST's valuation runs ahead of its disclosed revenue, it depends on partners for hardware in a volatile NAND market, its customers are concentrated, NVIDIA is spreading the same architecture to every rival, and a database play takes it into Databricks and Snowflake territory.

## Why this matters for Everpure strategy

VAST is the competitor that defined the AI-native storage category in buyers' minds. At large GPU clusters it is often the incumbent that Everpure's FlashBlade//EXA must displace or sit beside. In April 2026 its company-stated valuation reached about 25 times that of its 2020 round[^1][^2]. Its pitch has moved from "cheaper all-flash" to "the operating system for AI data." Buyers now compare storage on more than GB/s and $/TB: they also ask whether it can host embeddings, event streams, SQL tables and agent runtimes.

For a strategy team, VAST is a benchmark three ways: technically, the reference design for shared-everything disaggregation ([Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md)); commercially, proof that software on partner hardware can generate cash at scale, if the company-stated figures hold; strategically, a test of whether storage vendors can capture value above the storage layer. Everpure faces the same question with Fusion, its KV-cache work and its data-management roadmap ([Chapter 28](../04-everpure/28-platform-and-software.md)).

## Core concepts

### DASE in one paragraph, and what VAST adds

[Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md) covers the architecture in depth, so here is the short version. VAST splits a cluster into **CNodes**, stateless servers that run every protocol and data service, and **DBoxes**, enclosures of SSDs behind redundant fabric endpoints called DNodes. An NVMe-over-RDMA fabric connects the two tiers, so every CNode can reach every SSD. All state, including metadata, lives on shared persistent media: a small storage-class-memory (SCM) tier and a large QLC tier[^3]. A write is acknowledged once it is mirrored into SCM on two enclosures. Data reduction and wide-stripe erasure coding happen later, when the data migrates to QLC. Any CNode can serve any read.

![Layered diagram of the VAST AI Operating System. From bottom to top: shared media in DBoxes (DNodes, about 1% SCM or SLC, about 99% QLC); an NVMe-oF fabric; stateless compute (CNode, CNode-X with GPUs, BlueField-4 CNode inside GPU servers, EBox); the Element Store (byte-granular metadata, similarity reduction, wide erasure codes, snapshots and QoS); data services (DataStore, DataBase, DataSpace); compute engines (DataEngine, InsightEngine, AgentEngine, SyncEngine, plus announced TuningEngine and PolicyEngine); and access protocols (NFS, SMB, S3, NVMe/TCP block, Kafka API, SQL). A side column shows the Polaris control plane, the 2019–2026 sequence of additions, and the partner hardware and clouds it runs on.](../assets/diagrams/ch42-vast-architecture.svg)

*Figure 42.1 — VAST's moat is no longer the DASE hardware pattern, which rivals now copy. It is the single Element Store underneath, which lets every new layer reuse the same data without copies.*

### Hardware generations: from appliance to "runs on anything with a fabric"

VAST has changed what it ships roughly every two years. Each change pushed it further from being a box vendor:

| Generation | When | What changed | Strategic point |
|---|---|---|---|
| Universal Storage appliance | 2019 | CNodes in CBoxes, plus enclosures with Intel Optane SCM and QLC, sold by VAST[^4] | Proved DASE in production |
| Gemini model | Apr 2021 | VAST stops selling hardware. Customers buy certified hardware at cost through a partner and pay VAST a software subscription[^5][^6] | Software-like margins and revenue recognition |
| Second-source SCM | Nov 2021 | Kioxia FL6 SLC qualified alongside Optane[^7] | Insurance before Intel exited Optane in 2022 |
| Ceres DBox | Mar 2022 | NVIDIA BlueField DPUs replace x86 DNodes. The current DF-3060V2 holds 12 TB SCM and 1,352 TB QLC[^8][^9] | Density and power per PB |
| EBox | 2024–25 | CNode and DNode software on one standard server[^10] | Fits hyperscaler and cloud fleets that buy one server type |
| CNode-X | Announced Feb 2026, due later in 2026 | CNodes with two or more NVIDIA RTX PRO 6000 GPUs, sold first by Supermicro and Cisco[^11][^12][^82] | RAG, vector search and SQL run on GPUs inside the cluster |
| BlueField-4 CNode | Announced Jan 2026, hardware 2H 2026 | CNode software runs on the BlueField-4 DPU *inside GPU servers*, with access to the whole namespace[^13] | Storage controller moves into the GPU server for KV cache |
| Juno DBox | Dec 2026 | 1U enclosure built with Supermicro: 24 × 122.88 TB QLC plus 8 SCM drives, up to ~2.95 PB raw[^83] | About 2.2× the QLC of a DF-3060V2 per enclosure |

*Table 42.1 — Every VAST hardware generation either lowered VAST's own hardware exposure or moved its software closer to the GPU.*

**Semiconductor bridge.** The arc resembles a fabless chip company's path. VAST first sold a reference board (the appliance). It then licensed the design while partners handled manufacturing and inventory (Gemini and the OEMs). Most recently it has put its IP on the customer's own silicon (BlueField-4 inside the GPU server), much as an IP vendor ends up as a block inside someone else's SoC. Each step lowers capital intensity and cedes some control over the bill of materials.

### The Element Store: one metadata structure for every data type

Most storage systems keep separate metadata for each personality: a file-system inode tree, an object index, a LUN map. VAST's Element Store keeps one. Files, objects, block volumes and database tables are all "elements" in the same persistent metadata structure, which lives in SCM and which every CNode reads and writes directly over the fabric[^3]. Three consequences follow.

1. **Multiprotocol is native, not gatewayed.** An object written over S3 is the same element an NFS client sees as a file, with no translation copy. Snapshots, replication and quality-of-service apply to every protocol, so block volumes added in 2025 inherited them on day one[^14].
2. **Metadata is byte-granular.** Data is stored at its exact byte length, not padded to a 4 KB or 32 KB block[^15]. That matters for small files and for the reduction scheme below.
3. **Capacity and metadata scale together.** Because metadata lives on shared SCM, not in the DRAM of a server that owns it, adding DBoxes adds metadata capacity, and adding CNodes adds metadata processing. The cost is a fabric round trip on every metadata lookup, as described in [Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md).

The persistent tier is tiny: in a DF-3060V2, SCM is 12 ÷ 1,364 ≈ 0.9% of raw capacity[^9]. It acts as last-level cache plus page table, with QLC as bulk memory, except that this "cache" is persistent, so a power loss leaves nothing to flush.

### Similarity-based data reduction

Classic deduplication finds **identical** chunks by hash, and classic compression squeezes each chunk on its own. Both miss a common pattern in real data: chunks that are almost the same. Two checkpoint shards, two VM images or two versions of a genomics file can differ by a few bytes per block. A shifted timestamp then defeats deduplication, and per-block compression never sees the redundancy between blocks.

VAST's approach, described in its patent and engineering blog, works in three steps[^16][^17][^15]:

1. Compute a **similarity hash** for each chunk. Unlike a cryptographic hash, a similarity hash gives nearby values for chunks that share most of their bytes.
2. Group chunks with matching similarity hashes. Store one as a **reference** block.
3. Compress every other chunk in the group **against the reference** (VAST cites Zstandard-class compression with the reference used as a dictionary), so each one is stored only as a small delta. Exact duplicates collapse to pointers as before.

**Worked example (illustrative).** Take 1,000 daily snapshots of a 1 TB dataset in which 2% of the bytes change each day, scattered across blocks. Deduplication at 32 KB granularity finds few identical blocks, because nearly every block has at least one changed byte. Similarity reduction keeps one reference copy (1 TB) and stores each day's changes as deltas. That is about 0.02 TB a day plus compression overhead, or roughly 1 + 1,000 × 0.02 = 21 TB, against 1,000 TB logical, close to 48:1. On unrelated, already-compressed data such as JPEGs or encrypted video, the same machinery finds little and the ratio approaches 1:1. In January 2026 VAST's co-founder put the average across roughly 1,000 customers at 3.4:1 but the median at 1.75:1 (company-stated)[^18][^19]. A few highly reducible estates pull the average up, so the median is the better planning number.

**Semiconductor bridge.** This is base-plus-delta compression, the idea proposed for CPU caches: store a base value and small deltas for neighbouring words. VAST applies it across a whole namespace, which is only practical because the metadata that tracks the references sits in shared SCM.

**The trade-off.** Reading a delta-compressed chunk means fetching its reference too, and reduction burns CNode CPU during migration. VAST says locally decodable compression limits the extra fetch[^15], but reduction-heavy data still costs more CPU per GB/s, so CNode counts scale with workload as well as capacity.

### Locally decodable erasure codes: why wide stripes are safe

Wide stripes cut overhead but traditionally made rebuilds expensive. With Reed-Solomon k+m, rebuilding one lost strip means reading k surviving strips. VAST's locally decodable codes add structure so that a single lost strip can be rebuilt from about a quarter of the stripe[^20].

**Worked numbers.** A 146+4 stripe, which VAST reaches at about ten DBoxes in its classic layout, or at 75 or more when the cluster must also survive losing a whole DBox[^97], has an overhead of 4 ÷ 150 = 2.7%[^21]. Plain Reed-Solomon would read 146 strips to rebuild one. Reading about a quarter means roughly 37. Compare a classic 8+2 layout, at 20% overhead and 8 reads per rebuild. VAST gets 7× lower overhead for about 4.6× more rebuild reads per strip. The rebuild is spread across every CNode and SSD in the cluster, so wall-clock rebuild time stays short. On a 50 PB usable cluster the overhead gap is worth about 50 ÷ 0.8 − 50 ÷ 0.973 ≈ 11 PB of raw flash.

**Bridge.** This resembles cloud storage's local reconstruction codes, or HBM's split between cheap local on-die ECC and stronger system-level ECC: most repairs stay local, and only rare multi-failure cases fall back to the wide code.

### Protocols: NFS to Kafka on the same bytes

By late 2026 the access layer includes NFSv3/v4 (including NFS over RDMA, which VAST paired with GPUDirect Storage from 2021[^22]), SMB, S3, block over NVMe/TCP and a Kafka-compatible Event Broker. Block and Kafka arrived in early 2025[^14][^23]. VAST built the Kafka producer and consumer APIs as just another protocol module, so event topics land as tables that SQL can query. VAST claims its largest clusters handle 500 million messages per second (company-stated)[^23] [VERIFY: search-summary only]. Two choices matter:

- **Standard NFS clients, no proprietary driver.** Lustre and WEKA each need a client module on every GPU node ([Chapter 17](../03-system-architecture/17-parallel-file-systems.md)). VAST asks for none, which matters to neoclouds that run locked-down images. FlashBlade//EXA makes the same choice with standard pNFS.
- **One namespace across protocols.** A dataset ingested through S3 can be trained on through NFS and catalogued through SQL without an ETL copy.

### The AI OS stack: what each layer does and how mature it is

VAST rebranded in May 2025 as the "AI Operating System"[^24]. The label is marketing; the components are concrete:

```mermaid
flowchart TB
    subgraph S1["Shipping since 2019-2023"]
        A1["DataStore: file, object"]
        A2["DataBase: tables"]
        A3["DataSpace: global namespace"]
        A4["DataEngine: triggers and functions"]
    end
    subgraph S2["Added 2024-2025"]
        B1["InsightEngine: embeddings, RAG"]
        B2["Block and Kafka protocols"]
        B3["AgentEngine: agent runtime"]
        B4["SyncEngine: migration, catalog"]
    end
    subgraph S3["Announced Feb 2026, rolling out"]
        C1["CNode-X GPU nodes"]
        C2["TuningEngine"]
        C3["PolicyEngine"]
        C4["Polaris control plane"]
    end
    S1 --> S2 --> S3
```

*Figure 42.2 — The product stack by maturity. The storage-native layers are proven at scale, while the agent and governance layers are newer and their adoption is mostly undisclosed.*

| Component | What it does, in plain terms | First announced | Status (public sources) |
|---|---|---|---|
| DataStore | The file, object and block personalities of the Element Store | 2019 (as Universal Storage) | Shipping |
| DataBase | Columnar tables stored directly in the Element Store and queried via engines such as Trino and Spark. Now holds vectors and event topics | 2023, with the "VAST Data Platform"[^25] | Shipping |
| DataSpace | Global namespace across sites and clouds, extended to a hybrid namespace with Google Cloud in Nov 2025[^26] | 2023 | Shipping |
| DataEngine | Event triggers plus serverless functions and containers running inside the cluster[^27] | 2023 | Shipping |
| InsightEngine | Embeds new data as it lands, using NVIDIA NIM microservices triggered by DataEngine, then indexes it for retrieval[^28] | Oct 2024 | Shipping [VERIFY: GA date; one source says Mar 2025] |
| AgentEngine | Runtime for deploying agents, with MCP-compatible tool access[^24] | May 2025 | Announced. Adoption undisclosed |
| SyncEngine | Catalogues files and objects in other systems (POSIX, S3, SaaS apps such as SharePoint), then migrates and keeps them in sync[^29] | Aug 2025 | Shipping; no charge to VAST customers (company-stated) |
| TuningEngine, PolicyEngine | Fine-tuning loops; guardrails and access policy for agents[^30] | Feb 2026 | Due by end of 2026 |
| Polaris | Kubernetes-based control plane that deploys and manages VAST clusters across clouds, neoclouds and data centres[^31][^32] | Feb 2026 | Included at no extra cost; available in VAST cloud deployments, with multi-cluster orchestration to follow (company-stated) |

*Table 42.2 — "AI OS" is a bundle of storage-native services (proven) and compute or agent services (new). Diligence should treat the two halves separately.*

### I/O walkthrough: one object, three personalities

The clearest way to see the Element Store's value is to follow one piece of data through the stack. Take a pharma company ingesting microscope images for a vision model:

```mermaid
sequenceDiagram
    participant P as Instrument via S3
    participant C as Any CNode
    participant S as SCM mirror
    participant E as DataEngine trigger
    participant G as GPU on CNode-X or external
    participant D as DataBase table
    participant T as Training node via NFS
    participant Q as Analyst via SQL
    P->>C: PUT bucket/run42/img001.tif
    C->>S: write data and element metadata twice
    S-->>C: persisted
    C-->>P: 200 OK
    C->>E: new-object event fires
    E->>G: run embedding function on the image
    G->>D: insert row with path, labels, vector
    Note over C,S: later, migration reduces data and writes a wide QLC stripe
    T->>C: open /datasets/run42/img001.tif over NFS
    C-->>T: same bytes, no copy
    Q->>D: SELECT similar images WHERE label = tumor
    D-->>Q: rows with vector matches and file paths
```

*Figure 42.3 — One write serves object ingest, file-based training and SQL plus vector search. The copies a conventional stack makes between object store, file system and vector database never happen.*

**Worked example (illustrative).** Take a 10 PB image corpus. A conventional pipeline lands it in object storage, copies a working set into a parallel file system for training, and builds embeddings in a separate vector database. If the training copy is half the corpus, that is 5 PB of extra flash plus the pipelines to keep it fresh. The embeddings are small by comparison. For 2 billion images at 1,024 dimensions × 2 bytes (FP16), they come to about 2e9 × 2,048 bytes ≈ 4 TB. The win is not the vector bytes. It is eliminating the 5 PB copy and the staleness window between copies. The counter-argument is that a parallel file system or a specialised vector database may be faster at its single job, and that many enterprises already own a lakehouse ([Chapter 33](../05-ai-storage/33-rag-vector-lakehouse.md)).

### Why put GPUs and DPUs into storage nodes

CNode-X and the BlueField-4 CNode push compute in opposite directions. **CNode-X** brings GPUs into the storage cluster, so vector search (NVIDIA cuVS), data clustering and SQL (VAST cites the open-source Sirius GPU SQL engine and claims 44% faster queries, company-stated) run next to the data instead of hauling it to a GPU farm[^12]. The **BlueField-4 CNode** does the reverse. It puts the storage controller on the DPU inside each GPU server, which serves NVIDIA's inference context-memory tier for KV cache ([Chapter 32](../05-ai-storage/32-inference-and-kv-cache.md)). VAST claims 75% lower power for KV-cache operations than with separate controllers (company-stated)[^13]. Both build on VAST Undivided Attention (VUA), a KV-cache agent for GPU servers that VAST open-sourced in April 2025; it keeps prefix chunks on shared NVMe reached over RDMA, and VAST says it performs best on VAST's own namespace[^33].

The bridge is near-memory compute: move the operation to the data when its output is far smaller than its input, as in a similarity search over billions of vectors. The strategic catch is that NVIDIA published BlueField-4 STX as a reference architecture with a dozen storage partners, Everpure among them[^34]. The DPU placement is therefore not unique to VAST, and the differentiation has to come from the software.

## Business model & financials

### How VAST makes money

Since 2021 VAST has sold software, not hardware. Under **Gemini**, customers buy certified servers and enclosures at cost from a manufacturing partner and pay VAST a subscription priced on capacity, with support included. VAST says customers can renew at the same price for up to ten years (company-stated)[^5][^35]. VAST also sells through OEMs that bundle its software with their hardware (HPE, Cisco, Supermicro) and through cloud marketplaces. Per-TB prices are not public.

Two consequences matter. First, VAST's gross margin should look like a software company's, while the customer's total cost still carries full hardware cost, including NAND, which VAST neither marks up nor controls. Second, "commitments", "bookings" and "CARR" all run ahead of the revenue GAAP would recognise, so none is comparable with Everpure's revenue or subscription ARR.

### Funding and valuation

```mermaid
timeline
    title VAST Data funding and valuation milestones
    2016 : Founded by Renen Hallak, Shachar Fienblit and Jeff Denworth
    2019 : Exits stealth with about 80M dollars raised : Series B 40M dollars reported
    2020 : Series C 100M dollars at 1.2B dollars led by Next47
    2021 : Series D 83M dollars at 3.7B dollars led by Tiger Global with NVIDIA
    2023 : Series E 118M dollars at 9.1B dollars led by Fidelity
    2025 : Reuters reports talks with Alphabet and NVIDIA at up to 30B dollars
    2026 : Feb report of mostly secondary round at 25 to 27B dollars : Apr Series F about 1B dollars at 30B dollars led by Drive Capital with Access Industries : Oct Hyundai Motor and Kia invest, amount undisclosed
```

*Figure 42.4 — Valuation compounded about 25× from 2020 to 2026 on about US$1.4B of cumulative capital raised, much of the last round going to selling shareholders.*

![Two-panel bar and line chart. Panel A shows amount raised per round: Series B US$40M (reported), Series C US$100M, Series D US$83M, Series E US$118M, no amount for the reported February 2026 round, and Series F about US$1,000M, about half secondary. Panel B shows post-money valuation on a log scale rising from US$1.2B (2020) to US$3.7B (2021), US$9.1B (2023), a reported US$25–27B (February 2026) and US$30B (April 2026).](../assets/charts/ch42-funding.svg)

*Figure 42.5 — VAST raised little primary capital relative to its valuation. The 2023 and 2026 rounds both returned cash to existing holders, which is what a company that says it is cash-generative would do.*
Data: `data/ch42_funding.csv`

The details, with labels:

- **Founding.** Early 2016, by Renen Hallak (CEO, previously at XtremIO), Shachar Fienblit and Jeff Denworth. Offices are in New York with R&D in Israel[^4]. VAST came out of stealth in February 2019 with about US$80M raised across its Series A and B (company-stated at launch)[^36] [VERIFY: per-round investors for Series A and B].
- **Series C, April 2020:** US$100M at US$1.2B, led by Next47 (company-stated)[^2].
- **Series D, May 2021:** US$83M at US$3.7B post-money, led by Tiger Global with NVIDIA participating, for about US$263M raised in total (company-stated)[^37].
- **Series E, December 2023:** US$118M at US$9.1B, led by Fidelity with NEA, BOND and Drive Capital (company-stated). Part of the proceeds reportedly bought back existing shares (reported by The Information via Crunchbase News)[^38][^39].
- **2025–early 2026 talks.** Reuters, via Globes, reported talks with Alphabet and NVIDIA at up to US$30B. In February 2026, Globes reported a mostly secondary round at US$25–27B (both reported by press)[^40][^41].
- **Series F, closed April 2026:** about US$1B of primary and secondary capital at US$30B. Drive Capital led, Access Industries co-led, and NVIDIA, Fidelity and NEA participated (company-stated)[^1][^84]. Bloomberg reported that about half went to the company and half to early investors and employees through a tender (reported by Bloomberg)[^43]. Calcalist called it the largest private round in Israeli tech[^44]. Hallak has said an IPO is possible but not needed for funding[^43]. No filing had been found by 2026-12-23. Hyundai Motor and Kia added a strategic investment in October 2026, amount undisclosed[^85].

### Revenue, profitability and the "Rule of X"

VAST is private and publishes no audited financials. All of the following is company-stated unless marked otherwise:

- **Committed ARR (CARR) above US$500M** at the end of the fiscal year to 31 January 2026[^81], **cumulative bookings above US$4B**, and **positive operating margin and free cash flow**[^84][^42][^45][^46]. CARR is contracted recurring value, not recognised revenue.
- **Customer commitments above US$10B** in the nine months to 31 October 2026, from 14 of its 1,000-plus customers[^81]. This is not ARR or revenue, for three reasons. It counts commitments, not necessarily orders placed. It includes partners' hardware, which VAST does not sell under Gemini. And it is a total, not an annual rate. Read it as evidence of demand, not as the base for a multiple.
- At the Series E in late 2023, VAST cited US$1B of cumulative software bookings, more than US$200M of ARR at the end of its fiscal third quarter, and 12 consecutive quarters of positive cash flow[^38][^39][^47]. Bookings therefore roughly quadrupled in about 2.3 years. ARR (live contracts) and CARR (signed contracts, including those not yet live) are different measures, so the two figures do not give a clean growth rate.
- A **"Rule of X" score of 228%**[^42]. Bessemer defines Rule of X as revenue growth × a multiplier (about 2× for private companies) + free-cash-flow margin[^48]. VAST did not disclose the components. **Worked inference:** if the FCF margin is between 10% and 30%, 228 = 2g + FCF implies growth of about 99–109%. With a 3× multiplier, which some analysts use[^49], it implies about 66–73%. In other words, the score is consistent with revenue growing by roughly two-thirds to double. That is an inference, not a disclosure.
- Press and analyst estimates vary widely. Sacra estimated about US$200M ARR in January 2025 (estimated)[^50], which matches VAST's own late-2023 figure and is probably stale. Blocks & Files speculated that run-rate "could even be topping $2 billion" after the CoreWeave deal (speculation, not a disclosure)[^51]. The gap between CARR (>US$0.5B) and that speculation is a definitions problem: multi-year bookings booked up front versus annualised recurring value.
- **Headcount:** about 1,200, roughly a third in Israel, as of March 2026 (reported)[^52] [VERIFY: headcount].

**Worked valuation multiple.** US$30B ÷ US$0.5B CARR = **60× trailing CARR**. If CARR doubles in FY2027, which is consistent with the Rule of X inference, the forward multiple is about 30×. For scale, Everpure reported US$2.2B of subscription ARR in Q3 FY27[^86]. That is roughly four times VAST's CARR, though the definitions differ and Everpure also books large product revenue.

## Customers & go-to-market

### Who buys

| Segment | Named customers or partners (public) | What they buy VAST for |
|---|---|---|
| Neoclouds | CoreWeave (US$1.17B multi-year deal)[^54], Lambda, Crusoe, Core42, Nebius[^55], Nscale[^56] | Multi-tenant shared storage behind GPU fleets, resold as a service |
| Frontier labs | xAI Colossus. VAST says it is the primary platform. DDN also claims a primary role[^57][^58] | Training data, checkpoints, model stores at 100k+ GPU scale |
| Sovereign AI | Aleria, Abu Dhabi: long-term nine-figure agreement (Dec 2026)[^87]. DDN had published Aleria as a customer in March 2026 | Sovereign AI infrastructure |
| Hyperscaler channels | Google Cloud managed service (Nov 2025)[^59]; Azure Native ISV Service (announced Nov 2025)[^60] | Hybrid namespace and cloud bursting |
| Enterprise and research via OEMs | HPE GreenLake for File (since Apr 2023)[^61]; Cisco UCS (Oct 2024)[^62]; Supermicro[^11] | All-flash file and object consolidation, AI pilots |

*Table 42.3 — VAST's revenue concentration is in the top two rows. The OEM and cloud rows are its route to diversification.*

**CoreWeave.** The deal is US$1.17B (reported by Reuters on 2025-11-06, confirmed by VAST). It makes the VAST AI OS CoreWeave's primary data platform. VAST said contracts like this usually run three to five years, without giving terms[^54][^63]. The Next Platform called CoreWeave VAST's "customer number one"[^64]. **Rough concentration arithmetic:** US$1.17B is about 29% of the US$4B cumulative bookings figure, though the timing of when each was booked is undisclosed. The November figures agree: more than US$10B from 14 customers averages above US$0.7B each (worked), and four passed US$1B[^81].

**xAI: contested.** VAST's co-founder said xAI uses VAST "primarily," while adding that this does not mean exclusively. DDN's president called DDN the "primary and main" provider for Grok 3's first phase[^57][^58]. In October 2025 Blocks & Files reported that xAI was using VAST in its Colossus expansion, while noting that DDN also has a storage role at the site[^56]. xAI has not published a split. The defensible statement is "both supply Colossus; the split is unknown."

**Cloud routes.** On Google Cloud, VAST runs as a fully managed service with Marketplace billing and TPU support[^59]. The Azure offering was announced at Ignite in November 2025 as an Azure Native ISV Service on local-NVMe VMs. Its general-availability status was unclear in public sources at the time of writing[^60] [VERIFY: Azure GA].

**OEMs.** HPE GreenLake for File runs VAST software on Alletra MP hardware, but HPE decides which VAST features ship, and object was not offered at launch[^65]. HPE also sells its own X10000, so it is both partner and competitor. Lenovo has run seller training on VAST with ThinkSystem servers (July 2025), but no Lenovo OEM launch was found[^66] [VERIFY: Lenovo OEM status].

### How it sells

VAST's direct team chases the largest deals (neoclouds and labs), while OEMs extend reach into enterprise accounts. NVIDIA is a co-seller in all but name: an investor since 2021, it launched its AI Data Platform and STX designs with VAST as a partner[^67][^34], and its certified-storage list carries VAST at every level, from Foundation to NCP and DGX SuperPOD[^92]. VAST has never submitted to MLPerf Storage, in any round from v0.5 (2023) to v3.0 (2026); it sells on reference customers rather than peer-reviewed benchmarks[^68][^69]. It does have two entries on the IO500 SC26 Production list, at #31 and #38[^88].

## Why it gained traction

[Chapter 41](41-why-ai-native-vendors-won.md) covers the category-level reasons. For VAST specifically, the steelman has six parts:

1. **It bet on the right media curve early.** It designed for QLC, SCM and NVMe-oF in 2016, before all three matured, and incumbents could not retrofit that design onto dual-controller or shared-nothing code.
2. **It made flash cheap enough for "all the data."** Wide codes at about 3% overhead plus global reduction let VAST pitch one flash tier instead of flash plus disk, which suits AI jobs that reread whole datasets each epoch.
3. **It fit neocloud operations.** A neocloud needs standard NFS clients, multi-tenancy, a single namespace, and the ability to add throughput or capacity independently as tenants change. DASE gives all four.
4. **It chose the software model before AI demand arrived.** Gemini (2021) meant that when GPU clusters exploded in 2023–2025, VAST could scale bookings without a manufacturing balance sheet.
5. **It stayed close to NVIDIA.** NVIDIA invested from the Series D, early GPUDirect Storage work over NFS-RDMA followed, and NVIDIA launches have featured VAST since. In AI infrastructure, NVIDIA's reference designs are de facto procurement lists.
6. **It sold a story and then shipped against it.** The "operating system" framing is ambitious, but VAST has shipped a database, event streaming, block and agent tooling at a cadence rivals have struggled to match.

## Risks & open questions

| Risk | Why it matters | What would reduce it |
|---|---|---|
| Valuation ahead of revenue | 60× trailing CARR. About half the Series F was secondary, and an IPO would test the number publicly | Audited revenue, an S-1, or commitments visibly turning into CARR |
| Hardware dependency in a volatile NAND market | VAST passes hardware through at cost, so customers bear price swings and deployments can slip. VAST pitches its reduction as a hedge[^71]. The outlook is contested: TrendForce forecasts price declines from 2Q27, Micron sees tightness into 2028[^89][^90] | Falling prices, or proof that the 200+ EB of flash supply agreements VAST claims through 2029 (company-stated)[^81] are firm |
| Customer concentration | 14 customers make up the >US$10B of commitments[^81]; one equals about 29% of cumulative bookings. Neocloud demand depends on GPU financing cycles | Enterprise and cloud-marketplace growth disclosed separately |
| NVIDIA commoditising the pattern | STX and BlueField-4 give every partner the same DPU-in-GPU-server design[^34]. NetApp, HPE and Everpure ship disaggregated systems ([Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md)) | Software features rivals cannot match, such as the single Element Store across tables and files |
| Moving up-stack | DataBase, AgentEngine and TuningEngine compete with Databricks, Snowflake, vector databases and NVIDIA's own software. Buyers in those categories are different people | Public reference customers for DataBase and AgentEngine |
| OEM partners as competitors | HPE sells X10000, Cisco and Supermicro sell rivals too, and HPE controls which VAST features ship[^65] | Direct, cloud and neocloud channels outgrowing OEMs |
| Few independent benchmarks | Absent from MLPerf Storage v0.5–v3.0[^68]; two IO500 entries[^88] | Entering a public benchmark round |

*Table 42.4 — Most of VAST's risks are the flip side of choices that made it successful: software-only, NVIDIA-aligned, neocloud-first and platform-ambitious.*

Open questions worth tracking: how much of CARR is CoreWeave; how fast commitments become orders and revenue; when the BlueField-4 CNode ships (due 2H 2026; no vendor's STX or CMX storage shipment had been found by 2026-12-23, and NVIDIA's November results release mentions neither[^91]); whether DataBase wins workloads that do not start as storage; and Jeff Denworth's role: one Israeli outlet questioned it in 2026[^72], though he was still briefing press for VAST in January 2026[^19] [VERIFY: Denworth's current title and remit].

## Strategic relevance to Everpure

Options a strategy team might evaluate, based on public information:

1. **Compete head-on at large AI scale with FlashBlade//EXA.** EXA's case against VAST is a shorter data path (client to data node, no CNode hop), standard pNFS, Purity's metadata engine, and peer-reviewed MLPerf v3.0 results in a round VAST skipped ([Chapter 27](../04-everpure/27-flasharray-and-flashblade.md)). The gaps are reference customers at 100k-GPU scale, DFM-based data nodes, and NVIDIA certification beyond the entry level (Foundation)[^92].
2. **Use NAND supply as a wedge, with care.** Everpure (NYSE: P, formerly PSTG) designs its own DirectFlash Modules and buys NAND as a large volume buyer ([Chapter 26](../04-everpure/26-purity-and-directflash.md)). If supply stays tight, a vendor that can guarantee delivery may matter more than one with a lower software fee. The counter-case is now stronger. VAST claims its own supply agreements[^81]. And if prices fall from 2Q27, as TrendForce forecasts[^89], hardware at cost gets cheaper while Everpure must take US$5.8–6.7B of components during calendar 2028[^93] ([Chapter 48](48-media-suppliers-and-nand-cycle.md)).
3. **Match the platform story selectively, not wholesale.** Everpure already has KV-cache work (KVA), Data Stream and Fusion. The open question is which of VAST's up-stack layers buyers actually pay for. The evidence so far points to the storage-native ones (multiprotocol, global namespace, event triggers) rather than agent runtimes.
4. **Coexist inside neoclouds.** CoreWeave also lists Everpure among its dedicated-storage partners[^73]. Neoclouds multi-source, so a second-source position is a realistic entry point.
5. **Watch the IPO.** A VAST S-1 would give the first audited view of AI-native storage economics: gross margin, how commitments and bookings turn into revenue, and customer concentration. That would reset the benchmark for Everpure's own valuation conversation. Acquiring VAST at a US$30B private mark would be a transformational, likely stock-heavy deal for any storage incumbent, with OEM-channel conflicts attached. Smaller up-stack assets are the more common pattern, as NetApp's 2026 purchase of DataPelago shows[^74] [VERIFY: deal date and terms] ([Chapter 46](46-incumbents.md)).

## How Everpure approaches it vs. competitors

| Dimension | VAST AI OS | Everpure FlashBlade//EXA |
|---|---|---|
| Architecture | DASE: stateless CNodes share all SSDs over NVMe-oF[^3] | Metadata/data split: Purity//FB metadata core plus data nodes running Purity//DN[^75] |
| Data path | Client → CNode → DBox (two fabric hops) | Client → data node directly over RDMA after a pNFS layout fetch |
| Metadata home | Shared SCM, accessed by any CNode | DFM-based FlashBlade blades |
| Media | SCM/SLC plus commodity QLC SSDs | Metadata on DFMs. Data nodes are third-party NVMe servers; no evidence that planned DFM data nodes had shipped by December 2026[^94] |
| Protection and reduction | Locally decodable codes to 146+4 (2.7%). Global similarity reduction | Purity reduction on the metadata core. Data-node protection on a separate release train ([Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md)) |
| Protocols | NFS/RDMA, SMB, S3, NVMe/TCP block, Kafka, SQL | pNFS (NFSv4.1 metadata over TCP, data over RDMA); S3 over RDMA added with early-release constraints[^96] |
| Up-stack services | DataBase, DataEngine, InsightEngine, AgentEngine and more | KVA for KV cache, Fusion control plane, Data Stream preview[^76] |
| Public benchmarks | None in MLPerf Storage; two IO500 entries[^88] | MLPerf v3.0: 877.5 GiB/s checkpoint write (average of two runs), 1,623.4 GiB/s KV-cache read (better of two); no training result[^68][^95] |
| NVIDIA-Certified Storage list, Dec 2026 | Foundation, Enterprise, NCP and SuperPOD[^92] | Foundation only (up to 256 GPUs)[^92] |
| Business model | Software subscription. Hardware at cost via partners or OEMs | Everpure metadata hardware plus software. Data nodes customer-sourced with a 160 TiB entitlement each[^77] |
| Scale proof points | CoreWeave, xAI (contested), neoclouds | Meta hyperscale DFM deal (adjacent)[^78]; first enterprise EXA customer in Q4 FY26[^79] |

*Table 42.5 — VAST leads on breadth of services, data reduction and installed scale. EXA leads on data-path simplicity and has peer-reviewed MLPerf results where VAST has none. Everpure contracts for its own media supply.*

The steelman for VAST in this comparison is that breadth compounds. Every new engine runs on the same Element Store, so each one makes the platform harder to remove. The steelman for EXA is that at the 1–10 TB/s frontier the bottleneck is metadata and the data path, not the number of personalities, and EXA removes a hop there. Which matters more depends on the buyer. A neocloud selling storage-as-a-service values breadth. A lab running one giant training job values throughput per dollar and per watt. [Chapter 45](45-head-to-head.md) runs the four-way comparison including WEKA and DDN.

## History and trajectory

```mermaid
timeline
    title VAST Data product and corporate milestones
    2016 : Founded with a disaggregated design
    2019 : Universal Storage launches out of stealth
    2021 : Gemini software model : NFS over RDMA with GPUDirect Storage
    2022 : Ceres DBox with BlueField DPUs
    2023 : VAST Data Platform with DataBase : HPE GreenLake for File
    2024 : InsightEngine with NVIDIA NIM : Cisco UCS route
    2025 : Block and Kafka : VUA KV cache open-sourced : AI OS and AgentEngine : CoreWeave 1.17B deal : Google Cloud and Azure
    2026 : BlueField-4 CNode : CNode-X and Polaris : Series F at 30B : Over 10B of customer commitments : Juno DBox
```

*Figure 42.6 — VAST added a major layer roughly every year. Since 2023 the additions have been software services more than hardware.*

The trajectory has three phases: a storage architecture (2016–2020), a software business with a data platform (2021–2023), and since 2024 an AI infrastructure company that happens to store data. Signals for 2027 are confirmed CNode-X and BlueField-4 shipments, TuningEngine and PolicyEngine general availability (due by end-2026)[^30], a possible IPO[^43], and whether commitments convert to CARR and broaden beyond neoclouds.

## Numbers that matter

| Metric | Value | Context | Source / date |
|---|---|---|---|
| Valuation | US$30B | Series F, company-stated; ~25× the 2020 round | CNBC / VAST, 2026-04[^1] |
| Series F size | ~US$1B, ~half secondary | Led by Drive Capital, Access Industries co-lead | VAST, 2026-04-22[^84]; Bloomberg, 2026-04[^43] |
| Committed ARR | >US$500M | At FY end, 31 January 2026, company-stated; not revenue | VAST, 2026-04-22[^84] |
| Customer commitments | >US$10B | Feb–Oct 2026, 14 customers, includes partner hardware, company-stated; not ARR or revenue | Blocks & Files, 2026-11-05[^81] |
| Cumulative bookings | >US$4B | Up from ~US$1B at end-2023, company-stated | 2026-04[^42]; 2023-12[^38] |
| Rule of X | 228% | Implies ~100% growth at 10–30% FCF margin (worked inference) | 2026-04[^42]; Bessemer[^48] |
| CoreWeave agreement | US$1.17B | Multi-year; ~29% of cumulative bookings (worked) | Reuters, 2025-11-06[^54] |
| Valuation ÷ CARR | ~60× | Worked example | Worked example |
| Widest stripe overhead | 2.7% (146+4) | ≥75 DBoxes if one may fail; ~10 if not | VAST blog[^21] |
| SCM share of raw | ~0.9% | DF-3060V2 DBox | VAST KB[^9] |
| Headcount | ~1,200 | ~1/3 in Israel, reported | HPCwire, 2026-03[^52] |

## Conversation playbook

**Questions for a PM**

1. *"In the last ten EXA deals against VAST, what decided the outcome?"* A strong answer separates neocloud from lab and enterprise deals. It names the deciding factor in each (reference customers, NFS versus pNFS client support, $/TB under NAND inflation, up-stack features), and admits where VAST's breadth won.
2. *"Which VAST AI OS features show up in RFPs as requirements, not nice-to-haves?"* A strong answer distinguishes multiprotocol on one namespace and event triggers, which appear often, from AgentEngine-style features, which rarely gate deals. It says how Everpure covers the ones that do.
3. *"How does the NAND cycle change our competitive pitch against a software-only vendor?"* A strong answer quantifies the hardware share of total cost of ownership for a 50 PB deal, explains Everpure's supply position versus at-cost white-box hardware, says what happens if prices fall, and avoids overclaiming price guarantees.

**Questions for an engineer**

1. *"Walk me through a 1 GB/s write on VAST versus EXA: fabric crossings, persistence point, and where reduction happens."* A strong answer gives roughly 4× back-end traffic for VAST's mirror-then-migrate path ([Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md)) and the direct data-node write for EXA, and says where each spends CPU.
2. *"Is similarity reduction a real advantage on AI training data?"* A strong answer says it helps on checkpoints, versions, logs and near-duplicate corpora. It helps little on compressed media and tokenised shards. It asks for measured ratios, not marketing medians.
3. *"What does BlueField-4 STX change for us?"* A strong answer explains that the DPU-resident controller becomes a shared NVIDIA pattern. It identifies the software that still differentiates (metadata engine, reduction, multi-tenancy) and the timeline for EXA's STX alignment.

**Don't say this:**

- "VAST is a hardware company." It has sold software on partner hardware since 2021.
- "VAST has US$2B of ARR." That is press speculation. The company-stated figure is more than US$500M of CARR.
- "VAST has US$10B of revenue." It has more than US$10B of customer commitments, partner hardware included.
- "VAST powers xAI." Both VAST and DDN claim a primary role at Colossus, and the split is unknown.
- "VAST's data reduction is 3:1." That is close to its customer *average* (3.4:1); the company-stated median is 1.75:1, and the ratio depends entirely on the data.
- "FlashBlade//EXA beat VAST in MLPerf." VAST did not enter.
- "The AI OS is all shipping." Several engines and CNode-X were announced in 2026 with GA targeted for later in the year.

## Going deeper (optional, L3 pointers)

- VAST's US patent application 2019/0379394 on global similarity-based compression[^16], and its engineering blog series on locally decodable codes[^20].
- Lockwood et al., PDSW'21, for an independent benchmark of a VAST system's read and write behaviour[^80].
- VAST knowledge-base pages on DBox high availability, rack resiliency and data reduction, for stripe and failure-domain rules.
- NVIDIA's BlueField-4 STX and inference context-memory documentation, to see which parts of the KV-cache design are NVIDIA's and which are VAST's.

## Key terms

- **Element Store** — VAST's single metadata and data structure underneath every protocol and service.
- **Similarity-based data reduction** — compressing near-duplicate chunks as deltas against a shared reference block.
- **Locally decodable erasure code** — a wide erasure code that rebuilds a lost strip from a fraction of the stripe.
- **VAST AI Operating System** — VAST's 2025 umbrella brand for DataStore, DataBase, DataSpace and its compute engines.
- **CNode-X / EBox / Ceres** — GPU-equipped compute node, converged server, and BlueField-based storage enclosure.
- **Gemini** — VAST's model of hardware at cost plus a capacity-priced software subscription.
- **Committed ARR (CARR)** — annualised value of signed recurring contracts, including those not yet live.
- **Rule of X** — Bessemer's growth-weighted variant of the Rule of 40.
- See the [glossary](../glossary.md) for the rest.

## Sources

[^1]: CNBC, "Nvidia backs AI company Vast Data at $30 billion valuation," 2026-04-22. https://www.cnbc.com/2026/04/22/nvidia-backs-ai-company-vast-data.html (retrieved 2026-11-01).
[^2]: VAST Data, "VAST Data Raises $100 Million in Series C Funding at $1.2 Billion Valuation to Democratize Flash for All Data" (press release), 2020-04. https://vastdata.com/news-post/vast-data-raises-100-million-in-series-c-funding-at-1-2-billion-valuation-to-democratize-flash-for-all-data (retrieved 2026-11-01).
[^3]: VAST Data, "How it works," n.d. https://vastdata.com/how-it-works (retrieved 2026-11-01).
[^4]: Blocks & Files, "VAST Data's business sitrep," 2019-02-26. https://blocksandfiles.com/2019/02/26/vast-datas-business-sitrep/ ; StorageReview, "VAST Data emerges from stealth with Universal Storage," 2019-02. https://www.storagereview.com/news/vast-data-emerges-from-stealth-with-universal-storage (retrieved 2026-11-01).
[^5]: Blocks & Files, "VAST Data exits hardware business, pivots to software subscriptions," 2021-04-06. https://blocksandfiles.com/2021/04/06/vast-data-software-subscriptions-pivot/ (retrieved 2026-11-01).
[^6]: The Next Platform, "VAST Data Sheds Hardware Business To Tackle Largest Users," 2021-04-06. https://www.nextplatform.com/2021/04/06/vast-data-sheds-hardware-business-to-tackle-largest-users/ (retrieved 2026-11-01).
[^7]: Blocks & Files, "VAST Data lessens Optane SSD dependency," 2021-11-05. https://blocksandfiles.com/2021/11/05/vast-data-lessens-optane-ssd-dependency/ (retrieved 2026-11-01).
[^8]: Blocks & Files, "VAST Data launches Ceres storage drive enclosure," 2022-03-22. https://blocksandfiles.com/?p=37064 (retrieved 2026-11-01).
[^9]: VAST Data Knowledge Base, "DBox DF-3015V2/DF-3060V2 Ceres Datasheet," n.d. https://kb.vastdata.com/docs/dbox-df-3015v2df-3060v2-ceres-datasheet (retrieved 2026-11-01).
[^10]: Blocks & Files, "VAST enters 2025 with consolidated EBox and GCP support," 2025-01-15. https://blocksandfiles.com/2025/01/15/vast-enters-2015-with-consolidated-ebox-and-gcp-support/ (retrieved 2026-11-01).
[^11]: Supermicro, "Supermicro and VAST Data launch new enterprise AI data platform solution (NVIDIA)" (press release), 2026-02-25. https://www.supermicro.com/de/pressreleases/supermicro-and-vast-data-launch-new-enterprise-ai-data-platform-solution-nvidia (retrieved 2026-11-01).
[^12]: HPCwire, "VAST adds GPUs into clusters with CNode-X," 2026-02-25. https://www.hpcwire.com/2026/02/25/vast-adds-gpus-into-clusters-with-cnode-x/ ; VAST Data via GlobeNewswire, "VAST Data Introduces End-to-End Fully Accelerated AI Data Stack with NVIDIA," 2026-02-25. https://www.globenewswire.com/news-release/2026/02/25/3244905/0/en/VAST-Data-Introduces-End-to-End-Fully-Accelerated-AI-Data-Stack-with-NVIDIA.html (retrieved 2026-11-01).
[^13]: StorageNewsletter, "CES 2026: Vast Data Redesigns AI Inference Architecture for the Agentic Era with Nvidia," 2026-01-07. https://www.storagenewsletter.com/2026/01/07/ces-2026-vast-data-redesigns-ai-inference-architecture-for-the-agentic-era-with-nvidia/ ; NAND Research, "VAST's novel approach to NVIDIA's new Inference Context Memory Storage platform," 2026-01. https://nand-research.com/research-note-vasts-novel-approach-to-nvidias-new-inference-context-memory-storage-platform/ (retrieved 2026-11-01).
[^14]: VAST Data blog, "The latest VAST release is all about the protocols," n.d. (2025). https://vastdata.com/blog/the-latest-vast-release-is-all-about-the-protocols ; TechTarget, "Block storage and Kafka events come to Vast Data Platform," 2025-02. https://www.techtarget.com/searchstorage/news/366619465/Block-storage-and-Kafka-events-come-to-Vast-Data-Platform (retrieved 2026-11-01).
[^15]: VAST Data blog, "Breaking data reduction trade-offs with global compression," n.d. https://vastdata.com/blog/breaking-data-reduction-trade-offs-with-global-compression (retrieved 2026-11-01).
[^16]: US Patent Application 2019/0379394, "System and method for global data compression," 2019 (via Justia). https://patents.justia.com/patent/20190379394 (retrieved 2026-11-01).
[^17]: Blocks & Files, "VAST Data reduction," 2019-02-26. https://blocksandfiles.com/2019/02/26/vast-data-reduction/ (retrieved 2026-11-01).
[^18]: VAST Data, "Scaling Through Flash Scarcity" (webinar), n.d. https://www.vastdata.com/events/scaling-through-flash-scarcity (retrieved 2026-11-01).
[^19]: Blocks & Files, "VAST Data's flash reclaim attacks competitors' installed bases," 2026-01-13. https://www.blocksandfiles.com/ai-ml/2026/01/13/vast-datas-flash-reclaim-attacks-competitors-installed-bases/4090394 (retrieved 2026-11-01; search extract only).
[^20]: VAST Data blog, "Beyond Better Codes (Providing Resilience Efficiently, Part II)," n.d. https://vastdata.com/blog/providing-resilience-efficiently-part-ii (retrieved 2026-11-01).
[^21]: VAST Data blog, "Bringing rack-level resilience to VAST, part one," n.d. https://www.vastdata.com/blog/bringing-rack-level-resilience-to-vast-part-one (retrieved 2026-11-01).
[^22]: Blocks & Files, "GPUDirect Storage hitting the streets to VAST acclaim," 2021-06-28. https://www.blocksandfiles.com/file/2021/06/28/gpudirect-storage-hitting-the-streets-to-vast-acclaim/1611092 (retrieved 2026-11-01).
[^23]: The Next Platform, "VAST Data builds out data platform with block storage and Kafka streams," 2025-02-21. https://www.nextplatform.com/2025/02/21/vast-data-builds-out-data-platform-with-block-storage-and-kafka-streams ; StorageReview, "VAST Data introduces fully unified AI data platform and launches Event Broker," 2025-02. https://www.storagereview.com/news/vast-data-introduces-fully-unified-ai-data-platform-and-launches-event-broker (retrieved 2026-11-01).
[^24]: Blocks & Files, "VAST Data launches AI operating system," 2025-05-21. https://www.blocksandfiles.com/ai-ml/2025/05/21/vast-data-launches-ai-operating-system/1613219 (retrieved 2026-11-01).
[^25]: The Next Platform, "VAST Data: What controls the data is more important than what stores it," 2026-02-27. https://www.nextplatform.com/store/2026/02/27/vast-data-what-controls-the-data-is-more-important-than-what-stores-it/4092860 (retrieved 2026-11-01).
[^26]: SDxCentral, "Google Cloud enlists VAST Data to support AI multi-environment deployments," 2025-11. https://www.sdxcentral.com/news/google-cloud-enlists-vast-data-to-support-ai-multi-environment-deployments/ (retrieved 2026-11-01).
[^27]: Futuriom, "VAST Data Declares Itself an AI Operating System," 2025-05. https://www.futuriom.com/articles/news/vast-data-declares-itself-an-ai-operating-system/2025/05 (retrieved 2026-11-01).
[^28]: Blocks & Files, "VAST InsightEngine," 2024-10-01. https://blocksandfiles.com/2024/10/01/vast-insightengine/ (retrieved 2026-11-01).
[^29]: SiliconANGLE, "VAST Data's SyncEngine helps AI agents tap unstructured data from every source," 2025-08-21. https://siliconangle.com/2025/08/21/vast-datas-syncengine-helps-ai-agents-tap-unstructured-data-every-source/ ; Blocks & Files, "VAST targets data sprawl with new SyncEngine utility," 2025-08-21. https://www.blocksandfiles.com/ai-ml/2025/08/21/vast-targets-data-sprawl-with-new-syncengine-utility/1598432 (both retrieved 2026-11-01).
[^30]: HPCwire, "VAST Data Expands AI Data Stack, Keeps Eye on North Star," 2026-02-25. https://www.hpcwire.com/2026/02/25/vast-data-expands-ai-data-stack-keeps-eye-on-north-star/ (retrieved 2026-11-01).
[^31]: Let's Data Science, "VAST Data Unveils AI Operating Enhancements," 2026-02 (secondary summary of VAST Forward 2026 announcements). https://letsdatascience.com/news/vast-data-unveils-ai-operating-enhancements-dd19113a (retrieved 2026-11-01).
[^32]: StorageNewsletter, "VAST Forward 2026: VAST Data Introduces Polaris to Orchestrate Globally Distributed AI Data Infrastructure Across Hybrid Multicloud Environments," 2026-03-04. https://www.storagenewsletter.com/2026/03/04/vast-forward-2026-vast-data-introduces-polaris-to-orchestrate-globally-distributed-ai-data-infrastructure-across-hybrid-multicloud-environments/ ; SiliconANGLE, "VAST Data expands AI operating system with global control plane…," 2026-02-25. https://siliconangle.com/2026/02/25/vast-data-expands-ai-operating-system-global-control-plane-zero-trust-agent-framework-deeper-nvidia-integration/ (both retrieved 2026-11-01).
[^33]: Blocks & Files, "VAST's VUA flash caching virtually expands GPU server memory for AI token generation," 2025-04-25. https://blocksandfiles.com/2025/04/25/vasts-vua-flash-caching-virtually-expands-gpu-server-memory-for-ai-token-generation/ ; VAST Data blog, "Open and Undivided Attention," 2025. https://www.vastdata.com/blog/open-and-undivided-attention (both retrieved 2026-11-01).
[^34]: StorageNewsletter, "Nvidia GTC 2026: Nvidia Launches BlueField-4 STX Storage Architecture With Broad Industry Adoption," 2026-03-17. https://www.storagenewsletter.com/2026/03/17/nvidia-gtc-2026-nvidia-launches-bluefield-4-stx-storage-architecture-with-broad-industry-adoption/ (retrieved 2026-11-01).
[^35]: VAST Data, "What is Gemini," n.d. https://vastdata.com/what-is-gemini (retrieved 2026-11-01).
[^36]: Crunchbase News, "VAST Data secures $100M for storage, triples valuation to $1.2B," 2020-04. https://news.crunchbase.com/news/vast-data-secures-100m-for-storage-triples-valuation-to-1-2b (retrieved 2026-11-01).
[^37]: StorageNewsletter, "Vast Data Raised $83 Million, Total Reaching $263 Million," 2021-05-05. https://www.storagenewsletter.com/2021/05/05/vast-data-raised-83-million-total-reaching-263-million/ (retrieved 2026-11-01).
[^38]: Blocks & Files, "VAST Data funding," 2023-12-06. https://blocksandfiles.com/2023/12/06/vast-data-funding/ (retrieved 2026-11-01).
[^39]: Crunchbase News, "Unicorn VAST Data valuation doubles (Fidelity)," 2023-12. https://news.crunchbase.com/ai/unicorn-vast-data-valuation-doubles-fidelity (retrieved 2026-11-01).
[^40]: Globes, "Storage co Vast Data raising several billion dollars - report," 2025. https://en.globes.co.il/en/article-storage-co-vast-data-raising-several-billion-dollars-report-1001517875 (retrieved 2026-11-01).
[^41]: Blocks & Files, "VAST Data plans funding round so early stockholders can get cash," 2026-02-05. https://www.blocksandfiles.com/file/2026/02/05/vast-data-plans-funding-round-so-early-stockholders-can-get-cash/4090372 (retrieved 2026-11-01).
[^42]: Futurum, "VAST Data Valuation Triples. Can a Unified Platform Scale AI Globally?," 2026-04. https://futurumgroup.com/insights/vast-data-valuation-triples-can-a-unified-platform-scale-ai-globally/ ; VAST Data, "VAST Data Valued at $30 Billion as AI Drives a New Infrastructure Stack" (press release), 2026-04-21. https://www.vastdata.com/press-releases/vast-series-f-financing-at-30-billion-valuation (retrieved 2026-11-01).
[^43]: Bloomberg, "Nvidia-Backed Vast Data Triples Value to $30 Billion, Mulls IPO," 2026-04. https://news.bloomberglaw.com/private-equity/nvidia-backed-vast-data-triples-value-to-30-billion-mulls-ipo (retrieved 2026-11-01).
[^44]: Calcalist (CTech), "Vast Data closes round at $30 billion valuation," 2026-04. https://www.calcalistech.com/ctechnews/article/b8kyeze8s (retrieved 2026-11-01).
[^45]: Wamda, "VAST Data closes Series F round at $30B valuation," 2026-04. https://www.wamda.com/2026/04/vast-data-closes-series-f-round-30b-valuation (retrieved 2026-11-01).
[^46]: VAST Data via iTWire, "VAST Data Valued at $30 Billion as AI Drives a New Infrastructure Stack," 2026-04-21. https://itwire.com/guest-articles/company-news/vast-data-valued-at-$30-billion-as-ai-drives-a-new-infrastructure-stack.html (retrieved 2026-11-01).
[^47]: Calcalist (CTech), "Vast Data triples valuation to $9.1 billion" (Series E coverage), 2023-12. https://www.calcalistech.com/ctechnews/article/bjfh5gast (retrieved 2026-11-01; search extract only).
[^48]: Bessemer Venture Partners, "The Rule of X," n.d. https://bvp.com/atlas/the-rule-of-x (retrieved 2026-11-01).
[^49]: C. Lam (Clouded Judgement), "Clouded Judgement 2.23.24 – Rule of X," 2024-02-23. https://cloudedjudgement.substack.com/p/clouded-judgement-22324-rule-of-x (retrieved 2026-11-01).
[^50]: Sacra, "VAST Data," 2025. https://sacra.com/c/vast-data/ (retrieved 2026-11-01).
[^51]: Blocks & Files, "VAST Data raises $1B at $30B valuation as AI storage demand surges," 2026-03-11. https://www.blocksandfiles.com/flash/2026/03/11/vast-data-raises-1b-at-30b-valuation-as-ai-storage-demand-surges/5208106 (retrieved 2026-11-01).
[^52]: HPCwire, VAST Data headcount report (item p=189419), 2026-03. https://www.hpcwire.com/?p=189419 (retrieved 2026-11-01).
[^54]: Reuters (via Yahoo Finance), "Exclusive: Nvidia-backed Vast Data inks $1.17 billion AI deal with CoreWeave," 2025-11-06. https://finance.yahoo.com/news/exclusive-nvidia-backed-vast-data-120456403.html (retrieved 2026-11-01).
[^55]: VAST Data, "Accelerating Global Enterprise AI Adoption (Nebius customer story)," n.d. https://www.vastdata.com/customers/nebius ; Fierce Network, "Here's why Nvidia-backed startup VAST Data is all the rage," n.d. https://www.fierce-network.com/cloud/heres-why-nvidia-backed-startup-vast-data-all-rage (retrieved 2026-11-01).
[^56]: Blocks & Files, "VAST Data in xAI's frontier AI factory, Nscale's UK data centers and Williams F1 racing team," 2025-10-30. https://blocksandfiles.com/2025/10/30/vast-data-in-xais-frontier-ai-factory-nscales-uk-data-centers-and-williams-f1-racing-team/ (retrieved 2026-11-01).
[^57]: Blocks & Files, "DDN supplying storage for xAI's Grok 3 Colossus AI supercomputer," 2024-11-19. https://blocksandfiles.com/2024/11/19/ddn-supplying-storage-for-xais-grok-3-colossus-ai-supercomputer/ (retrieved 2026-11-01).
[^58]: VAST Data blog, "The story of VAST and xAI," n.d. https://www.vastdata.com/blog/the-story-of-vast-and-xai (retrieved 2026-11-01).
[^59]: Blocks & Files, "VAST supports Google Cloud TPUs in managed service with Red Stapler's SW," 2025-11-11. https://blocksandfiles.com/2025/11/11/vast-supports-google-cloud-tpus-in-managed-service-with-red-staplers-sw/ (retrieved 2026-11-01).
[^60]: Blocks & Files, "Azure gets VAST's AI OS as VAST builds out global AI operations data fabric," 2025-11-18. https://blocksandfiles.com/2025/11/18/azure-gets-vasts-ai-os-as-vast-builds-out-global-ai-operations-data-fabric ; NAND Research, "VAST Data expands cloud presence with Microsoft Azure and Google Cloud integrations," 2025-11. https://nand-research.com/research-note-vast-data-expands-cloud-presence-with-microsoft-azure-and-google-cloud-integrations/ (retrieved 2026-11-01).
[^61]: VAST Data via Business Wire, announcement of VAST software in HPE GreenLake for File Storage, 2023-04-04. https://www.businesswire.com/news/home/20230404005358/en (retrieved 2026-11-01).
[^62]: Blocks & Files, "VAST links up with Equinix and Cisco," 2024-10-01. https://www.blocksandfiles.com/ai-ml/2024/10/01/vast-links-up-with-equinix-and-cisco/1589567 (retrieved 2026-11-01).
[^63]: StorageNewsletter, "Vast Data Secures Commercial Partnership Deal with CoreWeave for $1.17 Billion to Power the Next Generation of AI," 2025-11-07. https://www.storagenewsletter.com/2025/11/07/vast-data-secures-commercial-partnership-deal-with-coreweave-for-1-17-billion-to-power-the-next-generation-of-ai/ (retrieved 2026-11-01).
[^64]: The Next Platform, "VAST Data's $1.17 Billion Deal With CoreWeave Is A Leading Indicator," 2025-11-07. https://www.nextplatform.com/2025/11/07/vast-datas-1-17-billion-deal-with-coreweave-is-a-leading-indicator/ (retrieved 2026-11-01).
[^65]: Futurum, "HPE and VAST Data Join Forces to Launch HPE GreenLake for File Storage," 2023-04. https://futurumgroup.com/insights/hpe-and-vast-data-join-forces-to-launch-hpe-greenlake-for-file-storage (retrieved 2026-11-01).
[^66]: Lenovo Press, "VTT Data Storage Solutions: The AI Operating System with VAST & Lenovo" (course DVDAT219), 2025-07. https://lenovopress.lenovo.com/course/dvdat219 (retrieved 2026-11-01).
[^67]: Blocks & Files, "Storage vendors rally behind Nvidia at GTC 2025," 2025-03-18. https://www.blocksandfiles.com/ai-ml/2025/03/18/storage-vendors-rally-behind-nvidia-at-gtc-2025/1602277 (retrieved 2026-11-01).
[^68]: StorageReview, "MLPerf Storage v3.0: 877 GiB/s Checkpoints, a Cloud First, and a Leaderboard Turned Over," 2026-09. https://www.storagereview.com/news/mlperf-storage-v3-0-877-gib-s-checkpoints-a-cloud-first-and-a-leaderboard-turned-over (retrieved 2026-11-01).
[^69]: StorageReview, "Best storage arrays" buyer's guide (MLPerf Storage submitter history, updated 2026-09-01). https://www.storagereview.com/best/storage-arrays (retrieved 2026-11-01).
[^71]: HPCwire, "How the memory shortage is impacting AI and HPC projects," 2026-01-15. https://www.hpcwire.com/2026/01/15/how-the-memory-shortage-is-impacting-ai-and-hpc-projects/ (retrieved 2026-11-01).
[^72]: Calcalist (CTech), article 68ml6rrio, n.d. (2026). https://www.calcalistech.com/ctechnews/article/68ml6rrio (retrieved 2026-11-01).
[^73]: CoreWeave, "Storage" (product page), n.d. https://coreweave.com/products/storage (retrieved 2026-11-01).
[^74]: Yahoo Finance, "NetApp (NTAP) Acquires AI Storage Software Firm To Expand AI Infrastructure," 2026-07. https://finance.yahoo.com/technology/ai/articles/netapp-ntap-acquires-ai-storage-220629407.html (retrieved 2026-11-01).
[^75]: Blocks & Files, "How Pure Storage developed its disaggregated FlashBlade//EXA system," 2025-04-17. https://blocksandfiles.com/2025/04/17/how-pure-storage-developed-its-disaggregated-flashblade-exa-system/ (retrieved 2026-11-01).
[^76]: StorageReview, "Everpure aligns FlashBlade//EXA with NVIDIA AI Factory architectures, previews Data Stream," 2026-03-16. https://www.storagereview.com/news/everpure-aligns-flashblade-exa-with-nvidia-ai-factory-architectures-previews-data-stream (retrieved 2026-11-01).
[^77]: Everpure, "FlashBlade//EXA Terms of Use," n.d. https://www.everpuredata.com/legal/flashblade-exa-terms-of-use.html (retrieved 2026-11-01).
[^78]: Blocks & Files, "Pure knocking it out of the park," 2025-08-29. https://blocksandfiles.com/2025/08/29/pure-knocking-it-out-of-the-park/ (retrieved 2026-11-01).
[^79]: Futurum, "Everpure Q4 FY 2026 Revenue Passes $1 Billion as Platform Strategy Scales," 2026-02. https://futurumgroup.com/insights/everpure-q4-fy-2026-revenue-passes-1-billion-as-platform-strategy-scales (retrieved 2026-11-01).
[^80]: G. K. Lockwood et al., "New Challenges of Benchmarking All-Flash Storage for HPC," PDSW'21, 2021. https://pdsw.org/pdsw21/papers/ws_pdsw_paper_S2_P1_paper-lockwood.pdf (retrieved 2026-11-01).
[^81]: Blocks & Files, "VAST Data gets vast increase in orders for its all-flash storage," 2026-11-05. https://www.blocksandfiles.com/flash/2026/11/05/vast-data-gets-vast-increase-in-orders-for-its-all-flash-storage/5307771 (retrieved 2026-12-23).
[^82]: Blocks & Files, "VAST Data's GPU-powered storage controllers," 2026-12-04. https://www.blocksandfiles.com/ai-ml/2026/12/04/vast-datas-gpu-powered-storage-controllers/5314600 (retrieved 2026-12-23).
[^83]: Blocks & Files, "VAST Data and Supermicro's super-dense storage box," 2026-12-03. https://www.blocksandfiles.com/flash/2026/12/03/vast-data-and-supermicros-super-dense-storage-box/5314218 (retrieved 2026-12-23).
[^84]: VAST Data, "VAST Data Closes Series F Financing at $30 Billion Valuation," 2026-04-22. https://www.vastdata.com/press-releases/vast-series-f-financing-at-30-billion-valuation (retrieved 2026-12-23).
[^85]: VAST Data, "Hyundai and Kia investment" press release listing, 2026-10-13. https://www.vastdata.com/press-releases/hyundai-kia-investment-vast-data-ai-mobility-infrastructure (retrieved 2026-12-23).
[^86]: Everpure, "Everpure Announces Third Quarter Fiscal 2027 Financial Results," 2026-11-18. https://www.everpuredata.com/content/dam/pdf/en/quarter-report/q3-2027.pdf (retrieved 2026-12-23).
[^87]: Blocks & Files, "VAST Data inks mega infrastructure deal with Aleria," 2026-12-08. https://www.blocksandfiles.com/ai-ml/2026/12/08/vast-data-inks-mega-infrastructure-deal-with-aleria/5315310 (retrieved 2026-12-23).
[^88]: IO500, "SC26 Production List," 2026-11. https://io500.org/ (retrieved 2026-12-23).
[^89]: TrendForce, "NAND Flash Prices Set to Decline in 2027 as Chinese CSP Order Cuts Outweigh North American Demand Growth," 2026-11-19. https://www.trendforce.com/presscenter/news/20261119-13314.html (retrieved 2026-12-23).
[^90]: Blocks & Files, "Tight DRAM and NAND supply powers strong Micron Q1," 2026-12-18. https://www.blocksandfiles.com/flash/2026/12/18/tight-dram-and-nand-supply-powers-strong-micron-q1/5317680 (retrieved 2026-12-23).
[^91]: NVIDIA, "NVIDIA Announces Financial Results for Third Quarter Fiscal 2027," 2026-11-17. https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027 (retrieved 2026-12-23).
[^92]: NVIDIA, "NVIDIA-Certified Storage: Certified Systems List," undated page. https://docs.nvidia.com/certification-technology/certified-storage/systems-list (retrieved 2026-12-23).
[^93]: Everpure, Form 10-Q for the quarter ended 2026-11-01, filed 2026-12-09, Note 8. https://www.sec.gov/Archives/edgar/data/0001474432/000147443226000114/pstg-20261101.htm (retrieved 2026-12-23).
[^94]: Everpure, "Operator's review of VAST DASE architecture," blog, 2026-12-15 (competitive content; vendor view). https://blog.everpuredata.com/purely-technical/operators-review-of-vast-dase-architecture/ (retrieved 2026-12-23).
[^95]: MLCommons, "storage_results_v3.0" official results repository, 2026-09-01. https://github.com/mlcommons/storage_results_v3.0 (retrieved 2026-12-23).
[^96]: Everpure, "What production AI demands from the data layer," blog, 2026-11-17. https://blog.everpuredata.com/solutions/what-production-ai-demands-from-the-data-layer/ (retrieved 2026-12-23).
[^97]: VAST Data, "The VAST AI Operating System White Paper," n.d. (© 2026). https://www.vastdata.com/whitepaper (retrieved 2026-12-30).
