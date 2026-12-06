/* Section: Everpure technology — company story, Purity, DirectFlash vs commodity SSDs, product lineup, FlashBlade//EXA.
   Sources: atlas Ch 25, 26, 27 (authoritative), Ch 3 for the SSD baseline, Ch 8 for pNFS mechanics, Ch 16 for the DASE distinction. */
(function () {
  const SID = 'eptech';
  const id = s => `${SID}-${s}`;

  Atlas.addTerms({
    eptech_purity: { name: { en: 'Purity', zh: 'Purity' }, def: { en: 'Everpure’s storage operating system (Purity//FA on FlashArray, Purity//FB on FlashBlade). Log-structured and database-like: it appends instead of overwriting and keeps every mapping in a key-value metadata store.', zh: 'Everpure 的存储操作系统（FlashArray 上为 Purity//FA，FlashBlade 上为 Purity//FB）。采用日志结构、类数据库设计：以追加代替覆盖写，所有映射关系都保存在键值元数据存储中。' } },
    eptech_logstruct: { name: { en: 'Log-structured writing', zh: '日志结构写入' }, def: { en: 'Never update data in place: append each new version to large sequential segments and let the metadata map point to the newest one. Stale versions are cleaned up later by garbage collection.', zh: '从不原地更新数据：把每个新版本追加到大的顺序段中，由元数据映射指向最新版本；失效版本之后由垃圾回收清理。' } },
    eptech_dfm: { name: { en: 'DirectFlash Module (DFM)', zh: 'DirectFlash 模块（DFM）' }, def: { en: 'Everpure’s flash module: raw NAND behind a thin controller on a PCIe/NVMe card, with no drive-level FTL or address map of its own. Purity manages the NAND directly.', zh: 'Everpure 的闪存模块：PCIe/NVMe 卡上位于精简控制器之后的原始 NAND，本身没有盘级 FTL 或地址映射，由 Purity 直接管理 NAND。' } },
    eptech_gftl: { name: { en: 'Global FTL', zh: '全局 FTL' }, def: { en: 'One flash translation layer for every module in an array: one map, one garbage collector, one pool of spare flash — instead of one per drive.', zh: '整个阵列所有模块共用一个闪存转换层：一张映射表、一个垃圾回收器、一个备用闪存池，而不是每块盘各一套。' } },
    eptech_logonlog: { name: { en: 'Log-on-log', zh: '日志叠日志（log-on-log）' }, def: { en: 'A log-structured array running on SSDs that are themselves log-structured inside: two maps, two garbage collectors and two spare areas that cannot see each other, so their write amplification compounds.', zh: '在内部本身就是日志结构的 SSD 之上再运行日志结构阵列：两张映射表、两个垃圾回收器、两块备用空间彼此不可见，写放大因此相互叠加。' } },
    eptech_op: { name: { en: 'Over-provisioning (OP)', zh: '预留空间（OP）' }, def: { en: 'NAND installed in a drive but hidden from the host, used as working room for garbage collection and wear levelling. 8 TiB of NAND sold as 7.68 TB hides 14.5%; sold as 6.4 TB it hides 37%.', zh: '装在盘内但对主机隐藏的 NAND，用作垃圾回收和磨损均衡的周转空间。8 TiB NAND 按 7.68 TB 出售时隐藏 14.5%，按 6.4 TB 出售时隐藏 37%。' } },
    eptech_fdp: { name: { en: 'Flexible Data Placement (FDP)', zh: '灵活数据放置（FDP）' }, def: { en: 'NVMe feature ratified in 2022, backed by Meta and Google with Samsung: the host tags writes so a standard SSD keeps data of similar lifetime together, cutting write amplification while the drive keeps its own FTL.', zh: '2022 年批准的 NVMe 特性，由 Meta、Google 联合 Samsung 推动：主机为写入打标签，让标准 SSD 把生命周期相近的数据放在一起，在硬盘保留自身 FTL 的前提下降低写放大。' } },
    eptech_rgen: { name: { en: 'R-generation (R4, R5)', zh: 'R 代（R4、R5）' }, def: { en: 'A FlashArray controller refresh. Evergreen customers can swap in the new controllers in place, without moving data.', zh: 'FlashArray 的控制器换代。Evergreen 客户可以原地换上新控制器，无需迁移数据。' } },
    eptech_evergreen: { name: { en: 'Evergreen', zh: 'Evergreen' }, def: { en: 'Everpure’s subscription family (//Forever, //Flex, //One) that bundles controller refreshes and replaces forklift upgrades. Subscription ARR was $1,924M at FY2026.', zh: 'Everpure 的订阅产品系列（//Forever、//Flex、//One），把控制器换代打包进订阅，取代整机替换式升级。FY2026 订阅 ARR 为 $1,924M。' } },
    eptech_pnfs: { name: { en: 'pNFS layout', zh: 'pNFS 布局（layout）' }, def: { en: 'Parallel NFS (part of NFSv4.1): a metadata server hands the client a layout — which data servers hold which stripes — and the client then reads and writes those servers directly, in parallel. Layouts are recallable leases.', zh: '并行 NFS（NFSv4.1 的一部分）：元数据服务器交给客户端一份布局——哪些数据服务器存放哪些条带——客户端随后直接、并行地读写这些服务器。布局是可召回的租约。' } },
    eptech_mlperf: { name: { en: 'MLPerf Storage', zh: 'MLPerf Storage' }, def: { en: 'MLCommons benchmark that emulates accelerators in software (no real GPUs); a run passes if storage keeps every simulated GPU above a utilisation threshold. Results are peer-reviewed, not audited.', zh: 'MLCommons 的基准测试，以软件模拟加速器（不使用真实 GPU）；只要存储能让每块模拟 GPU 的利用率保持在阈值以上即为通过。结果经同行评审，并非审计。' } },
    eptech_dwin: { name: { en: 'Design win (hyperscaler)', zh: '设计导入（design win）' }, def: { en: 'A customer’s commitment to build on a supplier’s technology — here, a hyperscaler licensing DirectFlash and Purity while buying its own NAND and hardware.', zh: '客户承诺基于供应商的技术进行构建——此处指超大规模云厂商授权使用 DirectFlash 与 Purity，同时自行采购 NAND 和硬件。' } },
  });

  // =====================================================================================
  // 1. STORY
  // =====================================================================================
  const timeline = UI.timeline([
    { date: { en: 'Oct 2009', zh: '2009 年 10 月' }, title: { en: 'Founded as OS76, Inc.', zh: '以 OS76, Inc. 之名成立' },
      text: { en: 'Renamed Pure Storage in January 2010; founders John Colgrove and John Hayes, incubated by Sutter Hill Ventures. The bet: consumer-grade flash plus aggressive data reduction could match disk’s cost per usable terabyte.', zh: '2010 年 1 月更名为 Pure Storage；创始人 John Colgrove 和 John Hayes 由 Sutter Hill Ventures 孵化。押注：消费级闪存加上激进的数据缩减，可以在每可用 TB 成本上追平磁盘。' } },
    { date: { en: 'May 2012', zh: '2012 年 5 月' }, title: { en: 'First FlashArray (300 series) generally available', zh: '首款 FlashArray（300 系列）正式发布（GA）' },
      text: { en: 'Running the Purity operating environment, sold with “All Software Included” licensing.', zh: '运行 Purity 操作环境，采用“所有软件均包含在内”（All Software Included）的授权方式。' } },
    { date: { en: 'Jun 2015', zh: '2015 年 6 月' }, title: { en: 'Evergreen Storage launches', zh: 'Evergreen Storage 推出' },
      text: { en: 'Widens 2014’s Forever Flash: controller refreshes bundled into the subscription, ending forklift upgrades.', zh: '在 2014 年 Forever Flash 的基础上扩展：控制器换代打包进订阅，终结整机替换式升级。' } },
    { date: { en: 'Oct 2015', zh: '2015 年 10 月' }, title: { en: 'NYSE IPO (ticker PSTG)', zh: '在 NYSE 上市（代码 PSTG）' },
      text: { en: 'Priced at $17 a share, raising $425M.', zh: '发行价每股 $17，募资 $425M。' } },
    { date: { en: 'Mar 2016', zh: '2016 年 3 月' }, title: { en: 'FlashBlade unveiled', zh: 'FlashBlade 发布' },
      text: { en: 'Scale-out file and object storage with raw NAND on its blades; GA on 25 January 2017. DirectFlash Modules followed in FlashArray//X (April 2017).', zh: '横向扩展的文件与对象存储，刀片上直接搭载原始 NAND；2017 年 1 月 25 日 GA。DirectFlash 模块随后随 FlashArray//X 推出（2017 年 4 月）。' } },
    { date: { en: 'Oct 2020', zh: '2020 年 10 月' }, title: { en: 'Portworx acquisition closes', zh: 'Portworx 收购完成交割' },
      text: { en: 'Kubernetes storage and data services; $352.9M consideration plus $32.2M retention — still the largest deal.', zh: 'Kubernetes 存储与数据服务；对价 $352.9M，另加 $32.2M 留任激励——至今仍是最大一笔交易。' } },
    { date: { en: 'Dec 2024', zh: '2024 年 12 月' }, title: { en: 'First hyperscaler design win', zh: '首个超大规模厂商设计导入' },
      text: { en: 'A “top-four hyperscaler” licenses DirectFlash and Purity; the FY25 10-K names it as Meta. Meta buys its own NAND and hardware; Everpure supplies IP, software, support and some non-NAND parts.', zh: '一家“前四大超大规模云厂商”授权使用 DirectFlash 与 Purity；FY25 10-K 披露其为 Meta。Meta 自行采购 NAND 和硬件；Everpure 提供 IP、软件、支持及部分非 NAND 部件。' } },
    { date: { en: 'Mar 2025', zh: '2025 年 3 月' }, title: { en: 'FlashBlade//EXA announced', zh: 'FlashBlade//EXA 发布' },
      text: { en: 'An AI-scale metadata/data split; generally available June 2025.', zh: '面向 AI 规模的元数据/数据分离架构；2025 年 6 月正式上市（GA）。' } },
    { date: { en: '23 Feb 2026', zh: '2026 年 2 月 23 日' }, title: { en: 'Pure Storage becomes Everpure', zh: 'Pure Storage 更名为 Everpure' },
      text: { en: 'Same day: intent to acquire 1touch (data discovery and classification).', zh: '同日宣布拟收购 1touch（数据发现与分类）。' } },
    { date: { en: '17 Apr 2026', zh: '2026 年 4 月 17 日' }, title: { en: 'NYSE ticker changes from PSTG to P', zh: 'NYSE 股票代码由 PSTG 改为 P' },
      text: { en: 'Announced on 7 April 2026.', zh: '于 2026 年 4 月 7 日宣布。' } },
    { date: { en: '7 May 2026', zh: '2026 年 5 月 7 日' }, title: { en: '1touch acquisition closes', zh: '1touch 收购完成交割' },
      text: { en: '$125.0M cash; relaunched as Everpure Data Intelligence, GA June 2026.', zh: '现金 $125.0M；更名为 Everpure Data Intelligence 重新推出，2026 年 6 月 GA。' } },
    { date: { en: '10 Aug 2026', zh: '2026 年 8 月 10 日' }, title: { en: 'Second hyperscaler signs', zh: '第二家超大规模厂商签约' },
      text: { en: 'An unnamed top-five hyperscaler signs a DirectFlash design-win and supply agreement; meaningful revenue expected from FY2028.', zh: '一家未具名的前五大超大规模云厂商签署 DirectFlash 设计导入与供货协议；预计自 FY2028 起产生有意义的收入。' } },
  ]);

  // Strategy-arc figure (redrawn from atlas Fig 25.2)
  const arcSvg = (() => {
    const row1 = [
      ['a', { en: 'All-flash arrays', zh: '全闪存阵列' }, { en: '2009–15 · paid off', zh: '2009–15 · 已见效' }, 'media'],
      ['b', { en: 'Evergreen model', zh: 'Evergreen 订阅' }, { en: '2014–22 · paid off', zh: '2014–22 · 已见效' }, 'media'],
      ['c', { en: 'File and object', zh: '文件与对象' }, { en: '2016–20 · later, narrower', zh: '2016–20 · 较慢、较窄' }, 'memory'],
      ['d', { en: 'Kubernetes', zh: 'Kubernetes' }, { en: 'Portworx 2020 · narrower', zh: 'Portworx 2020 · 较窄' }, 'memory'],
    ];
    const row2 = [
      ['e', { en: 'Hyperscaler licence', zh: '超大规模厂商授权' }, { en: '2024–26 · paid off', zh: '2024–26 · 已见效' }, 'media'],
      ['f', { en: 'Data Cloud (EDC)', zh: 'Data Cloud（EDC）' }, { en: '2025 · not yet proven', zh: '2025 · 尚未验证' }, 'net'],
      ['g', { en: 'Data intelligence', zh: '数据智能' }, { en: '2026 · not yet proven', zh: '2026 · 尚未验证' }, 'net'],
    ];
    const xs = [16, 176, 336, 496], w = 146;
    let s = '';
    row1.forEach((it, i) => {
      s += Svg.box(id('a-' + it[0]), xs[i], 14, w, 52, it[1], { kind: it[3], sub: it[2] });
      s += Svg.edge(id('a-e' + it[0]), [[xs[i] + w / 2, 104], [xs[i] + w / 2, 68]]);
    });
    s += Svg.box(id('a-core'), 16, 104, 626, 40, { en: 'Constant core: Purity + DirectFlash + fleet telemetry', zh: '不变的核心：Purity + DirectFlash + 设备群遥测' }, { kind: 'compute' });
    row2.forEach((it, i) => {
      s += Svg.box(id('a-' + it[0]), xs[i], 182, w, 52, it[1], { kind: it[3], sub: it[2] });
      s += Svg.edge(id('a-e' + it[0]), [[xs[i] + w / 2, 144], [xs[i] + w / 2, 180]]);
    });
    const leg = [['var(--good)', { en: 'paid off', zh: '已见效' }], ['var(--accent-2)', { en: 'later or narrower', zh: '较慢或较窄' }], ['var(--ink-3)', { en: 'not yet proven', zh: '尚未验证' }]];
    leg.forEach((l, i) => {
      const y = 190 + i * 18;
      s += `<rect x="500" y="${y - 6}" width="12" height="12" rx="3" style="fill:color-mix(in srgb, ${l[0]} 22%, var(--node));stroke:var(--line-2)"/>` + Svg.text(518, y, l[1], 'note', 'start');
    });
    return Svg.wrap(658, 246, s);
  })();

  function storyHTML() {
    return TB(
      `<p>Everpure is Pure Storage under a new name — a rename, not a new company: the legal entity, CUSIP and products carried over. Founded in 2009 on one insight (consumer-grade flash plus aggressive data reduction could match disk’s cost per usable terabyte), it has spent 17 years adding layers on top of the same core: the Purity operating system running on its own flash modules.</p>`,
      `<p>Everpure 就是更名后的 Pure Storage——是更名，不是新公司：法律实体、CUSIP 和产品都原样延续。公司 2009 年创立时立足于一个洞见（消费级闪存加上激进的数据缩减，可以在每可用 TB 成本上追平磁盘），此后 17 年一直在同一个核心之上叠加新层：运行在自有闪存模块上的 Purity 操作系统。</p>`) +
      timeline +
      TB(
        `<p><strong>The strategy arc in one paragraph.</strong> Each era added a layer to the same core: an array (2012), a business model (${G('eptech_evergreen', 'Evergreen')}, 2014–15), file and object (FlashBlade, 2016–20), cloud-native software (Portworx, 2020), IP licensing to hyperscalers (2024–26) and data intelligence (1touch, 2026). The durable moat so far is the business model: subscription services were $1,691M, 46% of FY2026 revenue. Deals have been small and capability-driven — about $594M of disclosed consideration across four acquisitions in eight years, less than FY2026 free cash flow of $616M. The newest leg sells IP rather than arrays (a hyperscaler ${G('eptech_dwin', 'design win')} licenses the technology and buys its own NAND), but hyperscale is still a small slice of FY2027 revenue guidance of $5.03–5.07B (about +38%). The rebrand is a claim, not yet a result: it bids for a data-platform valuation while revenue is still mostly arrays and attached subscriptions.</p>`,
        `<p><strong>一段话看懂战略主线。</strong>每个阶段都在同一个核心之上叠加一层：阵列（2012）、商业模式（${G('eptech_evergreen', 'Evergreen')}，2014–15）、文件与对象（FlashBlade，2016–20）、云原生软件（Portworx，2020）、面向超大规模厂商的 IP 授权（2024–26），以及数据智能（1touch，2026）。迄今最持久的护城河是商业模式：订阅服务收入 $1,691M，占 FY2026 收入的 46%。收购规模小、以获取能力为导向——八年间四笔收购的已披露对价合计约 $594M，低于 FY2026 $616M 的自由现金流。最新的增长引擎出售的是 IP 而非阵列（超大规模厂商的${G('eptech_dwin', '设计导入')}是授权技术、自行采购 NAND），但超大规模业务在 FY2027 收入指引 $5.03–5.07B（约 +38%）中仍只占一小部分。更名是一种主张，尚未成为结果：公司在争取数据平台式的估值，而收入仍主要来自阵列及其附带订阅。</p>`) +
      UI.figure(arcSvg, { en: 'Strategy arc, redrawn from atlas Fig 25.2: every era reuses the same core. Status colours are the atlas’s judgement — green paid off, orange paid off later or more narrowly than first framed, grey not yet proven.', zh: '战略主线（据图谱图 25.2 重绘）：每个阶段都复用同一个核心。状态颜色为本图谱的判断——绿色已明确见效，橙色见效较晚或范围比最初设想更窄，灰色尚未验证。' }) +
      UI.callout('example',
        `<p>FY2016 revenue was $440.3M; FY2026 was $3,662.8M. (3,662.8 ÷ 440.3)<sup>1/10</sup> ≈ 1.236, so <strong>about 23.6% a year</strong> — but unevenly: FY2021 (+2%) and FY2024 (+3%) were near-flat transition years. FY2027 guidance would add about $1.39B at the midpoint, more than FY2021–FY2024 added in three years ($1.15B).</p>`,
        `<p>FY2016 收入为 $440.3M，FY2026 为 $3,662.8M。(3,662.8 ÷ 440.3)<sup>1/10</sup> ≈ 1.236，即<strong>年均约 23.6%</strong>——但增长并不均匀：FY2021（+2%）和 FY2024（+3%）是几乎持平的转型年。按指引中值，FY2027 将新增约 $1.39B 收入，超过 FY2021–FY2024 三年的增量（$1.15B）。</p>`) +
      UI.callout('bridge',
        `<p>Pure began like a fabless start-up winning with design on a cheap, mature node: consumer MLC flash, made enterprise-grade by software. The hyperscaler deals are an Arm-style IP licence: Everpure trades hardware revenue for margin and reach, and the customer buys the “wafers” (NAND).</p>`,
        `<p>Pure 起步时就像一家靠设计能力在廉价成熟制程上胜出的 fabless 初创公司：用软件把消费级 MLC 闪存做成企业级。超大规模厂商交易则是 Arm 式的 IP 授权：Everpure 以硬件收入换取利润率与覆盖面，由客户自己购买“晶圆”（NAND）。</p>`) +
      UI.callout('why',
        `<p>Corporate development inherits a pattern: small tuck-ins that bought capabilities, not revenue — and the one clear miss (StorReduce, $20.5M, whose ObjectEngine product disappeared from product pages by mid-2020) was also the cheapest. Past pivots were underwritten by array cash flows, and the newest still are: Q2 FY27 free cash flow was −$238M after strategic NAND and component purchases.</p>`,
        `<p>企业发展团队继承的是一种模式：小规模的补强收购，买的是能力而非收入——唯一一次明显失手（StorReduce，$20.5M，其 ObjectEngine 产品到 2020 年年中已从产品页面消失）恰恰也是最便宜的一笔。过去的每次转型都由阵列现金流托底，最新的转型同样如此：受战略性 NAND 与元器件采购影响，Q2 FY27 自由现金流为 −$238M。</p>`);
  }

  // =====================================================================================
  // 2. PURITY
  // =====================================================================================
  const pipeSvg = Svg.wrap(640, 496,
    Svg.box(id('p-host'), 30, 10, 330, 38, { en: 'Hosts and applications', zh: '主机与应用' }, { kind: 'client' }) +
    Svg.edge(id('p-e1'), [[195, 48], [195, 64]]) +
    Svg.box(id('p-fe'), 30, 64, 330, 46, { en: '① Protocol front-ends', zh: '① 协议前端' }, { kind: 'net', sub: 'FC · iSCSI · NVMe-oF · NFS · SMB · S3' }) +
    Svg.edge(id('p-e2'), [[195, 110], [195, 126]]) +
    Svg.box(id('p-nv'), 30, 126, 330, 46, { en: '② NVRAM — write acknowledged here', zh: '② NVRAM——写入在此确认' }, { kind: 'memory', sub: { en: 'persistent; reachable by both controllers', zh: '持久化；两个控制器均可访问' } }) +
    Svg.edge(id('p-e3'), [[195, 172], [195, 188]]) +
    Svg.box(id('p-dr'), 30, 188, 330, 46, { en: '③ Inline data reduction', zh: '③ 在线数据缩减' }, { kind: 'compute', sub: { en: 'pattern removal · dedupe · compression', zh: '模式消除 · 去重 · 压缩' } }) +
    Svg.edge(id('p-e4'), [[195, 234], [195, 250]]) +
    Svg.box(id('p-ls'), 30, 250, 330, 46, { en: '④ Log-structured segment writer', zh: '④ 日志结构段写入器' }, { kind: 'compute', sub: { en: 'append only, never overwrite', zh: '仅追加，从不覆盖写' } }) +
    Svg.edge(id('p-e5'), [[195, 296], [195, 312]]) +
    Svg.box(id('p-rh'), 30, 312, 330, 46, { en: '⑤ RAID-HA', zh: '⑤ RAID-HA' }, { kind: 'compute', sub: { en: 'dual parity across modules', zh: '跨模块双校验' } }) +
    Svg.edge(id('p-e6'), [[195, 358], [195, 374]]) +
    Svg.box(id('p-df'), 30, 374, 330, 46, { en: '⑥ DirectFlash software', zh: '⑥ DirectFlash 软件' }, { kind: 'compute', sub: { en: 'one global FTL: GC, wear, scheduling', zh: '一个全局 FTL：GC、磨损、调度' } }) +
    Svg.edge(id('p-e7'), [[80, 420], [80, 444]]) + Svg.edge(id('p-e8'), [[195, 420], [195, 444]]) + Svg.edge(id('p-e9'), [[310, 420], [310, 444]]) +
    Svg.box(id('p-m1'), 30, 444, 100, 42, 'DFM', { kind: 'media', sub: { en: 'raw NAND', zh: '原始 NAND' } }) +
    Svg.box(id('p-m2'), 145, 444, 100, 42, 'DFM', { kind: 'media', sub: { en: 'raw NAND', zh: '原始 NAND' } }) +
    Svg.box(id('p-m3'), 260, 444, 100, 42, 'DFM', { kind: 'media', sub: { en: 'raw NAND', zh: '原始 NAND' } }) +
    Svg.box(id('p-kv'), 420, 188, 200, 232, { en: 'Metadata store', zh: '元数据存储' }, { kind: 'memory', sub: { en: 'key-value · centre of gravity', zh: '键值存储 · 重心所在' } }) +
    Svg.text(520, 346, { en: 'hot entries: controller DRAM', zh: '热数据：控制器 DRAM' }, 'note', 'middle') +
    Svg.text(520, 366, { en: 'in-flight changes: NVRAM', zh: '进行中的变更：NVRAM' }, 'note', 'middle') +
    Svg.text(520, 386, { en: 'the bulk: on flash', zh: '主体：位于闪存' }, 'note', 'middle') +
    Svg.edge(id('p-k1'), [[360, 211], [420, 211]], { arrow: 'both' }) +
    Svg.edge(id('p-k2'), [[360, 273], [420, 273]], { arrow: 'both' }) +
    Svg.edge(id('p-k3'), [[360, 397], [420, 397]], { arrow: 'both' })
  );

  function purityHTML() {
    return TB(
      `<p>${G('eptech_purity', 'Purity')} is the operating system on every Everpure array. Think of it less as storage firmware and more as a database that happens to store blocks and files: it never overwrites data in place (${G('eptech_logstruct', 'log-structured')}), it shrinks data before writing it, and it keeps every mapping in a key-value metadata store. That one choice — append, don’t overwrite — explains most of the product.</p>`,
      `<p>${G('eptech_purity', 'Purity')} 是每一台 Everpure 阵列上的操作系统。与其把它看作存储固件，不如把它看作一个恰好用来存放块和文件的数据库：它从不原地覆盖数据（${G('eptech_logstruct', '日志结构')}），写入前先缩减数据，并把所有映射关系保存在键值元数据存储中。“追加、不覆盖”这一个选择，解释了产品的大部分特性。</p>`) +
      UI.figure(pipeSvg, { en: 'Purity’s write path, redrawn from atlas Fig 26.1. The metadata store, not the data layout, is the centre of gravity; DirectFlash is the lowest layer.', zh: 'Purity 的写入路径（据图谱图 26.1 重绘）。重心在元数据存储而非数据布局；DirectFlash 是最底层。' }) +
      TB(
        `<ol>
<li><strong>Front-ends.</strong> One OS speaks block (FC, iSCSI, NVMe-oF), file (NFS, SMB) and object (S3).</li>
<li><strong>NVRAM is the acknowledgement point.</strong> A write lands in persistent NVRAM that both controllers can reach (chassis modules on earlier models, NVRAM on the DirectFlash modules on //XL) and is acknowledged there, before any reduction or flash write.</li>
<li><strong>Inline data reduction.</strong> Purity removes patterns such as zeros, deduplicates (matching at 512-byte alignment) and compresses into variable-size blocks of roughly 4–32 KB. This is the founding arithmetic: illustratively, if raw flash costs five times disk per TB, 5:1 reduction reaches parity per <em>effective</em> terabyte and the speed comes almost free.</li>
<li><strong>Segment writer.</strong> Reduced data is packed into large segments written sequentially. Nothing is overwritten in place: a newer version simply wins in the metadata map, which is why snapshots are nearly free.</li>
<li><strong>RAID-HA</strong> protects segments with dual parity across modules.</li>
<li><strong>DirectFlash software</strong> runs one global FTL — garbage collection, wear levelling, spare flash and scheduling — once for the whole array (next subsection).</li>
</ol>
<p>The hard part is the metadata store. Everpure describes a tiered “pyramid”: hot metadata in controller DRAM, in-flight changes journalled in NVRAM, the bulk on flash. Purity//FB spreads the same ideas across FlashBlade’s blades.</p>`,
        `<ol>
<li><strong>协议前端。</strong>同一个操作系统支持块（FC、iSCSI、NVMe-oF）、文件（NFS、SMB）和对象（S3）协议。</li>
<li><strong>NVRAM 是确认点。</strong>写入先落到两个控制器都能访问的持久化 NVRAM 中（早期型号为机箱模块，//XL 则使用 DirectFlash 模块上的 NVRAM），并在此确认——早于任何缩减或闪存写入。</li>
<li><strong>在线数据缩减。</strong>Purity 消除零值等模式、去重（以 512 字节对齐匹配重复数据），并压缩为约 4–32 KB 的可变大小数据块。这就是公司创立时的算术：示意而言，若原始闪存每 TB 价格是磁盘的五倍，5:1 的缩减即可在每<em>有效</em> TB 上与磁盘持平，速度优势几乎白送。</li>
<li><strong>段写入器。</strong>缩减后的数据被打包成大的段，顺序写入。从不原地覆盖：较新的版本只需在元数据映射中“胜出”，这正是快照几乎零成本的原因。</li>
<li><strong>RAID-HA</strong> 以跨模块双校验保护各个段。</li>
<li><strong>DirectFlash 软件</strong>运行一个全局 FTL——垃圾回收、磨损均衡、备用闪存与调度——在整个阵列层面只做一次（见下一小节）。</li>
</ol>
<p>真正的难点是元数据存储。Everpure 将其描述为一个分层“金字塔”：热元数据位于控制器 DRAM，进行中的变更记入 NVRAM 日志，主体位于闪存。Purity//FB 把同样的思路扩展到 FlashBlade 的各个刀片上。</p>`) +
      UI.callout('bridge',
        `<p>An SSD’s FTL is already a log-structured system with a page table in DRAM — the L2P map is a page table, its cached slice a TLB. Purity is the same design one level up, at array scale, with a key-value store as the page table. That is exactly why stacking Purity on commodity SSDs duplicates work, which sets up DirectFlash.</p>`,
        `<p>SSD 的 FTL 本身就是一个日志结构系统，其页表放在 DRAM 中——L2P 映射表就是页表，缓存在片上的那一部分就是 TLB。Purity 是把同样的设计上移一层、放大到阵列规模，用键值存储充当页表。这也正是把 Purity 叠在通用 SSD 之上会重复劳动的原因，由此引出 DirectFlash。</p>`) +
      UI.callout('caution',
        `<p>Don’t say “FlashArray mirrors writes between controllers”. Its NVRAM is shared — reachable by both controllers — and the array runs as a single-controller envelope: all ports active, one controller processes I/O (the XL190’s Purity Turbo lets the secondary serve reads). Keeping no unique state in the controllers is what makes in-place controller swaps, and therefore Evergreen, cheap.</p>`,
        `<p>不要说“FlashArray 在控制器之间镜像写入”。它的 NVRAM 是共享的——两个控制器都能访问——阵列以“单控制器包络”方式运行：所有端口都处于活动状态，由一个控制器处理 I/O（XL190 的 Purity Turbo 允许备用控制器服务读请求）。控制器内不保存独有状态，才使原地更换控制器——进而使 Evergreen——成本低廉。</p>`) +
      UI.callout('takeaway',
        `<p>Purity’s core bet — append, never overwrite, put everything in metadata — buys inline reduction, near-free snapshots and stateless controllers. The engineering risk and most of the IP sit in the metadata store, which has been hardened across some 14 years of NAND generations.</p>`,
        `<p>Purity 的核心押注——只追加、不覆盖、一切交给元数据——换来了在线缩减、几乎零成本的快照和无状态控制器。工程风险和大部分知识产权都集中在元数据存储上，它已历经约 14 年、多代 NAND 的打磨。</p>`);
  }

  // =====================================================================================
  // 3. DIRECTFLASH
  // =====================================================================================
  const dfSvg = (() => {
    let s = Svg.group(8, 8, 318, 344, { en: 'Commodity-SSD array', zh: '基于通用 SSD 的阵列' }) +
      Svg.group(334, 8, 318, 344, { en: 'DirectFlash array', zh: 'DirectFlash 阵列' });
    s += Svg.box(id('d-arr'), 22, 30, 290, 52, { en: 'Array software', zh: '阵列软件' }, { kind: 'compute', sub: { en: 'log + GC #1 + free-space reserve', zh: '日志 + GC #1 + 空闲空间预留' } });
    s += Svg.box(id('d-pur'), 348, 30, 290, 52, { en: 'Purity: one global FTL', zh: 'Purity：一个全局 FTL' }, { kind: 'compute', sub: { en: 'one log · one GC · one spare pool', zh: '一个日志 · 一个 GC · 一个备用池' } });
    [22, 124, 226].forEach((gx, i) => {
      const lab = i === 2 ? 'SSD n' : 'SSD ' + (i + 1);
      const bx = gx + 5, bw = 76;
      s += Svg.edge(id('d-ea' + i), [[gx + 43, 82], [gx + 43, 100]]);
      s += Svg.group(gx, 100, 86, 242, lab);
      s += Svg.box(id('d-c' + i), bx, 124, bw, 30, { en: 'Controller', zh: '控制器' }, { kind: 'compute' });
      s += Svg.box(id('d-m' + i), bx, 162, bw, 30, { en: 'DRAM map', zh: 'DRAM 映射' }, { kind: 'memory' });
      s += Svg.box(id('d-f' + i), bx, 200, bw, 30, 'FTL + GC #2', { kind: 'compute' });
      s += Svg.box(id('d-n' + i), bx, 238, bw, 52, 'NAND', { kind: 'media' });
      s += Svg.box(id('d-o' + i), bx, 298, bw, 32, { en: 'Hidden OP', zh: '隐藏 OP' }, { kind: 'net' });
    });
    [348, 450, 552].forEach((gx, i) => {
      const bx = gx + 5, bw = 76;
      s += Svg.edge(id('d-eb' + i), [[gx + 43, 82], [gx + 43, 100]]);
      s += Svg.group(gx, 100, 86, 182, 'DFM');
      s += Svg.box(id('d-t' + i), bx, 124, bw, 30, { en: 'Thin ctrl', zh: '精简控制器' }, { kind: 'compute' });
      s += Svg.box(id('d-r' + i), bx, 162, bw, 110, { en: 'Raw NAND', zh: '原始 NAND' }, { kind: 'media' });
    });
    s += Svg.box(id('d-pool'), 348, 294, 290, 36, { en: 'Spare flash, pooled once', zh: '备用闪存，统一池化一次' }, { kind: 'net' });
    return Svg.wrap(660, 360, s);
  })();

  // DFM capacity roadmap chart (data/ch26_dfm_capacity.csv), hand-built for a true time axis.
  const dfmChart = (() => {
    const W = 640, H = 300, L0 = 50, R0 = 14, T0 = 16, B0 = 40, x0 = 2019, x1 = 2028, yMax = 550;
    const pw = W - L0 - R0, ph = H - T0 - B0;
    const X = v => +(L0 + pw * (v - x0) / (x1 - x0)).toFixed(1);
    const Y = v => +(T0 + ph * (1 - v / yMax)).toFixed(1);
    const EP = 'var(--c-everpure)', SS = 'var(--c-hpe)';
    let s = '';
    for (let t = 0; t <= 500; t += 100) s += `<line class="grid" x1="${L0}" y1="${Y(t)}" x2="${W - R0}" y2="${Y(t)}"/>` + Svg.text(L0 - 6, Y(t), String(t), '', 'end');
    for (let yr = 2019; yr <= 2027; yr++) s += Svg.text(X(yr + 0.5), H - B0 + 16, String(yr), '', 'middle');
    s += `<line class="axis" x1="${L0}" y1="${Y(0)}" x2="${W - R0}" y2="${Y(0)}"/>`;
    s += Svg.text(8, 6, { en: 'TB per module / drive', zh: '每模块 / 每盘 TB' }, '', 'start');
    const pts = a => a.map(p => `${X(p[0])},${Y(p[1])}`).join(' ');
    // standard SSD shipped + roadmap
    const ssd = [[2023.5, 61.44], [2024.9, 122.88], [2026.35, 245.76]];
    s += `<polyline fill="none" style="stroke:${SS}" stroke-width="2.2" points="${pts(ssd)}"/>`;
    s += `<polyline fill="none" style="stroke:${SS}" stroke-width="2" stroke-dasharray="5 4" points="${pts([[2026.35, 245.76], [2027.0, 512]])}"/>`;
    ssd.forEach(p => { s += `<rect x="${X(p[0]) - 4.5}" y="${Y(p[1]) - 4.5}" width="9" height="9" style="fill:${SS}"/>`; });
    s += `<rect x="${X(2027) - 4.5}" y="${Y(512) - 4.5}" width="9" height="9" style="fill:var(--panel);stroke:${SS}" stroke-width="2"/>`;
    // DFM shipped (confirmed dates) + 300 TB (date unconfirmed)
    const dfm = [[2019.7, 18.3], [2020.6, 24.7], [2020.9, 49], [2023.45, 75], [2024.9, 150]];
    s += `<polyline fill="none" style="stroke:${EP}" stroke-width="2.6" points="${pts(dfm)}"/>`;
    s += `<polyline fill="none" style="stroke:${EP}" stroke-width="2.2" stroke-dasharray="5 4" points="${pts([[2024.9, 150], [2025.8, 300]])}"/>`;
    dfm.forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" style="fill:${EP}"/>`; });
    s += `<circle cx="${X(2025.8)}" cy="${Y(300)}" r="4.5" style="fill:${EP}"/><circle cx="${X(2025.8)}" cy="${Y(300)}" r="9" fill="none" style="stroke:${EP}" stroke-width="1.5" stroke-dasharray="3 2"/>`;
    // DFM targets stated in March 2023
    [[2024.0, 150], [2026.0, 300]].forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" style="fill:var(--panel);stroke:${EP}" stroke-width="2"/>`; });
    // labels
    s += Svg.text(X(2019.7), Y(18.3) - 13, '18.3', 'vlabel', 'middle');
    s += Svg.text(X(2020.9), Y(49) - 13, '49', 'vlabel', 'middle');
    s += Svg.text(X(2023.45) - 6, Y(75) - 14, { en: '75 (//E)', zh: '75（//E）' }, 'vlabel', 'end');
    s += Svg.text(X(2024.9) + 8, Y(150) - 12, '150', 'vlabel', 'start');
    s += Svg.text(X(2024.0), Y(150) - 14, { en: 'target', zh: '目标' }, '', 'middle');
    s += Svg.text(X(2025.8) - 14, Y(300) - 4, { en: '300 (date unconfirmed)', zh: '300（日期未确认）' }, 'vlabel', 'end');
    s += Svg.text(X(2026.0) + 12, Y(300) + 2, { en: '2026 target', zh: '2026 目标' }, '', 'start');
    s += Svg.text(X(2023.5) + 4, Y(61.44) + 15, '61.44', '', 'start');
    s += Svg.text(X(2024.9) + 4, Y(122.88) + 15, '122.88', '', 'start');
    s += Svg.text(X(2026.35) + 8, Y(245.76) + 12, '245.76', '', 'start');
    s += Svg.text(X(2027) - 10, Y(512), { en: '512 (Sandisk roadmap)', zh: '512（Sandisk 路线图）' }, '', 'end');
    s += Svg.text(L0 + 10, Y(470), { en: 'Undated ambitions: 600 TB, then 1 PB+', zh: '尚无日期的目标：600 TB，之后 1 PB 以上' }, '', 'start');
    const k = (sym, col, en, zh) => `<span><b style="color:${col};font-weight:700">${sym}</b> ${T(en, zh)}</span>`;
    const legend = `<div class="legend">` +
      k('●', EP, 'DFM shipped', 'DFM 已出货') +
      k('◌', EP, 'DFM target set in Mar 2023', '2023 年 3 月设定的 DFM 目标') +
      k('◉', EP, '300 TB: in use by Aug 2026 per trade press; 2025 release date unconfirmed', '300 TB：据行业媒体，2026 年 8 月已在使用；2025 年发布的日期未确认') +
      k('■', SS, 'Largest standard SSD shipping', '已出货的最大标准 SSD') +
      k('□', SS, 'Standard-SSD roadmap', '标准 SSD 路线图') + `</div>`;
    return `<div class="figure"><div class="chart">${Svg.wrap(W, H, s)}${legend}</div><div class="caption">${T(
      'DFM capacity versus the largest standard SSD (TB). Data: atlas <code>data/ch26_dfm_capacity.csv</code> (Ch 26). Shipped and roadmap points are drawn differently; the 600 TB and 1 PB+ steps have no dates.',
      'DFM 容量与最大标准 SSD 对比（TB）。数据：图谱 <code>data/ch26_dfm_capacity.csv</code>（第 26 章）。已出货与路线图节点以不同样式绘制；600 TB 和 1 PB 以上两步尚无日期。')}</div></div>`;
  })();

  function directflashHTML() {
    return TB(
      `<p>Every SSD is a small computer: a controller chip, DRAM holding an address map, firmware running its own log and garbage collector (GC), and spare flash the host never sees. Put a log-structured OS like Purity on top and you run two of everything — two maps, two garbage collectors, two spare pools that cannot see each other (${G('eptech_logonlog', 'log-on-log')}). DirectFlash deletes the inner layer: a ${G('eptech_dfm', 'DirectFlash Module')} is raw NAND behind a thin controller with no address map of its own, and Purity runs one ${G('eptech_gftl', 'global FTL')} across all of them.</p>`,
      `<p>每块 SSD 都是一台小电脑：一颗控制器芯片、存放地址映射表的 DRAM、运行自身日志和垃圾回收（GC）的固件，以及主机永远看不到的备用闪存。在其上再放一个像 Purity 这样的日志结构操作系统，所有东西就都有了两份——两张映射表、两个垃圾回收器、两个彼此看不见的备用池（${G('eptech_logonlog', '日志叠日志')}）。DirectFlash 删掉了内层：${G('eptech_dfm', 'DirectFlash 模块')}是位于精简控制器之后、自身没有地址映射的原始 NAND，由 Purity 在所有模块之上运行一个${G('eptech_gftl', '全局 FTL')}。</p>`) +
      UI.figure(dfSvg, { en: 'A commodity-SSD array pays for a controller, a DRAM map, a garbage collector and spare flash in every drive — and again at array level. DirectFlash pays once. Redrawn from atlas Fig 26.2.', zh: '基于通用 SSD 的阵列要在每块盘里为控制器、DRAM 映射、垃圾回收器和备用闪存各付一次成本，在阵列层面再付一次；DirectFlash 只付一次。据图谱图 26.2 重绘。' }) +
      TB(
        `<p>Three worked numbers show what the stack costs:</p><ul>
<li><strong>Spare flash, paid twice.</strong> A drive built from 8 TiB of NAND (8.80 TB) and sold as 7.68 TB hides 1.12 TB, or 14.5% of user capacity, as ${G('eptech_op', 'over-provisioning')}. Sold as a 6.4 TB mixed-use drive, it hides 37%. The array keeps its own free space for segment cleaning on top.</li>
<li><strong>Write amplification multiplies</strong> ${UI.claim('illustrative')}. If array GC rewrites 1.5 bytes per host byte and the drive’s GC independently doubles that, NAND absorbs 3 bytes per host byte. QLC, with roughly a third of TLC’s endurance, cannot afford that.</li>
<li><strong>DRAM scales with capacity.</strong> A page-level FTL stores ~4 bytes per 4 KiB page: 1 GB of DRAM per TB. A 245 TB SSD mapped that finely would need ~245 GB on the drive, so the biggest QLC drives map 16 KiB units (~60 GB on a 245.76 TB drive) and pay a read-modify-write penalty on small writes.</li></ul>`,
        `<p>三组算例说明这种堆叠的代价：</p><ul>
<li><strong>备用闪存，付两次钱。</strong>一块由 8 TiB NAND（8.80 TB）构成、按 7.68 TB 出售的硬盘，把 1.12 TB（用户容量的 14.5%）作为${G('eptech_op', '预留空间')}隐藏起来；若作为 6.4 TB 混合用途硬盘出售，则隐藏 37%。阵列还要在此之上为段清理保留自己的空闲空间。</li>
<li><strong>写放大相乘</strong> ${UI.claim('illustrative')}。如果阵列 GC 每个主机字节要重写 1.5 字节，而硬盘 GC 又独立地将其翻倍，NAND 就要承受每主机字节 3 字节的写入。耐久度大约只有 TLC 三分之一的 QLC 承受不起。</li>
<li><strong>DRAM 随容量增长。</strong>页级 FTL 每个 4 KiB 页存储约 4 字节，即每 TB 需要 1 GB DRAM。一块以如此精细粒度映射的 245 TB SSD 需要约 245 GB 盘载 DRAM，因此最大的 QLC 硬盘改用 16 KiB 映射单元（245.76 TB 硬盘上约 60 GB），代价是小写入时的读-改-写开销。</li></ul>`) +
      UI.callout('bridge',
        `<p><strong>Moving the memory controller on-die.</strong> x86 CPUs reached DRAM through a northbridge chip until AMD (2003) and Intel (2008) pulled the memory controller onto the die; latency fell and the CPU could schedule DRAM banks knowing its own request stream. DirectFlash absorbs the “flash northbridge” inside every SSD into the array CPU — and pays the same price: as an on-die controller ties CPUs to DRAM generations, DirectFlash ties Purity releases to NAND generations, each of which must be characterised in software.</p>
<p><strong>IDM versus fabless.</strong> The SSD makers (Samsung, SK hynix/Solidigm, Micron, Kioxia, Sandisk) are IDMs: own fab, own controller, firmware tuned with privileged process data. Everpure behaves like a fabless system house: it buys the “wafer” (raw NAND, from Micron and Kioxia), designs the module, differentiates in software and skips the SSD maker’s controller, DRAM and firmware margin. Upside: several suppliers qualified on one design, faster iteration, capital-light scale. Downside: no process insight, dependence on suppliers that also sell competing finished drives, and weaker allocation leverage in a shortage. The hyperscaler licence goes one step further, towards Arm: the customer buys its own NAND.</p>`,
        `<p><strong>把内存控制器搬到片上。</strong>直到 AMD（2003）和 Intel（2008）把内存控制器集成到 CPU 裸片上之前，x86 CPU 都要通过北桥芯片访问 DRAM；集成之后延迟下降，CPU 也能根据自身请求流来调度 DRAM bank。DirectFlash 把每块 SSD 内部的“闪存北桥”并入阵列 CPU——代价也一样：正如片上控制器把 CPU 与 DRAM 世代绑定，DirectFlash 把 Purity 版本与 NAND 世代绑定，每一代都必须在软件中完成特性表征。</p>
<p><strong>IDM 与 fabless。</strong>SSD 制造商（Samsung、SK hynix/Solidigm、Micron、Kioxia、Sandisk）都是 IDM：自有晶圆厂、自研控制器，并利用独占的工艺数据调校固件。Everpure 的做法类似 fabless 系统厂商：购买“晶圆”（原始 NAND，来自 Micron 和 Kioxia），设计模块，在软件上做差异化，省掉 SSD 厂商在控制器、DRAM 和固件上的利润。优势：同一设计可认证多家供应商，迭代更快，规模扩张资本占用轻。劣势：缺乏工艺洞察，依赖同时销售竞争性成品硬盘的供应商，短缺时争取配额的议价能力较弱。超大规模厂商授权则更进一步，接近 Arm 模式：客户自己购买 NAND。</p>`) +
      TB(
        `<p><strong>What owning the FTL buys.</strong> <em>Density:</em> with no per-drive DRAM map, module capacity is limited by NAND packages and power, not controller memory. <em>Endurance:</em> one GC that knows which data is cold can group data by lifetime so whole blocks die together, which makes low-endurance QLC usable for primary storage. <em>Failure behaviour:</em> Purity sees per-block health, so it can evacuate a degrading module before it fails instead of rebuilding afterwards. <em>Consistency:</em> one scheduler can defer GC around host I/O instead of letting each drive fire on its own schedule.</p>`,
        `<p><strong>掌控 FTL 带来什么。</strong><em>密度：</em>没有每盘 DRAM 映射表，模块容量受限于 NAND 封装和功耗，而非控制器内存。<em>耐久度：</em>只有一个知道哪些数据是冷数据的 GC，就能按生命周期对数据分组，让整块数据一起失效，从而使低耐久度的 QLC 可用于主存储。<em>故障行为：</em>Purity 能看到每个块的健康状况，因此可以在模块失效之前把正在劣化的模块迁空，而不是事后重建。<em>一致性：</em>统一的调度器可以避开主机 I/O 推迟 GC，而不是让每块盘按自己的节奏触发。</p>`) +
      `<div id="${id('calc')}"></div>` +
      `<div class="prosCons"><div class="pros"><h4>${T('Where DirectFlash wins', 'DirectFlash 的优势')}</h4>` +
      TB('<ul><li>No map DRAM, duplicate spare flash or second GC in the bill of materials</li><li>Modules have stayed bigger than the largest standard SSD at each step (chart below)</li><li>Per-block visibility: evacuate before failure, schedule GC around host I/O</li><li>Hyperscalers licensed it rather than built it: Meta, then a second top-five hyperscaler</li></ul>',
        '<ul><li>物料清单中没有映射 DRAM、重复的备用闪存和第二个 GC</li><li>每个阶段模块容量都大于最大标准 SSD（见下图）</li><li>块级可见性：失效前迁空，围绕主机 I/O 调度 GC</li><li>超大规模厂商选择授权而非自建：先是 Meta，后有第二家前五大超大规模厂商</li></ul>') +
      `</div><div class="cons"><h4>${T('Steelman the counter-case', '反方最强论证（steelman）')}</h4>` +
      TB(`<ul><li><strong>${G('eptech_fdp', 'FDP')} closes much of the gap without lock-in.</strong> Hosts tag writes so standard, multi-sourced drives keep lifetimes apart; Samsung reported FDP cut device write amplification in Meta’s CacheLib from ~1.3 to ~1.0. ZNS (2020) removes drive GC altogether. Meta deploys standard QLC SSDs alongside DFMs.</li><li><strong>R&amp;D scale.</strong> Each NAND IDM funds controller and firmware teams from a far larger SSD business, with process data first.</li><li><strong>Single-design risk.</strong> One module design and one FTL serve FlashArray, FlashBlade and two hyperscalers, so a latent bug or NAND defect is correlated across the base; every new die is characterised without fab data. DirectFlash concentrates firmware risk in Everpure’s code rather than eliminating it (in 2019 HPE warned some SAS SSDs would fail at exactly 32,768 power-on hours without a firmware fix).</li><li><strong>Not the only module owner.</strong> IBM designs its own FlashCore Modules — but keeps an in-module FTL and adds compute (compression, encryption, threat detection). And Everpure itself uses commercial SSDs in FlashArray//ST and EXA’s data nodes: DirectFlash is a per-product choice, not a dogma.</li></ul>`,
        `<ul><li><strong>${G('eptech_fdp', 'FDP')} 在不锁定厂商的情况下弥合了大部分差距。</strong>主机为写入打标签，让标准、多来源的硬盘把不同生命周期的数据分开；Samsung 报告称 FDP 把 Meta CacheLib 中的硬盘写放大从约 1.3 降至约 1.0。ZNS（2020）则彻底去掉了硬盘 GC。Meta 也在 DFM 之外同时部署标准 QLC SSD。</li><li><strong>研发规模。</strong>每家 NAND IDM 都以大得多的 SSD 业务供养控制器和固件团队，并且最先拿到工艺数据。</li><li><strong>单一设计风险。</strong>一套模块设计和一个 FTL 同时服务 FlashArray、FlashBlade 和两家超大规模厂商，潜在缺陷或某代 NAND 的瑕疵会在整个装机基础中相关传导；每款新裸片都要在没有晶圆厂数据的情况下完成特性表征。DirectFlash 并未消除固件风险，而是把它集中到了 Everpure 自己的代码里（2019 年 HPE 曾警告，某些 SAS SSD 若不更新固件，将在恰好 32,768 个通电小时时失效）。</li><li><strong>并非唯一自研模块的厂商。</strong>IBM 自研 FlashCore 模块——但保留了模块内 FTL 并增加算力（压缩、加密、威胁检测）。Everpure 自己也在 FlashArray//ST 和 EXA 数据节点中使用商用 SSD：DirectFlash 是按产品做出的选择，而非教条。</li></ul>`) +
      `</div></div>` +
      dfmChart +
      TB(
        `<p>The 75 TB QLC DFM launched with FlashArray//E in 2023. In March 2023 Pure Storage set targets of 150 TB in 2024 and 300 TB in 2026; the 150 TB module was announced in September 2024 for year-end availability. For 300 TB, Everpure’s FY2026 10-K reportedly says the module was released in 2025, ahead of target — the atlas saw that only in a search summary, so treat the date as unconfirmed — and trade press described modules “up to 300 TB” in August 2026. The commodity side is closing in: Micron’s 245.76 TB drive shipped in May 2026, Sandisk has announced 256 TB and shows 512 TB on its 2027 roadmap, and Meta plans QLC drives up to 512 TB.</p>`,
        `<p>75 TB QLC DFM 于 2023 年随 FlashArray//E 推出。2023 年 3 月，Pure Storage 设定了 2024 年 150 TB、2026 年 300 TB 的目标；150 TB 模块于 2024 年 9 月发布，并于年底前供货。关于 300 TB：据称 Everpure 的 FY2026 10-K 表示该模块已于 2025 年发布、早于目标——但图谱仅在搜索摘要中看到这一说法，因此该日期应视为未确认；行业媒体在 2026 年 8 月称模块“最高 300 TB”。通用产品阵营正在逼近：Micron 的 245.76 TB 硬盘于 2026 年 5 月出货，Sandisk 已宣布 256 TB 并在其 2027 年路线图上列出 512 TB，Meta 也计划采用最高 512 TB 的 QLC 硬盘。</p>`) +
      UI.callout('caution',
        `<p>Don’t say “DFMs are just big SSDs” — they have no drive FTL; that is the entire point. Don’t say “Everpure makes its own flash” — it designs modules and software; Micron and Kioxia make the NAND. And don’t quote “up to 75% less power than disk” as a fact: it is a vendor claim, sensitive to the baseline.</p>`,
        `<p>不要说“DFM 不过是大容量 SSD”——它们没有盘级 FTL，这正是关键所在。不要说“Everpure 自己造闪存”——它设计模块和软件，NAND 由 Micron 和 Kioxia 制造。也不要把“比磁盘最多节省 75% 功耗”当作事实引用：那是厂商说法，对比较基线很敏感。</p>`) +
      UI.callout('why',
        `<p>DirectFlash is the technical root of three things investors pay Everpure for: product gross margin (which a lower bill of materials supports but does not protect — non-GAAP product gross margin fell to 66.2% in Q2 FY27 from a royalty-flattered 72.9% in Q3 FY26 as NAND costs rose), the hyperscaler licensing business, and the power-and-density pitch to replace disk in power-constrained AI datacentres. If FDP gives commodity SSDs most of the benefit, or a hyperscaler builds its own equivalent, all three weaken together. Exposure also cuts both ways: Everpure buys NAND for its enterprise arrays, but not for hyperscaler licences.</p>`,
        `<p>DirectFlash 是投资者为 Everpure 买单的三件事的技术根基：产品毛利率（较低的物料成本对其有支撑，但并不能保护它——随着 NAND 成本上升，非 GAAP 产品毛利率从 Q3 FY26 受特许权使用费抬高的 72.9% 降至 Q2 FY27 的 66.2%）、超大规模厂商授权业务，以及在电力受限的 AI 数据中心中以功耗和密度优势取代磁盘的卖点。如果 FDP 让通用 SSD 获得大部分同等收益，或某家超大规模厂商自建了同类方案，这三者会一起被削弱。风险敞口也是双向的：Everpure 为企业级阵列采购 NAND，但不为超大规模厂商授权业务采购。</p>`);
  }

  const fmtW = w => (w >= 1000 ? Fmt.sig(w / 1000, 3) + ' kW' : Fmt.num(w, 0) + ' W');
  const calcCfg = {
    title: { en: 'What a commodity-SSD design spends that DirectFlash avoids', zh: '通用 SSD 设计多花、而 DirectFlash 省掉的成本' },
    inputs: [
      { id: 'raw', label: { en: 'Array raw capacity', zh: '阵列原始容量' }, min: 1, max: 100, step: 1, value: 10, unit: 'PB', fmt: v => Fmt.num(v, 0),
        help: { en: 'Sum of the drives’ advertised capacity, before RAID and data reduction. Hidden spare flash sits below this number.', zh: '各盘标称容量之和，未计 RAID 与数据缩减。隐藏的备用闪存不在此数之内。' } },
      { id: 'iu', label: { en: 'SSD mapping unit', zh: 'SSD 映射单元' }, value: 4,
        options: [{ value: 4, label: { en: '4 KiB (~1 GB DRAM per TB)', zh: '4 KiB（每 TB 约 1 GB DRAM）' } }, { value: 16, label: { en: '16 KiB (~0.25 GB per TB; big QLC drives)', zh: '16 KiB（每 TB 约 0.25 GB；大容量 QLC 盘）' } }],
        help: { en: 'Bigger units shrink the map but penalise small writes.', zh: '映射单元越大，映射表越小，但小写入越吃亏。' } },
      { id: 'op', label: { en: 'Spare flash hidden in each SSD', zh: '每块 SSD 隐藏的备用闪存' }, value: 14.5,
        options: [{ value: 7, label: { en: '~7% (client-class)', zh: '约 7%（消费级）' } }, { value: 14.5, label: { en: '14.5% (read-intensive enterprise)', zh: '14.5%（读密集型企业级）' } }, { value: 37, label: { en: '37% (mixed-use enterprise)', zh: '37%（混合用途企业级）' } }] },
      { id: 'draw', label: { en: 'SSD power as share of its 25 W max', zh: 'SSD 功耗占其 25 W 上限的比例' }, min: 40, max: 100, step: 5, value: 100, unit: '%', fmt: v => Fmt.num(v, 0),
        help: { en: 'Your assumption. The atlas has only the SSD’s maximum rating and the DFM’s “under 10 W”; slide down to see how much of the gap is the like-for-unlike comparison.', zh: '这是你的假设。图谱只有 SSD 的最大额定功耗和 DFM“低于 10 W”的数据；向左拖动可看出差距中有多少来自口径不一致。' } },
    ],
    presets: [
      { label: { en: 'Atlas example: 10 PB', zh: '图谱算例：10 PB' }, values: { raw: 10, iu: 4, op: 14.5, draw: 100 } },
      { label: { en: 'Big QLC SSDs, 50 PB', zh: '大容量 QLC SSD，50 PB' }, values: { raw: 50, iu: 16, op: 14.5, draw: 100 } },
      { label: { en: 'Skeptic’s case', zh: '质疑者情形' }, values: { raw: 10, iu: 16, op: 7, draw: 60 } },
    ],
    compute(v) {
      const rawTB = v.raw * 1000, gbPerTB = 4 / v.iu, dramGB = rawTB * gbPerTB, usd = Fmt.usd(dramGB * 14.5);
      const hiddenGB = rawTB * v.op / 100 * 1000;
      const nSSD = Math.ceil(rawTB / 61.44), nDFM = Math.ceil(rawTB / 75), share = v.draw / 100;
      const wSSD = nSSD * 25 * share, wDFM = nDFM * 10, tbSSD = 25 * share / 61.44, tbDFM = 10 / 75, gap = wSSD / wDFM;
      const waf = { 7: '~7.8', 14.5: '~4.1', 37: '~2.1' }[v.op] || '—';
      const ivEn = v.iu === 16
        ? '<p><strong>Coarser mapping cuts the DRAM 4× but adds a small-write penalty:</strong> a 4 KiB write to a 16 KiB unit forces a read-modify-write of the whole unit, 4× the NAND writes before GC adds its own. That is why big QLC drives suit large sequential data (objects, AI datasets, checkpoints) or sit behind a write-coalescing buffer.</p>'
        : '<p><strong>Fine mapping keeps small random writes cheap,</strong> but at ~1 GB per TB it becomes unaffordable on very large drives: a 245 TB SSD mapped at 4 KiB would need ~245 GB of on-drive DRAM, so the largest drives coarsen to 16 KiB. Try the other option.</p>';
      const ivZh = v.iu === 16
        ? '<p><strong>更粗的映射把 DRAM 减少到 1/4，但带来小写入代价：</strong>对 16 KiB 单元的一次 4 KiB 写入会触发整个单元的读-改-写，在 GC 之前就产生 4 倍的 NAND 写入。因此大容量 QLC 盘适合大块顺序数据（对象、AI 数据集、检查点），或者放在写合并缓冲之后。</p>'
        : '<p><strong>精细映射让小块随机写入保持低成本，</strong>但每 TB 约 1 GB 的 DRAM 在超大容量盘上难以承受：以 4 KiB 映射的 245 TB SSD 需要约 245 GB 盘载 DRAM，所以最大的硬盘改用 16 KiB。可以切换另一选项试试。</p>';
      const tbs = Fmt.num(tbSSD, 2), tbd = Fmt.num(tbDFM, 2), g = Fmt.num(gap, 1);
      return {
        outputs: [
          { label: { en: 'SSD DRAM for flash maps', zh: 'SSD 内用于闪存映射的 DRAM' }, value: Fmt.bytes(dramGB), tone: 'bad',
            sub: T(`≈ ${usd} at ~$14.5/GB (2026 server DRAM)`, `按约 $14.5/GB（2026 年服务器 DRAM）计约 ${usd}`) },
          { label: { en: 'Spare flash hidden inside SSDs', zh: 'SSD 内隐藏的备用闪存' }, value: Fmt.bytes(hiddenGB), tone: 'bad',
            sub: T('duplicated by the array’s own reserve', '与阵列自身预留重复') },
          { label: { en: 'Media power: SSDs vs DFMs', zh: '介质功耗：SSD 对 DFM' }, value: `${fmtW(wSSD)} vs ≤ ${fmtW(wDFM)}`, tone: 'accent',
            sub: T(`${nSSD} × 61.44 TB SSDs vs ${nDFM} × 75 TB DFMs`, `${nSSD} 块 61.44 TB SSD 对 ${nDFM} 个 75 TB DFM`) },
          { label: { en: 'Power per TB', zh: '每 TB 功耗' }, value: `${tbs} vs ${tbd} W`, tone: gap > 2 ? 'good' : 'accent',
            sub: T(`${g}× gap on vendor figures`, `按厂商数据差距 ${g} 倍`) },
        ],
        chart: Charts.bar({ horizontal: true, max: 0.5, labelWidth: 190, fmt: x => Fmt.num(x, 2), title: { en: 'Media power, W per TB', zh: '介质功耗，W/TB' },
          categories: [{ en: '61.44 TB SSD (your %)', zh: '61.44 TB SSD（按你的比例）' }, { en: '75 TB DFM (<10 W)', zh: '75 TB DFM（<10 W）' }],
          series: [{ name: { en: 'Commodity SSD', zh: '通用 SSD' }, values: [tbSSD, NaN], color: 'var(--c-hpe)' }, { name: { en: 'DirectFlash Module', zh: 'DirectFlash 模块' }, values: [NaN, tbDFM], color: 'var(--c-everpure)' }] }),
        explain: TB(
          `<p><strong>The arithmetic, live</strong> ${UI.claim('illustrative')}</p>
<div class="formula">Drive DRAM   = ${Fmt.num(rawTB, 0)} TB × ${gbPerTB} GB/TB = ${Fmt.bytes(dramGB)}  (≈ ${usd})
Hidden spare = ${Fmt.num(rawTB, 0)} TB × ${v.op}% = ${Fmt.bytes(hiddenGB)}
Media power  = ${nSSD} × 25 W × ${v.draw}% = ${fmtW(wSSD)}  vs  ${nDFM} × &lt;10 W = ≤ ${fmtW(wDFM)}</div>
<p><strong>What DirectFlash actually avoids.</strong> Not all of this. Purity still keeps its map in controller DRAM and its own pool of spare flash — sizes not published — but it keeps <em>one</em> of each for the whole array instead of one per drive plus another at array level. The saving is the duplicated layer, which public data cannot size precisely.</p>
<p><strong>Spare flash buys endurance.</strong> In the atlas’s illustrative random-write model, drive write amplification at ${v.op}% OP is ${waf}. Put an array’s own GC on top and the two multiply (log-on-log).</p>
${ivEn}
<p><strong>Read the power line with care.</strong> It sets the DFM’s typical draw (Everpure’s CTO: under 10 W) against the SSD’s 25 W maximum rating, which flatters the DFM; at ${v.draw}% of the SSD maximum the gap is ${g}×. Media is also only part of system power, so NetApp’s rebuttal — compare whole systems — is fair. Everpure’s system-level claim (HDD and 15.36 TB-SSD systems need 2.4× the power of its 75 TB-DFM system and 4.8× that of its 150 TB-DFM system) is a vendor claim, and these are 2023-vintage drives.</p>
<p><strong>For a buyer or a deal model:</strong> at ${v.raw} PB the duplicated drive DRAM alone is worth about ${usd} at 2026 DRAM prices. As FDP spreads, the argument may shift from “lower write amplification” to “less DRAM and spare flash per TB” — which matters more as drives grow and DRAM stays expensive.</p>`,
          `<p><strong>实时算式</strong> ${UI.claim('illustrative')}</p>
<div class="formula">盘载 DRAM  = ${Fmt.num(rawTB, 0)} TB × ${gbPerTB} GB/TB = ${Fmt.bytes(dramGB)}（约 ${usd}）
隐藏备用   = ${Fmt.num(rawTB, 0)} TB × ${v.op}% = ${Fmt.bytes(hiddenGB)}
介质功耗   = ${nSSD} × 25 W × ${v.draw}% = ${fmtW(wSSD)}  对  ${nDFM} × &lt;10 W = ≤ ${fmtW(wDFM)}</div>
<p><strong>DirectFlash 实际省掉的是什么。</strong>并非全部。Purity 仍要在控制器 DRAM 中保存映射，也有自己的备用闪存池——规模未公开——但整个阵列只保留<em>一份</em>，而不是每块盘一份、阵列层面再一份。节省的是重复的那一层，公开数据无法精确量化。</p>
<p><strong>备用闪存换来耐久度。</strong>按图谱的示意性随机写入模型，${v.op}% OP 下硬盘写放大为 ${waf}。再叠加阵列自身的 GC，两者相乘（日志叠日志）。</p>
${ivZh}
<p><strong>功耗这一行要谨慎解读。</strong>它把 DFM 的典型功耗（Everpure CTO：低于 10 W）与 SSD 25 W 的最大额定功耗相比，对 DFM 有所美化；按 SSD 上限的 ${v.draw}% 计算，差距为 ${g} 倍。介质也只是系统功耗的一部分，所以 NetApp 的反驳——应比较整个系统——是公允的。Everpure 的系统级说法（HDD 和 15.36 TB SSD 系统所需功耗是其 75 TB DFM 系统的 2.4 倍、150 TB DFM 系统的 4.8 倍）属于厂商说法，而且这些都是 2023 年的硬盘。</p>
<p><strong>对买方或交易模型而言：</strong>在 ${v.raw} PB 规模下，仅重复的盘载 DRAM 按 2026 年价格就值约 ${usd}。随着 FDP 普及，论点可能从“更低的写放大”转向“每 TB 更少的 DRAM 和备用闪存”——硬盘越大、DRAM 越贵，这一点就越重要。</p>`),
      };
    },
  };

  // =====================================================================================
  // 4. LINEUP
  // =====================================================================================
  const lineupSvg = Svg.wrap(660, 262,
    Svg.text(16, 14, { en: '← performance tier', zh: '← 性能层' }, 'note', 'start') +
    Svg.text(644, 14, { en: 'capacity tier, lowest $/TB →', zh: '容量层，$/TB 最低 →' }, 'note', 'end') +
    Svg.group(8, 28, 644, 106, { en: 'FlashArray · Purity//FA · dual-controller, scale-up, block-first', zh: 'FlashArray · Purity//FA · 双控制器、纵向扩展、块存储优先' }) +
    Svg.box(id('l-st'), 20, 56, 112, 62, 'FlashArray//ST', { kind: 'memory', sub: { en: 'commercial SSDs', zh: '商用 SSD' } }) +
    Svg.box(id('l-xl'), 146, 56, 112, 62, 'FlashArray//XL', { kind: 'compute', sub: { en: 'TLC DFMs', zh: 'TLC DFM' } }) +
    Svg.box(id('l-x'), 272, 56, 112, 62, 'FlashArray//X', { kind: 'compute', sub: { en: 'TLC DFMs', zh: 'TLC DFM' } }) +
    Svg.box(id('l-c'), 398, 56, 112, 62, 'FlashArray//C', { kind: 'media', sub: { en: 'QLC DFMs', zh: 'QLC DFM' } }) +
    Svg.box(id('l-e'), 524, 56, 112, 62, 'FlashArray//E', { kind: 'media', sub: { en: 'QLC, ~1 PB entry', zh: 'QLC，入门约 1 PB' } }) +
    Svg.group(8, 146, 644, 106, { en: 'FlashBlade · Purity//FB · scale-out file and object', zh: 'FlashBlade · Purity//FB · 横向扩展文件与对象' }) +
    Svg.box(id('l-exa'), 20, 174, 238, 62, 'FlashBlade//EXA', { kind: 'memory', sub: { en: 'DFM metadata + 3rd-party data nodes', zh: 'DFM 元数据 + 第三方数据节点' } }) +
    Svg.box(id('l-s'), 272, 174, 112, 62, 'FlashBlade//S', { kind: 'compute', sub: { en: 'QLC DFMs', zh: 'QLC DFM' } }) +
    Svg.box(id('l-fe'), 398, 174, 112, 62, 'FlashBlade//E', { kind: 'media', sub: { en: 'QLC DFMs', zh: 'QLC DFM' } })
  );

  const F = (en, zh) => ({ en, zh });
  const models = {
    fa: [
      { key: 'xl', name: 'FlashArray//XL', tag: F('R5 and XL190 · the big-controller variant', 'R5 与 XL190 · 大控制器版本'),
        work: F('Consolidated tier-0/1 databases, large virtualisation estates', '整合的 tier-0/1 数据库、大型虚拟化环境'),
        media: F('TLC DFMs; NVRAM lives on the modules', 'TLC DFM；NVRAM 位于模块上'),
        tier: F('Top of scale-up block: up to 7.4 PB effective, 45 GB/s large-block (512 KB) read (R5 datasheet)', '纵向扩展块存储的顶端：有效容量最高 7.4 PB，大块（512 KB）读取 45 GB/s（R5 数据表）'),
        meets: F('Dell PowerMax, Hitachi VSP, NetApp high-end AFF/ASA', 'Dell PowerMax、Hitachi VSP、NetApp 高端 AFF/ASA'),
        know: F('The XL190 (GA January 2026) adds <em>Purity Turbo</em>, which lets the secondary controller serve reads — a notable change for a design in which one controller processes I/O.', '2026 年 1 月 GA 的 XL190 新增 <em>Purity Turbo</em>，允许备用控制器服务读请求——对于由一个控制器处理 I/O 的设计而言，这是一个值得注意的变化。') },
      { key: 'x', name: 'FlashArray//X', tag: F('R5 (September 2025) · the mainstream workhorse', 'R5（2025 年 9 月）· 主力机型'),
        work: F('Mainstream tier-1 block and file: VMs, databases, VDI', '主流 tier-1 块和文件：虚拟机、数据库、VDI'),
        media: F('TLC DFMs', 'TLC DFM'),
        tier: F('Sub-millisecond performance, midrange to upper midrange', '亚毫秒级性能，中端到中高端'),
        meets: F('Dell PowerStore, NetApp AFF/ASA, HPE Alletra MP', 'Dell PowerStore、NetApp AFF/ASA、HPE Alletra MP'),
        know: F('//X and //C share controllers. In R5 both moved to Intel Emerald Rapids; Pure reported //X about 30% faster than R4, and the default 3RU chassis grew to 28 drive slots.', '//X 与 //C 共用控制器。R5 中两者都迁移到 Intel Emerald Rapids；Pure 公布 //X 比 R4 快约 30%，默认 3RU 机箱的驱动器槽位增至 28 个。') },
      { key: 'st', name: 'FlashArray//ST', tag: F('June 2025 · the deliberate exception', '2025 年 6 月 · 刻意为之的例外'),
        work: F('In-memory databases, large OLTP, logging', '内存数据库、大型 OLTP、日志'),
        media: F('Commercial PCIe SSDs, not DFMs; no data reduction', '商用 PCIe SSD 而非 DFM；无数据缩减'),
        tier: F('Latency and IOPS-density specialist; block only', '延迟与 IOPS 密度专精型；仅块存储'),
        meets: F('Server-local NVMe; high-end PowerMax/VSP', '服务器本地 NVMe；高端 PowerMax/VSP'),
        know: F(`It turns off deduplication, compression and synchronous replication to shorten the I/O path; Everpure claims more than 10 million IOPS per 5RU ${UI.claim('vendor')}.`, `它关闭重复数据删除、压缩和同步复制以缩短 I/O 路径；Everpure 声称每 5RU 超过 1,000 万 IOPS ${UI.claim('vendor')}。`) },
      { key: 'c', name: 'FlashArray//C', tag: F('R5 · the QLC capacity tier, since September 2019', 'R5 · QLC 容量层，2019 年 9 月推出'),
        work: F('Tier-2 consolidation, dev/test, VM capacity, backup', 'Tier-2 整合、开发/测试、虚拟机容量、备份'),
        media: F('QLC DFMs', 'QLC DFM'),
        tier: F('Capacity block and file at millisecond-class latency', '容量型块与文件，毫秒级延迟'),
        meets: F('NetApp AFF C-Series, Dell PowerStore, hybrid arrays', 'NetApp AFF C-Series、Dell PowerStore、混合阵列'),
        know: F('Same controllers as //X; Pure reported R5 //C about 40% faster than R4. QLC’s low endurance is workable because Purity’s single garbage collector groups data by lifetime.', '与 //X 控制器相同；Pure 公布 R5 //C 比 R4 快约 40%。QLC 耐久度虽低，但由于 Purity 只有一个按生命周期归组数据的垃圾回收器，仍然可用。') },
      { key: 'e', name: 'FlashArray//E', tag: F('June 2023 · the disk-replacement tier', '2023 年 6 月 · 替代磁盘的层级'),
        work: F('Disk replacement, backup and secondary copies', '替代磁盘、备份与二级副本'),
        media: F('QLC DFMs (75 TB and up)', 'QLC DFM（75 TB 及以上）'),
        tier: F('Lowest $/TB FlashArray; entry size about 1 PB', '$/TB 最低的 FlashArray；入门容量约 1 PB'),
        meets: F('Hybrid and HDD arrays', '混合阵列与 HDD 阵列'),
        know: F('Launched with the 75 TB QLC DFM. The pitch is power, footprint and flash reliability for “cold” data; disk still wins on raw $/TB.', '随 75 TB QLC DFM 一同推出。卖点是为“冷”数据提供功耗、占地和闪存可靠性优势；在原始 $/TB 上磁盘仍然占优。') },
    ],
    fb: [
      { key: 's', name: 'FlashBlade//S', tag: F('S100 / S200 / S500, R2 · performance tier and AI workhorse', 'S100 / S200 / S500，R2 · 性能层与 AI 主力'),
        work: F('Analytics, EDA, rapid restore, AI training and inference on DGX SuperPOD', '分析、EDA、快速恢复，以及基于 DGX SuperPOD 的 AI 训练与推理'),
        media: F('QLC DFMs; per-blade compute separated from DFM capacity in a 5U chassis', 'QLC DFM；5U 机箱内每块刀片的计算与 DFM 容量分离'),
        tier: F('Scale-out file and object, performance tier', '横向扩展文件与对象的性能层'),
        meets: F('Dell PowerScale, NetApp ONTAP NAS, VAST', 'Dell PowerScale、NetApp ONTAP NAS、VAST'),
        know: F('It holds the NVIDIA badges: DGX SuperPOD certification for //S500 over Ethernet (November 2024), plus NVIDIA-Certified Storage and NCP high-performance-storage certification (March 2025). It is <em>not</em> shared-everything: Everpure calls Purity//FB “partitioned-writer” — each blade owns a slice of the namespace while Purity manages flash globally.', '它持有 NVIDIA 认证：//S500 基于以太网的 DGX SuperPOD 认证（2024 年 11 月），以及 NVIDIA-Certified Storage 和 NCP 高性能存储认证（2025 年 3 月）。它<em>不是</em>全共享架构：Everpure 称 Purity//FB 为“分区写入者”（partitioned-writer）——每块刀片拥有命名空间的一部分，由 Purity 全局管理闪存。') },
      { key: 'e', name: 'FlashBlade//E', tag: F('March 2023 · the capacity tier', '2023 年 3 月 · 容量层'),
        work: F('Data lakes, archives, backup repositories', '数据湖、归档、备份存储库'),
        media: F('QLC DFMs; storage-only chassis behind a control chassis', 'QLC DFM；控制机箱后挂纯存储机箱'),
        tier: F('Capacity file and object', '容量型文件与对象'),
        meets: F('Dell PowerScale archive tiers, HDD object (Cloudian, Scality), Qumulo', 'Dell PowerScale 归档层、HDD 对象存储（Cloudian、Scality）、Qumulo'),
        know: F(`CPUs live only in the control chassis, which lowers $/TB for cold unstructured data. In September 2026 Everpure made Purity DeepReduce always-on, expecting a median 2:1 global reduction on //E and //S200 R2 ${UI.claim('company')}.`, `CPU 只在控制机箱中，从而降低冷非结构化数据的 $/TB。2026 年 9 月，Everpure 将 Purity DeepReduce 改为始终开启，预计在 //E 和 //S200 R2 上实现中位数 2:1 的全局缩减 ${UI.claim('company')}。`) },
      { key: 'exa', name: 'FlashBlade//EXA', tag: F('Announced March 2025, GA June 2025 · AI and HPC scale', '2025 年 3 月发布，2025 年 6 月 GA · AI 与 HPC 规模'),
        work: F('GPU clusters, neoclouds, HPC: checkpoints, training reads, KV cache', 'GPU 集群、新兴 GPU 云（neocloud）、HPC：检查点、训练读取、KV 缓存'),
        media: F('DFM metadata blades plus third-party NVMe data nodes', 'DFM 元数据刀片加第三方 NVMe 数据节点'),
        tier: F('Multi-TB/s single namespace', '多 TB/s 单一命名空间'),
        meets: F('VAST, WEKA, DDN EXAScaler, IBM Storage Scale', 'VAST、WEKA、DDN EXAScaler、IBM Storage Scale'),
        know: F('The only FlashBlade that adds third-party hardware. Walk through how it works in the next subsection.', '唯一引入第三方硬件的 FlashBlade。其工作原理见下一小节的分步演示。') },
    ],
  };

  function card(m) {
    const fields = [[F('Target workloads', '目标工作负载'), m.work], [F('Media', '介质'), m.media], [F('Tier', '层级定位'), m.tier], [F('Usually meets', '最常遇到的对手'), m.meets]];
    return `<div class="big">${m.name}</div><div class="small" style="margin-bottom:10px">${TX(m.tag)}</div>` +
      `<div class="grid c2">${fields.map(([l, v]) => `<div><div class="lbl">${TX(l)}</div><div>${TX(v)}</div></div>`).join('')}</div>` +
      `<div style="margin-top:12px">${TB('<p><strong>Know this:</strong> ' + m.know.en + '</p>', '<p><strong>要点：</strong>' + m.know.zh + '</p>')}</div>`;
  }

  const rivalsTable = UI.table(
    [F('Line', '产品线'), F('Everpure’s best argument', 'Everpure 的最佳论点'), F('Where a rival genuinely wins', '对手真正占优之处'), F('Rival', '对手')],
    [
      ['FlashArray//XL', F('In-place controller upgrades, high reduction, operational simplicity', '原地升级控制器、高缩减率、运维简单'), F('Mainframe (FICON) attachment and decades of multi-site replication practice; FlashArray has no mainframe answer', '大型机（FICON）连接与数十年的多站点复制实践；FlashArray 没有大型机方案'), 'Dell PowerMax, Hitachi VSP, IBM DS8000'],
      ['FlashArray//X, //C', F('DFM density, shared controllers, block + file + S3 on one OS', 'DFM 密度、共用控制器、一个操作系统支持块 + 文件 + S3'), F('NAS depth and installed base (ONTAP replication, caching, multiprotocol); FlashArray file services are younger', 'NAS 深度与装机基础（ONTAP 复制、缓存、多协议）；FlashArray 文件服务更年轻'), 'NetApp'],
      ['FlashArray//ST', F('Microsecond-class latency with array-grade availability', '微秒级延迟加阵列级可用性'), F('Server-local NVMe with database-native replication beats any networked array on latency and cost for one application', '对单一应用而言，服务器本地 NVMe 加数据库原生复制在延迟和成本上胜过任何网络化阵列'), F('DIY / HCI', '自建 / HCI')],
      ['//E, FlashBlade//E', F('Power, footprint and flash reliability for “cold” data', '为“冷”数据提供功耗、占地和闪存可靠性优势'), F('Raw $/TB', '原始 $/TB'), F('HDD object and hybrid arrays', 'HDD 对象存储与混合阵列')],
      ['FlashBlade//S', F('SuperPOD-certified scale-out file/object with Evergreen', '通过 SuperPOD 认证的横向扩展文件/对象存储，配合 Evergreen'), F('PowerScale’s installed base and mixed flash/HDD tiers in one cluster; VAST’s global similarity reduction and database features', 'PowerScale 的装机基础及同一集群内闪存/HDD 混合分层；VAST 的全局相似性缩减与数据库功能'), 'Dell, VAST'],
      ['FlashBlade//EXA', F('Purity metadata engine, standard pNFS client, customer-sourced data nodes, top MLPerf v3.0 results', 'Purity 元数据引擎、标准 pNFS 客户端、客户自购数据节点、MLPerf v3.0 第一'), F(`NVIDIA flagship references (DDN’s ~4 TB/s on Eos ${UI.claim('vendor')}); WEKA’s software-anywhere and cloud reach; VAST’s neocloud scale (US$1.17B CoreWeave deal ${UI.claim('press')}); SuperPOD certification held by all three`, `NVIDIA 旗舰参考案例（DDN 在 Eos 上约 4 TB/s ${UI.claim('vendor')}）；WEKA 随处部署的软件与云覆盖；VAST 的 neocloud 规模（与 CoreWeave 的 US$1.17B 交易 ${UI.claim('press')}）；三家均持有 SuperPOD 认证`), 'VAST, WEKA, DDN'],
    ]);

  function lineupHTML() {
    return TB(
      `<p>Two families, two operating systems, one media strategy. <strong>FlashArray</strong> runs Purity//FA on a dual-controller, scale-up design and is block-first (file and S3 came later). <strong>FlashBlade</strong> runs Purity//FB on scale-out blades for file and object. Within each family, models differ mainly in media — TLC for performance tiers, QLC for capacity tiers — and in controller size. Almost everything runs on DirectFlash; the two exceptions are FlashArray//ST and EXA’s data nodes.</p>`,
      `<p>两个产品家族，两个操作系统，一套介质策略。<strong>FlashArray</strong> 在双控制器、纵向扩展的设计上运行 Purity//FA，以块存储为先（文件和 S3 是后来加入的）。<strong>FlashBlade</strong> 在横向扩展的刀片上运行 Purity//FB，提供文件与对象存储。每个家族内部，各型号的差别主要在介质——性能层用 TLC，容量层用 QLC——以及控制器规模。几乎所有产品都基于 DirectFlash；两个例外是 FlashArray//ST 和 EXA 的数据节点。</p>`) +
      UI.figure(lineupSvg, { en: 'The lineup on one page. Blue = performance tier, green = capacity tier, orange = the two products that use commercial SSDs. Left-to-right placement is the atlas’s positioning, not a spec scale.', zh: '一页看懂产品线。蓝色 = 性能层，绿色 = 容量层，橙色 = 使用商用 SSD 的两款产品。从左到右的位置是本图谱的定位判断，并非规格刻度。' }) +
      `<div id="${id('tabs')}"></div>` +
      UI.callout('example',
        `<p><strong>What //ST’s design choice costs.</strong> Take 400 TB of logical database data that reduces 4:1 on a normal FlashArray. A //X stores it on about 100 TB of physical flash. //ST does not reduce data, so it needs the full 400 TB — roughly four times the NAND, at a time when NAND prices are up sharply. //ST makes sense only for data that barely reduces anyway (encrypted or compressed tablespaces near 1:1) or where each microsecond has a dollar value (trading, large OLTP, log writes).</p>`,
        `<p><strong>//ST 的设计取舍代价几何。</strong>假设有 400 TB 逻辑数据库数据，在普通 FlashArray 上可实现 4:1 缩减。//X 约需 100 TB 物理闪存。//ST 不做数据缩减，需要完整的 400 TB——NAND 用量约为四倍，而此时 NAND 价格正大幅上涨。//ST 只适合本来就几乎无法缩减的数据（缩减比接近 1:1 的加密或已压缩表空间），或每一微秒都有美元价值的场景（交易、大型 OLTP、日志写入）。</p>`) +
      UI.callout('bridge',
        `<p>Read ${G('eptech_rgen', 'R-numbers')} as new steppings on a stable instruction set. Purity is the ISA; a new controller generation (newer Intel Xeon, more PCIe lanes) is a new stepping. Because Evergreen swaps controllers in place without moving data, a 2019 //X customer can be running R5 controllers today.</p>`,
        `<p>可以把 ${G('eptech_rgen', 'R 编号')}理解为稳定指令集上的新步进（stepping）。Purity 是指令集架构（ISA）；新一代控制器（更新的 Intel Xeon、更多 PCIe 通道）就是新的步进。由于 Evergreen 可以原地更换控制器而无需迁移数据，2019 年购买 //X 的客户如今可能已在运行 R5 控制器。</p>`) +
      UI.callout('why',
        `<p>The portfolio is the revenue engine: product revenue grew 54% year on year in Q2 FY27, to US$687M. Each FlashArray tier meets a different incumbent and each FlashBlade tier a different challenger, so “Everpure versus X” always needs a model name. Everpure is strongest where one OS stretches across tiers and most exposed where buyers want an ecosystem badge or a reference first. Options a strategy team might evaluate, based on public information: whether //ST and //E justify their SKU complexity or should fold into //X and //C over time.</p>`,
        `<p>产品组合是收入引擎：Q2 FY27 产品收入同比增长 54%，达 US$687M。FlashArray 的每个层级面对不同的传统厂商，FlashBlade 的每个层级面对不同的挑战者，所以谈“Everpure 对比某某”时一定要说清是哪个型号。Everpure 最强之处在于一个操作系统贯穿多个层级；最薄弱之处在于买方首先要生态认证或参考案例的场合。基于公开信息，战略团队可评估的选项包括：//ST 和 //E 是否值得其带来的 SKU 复杂度，还是应随时间并入 //X 和 //C。</p>`);
  }

  // =====================================================================================
  // 5. FLASHBLADE//EXA
  // =====================================================================================
  const X = s => `${SID}-x-${s}`;
  const exaSvg = Svg.wrap(660, 384,
    Svg.box(X('meta'), 290, 12, 270, 56, { en: 'Metadata core', zh: '元数据核心' }, { kind: 'compute', sub: { en: 'Purity//FB on DirectFlash blades', zh: '运行于 DirectFlash 刀片的 Purity//FB' } }) +
    Svg.group(10, 96, 172, 200, { en: 'GPU servers (pNFS clients)', zh: 'GPU 服务器（pNFS 客户端）' }) +
    Svg.box(X('c1'), 22, 124, 148, 52, { en: 'GPU server 1', zh: 'GPU 服务器 1' }, { kind: 'client', sub: { en: 'stock Linux NFS client', zh: '标准 Linux NFS 客户端' } }) +
    Svg.box(X('c2'), 22, 230, 148, 52, { en: 'GPU server N', zh: 'GPU 服务器 N' }, { kind: 'client', sub: { en: 'no vendor driver', zh: '无需厂商驱动' } }) +
    Svg.edge(X('e-cm'), [[96, 96], [96, 40], [290, 40]], { arrow: 'both', label: { en: 'metadata: NFSv4.1 over TCP', zh: '元数据：基于 TCP 的 NFSv4.1' }, lx: 192, ly: 28 }) +
    `<path id="${X('e-ctl')}" class="edge arrow" style="stroke-dasharray:5 4" d="M520 68 L520 110"/>` +
    Svg.text(428, 90, { en: 'health + capacity control', zh: '健康与容量控制' }, 'elabel', 'middle') +
    Svg.group(196, 112, 456, 264, { en: 'Data nodes · Purity//DN on third-party Linux + NVMe servers', zh: '数据节点 · 第三方 Linux + NVMe 服务器上的 Purity//DN' }) +
    [216, 322, 428, 534].map((x, i) => Svg.box(X('dn' + (i + 1)), x, 140, 92, 52, { en: 'Data node ' + (i + 1), zh: '数据节点 ' + (i + 1) }, { kind: 'media', sub: { en: 'NVMe SSDs', zh: 'NVMe SSD' } })).join('') +
    Svg.box(X('dn5'), 428, 290, 92, 52, { en: 'New node', zh: '新增节点' }, { kind: 'media', sub: { en: 'more GB/s', zh: '更多带宽' } }) +
    Svg.box(X('dn6'), 534, 290, 92, 52, { en: 'New node', zh: '新增节点' }, { kind: 'media', sub: { en: 'more GB/s', zh: '更多带宽' } }) +
    Svg.edge(X('e-bus'), [[182, 226], [580, 226]], { arrow: false, label: { en: 'data: NFSv3 over RDMA, direct', zh: '数据：基于 RDMA 的 NFSv3，直连' }, lx: 300, ly: 244 }) +
    [262, 368, 474, 580].map((x, i) => Svg.edge(X('e-d' + (i + 1)), [[x, 226], [x, 192]], { arrow: 'both' })).join('') +
    Svg.edge(X('e-d5'), [[474, 226], [474, 290]], { arrow: 'both' }) +
    Svg.edge(X('e-d6'), [[580, 226], [580, 290]], { arrow: 'both' })
  );

  const DN = [X('dn1'), X('dn2'), X('dn3'), X('dn4')], ED = [X('e-d1'), X('e-d2'), X('e-d3'), X('e-d4')];
  const NEW = [X('dn5'), X('dn6'), X('e-d5'), X('e-d6')];
  const withDim = steps => steps.map(s => Object.assign({ dim: NEW }, s));

  const exaModes = [
    { key: 'read', label: { en: 'Open + read', zh: '打开 + 读取' }, steps: withDim([
      { title: { en: 'Open the file, ask for the map', zh: '打开文件，索取“地图”' }, token: X('c1'), hl: [X('c1'), X('e-cm'), X('meta')],
        text: { en: 'GPU server 1 opens a training shard. Over NFSv4.1 on TCP it sends OPEN and LAYOUTGET to the metadata core, using the standard pNFS client built into Linux — no proprietary driver to qualify against every GPU-server image.', zh: 'GPU 服务器 1 打开一个训练数据分片。它通过基于 TCP 的 NFSv4.1 向元数据核心发送 OPEN 和 LAYOUTGET，使用的是 Linux 内置的标准 pNFS 客户端——无需针对每一个 GPU 服务器镜像去认证专有驱动。' } },
      { title: { en: 'The core returns a layout', zh: '核心返回布局' }, token: X('meta'), hl: [X('meta'), X('e-cm')],
        text: { en: 'The layout lists which data nodes hold which stripes of the file. The metadata core holds the namespace, layouts and locks — and never touches the bulk bytes.', zh: '布局列明文件的哪些条带位于哪些数据节点。元数据核心保存命名空间、布局和锁——但从不经手大块数据本身。' } },
      { title: { en: 'Read stripes directly, in parallel', zh: '直接、并行地读取条带' }, token: X('dn2'), hl: [X('c1'), X('e-bus')].concat(ED, DN),
        text: { en: 'The client does the striping arithmetic itself and reads from many data nodes at once over NFSv3 on RDMA (the pNFS Flex Files layout accepts plain NFSv3 servers). No metadata hop and no controller in the data path, so throughput scales with the number of data nodes.', zh: '客户端自己完成条带计算，并通过基于 RDMA 的 NFSv3 同时从多个数据节点读取（pNFS 的 Flex Files 布局可以接受普通 NFSv3 服务器）。数据路径上没有元数据跳转，也没有控制器，因此吞吐量随数据节点数量扩展。' } },
      { title: { en: 'Return the layout; repeat', zh: '归还布局，循环往复' }, token: X('c1'), hl: [X('c1'), X('e-cm'), X('meta')],
        text: { en: '<p>LAYOUTRETURN or CLOSE ends the exchange: one metadata round trip, then many direct transfers. That is the Lustre metadata-server pattern with Purity as the metadata engine.</p><p>Everpure reported more than 5 TB/s of reads from 60 data nodes, at least 83 GB/s per node (company-stated).</p>', zh: '<p>以 LAYOUTRETURN 或 CLOSE 结束交互：一次元数据往返，随后是大量直接传输。这正是 Lustre 元数据服务器的模式，只是由 Purity 担任元数据引擎。</p><p>Everpure 公布 60 个数据节点的读取超过 5 TB/s，即每节点至少 83 GB/s（公司自述）。</p>' } },
    ]) },
    { key: 'write', label: { en: 'Write a checkpoint', zh: '写入检查点' }, steps: withDim([
      { title: { en: 'Checkpoint starts: a burst of creates', zh: '检查点开始：大量文件创建' }, token: X('meta'), hl: [X('c1'), X('c2'), X('e-cm'), X('meta')],
        text: { en: 'Every GPU server dumps model weights and optimizer state at once. The metadata core absorbs the burst of file creates and hands each client a write layout.', zh: '所有 GPU 服务器同时转储模型权重和优化器状态。元数据核心承接这一波集中的文件创建，并给每个客户端分配写入布局。' } },
      { title: { en: 'Stream straight to the data nodes', zh: '直接写入数据节点' }, token: X('dn3'), hl: [X('c1'), X('c2'), X('e-bus')].concat(ED, DN),
        text: { en: 'Each client writes its stripes over RDMA to many data nodes in parallel, bypassing the metadata core entirely. Aggregate write bandwidth is the sum of the data nodes.', zh: '每个客户端通过 RDMA 把自己的条带并行写入多个数据节点，完全绕过元数据核心。总写入带宽就是各数据节点带宽之和。' } },
      { title: { en: 'Close; the core records the file', zh: '关闭文件，核心登记' }, token: X('meta'), hl: [X('e-cm'), X('meta')],
        text: { en: 'CLOSE or LAYOUTRETURN goes back to the metadata core, and the namespace now shows the new checkpoint. The GPUs can resume training.', zh: 'CLOSE 或 LAYOUTRETURN 返回元数据核心，命名空间中随即出现新的检查点。GPU 可以继续训练。' } },
      { title: { en: 'What the benchmark run implies', zh: '基准测试数据意味着什么' }, hl: DN.concat(ED, [X('e-bus')]),
        text: { en: '<p>In MLPerf Storage v3.0, EXA wrote at <strong>877.52 GiB/s for 17.74 s</strong> on the largest checkpoint: 877.52 × 17.74 ≈ 15,570 GiB, about 16.7 TB — consistent with a 1.25-trillion-parameter checkpoint at ~13 bytes per parameter.</p><p>A cluster checkpointing every 30 minutes would stall for about 17.74 ÷ 1,800 ≈ 1% of wall-clock time, before any asynchronous checkpointing.</p>', zh: '<p>在 MLPerf Storage v3.0 中，EXA 在最大的检查点模型上以 <strong>877.52 GiB/s 持续写入 17.74 秒</strong>：877.52 × 17.74 ≈ 15,570 GiB，约 16.7 TB——与按每参数约 13 字节计算的 1.25 万亿参数检查点相吻合。</p><p>一个每 30 分钟做一次检查点的集群，在不考虑任何异步检查点的情况下，约停顿 17.74 ÷ 1,800 ≈ 1% 的墙钟时间。</p>' } },
    ]) },
    { key: 'fail', label: { en: 'Data node fails', zh: '数据节点故障' }, fail: true, failIds: [X('dn3'), X('e-d3')], steps: withDim([
      { title: { en: 'A data node dies mid-job', zh: '作业中途一个数据节点宕机' }, token: X('dn3'), hl: [],
        text: { en: 'Data node 3 — an ordinary third-party Linux server — loses power. I/O aimed at the stripes it holds stops.', zh: '数据节点 3——一台普通的第三方 Linux 服务器——断电。指向它所存条带的 I/O 随之中断。' } },
      { title: { en: 'The core notices', zh: '核心察觉故障' }, token: X('meta'), hl: [X('meta'), X('e-ctl')],
        text: { en: 'The metadata core manages data-node health and capacity, so it knows the node is gone.', zh: '元数据核心负责管理数据节点的健康和容量，因此知道该节点已失联。' } },
      { title: { en: 'Layouts are recalled', zh: '布局被召回' }, token: X('c1'), hl: [X('meta'), X('e-cm'), X('c1'), X('c2')],
        text: { en: 'In standard pNFS, layouts are recallable leases: a failure (or a rebalance) triggers a recall, and the client fetches a new layout or sends its I/O through the metadata server instead.', zh: '在标准 pNFS 中，布局是可召回的租约：故障（或重新均衡）会触发召回，客户端随后获取新布局，或改为经由元数据服务器发送 I/O。' } },
      { title: { en: 'Where do node 3’s bytes come from? Ask.', zh: '节点 3 上的数据从哪里来？要去问。' }, hl: [X('dn1'), X('dn2'), X('dn4')],
        text: { en: '<p>The data-node protection scheme is not public. It lives on Purity//DN, a younger release train than Purity//FB; one hands-on review reported hardware HA with software erasure coding planned — unconfirmed.</p><p>The question for an engineer: <strong>how are data nodes protected today, what is degraded-mode throughput, and how long does a rebuild take?</strong></p>', zh: '<p>数据节点的保护方案并未公开。它属于 Purity//DN——一条比 Purity//FB 更年轻的发布线；有一篇上手评测称采用硬件高可用、软件纠删码尚在规划中——未经确认。</p><p>该问工程师的问题是：<strong>数据节点目前如何保护？降级模式下吞吐量多少？重建需要多久？</strong></p>' } },
    ]) },
    { key: 'scale', label: { en: 'Scale out', zh: '横向扩展' }, steps: [
      { title: { en: 'Need bandwidth? Add data nodes', zh: '要带宽？加数据节点' }, token: X('dn5'), hl: [X('dn5'), X('dn6'), X('e-d5'), X('e-d6'), X('e-bus')],
        text: { en: 'Bandwidth scales with data-node count. Nodes are third-party servers the customer can source — useful to neoclouds with their own server supply deals. Each comes with a 160 TiB usable-capacity entitlement; beyond that, capacity is licensed per TB.', zh: '带宽随数据节点数量扩展。节点是客户可自行采购的第三方服务器——这对已有服务器供货协议的新兴 GPU 云很有用。每个节点附带 160 TiB 可用容量授权，超出部分按 TB 授权。' } },
      { title: { en: 'Measured: near-linear, not perfectly linear', zh: '实测：近线性，而非完全线性' }, hl: DN.concat([X('dn5'), X('dn6')]),
        text: { en: 'MLPerf v3.0 checkpoint write grew from 327.65 GiB/s with 10 data nodes to 877.52 GiB/s with 30. Per node that is 32.77 falling to 29.25 GiB/s: (877.52 ÷ 30) ÷ (327.65 ÷ 10) ≈ <strong>89% scaling efficiency</strong>.', zh: 'MLPerf v3.0 的检查点写入从 10 个数据节点时的 327.65 GiB/s 增至 30 个时的 877.52 GiB/s。折合每节点从 32.77 降至 29.25 GiB/s：(877.52 ÷ 30) ÷ (327.65 ÷ 10) ≈ <strong>89% 的扩展效率</strong>。' } },
      { title: { en: 'Need metadata? Add blades', zh: '要元数据能力？加刀片' }, token: X('meta'), hl: [X('meta')],
        text: { en: 'The metadata core scales separately: launch materials described one to ten chassis of ten blades each. File-heavy work (many clients, mass creates) buys blades; bandwidth-heavy work buys data nodes.', zh: '元数据核心独立扩展：发布材料描述为一到十个机箱、每箱十块刀片。文件密集型负载（大量客户端、批量创建）加刀片；带宽密集型负载加数据节点。' } },
      { title: { en: 'Still planned: DirectFlash data nodes', zh: '仍在规划：DirectFlash 数据节点' }, hl: [X('dn5'), X('dn6')],
        text: { en: 'DFM-based data nodes (75 TB and 150 TB modules, up to 24 per server) were planned for 2H 2025. No public source confirms they are GA as of November 2026; the MLPerf runs used Linux/NVMe data nodes. Shipping them would bring DirectFlash economics to the data tier.', zh: '基于 DFM 的数据节点（75 TB 和 150 TB 模块，每台服务器最多 24 个）原计划于 2025 年下半年推出。截至 2026 年 11 月，没有公开来源确认其已 GA；MLPerf 测试使用的是 Linux/NVMe 数据节点。一旦推出，DirectFlash 的经济性将延伸到数据层。' } },
    ] },
  ];

  const benchTable = UI.table(
    [F('Claim', '声明'), F('Benchmark and date', '基准测试与日期'), F('Configuration', '配置'), F('Caveat', '注意事项')],
    [
      [F('<strong>877.5 GiB/s checkpoint write</strong> (≈942 GB/s), top of round', '<strong>877.5 GiB/s 检查点写入</strong>（≈942 GB/s），本轮第一'), F('MLPerf Storage v3.0, peer-reviewed; 2026-09-01', 'MLPerf Storage v3.0，经同行评审；2026-09-01'), F('30 EXA blades (120 DFMs, metadata) + 30 Linux/NVMe data nodes, ~866 TB usable', '30 块 EXA 刀片（120 个 DFM，元数据）+ 30 个 Linux/NVMe 数据节点，约 866 TB 可用'), F('VAST, WEKA and DDN absent (VAST has never submitted; WEKA last entered v1.0, DDN v2.0). Data nodes are not DFMs. Reported read figure conflicts (588.3 vs 833.0 GiB/s).', 'VAST、WEKA、DDN 均未参加（VAST 从未提交；WEKA 最后参加的是 v1.0，DDN 是 v2.0）。数据节点不是 DFM。公布的读取数据存在矛盾（588.3 vs 833.0 GiB/s）。')],
      [F('<strong>1,623.4 GiB/s KV-cache read</strong>', '<strong>1,623.4 GiB/s KV 缓存读取</strong>'), F('MLPerf Storage v3.0, KV cache; 2026-09-01', 'MLPerf Storage v3.0，KV 缓存；2026-09-01'), F('51-host EXA configuration', '51 台主机的 EXA 配置'), F('First round of a new workload; next results ~443 GiB/s (UBIX, FarmGPU).', '新工作负载的首轮测试；次优成绩约 443 GiB/s（UBIX、FarmGPU）。')],
      [F('<strong>6,300 AI_Jobs at 0.97 ms</strong>, #1', '<strong>6,300 AI_Jobs，0.97 ms</strong>，第一'), F('SPECstorage Solution 2020 AI_IMAGE; published 2026-02-17', 'SPECstorage Solution 2020 AI_IMAGE；2026-02-17 发布'), F('30 S500R1-EXA blades, 60 data nodes, 80 hosts', '30 块 S500R1-EXA 刀片、60 个数据节点、80 台主机'), F('Displaced HPE/WEKA (5,000). Image-training proxy with few submitters.', '取代 HPE/WEKA（5,000）。图像训练代理测试，提交者很少。')],
      [F(`<strong>&gt;5 TB/s read</strong> ${UI.claim('company')}`, `<strong>&gt;5 TB/s 读取</strong> ${UI.claim('company')}`), F('Everpure technical brief; 2025', 'Everpure 技术简报；2025'), F('60 data nodes', '60 个数据节点'), F('Vendor test; ≥83 GB/s per node.', '厂商测试；每节点 ≥83 GB/s。')],
      [F(`<strong>&gt;10 TB/s read</strong>, single namespace ${UI.claim('vendor')}`, `<strong>&gt;10 TB/s 读取</strong>，单一命名空间 ${UI.claim('vendor')}`), F('Everpure preliminary testing; 2025-03-11', 'Everpure 初步测试；2025-03-11'), F('Not disclosed', '未披露'), F('Launch-time claim, unaudited; not a published configuration.', '发布时的说法，未经审计；并非公开配置。')],
      [F(`<strong>Up to 20× faster time to first token</strong> (PureKVA) ${UI.claim('vendor')}`, `<strong>首 token 延迟（TTFT）最高快 20 倍</strong>（PureKVA）${UI.claim('vendor')}`), F('Everpure internal; announced 2026-09-30', 'Everpure 内部测试；2026-09-30 宣布'), F('Not published', '未公布'), F('“Up to”; baseline presumably recompute. PureKVA availability was announced for October 2026; GA not confirmed.', '“最高”；基线推测为重新计算。PureKVA 宣布于 2026 年 10 月供货；GA 尚未确认。')],
    ]);

  const scaleChart = Charts.bar({
    title: { en: 'MLPerf Storage v3.0 checkpoint write vs data-node count (GiB/s)', zh: 'MLPerf Storage v3.0 检查点写入与数据节点数量（GiB/s）' },
    categories: [{ en: '10 data nodes', zh: '10 个数据节点' }, { en: '15 data nodes', zh: '15 个数据节点' }, { en: '20 data nodes', zh: '20 个数据节点' }, { en: '30 data nodes', zh: '30 个数据节点' }],
    series: [
      { name: { en: 'Measured', zh: '实测' }, values: [327.65, 484.1, 655.6, 877.52], color: 'var(--c-everpure)' },
      { name: { en: 'Perfectly linear from the 10-node point (atlas arithmetic)', zh: '以 10 节点为基准的完全线性扩展（图谱推算）' }, values: [10, 15, 20, 30].map(n => 32.765 * n), color: 'var(--c-hpe)' },
    ],
    max: 1000, height: 250, fmt: v => (Number.isInteger(v) ? Fmt.num(v, 0) : Fmt.num(v, 1)),
  });

  function exaHTML() {
    return TB(
      `<p>Everpure’s diagnosis for GPU clusters: at thousands of GPUs the bottleneck is metadata and coordination, not raw media bandwidth. So FlashBlade//EXA (announced March 2025, generally available June 2025) splits the system into two tiers that scale independently. A <strong>metadata core</strong> — FlashBlade hardware running Purity//FB on DirectFlash blades — holds the namespace, file layouts and locks. <strong>Data nodes</strong> — off-the-shelf third-party Linux servers with NVMe SSDs running Everpure’s Purity//DN — hold the bytes. Clients use standard ${G('eptech_pnfs', 'pNFS')}: they ask the core for a map, then move data directly to and from the data nodes.</p>`,
      `<p>Everpure 对 GPU 集群的判断是：在数千块 GPU 的规模下，瓶颈在于元数据与协调，而不是原始介质带宽。因此 FlashBlade//EXA（2025 年 3 月发布，2025 年 6 月正式上市）把系统拆分为两个独立扩展的层级。<strong>元数据核心</strong>——运行 Purity//FB 的 FlashBlade 硬件，基于 DirectFlash 刀片——保存命名空间、文件布局和锁。<strong>数据节点</strong>——运行 Everpure Purity//DN 的现成第三方 Linux + NVMe SSD 服务器——存放数据本身。客户端使用标准 ${G('eptech_pnfs', 'pNFS')}：先向核心索取“地图”，再直接与数据节点收发数据。</p>`) +
      `<div id="${id('wt-exa')}"></div>` +
      UI.callout('caution',
        `<p><strong>It is not DASE:</strong> in a disaggregated shared-everything design every stateless compute node can reach all the media, whereas in EXA no compute tier reaches all media — clients take a layout and go straight to the data node holding each stripe, which makes it a parallel file system with a much stronger metadata engine.</p>`,
        `<p><strong>它不是 DASE：</strong>在分解式全共享架构中，每个无状态计算节点都能访问全部介质，而在 EXA 中没有任何计算层能访问全部介质——客户端拿到布局后直接找存放各条带的数据节点，这使它成为一个元数据引擎强大得多的并行文件系统。</p>`) +
      TB(
        `<p><strong>What the benchmarks actually measured.</strong> ${G('eptech_mlperf', 'MLPerf Storage')} emulates accelerators in software — no real GPUs — and a run passes if storage keeps every simulated GPU above a utilisation threshold. Results are peer-reviewed, not audited. Round v3.0 (published 1 September 2026) moved the simulated accelerator from H100 to B200 and added KV-cache and vector-database workloads. Everpure was one of 11 first-time submitters; DDN, Dell, Huawei, IBM, NetApp, VAST and WEKA were absent. So “#1” means first among the systems that entered.</p>`,
        `<p><strong>基准测试究竟测了什么。</strong>${G('eptech_mlperf', 'MLPerf Storage')} 以软件模拟加速器——不用真实 GPU——只要存储能让每块模拟 GPU 的利用率保持在阈值以上，测试即为通过。结果经同行评审，并非审计。v3.0 轮次（2026 年 9 月 1 日发布）把模拟加速器从 H100 换成 B200，并新增 KV 缓存和向量数据库工作负载。Everpure 是 11 家首次提交者之一；DDN、Dell、Huawei、IBM、NetApp、VAST 和 WEKA 均未参加。所以“第一”指的是在参赛系统中排名第一。</p>`) +
      scaleChart +
      `<div class="caption">${T('Data: atlas <code>data/ch27_mlperf_checkpoint_scaling.csv</code>. The 15- and 20-node points come from one secondary source (StorageReview). At 30 nodes, per-node throughput is about 11% below the 10-node rate.', '数据：图谱 <code>data/ch27_mlperf_checkpoint_scaling.csv</code>。15 和 20 节点的数据点来自单一二手来源（StorageReview）。30 个节点时，单节点吞吐量比 10 节点时低约 11%。')}</div>` +
      benchTable +
      UI.callout('example',
        `<p><strong>Two checks before you repeat a headline.</strong> 877 GiB/s is not 877 GB/s: a GiB is about 7% larger, so 877.52 × 1.074 ≈ <strong>942 GB/s</strong>. And absence is data both ways — rivals skipping v3.0 means first place came against a thin field, while a buyer running a 10,000-GPU proof of concept may trust a reference call over a leaderboard.</p>`,
        `<p><strong>转述头条数字前先做两项核对。</strong>877 GiB/s 不等于 877 GB/s：GiB 约大 7%，所以 877.52 × 1.074 ≈ <strong>942 GB/s</strong>。缺席本身也是信息，且双向适用——对手跳过 v3.0，意味着这个第一是在稀薄的对手阵容中取得的；而一个正在做 10,000 GPU 概念验证的买方，可能更相信参考客户的电话而不是排行榜。</p>`) +
      TB(
        `<p><strong>Certification: narrowed, not closed.</strong> FlashBlade//S holds the NVIDIA badges (DGX SuperPOD for //S500 in November 2024; NVIDIA-Certified Storage and NCP high-performance storage in March 2025). For EXA, Everpure announced in March 2026 that it was extending NVIDIA-Certified Storage validation to the platform as a step toward NCP; no completed EXA listing or NCP certification had been published by November 2026.</p>`,
        `<p><strong>认证：差距缩小，但尚未弥合。</strong>NVIDIA 认证由 FlashBlade//S 持有（//S500 于 2024 年 11 月获得 DGX SuperPOD 认证；2025 年 3 月获得 NVIDIA-Certified Storage 和 NCP 高性能存储认证）。对于 EXA，Everpure 于 2026 年 3 月宣布正将 NVIDIA-Certified Storage 验证扩展到该平台，作为迈向 NCP 级别的一步；截至 2026 年 11 月，尚未公布任何已完成的 EXA 认证条目或 NCP 认证。</p>`) +
      UI.callout('why',
        `<p>EXA is Everpure’s entry ticket to the GPU-cluster deals VAST, WEKA and DDN have been winning. Its edges are real: Purity’s metadata engine, a stock pNFS client (no kernel module to qualify, a fair point against WEKA and Lustre), customer-sourced data nodes and top v3.0 results. Its gaps are references and badges — at this scale, “who runs this on 10,000 GPUs?” comes before speed — plus data-node protection and reduction figures that are not yet public. Options a strategy team might evaluate, based on public information: whether DFM data nodes (closing the media-cost gap) or NCP/SuperPOD certification for EXA (closing the badge gap) matters more to neocloud win rates.</p>`,
        `<p>EXA 是 Everpure 进入 VAST、WEKA 和 DDN 一直在赢的 GPU 集群交易的入场券。它的优势是真实的：Purity 元数据引擎、标准 pNFS 客户端（无需认证内核模块，这是针对 WEKA 和 Lustre 的合理论点）、客户自购数据节点，以及 v3.0 的领先成绩。它的短板在于参考案例和认证——在这个规模上，“谁在 10,000 块 GPU 上跑过它？”比速度更先被问到——还有尚未公开的数据节点保护与缩减数据。基于公开信息，战略团队可评估的选项包括：对 neocloud 赢单率而言，DFM 数据节点（弥合介质成本差距）与 EXA 的 NCP/SuperPOD 认证（弥合认证差距）哪个更重要。</p>`);
  }

  const fiveThings = UI.keypoints([
    ['<strong>Everpure is Pure Storage renamed</strong> (February 2026; NYSE: P since 17 April 2026). One core — Purity on DirectFlash — with a layer added every few years: arrays, Evergreen, FlashBlade, Portworx, hyperscaler licensing (Meta, then a second top-five hyperscaler), data intelligence.',
      '<strong>Everpure 就是更名后的 Pure Storage</strong>（2026 年 2 月更名；自 2026 年 4 月 17 日起 NYSE 代码为 P）。一个核心——基于 DirectFlash 的 Purity——每隔几年叠加一层：阵列、Evergreen、FlashBlade、Portworx、超大规模厂商授权（先是 Meta，后有第二家前五大超大规模厂商）、数据智能。'],
    ['<strong>Purity is a log-structured, database-like OS:</strong> writes are acknowledged in NVRAM both controllers can reach, reduced inline, appended in big segments and never overwritten. The metadata store is the centre of gravity.',
      '<strong>Purity 是日志结构、类数据库的操作系统：</strong>写入在两个控制器均可访问的 NVRAM 中确认，在线缩减，以大段追加写入，从不覆盖。元数据存储是重心所在。'],
    ['<strong>DirectFlash removes the SSD’s own brain</strong> — one global FTL over raw-NAND modules instead of a controller, DRAM map, GC and hidden spare per drive. It is the on-die memory-controller move by a fabless-style player: density, endurance and consistency in exchange for qualifying every NAND generation itself. FDP, IDM scale and single-design risk are the counter-case; IBM FlashCore shows others own modules too.',
      '<strong>DirectFlash 拿掉了 SSD 自己的“大脑”</strong>——在原始 NAND 模块之上运行一个全局 FTL，而不是每块盘各有控制器、DRAM 映射、GC 和隐藏备用空间。这是由 fabless 式厂商完成的“片上内存控制器”之举：以自己认证每一代 NAND 为代价，换取密度、耐久度和一致性。FDP、IDM 的规模与单一设计风险是反方论点；IBM FlashCore 说明自研模块的并非只有 Everpure。'],
    ['<strong>Two families:</strong> FlashArray (dual-controller, block-first: //XL and //X on TLC, //C and //E on QLC, //ST on commercial SSDs) and FlashBlade (scale-out file and object: //S, //E, //EXA). Each tier meets a different rival, so always name the model.',
      '<strong>两个产品家族：</strong>FlashArray（双控制器、块存储优先：//XL 和 //X 用 TLC，//C 和 //E 用 QLC，//ST 用商用 SSD）与 FlashBlade（横向扩展文件与对象：//S、//E、//EXA）。每个层级面对不同的对手，所以一定要说清型号。'],
    ['<strong>FlashBlade//EXA = Purity//FB metadata core + third-party data nodes over standard pNFS — not DASE.</strong> Top MLPerf Storage v3.0 checkpoint write (≈877.5 GiB/s, peer-reviewed) in a round VAST, WEKA and DDN skipped; EXA’s NVIDIA certification is announced, not complete, while FlashBlade//S holds the SuperPOD and NCP badges.',
      '<strong>FlashBlade//EXA = Purity//FB 元数据核心 + 第三方数据节点，基于标准 pNFS——不是 DASE。</strong>在 VAST、WEKA、DDN 缺席的 MLPerf Storage v3.0 中取得检查点写入第一（约 877.5 GiB/s，经同行评审）；EXA 的 NVIDIA 认证只是已宣布、尚未完成，SuperPOD 与 NCP 认证由 FlashBlade//S 持有。'],
  ]);

  Atlas.addSection({
    id: SID, order: 30, group: 'everpure', num: '4',
    kicker: { en: 'Part 4 · Everpure technology', zh: '第 4 部分 · Everpure 技术' },
    title: { en: 'Everpure’s technology — Purity, DirectFlash and the product lineup', zh: 'Everpure 的技术——Purity、DirectFlash 与产品线' },
    navTitle: { en: 'Everpure tech', zh: 'Everpure 技术' },
    lede: { en: 'How a 2009 flash start-up became a software-defined flash company: the Purity OS, the DirectFlash bet against commodity SSDs, the FlashArray and FlashBlade lineup, and FlashBlade//EXA — Everpure’s answer for GPU-scale AI.', zh: '一家 2009 年的闪存初创公司如何成为软件定义的闪存企业：Purity 操作系统、以 DirectFlash 对抗通用 SSD 的押注、FlashArray 与 FlashBlade 产品线，以及 Everpure 面向 GPU 规模 AI 的答卷——FlashBlade//EXA。' },
    minutes: 12, chapters: [25, 26, 27],
    subs: [
      { id: 'story', title: { en: 'Everpure in three minutes', zh: '三分钟了解 Everpure' } },
      { id: 'purity', title: { en: 'Purity', zh: 'Purity' } },
      { id: 'directflash', title: { en: 'DirectFlash vs SSDs', zh: 'DirectFlash 与 SSD' } },
      { id: 'lineup', title: { en: 'Product lineup', zh: '产品线' } },
      { id: 'exa', title: { en: 'FlashBlade//EXA', zh: 'FlashBlade//EXA' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'story', { en: 'Everpure in three minutes', zh: '三分钟了解 Everpure' }, storyHTML()) +
        UI.sub(SID, 'purity', { en: 'Purity: the software that runs every array', zh: 'Purity：驱动每台阵列的软件' }, purityHTML()) +
        UI.sub(SID, 'directflash', { en: 'DirectFlash vs commodity SSDs — the semiconductor angle', zh: 'DirectFlash 与通用 SSD——半导体视角' }, directflashHTML()) +
        UI.sub(SID, 'lineup', { en: 'The product lineup: FlashArray and FlashBlade', zh: '产品线：FlashArray 与 FlashBlade' }, lineupHTML()) +
        UI.sub(SID, 'exa', { en: 'FlashBlade//EXA: Everpure’s AI answer', zh: 'FlashBlade//EXA：Everpure 的 AI 答卷' }, exaHTML()) +
        `<div class="card"><h3 style="margin:0 0 6px">${T('If you remember five things', '如果只记住五件事')}</h3>${fiveThings}</div>`;

      UI.calculator(root.querySelector(`#${id('calc')}`), calcCfg);

      const scn = (list) => (panel) => UI.scenarios(panel.querySelector('.' + SID + '-scn'), {
        prompt: { en: 'Pick a model. Competitor pairings are the atlas’s judgement from public positioning, not Everpure win/loss data.', zh: '选择一个型号。竞争对手配对是本图谱根据公开定位做出的判断，并非 Everpure 的赢单/丢单数据。' },
        items: list.map(m => ({ key: m.key, label: m.name, card: card(m) })),
      });
      UI.tabs(root.querySelector(`#${id('tabs')}`), [
        { label: { en: 'FlashArray (5 models)', zh: 'FlashArray（5 款）' }, html: `<div class="${SID}-scn"></div>`, mount: scn(models.fa) },
        { label: { en: 'FlashBlade (3 models)', zh: 'FlashBlade（3 款）' }, html: `<div class="${SID}-scn"></div>`, mount: scn(models.fb) },
        { label: { en: 'Where rivals win', zh: '对手占优之处' }, html: TB('<p class="small">Steelman by product line (atlas Table 27.3). FlashArray’s exposures are breadth (mainframe, NAS heritage); FlashBlade//EXA’s are references and certification maturity.</p>', '<p class="small">按产品线列出的反方最强论证（图谱表 27.3）。FlashArray 的短板在覆盖面（大型机、NAS 传统）；FlashBlade//EXA 的短板在参考案例和认证成熟度。</p>') + rivalsTable },
      ]);

      UI.walkthrough(root.querySelector(`#${id('wt-exa')}`), {
        title: { en: 'Walk through FlashBlade//EXA', zh: '逐步看懂 FlashBlade//EXA' },
        svg: exaSvg, modes: exaModes,
        note: { en: 'Protocol flow per atlas Ch 27 and Ch 8 (standard pNFS). Benchmark figures are MLPerf Storage v3.0 results as reported; the data-node protection scheme is not public.', zh: '协议流程依据图谱第 27 章和第 8 章（标准 pNFS）。基准数据为所报道的 MLPerf Storage v3.0 结果；数据节点保护方案并未公开。' },
      });
    },
  });
})();
