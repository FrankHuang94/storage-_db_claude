# 29. 从技术视角看超大规模业务、生态系统与财务

> 📄 英文原文：[docs/04-everpure/29-hyperscaler-ecosystem-financials.md](../../../docs/04-everpure/29-hyperscaler-ecosystem-financials.md) · 本文为简体中文参考译本，如有出入以英文原文为准。

> **深度：** L2 · **阅读时间：** 约 9 分钟 · **最后核实：** 2026-12-23
> **前置阅读：** [Purity 与 DirectFlash](26-purity-and-directflash.md) · [消费模式](../03-system-architecture/23-consumption-models.md) · [公司历史与战略](25-company-history-and-strategy.md)

## 要点速览（TL;DR）

- **两条收入线，三项业务。** Everpure（NYSE: P，原 PSTG）销售阵列并将 NAND 计入自身账目；Evergreen 订阅按期（ratably）确认收入；超大规模 DirectFlash 许可则由客户自行采购 NAND。
- **超大规模模式授权的是闪存管理 IP，而不是卖设备。** 首个客户 Meta 在 FY26 部署量突破 2 EB。第二家前五大超大规模云厂商于 2026-08-10 签约，预计 2027 年年中前后开始出货。
- **经常性收入持续复利增长。** 截至 Q3 FY27（2026-11-01 结束），订阅 ARR 为 $2.2B（+20%），RPO 为 $4.2B（+44%）。
- **技术选择决定利润率。** Q3 FY27 非 GAAP 毛利率（GM）为产品 67.3%、订阅 72.6%；公司称超大规模业务毛利率为 75–85%。供应如今成了一场数量上的押注：已承诺在 2028 日历年采购 $5.8–6.7B 的零部件。
- **生态系统主要是分销渠道。** NVIDIA 认证是 AI 交易的门槛；Cisco 和全球系统集成商（GSI）承载企业级销量。

## 对 Everpure 战略的意义

Everpure 已三次上调 FY27 收入指引，从 2026 年 2 月的 $4.3–4.4B 升至 11 月的 $5.20–5.21B。新指引中值比 FY26 的 $3.66B 高出约 42%[^48][^2]。超大规模许可、FlashArray//C 或 Evergreen//One 各自贡献的一美元收入，在成本、现金流时点和持久性上都不相同，因此增长来源很重要。

许可模式能否扩展到两家以上的超大规模云厂商，以及它与阵列业务是互补还是相互蚕食，处于这只股票投资逻辑的核心位置。

## 核心概念

### 同一技术栈上的三台收入引擎

10-K 中有两条收入线：**产品**和**订阅服务**。为其供血的是三台引擎：

1. **直接销售的阵列**（FlashArray、FlashBlade、FlashBlade//EXA）。Everpure 采购 NAND，制造 DirectFlash 模块（DFM），在发货时确认产品收入；随附的 Evergreen//Forever 订阅则按期确认。
2. **消费型服务**，主要是 Evergreen//One——一种由 SLA 背书、按已用容量计价的存储即服务（STaaS）。硬件归 Everpure 所有，收入按期确认。这也是 FY24 产品收入下降 9%、而订阅收入增长 26% 的部分原因[^3]。
3. **超大规模业务。** DirectFlash 与 Purity 技术授权给自行采购 NAND 的超大规模云厂商，特许权使用费（royalty）计入*产品*收入[^4][^49]。

管理层现在按四个领域描述业务：**Core**（系统与 Evergreen//One）、**Hyperscale Solutions**、**Scale AI**（FlashBlade//EXA）和 **Modern Data Software**（Portworx、Everpure Cloud、Data Intelligence）[^49]。

![Everpure 各财年收入堆叠柱状图，产品为蓝色、订阅服务为橙色：FY2023 为 $1.79B 和 $0.96B（订阅占 35%），FY2024 为 $1.62B 和 $1.21B（43%），FY2025 为 $1.70B 和 $1.47B（46%），FY2026 为 $1.97B 和 $1.69B（46%），另有一根代表 9M FY2027 的九个月阴影柱，为 $2.21B 和 $1.49B（40%）。](../assets/charts/ch29-revenue-mix.svg)

