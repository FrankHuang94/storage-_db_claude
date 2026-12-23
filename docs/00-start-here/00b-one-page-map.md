# 0.2. The one-page map

> **Depth:** L1 · **Reading time:** ~9 min · **Last verified:** 2026-12-23
> **Prerequisites:** [0.1 How to use this atlas](00a-how-to-use-this-atlas.md). Nothing else; every section below links to the chapter that explains it.

## TL;DR

- **The domain is a stack:** media, devices, protocols, architectures and data services, stressed by AI workloads and shaped by NVIDIA, hyperscalers and NAND makers.
- **Everpure (NYSE: P, formerly PSTG)[^1] plays unusually low and unusually wide.** It owns flash management (DirectFlash), the OS (Purity), two array families and a subscription model (Evergreen) across them.
- **Its distinctive asset is media economics.** One flash translation layer over raw-NAND modules yields bigger modules than standard SSDs, a design Everpure licenses to hyperscalers.
- **Its AI position rests on one benchmark lead, with thin references and only entry-level NVIDIA certification for EXA.** FlashBlade//EXA led MLPerf Storage v3.0, a round VAST, WEKA, DDN, Dell, IBM and NetApp skipped.
- **The money is still mostly arrays.** Product revenue grew 77% in Q3 FY27, subscription services 19%. Subscription ARR is US$2.2B against FY27 revenue guidance of US$5.20–5.21B[^38].

## Why this matters for Everpure strategy

Every deal, partnership or product bet lands on one layer of the map and touches others. A data-intelligence acquisition sits above the array but depends on what the array knows. An NVIDIA reference design sits beside it and decides the shortlist. A NAND price spike sits below it and moves gross margin within a quarter. The ten diagrams below show where Everpure sits, each linked to its evidence.

## Core concepts

### The whole domain on one page

```mermaid
mindmap
  root((Storage and AI storage))
    Media
      NAND SLC to QLC
      HDD and HAMR
      HBM DRAM CXL
    Devices
      SSD controller and FTL
      DirectFlash Module
      EDSFF form factors
    Protocols
      Block NVMe-oF
      File NFS and pNFS
      Object S3
      RDMA and GPUDirect
    Architectures
      Dual controller
      Shared nothing
      Disaggregated DASE
      Parallel file systems
    Data services
      Reduction and protection
      Control planes
      Consumption models
    AI workloads
      Training and checkpoints
      Inference KV cache
      RAG and agents
    Ecosystem
      NVIDIA
      Hyperscalers and neoclouds
      NAND makers
    Competition
      Incumbents
      VAST WEKA DDN
      Hyperscaler build
    Everpure
      Purity and DirectFlash
      FlashArray and FlashBlade
      Evergreen and Fusion
      Hyperscaler licensing
```

*Figure 0.2.1 — Nine branches cover the domain; Everpure has a product or a dependency on every one of them, which is what makes its strategy a portfolio question.*

Parts 1–3 explain the first five branches, Part 5 AI workloads, Parts 4 and 6 the rest; the [glossary](../glossary.md) defines every leaf.

### Everpure in 10 diagrams

#### 1. Seventeen years, five pivots

```mermaid
timeline
    title Pure Storage to Everpure
    2009 : Incorporated
    2012 : FlashArray GA
    2015 : Evergreen upgrades begin : NYSE IPO
    2017 : FlashBlade GA : FlashArray X with DirectFlash
    2020 : Portworx acquired
    2024 : First hyperscaler design win : CoreWeave stake
    2025 : FlashBlade EXA announced and GA
    2026 : Renamed Everpure : 1touch closes : Second hyperscaler win
```

*Figure 0.2.2 — Each era added a layer to the same Purity and DirectFlash core.*

Pure Storage was incorporated in 2009[^3] and shipped FlashArray in 2012[^4]. Its pivots stacked rather than replaced each other: the array; the business model (Evergreen in-place upgrades from 2015[^5], IPO the same year[^6]); file and object (FlashBlade, 2017[^7]); cloud-native software (Portworx, 2020[^8]); IP licensing (a hyperscaler design win, December 2024[^9]). Data intelligence (1touch, closed May 2026[^10]) arrived with the rebrand[^11] and a second top-five hyperscaler win[^12]. All were small bets funded by array cash flow. See [Chapter 25](../04-everpure/25-company-history-and-strategy.md).

#### 2. Where Everpure plays in the stack

![Grid of the eight storage-stack layers against eight architectures, with dots marking where each architecture keeps its intelligence and a dashed box around layers 6 to 8 marking what Everpure owns end to end.](../assets/diagrams/ch13-storage-stack.svg)

