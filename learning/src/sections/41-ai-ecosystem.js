/* Section: AI storage — the ecosystem (NVIDIA, neoclouds, hyperscalers, benchmarks, power).
   Sources: atlas Ch 34, 35, 36, 37, 38 (English, authoritative) + Chinese translation for terminology. */
(function () {
  const SID = 'ai2';
  const P = (en, zh) => TB(`<p>${en}</p>`, `<p>${zh}</p>`);
  const CL = k => UI.claim(k);
  const SRC = o => `<div style="margin:6px 0 14px">${UI.src(o)}</div>`;

  Atlas.addTerms({
    ai2_nvcs: { name: { en: 'NVIDIA-Certified Storage (NVCS)', zh: 'NVIDIA-Certified Storage（NVCS）' },
      def: { en: 'NVIDIA’s tiered storage certification, launched at GTC in March 2025: Foundation (deployments of up to 256 GPUs), Enterprise (up to 4,000) and NCP (on the order of 100,000). The levels must be earned in that order.', zh: 'NVIDIA 的分级存储认证，于 2025 年 3 月 GTC 上推出：Foundation（最多 256 个 GPU 的部署）、Enterprise（最多 4,000 个）和 NCP（约 100,000 个量级）三个级别，须按此顺序逐级取得。' } },
    ai2_superpod: { name: { en: 'DGX SuperPOD / scalable unit (SU)', zh: 'DGX SuperPOD / 可扩展单元（SU）' },
      def: { en: 'NVIDIA’s turnkey large-cluster reference architecture, built from 32-node scalable units. Each GPU generation’s design publishes a storage throughput table that vendors certify against.', zh: 'NVIDIA 的交钥匙大型集群参考架构，由 32 节点的可扩展单元构成。每一代 GPU 的设计都会公布一张存储吞吐量表，供厂商对照认证。' } },
    ai2_ncp: { name: { en: 'NCP / HPS', zh: 'NCP / HPS' },
      def: { en: 'NVIDIA Cloud Partner: NVIDIA’s programme and reference designs for GPU clouds. Storage earns “high-performance storage” (HPS) certification and must meet NVIDIA’s cloud uptime, durability and readiness rules.', zh: 'NVIDIA Cloud Partner：NVIDIA 面向 GPU 云的计划与参考设计。存储需获得“高性能存储”（HPS）认证，并满足 NVIDIA 关于可用性、持久性和就绪时间的云级要求。' } },
    ai2_stx: { name: { en: 'BlueField-4 STX / CMX', zh: 'BlueField-4 STX / CMX' },
      def: { en: 'NVIDIA’s storage reference architecture (GTC, March 2026) on Vera Rubin, BlueField-4 and Spectrum-X. CMX is its first rack-scale implementation: a context-memory (KV-cache) storage tier. A blueprint, not a product NVIDIA sells. No vendor shipment of STX or CMX storage was found by 2026-12-23.', zh: 'NVIDIA 的存储参考架构（2026 年 3 月 GTC），基于 Vera Rubin、BlueField-4 和 Spectrum-X。CMX 是其首个机架级实现，即上下文内存（KV 缓存）存储层。它是蓝图，而不是 NVIDIA 出售的产品。截至 2026-12-23，未发现任何厂商已出货 STX 或 CMX 存储。' } },
    ai2_neocloud: { name: { en: 'Neocloud', zh: '新兴 GPU 云（neocloud）' },
      def: { en: 'A GPU-specialist cloud (CoreWeave, Nebius, Lambda, Crusoe and others) that rents AI clusters by the hour or on multi-year contracts to labs, enterprises and even hyperscalers.', zh: '专注 GPU 的云服务商（CoreWeave、Nebius、Lambda、Crusoe 等），按小时或多年期合同向实验室、企业乃至超大规模云厂商出租 AI 集群。' } },
    ai2_sellthrough: { name: { en: 'Sell-through', zh: '售出率（sell-through）' },
      def: { en: 'The share of installed storage capacity actually billed to tenants — the main driver of a neocloud’s storage margin.', zh: '已安装存储容量中实际向租户计费的比例——新兴 GPU 云存储利润率的主要驱动因素。' } },
    ai2_smartclient: { name: { en: 'Smart client', zh: '智能客户端（smart client）' },
      def: { en: 'A client library that does data placement and encoding itself, so no controller sits in the data path. It works only when you control every application, as hyperscalers do.', zh: '自行完成数据放置和编码的客户端库，因此数据路径上没有控制器。只有当你掌控每一个应用时才可行，超大规模云厂商正是如此。' } },
    ai2_au: { name: { en: 'Accelerator utilisation (AU)', zh: '加速器利用率（AU）' },
      def: { en: 'In MLPerf Storage, the share of time a simulated accelerator spends “computing” rather than waiting for data. The score is the largest number of accelerators kept above the threshold.', zh: '在 MLPerf Storage 中，模拟加速器处于“计算”而非等待数据状态的时间占比。得分是能保持在阈值之上的最大加速器数量。' } },
    ai2_hero: { name: { en: 'Hero configuration', zh: '英雄配置（hero configuration）' },
      def: { en: 'A system sized to win a benchmark headline rather than to match a real purchase.', zh: '为赢得基准测试头条而配置的系统，而非为匹配实际采购。' } },
    ai2_tbw: { name: { en: 'TB/W', zh: 'TB/W（每瓦 TB）' },
      def: { en: 'Capacity per watt. Drive-level and system-level figures differ widely, and vendors mix watt bases (maximum, typical, operating).', zh: '每瓦容量。驱动器层面与系统层面的数字差异很大，厂商还会混用不同的功耗口径（最大、典型、运行）。' } },
    ai2_bwtb: { name: { en: 'Bandwidth per TB', zh: '每 TB 带宽' },
      def: { en: 'Throughput a device delivers per unit of capacity. It falls as disks get bigger, because a disk’s streaming rate barely grows.', zh: '设备每单位容量提供的吞吐量。磁盘越大，这一数值越低，因为磁盘的流式传输速率几乎不增长。' } },
  });

  // ================================================================ 1. NVIDIA
  const rungs = [
    { kind: 'net', l: { en: 'GDS support / self-cert', zh: 'GDS 支持 / 自我认证' }, s: { en: 'GPUDirect Storage path works', zh: 'GPUDirect Storage 路径可用' }, ep: null },
    { kind: 'compute', l: 'NVCS Foundation', s: { en: 'up to 256 GPUs', zh: '最多 256 个 GPU' }, ep: { en: 'FB//S500 ✓ (Mar 2025)\nEXA ✓ listed (Dec 2026)', zh: 'FB//S500 ✓（2025 年 3 月）\nEXA ✓ 已列入（2026 年 12 月）' } },
    { kind: 'compute', l: 'NVCS Enterprise', s: { en: 'up to 4,000 GPUs', zh: '最多 4,000 个 GPU' }, ep: { en: 'FB//S500 ✓ (Mar 2025)\nEXA: not listed', zh: 'FB//S500 ✓（2025 年 3 月）\nEXA：未列入' } },
    { kind: 'client', l: 'DGX BasePOD', s: { en: '2 to dozens of DGX nodes', zh: '2 台到数十台 DGX 节点' }, ep: { en: '✓ via Cisco FlashStack (Nov 2023)', zh: '✓ 经由 Cisco FlashStack（2023 年 11 月）' } },
    { kind: 'client', l: 'DGX SuperPOD', s: { en: 'per-SU tiers, re-run each GPU generation', zh: '按 SU 分级，每代 GPU 重新测试' }, ep: { en: 'FB//S500 ✓ (Nov 2024)\nEXA: not listed', zh: 'FB//S500 ✓（2024 年 11 月）\nEXA：未列入' } },
    { kind: 'memory', l: { en: 'NCP HPS + NVCS NCP level', zh: 'NCP HPS + NVCS NCP 级别' }, s: { en: 'order of 100,000 GPUs + cloud rules', zh: '约 100,000 个 GPU 量级 + 云级要求' }, ep: { en: 'FB//S500 ✓ (HGX design)\nEXA: not listed', zh: 'FB//S500 ✓（HGX 设计）\nEXA：未列入' } },
  ];
  const ladderSvg = Svg.wrap(680, 400,
    rungs.map((r, i) => {
      const x = 16 + 34 * i, y = 344 - 60 * i;
      return Svg.box(`ai2-rung-${i}`, x, y, 262, 46, r.l, { kind: r.kind, sub: r.s }) +
        (r.ep ? Svg.text(x + 276, y + 23, r.ep, 'note', 'start') : '');
    }).join('') +
    Svg.text(16, 22, { en: 'More GPUs, more tests ↑', zh: 'GPU 越多、测试越多 ↑' }, 'title', 'start') +
    Svg.text(16, 60, { en: 'NVCS levels are\nearned in order', zh: 'NVCS 各级别\n须依次取得' }, 'note', 'start') +
    Svg.text(16, 122, { en: 'BasePOD and\nSuperPOD: separate', zh: 'BasePOD、SuperPOD\n为单独名录' }, 'note', 'start') +
    Svg.text(462, 22, { en: 'Everpure, Dec 2026', zh: 'Everpure（2026 年 12 月）' }, 'title', 'start') +
    Svg.text(300, 367, { en: 'A gate, not a grade: the list is unordered and non-exclusive', zh: '是门槛而非评级：名单无序且非排他' }, 'note', 'start')
  );

  const cx = (r, tEn, tZh, dEn, dZh) => ({ r, t: { en: tEn, zh: tZh }, d: dEn ? { en: dEn, zh: dZh } : null });
  const NONE = (dEn, dZh) => cx(0, 'None found', '未发现', dEn || 'No public source located as of 2026-12-23. “None found” is not confirmed absence.', dZh || '截至 2026-12-23 未找到公开来源。“未发现”并非确认不存在。');
  const UNV = (tEn, tZh, dEn, dZh) => cx(null, tEn, tZh, dEn, dZh);
  const certRows = [
    { key: 'eps', group: 'ep', label: { en: 'Everpure — FlashBlade//S', zh: 'Everpure — FlashBlade//S' }, cells: {
      spod: cx(3, 'FB//S500, Nov 2024', 'FB//S500，2024 年 11 月', 'FlashBlade//S500 gained DGX SuperPOD certification in November 2024.', 'FlashBlade//S500 于 2024 年 11 月获得 DGX SuperPOD 认证。'),
      bpod: cx(3, 'Via Cisco FlashStack, Nov 2023', '经由 Cisco FlashStack，2023 年 11 月', 'Cisco’s FlashStack for AI design with Pure Storage was added to NVIDIA BasePOD validation in November 2023.', 'Cisco 与 Pure Storage 的 FlashStack for AI 设计于 2023 年 11 月纳入 NVIDIA BasePOD 验证。'),
      ncp: cx(3, 'HPS: HGX H200/B200, Mar 2025', 'HPS：HGX H200/B200，2025 年 3 月', 'FlashBlade//S certified as high-performance storage for NVIDIA Cloud Partner designs on HGX H200/B200 (March 2025); Everpure also publishes an NCP reference architecture for FlashBlade//S500. On NVIDIA’s December 2026 list the //S500 entry at NCP level links only an HGX design; most rivals’ entries link both HGX and GBx00 NVL72.', 'FlashBlade//S 于 2025 年 3 月获得 HGX H200/B200 的 NCP 高性能存储认证；Everpure 还发布了 FlashBlade//S500 的 NCP 参考架构。在 NVIDIA 2026 年 12 月的名录中，//S500 的 NCP 级条目只链接到一套 HGX 设计；多数对手的条目同时链接 HGX 和 GBx00 NVL72。'),
      nvcs: cx(3, 'FB//S500: all three levels', 'FB//S500：三个级别均已列入', 'FlashBlade//S500 reached Foundation and Enterprise in March 2025 and is on NVIDIA’s NCP-level list as of December 2026. No Everpure product is on the separate object-storage list.', 'FlashBlade//S500 于 2025 年 3 月取得 Foundation 和 Enterprise 级别，并在 2026 年 12 月的 NCP 级名录中。Everpure 没有产品列入单独的对象存储名录。'),
      adp: cx(3, 'ADP in FlashBlade; Data Stream; STX partner', 'FlashBlade 集成 ADP；Data Stream；STX 合作伙伴', 'AI Data Platform integrated into FlashBlade (March 2025); Data Stream ingest-to-inference pipeline (June 2026); BlueField-4 STX co-design partner.', 'FlashBlade 集成 AI Data Platform（2025 年 3 月）；从摄取到推理的 Data Stream 管道（2026 年 6 月）；BlueField-4 STX 联合设计伙伴。') } },
    { key: 'epx', group: 'ep', label: { en: 'Everpure — FlashBlade//EXA', zh: 'Everpure — FlashBlade//EXA' }, note: { en: 'GA June 2025', zh: '2025 年 6 月正式发布' }, cells: {
      spod: cx(0, 'Not listed', '未列入', 'NVIDIA’s DGX SuperPOD list carries FlashBlade//S500, not EXA (read 2026-12-23).', 'NVIDIA 的 DGX SuperPOD 名录中是 FlashBlade//S500，不是 EXA（2026-12-23 查阅）。'),
      bpod: NONE(),
      ncp: cx(1, 'NCP targeted; not listed', '以 NCP 为目标；未列入', 'In March 2026 Everpure called EXA’s NVIDIA-Certified Storage validation a step toward the NCP level. As of 2026-12-23 EXA is not on NVIDIA’s NCP list. Because the levels are sequential, it still needs Enterprise first, so rivals can say it lacks the badge for exactly the deals it targets.', '2026 年 3 月，Everpure 称 EXA 的 NVIDIA-Certified Storage 验证是迈向 NCP 级别的一步。截至 2026-12-23，EXA 不在 NVIDIA 的 NCP 名录上。由于各级别须依次取得，它还要先拿到 Enterprise，因此竞争对手可以说，恰恰在 EXA 瞄准的交易中，它还没有相应认证。'),
      nvcs: cx(2, 'Foundation only (Dec 2026)', '仅 Foundation（2026 年 12 月）', 'Listed at Foundation level, for deployments of up to 256 GPUs, on NVIDIA’s certified-systems list as of December 2026. Foundation covers RTX PRO and HGX servers only; NVL72 racks start at Enterprise (up to 4,000 GPUs), where EXA is not listed. NVIDIA’s page does not say when EXA was added.', '截至 2026 年 12 月，在 NVIDIA 认证系统名录中列为 Foundation 级别，适用于最多 256 个 GPU 的部署。Foundation 只覆盖 RTX PRO 和 HGX 服务器；NVL72 机柜从 Enterprise（最多 4,000 个 GPU）开始，而 EXA 不在该名录上。NVIDIA 页面没有说明 EXA 何时列入。'),
      adp: cx(1, 'STX alignment announced', '已宣布与 STX 对齐', 'In March 2026 Everpure said it was aligning EXA with NVIDIA’s STX architecture; Everpure is one of the twelve STX co-design partners. It also names EXA in its plan for NVIDIA’s December 2026 data-processing architecture; validated configurations are still in development.', '2026 年 3 月，Everpure 表示正使 EXA 与 NVIDIA 的 STX 架构对齐；Everpure 是十二家 STX 联合设计伙伴之一。它还在支持 NVIDIA 2026 年 12 月数据处理参考架构的计划中点名 EXA，经验证的配置仍在开发中。') } },
    { key: 'vast', group: 'spec', label: 'VAST Data', cells: {
      spod: cx(3, 'May 2023 (first enterprise NAS)', '2023 年 5 月（首个企业级 NAS）'),
      bpod: UNV('Earlier DGX POD RA — unverified', '更早的 DGX POD RA——未核实', 'An earlier DGX POD reference architecture exists; the atlas could not verify a BasePOD validation.', '存在更早的 DGX POD 参考架构；图谱无法核实其 BasePOD 验证。'),
      ncp: cx(3, 'HPS, Jul 2024', 'HPS，2024 年 7 月'),
      nvcs: cx(3, 'All three levels', '三个级别均已列入', 'CNode with the BlueField-3 DBox is listed at Foundation, Enterprise and NCP level, and so is the EBox, except that its AMD Turin version is at Foundation only (read 2026-12-23). VAST is also on the separate object-storage list, at Foundation level.', 'CNode 搭配 BlueField-3 DBox 在 Foundation、Enterprise 和 NCP 三个级别均已列入；EBox 也是如此，但其 AMD Turin 版本仅列入 Foundation（2026-12-23 查阅）。VAST 也在单独的对象存储名录上，为 Foundation 级别。'),
      adp: cx(3, 'InsightEngine (ADP launch); STX partner', 'InsightEngine（ADP 首发）；STX 合作伙伴') } },
    { key: 'weka', group: 'spec', label: 'WEKA', cells: {
      spod: cx(3, 'WEKApod, Mar 2024; Nitro/Prime 2025', 'WEKApod，2024 年 3 月；Nitro/Prime 2025'),
      bpod: cx(3, 'Yes (H100)', '有（H100）'),
      ncp: cx(3, 'HPS, Sep 2024', 'HPS，2024 年 9 月'),
      nvcs: cx(3, 'All three levels', '三个级别均已列入', 'WEKApod Nitro is listed at Foundation and Enterprise level; WEKA’s Qualified Program configurations (Nitro and Prime) are listed at all three levels, NCP included (read 2026-12-23).', 'WEKApod Nitro 列入 Foundation 和 Enterprise；WEKA Qualified Program 的 Nitro 和 Prime 配置则在包括 NCP 在内的三个级别均已列入（2026-12-23 查阅）。'),
      adp: cx(3, 'ADP launch; STX partner', 'ADP 首发；STX 合作伙伴') } },
    { key: 'ddn', group: 'spec', label: 'DDN', cells: {
      spod: cx(3, 'Since DGX A100 era; runs Selene and Eos', '自 DGX A100 时代起；支撑 Selene 和 Eos', 'Certified since the DGX A100 era, and NVIDIA’s own Selene and Eos clusters run on DDN (Eos: 48 AI400X2 units, ~4 TB/s, company-stated). No certificate matches that reference.', '自 DGX A100 时代起即获认证，NVIDIA 自己的 Selene 和 Eos 集群运行在 DDN 上（Eos：48 台 AI400X2，约 4 TB/s，公司自述）。任何证书都比不上这一背书。'),
      bpod: cx(3, 'Yes, 2022 RAs', '有，2022 年 RA'),
      ncp: cx(3, 'HPS, Aug 2024', 'HPS，2024 年 8 月'),
      nvcs: cx(3, 'AI400X3: all three levels', 'AI400X3：三个级别均已列入', 'AI400X3 and AI400X3i are listed at Foundation, Enterprise and NCP level (read 2026-12-23).', 'AI400X3 和 AI400X3i 在 Foundation、Enterprise 和 NCP 三个级别均已列入（2026-12-23 查阅）。'),
      adp: cx(3, 'Infinia (ADP launch); STX partner', 'Infinia（ADP 首发）；STX 合作伙伴') } },
    { key: 'hs', group: 'spec', label: 'Hammerspace', cells: {
      spod: cx(0, 'Not listed', '未列入'), bpod: NONE(), ncp: cx(0, 'Not listed', '未列入'),
      nvcs: cx(0, 'Not listed (Dec 2026)', '未列入（2026 年 12 月）'),
      adp: cx(3, 'AI Data Platform on NVIDIA design, GA Mar 2026', '基于 NVIDIA 设计的 AI Data Platform，2026 年 3 月正式发布', 'Hammerspace’s AI Data Platform, built on NVIDIA’s reference design, went GA in March 2026; it self-certified GPUDirect Storage in February 2024.', 'Hammerspace 基于 NVIDIA 参考设计的 AI Data Platform 于 2026 年 3 月正式发布；它在 2024 年 2 月完成了 GPUDirect Storage 自我认证。') } },
    { key: 'netapp', group: 'inc', label: 'NetApp', cells: {
      spod: cx(3, 'AFF A90, Mar 2025; AFX 1K also listed', 'AFF A90，2025 年 3 月；AFX 1K 也已列入', 'AFF A90 was certified in March 2025 and AFX 1K is now on the same list (read 2026-12-23). An EF600/BeeGFS design came earlier.', 'AFF A90 于 2025 年 3 月获得认证，AFX 1K 如今也在同一名录上（2026-12-23 查阅）。更早还有 EF600/BeeGFS 方案。'),
      bpod: cx(3, 'AIPod', 'AIPod'),
      ncp: cx(3, 'AFF A90, Mar 2025', 'AFF A90，2025 年 3 月'),
      nvcs: cx(3, 'AFF A90: all three levels; AFX 1K: to Enterprise', 'AFF A90：三个级别；AFX 1K：至 Enterprise', 'AFF A90 is listed at Foundation, Enterprise and NCP level; the disaggregated AFX 1K at Foundation and Enterprise (read 2026-12-23).', 'AFF A90 在 Foundation、Enterprise 和 NCP 三个级别均已列入；分解式的 AFX 1K 列入 Foundation 和 Enterprise（2026-12-23 查阅）。'),
      adp: cx(3, 'AIPod / AI Data Engine; STX partner', 'AIPod / AI Data Engine；STX 合作伙伴') } },
    { key: 'dell', group: 'inc', label: 'Dell', cells: {
      spod: cx(3, 'PowerScale F710, Mar 2024 (first Ethernet)', 'PowerScale F710，2024 年 3 月（首个以太网存储）'),
      bpod: UNV('Unverified', '未核实', 'The atlas could not verify a BasePOD validation for Dell storage.', '图谱无法核实 Dell 存储的 BasePOD 验证。'),
      ncp: cx(3, 'F710: NCP level (Dec 2026)', 'F710：NCP 级别（2026 年 12 月）', 'PowerScale F710 is on NVIDIA’s NCP-level certified-storage list (read 2026-12-23). The atlas could not verify a separate HPS certification.', 'PowerScale F710 在 NVIDIA 认证存储的 NCP 级名录上（2026-12-23 查阅）。图谱无法核实其是否另有 HPS 认证。'),
      nvcs: cx(3, 'F710: all three levels; Exascale: Foundation', 'F710：三个级别；Exascale：Foundation', 'PowerScale F710 is listed at Foundation, Enterprise and NCP level. Software-defined PowerScale on Dell’s Exascale platform reached Foundation level by November 2026.', 'PowerScale F710 在 Foundation、Enterprise 和 NCP 三个级别均已列入。到 2026 年 11 月，运行在 Dell Exascale 平台上的软件定义 PowerScale 达到 Foundation 级别。'),
      adp: cx(3, 'Dell AI Data Platform; STX partner', 'Dell AI Data Platform；STX 合作伙伴') } },
    { key: 'hpe', group: 'inc', label: 'HPE', cells: {
      spod: cx(0, 'Not listed', '未列入', 'HPE is not on NVIDIA’s DGX SuperPOD storage list (read 2026-12-23).', 'HPE 不在 NVIDIA 的 DGX SuperPOD 存储名录上（2026-12-23 查阅）。'),
      bpod: cx(3, 'GreenLake for File (VAST-based)', 'GreenLake for File（基于 VAST）'),
      ncp: cx(0, 'Not listed', '未列入', 'HPE is missing from NVIDIA’s Enterprise and NCP file-storage lists (read 2026-12-23).', 'HPE 不在 NVIDIA 的 Enterprise 和 NCP 文件存储名录上（2026-12-23 查阅）。'),
      nvcs: cx(2, 'X10000: Foundation, file + object', 'X10000：Foundation，文件 + 对象', 'X10000 reached Foundation level for object in March 2026 and, per HPE, is now the first platform certified for both file and object. ClusterStor E2000, HPE’s Lustre system, is also at Foundation. Neither is on the Enterprise list.', 'X10000 于 2026 年 3 月取得对象存储的 Foundation 级别；据 HPE 称，如今它是首个同时获得文件和对象认证的平台。HPE 的 Lustre 系统 ClusterStor E2000 也为 Foundation 级别。两者都不在 Enterprise 名录上。'),
      adp: cx(3, 'ADP launch; STX partner', 'ADP 首发；STX 合作伙伴') } },
    { key: 'ibm', group: 'inc', label: 'IBM', cells: {
      spod: cx(3, 'Storage Scale System 6000, Aug 2024', 'Storage Scale System 6000，2024 年 8 月'),
      bpod: cx(3, 'Yes (IBM-stated)', '有（IBM 自述）'),
      ncp: cx(3, 'Yes (IBM-stated)', '有（IBM 自述）'),
      nvcs: cx(3, 'System 6000: all three levels', 'System 6000：三个级别均已列入', 'Storage Scale System 6000 is listed at Foundation, Enterprise and NCP level; the smaller System 3500 at Foundation only (read 2026-12-23).', 'Storage Scale System 6000 在 Foundation、Enterprise 和 NCP 三个级别均已列入；较小的 System 3500 仅列入 Foundation（2026-12-23 查阅）。'),
      adp: cx(3, 'Storage Scale AI Data Platform; STX partner', 'Storage Scale AI Data Platform；STX 合作伙伴') } },
    { key: 'hitachi', group: 'inc', label: 'Hitachi Vantara', cells: {
      spod: cx(0, 'Not listed', '未列入', 'Hitachi Vantara said in 2024 that it was pursuing SuperPOD certification. It is not on NVIDIA’s list as read on 2026-12-23.', 'Hitachi Vantara 曾在 2024 年表示正在申请 SuperPOD 认证。截至 2026-12-23 查阅时，它不在 NVIDIA 的名录上。'),
      bpod: cx(3, 'Hitachi iQ, Jul 2024', 'Hitachi iQ，2024 年 7 月'),
      ncp: cx(3, 'HCSF: NCP level (Dec 2026)', 'HCSF：NCP 级别（2026 年 12 月）', 'Hitachi’s HCSF is on NVIDIA’s NCP-level certified-storage list (read 2026-12-23).', 'Hitachi 的 HCSF 在 NVIDIA 认证存储的 NCP 级名录上（2026-12-23 查阅）。'),
      nvcs: cx(3, 'HCSF: all three levels', 'HCSF：三个级别均已列入'),
      adp: cx(3, 'ADP launch; STX partner', 'ADP 首发；STX 合作伙伴') } },
    { key: 'nutanix', group: 'inc', label: 'Nutanix', cells: {
      spod: cx(0, 'Not listed', '未列入'), bpod: NONE(), ncp: cx(0, 'Not listed', '未列入'),
      nvcs: cx(3, 'Foundation and Enterprise', 'Foundation 和 Enterprise', 'Nutanix Unified Storage Elite is listed at Foundation and Enterprise level, not at NCP level (read 2026-12-23).', 'Nutanix Unified Storage Elite 列入 Foundation 和 Enterprise，未列入 NCP 级别（2026-12-23 查阅）。'),
      adp: cx(3, 'ADP launch; STX partner', 'ADP 首发；STX 合作伙伴') } },
  ];

  function nvidiaHTML() {
    return P(
      `NVIDIA publishes reference designs for AI clusters — BasePOD, SuperPOD, NVIDIA Cloud Partner (NCP) and Enterprise — and each names the storage that passed NVIDIA’s tests. A vendor missing from the list is usually not in the deal. But about a dozen vendors hold NVIDIA storage certifications, so the list decides <strong>who may compete, not who wins</strong>.`,
      `NVIDIA 为 AI 集群发布参考设计——BasePOD、SuperPOD、NVIDIA Cloud Partner（NCP）和 Enterprise——每一套都会列出通过其测试的存储产品。不在名单上的厂商，通常也就进不了这笔交易。但约有十几家厂商持有 NVIDIA 存储认证，因此这份名单决定的是<strong>谁有资格参赛，而不是谁胜出</strong>。`) +
      UI.figure(ladderSvg, { en: 'The certification ladder, roughly by cluster size. The three NVIDIA-Certified Storage (NVCS) levels are sequential: Foundation, then Enterprise, then NCP. BasePOD and SuperPOD are separate programs. Right: Everpure’s status as of Dec 2026 (atlas Ch 34).', zh: '认证阶梯，大致按集群规模排列。NVIDIA-Certified Storage（NVCS）的三个级别须依次取得：先 Foundation，再 Enterprise，最后 NCP。BasePOD 和 SuperPOD 是单独的计划。右侧：Everpure 截至 2026 年 12 月的状态（图谱第 34 章）。' }) +
      P(`Most test details sit on NVIDIA’s partner portals, but the public anchors show the bar. ${G('ai2_nvcs', 'NVIDIA-Certified Storage')} (launched March 2025) sets its levels by deployment size: Foundation for up to 256 GPUs, Enterprise for up to 4,000, NCP for the order of 100,000. A vendor must pass them in that order. The tests cover training, inference, KV-cache, retrieval and checkpoint I/O. ${G('ai2_superpod', 'SuperPOD')} certification publishes a storage table per GPU generation: the DGX B200 design asks, per 256-GPU scalable unit, 40 GB/s of read at “standard” and 125 GB/s at “enhanced”. ${G('ai2_ncp', 'NCP')} adds cloud-grade operations: high-speed file-system uptime above 99.5% per PB, and data-movement systems in place about eight weeks before GPU handover.`,
        `大部分测试细节都放在 NVIDIA 的合作伙伴门户上，但公开的锚点足以说明门槛高低。${G('ai2_nvcs', 'NVIDIA-Certified Storage')}（2025 年 3 月推出）按部署规模划分级别：Foundation 对应最多 256 个 GPU，Enterprise 最多 4,000 个，NCP 约 100,000 个量级；厂商须依次通过。测试涵盖训练、推理、KV 缓存、检索和检查点 I/O。${G('ai2_superpod', 'SuperPOD')} 认证为每一代 GPU 公布一张存储性能表：DGX B200 设计要求每个 256 GPU 的可扩展单元在“standard”级别达到 40 GB/s 读取，在“enhanced”级别达到 125 GB/s。${G('ai2_ncp', 'NCP')} 再加上云级运维要求：高速文件系统按每 PB 计可用时间高于 99.5%，数据移动系统须在 GPU 交付前约八周到位。`) +
      UI.callout('example',
        `<p><strong>How high is the floor?</strong> Enhanced B200 read is 125 GB/s ÷ 256 GPUs ≈ <strong>0.49 GB/s per GPU</strong> (standard: 40 ÷ 256 ≈ 0.16). NVIDIA’s own guidance for read-heavy image or video training is about 4 GB/s per GPU — eight times the enhanced tier. WEKA claimed 720 GB/s of read from one eight-node WEKApod at its 2024 SuperPOD certification${CL('vendor')}, beating the four-SU enhanced target (4 × 125 = 500 GB/s) with a single small appliance.</p><p>Certification says the system will not starve a text-LLM training job. It does not separate the top vendors.</p>`,
        `<p><strong>底线到底有多高？</strong>Enhanced 级别 B200 读取为 125 GB/s ÷ 256 个 GPU ≈ <strong>每 GPU 0.49 GB/s</strong>（standard 级别：40 ÷ 256 ≈ 0.16）。NVIDIA 自己对以读取为主的图像或视频训练的指引约为每 GPU 4 GB/s——是 enhanced 层级的八倍。WEKA 声称在其 2024 年 SuperPOD 认证中，单个八节点 WEKApod 即可提供 720 GB/s 读取${CL('vendor')}，一台小型设备就超过了四个 SU 的 enhanced 目标（4 × 125 = 500 GB/s）。</p><p>认证说明的是该系统不会让文本 LLM 训练任务“饿死”，但无法区分头部厂商的高下。</p>`) +
      `<h3>${T('What certification proves — and what it does not', '认证能证明什么、不能证明什么')}</h3>` +
      UI.table([{ en: 'Certification shows', zh: '认证能证明' }, { en: 'Certification does not show', zh: '认证不能证明' }], [
        [{ en: 'Interoperates with NVIDIA’s stack (GDS, RDMA, Spectrum-X or InfiniBand, Base Command)', zh: '与 NVIDIA 技术栈互操作（GDS、RDMA、Spectrum-X 或 InfiniBand、Base Command）' }, { en: 'Price-performance, $/TB or power per TB', zh: '性价比、$/TB 或每 TB 功耗' }],
        [{ en: 'Meets a published throughput floor at a stated scale', zh: '在给定规模下达到公布的吞吐量底线' }, { en: 'Behaviour at 80% full, during rebuilds, or under mixed tenants', zh: '在 80% 容量占用时、重建期间或多租户混合负载下的表现' }],
        [{ en: 'NVIDIA support and sales teams know the configuration', zh: 'NVIDIA 的支持和销售团队熟悉该配置' }, { en: 'Effective capacity after data reduction', zh: '数据缩减后的有效容量' }],
        [{ en: 'The vendor will re-qualify on the next GPU generation', zh: '厂商会在下一代 GPU 上重新认证' }, { en: 'Long-run reliability, upgrade disruption, operations staffing', zh: '长期可靠性、升级造成的中断、运维人员配置' }],
        [{ en: 'Inclusion in reference bills of materials', zh: '被纳入参考物料清单' }, { en: 'Any ranking: the list is unordered and non-exclusive', zh: '任何排名：该名单无序且非排他' }],
      ]) +
      P(`<strong>NVIDIA keeps moving into the storage box.</strong> The <em>AI Data Platform</em> (March 2025; ten launch partners, Pure Storage among them) is a reference design that puts RTX PRO 6000 Blackwell GPUs, BlueField DPUs and NVIDIA retrieval software (the AI-Q blueprint calling NeMo Retriever) inside storage, so data is extracted, embedded and indexed where it lives; Everpure’s Data Stream (June 2026) is built on it. ${G('ai2_stx', 'BlueField-4 STX')} (GTC, March 2026) goes further: a modular storage reference architecture on Vera Rubin, BlueField-4 and Spectrum-X whose first rack-scale implementation, CMX, standardizes the KV-cache (“context memory”) tier. Twelve storage vendors — Everpure, VAST, WEKA, DDN, Dell and NetApp among them — are co-design partners. STX is a blueprint NVIDIA distributes, not a box it sells. The risk is that storage software becomes a tenant on NVIDIA’s controller silicon, the way fabless designs build on a foundry’s process.`,
        `<strong>NVIDIA 正不断进入存储设备内部。</strong><em>AI Data Platform</em>（2025 年 3 月；十家首发合作伙伴，Pure Storage 位列其中）是一套参考设计，把 RTX PRO 6000 Blackwell GPU、BlueField DPU 和 NVIDIA 检索软件（调用 NeMo Retriever 的 AI-Q 蓝图）放进存储，使数据在其所在位置被提取、嵌入和索引；Everpure 的 Data Stream（2026 年 6 月）即基于这一设计。${G('ai2_stx', 'BlueField-4 STX')}（2026 年 3 月 GTC）走得更远：这是一种基于 Vera Rubin、BlueField-4 和 Spectrum-X 的模块化存储参考架构，其首个机架级实现 CMX 将 KV 缓存（“上下文内存”）层标准化。包括 Everpure、VAST、WEKA、DDN、Dell 和 NetApp 在内的十二家存储厂商是联合设计伙伴。STX 是 NVIDIA 分发的蓝图，而不是它出售的设备。风险在于存储软件变成 NVIDIA 控制器芯片上的“租户”，就像无晶圆厂设计依托代工厂的工艺一样。`) +
      P(`<strong>But NVIDIA also changes its mind.</strong> Its <em>Reference Architecture for Data Processing</em> (December 2026) covers scan-heavy work: agents and analytics engines reading whole tables. Here storage moves <em>off</em> BlueField-4 and onto the GPUs’ own network (ConnectX SuperNICs and Spectrum-X). The reason is arithmetic: NVIDIA’s modelling says each GPU needs at least 35 GB/s from storage or it starts to idle, while one BlueField-4 shared by eight GPUs gives only 12.5 GB/s each. BlueField-4 stays in the Vera Rubin NVL72 design. Nine storage partners are named: DDN, Dell, Everpure, Hitachi Vantara, HPE, IBM, NetApp, VAST and WEKA. Everpure names FlashBlade//S500 and //EXA, but calls it a plan; validated configurations are still in development.`,
        `<strong>但 NVIDIA 也会改主意。</strong>其 2026 年 12 月发布的<em>数据处理参考架构</em>（Reference Architecture for Data Processing）针对大量扫描的工作：智能体和分析引擎整表读取数据。在这里，存储从 BlueField-4 上<em>移走</em>，改接 GPU 自己的网络（ConnectX SuperNIC 和 Spectrum-X）。原因是一道算术题：按 NVIDIA 的模型，每个 GPU 至少需要 35 GB/s 的存储带宽，否则就开始闲置；而一块 BlueField-4 由八个 GPU 共享，每个只能分到 12.5 GB/s。BlueField-4 仍保留在 Vera Rubin NVL72 设计中。九家存储合作伙伴被点名：DDN、Dell、Everpure、Hitachi Vantara、HPE、IBM、NetApp、VAST 和 WEKA。Everpure 点名 FlashBlade//S500 和 //EXA，但称之为计划，经验证的配置仍在开发中。`) +
      `<h3>${T('How deals flow through NVIDIA’s reference designs', '交易如何经由 NVIDIA 参考设计流转')}</h3>` +
      `<div class="grid c3" style="margin:12px 0 16px">` +
      `<div class="card"><h4>${T('Path 1 · NVIDIA-led SuperPOD sale', '路径 1 · NVIDIA 主导的 SuperPOD 销售')}</h4>` +
      P('The customer picks storage from the certified list, and NVIDIA’s team influences the choice. Typical buyers: enterprises, sovereign projects, research labs.', '客户从认证名单中挑选存储，NVIDIA 团队对选择施加影响。典型买方：企业、主权项目、研究实验室。') + `</div>` +
      `<div class="card"><h4>${T('Path 2 · Server-OEM AI factory', '路径 2 · 服务器 OEM 的 AI 工厂')}</h4>` +
      P('The OEM’s own storage is the default. Dell bundles PowerScale, ObjectScale and its Lightning file system; HPE sells X10000 alongside VAST-based GreenLake for File. Cisco has no storage, so its Secure AI Factory lists partners — which is why Everpure’s FlashStack in Cisco AI PODs matters. Integrators such as WWT, SHI, ePlus and AHEAD feed this path.', 'OEM 自有存储是默认选项。Dell 捆绑 PowerScale、ObjectScale 及其 Lightning 文件系统；HPE 在销售 X10000 的同时销售基于 VAST 的 GreenLake for File。Cisco 没有存储产品，因此其 Secure AI Factory 列出多家合作伙伴——这正是 Everpure 在 Cisco AI POD 中的 FlashStack 之所以重要的原因。WWT、SHI、ePlus、AHEAD 等集成商也为这条路径输送交易。') + `</div>` +
      `<div class="card"><h4>${T('Path 3 · NCP or neocloud build', '路径 3 · NCP 或新兴 GPU 云建设')}</h4>` +
      P('Neoclouds run their own bake-offs and qualify several vendors: CoreWeave lists VAST, WEKA, DDN, IBM and Pure Storage. One decision can be huge — see the next subsection.', '新兴 GPU 云自行组织比拼测试，并认证多家厂商：CoreWeave 列出了 VAST、WEKA、DDN、IBM 和 Pure Storage。单个决策的规模可能非常大——见下一小节。') + `</div>` +
      `</div>` +
      P(`<strong>Favoured lanes.</strong> NVIDIA also invests in some vendors it certifies: VAST (its 2021 Series D and the 2026 Series F at a US$30B valuation${CL('company')}) and WEKA (the US$140M Series E in 2024${CL('company')}). DDN’s tie is operational: NVIDIA’s own clusters run on it. No public evidence shows certification favours portfolio companies — the pass lists include almost everyone. Read honestly, NVIDIA is less a kingmaker than <strong>a toll booth with favoured lanes</strong>: it sets the entry fee (re-certify every GPU generation, adopt each new NVIDIA interface) and profits from a crowded field of compliant suppliers.`,
        `<strong>优先车道。</strong>NVIDIA 还投资了部分它所认证的厂商：VAST（2021 年 D 轮，以及 2026 年估值 US$30B 的 F 轮${CL('company')}）和 WEKA（2024 年 US$140M 的 E 轮${CL('company')}）。DDN 的关系是运营层面的：NVIDIA 自己的集群运行在 DDN 上。没有公开证据表明认证偏向 NVIDIA 投资组合中的公司——通过名单几乎囊括了所有厂商。客观地看，NVIDIA 与其说是造王者，不如说是<strong>一个设有优先车道的收费站</strong>：它设定入场费（每代 GPU 重新认证、采纳每一个新的 NVIDIA 接口），并从一群合规供应商的激烈竞争中获利。`) +
      P(`<strong>One thing to watch.</strong> Jensen Huang resigned on 11 November 2026 and was reinstated as President, CEO and director on 23 November, and a committee of independent directors is continuing an investigation; because NVIDIA’s certifications and reference designs gate AI storage deals, the continuity of these programmes matters to every vendor in the table below.`,
        `<strong>值得留意的一点。</strong>Jensen Huang 于 2026 年 11 月 11 日辞职，并于 11 月 23 日复任总裁、CEO 兼董事，由独立董事组成的委员会仍在继续一项调查；由于 NVIDIA 的认证和参考设计是 AI 存储交易的门槛，这些计划能否保持连续，对下表中的每家厂商都很重要。`) +
      UI.callout('bridge',
        `<p>Being on a foundry’s IP-ecosystem list (TSMC’s Open Innovation Platform) or a reference board’s approved-vendor list does not win a socket — but being off it loses one. And the platform owner decides when the list is re-qualified: usually every product generation. NVIDIA’s storage certifications work the same way.</p>`,
        `<p>进入晶圆代工厂的 IP 生态名单（TSMC 的 Open Innovation Platform）或某块参考板的合格供应商名单，并不能赢得插槽（socket）——但不在名单上就一定会丢掉它。而且由平台所有者决定名单何时重新认证：通常是每一代产品。NVIDIA 的存储认证也是如此。</p>`) +
      `<h3>${T('Who holds which badge', '谁持有哪枚徽章')}</h3>` +
      P('The symbols record certification <em>status</em>, not product quality. Filter by vendor type, focus a program, and click any cell for the detail.', '符号记录的是认证<em>状态</em>，而非产品质量。可按厂商类型筛选、聚焦某个计划，并点击任一单元格查看详情。') +
      `<div id="${SID}-mx-cert"></div>` +
      `<div class="small">${T('<strong>Legend:</strong> ● confirmed in a public source · ◐ confirmed at the lowest level only · ○ announced or in progress · ✕ none found (no public source located — not confirmed absence) · no symbol: the atlas could not verify. Status as of 2026-12-23 (atlas Ch 34, Table 34.2).', '<strong>图例：</strong>● 有公开来源确认 · ◐ 仅确认最低级别 · ○ 已宣布或进行中 · ✕ 未发现（未找到公开来源——并非确认不存在）· 无符号：图谱无法核实。状态截至 2026-12-23（图谱第 34 章，表 34.2）。')}</div>` +
      UI.callout('why',
        `<p>FlashBlade//S holds the full set. The gap is <strong>FlashBlade//EXA</strong>, aimed at the largest AI and neocloud deals but, as of December 2026, listed only at Foundation level, for up to 256 GPUs. It still needs Enterprise and then NCP, and it is not on the SuperPOD list. Saying “EXA has no NVIDIA certification” is now wrong; so is “EXA is NCP-certified”. Options a strategy team might evaluate, based on public information: treat “days from GPU launch to certified on each tier” as a product KPI; and be an early STX/CMX implementer so Purity’s data services run on whatever controller NVIDIA standardizes, rather than defending x86 controllers. Never say “we’re NVIDIA-certified, so we’re as good as VAST” — everyone is; it is the entry ticket.</p>`,
        `<p>FlashBlade//S 持有全套认证。缺口在于瞄准最大规模 AI 和新兴 GPU 云交易的 <strong>FlashBlade//EXA</strong>：截至 2026 年 12 月，它只列在 Foundation 级别，适用于最多 256 个 GPU。它还需要依次取得 Enterprise 和 NCP，也不在 SuperPOD 名录上。如今说“EXA 没有任何 NVIDIA 认证”是错的，说“EXA 已获 NCP 认证”同样是错的。基于公开信息，战略团队可能评估的选项：把“从 GPU 发布到在各层级获得认证所需的天数”作为产品 KPI；成为 STX/CMX 的早期实现者，使 Purity 的数据服务能运行在 NVIDIA 标准化的任何控制器上，而不是固守 x86 控制器。永远不要说“我们通过了 NVIDIA 认证，所以和 VAST 一样好”——人人都有认证，那只是入场券。</p>`);
  }

  // ================================================================ 2. Neoclouds
  function neoHTML() {
    const pill = (t, cls) => `<span class="pill ${cls || ''}">${t}</span>`;
    return P(
      `An <strong>AI factory</strong> is NVIDIA’s term for a data centre whose output is tokens. A ${G('ai2_neocloud', 'neocloud')} rents such factories out: CoreWeave, Nebius, Lambda, Crusoe and others sell GPU clusters by the hour or on multi-year contracts to labs, enterprises and even capacity-short hyperscalers. They now run at utility scale — CoreWeave had about 1.5 GW of active power by June 2026. Its Q3 2026 revenue was US$3.66B (+168%) against a backlog of about US$132.5B, and it guides 2026 capex to US$37–39B. Nebius guides about US$27B. The key difference from an enterprise: <strong>a neocloud buys storage as a product to resell, not as infrastructure to consume.</strong>`,
      `<strong>AI 工厂</strong>是 NVIDIA 提出的术语，指以 token 为产出的数据中心。${G('ai2_neocloud', '新兴 GPU 云')}则对外出租这类工厂：CoreWeave、Nebius、Lambda、Crusoe 等按小时或通过多年期合同，把 GPU 集群出售给实验室、企业，甚至算力紧缺的超大规模云厂商。它们如今已达公用事业级规模——到 2026 年 6 月，CoreWeave 的在运行电力约 1.5 GW；其 2026 年第三季度收入为 US$3.66B（+168%），在手订单约 US$132.5B，2026 年资本开支指引为 US$37–39B。Nebius 的指引约为 US$27B。与企业最关键的区别在于：<strong>新兴 GPU 云采购存储是为了转售，而非作为自用基础设施。</strong>`) +
      UI.callout('bridge',
        `<p>Hyperscalers resemble IDMs: they design their own storage stacks, as an IDM runs its own process. Neoclouds resemble a young pure-play foundry: they buy tools and compete on capacity, time-to-volume and yield (here, GPU utilisation). They adopt whatever the reference flow qualifies — NVIDIA’s NCP reference designs play the role of the PDK — and a vendor outside the qualified flow rarely gets evaluated.</p>`,
        `<p>超大规模云厂商类似 IDM：它们自行设计存储栈，就像 IDM 运营自己的工艺。新兴 GPU 云则像一家年轻的纯代工厂：采购设备，在产能、量产速度和良率（这里指 GPU 利用率）上竞争。参考流程认证什么，它们就采用什么——NVIDIA 的 NCP 参考设计扮演着 PDK 的角色——不在认证流程内的厂商很少能进入评估。</p>`) +
      `<h3>${T('How a neocloud buys differently', '新兴 GPU 云与企业的采购差异')}</h3>` +
      UI.table([{ en: 'Criterion', zh: '标准' }, { en: 'Why it matters to a neocloud', zh: '对新兴 GPU 云的重要性' }, { en: 'Architectures that score well', zh: '得分较高的架构' }], [
        [{ en: '<strong>Hard multi-tenancy and QoS</strong>', zh: '<strong>硬多租户与 QoS</strong>' }, { en: 'Hundreds of tenants share a cluster; a noisy or leaky neighbour is a lost customer', zh: '数百个租户共享一个集群；一个嘈杂或泄露数据的邻居就意味着失去一个客户' }, { en: 'VAST (built-in tenancy); WEKA; FlashBlade//EXA since its 2026 multi-tenancy/QoS release', zh: 'VAST（内置租户能力）；WEKA；FlashBlade//EXA（自 2026 年多租户/QoS 版本起）' }],
        [{ en: '<strong>API/Terraform provisioning and metering</strong>', zh: '<strong>API/Terraform 配置与计量</strong>' }, { en: 'Storage is sold self-service and billed per GB-month', zh: '存储以自助方式出售，按 GB-month 计费' }, { en: 'In-house object stores; VAST; WEKA', zh: '自建对象存储；VAST；WEKA' }],
        [{ en: '<strong>Throughput per rack and per watt</strong>', zh: '<strong>每机柜、每瓦吞吐量</strong>' }, { en: 'Power caps revenue; checkpoint bursts set sizing', zh: '电力封顶收入；检查点突发决定容量规划' }, { en: 'Disaggregated flash (VAST, FlashBlade//EXA); DDN appliances for raw GB/s', zh: '分解式闪存（VAST、FlashBlade//EXA）；追求原始 GB/s 的 DDN 一体机' }],
        [{ en: '<strong>NCP certification and STX roadmap</strong>', zh: '<strong>NCP 认证与 STX 路线图</strong>' }, { en: 'Entry ticket to reference designs and NVIDIA-led deals', zh: '进入参考设计和 NVIDIA 主导交易的入场券' }, { en: 'VAST, WEKA, DDN, Everpure, IBM, NetApp all pursue it', zh: 'VAST、WEKA、DDN、Everpure、IBM、NetApp 均在争取' }],
        [{ en: '<strong>Runs on the neocloud’s own hardware</strong>', zh: '<strong>运行在新兴 GPU 云自有硬件上</strong>' }, { en: 'One supply chain, spares pool and automation stack', zh: '统一的供应链、备件池和自动化栈' }, { en: 'Software-defined (WEKA, VAST software, Lightbits, in-house)', zh: '软件定义（WEKA、VAST 软件、Lightbits、自建）' }],
        [{ en: '<strong>Time-to-deploy at scale</strong>', zh: '<strong>规模化部署速度</strong>' }, { en: 'Storage milestones run weeks ahead of GPU handover; revenue starts at handover', zh: '存储就绪里程碑比 GPU 交付早数周；收入从交付时开始' }, { en: 'Vendors with pre-validated racks and field teams at scale', zh: '拥有预验证机柜和规模化现场团队的厂商' }],
        [{ en: '<strong>Consumption pricing and financing</strong>', zh: '<strong>消费式定价与融资</strong>' }, { en: 'Matches debt- and prepayment-funded capex', zh: '与债务和预付款资助的资本开支相匹配' }, { en: 'Subscription models (Evergreen//One, VAST/WEKA licences)', zh: '订阅模式（Evergreen//One、VAST/WEKA 许可）' }],
        [{ en: '<strong>Hybrid tiering to cheap capacity</strong>', zh: '<strong>向廉价容量的混合分层</strong>' }, { en: 'Margin on cold data; free-egress positioning', zh: '冷数据的利润空间；免出口流量费的定位' }, { en: 'Object-native designs; cloud capacity partners (Backblaze)', zh: '原生对象设计；云容量合作伙伴（Backblaze）' }],
      ]) +
      SRC({ en: 'Atlas Ch 35, Table 35.1. Price per TB matters less than tenancy, power, NVIDIA alignment and speed — which favours software-defined, disaggregated designs.', zh: '图谱第 35 章，表 35.1。每 TB 价格的重要性低于租户能力、电力、与 NVIDIA 的协同和速度——这有利于软件定义的分解式设计。' }) +
      UI.callout('example',
        `<p><strong>A neocloud’s storage P&amp;L is a utilisation business.</strong> CoreWeave lists Distributed File Storage at US$0.07 per GB-month — US$840 per TB-year. Assume, for illustration only, an all-in cost of US$1,000 per usable TB over four years. Fully sold, four years of list revenue is US$3,360 against US$1,000 of cost: a <strong>70%</strong> gross margin. At 50% ${G('ai2_sellthrough', 'sell-through')} the margin falls to about 40%; at 30% it is roughly breakeven. Hence the premium on thin provisioning, data reduction and capacity-on-demand pricing. An enterprise only ever sees the US$1,000.</p>`,
        `<p><strong>新兴 GPU 云的存储损益是一门利用率生意。</strong>CoreWeave 的 Distributed File Storage 标价为每 GB-month US$0.07——即每 TB-年 US$840。仅为示意，假设四年内每可用 TB 的全部成本为 US$1,000。全部售出时，四年标价收入为 US$3,360，成本 US$1,000：毛利率 <strong>70%</strong>。${G('ai2_sellthrough', '售出率')}为 50% 时，毛利率降至约 40%；为 30% 时大致盈亏平衡。这就是精简配置、数据缩减和按需容量定价备受重视的原因。而企业只看到那 US$1,000。</p>`) +
      Charts.bar({
        title: { en: 'Illustrative storage gross margin over four years vs sell-through (US$0.07/GB-month list, US$1,000/TB cost)', zh: '示意：四年存储毛利率与售出率（标价 US$0.07/GB-month，成本 US$1,000/TB）' },
        categories: [{ en: '100% sold', zh: '售出 100%' }, { en: '50% sold', zh: '售出 50%' }, { en: '30% sold', zh: '售出 30%' }],
        series: [{ name: { en: 'Gross margin', zh: '毛利率' }, values: [100 * (1 - 1000 / 3360), 100 * (1 - 1000 / 1680), 100 * (1 - 1000 / 1008)], color: 'var(--good)' }],
        fmt: v => Fmt.num(v, 0) + '%', max: 100, height: 220,
      }) +
      P(`<strong>Storage is a rounding error in capex but can idle every GPU.</strong> The largest disclosed deal, VAST’s US$1.17B CoreWeave agreement${CL('company')}, runs over what VAST calls typical 3–5-year terms — about US$0.23–0.39B a year, or 0.6–1.1% of CoreWeave’s 2026 capex. Power is the tighter constraint: in the atlas’s illustrative AI-factory row, three storage racks at about 15 kW draw 45 kW — about 0.36 of an NVL72 rack, or 26 GPUs’ worth of power. So neoclouds weight reliability, time-to-deploy, TB per watt and NVIDIA alignment above price. They fund GPUs with debt secured on customer contracts, customer prepayments and convertible bonds, and ask storage vendors to match with consumption pricing or deferred payments — which means taking counterparty risk.`,
        `<strong>存储在资本开支中只是零头，却可能让所有 GPU 闲置。</strong>已披露的最大交易——VAST 与 CoreWeave 的 US$1.17B 协议${CL('company')}——按 VAST 所说的典型 3–5 年期限计算，每年约 US$0.23–0.39B，相当于 CoreWeave 2026 年资本开支的 0.6–1.1%。电力才是更紧的约束：在图谱的示意 AI 工厂机柜排中，三个存储机柜每个约 15 kW，合计 45 kW——约合 0.36 个 NVL72 机柜，即约 26 块 GPU 的电力。因此，新兴 GPU 云把可靠性、部署速度、每瓦 TB 和与 NVIDIA 的协同看得比价格更重。它们以客户合同担保的债务、客户预付款和可转换债券为 GPU 融资，并要求存储供应商以消费式定价或延期付款相匹配——这意味着承担交易对手风险。`) +
      `<h3>${T('Who supplies whom — confirmed relationships only', '谁向谁供货——仅列已确认的关系')}</h3>` +
      UI.table([{ en: 'Neocloud', zh: '新兴 GPU 云' }, { en: 'Third-party storage (public sources)', zh: '第三方存储（公开来源）' }, { en: 'Built in-house', zh: '自建' }], [
        ['<strong>CoreWeave</strong>',
          T(`${pill('VAST', 'accent')} primary platform, US$1.17B agreement (Nov 2025) · ${pill('WEKA')} ${pill('DDN')} dedicated options · ${pill('Everpure')} dedicated option; Pure Storage took an equity stake (Nov 2024) · ${pill('Backblaze')} HDD capacity tiers, ~US$335M initial orders (Jun 2026) · its storage page also lists IBM Storage Scale`,
            `${pill('VAST', 'accent')} 主平台，US$1.17B 协议（2025 年 11 月）· ${pill('WEKA')} ${pill('DDN')} 专属选项 · ${pill('Everpure')} 专属选项；Pure Storage 入股（2024 年 11 月）· ${pill('Backblaze')} HDD 容量层，初始订单约 US$335M（2026 年 6 月）· 其存储页面还列出了 IBM Storage Scale`),
          T(`AI Object Storage with LOTA, a cache on each GPU node’s local NVMe (claims up to 7 GB/s per GPU${CL('vendor')})`, `带 LOTA 的 AI Object Storage——位于每个 GPU 节点本地 NVMe 上的缓存（宣称每块 GPU 最高 7 GB/s${CL('vendor')}）`)],
        ['<strong>Nebius</strong>',
          T(`${pill('WEKA', 'accent')} premium tier (Jun 2025) · ${pill('VAST')} ${pill('DDN')} integrated`, `${pill('WEKA', 'accent')} 高端层（2025 年 6 月）· ${pill('VAST')} ${pill('DDN')} 已集成`),
          T('Own shared filesystem', '自有共享文件系统')],
        ['<strong>Lambda</strong>', T(`${pill('VAST', 'accent')} storage platform (2023)`, `${pill('VAST', 'accent')} 存储平台（2023 年）`), '—'],
        ['<strong>Crusoe</strong>', T(`${pill('VAST', 'accent')} shared disks (Sep 2024) · ${pill('Lightbits')} block storage`, `${pill('VAST', 'accent')} 共享磁盘（2024 年 9 月）· ${pill('Lightbits')} 块存储`), '—'],
        ['<strong>Nebul</strong>', T(`${pill('DDN', 'accent')} Infinia for KV cache (Oct 2026), alongside NetApp, EXAScaler and ${pill('VAST')}`, `${pill('DDN', 'accent')} Infinia 用于 KV 缓存（2026 年 10 月），与 NetApp、EXAScaler 和 ${pill('VAST')} 并存`), '—'],
        ['<strong>Oracle OCI</strong>', T(`${pill('WEKA')} Augmented Memory Grid launch partner · ${pill('DDN')} Infinia on OCI`, `${pill('WEKA')} Augmented Memory Grid 首发合作伙伴 · ${pill('DDN')} OCI 上的 Infinia`), '—'],
      ]) +
      SRC({ en: 'Atlas Ch 35, Figure 35.2. Relationships reported but not confirmed by both parties (Nscale, Fluidstack) are omitted; Together AI has disclosed no storage vendor.', zh: '图谱第 35 章，图 35.2。有报道但未经双方确认的关系（Nscale、Fluidstack）未列入；Together AI 尚未披露其存储供应商。' }) +
      P(`The pattern at the top is <strong>in-house object for bulk data, third-party file for the hottest tier, and a cheap partner for capacity</strong>. Vendors keep the performance tier only while they are measurably better than a commodity-flash build.`,
        `头部厂商正在形成的模式是：<strong>自建对象存储承载海量数据，第三方文件存储承载最热层，再由低成本合作伙伴提供容量</strong>。供应商只有在可量化地优于通用闪存自建方案时，才能保住性能层。`) +
      UI.callout('why',
        `<p>Everpure is a <strong>challenger</strong> here. It has a CoreWeave equity stake and dedicated-option status, small FlashBlade//EXA neocloud wins (STN, beyond.pl), Evergreen//One extended to EXA (March 2026) and an NCP reference architecture for FlashBlade//S500. Gaps: EXA multi-tenancy only arrived in June 2026; NVIDIA lists EXA only at Foundation level (up to 256 GPUs), well below neocloud scale; EXA data nodes are still third-party NVMe servers, so DirectFlash power density does not yet reach the data tier; and there is no mega-neocloud anchor. <strong>Steelman VAST:</strong> it got there first with stateless compute over shared QLC, early multi-tenancy and software on commodity servers, and its CoreWeave reference makes it the safe choice for smaller neoclouds that do not want to experiment during a GPU ramp.</p>`,
        `<p>Everpure 在这一领域是<strong>挑战者</strong>。它持有 CoreWeave 股权并是其专属选项之一，拿下了少量 FlashBlade//EXA 新兴 GPU 云订单（STN、beyond.pl），Evergreen//One 已于 2026 年 3 月扩展到 EXA，FlashBlade//S500 也有 NCP 参考架构。短板：EXA 的多租户直到 2026 年 6 月才推出；NVIDIA 仅将 EXA 列在 Foundation 级别（最多 256 个 GPU），远低于新兴 GPU 云的规模；EXA 数据节点仍是第三方 NVMe 服务器，因此 DirectFlash 的电力密度尚未延伸到数据层；也没有超大型新兴 GPU 云锚定客户。<strong>VAST 的最强论证：</strong>它凭借共享 QLC 之上的无状态计算、早期的多租户能力以及运行在通用服务器上的软件抢先一步，而 CoreWeave 这一标杆客户使其成为较小新兴 GPU 云的稳妥选择——没有哪家愿意在 GPU 爬坡期间做实验。</p>`);
  }

  // ================================================================ 3. Hyperscalers
  const hsSvg = Svg.wrap(660, 300,
    Svg.group(10, 10, 250, 280, { en: 'Enterprise array', zh: '企业阵列' }) +
    Svg.box('ai2-h-host', 40, 44, 190, 44, { en: 'Host / application', zh: '主机 / 应用' }, { kind: 'client' }) +
    Svg.box('ai2-h-ctl', 40, 128, 190, 54, { en: 'Controller pair', zh: '控制器对' }, { kind: 'compute', sub: { en: 'RAID, cache, data services', zh: 'RAID、缓存、数据服务' } }) +
    Svg.box('ai2-h-drv', 40, 222, 190, 44, { en: 'Drive shelf', zh: '盘柜' }, { kind: 'media' }) +
    Svg.edge('ai2-h-e1', [[135, 88], [135, 128]]) +
    Svg.edge('ai2-h-e2', [[135, 182], [135, 222]]) +
    Svg.group(280, 10, 370, 280, { en: 'Hyperscale file system', zh: '超大规模文件系统' }) +
    Svg.box('ai2-h-app', 300, 44, 330, 54, { en: 'App + smart client library', zh: '应用 + 智能客户端库' }, { kind: 'client', sub: { en: 'encodes, locates data, does the RAID', zh: '负责编码、定位数据、完成 RAID' } }) +
    Svg.box('ai2-h-md', 300, 150, 150, 54, { en: 'Metadata service', zh: '元数据服务' }, { kind: 'compute', sub: { en: 'rows in a scalable DB', zh: '可扩展数据库中的行' } }) +
    Svg.box('ai2-h-ds', 480, 150, 150, 54, { en: 'Thin data servers', zh: '“薄”数据服务器' }, { kind: 'media', sub: { en: 'disks/flash on network', zh: '联网的磁盘或闪存' } }) +
    Svg.box('ai2-h-bg', 480, 238, 150, 40, { en: 'Repair / rebalance', zh: '修复 / 再平衡' }, { kind: 'net' }) +
    Svg.edge('ai2-h-e3', [[375, 98], [375, 150]], { label: { en: 'control', zh: '控制' }, lx: 340, ly: 124 }) +
    Svg.edge('ai2-h-e4', [[555, 98], [555, 150]], { label: { en: 'data: direct', zh: '数据：直连' }, lx: 602, ly: 124 }) +
    Svg.edge('ai2-h-e5', [[555, 238], [555, 204]]) +
    Svg.text(300, 246, { en: 'No controller\nin the data path', zh: '数据路径上\n没有控制器' }, 'note', 'start')
  );

  const bbCols = [{ en: 'Top hyperscalers', zh: '头部超大规模云厂商' }, { en: 'AI labs', zh: 'AI 实验室' }, { en: 'Neoclouds', zh: '新兴 GPU 云' }, { en: 'Enterprises', zh: '企业' }];
  const bbRows = [{ en: 'File system +\nmetadata', zh: '文件系统 +\n元数据' }, { en: 'Client library +\nGPU-side cache', zh: '客户端库 +\nGPU 侧缓存' }, { en: 'Servers', zh: '服务器' }, { en: 'Media: HDD,\nNAND / SSD', zh: '介质：HDD、\nNAND / SSD' }];
  const F_BUILD = 'color-mix(in srgb, var(--accent) 30%, var(--node))', F_MIX = 'color-mix(in srgb, var(--accent-2) 30%, var(--node))', F_BUY = 'var(--node)';
  const BUILD = [F_BUILD, { en: 'Build', zh: '自建' }], BUY = [F_BUY, { en: 'Buy', zh: '外购' }], MIX = [F_MIX, { en: 'Mix', zh: '混合' }], DES = [F_MIX, { en: 'Design', zh: '自行设计' }];
  const cellBox = (id, x, y, w, h, fill, label, sub) => `<g id="${id}" class="node"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${fill}"/>` +
    Svg.text(x + w / 2, y + h / 2 - 7, label, 'nlabel', 'middle', 14) + Svg.text(x + w / 2, y + h / 2 + 11, sub, 'nsub', 'middle', 12) + `</g>`;
  const bbCells = [
    [[BUILD, { en: 'Colossus, Tectonic', zh: 'Colossus、Tectonic' }], [BUILD, { en: 'e.g., DeepSeek 3FS', zh: '如 DeepSeek 3FS' }], [MIX, { en: 'own object, buy file', zh: '自建对象、外购文件' }], [BUY, { en: 'arrays, SDS, cloud', zh: '阵列、SDS、云服务' }]],
    [[BUILD, { en: 'own client libraries', zh: '自有客户端库' }], [BUILD, { en: 'part of own FS', zh: '自有文件系统的一部分' }], [BUILD, { en: 'e.g., CoreWeave LOTA', zh: '如 CoreWeave LOTA' }], [BUY, { en: 'standard protocols', zh: '标准协议' }]],
    [[DES, { en: 'OCP-style specs', zh: 'OCP 式规范' }], [BUY, { en: 'servers, InfiniBand', zh: '服务器、InfiniBand' }], [BUY, { en: 'qualified servers', zh: '认证服务器' }], [BUY, { en: 'inside arrays', zh: '内置于阵列' }]],
    [[BUY, { en: 'media + IP licence', zh: '介质 + IP 授权' }], [BUY, { en: 'NVMe SSDs', zh: 'NVMe SSD' }], [BUY, { en: 'via vendor systems', zh: '随厂商系统采购' }], [BUY, { en: 'via vendor systems', zh: '随厂商系统采购' }]],
  ];
  const bbSvg = Svg.wrap(680, 306,
    bbCols.map((c, i) => Svg.text(146 + 61 + i * 132, 18, c, 'note', 'middle')).join('') +
    bbRows.map((r, j) => Svg.text(8, 40 + j * 60 + 23, r, 'note', 'start')).join('') +
    bbCells.map((row, j) => row.map((cell, i) => cellBox(`ai2-bb-${j}-${i}`, 146 + i * 132, 40 + j * 60, 122, 46, cell[0][0], cell[0][1], cell[1])).join('')).join('') +
    `<path d="M140 213 L273 213 L273 153 L537 153 L537 33 L668 33" fill="none" stroke="var(--accent-2)" stroke-width="2.5" stroke-dasharray="7 5"/>` +
    `<g class="node"><rect x="146" y="283" width="14" height="14" rx="3" style="fill:${F_BUILD}"/></g>` + Svg.text(166, 290, { en: 'Build', zh: '自建' }, 'note', 'start') +
    `<g class="node"><rect x="236" y="283" width="14" height="14" rx="3" style="fill:${F_MIX}"/></g>` + Svg.text(256, 290, { en: 'Mix / design', zh: '混合 / 自行设计' }, 'note', 'start') +
    `<g class="node"><rect x="366" y="283" width="14" height="14" rx="3" style="fill:${F_BUY}"/></g>` + Svg.text(386, 290, { en: 'Buy', zh: '外购' }, 'note', 'start') +
    `<path d="M446 290 L478 290" fill="none" stroke="var(--accent-2)" stroke-width="2.5" stroke-dasharray="7 5"/>` + Svg.text(486, 290, { en: 'build boundary', zh: '自建边界' }, 'note', 'start')
  );

  const hsTabs = [
    { label: 'Google', html: TB(
      `<p><strong>Colossus</strong> sits under Cloud Storage, YouTube, Drive and Gmail. Its Curators keep metadata in Bigtable, which let metadata scale more than 100× beyond GFS; data flows directly between the client library and simple “D” file servers. Two Colossus file systems each exceed 10 EB, and the largest regularly exceed 50 TB/s of reads${CL('company')}. An ML-driven tier called <strong>L4</strong> decides which data earns SSD — a last-level cache with a learned replacement policy, sized by simulation before buying silicon.</p><p><strong>For AI:</strong> Rapid Bucket (GA April 2026), a zonal bucket claimed at more than 15 TB/s; and Managed Lustre, built with DDN’s EXAScaler and claimed at up to 10 TB/s per instance${CL('company')}.</p>`,
      `<p><strong>Colossus</strong> 支撑着 Cloud Storage、YouTube、Drive 和 Gmail。其 Curator 把元数据存放在 Bigtable 中，使元数据规模比 GFS 扩大了 100 倍以上；数据在客户端库与简单的“D”文件服务器之间直接流动。两个 Colossus 文件系统各自超过 10 EB，最大的集群读取带宽经常超过 50 TB/s${CL('company')}。一个名为 <strong>L4</strong> 的 ML 驱动层决定哪些数据值得放在 SSD 上——相当于采用学习型替换策略的末级缓存，在购买硅片前先通过模拟确定容量。</p><p><strong>面向 AI：</strong>Rapid Bucket（2026 年 4 月正式发布），按可用区部署、宣称超过 15 TB/s 的存储桶；以及基于 DDN EXAScaler 构建的 Managed Lustre，宣称每实例最高 10 TB/s${CL('company')}。</p>`) },
    { label: 'Meta', html: TB(
      `<p><strong>Tectonic</strong> (USENIX FAST ’21) runs one multitenant cluster per datacenter, replacing separate blob stores and many HDFS clusters — warehouse clusters fell 10×. Metadata is split into name, file and block layers on the ZippyDB key-value store, and tenants share traffic groups instead of owning clusters.</p><p><strong>AI changed the media:</strong> Meta’s two 24,576-GPU GenAI clusters (2024) run on a flash-optimized Tectonic plus a parallel NFS deployment co-developed with Hammerspace. In March 2025 Meta argued for QLC as a middle tier for workloads needing about 10 MB/s per TB, naming Pure Storage’s DirectFlash Module alongside standard QLC SSDs from other vendors.</p><p><strong>But disk is still underneath.</strong> Meta’s gigawatt Prometheus cluster (described October 2026) moved from a file-style interface to a cached object design on Tectonic: memory and flash on the GPU hosts (L1, L2), regional flash (L3), and HDD as the source of truth (L4). That is a counter-example to “hyperscale AI goes all-flash”.</p>`,
      `<p><strong>Tectonic</strong>（USENIX FAST ’21）在每个数据中心运行一个多租户集群，取代了单独的 blob 存储和大量 HDFS 集群——数据仓库集群减少到原来的 1/10。元数据被拆分为名称层、文件层和块层，存放在 ZippyDB 键值存储中；租户共享流量组，而不是各自拥有集群。</p><p><strong>AI 改变了介质：</strong>Meta 的两个 24,576 GPU 的 GenAI 集群（2024 年）运行在针对闪存优化的 Tectonic 上，外加与 Hammerspace 联合开发的并行 NFS 部署。2025 年 3 月，Meta 主张把 QLC 作为中间层，用于需要约 10 MB/s/TB 的工作负载，并点名了 Pure Storage 的 DirectFlash Module 以及其他厂商的标准 QLC SSD。</p><p><strong>但底层仍是磁盘。</strong>Meta 的吉瓦级 Prometheus 集群（2026 年 10 月披露）从文件式接口转向基于 Tectonic 的缓存对象设计：GPU 主机上的内存和闪存（L1、L2）、区域闪存（L3），以及作为最终数据源的 HDD（L4）。这是“超大规模 AI 走向全闪存”这一说法的反例。</p>`) },
    { label: 'AWS', html: TB(
      `<p>AWS builds a layered stack around <strong>S3</strong> (more than 500 trillion objects${CL('company')}). <strong>S3 Express One Zone</strong> (November 2023) puts directory buckets in the compute’s Availability Zone; AWS cut its storage prices 31% and GET prices 85% in April 2025. <strong>FSx for Lustre</strong> — managed open-source Lustre linked to S3 — has supported EFA and GPUDirect Storage at up to 1,200 Gbps per client since November 2024. <strong>Mountpoint for S3</strong> maps file reads to S3 GETs.</p><p>AWS did not invent a new file system for AI. It keeps proprietary effort where scale pays: the object store, the EFA network and Nitro offload cards.</p>`,
      `<p>AWS 围绕 <strong>S3</strong>（超过 500 万亿个对象${CL('company')}）构建分层栈。<strong>S3 Express One Zone</strong>（2023 年 11 月）把目录存储桶放在计算所在的可用区；AWS 于 2025 年 4 月将其存储价格下调 31%、GET 价格下调 85%。<strong>FSx for Lustre</strong>——与 S3 关联的托管开源 Lustre——自 2024 年 11 月起支持 EFA 和 GPUDirect Storage，每客户端最高 1,200 Gbps。<strong>Mountpoint for S3</strong> 把文件读取映射为 S3 GET。</p><p>AWS 没有为 AI 发明新的文件系统。它把专有投入放在规模能带来回报的地方：对象存储、EFA 网络和 Nitro 卸载卡。</p>`) },
    { label: 'Azure', html: TB(
      `<p>Microsoft centres on <strong>Blob</strong>, whose “scaled accounts” let OpenAI run exabyte-scale datasets across regions. For POSIX, <strong>Azure Managed Lustre</strong>’s AMLFS 20 SKU (preview, November 2025) reaches 25 PiB and 512 GB/s in one namespace — about 20 MB/s per TiB, a capacity-heavy tier.</p><p>Azure was the first hyperscale service submitted to MLPerf Storage (642 GiB/s checkpoint write in v3.0), and it also offers VAST through its Native ISV Service.</p>`,
      `<p>Microsoft 以 <strong>Blob</strong> 为核心，其“scaled accounts”使 OpenAI 能够跨区域运行 EB 级数据集。在 POSIX 方面，<strong>Azure Managed Lustre</strong> 的 AMLFS 20 规格（2025 年 11 月预览）在单一命名空间内可达 25 PiB 和 512 GB/s——约合每 TiB 20 MB/s，是一个偏重容量的层。</p><p>Azure 是首个提交 MLPerf Storage 结果的超大规模云服务（v3.0 检查点写入 642 GiB/s），它还通过 Native ISV Service 提供 VAST。</p>`) },
    { label: { en: 'Open: DeepSeek 3FS', zh: '开源：DeepSeek 3FS' }, html: TB(
      `<p>DeepSeek open-sourced its <strong>Fire-Flyer File System (3FS)</strong> in February 2025, following the same pattern: stateless metadata services on a transactional key-value store (FoundationDB), chain replication for consistency, all-flash storage nodes shared by every client. A 180-node cluster reached about 6.6 TiB/s of reads — roughly 80% of each node’s NIC line rate.</p><p>An AI lab can build hyperscaler-class storage and give it away, which pressures proprietary software pricing — though enterprises still pay for support and features.</p>`,
      `<p>DeepSeek 于 2025 年 2 月开源了其 <strong>Fire-Flyer File System（3FS）</strong>，遵循同样的模式：建在事务型键值存储（FoundationDB）上的无状态元数据服务、用于一致性的链式复制，以及由所有客户端共享的全闪存存储节点。一个 180 节点的集群实现了约 6.6 TiB/s 的读取——约达到每个节点网卡线速的 80%。</p><p>AI 实验室能够构建超大规模级别的存储并免费开放，这对专有软件的定价构成压力——不过企业仍会为支持和功能付费。</p>`) },
  ];

  function hyperHTML() {
    return P(
      `Google, Meta, AWS and Microsoft <strong>build the file system and buy the parts</strong>. Home-grown software (Colossus, Tectonic, S3) turns a datacenter of commodity drives into one pool, and they buy no storage arrays for their own workloads. The designs are close cousins: a ${G('ai2_smartclient', 'smart client')} library in every application, metadata stored as rows in a scalable database, thin data servers — and no controller in the data path.`,
      `Google、Meta、AWS 和 Microsoft <strong>自建文件系统、外购零部件</strong>。自研软件（Colossus、Tectonic、S3）把一个数据中心的通用硬盘整合为一个资源池，它们不为自身工作负载采购任何存储阵列。这些设计是近亲：每个应用里都有${G('ai2_smartclient', '智能客户端')}库，元数据作为行存放在可扩展的数据库中，数据服务器很“薄”——数据路径上没有控制器。`) +
      UI.figure(hsSvg, { en: 'An enterprise array puts a controller between host and drives. A hyperscale file system moves that logic into a client library and keeps metadata in a database.', zh: '企业阵列在主机与驱动器之间放置控制器；超大规模文件系统则把这部分逻辑移入客户端库，并把元数据存进数据库。' }) +
      UI.callout('bridge',
        `<p>Moving the RAID logic into the client is like moving the memory controller onto the CPU die: it removes a hop and a box. But it only works if you control every application and its libraries. Hyperscalers do; enterprise vendors don’t — so they sell controllers and standard protocols.</p>`,
        `<p>把 RAID 逻辑移进客户端，就像把内存控制器集成到 CPU 芯片上：少了一跳、少了一个盒子。但这只有在你掌控每一个应用及其库时才行得通。超大规模云厂商可以；企业存储厂商不行——所以它们出售控制器和标准协议。</p>`) +
      `<div id="${SID}-tabs-hs"></div>` +
      UI.callout('example',
        `<p><strong>Why AI pushed hyperscalers from disk toward flash.</strong> A 405B-parameter checkpoint with optimizer state is about 405e9 × 16 bytes ≈ <strong>6.5 TB</strong>. Writing it in 60 seconds needs ~108 GB/s: about <strong>430 HDDs</strong> streaming flat out at ~250 MB/s (before erasure-coding overhead), or about <strong>22 NVMe SSDs</strong> at ~5 GB/s. And as disks grow, ${G('ai2_bwtb', 'bandwidth per TB')} falls: a ~250 MB/s drive gives 12.5 MB/s per TB at 20 TB but only 8.3 at 30 TB — below the ~10 MB/s per TB at which Meta places QLC.</p>`,
        `<p><strong>AI 为何推动超大规模云厂商从磁盘走向闪存。</strong>一个带优化器状态的 405B 参数检查点约为 405e9 × 16 字节 ≈ <strong>6.5 TB</strong>。要在 60 秒内写完，需要约 108 GB/s：相当于约 <strong>430 块 HDD</strong> 以约 250 MB/s 满速流式写入（尚未计入纠删码开销），或约 <strong>22 块 NVMe SSD</strong>（每块约 5 GB/s）。而且磁盘越大，${G('ai2_bwtb', '每 TB 带宽')}越低：一块约 250 MB/s 的驱动器在 20 TB 时每 TB 为 12.5 MB/s，到 30 TB 时只有 8.3——低于 Meta 部署 QLC 的约 10 MB/s/TB 门槛。</p>`) +
      `<h3>${T('Build versus buy', '自建还是外购')}</h3>` +
      UI.figure(bbSvg, { en: 'The build boundary falls as scale rises: hyperscalers build everything except media, neoclouds build only the GPU-side glue, and enterprises buy systems (atlas Ch 36, Table 36.1).', zh: '规模越大，自建边界越低：超大规模云厂商除介质外全部自建，新兴 GPU 云只自建 GPU 侧的衔接层，企业则采购系统（图谱第 36 章，表 36.1）。' }) +
      UI.callout('bridge',
        `<p>It is the TPU, Trainium and Nitro logic: build where volume amortizes the engineering and the part differentiates; buy where a merchant supplier has more scale. In storage, the file system is the chip design, and NAND and HDDs are foundry capacity bought on the merchant market. A DirectFlash licence is like licensing a SerDes or CPU core — IP that speeds up an in-house design without ceding control to a system vendor.</p>`,
        `<p>这与 TPU、Trainium 和 Nitro 的逻辑相同：在规模足以摊薄工程投入、且该部件能形成差异化的地方自建；在商用供应商规模更大的地方外购。在存储领域，文件系统相当于芯片设计，NAND 和 HDD 则是在商用市场上采购的代工产能。DirectFlash 授权就像授权 SerDes 或 CPU 核——这类 IP 能加快自研设计，又无需把控制权让给系统厂商。</p>`) +
      `<h3>${T('Where vendors still sell into hyperscalers', '厂商仍能向超大规模云厂商销售的地方')}</h3>` +
      UI.table([{ en: 'Vendor', zh: '厂商' }, { en: 'Route in', zh: '进入方式' }, { en: 'Strength', zh: '优势' }, { en: 'Weakness', zh: '弱点' }], [
        ['<strong>Everpure</strong>', { en: 'DirectFlash software and module-design licence plus non-NAND parts; the customer buys its own NAND', zh: 'DirectFlash 软件与模块设计授权，外加非 NAND 部件；客户自行采购 NAND' }, { en: 'Only array vendor publicly known to sit inside a top-five hyperscaler’s own storage; no NAND inventory risk', zh: '公开已知唯一进入前五大超大规模云厂商自有存储内部的阵列厂商；无 NAND 库存风险' }, { en: 'Two customers; a hyperscaler could rebuild the function with FDP SSDs', zh: '仅两家客户；超大规模云厂商可借助 FDP SSD 重建该功能' }],
        ['<strong>DDN</strong>', { en: 'Engine of a first-party cloud service (Google Cloud Managed Lustre)', zh: '第一方云服务的引擎（Google Cloud Managed Lustre）' }, { en: 'Lustre depth; Google brand', zh: 'Lustre 积累深厚；Google 品牌' }, { en: 'Sells to the cloud service, not Google’s internal storage', zh: '卖给的是云服务，而非 Google 内部存储' }],
        ['<strong>VAST</strong>', { en: 'Managed marketplace services on Google Cloud and Azure', zh: 'Google Cloud 和 Azure 上的托管应用市场服务' }, { en: 'Fast go-to-market; same software as on-prem', zh: '上市快；与本地部署软件相同' }, { en: 'Marketplace revenue, not internal infrastructure', zh: '应用市场收入，而非内部基础设施' }],
        ['<strong>Hammerspace</strong>', { en: 'Co-developed parallel NFS for Meta’s GenAI clusters', zh: '为 Meta 的 GenAI 集群联合开发并行 NFS' }, { en: 'Inside Meta’s AI stack', zh: '进入 Meta 的 AI 技术栈' }, { en: 'Software layer over others’ storage', zh: '建在他人存储之上的软件层' }],
        ['<strong>SSD makers</strong> (Samsung, Solidigm, Micron)', { en: 'Direct supply; standards such as FDP', zh: '直接供货；FDP 等标准' }, { en: 'Scale, multiple sources', zh: '规模大、多源供应' }, { en: 'Little differentiation', zh: '差异化小' }],
      ]) +
      UI.callout('why',
        `<p>Everpure’s hyperscaler revenue exists because it found a seam. Meta — named as the first hyperscale design win in the FY25 10-K — licenses DirectFlash software and module design and buys some non-NAND parts, while sourcing its own NAND; a second, unnamed top-five hyperscaler signed on 2026-08-10, with shipments expected around mid-2027. Everpure puts the segment’s gross margin at 75–85%${CL('company')}. <strong>Steelman against:</strong> NVMe Flexible Data Placement (FDP), driven by Meta and Google, lets standard SSDs take placement hints and removes much of the write amplification DirectFlash targets, and Meta runs standard QLC SSDs alongside DirectFlash Modules. The counter is revealed preference: when Meta wanted raw-flash control at scale, it licensed it — and a second hyperscaler followed. Don’t say “Meta replaced its disks with Pure”: Meta adds QLC as a middle tier alongside HDDs.</p>`,
        `<p>Everpure 的超大规模云厂商收入之所以存在，是因为它找到了一道缝隙。Meta——在 FY25 10-K 中被列为首个超大规模设计订单——授权使用 DirectFlash 软件和模块设计，并采购部分非 NAND 部件，同时自行采购 NAND；另一家未具名的前五大超大规模云厂商于 2026-08-10 签约，预计 2027 年年中前后开始出货。Everpure 称该业务毛利率为 75–85%${CL('company')}。<strong>反方最强论证：</strong>由 Meta 和 Google 推动的 NVMe Flexible Data Placement（FDP）使标准 SSD 能够接收放置提示，消除了 DirectFlash 所针对的大部分写放大；Meta 也在 DirectFlash Module 旁边使用标准 QLC SSD。反驳在于显示性偏好：当 Meta 需要大规模掌控裸闪存时，它选择了授权——而第二家超大规模云厂商随后跟进。不要说“Meta 用 Pure 取代了磁盘”：Meta 是在 HDD 之外增加 QLC 作为中间层。</p>`);
  }

  // ================================================================ 4. Benchmarks
  const mlpSvg = Svg.wrap(640, 252,
    Svg.box('ai2-m-cl', 16, 30, 150, 52, { en: 'Client hosts', zh: '客户端主机' }, { kind: 'client', sub: { en: 'run DLIO', zh: '运行 DLIO' } }) +
    Svg.box('ai2-m-acc', 210, 30, 170, 52, { en: 'N simulated GPUs', zh: 'N 个模拟 GPU' }, { kind: 'compute', sub: { en: 'B200 or MI355 profile', zh: 'B200 或 MI355 特征' } }) +
    Svg.box('ai2-m-step', 424, 30, 200, 52, { en: 'Read batch, then sleep', zh: '读取批次，然后休眠' }, { kind: 'compute', sub: { en: 'sleep = GPU compute time', zh: '休眠时长 = GPU 计算时间' } }) +
    Svg.box('ai2-m-sto', 424, 162, 200, 52, { en: 'Storage under test', zh: '被测存储系统' }, { kind: 'media', sub: { en: 'dataset ≥ 5× client memory', zh: '数据集 ≥ 客户端内存的 5 倍' } }) +
    Svg.box('ai2-m-au', 210, 162, 170, 52, { en: 'AU ≥ threshold?', zh: 'AU ≥ 阈值？' }, { kind: 'memory', sub: { en: '90% U-Net · 85% RetinaNet', zh: 'U-Net 90% · RetinaNet 85%' } }) +
    Svg.box('ai2-m-rep', 16, 162, 150, 52, { en: 'Report last passing N', zh: '报告最后通过的 N' }, { kind: 'net', sub: { en: 'and its MiB/s', zh: '及其 MiB/s' } }) +
    Svg.edge('ai2-m-e1', [[166, 56], [210, 56]]) +
    Svg.edge('ai2-m-e2', [[380, 56], [424, 56]]) +
    Svg.edge('ai2-m-e3', [[584, 82], [584, 162]], { arrow: 'both', label: { en: 'reads', zh: '读取' }, lx: 610, ly: 122 }) +
    Svg.edge('ai2-m-e4', [[470, 82], [470, 128], [330, 128], [330, 162]], { label: { en: 'measure AU', zh: '测量 AU' }, lx: 400, ly: 120 }) +
    Svg.edge('ai2-m-e5', [[250, 162], [250, 82]], { label: { en: 'yes: add GPUs', zh: '是：增加 GPU' }, lx: 196, ly: 120 }) +
    Svg.edge('ai2-m-e6', [[210, 188], [166, 188]], { label: { en: 'no', zh: '否' } }) +
    Svg.text(16, 238, { en: 'No real GPUs · results peer-reviewed by fellow submitters, not audited', zh: '不使用真实 GPU · 结果由其他提交方同行评审，并非审计' }, 'note', 'start')
  );

  function scnCard(o) {
    return `<div class="lbl">${T('What the claim hides', '这句话隐藏了什么')}</div>` + P(o.h[0], o.h[1]) +
      `<div class="lbl">${T('The question to ask', '该问的问题')}</div>` + TB(`<p><strong>${o.q[0]}</strong></p>`, `<p><strong>${o.q[1]}</strong></p>`) +
      `<div class="lbl">${T('What a strong answer looks like', '高质量回答是什么样')}</div>` + P(o.a[0], o.a[1]);
  }
  const claims = [
    { label: { en: '“We’re #1 in MLPerf Storage”', zh: '“我们在 MLPerf Storage 排名第一”' },
      h: ['A rank is only among entrants. In v3.0 (September 2026) VAST, WEKA and DDN did not submit, and “#1 on every test entered” — a framing Everpure uses too — also hides the workloads that were skipped.', '排名只在参赛者之间有效。在 v3.0（2026 年 9 月）中，VAST、WEKA 和 DDN 都没有提交；而“所参加的每项测试均排名第一”——Everpure 也使用这种表述——同样掩盖了被跳过的工作负载。'],
      q: ['Which round, division and workload — and which competitors were in it?', '是哪一轮、哪个组别、哪个工作负载？同一轮中有哪些竞争对手？'],
      a: ['Names the version and closed division, the workload, and concedes who was absent and which workloads were not entered.', '说明版本和封闭组别、具体工作负载，并坦承哪些对手缺席、哪些工作负载没有参加。'] },
    { label: { en: '“877 GiB/s — the fastest system”', zh: '“877 GiB/s——最快的系统”' },
      h: ['Scale-out results scale with the hardware submitted: the same FlashBlade//EXA design gave 327.6 GiB/s of checkpoint write with 10 data nodes and 877.5 with 30. Per data node that is ≈29.3 GiB/s, or ≈14.6 counting the 30 metadata blades. And checkpoint <em>read</em> was 588.3 GiB/s — a restore-heavy buyer should anchor on that. Both figures are averages of two runs.', '横向扩展的结果随提交的硬件规模而扩展：同一 FlashBlade//EXA 设计在 10 个数据节点时检查点写入为 327.6 GiB/s，30 个时为 877.5。按每数据节点计约 29.3 GiB/s，若把 30 个元数据刀片也计入则约 14.6。而且检查点<em>读取</em>为 588.3 GiB/s——以恢复为主的买方应以这个数为锚。两个数字都是两次测试的平均值。'],
      q: ['What is the per-node, per-RU and per-kW figure, and what does that configuration cost?', '每节点、每 RU、每 kW 的数字是多少？该配置成本多少？'],
      a: ['States the denominator, includes metadata servers, gives read as well as write, and prices the tested configuration.', '说明分母、把元数据服务器计算在内、同时给出读和写，并给出被测配置的价格。'] },
    { label: { en: '“We supported 255 accelerators”', zh: '“我们支撑了 255 个加速器”' },
      h: [`“Accelerators supported” is bandwidth in disguise. In v1.0 Huawei fed 255 simulated H100s on 3D U-Net at 679 GB/s — ≈2.7 GB/s each. A faster simulated GPU needs more bandwidth, so the same storage “supports” fewer: a v3.0 B200 count cannot be set against a v2.0 H100 count.`, `“支撑的加速器数量”本质上是带宽。在 v1.0 中，Huawei 以 679 GB/s 为 3D U-Net 上的 255 个模拟 H100 供数——每个约 2.7 GB/s。模拟 GPU 越快，每个所需带宽越高，同一存储“支撑”的数量就越少：v3.0 的 B200 数量不能与 v2.0 的 H100 数量相比。`],
      q: ['Which simulated accelerator and version — and what is that in GB/s?', '模拟的是哪种加速器、哪个版本？换算成 GB/s 是多少？'],
      a: ['Converts the count to GB/s and compares only within the same version and workload.', '把数量换算成 GB/s，并且只在同一版本、同一工作负载内比较。'] },
    { label: { en: '“Our fio test hits X GB/s”', zh: '“我们的 fio 测试达到 X GB/s”' },
      h: ['Vendor fio, elbencho or GDSIO runs are unaudited and only as honest as their job files: block size, queue depth, zero-filled or compressible buffers on arrays with inline data reduction (Everpure’s included), and working sets that fit in DRAM.', '厂商自跑的 fio、elbencho 或 GDSIO 结果未经审计，可信度完全取决于其作业文件：块大小、队列深度、在具备内联数据缩减的阵列上（包括 Everpure 的阵列）使用全零或可压缩缓冲区，以及能放进 DRAM 的工作集。'],
      q: ['Send the job file. Was the dataset larger than client memory, and were the buffers incompressible?', '请提供作业文件。数据集是否大于客户端内存？缓冲区是否不可压缩？'],
      a: ['Shares the job file and agrees to rerun the same harness on your data in a proof of concept.', '提供作业文件，并同意在概念验证中用你的数据运行同一套测试工具。'] },
    { label: { en: '“SuperPOD-certified, so performance is proven”', zh: '“通过 SuperPOD 认证，性能已获证明”' },
      h: ['Certification is a floor: the B200 enhanced tier works out to ≈0.49 GB/s per GPU, and nearly every vendor passes. It says nothing about price, behaviour at 80% full, rebuilds or mixed tenants.', '认证只是底线：B200 enhanced 层级折合每 GPU 约 0.49 GB/s，几乎每家厂商都能通过。它对价格、80% 容量占用时的表现、重建或多租户混合负载只字未提。'],
      q: ['How much headroom do you have over the enhanced tier per SU, and what limits you first?', '相对每个 SU 的 enhanced 层级，你们有多少余量？最先遇到的瓶颈是什么？'],
      a: ['A multiple (say 3× or 5×) and the first bottleneck — front-end ports, metadata or back-end fabric.', '给出一个倍数（比如 3 倍或 5 倍），并指出最先出现的瓶颈——前端端口、元数据还是后端网络。'] },
    { label: { en: '“IO500 #1”', zh: '“IO500 第一”' },
      h: ['Which list — Production or Research, full or 10-node — and when? At ISC26 Sugon’s ParaStor entry was moved to the Research list for lack of reproducibility details; DDN’s ISC25 “#1” concerned the 10-node production list, where Argonne’s DAOS systems held the top two places. On the SC26 Production list (November 2026) Argonne’s Aurora, on DAOS, is first; DDN has the most entries (17, best #10), VAST has two (#31 and #38) and Everpure none. IO500 also averages GiB/s and kIOPS into one geometric mean — mixed units with no physical meaning.', '是哪个榜单——生产榜还是研究榜、完整榜还是 10 节点榜——以及什么时候？在 ISC26 上，Sugon 的 ParaStor 条目因缺乏可复现性细节被移到研究榜；DDN 在 ISC25 宣称的“第一”针对的是 10 节点生产榜，而 Argonne 的 DAOS 系统才占据前两名。在 SC26 生产榜（2026 年 11 月）上，Argonne 的 Aurora（DAOS）位居第一；DDN 条目最多（17 个，最好第 10 名），VAST 有两个（第 31 和第 38 名），Everpure 没有。IO500 还把 GiB/s 和 kIOPS 合成一个几何平均数——混用的单位没有物理意义。'],
      q: ['Which list, which date, and which sub-score carried the result?', '哪个榜单、哪个日期？哪项子分数撑起了总分？'],
      a: ['Names the list and date, and shows bandwidth and metadata scores separately.', '说明榜单和日期，并分别给出带宽和元数据得分。'] },
  ];

  function benchHTML() {
    return P(
      `A chip benchmark runs on one part; a storage benchmark runs on a whole <em>system</em> — servers, drives, network, clients and software — all chosen by the submitter. Scale-out storage scales almost linearly by design, so “fastest” usually means “largest configuration”. A number means little until it is divided by rack units, kilowatts or dollars at <strong>the buyer’s own capacity point</strong>.`,
      `芯片基准测试运行在单个器件上；存储基准测试运行在整个<em>系统</em>上——服务器、驱动器、网络、客户端和软件——全部由提交方选择。横向扩展存储在设计上近乎线性扩展，所以“最快”通常意味着“配置最大”。一个数字在按<strong>买方自己的容量点</strong>除以机架单元、千瓦或美元之前，几乎没有意义。`) +
      `<h3>${T('How MLPerf Storage works', 'MLPerf Storage 如何运作')}</h3>` +
      P(`MLPerf Storage (MLCommons) uses <strong>no real GPUs</strong>. A tool called DLIO runs on ordinary client hosts, reads data with real data-loader behaviour, then sleeps for the time a GPU would take to compute each batch. The training score rests on ${G('ai2_au', 'accelerator utilisation (AU)')}: the submitter adds simulated accelerators until AU falls below the threshold (in v3.0, 90% for 3D U-Net and 85% for RetinaNet) and reports the largest passing count. The dataset must be at least 5× total client memory so it cannot sit in page cache. Results are <strong>peer-reviewed</strong> by fellow submitters, not audited; the closed division fixes the code, the open division allows disclosed changes.`,
        `MLPerf Storage（MLCommons）<strong>不使用真实 GPU</strong>。一个名为 DLIO 的工具运行在普通客户端主机上，以真实数据加载器的行为读取数据，然后休眠一段时间，长度等于 GPU 计算每个批次所需的时间。训练得分取决于${G('ai2_au', '加速器利用率（AU）')}：提交方不断增加模拟加速器，直到 AU 跌破阈值（v3.0 中 3D U-Net 为 90%，RetinaNet 为 85%），然后报告通过阈值的最大数量。数据集必须至少是客户端内存总和的 5 倍，使其无法驻留在页缓存中。结果由其他提交方<strong>同行评审</strong>，并非审计；封闭组固定代码，开放组允许经披露的修改。`) +
      UI.figure(mlpSvg, { en: 'MLPerf Storage turns storage bandwidth into “accelerators kept busy” by sleeping in place of compute. Checkpoint, KV-cache and vector-database tests score GiB/s, tokens and queries directly.', zh: 'MLPerf Storage 用休眠代替计算，把存储带宽转化为“保持忙碌的加速器数量”。检查点、KV 缓存和向量数据库测试则直接以 GiB/s、token 和查询数计分。' }) +
      `<h3>${T('The v3.0 field: real wins, thin competition', 'v3.0 的赛场：真实的胜利，稀薄的竞争')}</h3>` +
      P(`The September 2026 round drew 143 results from 19 organisations — down from 26 in v2.0 — with 11 first-timers including Everpure, Azure, Nebius and NVIDIA. <strong>Absent: VAST (which has never submitted), WEKA (v0.5 and v1.0 only) and DDN (v0.5 to v2.0).</strong> FlashBlade//EXA posted the round’s top checkpoint write and 1,623.4 GiB/s of KV-cache read (20 data nodes, 51 hosts). It submitted no training result. These are real, peer-reviewed results — in a field without the strongest rivals.`,
        `2026 年 9 月这一轮共有 19 家机构提交了 143 项结果——低于 v2.0 的 26 家——其中 11 家首次参加，包括 Everpure、Azure、Nebius 和 NVIDIA。<strong>缺席者：VAST（从未提交）、WEKA（仅参加 v0.5 和 v1.0）和 DDN（参加了 v0.5 至 v2.0）。</strong>FlashBlade//EXA 取得了本轮最高的检查点写入成绩，KV 缓存读取为 1,623.4 GiB/s（20 个数据节点，51 台主机）。它没有提交训练成绩。这些结果真实且经同行评审——但取得于最强对手缺席的赛场。`) +
      Charts.bar({
        title: { en: 'MLPerf Storage v3.0 checkpoint write, selected submissions (GiB/s)', zh: 'MLPerf Storage v3.0 检查点写入，部分提交（GiB/s）' },
        categories: [{ en: 'EXA, 30 data nodes', zh: 'EXA，30 个数据节点' }, 'Azure Managed Lustre', { en: 'EXA, 10 data nodes', zh: 'EXA，10 个数据节点' }, { en: 'Alluxio on S3 (405B)', zh: 'Alluxio on S3（405B）' }, { en: 'NVIDIA AIStore, 12 nodes', zh: 'NVIDIA AIStore，12 节点' }],
        series: [{ name: 'GiB/s', values: [877.5, 642.2, 327.6, 147.0, 133.3], color: 'var(--accent)' }],
        horizontal: true, labelWidth: 190, fmt: v => Fmt.num(v, 1),
      }) +
      SRC({ en: 'Atlas Ch 37, Figure 37.2. Azure: 4,096 TiB and 128 clients, no node count published. Alluxio used the smaller 405B model through a cache over Amazon S3. The ranking is mostly a ranking of configuration size.', zh: '图谱第 37 章，图 37.2。Azure：4,096 TiB、128 个客户端，未公布节点数。Alluxio 使用较小的 405B 模型，经由 Amazon S3 之上的缓存。这一排名在很大程度上是配置规模的排名。' }) +
      UI.callout('caution',
        `<p><strong>Apply the same scrutiny to Everpure.</strong> Change the denominator and the story changes: EXA delivers 877.52 ÷ 30 ≈ 29.3 GiB/s per data node (≈14.6 if its 30 metadata blades count), while NVIDIA’s AIStore delivers 133.27 ÷ 12 ≈ 11.1 GiB/s per node at about 95% of nominal NIC bandwidth. The EXA data nodes were third-party Linux/NVMe servers, so the result says little about DirectFlash economics; no price was disclosed; checkpoint read (588.3 GiB/s) trailed write; and the KV-cache lead is partly scale — the best standard-scale entries reported about 444 GiB/s on smaller configurations, so normalise per host before quoting a multiple. It is also the better of two runs; the other gave 1,191 GiB/s. Never say “EXA beat VAST and WEKA in MLPerf”: they did not enter v3.0.</p>`,
        `<p><strong>对 Everpure 也要同样审视。</strong>换个分母，故事就变了：EXA 每数据节点为 877.52 ÷ 30 ≈ 29.3 GiB/s（若计入 30 个元数据刀片则约 14.6），而 NVIDIA 的 AIStore 每节点为 133.27 ÷ 12 ≈ 11.1 GiB/s，约达标称网卡带宽的 95%。EXA 的数据节点是第三方 Linux/NVMe 服务器，因此该结果几乎无法说明 DirectFlash 的经济性；没有披露价格；检查点读取（588.3 GiB/s）低于写入；KV 缓存的领先部分来自规模——标准规模下最好的参赛结果在较小配置上约为 444 GiB/s，所以在引用倍数之前应先按主机归一化。它还是两次测试中较好的一次，另一次为 1,191 GiB/s。永远不要说“EXA 在 MLPerf 中击败了 VAST 和 WEKA”：它们没有参加 v3.0。</p>`) +
      `<h3>${T('How vendors game benchmarks — and the question that exposes it', '厂商如何玩转基准测试——以及能戳穿它的问题')}</h3>` +
      P(`The recurring tactics: ${G('ai2_hero', 'hero configurations')} (none of these benchmarks reports price), client inflation (more clients bring more DRAM and NICs), cache-resident or compressible data, mixing divisions, versions or GiB with GB (1 GiB/s ≈ 1.074 GB/s), cherry-picked workloads, flattering denominators, unverified previews — and simply not submitting.`,
        `常见手法包括：${G('ai2_hero', '英雄配置')}（这些基准测试都不报告价格）、客户端膨胀（更多客户端意味着更多 DRAM 和网卡）、驻留缓存或可压缩的数据、混用组别、版本或 GiB 与 GB（1 GiB/s ≈ 1.074 GB/s）、挑选工作负载、讨巧的分母、未经验证的预览——以及干脆不提交。`) +
      `<div id="${SID}-scn-bench"></div>` +
      UI.callout('example',
        `<p><strong>Normalise at the buyer’s requirement point</strong> ${CL('illustrative')}. Two hypothetical submissions: A (60 servers) writes 900 GB/s; B (10 servers) writes 300 GB/s. B wins every ratio — 12.5 vs 6.9 GB/s per RU, 19.4 vs 12.9 per kW, 125 vs 100 per $M. But a buyer needing 900 GB/s <em>and 4 PB</em> pays $9.0M for one A against $19.2M for eight capacity-bound Bs (0.5 PB each). At 900 GB/s and 1 PB, three Bs cost $7.2M and win. Cost at the customer’s bandwidth-to-capacity ratio is what predicts the bill — the storage version of perf-per-watt at a fixed workload versus peak TOPS.</p>`,
        `<p><strong>在买方的需求点上归一化</strong>${CL('illustrative')}。两个假设的提交：A（60 台服务器）写入 900 GB/s；B（10 台服务器）写入 300 GB/s。B 赢下每一项比率——每 RU 12.5 对 6.9 GB/s，每 kW 19.4 对 12.9，每百万美元 125 对 100。但一个同时需要 900 GB/s <em>和 4 PB</em> 的买方，买一台 A 花 $9.0M，而受容量约束需要八台 B（每台 0.5 PB），花 $19.2M。若需求是 900 GB/s 和 1 PB，三台 B 只需 $7.2M，B 胜出。真正能预测账单的，是按客户带宽与容量之比计算的成本——这相当于存储版的“固定工作负载下的每瓦性能”与“峰值 TOPS”之别。</p>`) +
      `<h3>${T('Ten questions for any benchmark claim (condensed)', '针对任何基准测试主张的十个问题（精简版）')}</h3>` +
      `<div class="card">` + TB(
        `<ol><li>Which benchmark, version and division — and is it listed by the benchmark body?</li><li>What exact hardware: storage and metadata nodes, drives, NICs, switches?</li><li>How many clients with how much DRAM — was the dataset bigger than their memory?</li><li>Per node, per RU, per kW — and what does that configuration cost?</li><li>Was the tested media the media you would buy (DFMs vs commodity NVMe)?</li><li>Which workloads were skipped, and why?</li><li>Which competitors were in the same round?</li><li>Read or write, peak or sustained, GB or GiB?</li><li>How did throughput scale from the smallest configuration to the largest?</li><li>Will you run the same harness on our data, at our scale, in a POC?</li></ol>`,
        `<ol><li>是哪个基准测试、哪个版本、哪个组别？是否被基准测试机构列入榜单？</li><li>具体硬件是什么：存储和元数据节点、驱动器、网卡、交换机？</li><li>多少台客户端、各配多少 DRAM？数据集是否大于它们的内存总和？</li><li>每节点、每 RU、每 kW 是多少？该配置成本多少？</li><li>测试所用介质是否就是你会采购的介质（DFM 与通用 NVMe 之别）？</li><li>跳过了哪些工作负载？为什么？</li><li>同一轮中有哪些竞争对手？</li><li>是读还是写、峰值还是持续、GB 还是 GiB？</li><li>从最小配置到最大配置，吞吐量如何扩展？</li><li>是否愿意在 POC 中，用我们的数据、按我们的规模运行同一套测试工具？</li></ol>`) + `</div>` +
      UI.callout('takeaway',
        `<p><strong>Benchmarks shortlist; proofs of concept decide.</strong> Everpure chose public, peer-reviewed benchmarking — MLPerf Storage v3.0, and SPECstorage AI_IMAGE #1 with 6,300 AI_Jobs at 0.97 ms in February 2026 — while VAST sells on references, POCs and NVIDIA alignment. The abstainers’ steelman is real: neocloud-scale buyers run their own acceptance tests, a run costs engineering weeks, and a loss is public forever. The counter: enterprise buyers without test labs lean on peer-reviewed results. Absence is data — read it both ways.</p>`,
        `<p><strong>基准测试用于入围筛选，概念验证才决定胜负。</strong>Everpure 选择了公开、经同行评审的基准测试——MLPerf Storage v3.0，以及 2026 年 2 月以 0.97 ms 下 6,300 AI_Jobs 夺得 SPECstorage AI_IMAGE 第一——而 VAST 依靠客户案例、POC 和与 NVIDIA 的协同来销售。缺席者的最强论证是成立的：新兴 GPU 云级别的买方会自行做验收测试，跑一次要花数周工程时间，而落败会永远公开。反驳在于：没有测试实验室的企业买方依赖经同行评审的结果。缺席本身就是数据——两个方向都要读。</p>`);
  }

  // ================================================================ 5. Power and density
  // Responsive HTML bar list (the SVG chart is too small inside the calculator's output column).
  function hbars(title, items) {
    const mx = Math.max(...items.map(i => i.v), 1);
    return `<div style="margin:2px 0 12px"><div class="small" style="font-weight:650;margin-bottom:4px">${TX(title)}</div>` +
      items.map(i => `<div style="display:grid;grid-template-columns:minmax(0,10.5em) minmax(0,1fr) 4.6em;gap:8px;align-items:center;font-size:12.5px;margin:4px 0">` +
        `<span style="color:var(--ink-2)">${TX(i.l)}</span>` +
        `<span style="display:block;background:var(--panel-2);border-radius:3px;height:12px;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(0.6, 100 * i.v / mx).toFixed(1)}%;background:${i.c}"></span></span>` +
        `<span style="font-variant-numeric:tabular-nums;font-weight:650;text-align:right">${Fmt.usd(i.v)}</span></div>`).join('') + `</div>`;
  }

  function powerCalc(v) {
    const USABLE = 100000, RAW = USABLE / 0.75, HRS = 43800, PUE = 1.3;
    const r1 = x => Math.round(x * 10) / 10;
    const hddCap = Math.round(RAW / 44);
    const hddBw = v.bw > 0 ? Math.ceil(v.bw * USABLE / 125) : 0;   // MB/s needed ÷ ~125 MB/s effective per disk
    const hddN = Math.max(hddCap, hddBw);
    const qlcN = Math.round(RAW / 245.76), srv = Math.ceil(qlcN / 24);
    const hddITr = hddN * 15 / 1000, qlcITr = (qlcN * 25 + srv * 450) / 1000;
    const hddIT = r1(hddITr), qlcIT = r1(qlcITr), hddFac = r1(hddITr * PUE), qlcFac = r1(qlcITr * PUE);
    const hddKWh = hddFac * HRS, qlcKWh = qlcFac * HRS, price = v.elec / 100;
    const hddE = hddKWh * price, qlcE = qlcKWh * price, save = hddE - qlcE;
    const hddTB = Math.max(RAW, hddN * 44), qlcTB = RAW;
    const hddM = hddTB * v.hdd, qlcM = qlcTB * v.qlc, prem = qlcM - hddM;
    const freed = r1(hddIT - qlcIT), slots = Math.round(freed / 1.7);
    const kwVal = freed * 15000 * 5, gpuVal = slots * 6.16 * HRS;
    const off = v.val === 'gpu' ? gpuVal : v.val === 'kw' ? kwVal : save;
    const gap = prem - off, ratio = v.qlc / v.hdd, hddRacks = Math.ceil(hddN / 742);
    const gwh = k => Fmt.num(k / 1e6, 2), u = Fmt.usd, n0 = x => Fmt.num(x, 0);
    const meth = { elec: { en: 'electricity only', zh: '仅按电费' }, kw: { en: 'Ch 4’s $15,000 per kW-year', zh: '第 4 章的每 kW 每年 $15,000' }, gpu: { en: 'GPU rental (upper bound)', zh: 'GPU 租金（上限）' } }[v.val];
    const methSub = v.val === 'gpu' ? { en: `${slots} GPU slots × $6.16/GPU-hr × 43,800 h — upper bound`, zh: `${slots} 个 GPU 位 × $6.16/GPU 小时 × 43,800 小时——上限` }
      : v.val === 'kw' ? { en: `${freed} kW × $15,000 per kW-year × 5 yrs (Ch 4)`, zh: `${freed} kW × 每 kW 每年 $15,000 × 5 年（第 4 章）` }
        : { en: 'electricity at grid price only', zh: '仅按电网电价计算电费' };
    const pct = prem > 0 ? (100 * off / prem < 1 ? '&lt;1' : n0(100 * off / prem)) : null;
    let vEn, vZh;
    if (prem <= 0) {
      vEn = 'On these inputs QLC media costs no more than disk, so flash wins outright — check that both prices come from the same date.';
      vZh = '按这些输入，QLC 介质并不比磁盘贵，因此闪存直接胜出——请确认两个价格出自同一时间。';
    } else if (gap > 0) {
      vEn = `Valued as ${meth.en}, the freed power covers ${pct}% of the premium, so disk is cheaper by ${u(gap)}. ${v.bw > 0 ? `Even with the bandwidth requirement forcing ${n0(hddN)} disks, flash` : 'Flash'} still needs cheaper NAND (hyperscaler contract pricing) or a higher value per freed watt. Scale does not help: the premium and the freed watts both grow linearly with capacity.`;
      vZh = `按${meth.zh}估值，节省的电力只覆盖溢价的 ${pct}%，因此磁盘便宜 ${u(gap)}。${v.bw > 0 ? `即便带宽要求迫使磁盘方案用到 ${n0(hddN)} 块盘，闪存` : '闪存'}仍需要更便宜的 NAND（超大规模云厂商的合同价）或更高的每瓦价值。规模无济于事：溢价和节省的瓦数都随容量线性增长。`;
    } else {
      vEn = `Valued as ${meth.en}, the freed power exceeds the premium by ${u(-gap)}. This is the regime where flash pays: ${v.bw > 0 ? 'bandwidth per TB forces a large disk fleet, ' : ''}NAND is cheap relative to disk, and freed watts turn into revenue. Remember the GPU figure is gross rental, not profit.`;
      vZh = `按${meth.zh}估值，节省电力的价值超过溢价 ${u(-gap)}。这正是闪存划算的区间：${v.bw > 0 ? '每 TB 带宽要求迫使磁盘方案规模庞大，' : ''}NAND 相对磁盘便宜，且节省的瓦数能转化为收入。请记住，GPU 数字是租赁总收入，而非利润。`;
    }
    const bwEn = v.bw > 0 ? ` would hold the data, but delivering 1 TB/s at ~125 MB/s effective per disk takes ${n0(hddN)} drives` : '';
    const bwZh = v.bw > 0 ? `即可容纳数据，但要按每块盘约 125 MB/s 的有效带宽提供 1 TB/s，需要 ${n0(hddN)} 块` : '';
    const explain = TB(
      `<p><strong>Devices.</strong> 100 PB usable ÷ 75% usable ratio = 133.3 PB raw. HDD: ${n0(hddCap)} × 44 TB drives${bwEn}, in ${hddRacks} racks. QLC: ${qlcN} × 245.76 TB drives in ${srv} servers — one rack, or two if the hall caps racks at ~15 kW.</p>` +
      `<div class="formula">IT power: HDD ${n0(hddN)} × 15 W = ${hddIT} kW · QLC ${qlcN} × 25 W + ${srv} × 450 W = ${qlcIT} kW\nEnergy = kW × PUE 1.3 × 43,800 h × $${Fmt.num(price, 4)}/kWh\n  HDD ${hddFac} kW → ${gwh(hddKWh)} GWh → ${u(hddE)}\n  QLC ${qlcFac} kW → ${gwh(qlcKWh)} GWh → ${u(qlcE)} · saved ${u(save)}\nMedia = raw TB × $/TB\n  HDD ${n0(hddTB)} TB × $${Fmt.num(v.hdd, 1)} = ${u(hddM)}\n  QLC ${n0(qlcTB)} TB × $${n0(v.qlc)} = ${u(qlcM)} · premium ${u(prem)} (${Fmt.num(ratio, 1)}×)</div>` +
      `<p><strong>Freed watts.</strong> ${freed} kW of IT power ≈ ${slots} GPU slots at ~1.7 kW each (an NVL72 rack ≈ 120 kW ÷ 72). Valued three ways: electricity ${u(save)}; Ch 4’s $15,000 per kW-year ${u(kwVal)}; GPU rental at CoreWeave’s $6.16 H100 list price per GPU-hour ${u(gpuVal)} — gross revenue before the GPUs’ own capex, financing and opex, at an H100 rate for a GB200-class slot, so an upper bound.</p>` +
      `<p><strong>What it means.</strong> ${vEn}</p>`,
      `<p><strong>设备。</strong>100 PB 可用容量 ÷ 75% 可用率 = 133.3 PB 原始容量。HDD：${n0(hddCap)} 块 44 TB 驱动器${bwZh}，共 ${hddRacks} 个机架。QLC：${qlcN} 块 245.76 TB 驱动器，装在 ${srv} 台服务器中——一个机架；若机房每机架上限约 15 kW，则为两个。</p>` +
      `<div class="formula">IT 功率：HDD ${n0(hddN)} × 15 W = ${hddIT} kW · QLC ${qlcN} × 25 W + ${srv} × 450 W = ${qlcIT} kW\n能耗 = kW × PUE 1.3 × 43,800 小时 × $${Fmt.num(price, 4)}/kWh\n  HDD ${hddFac} kW → ${gwh(hddKWh)} GWh → ${u(hddE)}\n  QLC ${qlcFac} kW → ${gwh(qlcKWh)} GWh → ${u(qlcE)} · 节省 ${u(save)}\n介质 = 原始 TB × $/TB\n  HDD ${n0(hddTB)} TB × $${Fmt.num(v.hdd, 1)} = ${u(hddM)}\n  QLC ${n0(qlcTB)} TB × $${n0(v.qlc)} = ${u(qlcM)} · 溢价 ${u(prem)}（${Fmt.num(ratio, 1)} 倍）</div>` +
      `<p><strong>节省的瓦数。</strong>节省 ${freed} kW IT 功率 ≈ ${slots} 个 GPU 位（每个约 1.7 kW，即一个 NVL72 机柜约 120 kW ÷ 72）。三种估值：电费 ${u(save)}；第 4 章每 kW 每年 $15,000 的假设 ${u(kwVal)}；按 CoreWeave 每 GPU 小时 $6.16 的 H100 标价计算的 GPU 租金 ${u(gpuVal)}——这是未扣除 GPU 自身资本开支、融资和运营成本的总收入，且以 H100 费率为 GB200 级功率位定价，因此是上限。</p>` +
      `<p><strong>含义。</strong>${vZh}</p>`);
    return {
      outputs: [
        { label: { en: 'Energy saved by QLC, 5 years', zh: 'QLC 节省的电费（5 年）' }, value: u(save), sub: { en: `${gwh(hddKWh - qlcKWh)} GWh · IT ${hddIT} vs ${qlcIT} kW`, zh: `${gwh(hddKWh - qlcKWh)} GWh · IT 功率 ${hddIT} 对 ${qlcIT} kW` }, tone: 'accent' },
        { label: { en: 'QLC media premium', zh: 'QLC 介质溢价' }, value: prem > 0 ? u(prem) : T('none', '无'), sub: { en: `${Fmt.num(ratio, 1)}× per TB · HDD ${u(hddM)} vs QLC ${u(qlcM)}`, zh: `每 TB ${Fmt.num(ratio, 1)} 倍 · HDD ${u(hddM)} 对 QLC ${u(qlcM)}` } },
        { label: { en: 'Value of freed watts', zh: '节省瓦数的价值' }, value: u(off), sub: methSub },
        { label: { en: 'Net over 5 years', zh: '5 年净结果' }, value: gap > 0 ? T(`Disk ahead by ${u(gap)}`, `磁盘领先 ${u(gap)}`) : T(`Flash ahead by ${u(-gap)}`, `闪存领先 ${u(-gap)}`),
          sub: prem > 0 ? { en: `freed-watt value covers ${pct}% of the premium`, zh: `节省瓦数的价值覆盖溢价的 ${pct}%` } : { en: 'QLC media is cheaper outright', zh: 'QLC 介质本身就更便宜' }, tone: gap > 0 ? 'bad' : 'good' },
      ],
      chart: hbars({ en: 'Five-year dollars on these inputs', zh: '按当前输入的五年金额' }, [
        { l: { en: 'QLC media premium', zh: 'QLC 介质溢价' }, v: Math.max(0, prem), c: 'var(--bad)' },
        { l: { en: 'Energy saved (grid price)', zh: '节省电费（电网电价）' }, v: save, c: 'var(--accent)' },
        { l: { en: 'Freed kW at $15K/kW-yr', zh: '节省功率（$15K/kW·年）' }, v: kwVal, c: 'var(--accent-2)' },
        { l: { en: 'GPU rental (upper bound)', zh: 'GPU 租金（上限）' }, v: gpuVal, c: 'var(--violet)' },
      ]),
      explain,
    };
  }

  function powerHTML() {
    return P(
      `AI datacenters are <strong>power-limited, not chip-limited</strong>. A site’s grid allocation is fixed years ahead, GPUs get as much of it as possible, and storage shares what is left — so every storage watt is a watt that cannot run a GPU. The leaders say so openly: Jensen Huang called AI “a power-limited industry” (GTC, March 2025), and Andy Jassy said “the single biggest constraint is power” (July 2025). Storage is only about 4% of a GPU row’s power; it matters because the cap is hard.`,
      `AI 数据中心<strong>受限于电力，而非芯片</strong>。一个站点的电网配额在数年前就已确定，GPU 尽可能多地占用它，存储只能分享剩余部分——因此存储每耗用一瓦，就少一瓦可用于运行 GPU。行业领袖公开这样说：Jensen Huang 称 AI 是“受电力限制的行业”（2025 年 3 月 GTC），Andy Jassy 称“最大的单一约束是电力”（2025 年 7 月）。存储只占一排 GPU 机柜电力的约 4%；它之所以重要，是因为上限是硬的。`) +
      UI.callout('bridge',
        `<p>This is chip design around 2005, when Dennard scaling ended and perf/W became the metric that sold chips. In a fixed-TDP SoC, watts saved in the uncore (I/O, fabric, memory controllers) become turbo headroom for the cores. <strong>Storage is the AI campus’s uncore</strong>: every watt it saves goes to the GPUs.</p>`,
        `<p>这就是 2005 年前后的芯片设计：Dennard 缩放终结，每瓦性能成为卖芯片的指标。在 TDP 固定的 SoC 中，非核心部分（I/O、互连、内存控制器）省下的瓦数会变成核心的睿频余量。<strong>存储就是 AI 园区的“非核心”</strong>：它省下的每一瓦都会给到 GPU。</p>`) +
      `<h3>${T('TB per watt: drive versus system', '每瓦 TB：驱动器与系统')}</h3>` +
      P(`At the drive, ${G('ai2_tbw', 'TB/W')} tracks capacity per device, because power per device barely changes: a nearline disk draws about 9.5–10 W at 30 or 44 TB, and a large QLC drive 25–30 W at 122 or 245 TB. So QLC beats disk roughly <strong>2× per watt at the drive</strong> (~8.2 vs ~4.4 TB/W for the best of each). At system level, controllers, fans, NICs and DRAM cut TB/W 2–10×, and an older flash enclosure can trail a modern disk JBOD.`,
        `在驱动器层面，${G('ai2_tbw', 'TB/W')} 与单盘容量同步变化，因为单盘功耗几乎不变：一块近线磁盘无论 30 TB 还是 44 TB 都约 9.5–10 W，一块大容量 QLC 驱动器无论 122 TB 还是 245 TB 都约 25–30 W。因此在<strong>驱动器层面，QLC 的每瓦容量约为磁盘的 2 倍</strong>（各自最佳产品约 8.2 对约 4.4 TB/W）。在系统层面，控制器、风扇、网卡和 DRAM 会让 TB/W 降低 2–10 倍，一台较老的闪存机箱可能不如一台现代磁盘 JBOD。`) +
      Charts.bar({
        title: { en: 'Drive level — TB per watt', zh: '驱动器层面——每瓦 TB' },
        categories: [{ en: 'Micron 245.76 TB QLC', zh: 'Micron 245.76 TB QLC' }, { en: 'Everpure 75 TB DFM', zh: 'Everpure 75 TB DFM' }, { en: 'Solidigm 122.88 TB QLC', zh: 'Solidigm 122.88 TB QLC' }, { en: '44 TB HDD', zh: '44 TB HDD' }, { en: 'Seagate 30 TB HDD', zh: 'Seagate 30 TB HDD' }],
        series: [{ name: 'TB/W', values: [8.19, 7.5, 4.92, 4.4, 3.16], color: 'var(--accent)' }],
        horizontal: true, labelWidth: 190, fmt: x => Fmt.num(x, 2),
      }) +
      Charts.bar({
        title: { en: 'System level — TB per watt', zh: '系统层面——每瓦 TB' },
        categories: [{ en: 'VAST DBox (no CNodes)', zh: 'VAST DBox（不含 CNode）' }, { en: 'WD 102-bay JBOD, 22 TB', zh: 'WD 102 盘位 JBOD，22 TB' }, { en: 'FlashBlade//E expansion', zh: 'FlashBlade//E 扩展' }, 'FlashBlade//S500', { en: 'DDN AI400X3 (one config)', zh: 'DDN AI400X3（单一配置）' }],
        series: [{ name: 'TB/W', values: [1.86, 1.73, 1.2, 0.77, 0.21], color: 'var(--violet)' }],
        horizontal: true, labelWidth: 190, fmt: x => Fmt.num(x, 2),
      }) +
      SRC({ en: 'Atlas Ch 38, Figure 38.2. Watt bases differ (max-rated for QLC, operating for the 44 TB HDD, “under 10 W typical” for the DFM). The VAST DBox excludes its CNodes and the WD JBOD its head server; FlashBlade figures include compute. The DDN bar is one configuration (a 2,400 W performance appliance), not a ceiling. Compare whole systems on the same basis.', zh: '图谱第 38 章，图 38.2。功耗口径不同（QLC 为最大额定功耗，44 TB HDD 为运行功耗，DFM 为“典型低于 10 W”）。VAST DBox 不含 CNode，WD JBOD 不含头端服务器；FlashBlade 数字包含计算部分。DDN 一栏只是一种配置（2,400 W 的性能型一体机），并非上限。应在同一口径下比较整个系统。' }) +
      P(`<strong>Density is where flash pulls away.</strong> A rack of 245 TB QLC drives holds about 177 PB raw against about 33 PB for 44 TB disks — roughly 5× — but draws about 32 kW against about 11 kW${CL('illustrative')}, more than the 10–15 kW many air-cooled halls can feed. Disk racks hit a different wall: floor loading.`,
        `<strong>密度才是闪存拉开差距的地方。</strong>一个装满 245 TB QLC 驱动器的机架约有 177 PB 原始容量，而 44 TB 磁盘机架约 33 PB——约 5 倍——但功率约 32 kW 对约 11 kW${CL('illustrative')}，超过许多风冷机房 10–15 kW 的供电能力。磁盘机架则撞上另一堵墙：楼板承重。`) +
      `<h3>${T('Worked model: 100 PB for five years, HDD vs QLC flash', '算例模型：100 PB、五年，HDD 对 QLC 闪存')}</h3>` +
      P(`Requirement: 100 PB usable, held flat for five years, read-mostly. The per-bay and per-server watts, the PUE of 1.3 and the 75% usable ratio are the atlas’s assumptions; prices are sourced. Move the media prices to see how sensitive the answer is, then switch on the bandwidth requirement and the GPU valuation to find flash’s escape routes.`,
        `需求：100 PB 可用容量，五年内保持不变，以读为主。每盘位和每服务器的功耗、1.3 的 PUE 以及 75% 的可用率是图谱的假设；价格有来源。拖动介质价格看看结论有多敏感，再打开带宽要求和 GPU 估值，找出闪存的“突围路径”。`) +
      `<div id="${SID}-calc-power"></div>` +
      UI.callout('takeaway',
        `<p><strong>At grid prices, power savings never pay for the flash premium.</strong> On the atlas’s inputs QLC halves the power and cuts racks 5×, but saves about 1.23 GWh — roughly $170K over five years — against a media premium of $8–37M. Flash has three escape routes:</p><ol><li><strong>Freed watts become GPUs.</strong> Worth far more than the electricity (~$1.6M at Ch 4’s $15K per kW-year; ~$3.5M gross-rental upper bound), but it rarely closes the gap on its own.</li><li><strong>Bandwidth per TB is required.</strong> At Meta’s ~10 MB/s per TB, 100 PB needs 1 TB/s; disk needs ~8,000 drives and ~120 kW — 5× the flash option, the regime where “75% less power” claims become plausible.</li><li><strong>NAND at hyperscaler cost.</strong> When the customer buys its own NAND near contract price, as in Everpure’s hyperscaler deals, the premium shrinks — which is why hyperscalers move first.</li></ol><p>Disk still wins cold data at rest, on $/TB and on embodied carbon.</p>`,
        `<p><strong>按电网电价计算，节省的电费永远无法抵消闪存溢价。</strong>按图谱的输入，QLC 使功耗减半、机架数减少到 1/5，但五年仅节省约 1.23 GWh——约 $170K——而介质溢价为 $8–37M。闪存有三条突围路径：</p><ol><li><strong>节省的瓦数变成 GPU。</strong>其价值远高于电费（按第 4 章每 kW 每年 $15K 约 $1.6M；按租赁总收入上限约 $3.5M），但仅凭这一点很少能弥合差距。</li><li><strong>需要每 TB 带宽。</strong>按 Meta 约 10 MB/s/TB 计，100 PB 需要 1 TB/s；磁盘方案需要约 8,000 块盘、约 120 kW——是闪存方案的 5 倍，在这一区间，“功耗降低 75%”的说法才变得可信。</li><li><strong>以超大规模云厂商的成本采购 NAND。</strong>当客户以接近合同价自行采购 NAND 时（如 Everpure 的超大规模云厂商交易），溢价会缩小——这就是超大规模云厂商率先转向的原因。</li></ol><p>对静态冷数据而言，磁盘在 $/TB 和隐含碳排放上仍然胜出。</p>`) +
      UI.callout('caution',
        `<ul><li><strong>The premium depends on which price you use.</strong> The default $302 vs $22 per TB (Ch 4’s inputs, a 122.88 TB drive’s street price) is a 13.7× premium — kind to flash. The VDURA index puts 30 TB QLC at 22.6× disk (~$504/TB), lifting QLC media to ~$67M. Disk moved too: ~$40/TB by Q3 2026 puts HDD media at ~$5.4M and the 2026 premium at ~$35M. Every variant leaves the energy saving about two orders of magnitude below the premium.</li><li><strong>These are 2026 prices, and they may have peaked.</strong> VDURA’s tracker showed SSDs down 5–15% by November 2026, and TrendForce forecasts lower NAND contract prices from 1Q27. IDC and Micron disagree. Slide QLC down to test it: even the mid-2025 price of $80 leaves the energy saving far short of the premium.</li><li><strong>The GPU figure is an upper bound:</strong> gross rental before the GPUs’ capex, financing and opex, priced at an H100 rate for a GB200-class power slot.</li><li><strong>Scale does not close the gap:</strong> premium and freed watts both grow linearly with capacity.</li><li><strong>PUE moves it a little:</strong> at Ch 4’s 1.54 the energy saving is ~$200K rather than ~$170K.</li><li><strong>Embodied carbon favours disk:</strong> ~21.3 kt CO2e for the QLC media against ~2.7 kt for HDD (a 2022 estimate; treat as an order of magnitude).</li></ul>`,
        `<ul><li><strong>溢价取决于采用哪个价格。</strong>默认的每 TB $302 对 $22（第 4 章输入，122.88 TB 驱动器的市场价）是 13.7 倍溢价——对闪存有利。VDURA 指数显示 30 TB QLC 为磁盘的 22.6 倍（约 $504/TB），QLC 介质成本将升至约 $67M。磁盘价格也有变动：到 2026 年第三季度约 $40/TB，HDD 介质成本约 $5.4M，2026 年溢价约 $35M。无论哪种情形，电费节省都比溢价低约两个数量级。</li><li><strong>这些是 2026 年的价格，而且可能已经见顶。</strong>到 2026 年 11 月，VDURA 的价格跟踪显示 SSD 下跌 5–15%；TrendForce 预测 NAND 合约价从 1Q27 起走低，IDC 和 Micron 则持不同看法。可以把 QLC 滑块调低试试：即使用 2025 年年中的 $80，电费节省仍远不足以覆盖溢价。</li><li><strong>GPU 数字是上限：</strong>它是未扣除 GPU 资本开支、融资和运营成本的租赁总收入，且以 H100 费率为 GB200 级功率位定价。</li><li><strong>规模无法弥合差距：</strong>溢价和节省的瓦数都随容量线性增长。</li><li><strong>PUE 影响有限：</strong>按第 4 章的 1.54，电费节省约 $200K，而非约 $170K。</li><li><strong>隐含碳排放有利于磁盘：</strong>QLC 介质约 21.3 kt CO2e，HDD 约 2.7 kt（2022 年的估算，应视为数量级参考）。</li></ul>`) +
      UI.callout('why',
        `<p>Everpure has made power central: its DirectFlash hyperscaler wins were explained by footprint and power, and Evergreen//One carries a contractual watts-per-TiB guarantee. Its structural edge is owning the flash translation layer, so module capacity can run ahead of commodity SSDs — an edge that narrows whenever a 245 TB commodity drive ships. If power stays the binding constraint, the best system-level TB/W is a demand driver independent of the NAND cycle. If grid supply loosens, or HAMR disks (100 TB targeted by 2029) close the gap, the pitch falls back to $/TB, where disk wins. An option a strategy team might evaluate: publish audited system-level TB/W and GB/s per kW against NVIDIA reference sizings.</p>`,
        `<p>Everpure 已把电力作为核心论点：其 DirectFlash 超大规模云厂商订单以占地和功耗来解释，Evergreen//One 还附带合同化的每 TiB 瓦数保证。它的结构性优势在于掌握闪存转换层，因此模块容量可以领先于通用 SSD——但每当一款 245 TB 通用驱动器出货，这一优势就会收窄。如果电力始终是硬约束，最佳的系统级 TB/W 就是一个独立于 NAND 周期的需求驱动力；如果电网供应放松，或 HAMR 磁盘（目标 2029 年达到 100 TB）缩小差距，卖点就会退回到 $/TB，而那是磁盘的主场。战略团队可能评估的一个选项：对照 NVIDIA 参考规格，公布经审计的系统级 TB/W 和每 kW 的 GB/s。</p>`);
  }

  // ================================================================ register
  Atlas.addSection({
    id: SID, order: 41, group: 'ai', num: '7',
    kicker: { en: 'Part 7 · AI storage: the ecosystem', zh: '第 7 部分 · AI 存储：生态' },
    title: { en: 'The AI storage ecosystem — who decides, who buys, and how to read the claims', zh: 'AI 存储生态——谁来决定、谁在采购、如何解读各种说法' },
    navTitle: { en: 'AI ecosystem', zh: 'AI 生态' },
    lede: { en: 'NVIDIA sets the entry list; neoclouds and hyperscalers buy in very different ways; benchmarks mostly measure how much hardware was submitted; and power — not price — keeps the flash-versus-disk argument alive.', zh: 'NVIDIA 设定入围名单；新兴 GPU 云与超大规模云厂商的采购方式截然不同；基准测试衡量的主要是提交了多少硬件；而让闪存与磁盘之争延续下去的，是电力而非价格。' },
    minutes: 10, chapters: [34, 35, 36, 37, 38],
    subs: [
      { id: 'nvidia', title: { en: 'NVIDIA as kingmaker', zh: 'NVIDIA：造王者' } },
      { id: 'neoclouds', title: { en: 'AI factories & neoclouds', zh: 'AI 工厂与新兴 GPU 云' } },
      { id: 'hyperscalers', title: { en: 'How hyperscalers build', zh: '超大规模云厂商如何构建' } },
      { id: 'benchmarks', title: { en: 'Reading benchmarks', zh: '解读基准测试' } },
      { id: 'power', title: { en: 'Power & density', zh: '电力与密度' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'nvidia', { en: 'NVIDIA as kingmaker — or toll booth', zh: 'NVIDIA：造王者，还是收费站' }, nvidiaHTML()) +
        UI.sub(SID, 'neoclouds', { en: 'AI factories and neoclouds: storage bought to resell', zh: 'AI 工厂与新兴 GPU 云：为转售而采购的存储' }, neoHTML()) +
        UI.sub(SID, 'hyperscalers', { en: 'How hyperscalers build — and where vendors still get in', zh: '超大规模云厂商如何构建——以及厂商还能从哪里切入' }, hyperHTML()) +
        UI.sub(SID, 'benchmarks', { en: 'Reading benchmarks critically', zh: '批判性地解读基准测试' }, benchHTML()) +
        UI.sub(SID, 'power', { en: 'Power and density: the real flash-versus-disk argument', zh: '电力与密度：闪存与磁盘之争的真正焦点' }, powerHTML()) +
        `<h2>${T('If you remember five things', '如果只记住五件事')}</h2>` +
        UI.keypoints([
          ['<strong>NVIDIA certification is the entry ticket, not a ranking.</strong> Nearly every vendor holds nearly every badge. FlashBlade//S has the full set; FlashBlade//EXA is listed at Foundation level only (up to 256 GPUs) as of Dec 2026, two steps short of NCP.', '<strong>NVIDIA 认证是入场券，不是排名。</strong>几乎每家厂商都持有几乎每一枚徽章。FlashBlade//S 持有全套认证；截至 2026 年 12 月，FlashBlade//EXA 仅列在 Foundation 级别（最多 256 个 GPU），距 NCP 还差两级。'],
          ['<strong>Neoclouds buy storage to resell.</strong> Tenancy, time-to-deploy, power and NVIDIA alignment beat price; the largest disclosed deal (VAST–CoreWeave, US$1.17B) is about 1% a year of the buyer’s capex. Everpure is a challenger there.', '<strong>新兴 GPU 云采购存储是为了转售。</strong>租户能力、部署速度、电力和与 NVIDIA 的协同比价格更重要；已披露的最大交易（VAST–CoreWeave，US$1.17B）每年约占买方资本开支的 1%。Everpure 在这里是挑战者。'],
          ['<strong>Hyperscalers build the file system and buy media.</strong> Vendors win at the seams — Everpure’s DirectFlash licence (Meta, plus a second top-five hyperscaler signed in August 2026) is the clearest example.', '<strong>超大规模云厂商自建文件系统、外购介质。</strong>厂商在缝隙中取胜——Everpure 的 DirectFlash 授权（Meta，以及 2026 年 8 月签约的第二家前五大超大规模云厂商）是最清晰的例子。'],
          ['<strong>Benchmarks mostly measure submitted hardware.</strong> Normalise per node, RU, kW and dollar at the buyer’s capacity point, and ask who did not submit: Everpure’s MLPerf v3.0 wins came with VAST, WEKA and DDN absent.', '<strong>基准测试衡量的主要是提交的硬件规模。</strong>按买方的容量点做每节点、每 RU、每 kW 和每美元的归一化，并追问谁没有提交：Everpure 在 MLPerf v3.0 中的胜利是在 VAST、WEKA 和 DDN 缺席时取得的。'],
          ['<strong>Power is the binding constraint, but grid-price savings never pay the QLC premium.</strong> About $170K of energy against $8–37M of media for 100 PB over five years; flash wins on bandwidth per TB or hyperscaler-cost NAND, with freed GPU power as a booster.', '<strong>电力是硬约束，但按电网电价节省的电费永远付不起 QLC 溢价。</strong>100 PB、五年：约 $170K 的电费对 $8–37M 的介质溢价；闪存靠每 TB 带宽或超大规模云厂商成本的 NAND 胜出，节省下来供 GPU 使用的电力只是助推。'],
        ]);
      UI.matrix(root.querySelector(`#${SID}-mx-cert`), {
        rowHeader: { en: 'Vendor', zh: '厂商' }, legend: false,
        cols: [
          { key: 'spod', label: 'DGX SuperPOD', color: 'var(--accent)' },
          { key: 'bpod', label: 'DGX BasePOD', color: 'var(--violet)' },
          { key: 'ncp', label: 'NCP / HPS', color: 'var(--accent-2)' },
          { key: 'nvcs', label: { en: 'NVIDIA-Certified Storage', zh: 'NVIDIA-Certified Storage' }, color: 'var(--good)' },
          { key: 'adp', label: { en: 'AI Data Platform / STX', zh: 'AI Data Platform / STX' }, color: 'var(--c-everpure)' },
        ],
        groups: [{ key: 'ep', label: 'Everpure' }, { key: 'spec', label: { en: 'AI specialists', zh: 'AI 专业厂商' } }, { key: 'inc', label: { en: 'Incumbents and OEMs', zh: '传统厂商与 OEM' } }],
        rows: certRows,
      });
      UI.tabs(root.querySelector(`#${SID}-tabs-hs`), hsTabs);
      UI.scenarios(root.querySelector(`#${SID}-scn-bench`), {
        prompt: { en: 'A vendor tells you… pick a claim to see what it hides and the question to ask.', zh: '厂商对你说……选择一条说法，看看它隐藏了什么、该问什么问题。' },
        items: claims.map((c, i) => ({ key: 'c' + i, label: c.label, card: scnCard(c) })),
      });
      UI.calculator(root.querySelector(`#${SID}-calc-power`), {
        title: { en: '100 PB for 5 years: HDD vs QLC flash (illustrative)', zh: '100 PB、五年：HDD 对 QLC 闪存（示意）' },
        inputs: [
          { id: 'qlc', label: { en: 'QLC media price', zh: 'QLC 介质价格' }, min: 80, max: 504, step: 1, value: 302, unit: { en: 'per TB', zh: '/TB' }, fmt: x => '$' + Fmt.num(x, 0),
            help: { en: '$80 mid-2025 · $302 Ch 4 input (122.88 TB drive, 2026) · $504 VDURA index (30 TB, Q1 2026). SSD prices have eased 5–15% since on that tracker; the 2027 path is contested', zh: '$80：2025 年年中 · $302：第 4 章输入（122.88 TB 驱动器，2026 年）· $504：VDURA 指数（30 TB，2026 年第一季度）。该跟踪显示 SSD 价格此后回落 5–15%；2027 年走势有争议' } },
          { id: 'hdd', label: { en: 'HDD media price', zh: 'HDD 介质价格' }, min: 16.5, max: 40.5, step: 0.1, value: 22, unit: { en: 'per TB', zh: '/TB' }, fmt: x => '$' + Fmt.num(x, 1),
            help: { en: '$16.50 mid-2025 · $22 Q1 2026 · ~$40.5 Q3 2026 ($1,216 per 30 TB drive)', zh: '$16.50：2025 年年中 · $22：2026 年第一季度 · 约 $40.5：2026 年第三季度（30 TB 驱动器 $1,216）' } },
          { id: 'elec', label: { en: 'Electricity price', zh: '电价' }, min: 5, max: 25, step: 0.05, value: 13.85, unit: { en: '¢/kWh', zh: '美分/kWh' }, fmt: x => Fmt.num(x, 2),
            help: { en: '13.85¢ = US commercial average, 12 months to July 2026', zh: '13.85 美分 = 美国商业用电平均价（截至 2026 年 7 月的 12 个月）' } },
          { id: 'bw', label: { en: 'Bandwidth the data needs', zh: '数据所需带宽' }, value: 0, options: [
            { value: 0, label: { en: 'Cold / read-mostly: capacity sets the drive count', zh: '冷数据 / 以读为主：容量决定驱动器数量' } },
            { value: 10, label: { en: '~10 MB/s per TB (Meta’s QLC tier): 1 TB/s total', zh: '约 10 MB/s/TB（Meta 的 QLC 层）：共 1 TB/s' } }] },
          { id: 'val', label: { en: 'Value freed watts as', zh: '节省瓦数的估值方式' }, value: 'elec', options: [
            { value: 'elec', label: { en: 'Electricity saved only', zh: '仅计节省的电费' } },
            { value: 'kw', label: { en: 'Ch 4: $15,000 per kW-year', zh: '第 4 章：每 kW 每年 $15,000' } },
            { value: 'gpu', label: { en: 'GPU rental at $6.16/GPU-hr (upper bound)', zh: '按 $6.16/GPU 小时的 GPU 租金（上限）' } }] },
        ],
        presets: [
          { label: { en: '2026, Ch 4 inputs (13.7×)', zh: '2026 年，第 4 章输入（13.7 倍）' }, values: { qlc: 302, hdd: 22, elec: 13.85, bw: 0, val: 'elec' } },
          { label: { en: '2026 index prices (22.6×)', zh: '2026 年指数价格（22.6 倍）' }, values: { qlc: 504, hdd: 22.3, elec: 13.85, bw: 0, val: 'elec' } },
          { label: { en: 'Flash’s best case: mid-2025 NAND, AI data, GPU value', zh: '闪存最有利情形：2025 年年中 NAND、AI 数据、GPU 估值' }, values: { qlc: 80, hdd: 16.5, elec: 13.85, bw: 10, val: 'gpu' } },
        ],
        compute: powerCalc,
      });
    },
  });
})();
