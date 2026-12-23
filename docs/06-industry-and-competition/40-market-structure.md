# 40. Market structure and sizing

> **Depth:** L2 · **Reading time:** ~10 min · **Last verified:** 2026-12-23
> **Prerequisites:** [What storage does](../01-storage-fundamentals/01-what-storage-does.md) · [Consumption models](../03-system-architecture/23-consumption-models.md) · [Everpure's hyperscaler business and financials](../04-everpure/29-hyperscaler-ecosystem-financials.md) · [Hyperscaler AI storage](../05-ai-storage/36-hyperscaler-ai-storage.md)

## TL;DR

- **The headline "storage market" is IDC's external enterprise storage systems tracker: US$33.0B in calendar 2025 and US$11.3B in 3Q26, up 39.8% year on year.** It counts branded arrays sold to enterprises. Most hyperscaler storage spend is outside it.
- **The 2026 growth is mostly price.** NAND contract prices more than doubled in the first half of 2026. IDC says customers paid more for *less* capacity in 2Q26 and pulled orders forward in 3Q26. Treat 30–40% revenue growth as inflation plus borrowed demand, not units.
- **Share is fragmented and moves slowly.** In 3Q26 Dell held 23.9%, NetApp 10.5%, Huawei 10.4%, Everpure 8.8%, and HPE and IBM 6.3% each; about a third sits with everyone else. Everpure gained 0.9 points in a year, but IBM, HPE and NetApp grew faster.
- **No credible public "AI storage TAM" exists.** The big-number reports come from market-research firms with loose definitions. IDC's AI infrastructure tracker puts storage at only 2.4% of AI infrastructure spend. A defensible triangulation gives roughly US$9–25B for 2026, and the independent-vendor slice of that is much smaller.
- **Growth is concentrated in all-flash, in the high end (systems above US$250K, about +100% in 3Q26), and in AI-dedicated file/object platforms.** Of those, only the first two appear cleanly in IDC's tracker.

## Why this matters for Everpure strategy

Every market number in a board deck, sell-side model or acquisition memo starts from a definition. A US$33B market growing 3–4% a year supports a share-gain story. A US$11B quarter growing 40% looks like a boom, but much of it reverses when NAND prices normalise. An "AI storage market" of US$100B+ by 2030 would justify almost any acquisition multiple, yet it comes from firms that count any storage with "AI-powered" features.

Definitions matter for Everpure specifically. Its fastest-growing new lines, hyperscaler DirectFlash design wins and AI-factory storage for neoclouds, sit partly or wholly *outside* the tracker that ranks it fourth. Tracker share and tracker-based TAMs therefore understate its exposure to where storage dollars are growing.

## Core concepts

### Four different "storage markets"

"The storage market" usually means one of four things.

1. **External enterprise storage systems** (IDC's "External OEM ESS"). These are branded arrays sold by OEMs such as Dell, NetApp or Everpure into enterprise and public-sector datacentres, measured as vendor revenue. They were US$33.0B in 2025, +3.9%[^1]. This is the number vendors quote share against.
2. **Total enterprise storage systems.** This adds storage inside servers ("server-based") and **ODM direct**: systems that ODMs such as Quanta or Wiwynn build to a hyperscaler's design and sell to it directly. In the last public split we found, ODM direct was already US$3.9B a quarter and 27.7% of total enterprise storage spend in 3Q18[^2]. IDC no longer publicises the total; that share has almost certainly risen since.
3. **Cloud storage services.** S3, Azure Blob and Google Cloud Storage are rented, not bought. They show up in cloud-provider revenue, and the hardware behind them shows up as ODM purchases and drive purchases.
4. **Media.** These are the SSDs and HDDs themselves. In 2Q26 the top five enterprise SSD vendors alone booked about US$37.6B[^3]. That is 3.6× the entire external array market in the same quarter, because most enterprise SSDs go into servers rather than arrays.

```mermaid
flowchart LR
    E["Enterprise and public-sector buyers"] --> OEM["Branded arrays<br/>Dell, NetApp, Everpure, Huawei, HPE"]
    E --> SB["Server-based and HCI/SDS storage"]
    H["Hyperscalers<br/>~US$725B capex in 2026"] --> ODM["ODM-built servers<br/>to hyperscaler design"]
    H --> DRV["SSDs and HDDs bought direct"]
    N["Neoclouds and AI factories"] --> AI["AI-dedicated platforms<br/>VAST, DDN, WEKA, EXA"]
    OEM --> IDC["IDC external storage<br/>US$33.0B in 2025"]
    AI -. "only partly counted" .-> IDC
    SB --> TOT["Total enterprise storage<br/>no longer published"]
    ODM --> TOT
    DRV --> MED["Media revenue<br/>eSSD top 5 ~US$37.6B in 2Q26"]
```

*Figure 40.1 — The tracker vendors quote counts only branded arrays sold to enterprises; hyperscaler storage flows through ODMs and direct drive purchases, which is why it mostly isn't in any array vendor's TAM.*

**Why hyperscaler storage is (mostly) not in vendor TAMs.** The four largest US hyperscalers were guiding to roughly US$725B of combined capex for 2026[^4]. Little of it buys branded arrays. Meta's Tectonic and Google's Colossus are in-house file systems running on commodity servers[^5] (see [Chapter 36](../05-ai-storage/36-hyperscaler-ai-storage.md)). The value chain looks like a captive fabless model: the hyperscaler does the design (software), the ODM is the foundry, and NAND makers sell the wafers. An array vendor captures margin only if it licenses something the hyperscaler can't build cheaply. That is why Everpure's second top-five hyperscaler win is structured as a master supply agreement for software and non-NAND parts, with the hyperscaler buying NAND itself and revenue starting in FY2028[^6]. Whether IDC counts such deals as external storage is unclear [VERIFY: IDC treatment of hyperscaler DirectFlash licence/component revenue].

### Reading the IDC number properly

![Two-panel bar chart of IDC external enterprise storage revenue. Left: second-quarter revenue rose slowly from US$6.1B in 2Q18 to about US$7.7B in 2Q25, then jumped to US$10.3B in 2Q26. Right: the last nine quarters, from US$7.8B in 3Q24 to US$11.3B in 3Q26, with fourth quarters seasonally high.](../assets/charts/ch40-market-size.svg)

*Figure 40.2 — For seven years the external array market grew about 3% a year; 2026 broke the pattern (+22.7%, +33.6% and +39.8% in its first three quarters[^34]), and the break coincides with the NAND price spike.*
Data: `data/ch40_market_size.csv`

Three cautions apply. First, IDC restates. Its December 2026 table restated 3Q25 to US$8.08B[^34]. It published 2024 at US$33.5B[^8], yet reported 2025's US$33.0B as 3.9% growth, which implies a lower 2024 base of about US$31.8B. Second, quarters are seasonal (Q4 budgets, a weak Chinese Q1). In 1Q26 Huawei's share was 6.7% and Dell's 31.2%[^9], against 12.6% and 23.7% the quarter before[^1]. Use four-quarter totals. Third, trackers disagree on level: Omdia sized 2022 external storage at about US$38B [VERIFY: search-summary only][^10]. Never splice two sources.

### Price, not units: the 2026 NAND surge

TrendForce put NAND contract prices up 55–60% quarter on quarter in 1Q26 and a further 70–75% in 2Q26 (the 2Q26 figure comes from secondary aggregation)[^11]. In September it expected enterprise SSD prices to rise 23–28% in 4Q26[^12]; in November it cut its blended NAND forecast for that quarter to 8–13%, from 15–20%[^36]. Array vendors passed it on: Everpure raised prices on 9 February 2026[^13], then cut average prices on most models in November[^39]. IDC's 2Q26 commentary says component costs lifted prices across all system types and that customers bought less capacity while paying more, with some orders pulled forward[^14]. Its 3Q26 release again cites pulled-forward purchases[^34].

The arithmetic: revenue growth = (1 + price per TB change) × (1 + capacity change) − 1. If revenue grew 39.8% while capacity shipped was flat to down, the price per TB of a system rose at least 39.8%.

| Capacity shipped, YoY | Implied price per TB, YoY | Reading |
|---|---|---|
| −10% | +55% | Rationing; consistent with IDC's 2Q26 "less capacity" comment |
| 0% | +40% | Pure price pass-through |
| +10% | +27% | Possible only if pulled-forward orders were large |
| +25% (a normal pre-2026 year) | +12% | Would need a historic demand surge |

*Table 40.1 — Worked example: with capacity flat or falling, essentially all of 3Q26's 39.8% revenue growth is higher prices per terabyte. No public 3Q26 capacity figure was found.*

For a semis reader this is the DRAM cycle seen from downstream: a component shortage inflates the system market's revenue line. Growth will compress once contract prices plateau. When is contested: TrendForce sees blended prices flat to down 5% in 1Q27 and every category falling from 2Q27[^36]; IDC expects a 2027 peak at more than three times 2025 prices and no meaningful relief before 2028[^35].

Share gains during a shortage also partly reflect *supply* access: the vendor with secured NAND ships. Everpure is, in the atlas's reading, buying share with working capital. Its inventory rose from US$75.9M to US$379.5M in nine months[^38], and it has committed to US$5.8–6.7B of component purchases in calendar 2028[^37], which adds volume risk if demand or NAND prices fall. [Chapter 48](48-media-suppliers-and-nand-cycle.md) covers the cycle itself.

### Where the growth is concentrated

In 3Q26, all-flash arrays were US$6.1B (+55.4%), or 53.7% of the market. Hybrid grew 28.7% and all-HDD 12.9%. Systems priced above US$250K grew 99.7% to US$3.3B[^34]. That band alone added about US$1.65B, roughly half of the market's US$3.2B increase.

![Horizontal bar chart comparing 3Q25 and 3Q26 vendor share: Dell 22.4% to 23.9%, NetApp 9.3% to 10.5%, Huawei 11.8% to 10.4%, Everpure 7.9% to 8.8%, HPE 5.6% to 6.3%, IBM 4.8% to 6.3%, Others 38.2% to 33.7%, with each vendor's year-on-year revenue growth.](../assets/charts/ch40-vendor-share.svg)

*Figure 40.3 — Five of the six named vendors took share in 3Q26, led by Dell and IBM (about 1.5 points each); Huawei and the long tail lost it, but the market remains fragmented.*
Data: `data/ch40_vendor_share.csv`

All figures are IDC's, read from a reprint of its table[^34]. Dell added about US$0.89B, NetApp US$0.44B, Everpure US$0.35B and IBM US$0.33B. "Others" (Hitachi Vantara, Lenovo, IEIT Systems, Fujitsu and more) grew about 24%. Growth rankings are unstable: Everpure led the top five in 2Q26 at about +50%, with 8.1% share[^16], and ranked fourth of six a quarter later.

### The segment map

The tracker cuts revenue by vendor and price band, not by workload. Strategy needs a workload cut, where public share data is thin.

```mermaid
flowchart TB
    subgraph IN["Mostly inside IDC external storage"]
        B["Primary block<br/>Dell, Huawei, NetApp, Everpure, HPE, IBM, Hitachi"]
        F["Enterprise file / NAS<br/>NetApp, Dell PowerScale, Everpure FlashBlade, Qumulo"]
        O["On-prem object<br/>Dell, NetApp StorageGRID, Scality, Cloudian, MinIO"]
    end
    subgraph SW["Software-led markets"]
        D["Backup and data protection<br/>Veeam, Cohesity, Commvault, Rubrik, Dell"]
        S["HCI and SDS<br/>Nutanix, Broadcom vSAN, Ceph distributions"]
    end
    subgraph OUT["Mostly outside vendor TAMs"]
        C["Cloud storage services<br/>AWS, Microsoft Azure, Google Cloud"]
        A["AI-dedicated storage<br/>VAST, DDN, WEKA, IBM Scale, FlashBlade EXA"]
    end
    IN -.-> A
```

*Figure 40.4 — Incumbents lead the measured segments; the fastest-growing segment, AI-dedicated storage, is led by private specialists and only partly visible in the trackers.*

Evidence differs by box. In block, the IDC top five is a fair proxy. In backup, Veeam says IDC ranked it first with 13.6% of data-replication-and-protection software in 2H25 (vendor-reported)[^17]. Cohesity, Commvault, Rubrik, Veeam, Dell and Druva were 2025 Gartner Leaders[^18]. For file, object, HCI and AI-dedicated storage, no current public share data exists; the names are frequent shortlist entries, not a ranking. Company detail is in Chapters [42](42-vast-data.md)–[44](44-ddn.md), [46](46-incumbents.md) and [47](47-other-challengers.md).

### Sizing AI storage: what exists, and a triangulation

| Estimate | Source and access | Year | Definition | Caveats |
|---|---|---|---|---|
| US$33.0B (+3.9%) | IDC, public press release[^1] | CY2025 | External OEM enterprise storage systems, vendor revenue | Excludes ODM direct, server-based, cloud; restated periodically |
| US$11.3B (+39.8%) | IDC tracker table, as reprinted by the press[^34] | 3Q26 | Same | Inflated by NAND pass-through and pull-forward |
| US$2.2B, 2.4% of US$89.7B | IDC AI Infrastructure Tracker, public blog[^19] | 1Q26 | Storage systems deployed for AI workloads, as share of AI infrastructure | Methodology and buyer mix in paid tracker; likely includes cloud builders |
| US$497B AI infrastructure | IDC, public blog[^19] | 2026 forecast | Servers plus storage for AI | Storage share not given for the forecast |
| ~US$10.5B storage in 2029 (~1.4%) | Next Platform, derived from IDC's US$758B 2029 forecast[^20] | 2029 | Press derivation, not an IDC number | [VERIFY: search-summary only] |
| US$30.6B → US$118.4B, 25.9% CAGR | Grand View Research, paid report (public summary)[^21] | 2024 → 2030 | "AI-powered storage", which includes storage with AI features | Definition sweeps in general-purpose storage; low confidence |
| US$73.6B / US$162.5B | Lucintel / Allied Market Research, paid reports (public summaries)[^22] | 2030 / 2031 | "AI-powered storage" | Ranges this wide signal definitional noise |
| >US$23B → US$38B | IDC file and object storage, public release[^23] | 2013 → 2017 | File- plus object-based storage incl. hyperscale | Stale; no current public file/object figure found [VERIFY] |

*Table 40.2 — Public market-size estimates: only IDC's tracker figures are measured spend; the "AI storage" reports differ by 2× because they measure different things.*

No analyst firm publishes a measured, vendor-addressable AI storage market, so a strategy team must triangulate. Worked example (assumptions in italics):

- **Top-down.** IDC forecasts US$497B of 2026 AI infrastructure spend[^19]. Applying IDC's measured 1Q26 storage share of 2.4% (our extrapolation; IDC gives no storage share for the forecast), AI storage is about **US$12B**. *If dedicated shared storage is instead 5% of cluster spend*, a plausible upper bound for data-heavy training clusters (see [Chapter 31](../05-ai-storage/31-training-storage.md)), it is about **US$25B**.
- **Run-rate.** IDC's US$2.2B in 1Q26 × 4 is about **US$9B** annualised.
- **Bottom-up floor.** VAST claims over US$0.5B of committed ARR exiting its fiscal year 2026 (company-stated)[^24]. DDN told Forbes it expects about US$1B of 2026 revenue (reported by press)[^25]. WEKA's ARR is estimated at US$0.10–0.15B (estimated, Globes)[^26]. Together that is about **US$1.6–1.7B** for the three AI-native specialists. Treat it as an order of magnitude: the metrics differ (committed ARR, a revenue target, an ARR estimate), none is audited, and DDN's includes HPC and Tintri, not only AI. It excludes the US$10B+ of commitments VAST claims from 14 customers (company-stated)[^40], which include partner hardware and are not necessarily orders.

The result is a 2026 AI storage spend range of roughly US$9–25B. The low end is anchored on IDC's measured share; the high end rests on our 5% assumption. *Assume half of it is hyperscaler self-build that no vendor can address*: the vendor-addressable pool is then about US$5–12B. There, 10 points of share is worth US$0.5–1.2B a year, which helps explain specialist valuations that price in share not yet won.

## How Everpure approaches it vs. competitors

| Vendor | Measured position (IDC 3Q26[^34]) | Where it is strong outside the tracker | Market-structure bet |
|---|---|---|---|
| Everpure | #4, 8.8%, +54.6% | Hyperscaler DirectFlash licensing (Meta plus a second top-five)[^6]; neocloud AI | Grow outside the array TAM via licensing and AI; Gartner Leader, top on both axes in 2026[^27] |
| Dell | #1, 23.9%, +48.9% | AI servers and storage bundled into AI-factory deals | Breadth: sell storage attached to the server and GPU wallet |
| NetApp | Tied #2, 10.5%, +58.2% | Unified file, first-party cloud services on all three hyperscalers | Storage OS that runs inside the hyperscalers |
| Huawei | Tied #2, 10.4%, +23.0% | China and markets closed to US vendors | Geographic moat; limited exposure in the US |
| HPE | Tied #5, 6.3%, +59.2% | GreenLake consumption, AI servers | Bundling with compute and services |
| IBM | Tied #5, 6.3%, +85.0% | Storage Scale in HPC and AI clusters ([Chapter 46](46-incumbents.md)) | Block arrays for existing accounts, one parallel file system for AI |
| VAST / DDN / WEKA | Not named in IDC's public table; partly uncounted | Neoclouds, sovereign AI, hyperscaler AI tenants | AI-dedicated platforms; define the segment the trackers miss |

*Table 40.3 — Incumbents compete on share of a slow, measured market; Everpure and the AI specialists are betting on the unmeasured parts.*

Steelman the incumbents. Dell's +48.9% on a base nearly three times Everpure's added the most absolute dollars. NetApp, HPE and IBM outgrew Everpure in 3Q26. In AI factories the vendor selling GPU servers often controls the storage line too. NetApp attacks the hyperscaler problem from the other side by monetising storage software inside the clouds. Gartner's Magic Quadrant assesses vision and execution, not share. Its 2025 edition merged the separate primary-storage and file-and-object reports into one "Enterprise Storage Platforms" report[^28]. In 2026 its Leaders were Everpure, Huawei, HPE, NetApp, IBM and Dell[^27]. VAST, a Leader in the last standalone file-and-object MQ in 2024[^29], was not included in the 2026 report, and DDN was dropped from it[^30]. Gartner's separate AI Data Storage quadrant (November 2026) names Dell, Everpure, Huawei, IBM, NetApp and VAST "Market Shapers", but not WEKA or DDN[^41].

## History and trajectory

```mermaid
timeline
    title External storage market signals
    2018 : 2Q18 at US$6.1B : ODM direct reaches 27.7% of total storage spend
    2021 : 2Q21 at US$6.9B after the pandemic dip
    2024 : Gartner names VAST a file and object Leader
    2025 : Year at US$33.0B, up 3.9% : Gartner merges MQs into Enterprise Storage Platforms
    2026 : NAND contract prices surge : Everpure second hyperscaler win : 3Q26 at US$11.3B, up 39.8%
```

*Figure 40.5 — Eight years of low-single-digit growth ended in 2026 because of component pricing, while the structurally important shift, storage moving to hyperscalers and AI specialists, ran underneath the tracker the whole time.*

From 2Q18 (about US$6.1B) to 2Q25 (about US$7.7B) the external market grew roughly 3% a year[^31]: falling flash prices offset capacity growth, and hyperscalers absorbed workloads that once bought arrays. Three signals point ahead. Gartner raised its 2026 data-centre systems forecast to US$822B (+62.5%)[^32], of which arrays are a small fraction. IDC's 2.4% AI storage share is the number to watch: if inference and KV-cache tiers (see [Chapter 32](../05-ai-storage/32-inference-and-kv-cache.md)) push it toward 4–5%, the AI storage pool doubles at the same compute spend. And NAND normalisation, which TrendForce now dates from 2027 and IDC from 2028 at the earliest[^36][^35], will expose how much of 2026's growth was price.

## Numbers that matter

| Metric | Value | Context | Source / date |
|---|---|---|---|
| External enterprise storage, CY2025 | US$33.0B, +3.9% | Market vendors quote share against | IDC, 2026-03-12[^1] |
| External enterprise storage, 3Q26 | US$11.29B, +39.8% | Inflated by price and pull-forward; nine months of 2026 at US$30.9B, +32.2% | IDC, 2026-12-10[^34] |
| All-flash share of 3Q26 | US$6.1B, 53.7%, +55.4% | Flash now the majority | IDC, 2026-12-10[^34] |
| Systems above US$250K, 3Q26 | US$3.3B, +99.7% | About half of the YoY dollar increase | IDC, 2026-12-10[^34]; worked example |
| Top-6 share, 3Q26 | Dell 23.9, NetApp 10.5, Huawei 10.4, Everpure 8.8, HPE 6.3, IBM 6.3% | ~34% "Others" | IDC, 2026-12-10[^34] |
| Storage share of AI infrastructure | 2.4% (US$2.2B of US$89.7B) | 1Q26 | IDC blog, 2026-07-21[^19] |
| Top-5 enterprise SSD revenue, 2Q26 | ~US$37.6B | 3.6× the external array market | TrendForce, 2026-09-01[^3] |
| Big-4 hyperscaler capex, 2026 | ~US$725B (guided) | Mostly outside array TAMs | FT tally via Yahoo Finance, 2026-04[^4] |
| AI storage spend, 2026 | ~US$9–25B | Triangulation above | Worked example |

## Conversation playbook

**Questions for a PM**

1. *"When we say we gained share, which tracker, which period, and is it four-quarter rolling?"* Strong: names IDC external storage, says whether it is IDC's figure or Everpure's "modified" one, and separates price from units.
2. *"What share of our AI revenue would IDC count as external storage?"* Strong: splits EXA sold to neoclouds, DirectFlash hyperscaler licensing and Evergreen//One, and knows how each is classified.
3. *"How much of this year's growth survives a 30% NAND price decline?"* Strong: models price per TB and capacity separately and knows pull-forward exposure.

**Questions for an engineer**

1. *"In an AI factory bill of materials, what fraction is shared storage, and what moves it?"* Strong: cites GB/s per GPU and PB per thousand GPUs and how checkpointing and KV-cache tiers change them.
2. *"What would a hyperscaler have to build itself to replace our licensed component?"* Strong: names the hard parts (flash management, metadata, density) and the engineering years needed.
3. *"Which workloads are leaving arrays for server-based or cloud storage, and why?"* Strong: specific about latency, data gravity and cost per TB.

**Don't say this:**

- "The storage market grew 40%." Say that external array *revenue* grew 40%, mostly on price and pulled-forward orders.
- "Everpure is the fastest grower." In 3Q26 IBM, HPE and NetApp grew faster.
- "Everpure has 9% of the storage market." It has 8.8% of IDC external storage in one quarter; of total storage spend including hyperscalers and cloud, far less.
- "AI storage is a US$100B+ market." Those are low-confidence, broadly defined figures; IDC measures 2.4% of AI infrastructure.
- "Gartner ranks Everpure #1." It is highest on both MQ axes: an assessment, not share.
- Comparing single-quarter shares across vendors. Seasonality (Q1 China, Q4 budgets) moves them several points.

## Going deeper (optional, L3 pointers)

- IDC's Worldwide Quarterly Enterprise Storage Systems Tracker taxonomy (paid): price bands, segment definitions and the ODM-direct and server-based breakouts behind the public releases.
- IDC's Worldwide Quarterly AI Infrastructure Tracker methodology: how it assigns storage systems to AI workloads.
- TrendForce quarterly NAND and enterprise SSD releases, for the price side of the decomposition.
- Everpure's 2026 Financial Analyst Meeting materials (23 September 2026), for the company's own TAM and SAM framing [VERIFY: figures not retrieved][^33].

## Key terms

- **External enterprise storage systems** — branded arrays sold as standalone systems; IDC's headline tracker.
- **ODM direct** — storage hardware built by ODMs to a hyperscaler's design and sold to it directly.
- **Server-based storage** — drives inside servers, managed by software (HCI, SDS, hyperscaler file systems).
- **TAM / SAM** — total / serviceable addressable market.
- **Price/volume decomposition** — splitting revenue growth into price-per-unit change and unit (capacity) change.
- **Pull-forward demand** — orders placed early to beat expected price rises.
- See the [glossary](../glossary.md) for the rest.

## Sources

[^1]: IDC, "Worldwide External Enterprise Storage Systems Market Closed with a Solid 3.9% Year-over-Year Growth in Revenue," 2026-03-12. https://www.idc.com/resource-center/press-releases/worldwide-external-enterprise-storage-systems-market-closed-with-a-solid-3-9-year-over-year-growth-in-revenue-according-to-idc/ (retrieved 2026-11-01).
[^2]: The Register, "IDC's storage trackers follow the suppliers' Q3 2018 spoors," 2018-12-14. https://www.theregister.com/2018/12/14/idcs_storage_trackers_follow_the_suppliers_q3_2018_spoors/ (retrieved 2026-11-01).
[^3]: TrendForce, "Higher Prices and Shipments Drive Top Five Enterprise SSD Vendors' Revenue to Nearly US$37.59 Billion in 2Q26," 2026-09-01. https://www.trendforce.com/presscenter/news/20260901-13210.html (retrieved 2026-11-01).
[^4]: Yahoo Finance (citing a Financial Times tally), "'Magnificent 7' earnings rush reveals AI spending surge, with hyperscaler capex set to reach $725 billion in 2026," 2026-04. https://finance.yahoo.com/markets/article/magnificent-7-earnings-rush-reveals-ai-spending-surge-with-hyperscaler-capex-set-to-reach-725-billion-in-2026-224901707.html (retrieved 2026-11-01).
[^5]: S. Pan et al., "Facebook's Tectonic Filesystem: Efficiency from Exascale," USENIX FAST '21, 2021-02. https://www.usenix.org/conference/fast21/presentation/pan (retrieved 2026-11-01).
[^6]: Everpure, "Everpure Lands New Design Win with Second Top Five Hyperscaler," 2026-08-10. https://www.everpuredata.com/company/newsroom/press-releases/everpure-lands-new-design-win-with-second-top-five-hyperscaler.html (retrieved 2026-11-01).
[^8]: IDC, "Enterprise Storage Systems Market Insights," n.d. (2025). https://www.idc.com/?p=4752 (retrieved 2026-11-01).
[^9]: IDC, "Worldwide External Enterprise Storage Systems Market" 1Q26 tracker release, 2026-06-15. https://www.idc.com/?p=115848 (retrieved 2026-11-01).
[^10]: Omdia, "Omdia's DC storage tracking finds worldwide external storage systems revenue increased in 2022," 2023. https://omdia.tech.informa.com/blogs/2023/omdias-dc-storage-tracking-finds-worldwide-external-storage-systems-revenue-increased-127-in-2022 (retrieved 2026-11-01).
[^11]: StorageNewsletter (TrendForce), "Memory Makers Prioritize Server Applications, Driving Across-the-Board Price Increases in 1Q26," 2026-01-27, https://www.storagenewsletter.com/2026/01/27/memory-makers-prioritize-server-applications-driving-across-the-board-price-increases-in-1q26-says-trendforce/ ; TrendForce, "Combined Revenue of Top Five NAND Flash Brands Rises 77% QoQ in 2Q26," 2026-08-18, https://www.trendforce.com/presscenter/news/20260818-13186.html (both retrieved 2026-11-01).
[^12]: TrendForce, "AI Server Demand Sustains Memory Contract Price Increases in 4Q26, While Consumer-Side Pressure Persists," 2026-09-30. https://www.trendforce.com/presscenter/news/20260930-13258.html (retrieved 2026-11-01).
[^13]: Alpha Spread, "Everpure Q4-2026 Earnings Call," 2026-02-25. https://www.alphaspread.com/security/nyse/p/investor-relations/earnings-call/q4-2026 (retrieved 2026-11-01).
[^14]: IDC, "2Q2026 ESS Tracker" press release, 2026-09-10. https://www.idc.com/resource-center/press-releases/2q2026-ess-tracker/ (retrieved 2026-11-01).
[^16]: StorageReview, "IDC External Storage Tracker: $10.3 Billion in Q2 2026 as Server Market Tops $166 Billion on AI Demand," 2026-09. https://www.storagereview.com/news/idc-external-storage-tracker-q2-2026-10-3-billion-as-server-market-tops-166-billion (retrieved 2026-11-01).
[^17]: StorageNewsletter (Veeam), "Veeam Ranked the #1 Data Protection Software in Market Share Worldwide for 2H 2025," 2026-05-07. https://www.storagenewsletter.com/2026/05/07/veeam-ranked-the-1-data-protection-software-in-market-share-worldwide-for-2h-2025/ (retrieved 2026-11-01).
[^18]: Veeam via Business Wire, "Veeam Positioned as a Leader in the 2025 Gartner Magic Quadrant for Backup and Data Protection Platforms for the Ninth Consecutive Time," 2025-06-26. https://www.businesswire.com/news/home/20250626180903/en (retrieved 2026-11-01). Full Leader list from vendor releases and a secondary summary [VERIFY].
[^19]: IDC, "AI Infrastructure Spending Holds Near $90 Billion in Q1 2026 as Arm Overtakes x86 in Accelerated Servers; 2026 Forecast Raised to $497 Billion," 2026-07-21. https://www.idc.com/resource-center/blog/ai-infrastructure-spending-holds-near-90-billion-in-q1-2026-as-arm-overtakes-x86-in-accelerated-servers-2026-forecast-raised-to-497-billion/ (retrieved 2026-11-01).
[^20]: The Next Platform, "More Upward Revisions On AI Infrastructure Spending," 2025-11-03. https://www.nextplatform.com/ai/2025/11/03/more-upward-revisions-on-ai-infrastructure-spending/1641510 (retrieved 2026-11-01).
[^21]: Grand View Research, "AI-Powered Storage Market Report," n.d. https://www.grandviewresearch.com/industry-analysis/ai-powered-storage-market-report (retrieved 2026-11-01).
[^22]: Lucintel, "AI Powered Storage Market," n.d., https://lucintel.com/ai-powered-storage-market.aspx ; Allied Market Research, "AI Powered Storage Market Insights, 2031," n.d., https://alliedmarketresearch.com/ai-powered-storage-market-A09518 (both retrieved 2026-11-01).
[^23]: StorageNewsletter (IDC), "WW File- and Object-Based Storage Market Growth Outpaces Overall Enterprise Disk Storage Systems Market," 2013. https://www.storagenewsletter.com/?p=124184 (retrieved 2026-11-01).
[^24]: Futuriom, "VAST Data Hits $30 Billion Valuation Amid 'AI Revolution'," 2026-04. https://www.futuriom.com/articles/news/vast-data-hits-30-billion-valuation-amid-ai-revolution/2026/04 (retrieved 2026-11-01).
[^25]: Forbes Italia, "Chi è Alex Bouzari, il miliardario che rende più veloci i supercomputer dell'IA," 2026-08-10. https://forbes.it/2026/08/10/chi-e-alex-bouzari-il-miliardario-che-rende-piu-veloci-i-supercomputer-dellia/ (retrieved 2026-11-01).
[^26]: Globes, "Chip industry headache is this Israeli co's opportunity," 2026. https://en.globes.co.il/en/article-1001542294 (retrieved 2026-11-01).
[^27]: Everpure, "Everpure Named a Leader in the 2026 Gartner Magic Quadrant for Enterprise Storage Platforms," 2026-08-21. https://www.everpuredata.com/company/newsroom/press-releases/everpure-named-leader-2026-gmq-enterprise-storage-platforms.html (retrieved 2026-11-01).
[^28]: NetApp, "NetApp named a Leader by Gartner in the 2025 Magic Quadrant for Enterprise Storage Platforms," 2025-09-05. https://www.netapp.com/newsroom/press-releases/news-rel-20250905-934005.html (retrieved 2026-11-01).
[^29]: Blocks & Files, "Gartner's file and object MQ drops Cloudian, DDN, NetApp and Quantum," 2024-10-11. https://blocksandfiles.com/storage-management/2024/10/11/gartners-file-and-object-mq-drops-cloudian-ddn-netapp-and-quantum/1592981 (retrieved 2026-11-01).
[^30]: Blocks & Files, "Gartner weaves enterprise storage magic spells again," 2026-08-24. https://www.blocksandfiles.com/block/2026/08/24/gartner-weaves-enterprise-storage-magic-spells-again/5291600 ; StorageReview, "Gartner Magic Quadrant for Enterprise Storage 2026: Everpure tops both axes again as the six leaders hold," 2026-08. https://www.storagereview.com/news/gartner-magic-quadrant-for-enterprise-storage-2026-everpure-tops-both-axes-again-as-the-six-leaders-hold (both retrieved 2026-11-01).
[^31]: IDC via Business Wire, "Worldwide Enterprise External OEM Storage Systems Market Revenue Increased 9.7% During the Second Quarter of 2021," 2021-09-09, https://www.businesswire.com/news/home/20210909005847/en/ ; StorageNewsletter (IDC), 2Q18 external storage release, 2018-09, https://www.storagenewsletter.com/?p=193184 (both retrieved 2026-11-01).
[^32]: Gartner, "Gartner Forecasts Worldwide IT Spending to Grow 14.2% in 2026, Totaling $6.37 Trillion," 2026-07-27. https://www.gartner.com/en/newsroom/press-releases/2026-07-27-gartner-forecasts-worldwide-it-spending-to-grow-14-point-2-percent-in-2026-totaling-6-point-37-trillion (retrieved 2026-11-01).
[^33]: StorageNewsletter, "Everpure's Expanding Business Model Fuels New Long-Term Outlook," 2026-10-01. https://www.storagenewsletter.com/2026/10/01/everpures-expanding-business-model-fuels-new-long-term-outlook/ (retrieved 2026-11-01).
[^34]: IDC, Worldwide Quarterly Enterprise Storage Systems Tracker, 3Q26, 2026-12-10, as reprinted in IT-Online, "Massive growth for external enterprise storage," 2026-12-14. https://it-online.co.za/2026/12/14/massive-growth-for-external-enterprise-storage/ (retrieved 2026-12-23).
[^35]: Blocks & Files, "IDC says enterprise storage is booming atop an AI surge," 2026-12-11. https://www.blocksandfiles.com/flash/2026/12/11/idc-says-enterprise-storage-is-booming-atop-an-ai-surge/5316121 (retrieved 2026-12-23).
[^36]: TrendForce, "NAND Flash Prices Set to Decline in 2027 as Chinese CSP Order Cuts Outweigh North American Demand Growth," 2026-11-19. https://www.trendforce.com/presscenter/news/20261119-13314.html (retrieved 2026-12-23).
[^37]: Everpure, Form 10-Q for the quarter ended 2026-11-01, filed 2026-12-09, Note 8. https://www.sec.gov/Archives/edgar/data/0001474432/000147443226000114/pstg-20261101.htm (retrieved 2026-12-23).
[^38]: Everpure, "Everpure Announces Third Quarter Fiscal 2027 Financial Results," 2026-11-18. https://www.everpuredata.com/content/dam/pdf/en/quarter-report/q3-2027.pdf (retrieved 2026-12-23).
[^39]: Everpure, "Q3 FY27 Earnings: Prepared Remarks," 2026-11-18. https://s21.q4cdn.com/687136699/files/content_files/Everpure-Q3FY27-Prepared-Remarks.pdf (retrieved 2026-12-23).
[^40]: Blocks & Files, "VAST Data gets vast increase in orders for its all-flash storage," 2026-11-05. https://www.blocksandfiles.com/flash/2026/11/05/vast-data-gets-vast-increase-in-orders-for-its-all-flash-storage/5307771 (retrieved 2026-12-23).
[^41]: Blocks & Files, "Gartner spins up emerging market quadrant for AI Data Storage," 2026-11-18. https://www.blocksandfiles.com/ai-ml/2026/11/18/gartner-spins-up-emerging-market-quadrant-for-ai-data-storage/5310786 (retrieved 2026-12-23).
