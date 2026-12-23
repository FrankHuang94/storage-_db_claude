# 46. Incumbents

> **Depth:** L2 · **Reading time:** ~15 min · **Last verified:** 2026-12-23
> **Prerequisites:** [Market structure](40-market-structure.md) · [Scale-up dual-controller arrays](../03-system-architecture/14-scale-up-dual-controller.md) · [Disaggregated shared-everything](../03-system-architecture/16-disaggregated-shared-everything.md) · [Parallel file systems](../03-system-architecture/17-parallel-file-systems.md) · [The NVIDIA ecosystem](../05-ai-storage/34-nvidia-ecosystem.md)

## TL;DR

- **Six incumbents still hold most of the external storage market.** In IDC's 3Q26 count, Dell (23.9%), NetApp (10.5%), Huawei (10.4%), HPE (6.3%) and IBM (6.3%) together held about 57%, with Everpure fourth at 8.8%[^50]. IDC's public table does not break out Hitachi Vantara.
- **Every incumbent is retrofitting AI onto an enterprise-era core.** Dell, NetApp and HPE built new systems (Lightning FS, AFX and Novus, X10000). HPE and Hitachi lean on partners (VAST, Hammerspace). NetApp bought software (DataPelago, PEAK:AIO). Huawei built an NVIDIA-free stack.
- **Their real weapons are commercial, not architectural:** installed base, channel, bundling with servers and networking, captive financing and, for Huawei, sovereign demand. Dell and HPE (now with Juniper) can fold storage into an AI-factory purchase order.
- **Their weaknesses are specific.** Dell runs five-plus storage operating systems. NetApp's WAFL core dates from the early 1990s, and AFX and Novus are first-generation. HPE's mainstream AI file has leaned on VAST, though its own X10000 is now NVIDIA-certified for file. IBM's AI strength rests on one product. Hitachi is block-heavy. Huawei is shut out of the US.
- **Against Everpure, the threat ranking is roughly Dell > NetApp > HPE > Huawei (outside the US) > IBM > Hitachi.** This is the atlas's judgment: Dell wins on bundling, NetApp on unified file and installed base, the rest in niches.

## Why this matters for Everpure strategy

The AI-storage debate centres on VAST, WEKA and DDN ([Chapter 42](42-vast-data.md)–[Chapter 44](44-ddn.md)), but most of Everpure's revenue is won from or lost to incumbents, whose arrays Pure Storage displaced for a decade. In 2Q26 it was the fastest grower in IDC's top five, at about +50% year on year[^1]. In 3Q26 its 54.6% trailed IBM, HPE and NetApp[^50]. The next leg depends on enterprise AI bought by the CIOs who own today's arrays. There the incumbent is already in the room, often holding the server order too.

Strategy teams should treat each incumbent as three assets: an **installed base**, which sets refresh timing and switching costs; a **route to market** (direct sales, channel, OEM, or a server attach); and an **AI architecture**, which decides whether the incumbent can keep the AI workload or must cede it to a specialist.

## Core concepts

### The incumbent playbook and the AI problem

An incumbent's moat is mostly commercial. Customers standardise on a vendor's tools, replication and support contracts, and resellers earn margin on the full stack. When the vendor also sells servers, it can price storage as an attachment rather than a standalone purchase. Captive finance arms (Dell Financial Services, HPE Financial Services, IBM Financing) turn capex into monthly payments. That competes directly with Everpure's Evergreen//One subscription ([Chapter 23](../03-system-architecture/23-consumption-models.md)).

The AI problem is architectural. Incumbent flagships were designed in the 1990s–2010s for transactional block I/O and enterprise NAS. They are usually [dual-controller, scale-up arrays](../03-system-architecture/14-scale-up-dual-controller.md) or [shared-nothing scale-out NAS](../03-system-architecture/15-scale-out-shared-nothing.md). AI training and inference need terabytes per second of parallel throughput, metadata at billions of files, GPU-direct data paths and, now, a [KV-cache tier](../05-ai-storage/32-inference-and-kv-cache.md). Incumbents can respond in four ways, and most use more than one:

1. **Build** a new disaggregated or parallel system beside the legacy core.
2. **Partner** with an AI-native specialist and resell or embed its software.
3. **Acquire** a start-up for a capability.
4. **Certify**, using NVIDIA's DGX SuperPOD, NVIDIA-Certified Storage and STX programmes as a credibility shortcut ([Chapter 34](../05-ai-storage/34-nvidia-ecosystem.md)).

All except Huawei were named NVIDIA STX co-design partners in March 2026[^2].

**Semiconductor bridge.** Incumbents resemble integrated device makers when fabless-plus-foundry took off: their fabs (installed base, field sales) stay valuable, but their process (architecture) trails the specialist, so they license IP or partner while protecting legacy margin.

| Incumbent | Architectures shipped (Part 3) | Flagship AI offering, 2025–26 | Business model and scale | Key strength | Key weakness |
|---|---|---|---|---|---|
| **Dell** | Scale-up block, SDS block, shared-nothing NAS, parallel FS, object | AI Data Platform: PowerScale + Lightning FS + ObjectScale | Storage $16.6B in FY26, inside ISG; server attach | Server + storage bundle, #1 share | Five-plus storage OSes; storage flat in FY26 |
| **NetApp** | Scale-up unified (ONTAP), disaggregated (AFX, Novus), object, parallel FS via E-Series | AFX, Novus and AI Data Engine; DataPelago, PEAK:AIO deals | Pure-play, $6.9B FY26 revenue, cloud services | One OS across on-prem and three hyperscalers | ONTAP core age; AFX and Novus first-generation |
| **HPE** | Disaggregated block (B10000), disaggregated object/file (X10000), Lustre (Cray), VAST-based file | X10000 KV-cache offload; Private Cloud AI | Storage $5.0B in FY26, inside Cloud & AI; GreenLake | Servers + Juniper networking + GreenLake | Mainstream file leans on VAST; storage up only 11.8% in FY26 |
| **IBM** | Scale-up block (FlashSystem), parallel FS (Storage Scale), SDS object (Ceph) | Storage Scale AI Data Platform, content-aware storage | Storage not disclosed; IDC tied #5 at 6.3% | Storage Scale at HPC/AI scale; mainframe estate | Narrow AI footprint; weak mid-market reach |
| **Hitachi Vantara** | Scale-up block (VSP One), NAS, object | Hitachi iQ with NVIDIA; planned STX support | Not disclosed; storage +45% in Q1 FY26 | High-end block reliability; Japan | Thin scale-out file for AI; partner reliance |
| **Huawei** | Scale-up block (Dorado), scale-out AI (A-series), distributed file/object (Pacific) | OceanStor A800, M900 context memory, UCM | Not disclosed; IDC tied #2 at 10.4% | China and sovereign markets; vertical stack | US Entity List; no NVIDIA programme |