*图 29.1 — 截至 FY25，Evergreen//One 把收入结构拉向订阅；到 FY27，产品收入再度增长更快。*
数据：`data/ch29_revenue_mix.csv`

订阅收入占比从 FY23 的 35% 升至 FY25 和 FY26 的 46%，随后在 FY27 前九个月回落至 40%，并从 Q2 的 42%[^5] 降至 Q3 的 35%，原因是产品收入在三个季度中分别增长 55%、54% 和 77%[^6][^1][^48]。驱动因素包括：NAND 成本飙升后的提价、更大规模的交易，以及 Q3 的超大规模业务，不过大部分美元增量仍来自核心业务[^49]。经常性收入基础并未走弱；订阅服务分别增长 17%、20% 和 19%。部分产品增长可能是"借来的"：IDC 将 3Q26 市场 39.8% 的增长部分归因于客户赶在涨价前提前采购[^50]。

### 超大规模模式：授权一颗控制器，而不是卖一台设备

**半导体类比。** DirectFlash 把闪存管理从 SSD 的控制器 ASIC 和 FTL DRAM 移入 Purity（[第 26 章](26-purity-and-directflash.md)）。Everpure 向超大规模云厂商出售这一能力的方式，与 IP 厂商出售设计的方式相同：客户购买"晶圆"（NAND）；Everpure 提供设计、软件和部分零部件。

```mermaid
flowchart LR
    EP["Everpure：DirectFlash 设计 + Purity 软件"]
    NAND["NAND 厂商"]
    INT["集成商 / ODM"]
    HS["超大规模云厂商数据中心"]
    EPPARTS["Everpure：部分非 NAND 零部件"]
    NAND -->|"NAND 直接销售给超大规模云厂商"| INT
    EPPARTS -->|"零部件供应"| INT
    EP -->|"设计 + 软件许可"| INT
    INT -->|"组装好的闪存机架"| HS
    HS -->|"按部署收取许可费、特许权使用费和支持费"| EP
```

*图 29.2 — 在超大规模业务中，NAND 从不出现在 Everpure 的账目上，因此每 EB 收入较低，但毛利率较高。*

已公开的信息如下：

- **设计导入（2024 年 12 月）。** Pure Storage 宣布与一家未具名的前四大超大规模云厂商达成设计导入（design win）；该客户从其集成商处采购硬件，并支付许可、软件和支持费用[^8][^9]。CEO 在 2025 年 3 月提到了 Meta[^10]，FY25 10-K 也点名了 Meta[^11]。
- **规模（FY26）。** 首笔收入在 Q2 FY26 确认。计划假设部署 1–2 EB[^12]；到 Q3，Pure 表示已超过 2 EB[^4]。
- **模式标准化（2026 年 2 月）。** Everpure 采购部分零部件，超大规模云厂商继续通过自己的供应链采购 NAND。收入跟随数据中心建设节奏，FY27 预期收入大部分落在 Q3–Q4[^13]。[VERIFY: 仅见于搜索摘要]
- **第二家超大规模云厂商（2026-08-10）。** Everpure 宣布与第二家未具名的前五大超大规模云厂商达成设计导入和供货协议[^15]。管理层表示该交易与第一家如出一辙，目前 DirectFlash 主要替代的是 SSD 而非磁盘[^16]。预计 2027 年年中前后开始出货[^51]。新闻稿提示，该客户可能不会订购所设想的数量[^14]。
- **放量与利润率（2026 年 11 月）。** 超大规模业务销售额在 Q3 FY27"大幅增长"（increased substantially），Everpure 称其毛利率为 75–85%[^49]。公司未披露美元金额。

