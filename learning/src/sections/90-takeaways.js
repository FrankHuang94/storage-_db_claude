/* Section: Executive takeaways — the one-page summary, credibility guide, questions, 30-second answers.
   Sources: Ch 0.2, 24, 26, 27, 29, 31, 32, 34, 38, 40, 41–45, 48, 55–58. */
(function () {
  const SID = 'wrap';

  const takeaways = [
    ['<strong>Storage is several businesses, not one.</strong> Databases and virtual machines run on block storage (mostly dual-controller arrays); people and analytics use file; cloud and AI data lakes use object. AI adds parallel file access and a new KV-cache tier.',
      '<strong>存储不是一门生意，而是几门。</strong>数据库和虚拟机跑在块存储上（多为双控制器阵列）；人员和分析用文件存储；云和 AI 数据湖用对象存储。AI 又新增了并行文件访问和新的 KV 缓存层。'],
    ['<strong>Architecture is about where state and metadata live.</strong> Dual-controller arrays hit the wall of one pair; shared-nothing clusters pay in network traffic and rebuilds; DASE decouples performance from capacity but depends on its fabric; parallel file systems scale bandwidth but need client software and a strong metadata service.',
      '<strong>架构的本质是状态和元数据放在哪里。</strong>双控制器阵列受限于一对控制器；无共享集群要付出网络流量和重建的代价；DASE 把性能与容量解耦，但依赖其网络架构；并行文件系统能扩展带宽，但需要客户端软件和强大的元数据服务。'],
    ['<strong>Flash won primary storage; the fight is now $/TB and watts.</strong> Enterprise SSDs cost ~18.6× nearline HDD per TB (Aug 2026, one index), so flash sells on density and power; disk still wins cold data. SSD prices have started to ease since, but whether they fall through 2027 is contested.',
      '<strong>闪存赢下了主存储；如今比拼的是每 TB 成本和功耗。</strong>企业级 SSD 每 TB 价格约为近线 HDD 的 18.6 倍（2026 年 8 月，单一指数），因此闪存靠密度和功耗取胜；冷数据仍是磁盘的天下。此后 SSD 价格开始回落，但 2027 年会不会持续下跌，各方看法不一。'],
    ['<strong>Everpure’s core edge is vertical integration.</strong> Purity manages raw NAND through DirectFlash modules — no per-drive controller, DRAM or hidden over-provisioning — and its stateless controllers make non-disruptive upgrades routine, which underpins Evergreen subscriptions.',
      '<strong>Everpure 的核心优势是垂直整合。</strong>Purity 通过 DirectFlash 模块直接管理原始 NAND——没有每盘独立的控制器、DRAM 或隐藏的预留空间；其无状态控制器让不停机升级成为常规操作，这是 Evergreen 订阅的基础。'],
    ['<strong>FlashBlade//EXA is Everpure’s AI-scale answer — strong but narrow evidence.</strong> Purity runs metadata, third-party servers hold data, clients use standard pNFS. It led MLPerf Storage v3.0 checkpoint writes (877.5 GiB/s) in a round VAST, WEKA and DDN skipped, and submitted no training result. NVIDIA lists EXA at Foundation level only (up to 256 GPUs, December 2026): not Enterprise, NCP or SuperPOD, where only //S500 appears. There is still no public 10,000-GPU reference.',
      '<strong>FlashBlade//EXA 是 Everpure 的 AI 规模方案——证据有力但覆盖面窄。</strong>Purity 负责元数据，第三方服务器承载数据，客户端使用标准 pNFS。它在 MLPerf Storage v3.0 检查点写入中领先（877.5 GiB/s），但 VAST、WEKA、DDN 均未参赛，EXA 也没有提交训练成绩。截至 2026 年 12 月，NVIDIA 名录仅将 EXA 列在 Foundation 级别（最多 256 个 GPU）；Enterprise、NCP 和 SuperPOD 名录中只有 //S500。它仍缺少公开的万卡级参考案例。'],
    ['<strong>Hyperscale licensing is a new, IP-like revenue stream.</strong> Meta (named in the FY25 10-K) passed 2 EB in FY26; a second top-five hyperscaler signed in Aug 2026, with shipments from about mid-2027. Hyperscalers license DirectFlash and buy their own NAND, so Everpure puts the gross margin at 75–85% (company-stated). It gives no revenue figure.',
      '<strong>超大规模授权是一条新的、类 IP 的收入来源。</strong>Meta（FY25 10-K 中已具名）在 FY26 超过 2 EB；第二家前五大超大规模云厂商于 2026 年 8 月签约，预计 2027 年年中前后开始出货。超大规模云厂商获得 DirectFlash 授权并自行采购 NAND，因此 Everpure 称该业务毛利率为 75–85%（公司自述），但未披露收入金额。'],
    ['<strong>AI storage is several workloads.</strong> Data loading, checkpointing (a 405B model’s full training state is ≈ 6.5 TB), inference KV cache (~43 GB per long session on a 70B model) and RAG each stress storage differently. Storage is only ~2.4% of AI infrastructure spend (IDC, 1Q26), but it decides whether GPUs sit idle.',
      '<strong>AI 存储是多种工作负载。</strong>数据加载、检查点（405B 模型的完整训练状态约 6.5 TB）、推理 KV 缓存（70B 模型每个长会话约 43 GB）和 RAG 对存储的压力各不相同。存储仅占 AI 基础设施支出的约 2.4%（IDC，2026 年第一季度），却决定 GPU 是否闲置。'],
    ['<strong>NVIDIA is the kingmaker, but certification proves a floor, not a ranking.</strong> Everpure, VAST, WEKA and DDN are all NVIDIA STX partners and all sell or have announced a KV-cache tier, so features are converging; the next fight is proof (reference scale) and economics ($/TB through the NAND cycle).',
      '<strong>NVIDIA 是“造王者”，但认证证明的是底线，而非排名。</strong>Everpure、VAST、WEKA 和 DDN 都是 NVIDIA STX 合作伙伴，也都已推出或宣布 KV 缓存层，功能趋同；下一轮竞争在于证据（参考案例规模）和经济性（NAND 周期中的每 TB 成本）。'],
    ['<strong>No vendor wins every deal.</strong> VAST leads multi-tenant neocloud platforms (US$30B valuation, company-stated); WEKA leads where storage must follow GPUs into clouds; DDN leads HPC, sovereign and NVIDIA’s own designs; Dell (23.9% share, 3Q26), NetApp and HPE defend the enterprise with new AI systems.',
      '<strong>没有哪家能赢下所有订单。</strong>VAST 在多租户新兴 GPU 云平台领先（公司自述估值 US$300 亿）；WEKA 在存储需要随 GPU 进入云端的场景领先；DDN 在 HPC、主权 AI 和 NVIDIA 自有设计中领先；Dell（2026 年第三季度份额 23.9%）、NetApp 和 HPE 以新的 AI 系统守住企业市场。'],
    ['<strong>The NAND cycle runs through the P&amp;L.</strong> 2025–26 contract prices surged; array vendors carry the cost (Everpure’s Q3 FY27 non-GAAP product margin was 67.3% vs 72.6% for subscription; free cash flow went from −US$238M in Q2 to +US$265M in Q3), while software-only vendors push it onto hardware partners. The outlook is now contested: TrendForce forecasts declines from 1Q27, Micron and IDC expect tight supply. Everpure has committed to US$5.8–6.7B of component purchases in calendar 2028.',
      '<strong>NAND 周期贯穿损益表。</strong>2025–26 年合约价飙升；阵列厂商自行承担成本（Everpure Q3 FY27 非 GAAP 产品毛利率 67.3%，订阅为 72.6%；自由现金流从 Q2 的 −US$2.38 亿转为 Q3 的 +US$2.65 亿），而纯软件厂商把成本转嫁给硬件合作伙伴。如今前景存在分歧：TrendForce 预测 1Q27 起下跌，Micron 和 IDC 则认为供应仍偏紧。Everpure 已承诺在 2028 日历年采购 US$58–67 亿的零部件。'],
  ];

  const position = [
    [T('<strong>Strengths</strong>', '<strong>优势</strong>'),
      TB('<ul><li>DirectFlash + Purity: density, power, no per-drive FTL overhead</li><li>Stateless controllers → Evergreen subscriptions; ARR US$2.2B (Q3 FY27)</li><li>Hyperscale licensing (Meta > 2 EB; second hyperscaler)</li><li>Peer-reviewed MLPerf v3.0 results; FlashBlade//S500 is on NVIDIA’s Enterprise, NCP and SuperPOD lists</li><li>Share gains: 8.8% in 3Q26, from 7.9% a year earlier (IDC)</li></ul>',
        '<ul><li>DirectFlash + Purity：密度高、功耗低，没有每盘 FTL 开销</li><li>无状态控制器 → Evergreen 订阅；ARR US$22 亿（Q3 FY27）</li><li>超大规模授权（Meta 超过 2 EB；第二家超大规模云）</li><li>经同行评审的 MLPerf v3.0 成绩；FlashBlade//S500 位列 NVIDIA 的 Enterprise、NCP 和 SuperPOD 名录</li><li>份额提升：2026 年第三季度为 8.8%，一年前为 7.9%（IDC）</li></ul>')],
    [T('<strong>Gaps</strong>', '<strong>短板</strong>'),
      TB('<ul><li>EXA is young: no public 10,000-GPU reference, NVIDIA listing at Foundation level only, no public-cloud EXA</li><li>Few neocloud anchor accounts (VAST/WEKA/DDN hold them)</li><li>NAND exposure: thin product margin, plus a US$5.8–6.7B purchase commitment for calendar 2028</li><li>Data-intelligence layer (1touch, Fusion ~8% adoption) is early</li></ul>',
        '<ul><li>EXA 尚年轻：缺少公开的万卡级参考案例，NVIDIA 名录仅列在 Foundation 级别，没有公有云版 EXA</li><li>新兴 GPU 云的标杆客户少（多在 VAST/WEKA/DDN 手中）</li><li>NAND 敞口：产品毛利偏薄，另有 2028 日历年 US$58–67 亿的采购承诺</li><li>数据智能层（1touch、Fusion 采用率约 8%）尚处早期</li></ul>')],
    [T('<strong>What to watch</strong>', '<strong>值得关注</strong>'),
      TB('<ul><li>EXA references, and its climb from NVIDIA’s Foundation level to Enterprise and NCP</li><li>Independent PureKVA tests: Everpure’s own shows 1.7–2× over LMCache, against an “up to 20×” headline</li><li>Second hyperscaler shipments (about mid-2027) and licence economics</li><li>NAND prices in 2027 against the 2028 purchase commitment; a VAST IPO filing (none found by 2026-12-23)</li></ul>',
        '<ul><li>EXA 的参考案例，以及能否从 NVIDIA 的 Foundation 级别升至 Enterprise 和 NCP</li><li>PureKVA 的独立测试：Everpure 自测显示比 LMCache 快 1.7–2 倍，而宣传口径是“最高 20 倍”</li><li>第二家超大规模云的出货（预计 2027 年年中前后）及授权经济性</li><li>2027 年 NAND 价格走势与 2028 年采购承诺的对照；VAST 是否递交 IPO 文件（截至 2026-12-23 未发现）</li></ul>')],
  ];

  const sayDont = [
    [T('“FlashBlade//EXA is a DASE system, like VAST.”', '“FlashBlade//EXA 和 VAST 一样是 DASE 架构。”'), T('“EXA splits metadata (on a Purity core) from data (on third-party nodes); clients reach data nodes directly over standard pNFS.”', '“EXA 把元数据（在 Purity 核心上）与数据（在第三方节点上）分开；客户端通过标准 pNFS 直接访问数据节点。”')],
    [T('“We’re #1 in MLPerf, so we’re the fastest.”', '“我们 MLPerf 第一，所以我们最快。”'), T('“We posted the top v3.0 checkpoint and KV-cache results — peer-reviewed, but in a round VAST, WEKA and DDN skipped, and we submitted no training result for EXA.”', '“我们在 v3.0 取得最佳检查点和 KV 缓存成绩——经同行评审，但 VAST、WEKA、DDN 没参加那一轮，而且我们没有为 EXA 提交训练成绩。”')],
    [T('“Everpure is the only vendor with its own flash modules.”', '“Everpure 是唯一自研闪存模块的厂商。”'), T('“IBM also designs its own (FlashCore); Everpure’s distinction is DirectFlash at scale and licensed into hyperscalers.”', '“IBM 也自研（FlashCore）；Everpure 的独特之处在于 DirectFlash 的规模化，并授权给超大规模云厂商。”')],
    [T('“Our 5:1 data reduction applies to AI data too.”', '“我们 5:1 的数据缩减同样适用于 AI 数据。”'), T('“Purity averages ~5:1 on enterprise data; tokenized text, images and checkpoints barely shrink, so AI deals are priced on usable capacity.”', '“Purity 在企业数据上平均约 5:1；分词后的文本、图像和检查点几乎压缩不了，所以 AI 订单按可用容量定价。”')],
    [T('“NVIDIA certification shows who is best.”', '“NVIDIA 认证说明谁最好。”'), T('“Certification proves a floor; missing it usually loses the deal, but it does not rank vendors.”', '“认证证明的是底线；没有认证通常会丢单，但它并不给厂商排名。”')],
    [T('“FlashBlade//EXA is NCP-certified” or “EXA has no NVIDIA certification.”', '“FlashBlade//EXA 已获 NCP 认证”，或“EXA 没有任何 NVIDIA 认证”。'), T('“As of December 2026 NVIDIA lists EXA at Foundation level, up to 256 GPUs. The Enterprise, NCP and SuperPOD lists carry //S500, not EXA.”', '“截至 2026 年 12 月，NVIDIA 把 EXA 列在 Foundation 级别，最多 256 个 GPU。Enterprise、NCP 和 SuperPOD 名录中是 //S500，不是 EXA。”')],
    [T('“PureKVA makes inference 20× faster.”', '“PureKVA 让推理快 20 倍。”'), T('“Up to 20× on time to first token is the headline. In our own published test it was 5.4–11.5× faster than vLLM and only 1.7–2× faster than LMCache, which is open source.”', '“‘最高 20 倍’指首个 token 延迟，是宣传口径。我们自己公布的测试中，它比 vLLM 快 5.4–11.5 倍，而只比开源的 LMCache 快 1.7–2 倍。”')],
    [T('“FlashArray runs active/active with NVRAM mirrored between controllers.”', '“FlashArray 是双活，NVRAM 在两个控制器之间镜像。”'), T('“All ports are active, one controller processes I/O, and the write log sits in NVRAM both controllers can reach — that is what makes controllers stateless.”', '“所有端口都处于活动状态，由一个控制器处理 I/O，写日志位于两个控制器都能访问的 NVRAM 中——这正是控制器无状态的原因。”')],
    [T('“VAST is worth US$30B, so it must be a multi-billion-dollar business.”', '“VAST 估值 300 亿美元，所以它一定是数十亿美元级别的业务。”'), T('“The US$30B valuation compares with committed ARR above US$500M at the end of its last fiscal year — both company-stated, and a very high multiple.”', '“300 亿美元的估值，对应上一财年末超过 5 亿美元的承诺 ARR——两者均为公司自述，倍数非常高。”')],
    [T('“VAST has US$10B of ARR.”', '“VAST 有 100 亿美元的 ARR。”'), T('“VAST says 14 customers committed more than US$10B in nine months. That covers software and partners’ hardware, and commitments are not orders, revenue or ARR.”', '“VAST 称 14 家客户在九个月内承诺投入超过 100 亿美元。这包含软件和合作伙伴的硬件；承诺不等于订单、收入或 ARR。”')],
    [T('“NAND prices only go up, so buying ahead is always right.”', '“NAND 价格只涨不跌，所以提前采购总是对的。”'), T('“The outlook is contested. TrendForce forecasts declines from 1Q27; Micron, Kioxia and IDC still see tight supply. A big 2028 purchase commitment secures supply but adds volume risk.”', '“前景存在分歧。TrendForce 预测 1Q27 起下跌；Micron、Kioxia 和 IDC 仍认为供应偏紧。大额的 2028 年采购承诺锁定了供应，但也带来采购量风险。”')],
    [T('“AI storage is one workload: fast throughput.”', '“AI 存储就是一种负载：高吞吐。”'), T('“It is several: data loading, checkpoint bursts, KV-cache reads, RAG lookups — each with different I/O and a different best architecture.”', '“它是几种负载：数据加载、检查点突发写入、KV 缓存读取、RAG 检索——I/O 特征和最佳架构各不相同。”')],
  ];

  const questions = {
    pm: [
      ['Which workloads are we winning and losing on FlashBlade//EXA, and to whom?', '我们在 FlashBlade//EXA 上赢下和输掉了哪些工作负载、输给了谁？'],
      ['If NAND prices ease in 2027, as TrendForce now forecasts, how fast do our prices and Evergreen contracts follow — and what happened to win rates after the Q4 price cuts?', '如果 NAND 价格如 TrendForce 预测在 2027 年回落，我们的定价和 Evergreen 合同会多快跟进？Q4 降价之后赢单率有何变化？'],
      ['What does a neocloud need from us that we do not have today (multi-tenancy, cloud presence, references)?', '新兴 GPU 云需要哪些我们目前还没有的能力（多租户、云上部署、参考案例）？'],
      ['Our own test shows PureKVA 1.7–2× faster than LMCache. In which deployments does that gap widen, and how do we compare with WEKA’s Augmented Memory Grid?', '我们自己的测试显示 PureKVA 比 LMCache 快 1.7–2 倍。在哪些部署中差距会拉大？与 WEKA 的 Augmented Memory Grid 相比如何？'],
      ['What attaches to an array sale today — Fusion, Portworx, data intelligence — and at what rate?', '如今随阵列销售附带的有哪些——Fusion、Portworx、数据智能——附带率是多少？'],
    ],
    eng: [
      ['Where does metadata live in EXA, and what is the metadata operations ceiling per cluster?', 'EXA 中元数据放在哪里？每个集群的元数据操作上限是多少？'],
      ['What happens to performance and protection when an EXA data node fails?', 'EXA 数据节点故障时，性能和数据保护会怎样？'],
      ['What does EXA still have to prove to move from NVIDIA’s Foundation level to Enterprise, and then NCP?', 'EXA 要从 NVIDIA 的 Foundation 级别升到 Enterprise、再到 NCP，还需要证明什么？'],
      ['How much of the DirectFlash advantage remains as SSD vendors adopt FDP?', '随着 SSD 厂商采用 FDP，DirectFlash 的优势还剩多少？'],
      ['How much performance remains on FlashArray with one controller gone?', 'FlashArray 少一个控制器后还剩多少性能？'],
      ['What would it take to run EXA data nodes on DirectFlash modules instead of third-party servers?', '要让 EXA 数据节点改用 DirectFlash 模块而不是第三方服务器，需要什么？'],
    ],
    cto: [
      ['Is KV cache a storage tier, a memory tier, or a network feature in three years — and who owns it?', '三年后 KV 缓存会是存储层、内存层还是网络功能——谁来主导？'],
      ['Which layers of the AI data stack should we build, buy or partner for?', 'AI 数据栈的哪些层应该自建、收购或合作？'],
      ['How do we win proof at 10,000+ GPU scale without a neocloud anchor customer?', '在没有新兴 GPU 云标杆客户的情况下，如何拿到万卡级规模的证据？'],
      ['NVIDIA’s December 2026 data-processing design moves heavy scan traffic off BlueField-4 and onto the GPU network. What does that, alongside STX, leave for storage vendors to differentiate on?', 'NVIDIA 2026 年 12 月的数据处理参考架构把大量扫描流量从 BlueField-4 移到 GPU 网络上。再加上 STX，存储厂商还能靠什么实现差异化？'],
      ['How do we size a US$5.8–6.7B component commitment for calendar 2028 when forecasts of NAND prices disagree?', '在各方对 NAND 价格预测不一的情况下，如何看待 2028 日历年 US$58–67 亿零部件采购承诺的规模？'],
      ['Where does the data-intelligence layer stop and Databricks / Snowflake / security vendors start?', '数据智能层的边界在哪里，Databricks / Snowflake / 安全厂商从哪里开始？'],
    ],
  };
  const qList = k => `<ol>${questions[k].map(([en, zh]) => `<li>${T(en, zh)}</li>`).join('')}</ol>`;

  const oneLiners = [
    [{ en: 'Flash price premium', zh: '闪存价格溢价' }, 'Enterprise SSDs cost ~18.6× disk per terabyte in Q3 2026, up from ~10× in 2020, so flash sells on density.', '2026 年第三季度，企业级 SSD 每 TB 价格约为磁盘的 18.6 倍，2020 年约为 10 倍，因此闪存靠密度取胜。', 53],
    [{ en: 'Data reduction', zh: '数据缩减' }, 'Deduplication and compression multiply usable capacity. Purity averages ~5:1; AI data barely shrinks.', '重复数据删除和压缩成倍放大可用容量。Purity 平均约 5:1；AI 数据几乎压缩不了。', 5],
    [{ en: 'Watts', zh: '功耗' }, 'AI sites are power-capped, so storage watts displace GPUs. A rack of the largest SSDs holds ~5× the petabytes of a disk rack, at 2–3× the power.', 'AI 机房受电力上限约束，存储的每一瓦都在挤占 GPU。一机架最大容量的 SSD 所容纳的 PB 数约为一机架磁盘的 5 倍，功耗则为 2–3 倍。', 38],
    [{ en: 'Dual controller', zh: '双控制器' }, 'Two servers share drives, so either can fail without downtime, as in FlashArray.', '两台服务器共享硬盘，任何一台故障都不会停机，FlashArray 即是如此。', 14],
    [{ en: 'Non-disruptive upgrade', zh: '不停机升级' }, 'Swapping controllers while data keeps flowing: the engineering behind Evergreen.', '在数据持续流动的同时更换控制器：这是 Evergreen 背后的工程能力。', 14],
    [{ en: 'NFS and pNFS', zh: 'NFS 与 pNFS' }, 'NFS is Linux’s file language; pNFS reads many servers in parallel. FlashBlade//EXA uses it to avoid special clients.', 'NFS 是 Linux 的文件语言；pNFS 可并行读取多台服务器。FlashBlade//EXA 借此避免使用专用客户端。', 8],
    [{ en: 'KV cache', zh: 'KV 缓存' }, 'The AI’s short-term memory: ~43 GB per long session on a 70B model, so fleets reach petabytes.', 'AI 的短期记忆：70B 模型每个长会话约 43 GB，因此整个集群可达 PB 级。', 32],
    [{ en: 'NVIDIA certification', zh: 'NVIDIA 认证' }, 'NVIDIA’s approved-vendor list: absence usually means no deal, but it proves a floor, not a ranking. Three levels, earned in order: Foundation (up to 256 GPUs), Enterprise (up to 4,000), NCP (order of 100,000).', 'NVIDIA 的认可厂商名单：不在名单上通常意味着拿不到订单，但它证明的是底线，而非排名。分三级，须逐级取得：Foundation（最多 256 个 GPU）、Enterprise（最多 4,000 个）、NCP（约 100,000 个量级）。', 34],
    [{ en: 'Neocloud', zh: '新兴 GPU 云' }, 'A GPU-specialist cloud; CoreWeave guides 2026 capex to $37–39B. The largest disclosed storage contract is about 1% a year of a neocloud’s capex, yet storage can idle every GPU.', '专注 GPU 的云厂商；CoreWeave 指引 2026 年资本开支为 $37–39B。已披露的最大存储合同每年约占一家新兴 GPU 云资本开支的 1%，但存储却可能让所有 GPU 闲置。', 35],
    [{ en: 'Hyperscaler licensing', zh: '超大规模授权' }, 'Hyperscalers license DirectFlash and buy their own NAND. Meta passed 2 EB in FY26; a second signed in August 2026 and ships from about mid-2027.', '超大规模云厂商获得 DirectFlash 授权并自行采购 NAND。Meta 在 FY26 超过 2 EB；第二家于 2026 年 8 月签约，预计 2027 年年中前后出货。', 29],
    [{ en: 'FlashBlade//EXA', zh: 'FlashBlade//EXA' }, 'Purity runs metadata, third-party servers hold data, clients use standard pNFS: Everpure’s AI-scale answer to VAST and WEKA.', 'Purity 运行元数据，第三方服务器承载数据，客户端使用标准 pNFS：这是 Everpure 针对 VAST 和 WEKA 的 AI 规模方案。', 27],
    [{ en: 'Margin squeeze', zh: '利润率挤压' }, 'Q3 FY27 non-GAAP product margin was 67.3% versus 72.6% for subscription. Component buying made free cash flow −$238M in Q2; it recovered to +$265M in Q3.', 'Q3 FY27 非 GAAP 产品毛利率为 67.3%，订阅为 72.6%。零部件采购使 Q2 自由现金流为 −$238M，Q3 回升至 +$265M。', 29],
    [{ en: 'The rename', zh: '更名' }, 'A bid for a data-platform valuation while revenue is still mostly arrays.', '在收入仍主要来自阵列之际，争取数据平台级估值的一次尝试。', 25],
    [{ en: 'Market share', zh: '市场份额' }, 'In 3Q26: Dell 23.9%, NetApp 10.5%, Huawei 10.4%, Everpure 8.8%, HPE and IBM 6.3% each. One share point is a big year: Everpure gained 0.9.', '2026 年第三季度：Dell 23.9%、NetApp 10.5%、Huawei 10.4%、Everpure 8.8%、HPE 和 IBM 各 6.3%。Everpure 一年提升 0.9 个百分点；一年拿下一个百分点的份额已是大年。', 40],
  ];

  Atlas.addSection({
    id: SID, order: 90, group: 'wrap', num: '10',
    kicker: { en: 'Part 10 · Wrap-up', zh: '第 10 部分 · 总结' },
    title: { en: 'Executive takeaways — what to remember and how to sound credible', zh: '高管要点——记住什么、如何说得专业' },
    navTitle: { en: 'Executive takeaways', zh: '高管要点' },
    lede: { en: 'The one-page summary to review before a meeting with Everpure product managers, engineering leaders or the Office of the CTO.', zh: '与 Everpure 产品经理、工程负责人或 CTO 办公室开会前可快速回顾的一页纸总结。' },
    minutes: 8, chapters: [0.2, 45, 55, 56, 57, 58],
    subs: [
      { id: 'ten', title: { en: 'Ten takeaways', zh: '十条要点' } },
      { id: 'position', title: { en: 'Everpure on one page', zh: '一页纸看 Everpure' } },
      { id: 'credible', title: { en: 'Say this, not that', zh: '该说与不该说' } },
      { id: 'ask', title: { en: 'Questions to ask', zh: '值得提问的问题' } },
      { id: 'thirty', title: { en: 'Explain it in 30 seconds', zh: '30 秒讲清楚' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'ten', { en: 'Ten takeaways', zh: '十条要点' }, UI.keypoints(takeaways)) +
        UI.sub(SID, 'position', { en: 'Everpure on one page', zh: '一页纸看 Everpure' },
          UI.table([{ en: '', zh: '' }, { en: 'Summary (public information)', zh: '概要（公开信息）' }], position) +
          UI.callout('caution', '<p>Strategy content in this guide is framed as <em>options a strategy team might evaluate, based on public information</em> — it says nothing about non-public Everpure plans.</p>',
            '<p>本指南中的战略内容均表述为<em>战略团队基于公开信息可能评估的选项</em>——不涉及 Everpure 的任何非公开计划。</p>')) +
        UI.sub(SID, 'credible', { en: 'Say this, not that', zh: '该说与不该说' },
          TB('<p>Common statements that would make an engineer wince — and the precise version.</p>', '<p>一些会让工程师皱眉的常见说法——以及更准确的版本。</p>') +
          UI.table([{ en: 'Don’t say', zh: '不要说' }, { en: 'Say instead', zh: '应该说' }], sayDont)) +
        UI.sub(SID, 'ask', { en: 'Questions to ask', zh: '值得提问的问题' },
          TB('<p>Good questions show you understand the trade-offs. Pick two or three per meeting; listen for numbers, conditions and honest gaps.</p>',
            '<p>好问题能体现你理解其中的取舍。每次会议挑两三个；留意对方是否给出数字、前提条件，以及是否坦诚面对短板。</p>') +
          `<div id="${SID}-qtabs"></div>`) +
        UI.sub(SID, 'thirty', { en: 'Explain it in 30 seconds', zh: '30 秒讲清楚' },
          TB('<p>Board-level one-liners. Pick a topic to see the answer you can give in half a minute.</p>', '<p>面向董事会的一句话解释。选择一个主题，即可看到能在半分钟内讲完的回答。</p>') +
          `<div id="${SID}-thirty"></div>`);
      UI.tabs(root.querySelector(`#${SID}-qtabs`), [
        { label: { en: 'Product managers', zh: '产品经理' }, html: qList('pm') },
        { label: { en: 'Engineering leaders', zh: '工程负责人' }, html: qList('eng') },
        { label: { en: 'Office of the CTO', zh: 'CTO 办公室' }, html: qList('cto') },
      ]);
      UI.scenarios(root.querySelector(`#${SID}-thirty`), {
        items: oneLiners.map(([label, en, zh, ch], i) => ({ key: 'o' + i, label,
          card: `<div class="lbl">${TX(label)}</div><div class="big" style="font-size:17px;font-weight:600;margin:6px 0">${T(en, zh)}</div><div class="small">${T('From atlas Ch ' + ch + ' and Ch 58.', '出自图谱第 ' + ch + ' 章与第 58 章。')}</div>` })),
      });
    },
  });
})();