*Figure 46.1 — Profile summary: every incumbent now ships at least one AI-oriented architecture, but only Dell, NetApp, HPE and Huawei built a new one themselves; sources in the profiles below.*

```mermaid
flowchart LR
    D[Dell] --> D1["Block: PowerStore, PowerMax, PowerFlex"]
    D --> D2["File: PowerScale OneFS, Lightning FS"]
    D --> D3["Object: ObjectScale"]
    D --> D4["AI layer: Dell AI Data Platform"]
    N[NetApp] --> N1["Block: AFF and ASA on ONTAP, E-Series"]
    N --> N2["File: ONTAP AFF, AFX"]
    N --> N3["Object: StorageGRID"]
    N --> N4["AI layer: AI Data Engine, DataPelago"]
    H[HPE] --> H1["Block: Alletra MP B10000"]
    H --> H2["File: GreenLake for File, Cray ClusterStor"]
    H --> H3["Object and file: Alletra MP X10000"]
    H --> H4["AI layer: Private Cloud AI, Data Fabric"]
    classDef partner fill:#E69F00,color:#222222
    class H2 partner
```

*Figure 46.2 — Portfolio map, US incumbents: Dell and NetApp own every layer, while HPE's mainstream file product (orange) runs partner VAST software.*

```mermaid
flowchart LR
    I[IBM] --> I1["Block: FlashSystem, DS8000"]
    I --> I2["File: Storage Scale, Scale System"]
    I --> I3["Object: Storage Ceph"]
    I --> I4["AI layer: Scale AI Data Platform, Fusion"]
    V[Hitachi Vantara] --> V1["Block: VSP One Block, High End"]
    V --> V2["File: VSP One File, Hammerspace"]
    V --> V3["Object: VSP One Object"]
    V --> V4["AI layer: Hitachi iQ"]
    W[Huawei] --> W1["Block: OceanStor Dorado"]
    W --> W2["File: OceanStor A-series, Pacific"]
    W --> W3["Object: OceanStor Pacific"]
    W --> W4["AI layer: M900 context memory, UCM"]
    classDef partner fill:#E69F00,color:#222222
    class V2 partner
```

*Figure 46.3 — Portfolio map, IBM, Hitachi Vantara and Huawei: IBM's AI weight sits on one product, Storage Scale; Hitachi borrows its AI-scale file namespace from a partner.*

### Dell Technologies

**Architecture.** Dell has the broadest portfolio, much of it inherited from EMC. PowerStore and PowerMax are [scale-up block arrays](../03-system-architecture/14-scale-up-dual-controller.md). PowerFlex is [software-defined block](../03-system-architecture/19-software-defined-and-hci.md). PowerScale (OneFS, ex-Isilon) is a [shared-nothing scale-out NAS](../03-system-architecture/15-scale-out-shared-nothing.md). ObjectScale is [object storage](../03-system-architecture/18-object-storage-architecture.md). The new piece is the **Lightning File System**, previewed as Project Lightning: a [parallel file system](../03-system-architecture/17-parallel-file-systems.md) built on OneFS foundations, with a client that stripes I/O across nodes[^3][^4].

**AI strategy.** In 2024 Dell said PowerScale was the first Ethernet storage certified for DGX SuperPOD[^5]. At GTC 2026 it recast the Dell AI Data Platform as three storage engines on common hardware: PowerScale for file, Lightning for parallel "Tier 0" file and ObjectScale for object. Dell claims Lightning delivers 2x the throughput of competing parallel file systems and up to 150 GB/s per rack unit (vendor claim)[^6]. Exascale Storage for Dell PowerRack was slated for 2H 2026, with a PowerFlex-inclusive version in 1H 2027[^4]; software-defined PowerScale on Exascale has reached NVIDIA-Certified Storage Foundation level[^53].

**Business model.** Storage is a line inside the Infrastructure Solutions Group (ISG). In FY26 (ended 2026-01-30), storage revenue was $16.63B, up 1%, while ISG grew 40% to $60.8B on AI servers[^7]. Storage therefore fell to about 27% of ISG (16.63 ÷ 60.8), from roughly 38% a year earlier (16.46 ÷ a derived 43.4). Growth has since picked up: $4.85B in Q2 FY27 (+26%), when Dell guided full-year storage up mid-teens[^8], and $4.93B in Q3 (August–October 2026, +24%)[^51]. Company revenue rose 103% to $54.9B as customers put servers ahead of storage[^52].

**Strengths.** Dell has the largest share (23.9% in 3Q26[^50]), an enormous channel, and AI servers it can attach storage to. Its Future-Proof Program bundles guarantees and upgrade options positioned against Evergreen[^9].

**Weaknesses.** Dell runs five or more storage operating systems with separate management and replication. Flat FY26 storage, while Everpure grew 16%, shows the franchise underperformed before AI demand and NAND-driven price rises arrived. Lightning's scale and customer base are not yet public.

**Against Everpure.** Dell is the most frequent opponent in block (PowerStore against FlashArray) and file/AI (PowerScale and Lightning against FlashBlade), and can quote GPUs, networking, storage and services on one purchase order. The rivalry has history: Pure Storage settled EMC's patent litigation in 2016[^10].

### NetApp

**Architecture.** NetApp is a storage pure-play built on one OS, ONTAP, which rests on the WAFL file system, first published in 1994[^11], and runs as HA pairs ([Chapter 14](../03-system-architecture/14-scale-up-dual-controller.md)) clustered into a scale-out namespace. AFF and ASA serve file and block, StorageGRID object, and E-Series with BeeGFS parallel HPC. In October 2025 NetApp launched **AFX**, a disaggregated ONTAP system in which AFX 1K controllers share NVMe enclosures over a fabric, so performance and capacity scale independently. An optional DX50 data-compute node hosts GPU work ([Chapter 16](../03-system-architecture/16-disaggregated-shared-everything.md))[^12]. **Novus**, a disaggregated ONTAP for AI factories, is now generally available with a first win booked. NetApp says it is designed for up to 100 TB/s, without public proof yet, and plans a software-only version in 1H 2027[^56].

**AI strategy.** First, the AI Data Engine (AIDE) adds metadata indexing, vectorisation and guardrail services to ONTAP, integrated with NVIDIA's AI Data Platform; launch coverage expected GA in calendar 1Q26[^13]. Second, acquisitions: NetApp bought DataPelago (a GPU-accelerated data-processing engine, price undisclosed) on 2026-07-16[^14], and then PEAK:AIO, a maker of high-performance AI storage software (announced in September 2026[^15], completed by early November[^57]). The AFF A90 was validated for DGX SuperPOD and NVIDIA Cloud Partner designs in March 2025[^16].

**Business model.** FY26 (ended April 2026) revenue was $6.93B (+5%), with all-flash arrays at $4.2B (+11%) and free cash flow of $1.87B[^17]. Q2 FY27 (to 2026-10-30) revenue was $2.30B (+35%, after +30% in a 14-week Q1[^18]), with all-flash at $1.48B (+45%). Full-year guidance rose to $8.925–9.175B, but GAAP gross margin fell to 66% from 72% a year earlier[^55].