**算例（示意）：为什么超大规模业务只有在达到规模后才能拉高利润率。** 假设超大规模业务占季度收入的 5%、毛利率 85%，其余业务按 Q2 FY27 的 69.9% 非 GAAP 毛利率计算[^18]。综合毛利率 = 0.95 × 69.9% + 0.05 × 85% = 66.4% + 4.25% ≈ **70.7%**，提升约 0.8 个百分点（若毛利率为 75%，则仅 0.3 个百分点）。若占比为 10%，则为 0.90 × 69.9% + 0.10 × 85% ≈ **71.4%**。只有当收入占比达到两位数时，超大规模业务才会明显拉动综合毛利率。Q3 FY26，特许权使用费帮助非 GAAP 产品毛利率升至 72.9%（此前为 67.4%）[^4][^19]。Q3 FY27，产品毛利率从 66.2% 升至 67.3%，总毛利率却降至 69.2%：产品收入占比上升，而订阅毛利率下降[^48][^18]。在 Everpure 供应零部件的模式下，利润率更接近公司平均水平[^19]，因此 85% 只是乐观情形。

### 订阅 ARR 与 RPO：积压订单透露了什么

**订阅 ARR** 是季末有效订阅的年化合同价值，加上该季度按需（on-demand）收入 × 4[^3]。**RPO**（剩余履约义务）是已签约但尚未确认的收入：包括尚未交付的产品，以及订阅中尚未到期的年份。

![柱线组合图：订阅 ARR 柱从 FY2023 年末的 $1.10B 升至 $1.37B、$1.66B、$1.92B、$2.04B（Q1 FY2027）、$2.13B（Q2 FY2027）和 $2.20B（Q3 FY2027）；RPO 折线从 $2.3B（FY2024 年末）升至 $2.6B、$3.7B、$3.8B、$4.1B 和 $4.2B。](../assets/charts/ch29-arr.svg)

*图 29.3 — ARR 稳步复利增长；RPO 在 FY26 大幅跃升。*
数据：`data/ch29_arr.csv`

- **增长率。** (2.20 ÷ 1.10)^(1/3.75 years) ≈ 1.20，即每年约 20%[^3][^48]。
- **RPO 的跃升。** 受大额交易和更长 Evergreen 合同推动，RPO 在 FY26 增长 40%（FY25 为 14%）[^20]。代价是：ARR 增速放缓至 16%，净美元留存率从 117% 降至 113%[^21]。Q3 FY27 的余额中约 43% 预计在 12 个月内确认[^52]。

**技术视角。** 在 Evergreen//One 中，硬件归 Everpure 所有，按已用 TB 收费，因此 DFM 密度、数据缩减率和每 TB 功耗决定其利润率。存储即服务的合同总价值（TCV）起伏较大：Q2 为 $277M（+121%）[^16] [VERIFY: TCV 来自电话会议摘要]，Q3 为 $188M（+57%），FY27 全年有望超过 $1B[^49]。

### 与技术挂钩的毛利率驱动因素