*Figure 0.2.3 — Everpure owns three adjacent layers (array software, flash management and media packaging) as one design.*

Every I/O crosses eight layers, from application to NAND. Most array vendors keep their intelligence in layer 6, the array software, above SSDs that run their own firmware. Software-only vendors stop above the hardware. Purity also does the SSD controller's job, so one design spans layers 6 to 8. That integration yields density, efficiency and the hyperscaler licence; it costs R&D and the burden of qualifying every NAND generation. See [Chapter 13](../03-system-architecture/13-storage-stack.md).

#### 3. DirectFlash versus a commodity SSD

![Two-column diagram: on the left, array software above commodity SSDs, each with its own controller, DRAM map, garbage collector and hidden spare flash; on the right, Purity running one global flash translation layer over DirectFlash Modules that contain raw NAND and a thin controller, with spare flash pooled.](../assets/diagrams/ch26-directflash-vs-ssd.svg)

*Figure 0.2.4 — A commodity-SSD array pays for controllers, DRAM maps, garbage collection and spare flash per drive; DirectFlash pays once.*

An SSD is a small computer hiding NAND's erase-before-write physics behind a map. An SSD-based array runs that map, garbage collection and spare capacity twice: in each drive and again in its own log. DirectFlash removes the drive-level brain, so Purity schedules every NAND die globally. The visible result is module size: 300 TB DFMs (released in 2025, per Everpure's FY26 10-K[^13]; "now up to 300 TB" in August 2026 coverage[^14]) against 245.76 TB for the largest standard SSD confirmed shipping[^15]; Sandisk has announced 256 TB[^16]. Power savings beyond that are vendor claims, best checked at system level. It is the integrated-memory-controller move, made by a fabless player buying NAND from SSD-selling IDMs. See [Chapter 26](../04-everpure/26-purity-and-directflash.md).

#### 4. Purity: one OS from protocol to NAND

```mermaid
flowchart LR
    H["Hosts: block, file, S3"] --> NV["NVRAM, write acked"]
    NV --> DR["Inline data reduction"]
    DR --> LS["Log-structured segments"]
    LS --> DF["DirectFlash global FTL"]
    DF --> N["Raw NAND modules"]
    KV[("Metadata key-value store")] <--> DR
    KV <--> LS
```

*Figure 0.2.5 — Purity appends, never overwrites, and keeps every mapping in a metadata store; that one design choice explains snapshots, reduction and DirectFlash.*

Purity behaves like a database whose rows are storage blocks. A write is acknowledged once it sits in NVRAM that survives a controller failure, then deduplicated, compressed and packed into large sequential segments with dual parity. Nothing is overwritten in place; a newer version simply wins in the metadata map. Snapshots become nearly free, and small random writes become the large sequential ones QLC tolerates. Purity//FB applies the same ideas across FlashBlade's blades. See [Chapter 26](../04-everpure/26-purity-and-directflash.md).

#### 5. The product lineage

```mermaid
flowchart LR
    P["Purity plus DirectFlash"] --> FA["FlashArray, Purity FA: dual controller, block first"]
    P --> FB["FlashBlade, Purity FB: scale-out file and object"]
    FA --> FA1["XL and X: TLC performance"]
    FA --> FA2["C and E: QLC capacity"]
    FA -.-> FA3["ST: commercial SSDs"]
    FB --> FB1["S: performance, QLC"]
    FB --> FB2["E: capacity, QLC"]
    FB --> FB3["EXA: metadata core plus third-party data nodes"]
```

*Figure 0.2.6 — FlashArray splits into TLC performance and QLC capacity tiers; FlashBlade splits by configuration, on QLC throughout; //ST and EXA are the two deliberate exceptions to "all DirectFlash".*