**Strengths.** NetApp's unique asset is ONTAP running as a first-party service inside all three hyperscalers, which gives true hybrid file. Add a huge NAS installed base and mature data-management features.

**Weaknesses.** ONTAP's write path and HA-pair design date from a pre-flash era. AFX and Novus are first-generation products with little public field evidence. Two AI acquisitions in three months suggest NetApp is buying capability it did not build.

**Against Everpure.** NetApp is Everpure's closest like-for-like rival: a storage pure-play selling unified block/file, subscriptions (Keystone against Evergreen//One) and AI data services. AFX and Novus against FlashBlade//EXA is the cleanest head-to-head in disaggregated AI storage.

### Hewlett Packard Enterprise (HPE)

**Architecture.** HPE has consolidated onto **Alletra Storage MP**, a common hardware platform with two personalities. The B10000 runs block (3PAR/Primera lineage) and now scales out to six nodes[^19]. The X10000 is a disaggregated object store with native NFS, scaling to 16 compute and 16 storage nodes and 23 PB raw[^20]. File for enterprise AI came first from **GreenLake for File Storage**, VAST Data software on Alletra MP hardware (2023)[^21]. Cray ClusterStor serves Lustre; Nimble arrived by acquisition in 2017[^22].

**AI strategy.** HPE described the X10000 in March 2026 as the first object platform to earn NVIDIA-Certified Storage (Foundation level)[^23], and now as the first certified for both file and object[^60]. NVIDIA lists no HPE system at its Enterprise, NCP or SuperPOD levels[^61]. A sponsored validation of X10000 KV-cache offload on H200 GPUs reported up to 20x faster time-to-first-token than no offload (partner content, not independent)[^24]. HPE closed its ~$14B Juniper acquisition on 2025-07-02, which adds data-centre and AI networking to the bundle[^25].

**Business model.** In FY25 (ended October 2025) the Hybrid Cloud segment, which held storage and GreenLake private cloud, had revenue of $5.75B (+4.9%). Its gross profit fell 2.5% as HPE moved to the software-defined Alletra platform[^26]. From FY26 storage is reported within Cloud & AI: it grew 10.2% in Q3 FY26, to about $1.3B[^27], and 33.8% in Q4 (to 2026-10-31), to $1.5B. Full-year storage was $5.0B (+11.8%)[^58]. Alletra MP is above a $1B annual run-rate[^59]. HPE was named a Leader in Gartner's 2026 Magic Quadrant for Enterprise Storage Platforms[^28].

**Strengths.** Compute, networking and storage on one GreenLake contract with financing; a credible disaggregated platform; Cray/HPC heritage and public-sector reach.

**Weaknesses.** HPE has depended on a partner for high-end AI file, and that partner competes with it in neoclouds. X10000 native file, now NVIDIA-certified, overlaps GreenLake for File [VERIFY: whether GreenLake for File (VAST) is still actively sold in 2026]. Storage growth was slow until late FY26, and HPE's share (6.3%) trails Everpure's[^50].

**Against Everpure.** HPE shows up in mid-range block refreshes, especially where GreenLake or HPE servers are already standard, and in sovereign and HPC AI deals.

### IBM

**Architecture.** IBM's AI weight sits on **Storage Scale** (ex-GPFS), a [shared-disk parallel file system](../03-system-architecture/17-parallel-file-systems.md) sold as software or as Storage Scale System appliances. Beside it are FlashSystem scale-up block arrays, which use IBM's own FlashCore Modules. A 2026 generation added 105 TB modules[^29], making these the closest analogue to Everpure's DirectFlash. IBM Storage Ceph provides software-defined object and block, after Red Hat's Ceph team moved to IBM in 2022[^30]. IBM Fusion packages storage for OpenShift.

**AI strategy.** The Storage Scale System 6000 was certified for DGX SuperPOD in 2024[^31]. Storage Scale 6.0.1 and Storage Scale System 7.0.1 (GA June 2026) fold in content-aware storage, which embeds and indexes data inside the file system, as the "Storage Scale AI Data Platform". IBM says it is certified for BasePOD, SuperPOD and NVIDIA Cloud Partner reference architectures[^32]. IBM added S3 over RDMA[^33] and demonstrated a 100-billion-vector database[^34].

**Business model.** IBM does not disclose storage revenue. Storage sits in Distributed Infrastructure within the Infrastructure segment. Infrastructure grew 12% in 2025 on the z17 mainframe cycle, but Distributed Infrastructure was only +3% in Q4[^35]. IDC's 3Q26 estimate is far stronger, with no public breakdown: $716M, up 85.0%, the fastest of the six vendors it names[^50].

**Strengths.** Storage Scale has a long record at exabyte HPC scale. IBM has deep financial-services and mainframe accounts, custom flash modules, and Red Hat/OpenShift integration.

**Weaknesses.** IBM's AI strength is narrow: one parallel file system with an HPC-grade operational burden. Mid-market and channel reach are limited, and storage is an opaque line in a software-and-consulting company.

**Against Everpure.** IBM meets Everpure with FlashSystem in regulated enterprises and Storage Scale in large training and research clusters, rarely across the portfolio.

### Hitachi Vantara

**Architecture.** Hitachi's core is high-end and mid-range **[scale-up block](../03-system-architecture/14-scale-up-dual-controller.md)** under the VSP One brand, plus VSP One File and VSP One Object. VSP One Block High End launched in late 2025 for mission-critical and AI workloads[^36].

**AI strategy.** Hitachi's AI offer is **Hitachi iQ**, a full-stack NVIDIA-based AI platform. VSP One earned DGX BasePOD certification in 2024[^37]. In March 2026 Hitachi expanded iQ with agent blueprints and said it will support NVIDIA STX. Scale-out AI file comes partly through **Hammerspace**, which orchestrates data that VSP One holds[^38]; the two expanded the partnership in December 2026[^62].

**Business model.** Hitachi Vantara is a subsidiary of Hitachi Ltd. and does not publish storage revenue. It reported revenue up 12% and storage revenue up 45% (block +49%) in Q1 FY2026 (April–June 2026)[^39].

**Strengths.** High-end block reliability, mainframe connectivity and a strong Japanese and Asia-Pacific base.

**Weaknesses.** It has no home-grown scale-out file system at AI scale and relies on partners for the AI data layer. Share outside Japan is low, and Hitachi is not among the six vendors IDC names.

**Against Everpure.** Hitachi meets Everpure mainly in high-end block consolidation and mainframe-adjacent estates. It is rarely in AI-factory file deals.

### Huawei