| 驱动因素 | 技术机制 | 利润率影响 | 公开证据 |
|---|---|---|---|
| DirectFlash 与 SSD 物料清单对比 | 无需每块盘配备控制器 ASIC 或 FTL DRAM。SSD 每 TB 约需 1 GB DRAM，因为它为每个 4 KiB 页保存一条 4 字节映射条目。Purity 全局管理 NAND，隐藏的预留空间更少 | 每 TB 成本低于采购成品 SSD，使 Everpure 在激进定价的同时仍能支撑产品毛利率 | Q4 FY26 产品毛利率 67.3%，受产品组合推动提升超过 400 bp[^22] |
| NAND 价格传导 | Everpure 为企业级阵列采购 NAND。合约价格在 2026 年大幅上涨。TrendForce 于 11 月将 4Q26 环比预测下调至 +8–13%（此前为 +15–20%），并预计自 2Q27 起所有品类下跌[^53]。Micron 认为供应紧张将持续到 2028 年[^54]；IDC 认为在此之前不会有实质性缓解[^55] | 成本先于价目表上涨。利润率先滞后、后恢复。保障供应会占用现金。成本回落会有帮助，但竞争对手也可能随之降价 | 2026-02-09 提价[^7]；Q2–Q3 价格持平，随后自 Q4 FY27 初起下调多数型号的平均价格，公司归因于价值工程和更好的数据缩减[^49]；非 GAAP 产品毛利率 Q1 为 65.5%、Q2 为 66.2%、Q3 为 67.3%[^6][^18][^48] |
| Evergreen//Forever 与 //One | 以软件为主的支持服务加不停机升级。在 //One 中，Everpure 还承担硬件 | 订阅毛利率 73–76%，FY27 内逐季下滑。硬件占比高的 //One 组合相对于纯支持服务可能稀释利润率 [VERIFY: //One 的成本构成] | FY27 非 GAAP 订阅毛利率 Q1 为 75.6%、Q2 为 74.9%、Q3 为 72.6%[^6][^18][^48] |
| 超大规模许可 | 客户采购 NAND。Everpure 提供 IP、软件、支持和部分非 NAND 零部件 | 类似特许权使用费，能拉高利润率，但收入起伏不均，且与客户的建设节奏挂钩 | 公司自述毛利率 75–85%[^49]；Q3 FY26 GAAP 毛利率 72.3%，得益于特许权使用费[^4] |
| 交易与产品组合 | 大型 AI 和企业交易；以磁盘为定价参照的 QLC 容量层（//C、//E） | 管理层表示有意将核心产品毛利率（不含超大规模业务）维持在 65–70% 区间的底部附近，以争取份额 | 长期产品毛利率区间 65–70%[^25]；Q3 FY27 确认处于低端[^49] |
| 软件附加销售 | Portworx、Fusion、Data Intelligence（原 1touch） | 接近纯软件，但目前规模太小，不足以影响综合毛利率 | 未单独披露；包括超大规模业务在内的较新业务将在每个财年末合并报告[^49] |

*表 29.1 — 每一条利润率线都可以追溯到一项技术选择。*

### 现金与供应：对 2028 日历年数量的押注

自由现金流随零部件采购起伏：Q2 为 –$238M[^24]，Q3 为 +$264.8M，九个月合计约 $139M（推算）。全年指引仍为 $600–800M[^48]，因此 Q4 需贡献约 $460–660M，高于其营业利润指引。营运资本必须释放现金。

资产负债表很容易被误读。在 $967.1M 的"预付费用及其他流动资产"中，真正的预付款只有 $81.4M。增加的部分是 $784.1M 的其他应收款（FY26 年末为 $250.0M），主要来自合同制造商，对应 Everpure 采购后转售给它们的零部件[^52]。

更大的一项在附注里。Q3 签署的一份供应协议要求在 2028 日历年采购 $5.8–6.7B 的零部件，这还不包括到 2027 日历年末的约 $1.1B。Everpure 预计几乎全部由合同制造商采购，但必须补足任何缺口[^52]。其下限已超过 FY27 的收入指引。**半导体类比：** 这类似晶圆代工的产能承诺，既锁定了供应，也把数量风险交到你手上。本图谱的判断：如果供应紧张如 Micron 所预期持续到 2028 年[^54]，它是一种对冲；如果需求或 NAND 价格先行回落，正如 TrendForce 的预测所示可能发生[^53]，它就会成为负担。我们未看到定价条款，不要假设价格是固定的。

### 生态系统地图