FlashArray is scale-up, dual-controller and block-first, with file and S3 added later. FlashBlade is scale-out file and object. FlashArray forked by media: TLC for performance (//X, //XL), QLC for capacity (//C, //E). FlashBlade forked by configuration, not media: //S for performance and //E for capacity, both on QLC modules. FlashBlade//S is not shared-everything; Everpure describes Purity//FB as "partitioned-writer"[^17], with each blade owning part of the namespace over pooled media ([Chapter 15](../03-system-architecture/15-scale-out-shared-nothing.md)). Two exceptions matter: FlashArray//ST uses commercial SSDs[^18], and FlashBlade//EXA, announced March 2025[^19] and generally available from June 2025[^20], adds off-the-shelf Linux/NVMe data nodes. Each trades DirectFlash purity for a market: extreme IOPS for //ST, AI-scale throughput for EXA. See [Chapter 27](../04-everpure/27-flasharray-and-flashblade.md).

#### 6. FlashBlade//EXA against the AI-native field

![Four side-by-side architecture panels drawn the same way: FlashBlade EXA with pNFS clients, a Purity metadata core and direct RDMA paths to data nodes; VAST with stateless CNodes over shared SCM and QLC enclosures; WEKA with metadata spread across every node and a proprietary client; DDN with Lustre clients, a metadata server and object storage servers, plus Infinia alongside.](../assets/diagrams/ch45-four-way-architecture.svg)

*Figure 0.2.7 — Each handles metadata differently: EXA and DDN send bulk data one hop, straight to where it lives; VAST adds a CNode hop for shared, stateless compute; WEKA has no metadata server at all.*

EXA keeps metadata on a Purity//FB core of DirectFlash blades and sends bulk data straight to third-party data nodes over stock-client pNFS, so the data tier is not DirectFlash. VAST puts everything on shared media behind stateless compute; WEKA spreads metadata across every node; DDN runs Lustre with a kernel client. EXA's 877.5 GiB/s checkpoint write topped MLPerf Storage v3.0[^21], a round VAST, WEKA and DDN skipped[^22], as did Dell, IBM and NetApp[^23]. The gaps are references and badges. There is no public 10,000-GPU EXA site, and as of December 2026 NVIDIA's list shows EXA at Foundation level only (up to 256 GPUs). Levels are earned in sequence, so Enterprise and NCP are still two steps away[^48]. Those entries, and the separate DGX SuperPOD list, name FlashBlade//S500[^39]. See [Chapter 45](../06-industry-and-competition/45-head-to-head.md).

#### 7. The platform and Evergreen

```mermaid
flowchart TB
    DI["Data Intelligence and Portworx"] --> CP["Fusion policies plus Pure1 telemetry"]
    CL["Everpure Cloud"] --> CP
    CP --> AR["FlashArray, FlashBlade, EXA"]
    AR --> OS["Purity"]
    OS --> MD["DirectFlash Modules"]
    EV["Evergreen subscription"] -.-> CP
    EV -.-> AR
    CP -.->|"telemetry triggers in-place refresh"| EV
```

*Figure 0.2.8 — One OS on every array, one control plane over every array, and a subscription that refreshes hardware in place because the telemetry says when.*

Evergreen makes the platform work. Customers subscribe to an architecture; controllers and media are refreshed in place with no data migration, which works because controllers are stateless and Pure1 watches the fleet. Above the arrays, Fusion turns storage into policy- and API-driven capacity, Portworx extends it to Kubernetes, and Data Intelligence (from 1touch) reads what the data *is*. Everpure's bet is that switching costs move into the control plane, but adoption is early: Fusion passed 1,200 customers by Q1 FY27[^26], under a tenth of the installed base on the atlas's estimate ([Chapter 28](../04-everpure/28-platform-and-software.md)). See [Chapter 28](../04-everpure/28-platform-and-software.md).

#### 8. Revenue, ARR and the backlog

![Bar and line chart of Everpure subscription ARR rising from 1.10 billion dollars at FY2023 end to 2.20 billion at Q3 FY2027, with remaining performance obligations rising from 2.3 billion at FY2024 end to 4.2 billion at Q3 FY2027.](../assets/charts/ch29-arr.svg)

*Figure 0.2.9 — ARR has compounded at about 20% a year since FY2023 (16% in FY26, 20% at Q3 FY27); RPO stepped up sharply in FY26 as large deals and longer Evergreen terms filled the backlog, partly at the expense of ARR growth.*

Two revenue lines hide three businesses: arrays (NAND on Everpure's books), ratable Evergreen subscriptions, and hyperscale DirectFlash licences, plus some parts, where the customer buys the NAND. FY26 revenue was US$3.66B[^13]; Q3 FY27 alone brought US$1.46B (+51%), with subscription ARR at US$2.2B (+20%) and RPO at US$4.2B (+44%)[^38]. NAND is the margin risk: non-GAAP product gross margin was 67.3%, against 72.6% for subscriptions[^38], and DirectFlash's lower bill of materials cushions that squeeze rather than preventing it. The risk now runs both ways. Everpure is committed to US$5.8–6.7B of component purchases in calendar 2028, mostly through its contract manufacturers[^42]: secure supply, but volume risk if prices fall, as TrendForce expects from 2027[^43]. FY27 growth is partly price pass-through; watch ARR and units. See [Chapter 29](../04-everpure/29-hyperscaler-ecosystem-financials.md).

#### 9. The ecosystem

```mermaid
flowchart LR
    EP(("Everpure"))
    NV["NVIDIA"] ---|"certification, STX co-design"| EP
    EP -->|"DirectFlash licence plus parts"| HS["Two top-five hyperscalers"]
    NAND["NAND makers"] -->|"supply and qualification"| EP
    NAND -.->|"sell NAND direct"| HS
    AZ["Azure and AWS"] ---|"cloud services"| EP
    EP -->|"equity stake, EXA supply"| NEO["Neoclouds incl. CoreWeave"]
    CS["Cisco, GSIs, channel"] -->|"resell, integrate"| EP
```

*Figure 0.2.10 — Most of the ecosystem is distribution and validation; in hyperscale, the NAND makers sell around Everpure straight to its customer.*

NVIDIA controls the AI shortlist; Everpure is one of twelve storage co-design partners on its BlueField-4 STX architecture, alongside VAST, WEKA, DDN, Dell and NetApp[^28], and one of nine named in a December 2026 reference design that sends the heaviest reads around BlueField-4[^46]. Microsoft co-developed an Azure-native Everpure service[^29]. Cisco and integrators carry enterprise volume. Everpure holds a CoreWeave stake[^30], but VAST is that neocloud's incumbent ([Chapter 35](../05-ai-storage/35-ai-factories-and-neoclouds.md)). In hyperscale, NAND makers sell flash directly to the customer, so Everpure is paid for IP, software, support and some non-NAND parts, not for NAND bits. See [Chapter 29](../04-everpure/29-hyperscaler-ecosystem-financials.md) and [Chapter 34](../05-ai-storage/34-nvidia-ecosystem.md).

#### 10. The competitive map

```mermaid
quadrantChart
    title Media economics vs hardware model - atlas judgment, Nov 2026
    x-axis Vertically integrated --> Hardware-agnostic software
    y-axis Commodity media handling --> Differentiated media economics
    quadrant-1 Software with media economics
    quadrant-2 Integrated media moat
    quadrant-3 Integrated, commodity media
    quadrant-4 Portable software
    Everpure: [0.20, 0.92]
    IBM: [0.28, 0.76]
    Huawei: [0.08, 0.70]
    Dell: [0.38, 0.28]
    NetApp: [0.46, 0.30]
    HPE: [0.30, 0.38]
    DDN: [0.26, 0.22]
    VAST: [0.74, 0.80]
    WEKA: [0.90, 0.46]
    Hammerspace: [0.96, 0.10]
```

*Figure 0.2.11 — There are two routes to media economics: integrate flash management (Everpure, IBM, Huawei) or extract it in software from QLC (VAST); most vendors take neither.*

Placements are the atlas's judgment, drawn from Chapters 42–47. Everpure sits furthest into the integrated-media corner; other placements are more contestable. VAST reaches similar economics from the opposite corner, in software on commodity QLC, which makes it the most direct architectural rival. DDN is due to move right: it plans to sell EXAScaler 7 as software on qualified third-party servers in the first half of 2027[^45]. Dell and NetApp compete on installed base, channel and breadth, not media. Hammerspace's namespace above all arrays would make them interchangeable: does the array stay the control point? See [Chapter 49](../06-industry-and-competition/49-competitive-matrices.md) and [Chapter 54](../07-history-and-future/54-strategic-option-map.md).

## How Everpure approaches it vs. competitors

| Layer of the map | Everpure | VAST | Dell / NetApp | Hyperscalers |
|---|---|---|---|---|
| **Media and devices** | Own modules on raw NAND (DirectFlash) | Commodity QLC plus SCM, made cheap by wide erasure codes | Standard SSDs | Commodity drives, own designs, licensed IP |
| **AI architecture** | EXA: metadata core, direct data path | DASE: stateless compute, shared media | New first-generation AI systems (Lightning FS, AFX, Novus[^47]) | Home-grown file systems |
| **Data services** | One OS across both families | Climbing into database and AI engines | Broadest portfolios, many OSes | Rich, but only for data in their cloud |
| **Business model** | Evergreen subscription and IP licensing | Software licence, partner hardware | Hardware, financing, bundling | Pay per use |

*Table 0.2.1 — Each competitor is strong where Everpure is thin: VAST in AI references, Dell and NetApp in breadth and channel, hyperscalers in data already in the cloud. Atlas judgment; evidence in Chapters 42–47.*

Steelman the rivals: VAST's US$30B valuation[^31] rests on more than US$500M of committed ARR (company-stated)[^32] and the largest neocloud references. It also claims over US$10B of customer commitments, which include partner hardware and do not compare with revenue (company-stated)[^44]. Dell holds about 2.7 times Everpure's external-storage share[^40].

## History and trajectory

The map has redrawn itself three times in Everpure's life: flash replaced performance disk, subscriptions replaced forklift upgrades, and AI now pulls value down into fabrics and up into data services ([Chapter 53](../07-history-and-future/53-future-trends.md)). Dated signals: shipments to the second hyperscaler, expected around mid-2027[^49], with revenue from FY28[^12]; the next MLPerf Storage round and who enters it; whether EXA climbs from Foundation to Enterprise and NCP; and which way NAND turns in 2027, when TrendForce forecasts falling prices[^43] but IDC a peak[^50].

## Numbers that matter

**If you only remember 10 numbers:**

| Metric | Value | Context | Source / date |
|---|---|---|---|
| FY27 revenue guidance | US$5.20–5.21B (~+42%) | Initial guide US$4.3–4.4B (Feb 2026), raised three times | Everpure, 2026-11-18[^38] |
| Subscription ARR / RPO | US$2.2B (+20%) / US$4.2B (+44%) | Q3 FY27, the recurring base and backlog | Everpure, 2026-11-18[^38] |
| Share of external enterprise storage | 8.8%, #4 (Dell 23.9%) | 3Q26, branded arrays only | IDC via IT-Online, 2026-12-14[^40] |
| Non-GAAP gross margin, product vs subscription | 67.3% vs 72.6% | Q3 FY27; most product prices were then cut from the start of Q4[^41] | Everpure, 2026-11-18[^38] |
| Largest DFM vs largest shipping SSD | 300 TB vs 245.76 TB | DFM size Everpure-stated; 256 TB SSD announced by Sandisk, shipment unconfirmed | Blocks & Files, 2026-08-11[^14]; Micron, 2026-05-05[^15] |
| Hyperscale volume | >2 EB in FY26 | First customer Meta, named in the FY25 10-K; second, unnamed win Aug 2026, shipments expected around mid-2027[^49] | Blocks & Files, 2025-12-03[^34]; 10-K FY25[^35]; Everpure, 2026-08-10[^12] |
| EXA checkpoint write, MLPerf Storage v3.0 | 877.5 GiB/s | 30 third-party data nodes; VAST, WEKA, DDN, Dell, IBM, NetApp absent | HPCwire, 2026-09-02[^21]; StorageReview[^22] |
| Component purchases committed for calendar 2028 | US$5.8–6.7B | More than all of FY27's guided revenue; Everpure must cover any shortfall | Form 10-Q, 2026-12-09[^42] |
| VAST valuation vs committed ARR | US$30B vs >US$500M | Valuation reported by CNBC; ARR company-stated | CNBC, 2026-04-22[^31]; Futurum, 2026-04[^32] |
| Storage share of AI infrastructure spend | 2.4% | 1Q26; small, but it gates the GPUs | IDC, 2026-07-21[^37] |

*Table 0.2.2 — Ten numbers that answer most first-meeting questions about growth, margin, share, technology and AI; say each with its date.*

## Conversation playbook

**Three questions for a PM**

1. *"Which of these ten diagrams will look most different in two years?"* A strong answer picks one and names the driver, such as EXA references or hyperscale mix.
2. *"Where on the mindmap do we lose deals we should win?"* Listen for a branch and a named competitor.
3. *"How much of FY27 growth is price and how much is units?"* Listen for NAND pass-through versus capacity shipped, and for what the Q4 price cuts do to the split.

**Three questions for an engineer**

1. *"What does owning layers 6 to 8 cost you each NAND generation?"* Listen for qualification time and supplier count.
2. *"Where does EXA's direct data path hurt, compared with VAST's shared media?"* A strong answer concedes something real, such as data-node maturity.
3. *"Which diagram in this chapter is wrong or out of date?"* Take any correction back to the chapter.

**Don't say this:**

- "Everpure is just a flash array company." Subscriptions and IP licensing matter.
- "DirectFlash is a big SSD." It has no drive-level FTL.
- "EXA beat VAST in MLPerf." VAST did not submit to that round.
- "Hyperscalers buy Everpure arrays." They license the design and buy some parts; the NAND comes from their own suppliers.
- "EXA is SuperPOD-certified" (or NCP-certified). It is on NVIDIA's list at Foundation level only; the higher entries belong to FlashBlade//S500[^39].
- "FlashBlade is shared-everything." Everpure calls it partitioned-writer; EXA is a metadata/data split, not DASE.

## Going deeper (optional, L3 pointers)

- Each diagram's chapter link leads to its evidence; signature visuals are in Chapters 13, 26, 27, 29, 45 and 49.
- Options built on this map: [Chapter 54](../07-history-and-future/54-strategic-option-map.md); posters: the [cheat sheets](../08-conversation-toolkit/60-cheat-sheets.md).

## Key terms

- **DirectFlash**, **Purity**, **Evergreen** — see the [glossary](../glossary.md#d).
- **Hyperscale licensing** — selling the DirectFlash design to hyperscalers who buy their own NAND.
- **Media economics** — cost, density and power advantages that come from how flash is managed.

## Sources

[^1]: Nasdaq / PR Newswire, "Everpure to Change Ticker Symbol to 'P'," 2026-04-07. https://www.nasdaq.com/press-release/everpure-change-ticker-symbol-p-2026-04-07 (retrieved 2026-11-01).
[^3]: SEC, "Pure Storage, Inc. Form S-1," 2015-08-27. https://www.sec.gov/Archives/edgar/data/0001474432/000119312515287576/d895532ds1.htm (retrieved 2026-11-01).
[^4]: The Register, article on the FlashArray 300-series general availability (title not retrieved), 2012-05-16. https://www.theregister.com/2012/05/16/pue_storage_flash_array/ (retrieved 2026-11-01).
[^5]: Pure Storage, "Pure's Evergreen Subscription to Innovation Reaches New Milestone," 2021-07. https://www.purestorage.com/company/newsroom/press-releases/pure-evergreen-subscription-reaches-new-milestone.html (retrieved 2026-11-01); corroborated by ITWeb, 2021-07. https://www.itweb.co.za/article/pures-evergreen-subscription-to-innovation-reaches-new-milestone-delivers-over-7-000-non-disruptive-controller-upgrades-since-2015/raYAyModA85qJ38N (retrieved 2026-11-01).
[^6]: Pure Storage / Business Wire, "Pure Storage Prices Initial Public Offering," 2015-10-06. https://investor.purestorage.com/news-and-events/press-releases/press-release-details/2015/Pure-Storage-Prices-Initial-Public-Offering/default.aspx (retrieved 2026-11-01).
[^7]: GeekFluent, "Pure Storage's FlashBlade is now GA," 2017-01-25. https://geekfluent.com/2017/01/25/pure-storages-flashblade-is-now-ga/ (retrieved 2026-11-01); FlashArray//X: Pure Storage, "Pure Storage Announces First Enterprise-Class All-NVMe Flash Array, FlashArray//X," 2017-04-11. https://investor.everpuredata.com/news-and-events/press-releases/press-release-details/2017/Pure-Storage-Announces-First-Enterprise-Class-All-NVMe-Flash-Array-FlashArrayX/default.aspx (retrieved 2026-11-01).
[^8]: SEC, "Pure Storage, Inc. Form 10-K for fiscal 2021," 2021-03. https://www.sec.gov/Archives/edgar/data/1474432/000162828021005538/pstg-20210131.htm (retrieved 2026-11-01).
[^9]: SiliconANGLE, "Shares of Pure Storage jump on impressive earnings beat and strong guidance," 2024-12-03. https://siliconangle.com/2024/12/03/shares-pure-storage-jump-impressive-earnings-beat-strong-guidance/ (retrieved 2026-11-01).
[^10]: SEC, "Everpure, Inc. Form 10-Q for the quarter ended May 3, 2026," 2026-06. https://www.sec.gov/Archives/edgar/data/0001474432/000147443226000061/pstg-20260503.htm (retrieved 2026-11-01).
[^11]: World Wide Technology, "Pure Storage Rebrands To Everpure And Announces Intent To Acquire 1touch," 2026-02-23. https://www.wwt.com/news/pure-storage-rebrands-to-everpure-and-announces-intent-to-acquire-1touch (retrieved 2026-11-01).
[^12]: Everpure, "Everpure Lands New Design Win with Second Top-Five Hyperscaler," 2026-08-10. https://www.everpuredata.com/company/newsroom/press-releases/everpure-lands-new-design-win-with-second-top-five-hyperscaler.html (retrieved 2026-11-01).
[^13]: Everpure, "Form 10-K for fiscal year ended February 1, 2026," 2026-03-24. https://www.sec.gov/Archives/edgar/data/1474432/000147443226000027/pstg-20260201.htm (retrieved 2026-11-01).
[^14]: Blocks & Files, "Second hyperscaler plumps for Everpure's flash technology," 2026-08-11. https://www.blocksandfiles.com/flash/2026/08/11/second-hyperscaler-plumps-for-everpures-flash-technology/5285903 (retrieved 2026-11-01).
[^15]: Micron Technology, "Industry-Leading 245TB Micron 6600 ION Data Center SSD Now Shipping," 2026-05-05. https://investors.micron.com/news/press-release/2026/Industry-Leading-245TB-Micron-6600-ION-Data-Center-SSD-Now-Shipping/default.aspx (retrieved 2026-11-01).
[^16]: Blocks & Files, "Sandisk unveils 256 TB SSD for AI workloads, shipping in 2026," 2025-08-05. https://www.blocksandfiles.com/ai-ml/2025/08/05/sandisk-unveils-256-tb-ssd-for-ai-workloads-shipping-in-2026/1589534 (retrieved 2026-11-01).
[^17]: J. Emerson (Pure Storage), "The Storage Architecture Spectrum: Why 'Shared-nothing' Means Nothing," n.d. https://blog.everpuredata.com/perspectives/the-storage-architecture-spectrum-why-shared-nothing-means-nothing/ (retrieved 2026-11-01; seen via search summary, host not fetchable).
[^18]: Techzine, "Pure surprises: FlashArray gets S3 support, FlashArray//ST without DFMs," 2025-06. https://www.techzine.eu/blogs/infrastructure/132388/pure-surprises-flasharray-gets-s3-support-flasharray-st-without-dfms/ (retrieved 2026-11-01).
[^19]: SiliconANGLE, "FlashBlade//EXA: Pure Storage helps enterprises avoid starving data-hungry GPUs," 2025-03-11. https://siliconangle.com/2025/03/11/flashblade-exa-pure-storage-helps-enterprises-avoid-starving-data-hungry-gpus-accelerate-ai-workloads/ (retrieved 2026-11-01).
[^20]: TechRepublic, "Pure Storage is 'Reinventing Storage for AI'" (Accelerate 2025 keynote, FlashBlade//EXA general availability), 2025-06-19. https://www.techrepublic.com/article/news-pure-storage-event-keynote-flashblade-exa/ (retrieved via search 2026-11-01).
[^21]: HPCwire (Everpure release), "Everpure Leads MLPerf Storage Tests for Large Model Checkpointing and KV Cache," 2026-09-02. https://hpcwire.com/off-the-wire/everpure-leads-mlperf-storage-tests-for-large-model-checkpointing-and-kv-cache (retrieved 2026-11-01).
[^22]: StorageReview, "MLPerf Storage v3.0: 877 GiB/s checkpoints, a cloud first and a leaderboard turned over," 2026-09. https://storagereview.com/news/mlperf-storage-v3-0-877-gib-s-checkpoints-a-cloud-first-and-a-leaderboard-turned-over (retrieved 2026-11-01).
[^23]: Blocks & Files, "MLPerf Storage benchmark updated for modern AI," 2026-09-01. https://www.blocksandfiles.com/ai-ml/2026/09/01/mlperf-storage-benchmark-updated-for-modern-ai/5293617 (retrieved via search 2026-11-01).
[^26]: Everpure, "Q1 FY27 Prepared Remarks," 2026-05-27. https://s21.q4cdn.com/687136699/files/doc_financials/2027/q1/Everpure-Q1FY27-Prepared-Remarks.pdf (retrieved 2026-11-01).
[^28]: StorageNewsletter, "Nvidia GTC 2026: Nvidia Launches BlueField-4 STX Storage Architecture With Broad Industry Adoption," 2026-03-17. https://www.storagenewsletter.com/2026/03/17/nvidia-gtc-2026-nvidia-launches-bluefield-4-stx-storage-architecture-with-broad-industry-adoption/ (retrieved 2026-11-01).
[^29]: Blocks & Files, "Pure Enterprise Data Cloud updates," 2025-09-26. https://blocksandfiles.com/2025/09/26/pure-enterprise-data-cloud-updates/ (retrieved 2026-11-01); Microsoft Learn, "Pure Storage Cloud overview," n.d. https://learn.microsoft.com/en-us/azure/partner-solutions/pure-storage/overview (retrieved 2026-11-01).
[^30]: Pure Storage, "Pure Storage Announces Strategic Investment and Technology Partnership with CoreWeave," 2024-11. https://www.purestorage.com/company/newsroom/press-releases/pure-announces-strategic-investment-and-tech-partnership-with-coreweave.html (retrieved 2026-11-01).
[^31]: CNBC, "Nvidia backs AI company Vast Data at $30 billion valuation," 2026-04-22. https://www.cnbc.com/2026/04/22/nvidia-backs-ai-company-vast-data.html (retrieved 2026-11-01).
[^32]: Futurum, "VAST Data Valuation Triples. Can a Unified Platform Scale AI Globally?," 2026-04. https://futurumgroup.com/insights/vast-data-valuation-triples-can-a-unified-platform-scale-ai-globally/ (retrieved 2026-11-01).
[^34]: Blocks & Files, "Pure Storage hikes full-year forecast after solid Q3," 2025-12-03. https://www.blocksandfiles.com/2025/12/03/pure-storage-hikes-full-year-forecast-after-solid-q3/1720082 (retrieved 2026-11-01).
[^35]: SEC, "Pure Storage, Inc. Form 10-K for fiscal year ended February 2, 2025," 2025-04. https://www.sec.gov/Archives/edgar/data/1474432/000162828025015044/pstg-20250202.htm (retrieved 2026-11-01; Meta named as the December 2024 design win, seen via search summary).
[^37]: IDC, "AI Infrastructure Spending Holds Near $90 Billion in Q1 2026 as Arm Overtakes x86 in Accelerated Servers; 2026 Forecast Raised to $497 Billion," 2026-07-21. https://www.idc.com/resource-center/blog/ai-infrastructure-spending-holds-near-90-billion-in-q1-2026-as-arm-overtakes-x86-in-accelerated-servers-2026-forecast-raised-to-497-billion/ (retrieved 2026-11-01).
[^38]: Everpure, "Everpure Announces Third Quarter Fiscal 2027 Financial Results," 2026-11-18. https://www.everpuredata.com/content/dam/pdf/en/quarter-report/q3-2027.pdf (retrieved 2026-12-23).
[^39]: NVIDIA, "NVIDIA-Certified Storage: Certified Systems List," undated page. https://docs.nvidia.com/certification-technology/certified-storage/systems-list (retrieved 2026-12-23).
[^40]: IDC, Worldwide Quarterly Enterprise Storage Systems Tracker, 3Q26, 2026-12-10, as reprinted in IT-Online, "Massive growth for external enterprise storage," 2026-12-14. https://it-online.co.za/2026/12/14/massive-growth-for-external-enterprise-storage/ (retrieved 2026-12-23).
[^41]: Everpure, "Q3 FY27 Earnings: Prepared Remarks," 2026-11-18. https://s21.q4cdn.com/687136699/files/content_files/Everpure-Q3FY27-Prepared-Remarks.pdf (retrieved 2026-12-23).
[^42]: Everpure, Form 10-Q for the quarter ended 2026-11-01, filed 2026-12-09, Note 8. https://www.sec.gov/Archives/edgar/data/0001474432/000147443226000114/pstg-20261101.htm (retrieved 2026-12-23).
[^43]: TrendForce, "NAND Flash Prices Set to Decline in 2027 as Chinese CSP Order Cuts Outweigh North American Demand Growth," 2026-11-19. https://www.trendforce.com/presscenter/news/20261119-13314.html (retrieved 2026-12-23).
[^44]: Blocks & Files, "VAST Data gets vast increase in orders for its all-flash storage," 2026-11-05. https://www.blocksandfiles.com/flash/2026/11/05/vast-data-gets-vast-increase-in-orders-for-its-all-flash-storage/5307771 (retrieved 2026-12-23).
[^45]: Blocks & Files, "DDN frees EXAScaler from its own hardware lock-in," 2026-11-17. https://www.blocksandfiles.com/file/2026/11/17/ddn-frees-exascaler-from-its-own-hardware-lock-in/5310395 (retrieved 2026-12-23).
[^46]: Blocks & Files, "Nvidia abandons BlueField-4 for heavy agentic AI storage read workloads," 2026-12-02. https://www.blocksandfiles.com/flash/2026/12/02/nvidia-abandons-bluefield-4-for-heavy-agentic-ai-storage-read-workloads/5313998 (retrieved 2026-12-23).
[^47]: Blocks & Files, "Lenovo OEMing latest NetApp EF-Series block arrays as NetApp's Novus hits the ground running," 2026-11-11. https://www.blocksandfiles.com/ai-ml/2026/11/11/lenovo-oeming-latest-netapp-ef-series-block-arrays-as-netapps-novus-hits-the-ground-running/5309159 (retrieved 2026-12-23).
[^48]: NVIDIA, "NVIDIA-Certified Storage" programme documentation, undated page. https://docs.nvidia.com/certification-technology/certified-storage/ (retrieved 2026-12-23).
[^49]: The Motley Fool, "Everpure (P) Q3 2027 Earnings Call Transcript," 2026-11-19. https://www.fool.com/earnings/call-transcripts/2026/11/19/everpure-p-q3-2027-earnings-call-transcript/ (retrieved 2026-12-23).
[^50]: Blocks & Files, "IDC says enterprise storage is booming atop an AI surge," 2026-12-11. https://www.blocksandfiles.com/flash/2026/12/11/idc-says-enterprise-storage-is-booming-atop-an-ai-surge/5316121 (retrieved 2026-12-23).