**Architecture.** Huawei sells a complete, vertically integrated range. OceanStor Dorado is all-flash block/unified scale-up. The OceanStor **A-series** is AI storage: the A800 scales to 512 controllers and more than 1 EB, with a claimed 500 GB/s per controller enclosure[^40]. OceanStor Pacific is distributed scale-out file and object. The A800 has replaced the retiring A600 as flagship[^41]. In September 2026 Huawei added the **OceanStor M900** context-memory system, which it says provides up to 64 PB of shared KV cache and 40 TB/s per SuperPod cluster (vendor claims)[^42].

**AI strategy.** Huawei pairs its storage with its own Ascend accelerators. It released **Unified Cache Manager (UCM)**, KV-cache tiering software intended to reduce dependence on scarce HBM, in August 2025 and said it would open-source it[^43]. Huawei is outside NVIDIA's STX programme[^2].

**Business model.** Huawei is privately held. Revenue in 2025 was CNY 880.9B (+2.2%)[^44], with storage inside ICT infrastructure, which reported CNY 375.0B [VERIFY: search-summary only][^45]. IDC ranks Huawei tied for #2 with NetApp in external storage: 10.4% in 3Q26, with the slowest growth of the six named vendors (+23.0%)[^50].

**Strengths.** A home market where US vendors are excluded from many accounts, plus sovereign-AI buyers in the Middle East, Southeast Asia, Latin America and Africa. Its stack is vertically integrated, from SSDs to accelerators, and its pricing is aggressive.

**Weaknesses.** Huawei has been on the US Entity List since May 2019[^46]. That restricts its access to US technology and makes it unsellable to many Western regulated buyers. It has no NVIDIA certification path, and its claims are rarely independently benchmarked.

**Against Everpure.** Huawei rarely meets Everpure in the US. It matters in EMEA, APJ and sovereign deals, and as proof that a full AI-storage stack can be built without NVIDIA.

### What the revenue numbers do and don't say

Only four companies disclose a storage-relevant line, each defined differently. The chart aligns them on the fiscal quarter ending in October or on 1 November 2026.

![Grouped bar chart of revenue in the fiscal quarter ending October–November 2026 vs a year earlier: Dell ISG storage 4.93B (+24%), NetApp total revenue 2.30B (+35%), HPE storage 1.50B (+34%), Everpure total revenue 1.46B (+51%), each with its IDC 3Q26 external-storage share.](../assets/charts/ch46-storage-revenue.svg)

*Figure 46.4 — In the quarter to autumn 2026 every disclosing vendor grew by 24% or more, Everpure fastest and Dell slowest; company-reported lines are roughly 1.5–2x what IDC's external-storage shares imply.*
Data: `data/ch46_storage_revenue.csv`

IDC sized 3Q26 external storage at $11.29B[^50]:

- Dell: 23.9% × $11.29B ≈ **$2.70B**, against $4.93B reported for a quarter offset by one month.
- HPE: 6.3% ≈ **$0.71B** against $1.5B.
- Everpure: 8.8% ≈ **$0.99B** against $1.46B. Everpure's total includes $0.51B of subscription services[^63].

Company lines include maintenance, services, software and (for Dell) data-protection appliances; IDC counts external systems. The same method gives Huawei about $1.17B a quarter (roughly $4.7B annualised, estimate, ×4), level with NetApp's $1.19B. Use IDC for share and filings for growth and margin; never mix them in one ratio.

### Positioning: breadth versus AI-native depth

```mermaid
quadrantChart
    title Incumbent AI positioning - atlas judgment, Dec 2026
    x-axis Narrow portfolio --> Broad portfolio
    y-axis Retrofitted architecture --> AI-native architecture
    quadrant-1 Broad and AI-deep
    quadrant-2 Focused AI specialist
    quadrant-3 Focused legacy
    quadrant-4 Broad but retrofitted
    Dell: [0.90, 0.60]
    HPE: [0.82, 0.48]
    Huawei: [0.78, 0.66]
    IBM: [0.66, 0.62]
    NetApp: [0.56, 0.54]
    Hitachi: [0.42, 0.30]
    Everpure ref: [0.46, 0.64]
    VAST ref: [0.28, 0.88]
```

*Figure 46.5 — Atlas judgment, not measured data: Dell and Huawei combine the broadest portfolios with credible home-grown AI systems, HPE's breadth outruns its own AI architecture, and no incumbent matches a specialist like VAST on AI-native depth.*

The x-axis scores the range of block, file, object, data-protection, compute and networking products sold under one contract. The y-axis scores how much of the AI data path runs on architecture the vendor owns and designed for AI (parallel or disaggregated data paths, GPU-direct I/O, KV-cache tiers, in-storage data services). Partner-sourced capability is discounted, which is why HPE and Hitachi score below their catalogues. NetApp keeps its score until Novus has public proof.

## How Everpure approaches it vs. competitors

Everpure's pitch has been stable since the Pure Storage era: one OS (Purity) across FlashArray and FlashBlade, its own DirectFlash modules, Evergreen non-disruptive upgrades, and Fusion/Pure1 management ([Chapter 28](../04-everpure/28-platform-and-software.md)). The table sets it against each incumbent's best argument.