```mermaid
flowchart LR
    EP(("Everpure"))
    NV["NVIDIA"]
    CS["Cisco FlashStack"]
    HS1["超大规模云厂商 1，据报道为 Meta"]
    HS2["前五大超大规模云厂商 2"]
    AZ["Microsoft Azure"]
    AWS["AWS"]
    NAND["Micron、Kioxia NAND"]
    NEO["新兴 GPU 云：CoreWeave、STN"]
    ISV["ISV：Veeam、Commvault、Rubrik、CrowdStrike"]
    PLT["平台：Nutanix、Red Hat"]
    CH["渠道与 GSI：WWT、AHEAD、ePlus、SHI"]
    NV ---|"认证 + 参考设计"| EP
    CS ---|"融合架构栈 + 联合销售"| EP
    EP -->|"DirectFlash 许可 + 零部件"| HS1
    EP -->|"设计导入，2027 年年中起出货"| HS2
    AZ ---|"联合开发的原生服务"| EP
    AWS ---|"云市场 + 自管理云"| EP
    NAND -->|"QLC 供应 + DFM 认证"| EP
    NAND -.->|"NAND 直接销售"| HS1
    EP -->|"股权投资 + EXA 供货"| NEO
    ISV ---|"快照 + 安全集成"| EP
    PLT ---|"外部存储 + Kubernetes"| EP
    CH -->|"转售 + 集成"| EP
```

*图 29.4 — 生态系统的大部分是分销与验证，而非收入来源。*

- **验证（NVIDIA）。** FlashBlade//S 先后获得 SuperPOD（2024 年 11 月）[^26] 和 NCP（2025 年 3 月）[^27] 资格。截至 2026 年 12 月，//S500 在 NVIDIA-Certified Storage 的所有级别均在列，//EXA 仅列于最低的 Foundation 级别[^56]。Everpure 还是 AI Data Platform[^28] 和 STX[^29] 合作伙伴。这些不产生费用，但没有它们就进不了候选名单（[第 27 章](27-flasharray-and-flashblade.md)、[第 34 章](../05-ai-storage/34-nvidia-ecosystem.md)）。
- **融合架构分销。** FlashStack 于 2025 年末加入 Cisco 与 NVIDIA 合作的 Secure AI Factory[^30]。
- **新兴 GPU 云（neocloud）。** 2024 年 11 月对 CoreWeave 的股权投资使 Pure 成为其首选存储方案之一[^33]；CoreWeave 后来与 VAST 签下了规模大得多的协议[^35]。STN 的 GPU 云运行在 //EXA 上[^36]，Evergreen//One 自 2026 年 3 月起覆盖 EXA[^37]（[第 35 章](../05-ai-storage/35-ai-factories-and-neoclouds.md)）。
- **NAND。** Micron 和 Kioxia 供应 DFM 所用 NAND 并参与联合认证（[第 26 章](26-purity-and-directflash.md)）[^38]。
- **ISV 与平台。** Veeam（Fusion 插件）[^39]、Commvault（IntelliSnap）[^40]、CrowdStrike（Enterprise Data Cloud）[^41]、Rubrik（Virtual Vault，2026 年 12 月）[^41][^57]，以及 Nutanix AHV（2025 年 5 月）[^42]（[第 28 章](28-platform-and-software.md)）。

## Everpure 的做法与竞争对手对比

| 维度 | Everpure | VAST Data（私营） | NAND/SSD 厂商（Samsung、SK hynix/Solidigm、Micron、Kioxia） | 传统阵列厂商（Dell、NetApp、HPE） |
|---|---|---|---|---|
| 超大规模云厂商购买什么 | DirectFlash 设计 + Purity 许可 + 部分零部件；两家前五大客户订单 | 运行在合作伙伴硬件上的软件；在新兴 GPU 云中最强 | 标准或定制 SSD，常运行超大规模云厂商自己的固件 | 在超大规模领域份额很小；优势在企业市场 |
| 谁承担 NAND 成本 | Everpure（企业业务）；客户（超大规模业务） | 硬件合作伙伴或客户 | 供应商，并享受 2026 年价格飙升的收益 | 厂商，需采购 SSD |
| 新兴 GPU 云策略 | CoreWeave 股权投资、STN、具备多租户能力的 EXA | 与 CoreWeave 的 $1.17B 协议（*公司自述*）[^35] | 间接，通过服务器 | Dell AI Data Platform；NetApp AFX[^43] |
| 与 NVIDIA 的协同 | //S500：SuperPOD、NCP、Enterprise；//EXA：仅 Foundation 级别[^56]；STX 合作伙伴 | STX 合作伙伴，与 NVIDIA 关系深厚 | NVIDIA 系统的零部件供应商 | STX 合作伙伴[^29] |
| 收入持久性 | 订阅占比 FY26 为 46%、Q3 FY27 为 35%；RPO $4.2B | 仅有*公司自述*数据，例如九个月内 >$10B 的客户承诺，其中包含合作伙伴硬件[^58]；不可与 ARR 比较 | 周期性 | 自有订阅计划（[第 23 章](../03-system-architecture/23-consumption-models.md)） |

