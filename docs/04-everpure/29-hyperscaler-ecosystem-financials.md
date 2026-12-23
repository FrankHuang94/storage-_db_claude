# 29. Hyperscaler business, ecosystem and financials through a tech lens

> **Depth:** L2 · **Reading time:** ~9 min · **Last verified:** 2026-12-23
> **Prerequisites:** [Purity and DirectFlash](26-purity-and-directflash.md) · [Consumption models](../03-system-architecture/23-consumption-models.md) · [Company history and strategy](25-company-history-and-strategy.md)

## TL;DR

- **Two revenue lines, three businesses.** Everpure (NYSE: P, formerly PSTG) sells arrays with NAND on its own books, ratable Evergreen subscriptions, and hyperscale DirectFlash licences where the customer buys the NAND.
- **The hyperscaler model licenses flash-management IP; it does not sell boxes.** The first customer, Meta, passed 2 EB in FY26. A second top-five hyperscaler signed on 2026-08-10, with shipments expected around mid-2027.
- **Recurring revenue keeps compounding.** At Q3 FY27 (ended 2026-11-01), subscription ARR was $2.2B (+20%) and RPO $4.2B (+44%).
- **Technology choices set margins.** Non-GAAP gross margin (GM) in Q3 FY27 was 67.3% on product and 72.6% on subscription; the company puts hyperscale at 75–85%. Supply is now a volume bet: $5.8–6.7B of purchases committed for calendar 2028.
- **The ecosystem is mostly distribution.** NVIDIA certifications gate AI deals; Cisco and GSIs carry enterprise volume.

## Why this matters for Everpure strategy

Everpure has raised its FY27 revenue guidance three times, from $4.3–4.4B in February 2026 to $5.20–5.21B in November. The new midpoint is about 42% above FY26's $3.66B[^48][^2]. A dollar of hyperscale licence, FlashArray//C or Evergreen//One revenue differs in cost, cash timing and durability, so the source of growth matters.

Whether licensing reaches more than two hyperscalers, and complements or cannibalises arrays, is central to the equity story.

## Core concepts

### Three revenue engines on one technology stack

The 10-K has two revenue lines, **product** and **subscription services**. Three engines feed them:

1. **Arrays sold outright** (FlashArray, FlashBlade, FlashBlade//EXA). Everpure buys NAND, builds DirectFlash Modules (DFMs) and books product revenue at shipment; the attached Evergreen//Forever subscription is ratable.
2. **Consumption services**, mainly Evergreen//One, an SLA-backed storage-as-a-service priced on capacity used. Everpure keeps the hardware and revenue is ratable, which is partly why FY24 product revenue fell 9% while subscription rose 26%[^3].
3. **Hyperscale.** DirectFlash and Purity technology is licensed to hyperscalers that buy their own NAND, and the royalties land in *product* revenue[^4][^49].

Management now frames four areas: **Core** (systems and Evergreen//One), **Hyperscale Solutions**, **Scale AI** (FlashBlade//EXA) and **Modern Data Software** (Portworx, Everpure Cloud, Data Intelligence)[^49].

![Stacked bar chart of Everpure revenue by fiscal year, product in blue and subscription services in orange: FY2023 $1.79B and $0.96B (subscription 35%), FY2024 $1.62B and $1.21B (43%), FY2025 $1.70B and $1.47B (46%), FY2026 $1.97B and $1.69B (46%), and a hatched nine-month bar for 9M FY2027 of $2.21B and $1.49B (40%).](../assets/charts/ch29-revenue-mix.svg)

*Figure 29.1 — Evergreen//One pulled the mix toward subscription through FY25; in FY27 product is growing faster again.*
Data: `data/ch29_revenue_mix.csv`

Subscription's share of revenue rose from 35% in FY23 to 46% in FY25 and FY26. It then slipped to 40% in the first nine months of FY27, and from 42% in Q2[^5] to 35% in Q3, because product revenue grew 55%, 54% and 77% in the three quarters[^6][^1][^48]. The causes: price increases after NAND costs surged, larger deals and, in Q3, hyperscale, though most of the dollar growth still came from the core business[^49]. The recurring base is not weakening; subscription services grew 17%, 20% and 19%. Some product growth may be borrowed: IDC attributes part of 3Q26's 39.8% market growth to purchases pulled ahead of price rises[^50].

### The hyperscaler model: licensing a controller, not selling a box

**Semiconductor bridge.** DirectFlash moves flash management from the SSD's controller ASIC and FTL DRAM into Purity ([Chapter 26](26-purity-and-directflash.md)). Everpure sells hyperscalers that capability as an IP vendor sells a design: the customer buys the "wafers" (NAND); Everpure supplies design, software and some parts.

```mermaid
flowchart LR
    EP["Everpure: DirectFlash design + Purity software"]
    NAND["NAND makers"]
    INT["Integrator / ODM"]
    HS["Hyperscaler data centres"]
    EPPARTS["Everpure: some non-NAND components"]
    NAND -->|"NAND sold directly to hyperscaler"| INT
    EPPARTS -->|"parts supply"| INT
    EP -->|"design + software licence"| INT
    INT -->|"assembled flash shelves"| HS
    HS -->|"licence, royalty and support fees per deployment"| EP
```

*Figure 29.2 — In hyperscale, the NAND never appears on Everpure's books, so revenue per exabyte is low but gross margin is high.*

What is public:

- **Design win (December 2024).** Pure Storage announced a win with an unnamed top-four hyperscaler, which buys hardware from its integrator and pays licence, software and support fees[^8][^9]. The CEO cited Meta in March 2025[^10], and the FY25 10-K names it[^11].
- **Volume (FY26).** First revenue came in Q2 FY26. The plan assumed 1–2 EB deployed[^12]; by Q3 Pure said it had beaten 2 EB[^4].
- **Standardised model (February 2026).** Everpure procures some components, and hyperscalers keep buying NAND through their own supply chains. Revenue follows data-centre build-outs, with most of FY27's expected in Q3–Q4[^13]. [VERIFY: search-summary only]
- **Second hyperscaler (2026-08-10).** Everpure announced a design win and supply agreement with a second unnamed top-five hyperscaler[^15]. Management said it mirrors the first, with DirectFlash mostly replacing SSDs, not disks, for now[^16]. Shipments are expected around the middle of 2027[^51]. The release warns that the customer may not order the volumes contemplated[^14].
- **Ramp and margin (November 2026).** Hyperscale sales "increased substantially" in Q3 FY27, and Everpure put their gross margin at 75–85%[^49]. It has disclosed no dollar figure.

**Worked example (illustrative): why hyperscale lifts margin only at scale.** Suppose hyperscale is 5% of quarterly revenue at 85% GM and everything else runs at Q2 FY27's 69.9% non-GAAP GM[^18]. Blended GM = 0.95 × 69.9% + 0.05 × 85% = 66.4% + 4.25% ≈ **70.7%**, a lift of about 0.8 points (0.3 points at 75% GM). At a 10% share it is 0.90 × 69.9% + 0.10 × 85% ≈ **71.4%**. Hyperscale moves the blend only at double-digit revenue share. In Q3 FY26 royalties helped lift non-GAAP product GM to 72.9% (from 67.4%)[^4][^19]. In Q3 FY27 product GM rose to 67.3% from 66.2%, yet total GM slipped to 69.2%: product took a bigger share of revenue and subscription GM fell[^48][^18]. Models where Everpure supplies components earn margins closer to the company average[^19], so 85% is an upper case.

### Subscription ARR and RPO: what the backlog says

**Subscription ARR** is the annualised contract value of active subscriptions at quarter-end plus that quarter's on-demand revenue × 4[^3]. **RPO** (remaining performance obligations) is contracted revenue not yet recognised: undelivered product plus unexpired subscription years.

![Bar and line chart: subscription ARR bars rising from $1.10B at FY2023 end to $1.37B, $1.66B, $1.92B, $2.04B (Q1 FY2027), $2.13B (Q2 FY2027) and $2.20B (Q3 FY2027); RPO line rising from $2.3B (FY2024 end) to $2.6B, $3.7B, $3.8B, $4.1B and $4.2B.](../assets/charts/ch29-arr.svg)

*Figure 29.3 — ARR compounds steadily; RPO stepped up sharply in FY26.*
Data: `data/ch29_arr.csv`

- **Growth rate.** (2.20 ÷ 1.10)^(1/3.75 years) ≈ 1.20, about 20% a year[^3][^48].
- **The RPO step.** RPO grew 40% in FY26 (14% in FY25) on large deals and longer Evergreen contracts[^20]. The cost: ARR growth slowed to 16% and net dollar retention fell from 117% to 113%[^21]. About 43% of the Q3 FY27 balance should be recognised within 12 months[^52].

**Tech lens.** In Evergreen//One, Everpure owns the hardware and charges per TB used, so DFM density, data reduction and watts per TB set its margin. Storage-as-a-service total contract value (TCV) is lumpy: $277M in Q2 (+121%)[^16] [VERIFY: TCV from call summaries], then $188M in Q3 (+57%), with more than $1B in view for FY27[^49].

### Gross-margin drivers tied to technology

| Driver | Technology mechanism | Margin effect | Public evidence |
|---|---|---|---|
| DirectFlash vs SSD bill of materials | No per-drive controller ASIC or FTL DRAM. An SSD needs about 1 GB of DRAM per TB, because it keeps a 4-byte map entry for each 4 KiB page. Purity manages NAND globally, with less hidden over-provisioning | Lower $/TB than buying finished SSDs, which supports product GM while Everpure prices aggressively | Q4 FY26 product GM 67.3%, up more than 400 bp on mix[^22] |
| NAND pricing pass-through | Everpure buys NAND for enterprise arrays. Contract prices rose steeply through 2026. In November TrendForce cut its 4Q26 forecast to +8–13% QoQ (from +15–20%) and saw all categories falling from 2Q27[^53]. Micron sees tightness into 2028[^54]; IDC sees no meaningful relief before then[^55] | Costs rise before price lists do. Margin lags and then recovers. Securing supply uses cash. Falling costs would help, but rivals could cut prices too | Price rise on 2026-02-09[^7]; prices flat in Q2–Q3, then average prices cut on most models from the start of Q4 FY27, attributed to value engineering and better data reduction[^49]; non-GAAP product GM 65.5% in Q1, 66.2% in Q2 and 67.3% in Q3[^6][^18][^48] |
| Evergreen//Forever and //One | Software-heavy support plus non-disruptive upgrades. With //One, Everpure also carries the hardware | Subscription GM 73–76%, and drifting down in FY27. Hardware-heavy //One mix can dilute it relative to pure support [VERIFY: //One cost composition] | Non-GAAP subscription GM 75.6% in Q1, 74.9% in Q2 and 72.6% in Q3 FY27[^6][^18][^48] |
| Hyperscale licensing | The customer buys the NAND. Everpure supplies IP, software, support and some non-NAND parts | Royalty-like and margin-accretive, but lumpy and tied to customers' build-outs | Company-stated GM of 75–85%[^49]; Q3 FY26 GAAP GM 72.3%, helped by royalties[^4] |
| Deal and product mix | Large AI and enterprise deals; QLC capacity tiers (//C, //E) priced against disk | Management says it is deliberately running core product GM, excluding hyperscale, near the bottom of its 65–70% range to win share | Long-term product GM range 65–70%[^25]; low end confirmed in Q3 FY27[^49] |
| Software attach | Portworx, Fusion, Data Intelligence (ex-1touch) | Close to pure software, but too small today to move the blend | Not separately disclosed; the newer businesses, hyperscale included, will be reported in aggregate at each fiscal year-end[^49] |

*Table 29.1 — Every margin line traces back to a technology choice.*

### Cash and supply: a volume bet on calendar 2028

Free cash flow swings with component buying: –$238M in Q2[^24], +$264.8M in Q3, about $139M over nine months (derived). The full-year guide is still $600–800M[^48], so Q4 must bring roughly $460–660M, more than its guided operating profit. Working capital has to release cash.

The balance sheet is easy to misread. Of $967.1M in "prepaid expenses and other current assets", true prepayments are only $81.4M. The build is $784.1M of other receivables (from $250.0M at FY26 year-end), mainly from contract manufacturers for components Everpure bought and sold on to them[^52].

The bigger item is in the notes. A supply agreement signed in Q3 requires $5.8–6.7B of component purchases during calendar 2028, on top of about $1.1B through calendar 2027. Everpure expects contract manufacturers to buy nearly all of it but must cover any shortfall[^52]. The low end exceeds FY27's guided revenue. **Semiconductor bridge:** like a foundry capacity commitment, it reserves supply and hands you the volume risk. The atlas's reading: a hedge if tightness lasts into 2028, as Micron expects[^54]; a burden if demand or NAND prices fall first, as TrendForce's forecast allows[^53]. Pricing terms were not seen; do not assume a fixed price.

### The ecosystem map

```mermaid
flowchart LR
    EP(("Everpure"))
    NV["NVIDIA"]
    CS["Cisco FlashStack"]
    HS1["Hyperscaler 1, reported as Meta"]
    HS2["Top-5 hyperscaler 2"]
    AZ["Microsoft Azure"]
    AWS["AWS"]
    NAND["Micron, Kioxia NAND"]
    NEO["Neoclouds: CoreWeave, STN"]
    ISV["ISVs: Veeam, Commvault, Rubrik, CrowdStrike"]
    PLT["Platforms: Nutanix, Red Hat"]
    CH["Channel and GSIs: WWT, AHEAD, ePlus, SHI"]
    NV ---|"certification + reference designs"| EP
    CS ---|"converged stack + co-sell"| EP
    EP -->|"DirectFlash licence + parts"| HS1
    EP -->|"design win, shipments from mid-2027"| HS2
    AZ ---|"co-developed native service"| EP
    AWS ---|"marketplace + self-managed cloud"| EP
    NAND -->|"QLC supply + DFM qualification"| EP
    NAND -.->|"NAND sold direct"| HS1
    EP -->|"equity stake + EXA supply"| NEO
    ISV ---|"snapshot + security integrations"| EP
    PLT ---|"external storage + Kubernetes"| EP
    CH -->|"resell + integrate"| EP
```

*Figure 29.4 — Most of the ecosystem is distribution and validation, not revenue.*

- **Validation (NVIDIA).** FlashBlade//S gained SuperPOD (November 2024)[^26] and NCP (March 2025)[^27] status. As of December 2026 the //S500 is listed at every NVIDIA-Certified Storage level, //EXA only at the lowest, Foundation[^56]. Everpure is also an AI Data Platform[^28] and STX[^29] partner. No fees, but no shortlist without them ([Chapter 27](27-flasharray-and-flashblade.md), [Chapter 34](../05-ai-storage/34-nvidia-ecosystem.md)).
- **Converged distribution.** FlashStack joined Cisco's Secure AI Factory with NVIDIA in late 2025[^30].
- **Neoclouds.** A November 2024 CoreWeave stake made Pure a preferred storage option there[^33]; CoreWeave later signed a far larger deal with VAST[^35]. STN's GPU cloud runs on //EXA[^36], which Evergreen//One has covered since March 2026[^37] ([Chapter 35](../05-ai-storage/35-ai-factories-and-neoclouds.md)).
- **NAND.** Micron and Kioxia supply and co-qualify DFM NAND ([Chapter 26](26-purity-and-directflash.md))[^38].
- **ISVs and platforms.** Veeam (Fusion plug-in)[^39], Commvault (IntelliSnap)[^40], CrowdStrike (Enterprise Data Cloud)[^41], Rubrik (Virtual Vault, December 2026)[^41][^57], and Nutanix AHV (May 2025)[^42] ([Chapter 28](28-platform-and-software.md)).

## How Everpure approaches it vs. competitors

| Dimension | Everpure | VAST Data (private) | NAND/SSD makers (Samsung, SK hynix/Solidigm, Micron, Kioxia) | Incumbent arrays (Dell, NetApp, HPE) |
|---|---|---|---|---|
| What hyperscalers buy | DirectFlash design + Purity licence + some parts; two top-5 wins | Software on partner hardware; strongest with neoclouds | Standard or custom SSDs, often running hyperscaler firmware | Little at hyperscale; strength is enterprise |
| Who owns NAND cost | Everpure (enterprise); customer (hyperscale) | Hardware partner or customer | Supplier, and it captures the 2026 price spike | Vendor, which buys SSDs |
| Neocloud motion | CoreWeave stake, STN, EXA with multi-tenancy | $1.17B CoreWeave agreement (*company-stated*)[^35] | Indirect, via servers | Dell AI Data Platform; NetApp AFX[^43] |
| NVIDIA alignment | //S500: SuperPOD, NCP, Enterprise; //EXA: Foundation level only[^56]; STX partner | STX partner, deep NVIDIA ties | Component suppliers to NVIDIA systems | STX partners[^29] |
| Revenue durability | 46% subscription in FY26, 35% in Q3 FY27; $4.2B RPO | *Company-stated* figures only, such as >$10B of nine-month customer commitments that include partner hardware[^58]; not comparable with ARR | Cyclical | Own subscription programs ([Ch 23](../03-system-architecture/23-consumption-models.md)) |

*Table 29.2 — Everpure is the only array vendor publicly known to monetise its flash design inside hyperscalers.*

**Steelman the alternatives.** Hyperscalers have deep firmware teams and buy SSDs at huge volume, so the default is commodity drives ([Chapter 36](../05-ai-storage/36-hyperscaler-ai-storage.md)); DirectFlash must win on power and density TCO. NAND makers bank the 2026 price spike that Everpure's enterprise business absorbs; if prices turn, rivals without a large 2028 commitment keep more flexibility. VAST's software-only model lets neoclouds own and finance hardware; Everpure's hyperscale licence is a partial answer.

## History and trajectory

Signals to watch:

- **Run rate.** Q3 FY27, the first quarter expected to carry significant hyperscale revenue[^5], came in at $1,459.8M against guidance of $1.325–1.335B[^1]. Q4 is guided at $1.505–1.515B (about +43%) with $350–360M of non-GAAP operating profit[^48].
- **FY28.** The preliminary outlook of 2026-09-23, reiterated in November, is $7.0–7.3B revenue and $1.7–1.9B non-GAAP operating income[^59][^49]. Against the raised FY27 guide that is about 34–40% growth, not the original 39–45%: the base moved up, the outlook did not. The three newer areas should reach only about 20% of revenue by FY30[^59].
- **NAND.** Everpure is cutting prices while expecting component costs to stay high into 2027[^49], so core product GM likely stays near the range floor for now.

## Numbers that matter

| Metric | Value | Context | Source / date |
|---|---|---|---|
| FY26 revenue (product / subscription) | $3,662.8M ($1,971.7M / $1,691.2M) | FY ended 2026-02-01; +16% | 10-K FY26[^21] |
| Q3 FY27 revenue | $1,459.8M (+51%); product $947.8M (+77%), subscription $512.0M (+19%) | Quarter ended 2026-11-01; Q2 was $1.19B (+38%)[^1] | Release, 2026-11-18[^48] |
| Subscription ARR | $2.2B (+20%) | Q3 FY27 end | Release, 2026-11-18[^48] |
| RPO | $4.2B (+44%) | Q3 FY27 end; $3.7B at FY26 end | Release[^48]; ARS FY26[^20] |
| Gross margin, Q3 FY27 | 68.0% GAAP / 69.2% non-GAAP; product 67.3%, subscription 72.6% (non-GAAP) | Q2: 69.9% non-GAAP; product 66.2%, subscription 74.9%[^18] | Release, 2026-11-18[^48] |
| Operating profit, Q3 FY27 | $150.1M GAAP (10.3%) / $345.0M non-GAAP (23.6%) | Non-GAAP figure is a company record | Release, 2026-11-18[^48] |
| Hyperscale gross margin | 75–85% (company-stated) | No dollar revenue disclosed | Prepared remarks, 2026-11-18[^49] |
| Hyperscale volume | More than 2 EB in FY26 | Original plan 1–2 EB | B&F, 2025-12-03[^4] |
| FY27 guidance | Revenue $5.20–5.21B; non-GAAP operating profit $1.08–1.09B | Revenue up from $4.3–4.4B (Feb) and $5.03–5.07B (Aug) | Release, 2026-11-18[^48] |
| Free cash flow, FY27 | Q2 –$238M[^24]; Q3 +$264.8M; nine months ~$139M (derived) | Full-year guide $600–800M. Inventory $379.5M, from $75.9M at FY26 year-end | Release, 2026-11-18[^48] |
| Component purchase commitment | $5.8–6.7B in calendar 2028 | Plus ~$1.1B through calendar 2027 | 10-Q, 2026-12-09[^52] |
| Illustrative blended GM lift | +0.8 pt at 5% hyperscale mix | Assumes 85% hyperscale GM, top of the company range | Worked example, this chapter |

## Conversation playbook

**Questions for a PM**

1. *"Which hyperscale components do we procure, and which does the customer source?"* Strong answer: the customer sources NAND; Everpure supplies parts where its design adds value, trading margin for revenue per exabyte.
2. *"What drives Evergreen//One cost per TB, and how does the DFM roadmap change it?"* Strong answer: density, data reduction, power and refresh cadence under the SLA.
3. *"Which certification has moved the most AI pipeline?"* Strong answer: specific (NCP for neoclouds, Cisco for enterprise), tied to win rates.

**Questions for an engineer**

1. *"What changes when Purity runs on a hyperscaler's hardware and fleet tooling?"* Strong answer: telemetry, firmware updates, and the boundary with the hyperscaler's own storage software.
2. *"Why is DirectFlash replacing SSDs before HDDs at hyperscale?"* Strong answer: performance tiers adopt first; the $/TB gap with disk delays displacement.
3. *"With $5.8–6.7B of 2028 purchases committed, how easily can volume move between suppliers and NAND generations?"* Strong answer: Micron and Kioxia dual-sourcing, and qualification lead times per generation.

**Don't say this:**

- "Everpure sells Meta storage arrays." It licenses technology and supplies some parts. Meta buys the NAND.
- "Subscription share fell, so recurring is weakening." It grew 19% in Q3; product grew 77%.
- "Hyperscale will lift margins immediately." Hyperscale rose in Q3 FY27 and total GM still slipped.
- "Everpure prepaid for its NAND." It resold components to contract manufacturers; true prepayments are $81.4M.

## Going deeper (optional, L3 pointers)

- The ASC 606 treatment of hyperscale licence revenue (point-in-time or over time) in the FY26 10-K and the FY27 10-Qs, and Notes 5 and 8 of the Q3 FY27 10-Q[^52].
- FTL DRAM and over-provisioning mechanics: [Inside an SSD](../01-storage-fundamentals/03-inside-an-ssd.md); NAND pricing: [Chapter 48](../06-industry-and-competition/48-media-suppliers-and-nand-cycle.md).

## Key terms

- **Design win** — a customer's commitment to build its platform around a supplier's technology.
- **Royalty / licence revenue** — fees paid per unit deployed for the use of IP.
- **NAND pass-through** — how quickly NAND cost changes reach customer prices.
- See the [glossary](../glossary.md).

## Sources

[^1]: Everpure, "Everpure Announces Second Quarter Fiscal 2027 Financial Results," 2026-08-26. https://investor.everpuredata.com/news-and-events/press-releases/press-release-details/2026/Everpure-Announces-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx (retrieved 2026-11-01).
[^2]: Futurum Group, "Everpure Q4 FY 2026 Revenue Passes $1 Billion as Platform Strategy Scales," 2026-02. https://futurumgroup.com/insights/everpure-q4-fy-2026-revenue-passes-1-billion-as-platform-strategy-scales (retrieved 2026-11-01).
[^3]: Pure Storage, "Form 10-K for fiscal year ended February 4, 2024," 2024-04. https://www.sec.gov/Archives/edgar/data/1474432/000162828024013860/pstg-20240204.htm (retrieved 2026-11-01).
[^4]: Blocks & Files, "Pure Storage hikes full-year forecast after solid Q3," 2025-12-03. https://www.blocksandfiles.com/2025/12/03/pure-storage-hikes-full-year-forecast-after-solid-q3/1720082 (retrieved 2026-11-01).
[^5]: Nasdaq, "Everpure Q2 Earnings Call Highlights," 2026-08. https://www.nasdaq.com/articles/everpure-q2-earnings-call-highlights (retrieved 2026-11-01).
[^6]: Nasdaq, "Everpure Q1 Earnings Call Highlights," 2026-05. https://www.nasdaq.com/articles/everpure-q1-earnings-call-highlights (retrieved 2026-11-01).
[^7]: Alpha Spread, "P Q4-2026 Earnings Call," 2026-02-25. https://www.alphaspread.com/security/nyse/p/investor-relations/earnings-call/q4-2026 (retrieved 2026-11-01).
[^8]: SiliconANGLE, "Shares of Pure Storage jump on impressive earnings beat and strong guidance," 2024-12-03. https://siliconangle.com/2024/12/03/shares-pure-storage-jump-impressive-earnings-beat-strong-guidance/ (retrieved 2026-11-01).
[^9]: Blocks & Files, "Pure Storage notches up hyperscaler deal, revenue uptick," 2024-12-04. https://www.blocksandfiles.com/block/2024/12/04/pure-storage-notches-up-hyperscaler-deal-revenue-uptick/1596200 (retrieved 2026-11-01).
[^10]: Futurum Group, "Pure Storage Announces FlashBlade//EXA for the AI Factory," 2025-03. https://futurumgroup.com/insights/pure-storage-announces-flashblade-exa-for-the-ai-factory (retrieved 2026-11-01).
[^11]: SEC, "Pure Storage, Inc. Form 10-K for fiscal year ended February 2, 2025," 2025-04. https://www.sec.gov/Archives/edgar/data/1474432/000162828025015044/pstg-20250202.htm (seen via search summary, 2026-11-01).
[^12]: Blocks & Files, "Pure knocking it out of the park," 2025-08-29. https://blocksandfiles.com/2025/08/29/pure-knocking-it-out-of-the-park/ (retrieved 2026-11-01).
[^13]: Everpure, "Q4 FY26 Prepared Remarks," 2026-02-25. https://s21.q4cdn.com/687136699/files/doc_financials/2026/q4/Q4FY26-Everpure-Prepared-Remarks.pdf (retrieved 2026-11-01; content seen via search summary only).
[^14]: Everpure, "Everpure Lands New Design Win with Second Top-Five Hyperscaler," 2026-08-10. https://www.everpuredata.com/company/newsroom/press-releases/everpure-lands-new-design-win-with-second-top-five-hyperscaler.html (retrieved 2026-11-01).
[^15]: Blocks & Files, "Second hyperscaler plumps for Everpure's flash technology," 2026-08-11. https://www.blocksandfiles.com/flash/2026/08/11/second-hyperscaler-plumps-for-everpures-flash-technology/5285903 (retrieved 2026-11-01).
[^16]: Motley Fool, "Everpure (P) Q2 2027 Earnings Call Transcript," 2026-08-31. https://www.fool.com/earnings/call-transcripts/2026/08/31/everpure-p-q2-2027-earnings-call-transcript/ (retrieved 2026-11-01).
[^18]: Investing.com, "Everpure Q2 FY27 slides: 38% revenue growth, guidance raised sharply," 2026-08. https://www.investing.com/news/company-news/everpure-q2-fy27-slides-38-revenue-growth-guidance-raised-sharply-93CH-4878054 (retrieved 2026-11-01).
[^19]: Futurum Group, "Pure Storage Q3 FY 2026 Results: Revenue Up 16% YoY, Guidance Raised," 2025-12. https://futurumgroup.com/insights/pure-storage-q3-fy-2026-results-revenue-up-16-yoy-guidance-raised/ (retrieved via search summary 2026-11-01); Pure Storage, "Form 10-Q for the quarter ended November 2, 2025." https://www.sec.gov/Archives/edgar/data/1474432/000147443225000065/pstg-20251102.htm (retrieved via search summary 2026-11-01).
[^20]: Everpure, "Form ARS for fiscal year 2026," 2026. https://www.sec.gov/Archives/edgar/data/0001474432/000147443226000043/a10kfy2026.htm (retrieved 2026-11-01).
[^21]: Everpure, "Form 10-K for fiscal year ended February 1, 2026," 2026-03-24. https://www.sec.gov/Archives/edgar/data/1474432/000147443226000027/pstg-20260201.htm (retrieved 2026-11-01).
[^22]: Morningstar / PR Newswire, "Everpure Announces Fiscal Fourth Quarter and Full Year 2026 Financial Results," 2026-02-25. https://www.morningstar.com/news/pr-newswire/20260225sf95343/everpure-announces-fiscal-fourth-quarter-and-full-year-2026-financial-results (retrieved 2026-11-01).
[^24]: Yahoo Finance, "Everpure (P) Grew Revenue 38% but Free Cash Flow Was Negative," 2026-08. https://finance.yahoo.com/markets/stocks/articles/everpure-p-grew-revenue-38-023544268.html (retrieved 2026-11-01).
[^25]: CNHI News, "Everpure" (analyst-meeting coverage), 2026-09. https://www.cnhinews.com/news/article_df7adf0b-e673-56b4-99bf-f49ea5156bf0.html (retrieved 2026-11-01).
[^26]: Blocks & Files, "Pure FlashBlade SuperPOD certification," 2024-11-18. https://blocksandfiles.com/2024/11/18/pure-flashblade-superpod-certification/ (retrieved 2026-11-01).
[^27]: Blocks & Files, "Pure Storage expands AI capabilities with Nvidia certification," 2025-03-19. https://www.blocksandfiles.com/ai-ml/2025/03/19/pure-storage-expands-ai-capabilities-with-nvidia-certification/1595136 (retrieved 2026-11-01).
[^28]: HPCwire / BigDATAwire, "Everpure Announces Data Stream to Expand AI-Ready Data Offerings," 2026-06-17. https://www.hpcwire.com/bigdatawire/this-just-in/everpure-announces-data-stream-to-expand-ai-ready-data-offerings/ (retrieved 2026-11-01).
[^29]: StorageNewsletter, "Nvidia GTC 2026: Nvidia Launches BlueField-4 STX Storage Architecture With Broad Industry Adoption," 2026-03-17. https://www.storagenewsletter.com/2026/03/17/nvidia-gtc-2026-nvidia-launches-bluefield-4-stx-storage-architecture-with-broad-industry-adoption/ (retrieved 2026-11-01).
[^30]: StorageNewsletter, "Pure Storage and Cisco Deliver AI Factories for the Enterprise with Nvidia," 2025-11-07. https://www.storagenewsletter.com/2025/11/07/pure-storage-and-cisco-deliver-ai-factories-for-the-enterprise-with-nvidia/ (retrieved 2026-11-01).
[^33]: Pure Storage, "Pure Storage Announces Strategic Investment and Technology Partnership with CoreWeave," 2024-11. https://www.purestorage.com/company/newsroom/press-releases/pure-announces-strategic-investment-and-tech-partnership-with-coreweave.html (retrieved 2026-11-01).
[^35]: StorageNewsletter, "Vast Data Secures Commercial Partnership Deal with CoreWeave for $1.17 Billion to Power the Next Generation of AI," 2025-11-07. https://www.storagenewsletter.com/2025/11/07/vast-data-secures-commercial-partnership-deal-with-coreweave-for-1-17-billion-to-power-the-next-generation-of-ai/ (retrieved 2026-11-01).
[^36]: Everpure, "STN customer story," n.d. https://www.everpuredata.com/au/customers/stn.html (retrieved 2026-11-01).
[^37]: IT Brief, "Everpure expands AI storage, adds Data Stream beta," 2026-03. https://itbrief.news/story/everpure-expands-ai-storage-adds-data-stream-beta (retrieved 2026-11-01).
[^38]: Blocks & Files, "Pure qualifies Micron's 276-layer flash," 2025-01-08. https://blocksandfiles.com/2025/01/08/pure-qualifies-microns-276-layer-flash/ (retrieved 2026-11-01).
[^39]: Veeam, "Everpure + Veeam Partnership," n.d. https://www.veeam.com/solutions/alliance-partner/everpure.html (retrieved 2026-11-01).
[^40]: Commvault, "Everpure supported technologies," 2026-02. https://www.commvault.com/supported-technologies/everpure (retrieved 2026-11-01).
[^41]: Blocks & Files, "Pure debuts Enterprise Data Cloud with Fusion updates and new FlashArray systems," 2025-06-18. https://www.blocksandfiles.com/ai-ml/2025/06/18/pure-debuts-enterprise-data-cloud-with-fusion-updates-and-new-flasharray-systems/100996 (retrieved 2026-11-01).
[^42]: SDxCentral, "Nutanix partners with Pure Storage in latest VMware assault," 2025-05. https://www.sdxcentral.com/news/nutanix-partners-with-pure-storage-in-latest-vmware-assault/ (retrieved 2026-11-01).
[^43]: Blocks & Files, "NetApp disaggregates ONTAP storage and provides an AI Data Engine," 2025-10-14. https://blocksandfiles.com/2025/10/14/netapp-disaggregates-ontap-storage-and-provides-an-ai-data-engine/ (retrieved 2026-11-01).
[^48]: Everpure, "Everpure Announces Third Quarter Fiscal 2027 Financial Results," 2026-11-18. https://www.everpuredata.com/content/dam/pdf/en/quarter-report/q3-2027.pdf (retrieved 2026-12-23).
[^49]: Everpure, "Q3 FY27 Earnings: Prepared Remarks," 2026-11-18. https://s21.q4cdn.com/687136699/files/content_files/Everpure-Q3FY27-Prepared-Remarks.pdf (retrieved 2026-12-23).
[^50]: IDC, Worldwide Quarterly Enterprise Storage Systems Tracker, 3Q26, 2026-12-10, as reprinted in IT-Online, "Massive growth for external enterprise storage," 2026-12-14. https://it-online.co.za/2026/12/14/massive-growth-for-external-enterprise-storage/ (retrieved 2026-12-23).
[^51]: The Motley Fool, "Everpure (P) Q3 2027 Earnings Call Transcript," 2026-11-19. https://www.fool.com/earnings/call-transcripts/2026/11/19/everpure-p-q3-2027-earnings-call-transcript/ (retrieved 2026-12-23).
[^52]: Everpure, Form 10-Q for the quarter ended 2026-11-01, filed 2026-12-09, Note 5 (other receivables), Note 8 (supply commitments) and RPO disclosure. https://www.sec.gov/Archives/edgar/data/0001474432/000147443226000114/pstg-20261101.htm (retrieved 2026-12-23).
[^53]: TrendForce, "NAND Flash Prices Set to Decline in 2027 as Chinese CSP Order Cuts Outweigh North American Demand Growth," 2026-11-19. https://www.trendforce.com/presscenter/news/20261119-13314.html (retrieved 2026-12-23).
[^54]: Blocks & Files, "Tight DRAM and NAND supply powers strong Micron Q1," 2026-12-18. https://www.blocksandfiles.com/flash/2026/12/18/tight-dram-and-nand-supply-powers-strong-micron-q1/5317680 (retrieved 2026-12-23).
[^55]: Blocks & Files, "IDC says enterprise storage is booming atop an AI surge," 2026-12-11. https://www.blocksandfiles.com/flash/2026/12/11/idc-says-enterprise-storage-is-booming-atop-an-ai-surge/5316121 (retrieved 2026-12-23).
[^56]: NVIDIA, "NVIDIA-Certified Storage: Certified Systems List," undated page. https://docs.nvidia.com/certification-technology/certified-storage/systems-list (retrieved 2026-12-23).
[^57]: Everpure, "Introducing Rubrik Virtual Vault, powered by Everpure," blog, 2026-12-09. https://blog.everpuredata.com/perspectives/introducing-rubrik-virtual-vault-powered-by-everpure/ (retrieved 2026-12-23).
[^58]: Blocks & Files, "VAST Data gets vast increase in orders for its all-flash storage," 2026-11-05. https://www.blocksandfiles.com/flash/2026/11/05/vast-data-gets-vast-increase-in-orders-for-its-all-flash-storage/5307771 (retrieved 2026-12-23).
[^59]: Everpure, "Expanding Business Model Fuels New Long-Term Outlook," 2026-09-23. https://www.everpuredata.com/company/newsroom/press-releases/expanding-business-model-fuels-new-long-term-outlook.html (retrieved 2026-12-23).