| Incumbent | Typical deal where it meets Everpure | Incumbent's best argument (steelman) | Everpure's counter | Where Everpure is exposed |
|---|---|---|---|---|
| Dell | Enterprise block refresh; AI factory with Dell servers | One vendor for GPUs, network, storage, services and financing; installed base; density too (all-flash ObjectScale rack, 157 PB raw in 32U[^54]) | One OS vs five-plus; Evergreen upgrades; DirectFlash density and power | Cannot bundle servers; smaller field force |
| NetApp | Unified NAS consolidation; hybrid cloud file | ONTAP everywhere, including native in AWS, Azure and Google Cloud | Simpler operations; FlashBlade//EXA vs first-generation AFX and Novus | Cloud-native file presence weaker than ONTAP's |
| HPE | Mid-range block; GreenLake-standardised accounts; sovereign | Compute + Juniper networking + GreenLake, one contract | Mature subscription (Evergreen//One); own AI file system, not a partner's | Sovereign and HPC relationships |
| IBM | Regulated-industry block; research clusters | Storage Scale scale record; mainframe and Red Hat integration | Broader enterprise AI portfolio; simpler operations | Large-scale parallel FS heritage |
| Hitachi Vantara | High-end block consolidation | Reliability guarantees; mainframe; Japan relationships | Density, power and upgrade model | High-end mainframe-attached block |
| Huawei | EMEA, APJ, sovereign tenders | Price, full-stack China supply chain, financing | Trust, compliance, NVIDIA ecosystem | Price-led and sovereign deals |

*Figure 46.6 — Where each incumbent meets Everpure: incumbents mostly win on the commercial bundle, and Everpure mostly wins on architecture and operating model.*

Two implications follow. Server-attached bundling (Dell, HPE) is the hardest weapon to copy; Everpure's options are server and network partnerships, such as its NVIDIA and Cisco reference designs ([Chapter 34](../05-ai-storage/34-nvidia-ecosystem.md)), or making storage a separate consumption purchase. And incumbents' reliance on partners and acquisitions shows what AI-native IP is worth, which bears on Everpure's own build/buy/partner map ([Chapter 54](../07-history-and-future/54-strategic-option-map.md)).

## History and trajectory

```mermaid
timeline
    title Incumbent AI-storage moves, 2023-2026
    2023 : HPE launches GreenLake for File on VAST software
    2024 : Dell PowerScale certified for DGX SuperPOD : Huawei launches OceanStor A800 : Hitachi VSP One gets BasePOD : IBM Scale System 6000 gets SuperPOD
    2025 : NVIDIA AI Data Platform names Dell HPE Hitachi IBM NetApp : HPE closes Juniper : Huawei unveils UCM : NetApp launches AFX and AI Data Engine : Dell previews Lightning
    2026 : Dell Lightning FS ships : STX co-design partners exclude Huawei : IBM Storage Scale AI Data Platform : NetApp buys DataPelago and PEAK AIO and ships Novus : Huawei OceanStor M900 : HPE X10000 certified for file and object
```

*Figure 46.7 — Incumbents moved from certifying existing arrays (2024) to shipping new disaggregated and parallel architectures and buying AI software (2025–26).*

NVIDIA's 2025 AI Data Platform launch named Dell, HPE, Hitachi Vantara, IBM and NetApp alongside Pure Storage, VAST and WEKA[^48]. Three trends to watch:

1. **KV-cache tiers.** Huawei's M900 and HPE's X10000 offload work show incumbents now competing in [inference context memory](../05-ai-storage/32-inference-and-kv-cache.md), not only training throughput.
2. **Consolidation.** Expect more incumbent purchases of AI data software, following NetApp's two deals.
3. **The pricing cycle.** Memory and NAND contract prices rose through 2026[^49], and IDC says buyers pulled orders forward[^50], so part of the growth in Figure 46.4 is price and timing, not share. The next turn is contested: TrendForce forecasts NAND price declines in 2027[^64]; HPE expects constraints to at least 2H 2028[^59] ([Chapter 48](48-media-suppliers-and-nand-cycle.md)).

## Numbers that matter

| Metric | Value | Context | Source / date |
|---|---|---|---|
| IDC external storage, 3Q26 | $11.29B, +39.8% YoY | Dell 23.9%, NetApp 10.5%, Huawei 10.4%, Everpure 8.8%, HPE 6.3%, IBM 6.3% | IDC, 2026-12-10[^50] |
| Dell storage revenue, FY26 | $16.63B, +1% | ISG $60.8B, +40%, on AI servers | Dell, 2026-02-26[^7] |
| Dell storage, Q3 FY27 | $4.93B, +24% | After +26% in Q2; company revenue +103% | Dell, 2026-11-24[^51] |
| NetApp revenue, FY26 | $6.93B, +5% | All-flash $4.2B, +11% | NetApp, 2026-05-28[^17] |
| NetApp revenue, Q2 FY27 | $2.30B, +35% | All-flash $1.48B, +45%; FY27 guide $8.925–9.175B | NetApp, 2026-12-01[^55] |
| HPE storage, Q4 FY26 | $1.5B, +33.8% | FY26 storage $5.0B, +11.8% | HPE, 2026-11-23[^58] |
| Hitachi Vantara storage growth, Q1 FY2026 | +45% | Block +49% | Hitachi Vantara, 2026-08-12[^39] |
| Huawei external-storage revenue, implied | ~$1.17B/quarter | 10.4% × $11.29B; Huawei does not disclose | Worked example from IDC[^50] |
| HPE X10000 maximum scale | 16 + 16 nodes, 23 PB raw | Disaggregated object with native NFS | Blocks & Files, 2026-05-12[^20] |
| Everpure revenue, Q3 FY27 | $1.46B, +51% | FY27 guide $5.20–5.21B | Everpure, 2026-11-18[^63] |

## Conversation playbook

**Questions for a PM**

1. *"In AI-factory deals where Dell supplies the GPU servers, what is our win rate, and what changes it?"* A strong answer segments by who controls the purchase order (CIO, AI team, neocloud), names levers (NVIDIA reference designs, Evergreen//One pricing, power per petabyte) and says where Everpure walks away.
2. *"How do we position FlashBlade//EXA against NetApp AFX?"* A strong answer contrasts metadata/data separation with shared-media ONTAP, cites MLPerf or customer evidence, knows that EXA is NVIDIA-certified at Foundation level only[^61], and concedes ONTAP's hybrid-cloud advantage.
3. *"Where does HPE's dependence on VAST help or hurt us?"* A strong answer grants that HPE+VAST is formidable in sovereign and HPC accounts, but notes that X10000, now certified for file, overlaps GreenLake for File, which can confuse HPE's sales motion.

**Questions for an engineer**

1. *"What would it take for Dell Lightning FS to match FlashBlade//EXA's metadata scale?"* A strong answer asks whether Lightning's metadata is distributed or centralised, what OneFS heritage implies for small files, and separates vendor-claimed GB/s per rack unit from peer-reviewed results.
2. *"How does IBM FlashCore compare with DirectFlash?"* A strong answer notes both are custom modules, then compares where compression and flash translation run (in the module for FlashCore, in Purity for DirectFlash) and the capacity roadmaps.
3. *"Is a KV-cache tier on X10000 or M900 the same product category as PureKVA?"* A strong answer compares data paths (NIXL, GDS, RDMA), shared namespace versus separate appliance, and flags that both rivals' claims are vendor or sponsored.

**Don't say this:**

- *"Incumbents can't do AI."* All six have AI-certified or AI-specific systems, and Dell, NetApp and HPE shipped new architectures in 2025–26.
- *"Dell's storage business is shrinking."* It was flat in FY26 and grew 24% in Q3 FY27.
- *"HPE sells VAST."* It sells GreenLake for File on VAST software, and its own X10000 with native file.
- *"Huawei isn't a competitor."* It is tied for #2 worldwide by IDC's count, just absent from US deals.
- Comparing IDC share percentages directly with company-reported storage revenue.

## Going deeper (optional, L3 pointers)

- Dell Lightning FS spec sheet and OneFS technical overviews (Dell InfoHub).
- NetApp AFX technical reports and AIDE architecture docs (docs.netapp.com).
- IBM's GPFS paper (Schmuck and Haskin, FAST 2002) with the Storage Scale 6.0.1 release blog.
- Blocks & Files' X10000 architecture analysis (February 2025).

## Key terms

- **ISG (Infrastructure Solutions Group)** — Dell's segment containing servers, networking and storage.
- **Lightning File System** — Dell's parallel file system, formerly Project Lightning.
- **AFX** — NetApp's disaggregated ONTAP all-flash system.
- **GreenLake for File Storage** — HPE's file service built on VAST Data software.
- **FlashCore Module** — IBM's custom flash module with in-module compression.
- **OceanStor A-series** — Huawei's AI-oriented scale-out storage line.
- **Unified Cache Manager (UCM)** — Huawei's KV-cache tiering software.
- **Server attach** — selling storage as part of a server-led purchase.
- See the [glossary](../glossary.md) for the rest.

## Sources

[^1]: StorageReview, "IDC External Storage Tracker: $10.3 Billion in Q2 2026 as Server Market Tops $166 Billion on AI Demand," 2026-09. https://www.storagereview.com/news/idc-external-storage-tracker-q2-2026-10-3-billion-as-server-market-tops-166-billion ; Blocks & Files, "IDC's latest enterprise storage tracker shows booming storage market growth," 2026-09-23. https://www.blocksandfiles.com/flash/2026/09/23/idcs-latest-enterprise-storage-tracker-shows-booming-storage-market-growth/5298577 (both retrieved 2026-11-01).
[^2]: StorageNewsletter, "Nvidia GTC 2026: Nvidia Launches BlueField-4 STX Storage Architecture With Broad Industry Adoption," 2026-03-17. https://www.storagenewsletter.com/2026/03/17/nvidia-gtc-2026-nvidia-launches-bluefield-4-stx-storage-architecture-with-broad-industry-adoption/ (retrieved 2026-11-01).
[^3]: Blocks & Files, "Dell PowerScale gets struck by Lightning and goes parallel," 2025-11-17. https://www.blocksandfiles.com/ai-ml/2025/11/17/dell-powerscale-gets-struck-by-lightning-and-goes-parallel/1711291 (retrieved 2026-11-01).
[^4]: NAND Research, "Dell Technologies AI Data Platform and storage portfolio for the agentic enterprise," 2026. https://nand-research.com/dell-technologies-ai-data-platform-and-storage-portfolio-for-the-agentic-enterprise/ (retrieved 2026-11-01).
[^5]: Dell Technologies, "PowerScale: World's First Ethernet Storage Certified on NVIDIA SuperPOD," 2024-03. https://www.dell.com/fr-ca/blog/powerscale-worlds-first-ethernet-storage-certified-on-nvidia-superpod/ (retrieved 2026-11-01).
[^6]: Dell Technologies, "Dell AI Data Platform with NVIDIA Supercharges Enterprise AI with Breakthrough Data Orchestration and Storage Innovations," 2026-03-16. https://www.dell.com/en-us/dt/corporate/newsroom/announcements/detailpage.press-releases~usa~2026~03~dell-ai-data-platform-with-nvidia-supercharges-enterprise-ai-with-breakthrough-data-orchestration-and-storage-innovations.htm (retrieved 2026-11-01).
[^7]: Dell Technologies (Business Wire), "Dell Technologies Delivers Fourth Quarter and Full Year Fiscal 2026 Results," 2026-02-26. https://www.businesswire.com/news/home/20260226276981/en/Dell-Technologies-Delivers-Fourth-Quarter-and-Full-Year-Fiscal-2026-Results (retrieved 2026-11-01).
[^8]: StorageNewsletter, "Dell Technologies: Fiscal 2Q27 Financial Results," 2026-09-03. https://www.storagenewsletter.com/2026/09/03/dell-technologies-fiscal-2q27-financial-results/ ; Dell Technologies, "Record Results Reflect Compounding Advantages," 2026-08. https://www.dell.com/en-us/blog/record-results-reflect-compounding-advantages/ (both retrieved 2026-11-01).
[^9]: Dell Technologies, "Future-Proof Program," n.d. https://www.dell.com/en-uk/dt/products/future-proof-program.htm (retrieved 2026-11-01).
[^10]: SEC, "Pure Storage, Inc. Form 8-K (settlement with Dell/EMC)," 2016-10. https://www.sec.gov/Archives/edgar/data/1474432/000119312516741316/d275548d8k.htm (retrieved 2026-11-01).
[^11]: D. Hitz, J. Lau and M. Malcolm (NetApp), "File System Design for an NFS File Server Appliance," USENIX Winter 1994 Technical Conference, 1994-01. https://www.usenix.org/conference/usenix-winter-1994-technical-conference/file-system-design-nfs-file-server-appliance (retrieved 2026-11-01).
[^12]: Blocks & Files, "NetApp disaggregates ONTAP storage and provides an AI Data Engine," 2025-10-14. https://blocksandfiles.com/2025/10/14/netapp-disaggregates-ontap-storage-and-provides-an-ai-data-engine/ (retrieved 2026-11-01).
[^13]: TechTarget, "NetApp adds AI Data Engine, expands Nvidia partnership," 2025-10. https://www.techtarget.com/searchstorage/news/366632757/NetApp-adds-AI-Data-Engine-expands-Nvidia-partnership (retrieved 2026-11-01).
[^14]: NetApp, "NetApp Acquires DataPelago, Making Data AI-Ready at the Infrastructure Layer," 2026-07-16. https://www.netapp.com/en/newsroom/press-releases/news-rel-20260716-210092/ (retrieved 2026-11-01).
[^15]: NetApp, "NetApp Announces Intent to Acquire PEAK:AIO to Advance Scalable AI Infrastructure Architecture," 2026-09-25. https://s21.q4cdn.com/371534297/files/doc_news/NetApp-Announces-Intent-to-Acquire-PEAKAIO-to-Advance-Scalable-AI-Infrastructure-Architecture-2026.pdf (retrieved 2026-11-01).
[^16]: HPCwire/BigDATAwire, "NetApp Validated for NVIDIA DGX SuperPOD, Cloud Partners and Certified Systems," 2025-03-18. https://www.hpcwire.com/bigdatawire/this-just-in/netapp-validated-for-nvidia-dgx-superpod-cloud-partners-and-certified-systems/ (retrieved 2026-11-01).
[^17]: NetApp (Business Wire), "NetApp Reports Fourth Quarter and Fiscal Year 2026 Results," 2026-05-28. https://www.businesswire.com/news/home/20260528348500/en/NetApp-Reports-Fourth-Quarter-and-Fiscal-Year-2026-Results (retrieved 2026-11-01).
[^18]: NetApp, "NetApp Reports First Quarter of Fiscal Year 2027 Results," 2026-09-02. https://netapp.com/newsroom/press-releases/news-rel-20260902-results-607632 ; MarketBeat, "NetApp Q1 earnings call highlights," 2026-09-02. https://www.marketbeat.com/instant-alerts/transcript-netapp-q1-earnings-call-highlights-2026-09-02/ (both retrieved 2026-11-01).
[^19]: StorageReview, "HPE Alletra Storage MP B10000 10.6.0 arrives with six-node scale-out and agentic support automation," n.d. https://storagereview.com/news/hpe-alletra-storage-mp-b10000-10-6-0-arrives-with-six-node-scale-out-and-agentic-support-automation (retrieved 2026-11-01).
[^20]: Blocks & Files, "HPE updates Alletras X and B10000, Zerto and Data Fabric in GreenLake private cloud update blast," 2026-05-12. https://www.blocksandfiles.com/file/2026/05/12/hpe-updates-alletras-x-and-b10000-zerto-and-data-fabric-in-greenlake-private-cloud-update-blast/5239011 (retrieved 2026-11-01).
[^21]: HPCwire, "HPE taps VAST Data for fast file storage on GreenLake," 2023-04-04. https://www.hpcwire.com/2023/04/04/hpe-taps-vast-data-for-fast-file-storage-on-greenlake/ (retrieved 2026-11-01).
[^22]: HPE, "HPE Completes Acquisition of Nimble Storage," 2017-04-17. https://www.hpe.com/us/en/newsroom/press-release/2017/04/hpe-completes-acquisition-of-nimble-storage.html (retrieved 2026-11-01).
[^23]: HPE Newsroom, "HPE accelerates secure, scalable production-ready AI through new innovations with NVIDIA," 2026-03-16. https://www.hpe.com/us/en/newsroom/press-release/2026/03/hpe-accelerates-secure-scalable-production-ready-ai-through-new-innovations-with-nvidia.html (retrieved 2026-11-01).
[^24]: Blocks & Files (Partner Content), "HPE puts storage to work on AI's expensive memory problem," 2026-10-29. https://www.blocksandfiles.com/ai-ml/2026/10/29/partner-content-hpe-puts-storage-to-work-on-ais-expensive-memory-problem/5305788 (retrieved 2026-11-01).
[^25]: HPE Newsroom, "Hewlett Packard Enterprise closes acquisition of Juniper Networks to offer industry-leading comprehensive, cloud-native, AI-driven portfolio," 2025-07. https://www.hpe.com/us/en/newsroom/press-release/2025/07/hewlett-packard-enterprise-closes-acquisition-of-juniper-networks-to-offer-industry-leading-comprehensive-cloud-native-ai-driven-portfolio.html (retrieved 2026-11-01).
[^26]: SEC, "Hewlett Packard Enterprise Co. Form 10-K for fiscal year ended October 31, 2025," 2025-12. https://www.sec.gov/Archives/edgar/data/1645590/000164559025000130/hpe-20251031.htm (retrieved 2026-11-01).
[^27]: SEC, "Hewlett Packard Enterprise Co. Form 8-K, Exhibit 99.1 (fiscal 2026 third quarter results)," 2026-09-02. https://www.sec.gov/Archives/edgar/data/0001645590/000164559026000078/ex-991x922026x8k.htm ; Constellation Research, "HPE delivers strong Q3, ups fiscal 2026 outlook due to AI demand," 2026-09. https://www.constellationr.com/insights/news/hpe-delivers-strong-q3-ups-fiscal-2026-outlook-due-ai-demand (both retrieved 2026-11-01).
[^28]: HPE Newsroom, "HPE named a Leader in 2026 Gartner Magic Quadrant for Enterprise Storage Platforms," 2026-08. https://www.hpe.com/us/en/newsroom/press-release/2026/08/hpe-named-a-leader-in-2026-gartner-magic-quadrant-for-enterprise-storage-platforms.html (retrieved 2026-11-01).
[^29]: TechTarget, "IBM FlashSystem adds 105 TB modules with agentic AI smarts," 2026. https://www.techtarget.com/searchstorage/news/366639135/IBM-FlashSystem-adds-105-TB-modules-with-agentic-AI-smarts (retrieved 2026-11-01).
[^30]: Ceph, "Red Hat's Ceph team is moving to IBM," 2022-10. https://ceph.io/en/news/blog/2022/red-hats-ceph-team-is-moving-to-ibm/ (retrieved 2026-11-01).
[^31]: IBM Community, "IBM Storage Scale System 6000 receives NVIDIA DGX SuperPOD certification," 2024-08-29. https://community.ibm.com/community/user/blogs/mike-kieran/2024/08/29/ibm-storage-scale-system-6000-receives-nvidia-dgx (retrieved 2026-11-01).
[^32]: IBM Community, "Introducing IBM Storage Scale 6.0.1 and Storage Scale System 7.0.1: An AI-Ready Data Platform," 2026-06-08. https://community.ibm.com/community/user/blogs/mike-kieran/2026/06/08/introducing-ibm-storage-scale-601-and-storage-scal (retrieved 2026-11-01).
[^33]: IBM Community, "IBM Storage Scale announces support for S3 over RDMA," 2026-06-16. https://community.ibm.com/community/user/blogs/ted-hoover/2026/06/16/ibm-storage-scale-announces-support-for-s3-over-rd (retrieved 2026-11-01).
[^34]: HPCwire, "IBM Demonstrates Extreme Scale for Content-Aware Storage with 100B Vector Database," 2026. https://www.hpcwire.com/off-the-wire/ibm-demonstrates-extreme-scale-for-content-aware-storage-with-100b-vector-database/ (retrieved 2026-11-01).
[^35]: IBM Newsroom, "IBM Releases Fourth-Quarter Results," 2026-01-28. https://newsroom.ibm.com/2026-01-28-IBM-RELEASES-FOURTH-QUARTER-RESULTS (retrieved 2026-11-01).
[^36]: Hitachi Vantara (PR Newswire), "Hitachi Vantara Launches Virtual Storage Platform One Block High End Storage to Power the Next Era of AI and Mission-Critical Workloads," 2025. https://www.prnewswire.com/news-releases/hitachi-vantara-launches-virtual-storage-platform-one-block-high-end-storage-to-power-the-next-era-of-ai-and-mission-critical-workloads-302617559.html (retrieved 2026-11-01).
[^37]: Hitachi, "Hitachi Vantara achieves NVIDIA DGX BasePOD certification," 2024-07-29. https://www.hitachi.com/en/press/articles/2024/07/0729/ (retrieved 2026-11-01).
[^38]: iTWire, "Hitachi Vantara expands Hitachi iQ capabilities to help enterprises advance responsible agentic AI," 2026-03. https://itwire.com/business-it-news/data/hitachi-vantara-expands-hitachi-iq-capabilities-to-help-enterprises-advance-responsible-agentic-ai ; Impress Cloud Watch (Japanese), Hitachi iQ and Hammerspace coverage, 2026. https://cloud.watch.impress.co.jp/docs/news/2094445.html (both retrieved 2026-11-01).
[^39]: Hitachi Vantara, "Hitachi Vantara Achieves Strong Q1 Revenue Growth as VSP One Drives...," 2026-08-12. https://www.hitachivantara.com/en-us/news/gl260812 (retrieved 2026-11-01).
[^40]: Computer Weekly, "Huawei launches exabyte-scale OceanStor A800 at AI workloads," 2024. https://computerweekly.com/news/366583602/Huawei-launches-exabyte-scale-OceanStor-A800-at-AI-workloads (retrieved 2026-11-01).
[^41]: StorageNewsletter, "Recap Huawei IDI Forum 2026," 2026-05-27. https://www.storagenewsletter.com/2026/05/27/recap-huawei-idi-forum-2026/ (retrieved 2026-11-01).
[^42]: Huawei, "Huawei Introduces OceanStor M900 Context Memory Storage to Accelerate AI Inference in Hyperscale Data Centers," 2026-09. https://e.huawei.com/de/news/2026/solutions/storage/hc-context-memory-storage (retrieved 2026-11-01).
[^43]: TrendForce, "Huawei Unveils UCM Algorithm to Cut HBM Reliance, Reportedly Goes Open Source in September," 2025-08-13. https://www.trendforce.com/news/2025/08/13/news-huawei-unveils-ucm-algorithm-to-cut-hbm-reliance-reportedly-goes-open-source-in-september/ (retrieved 2026-11-01).
[^44]: TelecomTV, "Huawei releases 2025 Annual Report: Performance in line with forecast," 2026-03-31. https://www.telecomtv.com/content/access-evolution/huawei-releases-2025-annual-report-performance-in-line-with-forecast-55222/ (retrieved 2026-11-01).
[^45]: TrendForce, "Huawei 2025 revenue: cloud revenue slips," 2026-04-01. https://www.trendforce.com/news/2026/04/01/news-huawei-2025-r-cloud-revenue-slips/ (retrieved 2026-11-01).
[^46]: US Department of Commerce, Bureau of Industry and Security, "Addition of Entities to the Entity List," Federal Register 84 FR 22961, 2019-05-21. https://www.federalregister.gov/documents/2019/05/21/2019-10616/addition-of-entities-to-the-entity-list (retrieved 2026-11-01).
[^48]: NVIDIA Newsroom, "NVIDIA and Storage Industry Leaders Unveil New Class of Enterprise Infrastructure for the Age of AI," 2025-03-18. https://nvidianews.nvidia.com/news/nvidia-and-storage-industry-leaders-unveil-new-class-of-enterprise-infrastructure-for-the-age-of-ai (retrieved 2026-11-01).
[^49]: TrendForce, "AI Server Demand Sustains Memory Contract Price Increases in 4Q26, While Consumer-Side Pressure Persists," 2026-09-30. https://www.trendforce.com/presscenter/news/20260930-13258.html (retrieved 2026-11-01).
[^50]: IDC, Worldwide Quarterly Enterprise Storage Systems Tracker, 3Q26, 2026-12-10, as reprinted in IT-Online, "Massive growth for external enterprise storage," 2026-12-14. https://it-online.co.za/2026/12/14/massive-growth-for-external-enterprise-storage/ (retrieved 2026-12-23).
[^51]: Dell Technologies, "Dell Technologies Delivers Third Quarter Fiscal 2027 Financial Results," 2026-11-24. https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results (search summary, retrieved 2026-12-23).
[^52]: Blocks & Files, "Rocketing revenue records as Dell does it again," 2026-11-27. https://www.blocksandfiles.com/ai-ml/2026/11/27/rocketing-revenue-records-as-dell-does-it-again/5312447 (retrieved 2026-12-23).
[^53]: Blocks & Files, "Dell AI Factory news blast headlined by liquid-cooled storage," 2026-11-16. https://www.blocksandfiles.com/flash/2026/11/16/dell-ai-factory-news-blast-headlined-by-liquid-cooled-storage/5310114 (retrieved 2026-12-23).
[^54]: Blocks & Files, "Dell's 157 PB all-flash object storage rack," 2026-11-11. https://www.blocksandfiles.com/flash/2026/11/11/dells-157-pb-all-flash-object-storage-rack/5309080 (retrieved 2026-12-23).
[^55]: NetApp, "NetApp Reports Second Quarter of Fiscal Year 2027 Results," 2026-12-01. https://www.businesswire.com/news/home/20261201100653/en/NetApp-Reports-Second-Quarter-of-Fiscal-Year-2027-Results (search summary, retrieved 2026-12-23); Blocks & Files, "Rising AI tide lifting NetApp's flash and hybrid boats," 2026-12-02. https://www.blocksandfiles.com/flash/2026/12/02/rising-ai-tide-lifting-netapps-flash-and-hybrid-boats/5313963 (retrieved 2026-12-23).
[^56]: Blocks & Files, "Lenovo OEMing latest NetApp EF-Series block arrays as NetApp's Novus hits the ground running," 2026-11-11. https://www.blocksandfiles.com/ai-ml/2026/11/11/lenovo-oeming-latest-netapp-ef-series-block-arrays-as-netapps-novus-hits-the-ground-running/5309159 (retrieved 2026-12-23).
[^57]: Blocks & Files, "Storage news ticker - 6 November," 2026-11-06. https://www.blocksandfiles.com/flash/2026/11/06/storage-news-ticker-6-november/5308146 (retrieved 2026-12-23).
[^58]: HPE, "HPE reports fiscal 2026 fourth quarter results," 2026-11-23. https://www.hpe.com/us/en/newsroom/press-release/2026/11/hpe-reports-fiscal-2026-fourth-quarter-results.html (search summary, retrieved 2026-12-23).
[^59]: Blocks & Files, "HPE customers ravenous for AI servers in its latest quarter," 2026-11-24. https://www.blocksandfiles.com/ai-ml/2026/11/24/hpe-customers-ravenous-for-ai-servers-in-its-latest-quarter/5311861 (retrieved 2026-12-23).
[^60]: Blocks & Files, "Nvidia abandons BlueField-4 for heavy agentic AI storage read workloads," 2026-12-02. https://www.blocksandfiles.com/flash/2026/12/02/nvidia-abandons-bluefield-4-for-heavy-agentic-ai-storage-read-workloads/5313998 (retrieved 2026-12-23).
[^61]: NVIDIA, "NVIDIA-Certified Storage: Certified Systems List," undated page. https://docs.nvidia.com/certification-technology/certified-storage/systems-list (retrieved 2026-12-23).
[^62]: Blocks & Files, "Hitachi Vantara gets closer to Hammerspace to sell more capable AI infrastructure," 2026-12-15. https://www.blocksandfiles.com/data-management/2026/12/15/hitachi-vantara-gets-closer-to-hammerspace-to-sell-more-capable-ai-infrastructure/5316746 (retrieved 2026-12-23).
[^63]: Everpure, "Everpure Announces Third Quarter Fiscal 2027 Financial Results," 2026-11-18. https://www.everpuredata.com/content/dam/pdf/en/quarter-report/q3-2027.pdf (retrieved 2026-12-23).
[^64]: TrendForce, "NAND Flash Prices Set to Decline in 2027 as Chinese CSP Order Cuts Outweigh North American Demand Growth," 2026-11-19. https://www.trendforce.com/presscenter/news/20261119-13314.html (retrieved 2026-12-23).