*表 29.2 — Everpure 是唯一一家公开已知在超大规模云厂商内部将其闪存设计变现的阵列厂商。*

**替代方案的最强版本论证（steelman）。** 超大规模云厂商拥有深厚的固件团队，并以巨量采购 SSD，因此默认选择是通用硬盘（[第 36 章](../05-ai-storage/36-hyperscaler-ai-storage.md)）；DirectFlash 必须在功耗与密度的 TCO 上胜出。NAND 厂商把 2026 年的价格飙升收入囊中，而 Everpure 的企业业务则要消化这一冲击；如果价格转向，没有签下大额 2028 年承诺的竞争对手会更灵活。VAST 的纯软件模式让新兴 GPU 云自己拥有硬件并为其融资；Everpure 的超大规模许可只是部分回应。

## 历史与发展轨迹

值得关注的信号：

- **运行率。** Q3 FY27 是预计首个有显著超大规模收入的季度[^5]，收入为 $1,459.8M，高于 $1.325–1.335B 的指引[^1]。Q4 指引为收入 $1.505–1.515B（约 +43%）、非 GAAP 营业利润 $350–360M[^48]。
- **FY28。** 2026-09-23 给出、11 月重申的初步展望为收入 $7.0–7.3B、非 GAAP 营业利润 $1.7–1.9B[^59][^49]。以上调后的 FY27 指引为基数，增速约为 34–40%，而不是最初的 39–45%：基数上移了，展望没有变。三个较新领域预计到 FY30 也仅占收入约 20%[^59]。
- **NAND。** Everpure 正在降价，同时预计零部件成本进入 2027 年后仍处高位[^49]，因此核心产品毛利率短期内很可能继续维持在区间底部附近。

## 关键数字

| 指标 | 数值 | 背景 | 来源 / 日期 |
|---|---|---|---|
| FY26 收入（产品 / 订阅） | $3,662.8M（$1,971.7M / $1,691.2M） | 财年于 2026-02-01 结束；+16% | 10-K FY26[^21] |
| Q3 FY27 收入 | $1,459.8M（+51%）；产品 $947.8M（+77%），订阅 $512.0M（+19%） | 季度于 2026-11-01 结束；Q2 为 $1.19B（+38%）[^1] | 新闻稿，2026-11-18[^48] |
| 订阅 ARR | $2.2B（+20%） | Q3 FY27 末 | 新闻稿，2026-11-18[^48] |
| RPO | $4.2B（+44%） | Q3 FY27 末；FY26 末为 $3.7B | 新闻稿[^48]；ARS FY26[^20] |
| 毛利率，Q3 FY27 | GAAP 68.0% / 非 GAAP 69.2%；产品 67.3%，订阅 72.6%（非 GAAP） | Q2：非 GAAP 69.9%；产品 66.2%，订阅 74.9%[^18] | 新闻稿，2026-11-18[^48] |
| 营业利润，Q3 FY27 | GAAP $150.1M（10.3%）/ 非 GAAP $345.0M（23.6%） | 非 GAAP 数字为公司历史新高 | 新闻稿，2026-11-18[^48] |
| 超大规模业务毛利率 | 75–85%（公司自述） | 未披露美元收入 | 业绩发言稿，2026-11-18[^49] |
| 超大规模部署量 | FY26 超过 2 EB | 原计划 1–2 EB | B&F，2025-12-03[^4] |
| FY27 指引 | 收入 $5.20–5.21B；非 GAAP 营业利润 $1.08–1.09B | 收入高于 $4.3–4.4B（2 月）和 $5.03–5.07B（8 月） | 新闻稿，2026-11-18[^48] |
| FY27 自由现金流 | Q2 –$238M[^24]；Q3 +$264.8M；九个月约 $139M（推算） | 全年指引 $600–800M。库存 $379.5M，FY26 年末为 $75.9M | 新闻稿，2026-11-18[^48] |
| 零部件采购承诺 | 2028 日历年 $5.8–6.7B | 另有到 2027 日历年末的约 $1.1B | 10-Q，2026-12-09[^52] |
| 示意性综合毛利率提升 | 超大规模占比 5% 时 +0.8 个百分点 | 假设超大规模毛利率 85%，即公司所述区间上限 | 算例，本章 |

## 对话手册

**向产品经理提的问题**

1. *"超大规模业务中哪些零部件由我们采购，哪些由客户自行采购？"* 高质量回答：客户采购 NAND；Everpure 在其设计能创造价值的地方供应零部件，以利润率换取每 EB 收入。
2. *"什么决定了 Evergreen//One 的每 TB 成本？DFM 路线图会如何改变它？"* 高质量回答：密度、数据缩减、功耗，以及 SLA 下的硬件更新节奏。
3. *"哪项认证带动的 AI 商机最多？"* 高质量回答：具体到点（面向新兴 GPU 云的 NCP、面向企业的 Cisco），并与赢单率挂钩。

**向工程师提的问题**

1. *"当 Purity 运行在超大规模云厂商的硬件和设备群管理工具上时，有什么变化？"* 高质量回答：遥测、固件更新，以及与超大规模云厂商自有存储软件之间的边界。
2. *"为什么在超大规模领域，DirectFlash 先替代 SSD、后替代 HDD？"* 高质量回答：性能层最先采用；与磁盘之间的每 TB 成本差距推迟了对磁盘的替代。
3. *"已承诺 $5.8–6.7B 的 2028 年采购量，这些数量在供应商之间、NAND 代际之间能有多大调整余地？"* 高质量回答：Micron 与 Kioxia 双源供应，以及每一代 NAND 的认证周期。

**不要这样说：**

- "Everpure 向 Meta 销售存储阵列。"它授权技术并供应部分零部件，NAND 由 Meta 采购。
- "订阅占比下降了，说明经常性收入在走弱。"订阅收入在 Q3 增长了 19%，只是产品增长了 77%。
- "超大规模业务会立刻拉高利润率。"Q3 FY27 超大规模业务增长，总毛利率仍然下滑。
- "Everpure 为 NAND 预付了货款。"它把零部件转售给了合同制造商；真正的预付款只有 $81.4M。

## 深入阅读（可选，L3 指引）

- FY26 10-K 和 FY27 各份 10-Q 中，超大规模许可收入的 ASC 606 处理方式（时点确认还是时段确认），以及 Q3 FY27 10-Q 的附注 5 和附注 8[^52]。
- FTL DRAM 与预留空间机制：[固态硬盘（SSD）内部](../01-storage-fundamentals/03-inside-an-ssd.md)；NAND 定价：[第 48 章](../06-industry-and-competition/48-media-suppliers-and-nand-cycle.md)。

## 关键术语

- **设计导入（design win）** — 客户承诺围绕某供应商的技术构建其平台。
- **特许权使用费 / 许可收入** — 因使用 IP 而按部署单位支付的费用。
- **NAND 价格传导** — NAND 成本变化传导至客户价格的速度。
- 其余术语见[术语表](../glossary.md)。

## 资料来源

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
