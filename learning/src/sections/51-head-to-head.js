/* Section: Part 9 — Head-to-head and the wider field.
   FlashBlade//EXA vs VAST vs WEKA vs DDN; the deal archetypes; incumbents; market structure; the NAND cycle.
   Sources: atlas Ch 40, 45, 46, 47, 48, 49 (+ Chinese translations); data/ch45_radar.csv, ch40_vendor_share.csv,
   ch40_market_size.csv, ch46_storage_revenue.csv, ch48_nand_price.csv. Figures as stated in the atlas (last verified 2026-12-23). */
(function () {
  const SID = 'h2h';
  const C = { exa: 'var(--c-everpure)', vast: 'var(--c-vast)', weka: 'var(--c-weka)', ddn: 'var(--c-ddn)' };

  Atlas.addTerms({
    h2h_hop: { name: { en: 'Bulk-data hop', zh: '大块数据跳数' },
      def: { en: 'One network traversal a data byte makes between flash and the client. EXA and Lustre: one hop; VAST: two (client → CNode → DBox).', zh: '数据字节在闪存与客户端之间经过的一次网络传输。EXA 和 Lustre 为一跳；VAST 为两跳（客户端 → CNode → DBox）。' } },
    h2h_binding: { name: { en: 'Binding constraint', zh: '约束性条件' },
      def: { en: 'The single requirement that eliminates most options in a deal, such as “must run in our cloud” or “must be on NVIDIA’s certified list”. Deals are usually decided by it, not by a weighted average.', zh: '在一笔交易中排除大多数选项的那一项要求，例如“必须能在我们的云中运行”或“必须在 NVIDIA 认证名单上”。交易通常由它决定，而不是由加权平均决定。' } },
    h2h_archetype: { name: { en: 'Deal archetype', zh: '交易类型' },
      def: { en: 'A recurring buyer profile whose binding constraint decides the vendor choice. Atlas Ch 45 lists six.', zh: '一种反复出现的买方画像，其约束性条件决定了厂商选择。图谱第 45 章列出了六类。' } },
    h2h_pnfs: { name: { en: 'pNFS (parallel NFS)', zh: 'pNFS（并行 NFS）' },
      def: { en: 'Part of the NFSv4.1 standard: the client asks a metadata server for a file’s layout, then reads and writes the data servers directly and in parallel. The client ships in stock Linux, so no extra driver is needed.', zh: 'NFSv4.1 标准的一部分：客户端先向元数据服务器获取文件布局，然后直接、并行地读写数据服务器。客户端内置于标准 Linux，无需额外驱动。' } },
    h2h_mlperf: { name: { en: 'MLPerf Storage', zh: 'MLPerf Storage' },
      def: { en: 'MLCommons’ storage benchmark for AI workloads (training, checkpointing and, in v3.0, a KV-cache workload). Results are peer-reviewed, not audited, and vendors choose whether to enter.', zh: 'MLCommons 面向 AI 负载的存储基准测试（训练、检查点，v3.0 还包括 KV 缓存负载）。结果经同行评审而非审计，厂商可自行决定是否参加。' } },
    h2h_stx: { name: { en: 'NVIDIA STX', zh: 'NVIDIA STX' },
      def: { en: 'NVIDIA’s BlueField-4 storage reference architecture (March 2026). It names twelve storage co-design partners, including Everpure, VAST, WEKA and DDN, which turns the KV-cache storage slot into a standard interface. Huawei is excluded.', zh: 'NVIDIA 基于 BlueField-4 的存储参考架构（2026 年 3 月）。它列出了十二家存储协同设计合作伙伴，包括 Everpure、VAST、WEKA 和 DDN，从而把 KV 缓存存储插槽变成了标准接口。Huawei 不在其中。' } },
    h2h_cert: { name: { en: 'SuperPOD / NCP certification', zh: 'SuperPOD / NCP 认证' },
      def: { en: 'NVIDIA programmes that list validated storage. NVIDIA-Certified Storage has three levels, earned in order: Foundation (up to 256 GPUs), Enterprise (up to 4,000) and NCP, for NVIDIA Cloud Partners (on the order of 100,000). DGX SuperPOD is a separate list. Being on the right list gates many NVIDIA-led deals.', zh: 'NVIDIA 列出已验证存储的认证计划。NVIDIA-Certified Storage 分三级，须逐级取得：Foundation（最多 256 块 GPU）、Enterprise（最多 4,000 块）和面向 NVIDIA 云合作伙伴的 NCP（约 100,000 块的量级）。DGX SuperPOD 是另一份单独的名单。能否进入相应名单，是许多由 NVIDIA 主导的交易的门槛。' } },
    h2h_ess: { name: { en: 'IDC external storage tracker', zh: 'IDC 外置存储追踪数据' },
      def: { en: 'IDC’s quarterly count of branded external enterprise storage systems (arrays) sold by OEMs, measured as vendor revenue. It excludes ODM-built hyperscaler storage, server-based storage and cloud services.', zh: 'IDC 按季度统计的由 OEM 销售的品牌外置企业存储系统（阵列），以厂商收入计。不含 ODM 为超大规模云厂商打造的存储、基于服务器的存储和云服务。' } },
    h2h_attach: { name: { en: 'Server attach', zh: '服务器附带销售' },
      def: { en: 'Selling storage as part of a server-led purchase: Dell’s and HPE’s strongest weapon in AI-factory deals.', zh: '把存储作为服务器主导采购的一部分来销售：这是 Dell 和 HPE 在 AI 工厂交易中最有力的武器。' } },
    h2h_lta: { name: { en: 'Long-term agreement (LTA)', zh: '长期协议（LTA）' },
      def: { en: 'A multi-year NAND supply contract, now often with prepayments and price floors and ceilings. Sandisk had over a third of its FY27 bits under LTAs by May 2026; TrendForce said in December 2026 that about half of most suppliers’ 2027 capacity was already allocated this way.', zh: '多年期 NAND 供应合同，如今常附带预付款以及价格下限和上限。截至 2026 年 5 月，Sandisk 已有超过三分之一的 FY27 位元签入长期协议；TrendForce 在 2026 年 12 月称，多数供应商 2027 年约一半的产能已通过这种方式分配出去。' } },
    h2h_lag: { name: { en: 'Pass-through lag', zh: '传导滞后' },
      def: { en: 'The delay between a component-cost change and the matching change in a vendor’s selling prices. It is why gross margin % dips first in an upcycle.', zh: '元器件成本变化与厂商售价相应调整之间的时间差。这正是上行周期中毛利率百分比先下降的原因。' } },
  });

  // ================================================================ 1. four mini-architectures (one visual grammar)
  const PW = 328, PH = 232;
  const elab = (x, y, l) => Svg.text(x, y, l, 'elabel', 'start');
  const foot = (x, y, l) => Svg.text(x, y, l, 'note', 'start');

  function exaPanel(px, py, k) {
    return Svg.group(px, py, PW, PH, 'Everpure FlashBlade//EXA') +
      Svg.box(`${SID}${k}-exa-cl`, px + 14, py + 26, 300, 34, { en: 'GPU servers · stock Linux pNFS client', zh: 'GPU 服务器 · 标准 Linux pNFS 客户端' }, { kind: 'client' }) +
      Svg.edge(`${SID}${k}-exa-e1`, [[px + 89, py + 60], [px + 89, py + 88]]) + elab(px + 97, py + 74, { en: 'layout', zh: '布局' }) +
      Svg.box(`${SID}${k}-exa-md`, px + 14, py + 88, 150, 44, { en: 'Metadata core', zh: '元数据核心' }, { kind: 'compute', sub: { en: 'Purity//FB · DFM blades', zh: 'Purity//FB · DFM 刀片' } }) +
      Svg.edge(`${SID}${k}-exa-e2`, [[px + 239, py + 60], [px + 239, py + 156]]) + elab(px + 247, py + 102, { en: 'RDMA data\n1 hop', zh: 'RDMA 数据\n1 跳' }) +
      Svg.box(`${SID}${k}-exa-dn`, px + 164, py + 156, 150, 42, { en: 'Data nodes', zh: '数据节点' }, { kind: 'media', sub: { en: 'Purity//DN · 3rd-party', zh: 'Purity//DN · 第三方服务器' } }) +
      foot(px + 14, py + 216, { en: 'Dedicated metadata tier · bulk data: 1 hop', zh: '专用元数据层 · 大块数据：1 跳' });
  }
  function vastPanel(px, py, k) {
    return Svg.group(px, py, PW, PH, 'VAST Data') +
      Svg.box(`${SID}${k}-vast-cl`, px + 14, py + 26, 300, 34, { en: 'Clients · stock NFS / SMB / S3', zh: '客户端 · 标准 NFS / SMB / S3' }, { kind: 'client' }) +
      Svg.edge(`${SID}${k}-vast-e1`, [[px + 164, py + 60], [px + 164, py + 88]]) + elab(px + 172, py + 74, { en: 'hop 1', zh: '第 1 跳' }) +
      Svg.box(`${SID}${k}-vast-cn`, px + 14, py + 88, 300, 44, { en: 'CNodes (stateless)', zh: 'CNode（无状态）' }, { kind: 'compute', sub: { en: 'run every protocol and data service', zh: '运行所有协议和数据服务' } }) +
      Svg.edge(`${SID}${k}-vast-e2`, [[px + 164, py + 132], [px + 164, py + 156]]) + elab(px + 172, py + 144, { en: 'hop 2 · all-to-all NVMe-oF', zh: '第 2 跳 · 全互连 NVMe-oF' }) +
      Svg.box(`${SID}${k}-vast-db`, px + 14, py + 156, 300, 42, { en: 'DBoxes: SCM (metadata) + QLC (data)', zh: 'DBox：SCM（元数据）+ QLC（数据）' }, { kind: 'media', sub: { en: '~1% SCM · ~99% QLC', zh: '约 1% SCM · 约 99% QLC' } }) +
      foot(px + 14, py + 216, { en: 'Metadata in shared SCM · bulk data: 2 hops', zh: '元数据位于共享 SCM · 大块数据：2 跳' });
  }
  function wekaPanel(px, py, k) {
    return Svg.group(px, py, PW, PH, 'WEKA NeuralMesh') +
      Svg.box(`${SID}${k}-weka-cl`, px + 14, py + 26, 300, 34, { en: 'Clients + WEKA driver (fast path)', zh: '客户端 + WEKA 驱动（快速路径）' }, { kind: 'client' }) +
      Svg.edge(`${SID}${k}-weka-e1`, [[px + 164, py + 60], [px + 164, py + 88]]) + elab(px + 172, py + 74, 'DPDK / RDMA') +
      Svg.box(`${SID}${k}-weka-h`, px + 14, py + 88, 300, 44, { en: 'No metadata server', zh: '没有元数据服务器' }, { kind: 'net', sub: { en: 'hash(operation) → owning bucket', zh: 'hash(操作) → 所属桶' } }) +
      [60, 164, 268].map((x, i) => Svg.edge(`${SID}${k}-weka-f${i}`, [[px + x, py + 132], [px + x, py + 156]])).join('') +
      [14, 118, 222].map((x, i) => Svg.box(`${SID}${k}-weka-n${i}`, px + x, py + 156, 92, 42, { en: 'Node', zh: '节点' }, { kind: 'media', sub: { en: 'buckets + SSDs', zh: '桶 + SSD' } })).join('') +
      foot(px + 14, py + 216, { en: 'Metadata hashed across nodes · needs driver', zh: '元数据哈希分布于各节点 · 需安装驱动' });
  }
  function ddnPanel(px, py, k) {
    return Svg.group(px, py, PW, PH, 'DDN EXAScaler (Lustre) + Infinia') +
      Svg.box(`${SID}${k}-ddn-cl`, px + 14, py + 26, 300, 34, { en: 'Clients · Lustre kernel client', zh: '客户端 · Lustre 内核客户端' }, { kind: 'client' }) +
      Svg.edge(`${SID}${k}-ddn-e1`, [[px + 89, py + 60], [px + 89, py + 88]]) + elab(px + 97, py + 74, { en: 'layout', zh: '布局' }) +
      Svg.box(`${SID}${k}-ddn-mds`, px + 14, py + 88, 150, 44, 'MDS / MDT', { kind: 'compute', sub: { en: 'metadata · DNE sharding', zh: '元数据 · DNE 分片' } }) +
      Svg.edge(`${SID}${k}-ddn-e2`, [[px + 239, py + 60], [px + 239, py + 156]]) + elab(px + 247, py + 102, { en: 'RDMA data\n1 hop', zh: 'RDMA 数据\n1 跳' }) +
      Svg.box(`${SID}${k}-ddn-inf`, px + 14, py + 156, 136, 42, { en: 'Infinia (separate)', zh: 'Infinia（独立引擎）' }, { kind: 'memory', sub: { en: 'S3 / KV-cache engine', zh: 'S3 / KV 缓存引擎' } }) +
      Svg.box(`${SID}${k}-ddn-oss`, px + 164, py + 156, 150, 42, { en: 'OSS appliances', zh: 'OSS 设备' }, { kind: 'media', sub: { en: 'AI400X-series', zh: 'AI400X 系列' } }) +
      foot(px + 14, py + 216, { en: 'Lustre MDS + OSS · data: 1 hop · 2nd engine', zh: 'Lustre MDS + OSS · 数据：1 跳 · 第二引擎' });
  }
  // wide 2x2 layout for desktop; a stacked 1-column variant keeps labels legible on phones (toggled by the scoped CSS below)
  const archSvg = Svg.wrap(680, 488, exaPanel(6, 6, 'w') + vastPanel(346, 6, 'w') + wekaPanel(6, 250, 'w') + ddnPanel(346, 250, 'w'), `${SID}-arch-wide`) +
    Svg.wrap(340, 982, exaPanel(6, 6, 't') + vastPanel(6, 250, 't') + wekaPanel(6, 494, 't') + ddnPanel(6, 738, 't'), `${SID}-arch-tall`) +
    `<style>.figure svg.${SID}-arch-tall{display:none}@media (max-width:600px){.figure svg.${SID}-arch-wide{display:none}.figure svg.${SID}-arch-tall{display:block;max-width:420px;margin:0 auto}}</style>`;

  // ================================================================ radar (data/ch45_radar.csv, atlas judgment, 1–5)
  const RADAR_AXES = [
    { en: 'Proven scale', zh: '已验证规模' }, { en: 'Peer-reviewed\nevidence', zh: '同行评审\n证据' },
    { en: 'Capacity\neconomics', zh: '容量\n经济性' }, { en: 'Client & ops\nsimplicity', zh: '客户端与\n运维简洁性' },
    { en: 'Deployment\nflexibility', zh: '部署\n灵活性' }, { en: 'KV-cache &\ninference', zh: 'KV 缓存\n与推理' },
    { en: 'NVIDIA\nstanding', zh: 'NVIDIA\n生态地位' }, { en: 'Platform\nbreadth', zh: '平台\n广度' },
  ];
  const RADAR_SERIES = [
    { name: 'FlashBlade//EXA', values: [2, 5, 2, 4, 2, 3, 2, 2], color: C.exa },
    { name: 'VAST', values: [5, 1, 5, 4, 4, 3, 5, 5], color: C.vast },
    { name: 'WEKA', values: [3, 3, 3, 2, 5, 4, 4, 3], color: C.weka },
    { name: 'DDN', values: [5, 3, 2, 2, 3, 3, 5, 3], color: C.ddn },
  ];
  function mountRadar(host) {
    const sets = [
      { label: { en: 'All four', zh: '四家全部' }, idx: [0, 1, 2, 3] },
      { label: { en: 'EXA vs VAST', zh: 'EXA 对 VAST' }, idx: [0, 1] },
      { label: { en: 'EXA vs WEKA', zh: 'EXA 对 WEKA' }, idx: [0, 2] },
      { label: { en: 'EXA vs DDN', zh: 'EXA 对 DDN' }, idx: [0, 3] },
    ];
    let cur = 0;
    const draw = () => {
      host.innerHTML = `<div class="mx-controls"><span class="lbl">${T('Compare', '对比')}:</span>` +
        sets.map((s, i) => `<button type="button" data-k="${i}" class="${i === cur ? 'on' : ''}">${TX(s.label)}</button>`).join('') + `</div>` +
        `<div style="max-width:560px;margin:0 auto">${Charts.radar({ axes: RADAR_AXES, series: sets[cur].idx.map(i => RADAR_SERIES[i]), max: 5 })}</div>`;
    };
    host.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; cur = +b.dataset.k; draw(); });
    draw();
  }

  // ================================================================ matrix (Ch 45 multi-dimension matrix, ratings from Ch 45/49)
  const cell = (r, ten, tzh, den, dzh) => (r == null ? { t: { en: ten, zh: tzh }, d: { en: den, zh: dzh } } : { r, t: { en: ten, zh: tzh }, d: { en: den, zh: dzh } });
  const RADAR_NOTE = { en: 'Radar axis (1–5)', zh: '雷达轴（1–5）' };
  const MX_ROWS = [
    // ---------------- architecture
    { key: 'arch', group: 'arch', label: { en: 'Architecture & metadata', zh: '架构与元数据' }, note: { en: 'Descriptive, not rated', zh: '描述性，不评分' }, cells: {
      exa: cell(null, 'Metadata/data split on pNFS; Purity//FB metadata core', '基于 pNFS 的元数据/数据分离；Purity//FB 元数据核心',
        'A parallel file system built on a standard protocol. Metadata runs on Purity//FB on DirectFlash blades (launch materials: one to ten chassis of ten blades); bulk data lives on third-party Linux NVMe servers running Purity//DN. This is a metadata/data split, not DASE. Its bet: a dedicated, scale-out Purity metadata tier.',
        '构建在标准协议之上的并行文件系统。元数据运行在 DirectFlash 刀片上的 Purity//FB 中（发布材料：1 到 10 个机箱、每个机箱 10 片刀片）；大块数据存放在运行 Purity//DN 的第三方 Linux NVMe 服务器上。这是元数据/数据分离，而不是 DASE。它押注的是专用的、可横向扩展的 Purity 元数据层。'),
      vast: cell(null, 'DASE: stateless CNodes; all state on shared SCM + QLC', 'DASE：无状态 CNode；全部状态位于共享 SCM + QLC',
        'The DASE reference design. Stateless CNodes run every protocol and data service; all state, metadata included, sits on DBoxes (about 1% SCM, 99% QLC) reached over NVMe-oF, so any CNode can serve any request. Metadata scales with DBoxes, but each lookup costs a fabric round trip.',
        'DASE 的参考设计。无状态 CNode 运行所有协议和数据服务；全部状态（包括元数据）都存放在通过 NVMe-oF 访问的 DBox 上（约 1% SCM、约 99% QLC），因此任何 CNode 都能处理任何请求。元数据随 DBox 扩展，但每次查找都要付出一次网络往返。'),
      weka: cell(null, 'Shared-nothing; metadata hashed into buckets on every node', '无共享；元数据哈希到每个节点上的桶中',
        'Every backend node runs the same user-space processes. Metadata is split into thousands of buckets spread across all nodes, and a hash of each operation picks the bucket that owns it. That avoids hot spots and a metadata server, but turns a cross-directory rename into a distributed transaction.',
        '每个后端节点运行相同的用户态进程。元数据被拆分为数千个桶，分布在所有节点上，由每个操作的哈希值决定其归属的桶。这避免了热点，也无需元数据服务器，但会把跨目录重命名变成分布式事务。'),
      ddn: cell(null, 'Lustre MDS/OSS appliances + separate Infinia KV engine', 'Lustre MDS/OSS 设备 + 独立的 Infinia 键值引擎',
        'EXAScaler is Lustre: an MDS hands out layouts and clients stream stripes to OSS appliances; the MDS is sharded by hand (DNE) when one target saturates. Infinia is a separate key-value platform built on a Bε-tree (S3, KV cache, limited POSIX), and the DDN CORE control plane spans both. No public benchmark compares the four on, say, a billion-file listing.',
        'EXAScaler 即 Lustre：由 MDS 分发布局，客户端把条带流式传输到 OSS 设备；当单个目标饱和时再手工分片（DNE）。Infinia 是基于 Bε-tree 的独立键值平台（S3、KV 缓存、有限 POSIX），DDN CORE 控制平面横跨两者。目前没有公开基准测试在诸如十亿文件列举的场景下比较这四家。'),
    } },
    { key: 'path', group: 'arch', label: { en: 'Bulk-data path', zh: '大块数据路径' }, note: { en: 'Rated on hops (Ch 45)', zh: '按跳数评分（第 45 章）' }, cells: {
      exa: cell(3, 'Client → data node, RDMA, 1 hop', '客户端 → 数据节点，RDMA，1 跳',
        'Clients fetch a file’s layout over NFSv4.1 on TCP, then read and write data nodes directly over RDMA: one bulk-data hop.',
        '客户端通过 TCP 上的 NFSv4.1 获取文件布局，然后通过 RDMA 直接读写数据节点：大块数据只走一跳。'),
      vast: cell(2, 'Client → CNode → DBox, 2 hops', '客户端 → CNode → DBox，2 跳',
        'Two fabric hops, and the write path multiplies back-end traffic: a 1 GB/s client write lands in SCM on two DBoxes (2 GB/s), is read back for migration (1 GB/s) and written to QLC as a wide stripe (≈1.03 GB/s), so the fabric carries about 4 GB/s. VAST pays that tax for stateless compute and global data reduction.',
        '两次网络跳转，而且写入路径会成倍放大后端流量：客户端 1 GB/s 的写入先落到两个 DBox 的 SCM 中（2 GB/s），再被读出以做迁移（1 GB/s），然后以宽条带写入 QLC（约 1.03 GB/s），因此网络上承载约 4 GB/s。VAST 付出这笔“税”，换来无状态计算和全局数据缩减。'),
      weka: cell(null, 'Client → bucket owner → drive processes', '客户端 → 桶归属节点 → 驱动器进程',
        'Not rated: WEKA does not publish the exact internal hop order. Its smart client reads straight from data owners, and the fast path bypasses the kernel network stack (DPDK, RDMA) at the cost of CPU cores dedicated to polling.',
        '不评分：WEKA 未公开确切的内部跳转顺序。其智能客户端直接从数据归属节点读取，快速路径绕过内核网络栈（DPDK、RDMA），代价是要专门拿出 CPU 核心做轮询。'),
      ddn: cell(3, 'Client → OSS, LNet RDMA, 1 hop', '客户端 → OSS，LNet RDMA，1 跳',
        'Like EXA, a directory-style design: one lookup at the metadata server, then stripes stream directly between client and OSS appliances.',
        '与 EXA 一样是“目录式”设计：先在元数据服务器查找一次，然后条带在客户端与 OSS 设备之间直接传输。'),
    } },
    { key: 'client', group: 'arch', label: { en: 'Client & operational simplicity', zh: '客户端与运维简洁性' }, note: RADAR_NOTE, cells: {
      exa: cell(2, '4/5 · stock Linux pNFS client, no module', '4/5 · 标准 Linux pNFS 客户端，无需模块',
        'No client module to install, Purity metadata operations and Pure1 heritage. Docked one point for multi-vendor data-node integration and a young Purity//DN stack.',
        '无需安装客户端模块，具备 Purity 元数据运维能力和 Pure1 传承。因多厂商数据节点集成和尚年轻的 Purity//DN 软件栈扣 1 分。'),
      vast: cell(2, '4/5 · stock NFS (incl. RDMA), S3, SMB', '4/5 · 标准 NFS（含 RDMA）、S3、SMB',
        'Standard clients and stateless CNodes. Docked one point for fabric and minimum-size complexity.',
        '标准客户端加无状态 CNode。因网络和最小规模带来的复杂性扣 1 分。'),
      weka: cell(1, '2/5 · kernel module + agent on every client', '2/5 · 每个客户端需内核模块和代理',
        'The fast path needs WEKA’s proprietary kernel module plus an agent on every client; its NFS/SMB/S3 gateways are slower; polling cores must be managed. A neocloud that rebuilds GPU-server images weekly counts this as an operating cost, not a footnote.',
        '快速路径需要在每个客户端上安装 WEKA 专有内核模块和代理；其 NFS/SMB/S3 网关较慢；还要管理轮询核心。一家每周重建 GPU 服务器镜像的新兴 GPU 云会把这视为一项运营成本，而不是一个脚注。'),
      ddn: cell(1, '2/5 · Lustre kernel client per image', '2/5 · Lustre 内核客户端需逐镜像适配',
        'The Lustre kernel client must be rebuilt and qualified for each kernel and GPU image; MDS hot spots; two engines to operate.',
        'Lustre 内核客户端必须针对每个内核和 GPU 镜像重新构建并认证；MDS 存在热点；需要运维两套引擎。'),
    } },
    { key: 'breadth', group: 'arch', label: { en: 'Protocols & platform breadth', zh: '协议与平台广度' }, note: RADAR_NOTE, cells: {
      exa: cell(1, '2/5 · pNFS; S3 over RDMA is new', '2/5 · pNFS；S3 over RDMA 刚加入',
        'EXA is built around pNFS (NFSv4.1 metadata, RDMA data). Purity//FB 4.8.4 added S3 over RDMA, “with early-release constraints” in Everpure’s words. SMB, Data Stream and Fusion live elsewhere in the Everpure portfolio, so consolidation deals still belong to FlashBlade//S, not EXA.',
        'EXA 围绕 pNFS 构建（NFSv4.1 元数据、RDMA 数据）。Purity//FB 4.8.4 新增了 S3 over RDMA，但 Everpure 说明它仍有早期版本的限制。SMB、Data Stream 和 Fusion 位于 Everpure 产品组合的其他部分，因此整合类交易仍应由 FlashBlade//S 而非 EXA 承接。'),
      vast: cell(3, '5/5 · NFS, SMB, S3, block, Kafka, SQL', '5/5 · NFS、SMB、S3、块、Kafka、SQL',
        'NFS, SMB, S3, NVMe/TCP block, Kafka API and SQL tables on one Element Store, plus DataEngine and InsightEngine. Every new engine reuses the same data without copies.',
        'NFS、SMB、S3、NVMe/TCP 块、Kafka API 和 SQL 表都在同一个 Element Store 上，另有 DataEngine 和 InsightEngine。每个新引擎都复用同一份数据而无需拷贝。'),
      weka: cell(2, '3/5 · POSIX, NFS, SMB, S3', '3/5 · POSIX、NFS、SMB、S3',
        'POSIX, NFS, SMB and S3 with object tiering; native object and multi-tenancy arrive with NeuralMesh 6.',
        'POSIX、NFS、SMB 和 S3，支持对象分层；原生对象存储和多租户随 NeuralMesh 6 推出。'),
      ddn: cell(2, '3/5 · POSIX (Lustre) + S3/SDK/KV (Infinia)', '3/5 · POSIX（Lustre）+ S3/SDK/KV（Infinia）',
        'Two engines (POSIX via Lustre; S3, SDK and KV via Infinia, with limited POSIX from Infinia 2.4) joined only at the DDN CORE control plane.',
        '两套引擎（Lustre 提供 POSIX；Infinia 提供 S3、SDK 和 KV，自 Infinia 2.4 起支持有限 POSIX），仅在 DDN CORE 控制平面层面打通。'),
    } },
    { key: 'capacity', group: 'arch', label: { en: 'Protection & capacity economics', zh: '数据保护与容量经济性' }, note: RADAR_NOTE, cells: {
      exa: cell(1, '2/5 · data-node ratios not public', '2/5 · 数据节点比例未公开',
        'Purity data reduction runs on the metadata core; data-node protection and reduction run on a separate, young Purity//DN release train, and their specifics are not confirmed publicly. Data nodes are third-party NVMe servers; no sign that DFM data nodes had shipped was found by December 2026. The atlas calls EXA’s data-node $/TB the single most important number for Everpure to publish.',
        'Purity 数据缩减运行在元数据核心上；数据节点的保护与缩减运行在一条独立且尚年轻的 Purity//DN 版本线上，具体细节未获公开确认。数据节点为第三方 NVMe 服务器；截至 2026 年 12 月，未发现 DFM 数据节点已出货的迹象。本图谱认为，EXA 数据节点的 $/TB 是 Everpure 最需要公布的一个数字。'),
      vast: cell(3, '5/5 · 146+4 codes (2.7%), ~2:1 reduction', '5/5 · 146+4 编码（2.7%），约 2:1 缩减',
        'Locally decodable codes up to 146+4 (2.7% overhead; needs ≥75 DBoxes to survive losing one, ~10 otherwise), global similarity reduction (~2:1 median, company-stated), QLC-native. Worked example: 50 PB usable needs 50 ÷ 0.973 ≈ 51.4 PB raw on VAST versus 62.5 PB at 16+4 or 8+2, about 11 PB of flash before any reduction. That gap matters more as NAND prices rise.',
        '局部可解码码最高 146+4（2.7% 开销；要丢得起一个 DBox 需 ≥75 个，否则约 10 个）、全局相似性缩减（中位数约 2:1，公司自述）、原生面向 QLC。算例：50 PB 可用容量在 VAST 上需要 50 ÷ 0.973 ≈ 51.4 PB 原始容量，而 16+4 或 8+2 需要 62.5 PB，缩减前就相差约 11 PB 闪存。NAND 涨价时，这一差距更加重要。'),
      weka: cell(2, '3/5 · 16+4 erasure code keeps 80% of raw', '3/5 · 16+4 纠删码保留 80% 原始容量',
        'Erasure coding of 3–16 data + 2 or 4 parity. NeuralMesh 6 adds guaranteed data reduction (claimed up to 6x), but no confirmation of GA had been found by 23 Dec 2026.',
        '纠删码为 3–16 数据 + 2 或 4 校验。NeuralMesh 6 新增有保证的数据缩减（宣称最高 6 倍），但截至 2026 年 12 月 23 日，仍未找到 GA 的确认信息。'),
      ddn: cell(1, '2/5 · RAID under OSTs, little reduction', '2/5 · OST 下用 RAID，基本无缩减',
        'EXAScaler puts RAID under its OSTs and does little data reduction; Infinia claims up to 10x reduction without a published baseline.',
        'EXAScaler 在 OST 之下使用 RAID，几乎不做数据缩减；Infinia 宣称最高 10 倍缩减，但没有公布基线。'),
    } },
    // ---------------- performance & proof
    { key: 'scale', group: 'proof', label: { en: 'Proven scale (references)', zh: '已验证规模（参考案例）' }, note: RADAR_NOTE, cells: {
      exa: cell(1, '2/5 · no public 10K-GPU reference', '2/5 · 无公开的 10K GPU 参考案例',
        'GA since June 2025; first enterprise EXA customer reported in Q4 FY26; no named 10,000-GPU production reference found. The scale claim on record is a vendor preliminary figure: more than 10 TB/s of reads in a single namespace (March 2025).',
        '自 2025 年 6 月 GA；首个企业 EXA 客户于 Q4 FY26 披露；未发现具名的 10,000 GPU 生产参考案例。公开的规模声明是厂商的初步数据：单一命名空间读取超过 10 TB/s（2025 年 3 月）。'),
      vast: cell(3, '5/5 · CoreWeave US$1.17B, xAI, TACC', '5/5 · CoreWeave US$1.17B、xAI、TACC',
        'A US$1.17B multi-year CoreWeave agreement (reported by Reuters, November 2025), xAI Colossus (contested with DDN) and the TACC Horizon high-speed tier (400 PB all-flash, TACC-stated). VAST also says 14 of its 1,000+ customers committed more than US$10B to VAST-powered systems between 1 February and 31 October 2026 (company-stated). That covers software and partners’ hardware, and commitments are not orders, revenue or ARR.',
        '与 CoreWeave 的 US$1.17B 多年期协议（Reuters 报道，2025 年 11 月）、xAI Colossus（与 DDN 存在争议）以及 TACC Horizon 高速层（400 PB 全闪存，TACC 自述）。VAST 还称，在 2026 年 2 月 1 日至 10 月 31 日期间，其 1,000 多家客户中有 14 家承诺向基于 VAST 的系统投入超过 US$10B（公司自述）。该数字同时包含软件和合作伙伴的硬件，而且承诺不等于订单、收入或 ARR。'),
      weka: cell(2, '3/5 · neocloud and lab references, no mega-deal', '3/5 · 有新兴 GPU 云与实验室参考案例，无超大单',
        'References at neoclouds and labs (a CoreWeave option, Nebius, Cohere, OCI) but no disclosed mega-deal; ARR above US$100M in 2024 (company-stated).',
        '在新兴 GPU 云和实验室中有参考案例（CoreWeave 的可选方案、Nebius、Cohere、OCI），但没有披露过超大单；2024 年 ARR 超过 US$100M（公司自述）。'),
      ddn: cell(3, '5/5 · NVIDIA’s Selene and Eos, xAI', '5/5 · NVIDIA 的 Selene 与 Eos、xAI',
        'NVIDIA’s own Selene and Eos (Eos: 48 AI400X2, ~4 TB/s), xAI Colossus, a 350 PB Infinia cluster (company-stated) and more than 500k GPUs supported (company-stated).',
        'NVIDIA 自己的 Selene 和 Eos（Eos：48 台 AI400X2，约 4 TB/s）、xAI Colossus、一个 350 PB 的 Infinia 集群（公司自述），以及支持超过 50 万块 GPU（公司自述）。'),
    } },
    { key: 'bench', group: 'proof', label: { en: 'Peer-reviewed benchmark evidence', zh: '经同行评审的基准测试证据' }, note: RADAR_NOTE, cells: {
      exa: cell(3, '5/5 · MLPerf Storage v3.0 leader (thin field)', '5/5 · MLPerf Storage v3.0 领先（参赛者少）',
        'MLPerf Storage v3.0 (September 2026): top checkpoint write at 877.5 GiB/s (average of two runs, 30 data nodes), and 1,623.4 GiB/s of KV-cache read (the better of two runs; the other was 1,191). Everpure entered no training result. SPECstorage AI_IMAGE #1 at 6,300 AI_Jobs (February 2026). Results are peer-reviewed, not audited, and VAST, WEKA and DDN all skipped v3.0, so the field was thin.',
        'MLPerf Storage v3.0（2026 年 9 月）：检查点写入第一，877.5 GiB/s（30 个数据节点，两次运行的平均值）；KV 缓存读取 1,623.4 GiB/s（两次运行中较好的一次，另一次为 1,191）。Everpure 没有提交训练成绩。SPECstorage AI_IMAGE 第一，6,300 AI_Jobs（2026 年 2 月）。结果经同行评审而非审计，而且 VAST、WEKA 和 DDN 都没有参加 v3.0，参赛者稀少。'),
      vast: cell(0, '1/5 · no submission in any round', '1/5 · 从未在任何一轮提交',
        'No MLPerf Storage or SPECstorage submission in any round. VAST sells on proofs of concept and references, and a buyer running a 10,000-GPU proof of concept may trust a reference call over a leaderboard. Absence is data, but it cuts both ways.',
        '从未在任何一轮提交 MLPerf Storage 或 SPECstorage 结果。VAST 靠概念验证和参考案例销售，而一个正在做 10,000 GPU 概念验证的买方，可能更相信一通参考客户电话而不是一张排行榜。缺席本身就是数据，但这一点是双向的。'),
      weka: cell(2, '3/5 · SPECstorage 2020 #1 (2025); early MLPerf', '3/5 · SPECstorage 2020 第一（2025）；早期 MLPerf',
        'SPECstorage 2020 #1 on all five workloads (February 2025, on HPE hardware; AI_IMAGE since overtaken by EXA); MLPerf v0.5 and v1.0 only, skipping v2.0 and v3.0; KV-cache claims are vendor-run.',
        'SPECstorage 2020 全部五项负载第一（2025 年 2 月，基于 HPE 硬件；AI_IMAGE 此后被 EXA 超越）；仅参加过 MLPerf v0.5 和 v1.0，跳过了 v2.0 和 v3.0；KV 缓存相关声明为厂商自测。'),
      ddn: cell(2, '3/5 · MLPerf through v2.0, IO500', '3/5 · MLPerf 至 v2.0、IO500',
        'MLPerf Storage entries through v2.0 (v2.0: more than 110 GiB/s of reads from one AI400X3, August 2025) and frequent IO500 entries; skipped v3.0, including its KV-cache workload.',
        '参加 MLPerf Storage 至 v2.0（v2.0：单台 AI400X3 读取超过 110 GiB/s，2025 年 8 月），并频繁参加 IO500；跳过了 v3.0，包括其中的 KV 缓存负载。'),
    } },
    { key: 'kv', group: 'proof', label: { en: 'KV-cache & inference maturity', zh: 'KV 缓存与推理成熟度' }, note: RADAR_NOTE, cells: {
      exa: cell(2, '3/5 · best peer-reviewed KV read; PureKVA GA June 2026', '3/5 · KV 读取经同行评审最佳；PureKVA 2026 年 6 月 GA',
        'The only peer-reviewed KV number in the field (1,623.4 GiB/s on 51 hosts). PureKVA 1.0 went GA on 26 June 2026, and Everpure says the “up to 20x faster time to first token” release shipped in the quarter to 1 November 2026. Everpure’s own published test is more modest: 5.4–11.5x faster than vLLM, but only 1.7–2x faster than LMCache, an open-source alternative (vendor-run).',
        '业内唯一经同行评审的 KV 数字（51 台主机上 1,623.4 GiB/s）。PureKVA 1.0 于 2026 年 6 月 26 日 GA；Everpure 称，宣称“首 token 时间最多快 20 倍”的版本已在截至 2026 年 11 月 1 日的季度内交付。Everpure 自己公布的测试结果要温和得多：比 vLLM 快 5.4–11.5 倍，但只比开源替代方案 LMCache 快 1.7–2 倍（厂商自测）。'),
      vast: cell(2, '3/5 · VUA library; BlueField-4 CNode 2H26', '3/5 · VUA 软件库；BlueField-4 CNode 2026 下半年',
        'VUA open-source KV software (April 2025) is a library rather than a product; a BlueField-4 CNode inside GPU servers was announced in January 2026 with hardware in 2H 2026; CNode-X; InsightEngine shipping.',
        'VUA 开源 KV 软件（2025 年 4 月）是软件库而非产品；GPU 服务器内的 BlueField-4 CNode 于 2026 年 1 月宣布，硬件于 2026 年下半年推出；另有 CNode-X；InsightEngine 已发货。'),
      weka: cell(2, '4/5 · AMG on sale since Nov 2025', '4/5 · AMG 自 2025 年 11 月起销售',
        'Augmented Memory Grid has been commercially available since 18 November 2025 (OCI launch partner), the longest sales record of the four. A joint OCI validation (June 2026) grew the cache from 8.64 TiB of DRAM to 287 TiB of NVMe; the evidence is vendor-run.',
        'Augmented Memory Grid 自 2025 年 11 月 18 日起商用（OCI 为首发合作伙伴），是四家中销售记录最长的。一次 OCI 联合验证（2026 年 6 月）把缓存从 8.64 TiB DRAM 扩大到 287 TiB NVMe；证据为厂商自测。'),
      ddn: cell(2, '3/5 · Dynamo/NIXL integration (Jun 2026)', '3/5 · 集成 Dynamo/NIXL（2026 年 6 月）',
        'Infinia and EXAScaler KV cache via Dynamo/NIXL (June 2026); a 27x vendor test; a joint release with Nebul, a Dutch neocloud, claims about 10x faster time-to-first-token (October 2026). Nebul runs Infinia alongside NetApp and VAST, so the win is one slot, not the account.',
        'Infinia 与 EXAScaler 通过 Dynamo/NIXL 提供 KV 缓存（2026 年 6 月）；厂商测试为 27 倍；与荷兰新兴 GPU 云 Nebul 的联合发布宣称首 token 延迟改善约 10 倍（2026 年 10 月）。Nebul 同时使用 NetApp 和 VAST，因此 DDN 赢得的是一个位置，而不是整个客户。'),
    } },
    // ---------------- business model
    { key: 'deploy', group: 'biz', label: { en: 'Hardware model & deployment flexibility', zh: '硬件模式与部署灵活性' }, note: RADAR_NOTE, cells: {
      exa: cell(1, '2/5 · customer data nodes; no cloud EXA', '2/5 · 客户自购数据节点；无云端 EXA',
        'Data nodes are customer-sourced third-party NVMe servers, but the metadata core is Everpure hardware and no public-cloud or converged EXA offering was found.',
        '数据节点为客户自购的第三方 NVMe 服务器，但元数据核心是 Everpure 硬件，且未发现公有云或融合形态的 EXA 产品。'),
      vast: cell(2, '4/5 · partner/OEM hardware at cost', '4/5 · 合作伙伴/OEM 硬件按成本价',
        'Software on certified partner and OEM hardware (Supermicro, Cisco, HPE) passed through at cost (Gemini), EBox, a Google Cloud managed service and an Azure listing (2025).',
        '软件运行在经认证的合作伙伴和 OEM 硬件上（Supermicro、Cisco、HPE），硬件按成本价供应（Gemini）；另有 EBox、Google Cloud 托管服务和 Azure 上架（2025 年）。'),
      weka: cell(3, '5/5 · servers, WEKApod, GPU servers, 4 clouds', '5/5 · 服务器、WEKApod、GPU 服务器、四大云',
        'Qualified servers, WEKApod appliances, inside GPU servers (Axon) and native on AWS, Azure, GCP and OCI since 2022: the only one of the four that follows the GPUs anywhere.',
        '经认证的服务器、WEKApod 设备、GPU 服务器内部（Axon），以及自 2022 年起原生运行于 AWS、Azure、GCP 和 OCI：四家中唯一能跟着 GPU 走到任何地方的厂商。'),
      ddn: cell(2, '3/5 · DDN appliances today; software-only EXAScaler 7 in 2027', '3/5 · 目前为 DDN 设备；纯软件 EXAScaler 7 定于 2027 年',
        'DDN-built AI400X-series appliances for EXAScaler; Infinia on commodity servers and OCI; Google Cloud Managed Lustre is built on EXAScaler (GA July 2025). In November 2026 DDN said EXAScaler 7 will also run as software on qualified third-party servers (limited beta early 2027, rollout in the first half), which ends the DDN-appliance-only model.',
        'EXAScaler 使用 DDN 自制的 AI400X 系列设备；Infinia 运行于通用服务器和 OCI；Google Cloud Managed Lustre 构建于 EXAScaler 之上（2025 年 7 月 GA）。2026 年 11 月，DDN 宣布 EXAScaler 7 还将以软件形式运行在经认证的第三方服务器上（2027 年初有限 beta，上半年推出），从而结束只能购买 DDN 设备的模式。'),
    } },
    { key: 'staas', group: 'biz', label: { en: 'As-a-service & pricing', zh: '即服务模式与定价' }, note: { en: 'Rating = Ch 49 STaaS column (vendor owns the hardware, bills for use)', zh: '评分 = 第 49 章 STaaS 列（厂商持有硬件、按用量计费）' }, cells: {
      exa: cell(3, 'Capex, or Evergreen//One for AI', '资本支出购买，或 Evergreen//One for AI',
        'Bought outright, or as a service through Evergreen//One for AI, which was extended to EXA in March 2026. Licensing: a 160 TiB usable entitlement per data node, then a per-TB licence.',
        '可一次性购买，也可通过 Evergreen//One for AI 以服务形式获取（2026 年 3 月扩展至 EXA）。许可方式：每个数据节点含 160 TiB 可用容量授权，超出部分按 TB 许可。'),
      vast: cell(1, 'Capacity subscription; hardware at cost', '容量订阅；硬件按成本价',
        'Capacity subscription with hardware at cost and same-price renewal for up to 10 years (company-stated). Attractive to buyers, but not storage-as-a-service in Ch 49’s sense, because VAST does not own the hardware.',
        '容量订阅，硬件按成本价，续约最长 10 年价格不变（公司自述）。对买方很有吸引力，但不属于第 49 章所定义的存储即服务，因为 VAST 并不持有硬件。'),
      weka: cell(1, 'Capacity subscription', '容量订阅',
        'Capacity subscription. One reseller lists US$339/TB/yr, a single listing the atlas could not confirm as typical.',
        '容量订阅。某经销商标价 US$339/TB/年，但仅此一条标价，本图谱无法确认其具有代表性。'),
      ddn: cell(1, 'Appliance + licences; prices not public', '设备 + 许可；价格不公开',
        'Appliances priced per deal, plus software licences and cloud royalties; prices are not public.',
        '设备按单议价，另加软件许可和云端分成；价格不公开。'),
    } },
    { key: 'own', group: 'biz', label: { en: 'Ownership & financial scale', zh: '所有权与财务规模' }, note: { en: 'Descriptive, not rated', zh: '描述性，不评分' }, cells: {
      exa: cell(null, 'Public (NYSE: P); audited financials', '上市公司（NYSE: P）；财报经审计',
        'Of the four, only Everpure is a public company (NYSE: P, formerly PSTG) with audited financials, a point procurement teams weigh. Q3 FY27 revenue was US$1.46B, up 51%.',
        '四家中只有 Everpure 是拥有经审计财务报表的上市公司（NYSE: P，原 PSTG），采购团队会看重这一点。Q3 FY27 收入为 US$1.46B，同比增长 51%。'),
      vast: cell(null, 'Private; US$30B valuation (Apr 2026)', '私营；估值 US$30B（2026 年 4 月）',
        'Committed ARR above US$500M at the end of its last fiscal year and a US$30B valuation (April 2026, in a roughly US$1B round that mixed new money with share sales by existing holders; all company-stated) give it currency to outspend everyone on field engineering. No IPO filing had been found by 23 December 2026. A VAST IPO would be the first public look at AI-native storage economics.',
        '上一财年末超过 US$500M 的已承诺 ARR，以及 US$30B 估值（2026 年 4 月，融资约 US$1B，既有新股也有老股转让；均为公司自述），让它有本钱在现场工程投入上压倒所有人。截至 2026 年 12 月 23 日，未发现 IPO 申请文件。VAST 若 IPO，将首次公开呈现 AI 原生存储的经济性。'),
      weka: cell(null, 'Private; US$1.6B (May 2024)', '私营；US$1.6B（2024 年 5 月）',
        'Last priced round: US$1.6B (Series E, May 2024), flat while VAST’s valuation tripled; ARR above US$100M in 2024 (company-stated). HPE stopped reselling WEKA in March 2026. No newer round or ARR figure had been found by 23 December 2026.',
        '最近一次定价融资：US$1.6B（E 轮，2024 年 5 月），在 VAST 估值翻了三倍的同时原地踏步；2024 年 ARR 超过 US$100M（公司自述）。HPE 于 2026 年 3 月停止转售 WEKA。截至 2026 年 12 月 23 日，未发现更新的融资或 ARR 数据。'),
      ddn: cell(null, 'Private; US$5B (Blackstone, Jan 2025)', '私营；US$5B（Blackstone，2025 年 1 月）',
        'Profitable and founder-owned. Blackstone invested US$300M at a US$5B valuation (January 2025); revenue reportedly heading toward about US$1B in 2026 (Forbes, reported by press); seeking strategic investors (June 2026); no new round had been found by 23 December 2026.',
        '盈利且由创始人持股。Blackstone 以 US$5B 估值投资 US$300M（2025 年 1 月）；据 Forbes 报道，2026 年收入将接近约 US$1B（媒体报道）；正在寻求战略投资者（2026 年 6 月）；截至 2026 年 12 月 23 日，未发现新一轮融资。'),
    } },
    // ---------------- ecosystem & GTM
    { key: 'nvidia', group: 'eco', label: { en: 'NVIDIA standing & certification', zh: 'NVIDIA 生态地位与认证' }, note: RADAR_NOTE, cells: {
      exa: cell(1, '2/5 · Foundation listed; higher levels on //S500 only', '2/5 · 已列入 Foundation；更高级别仅限 //S500',
        'An STX partner. EXA is on NVIDIA’s certified list at Foundation level (up to 256 GPUs) as of December 2026. Levels are earned in order, so Enterprise (up to 4,000 GPUs) and then NCP (on the order of 100,000) are still ahead, and EXA is not on the separate DGX SuperPOD list. FlashBlade//S500 is listed at all three levels and for SuperPOD.',
        'STX 合作伙伴。截至 2026 年 12 月，EXA 已在 NVIDIA 认证名单的 Foundation 级（最多 256 块 GPU）。认证须逐级取得，因此前面还有 Enterprise（最多 4,000 块 GPU）和 NCP（约 100,000 块的量级）两级；EXA 也不在单独的 DGX SuperPOD 名单上。FlashBlade//S500 则三个级别和 SuperPOD 均已列入。'),
      vast: cell(3, '5/5 · NVIDIA investor; SuperPOD 2023', '5/5 · NVIDIA 投资；SuperPOD 2023',
        'NVIDIA has been an investor since 2021; SuperPOD certified 2023; NCP HPS 2024; launch partner for CNode-X and BlueField-4.',
        'NVIDIA 自 2021 年起是其投资方；2023 年获 SuperPOD 认证；2024 年获 NCP HPS 认证；CNode-X 和 BlueField-4 首发合作伙伴。'),
      weka: cell(2, '4/5 · NVIDIA investor; WEKApod SuperPOD', '4/5 · NVIDIA 投资；WEKApod SuperPOD',
        'NVIDIA took part in its Series E; WEKApod SuperPOD certified 2024; NCP HPS 2024; STX partner. But no NVIDIA-internal flagship cluster.',
        'NVIDIA 参与了其 E 轮融资；WEKApod 于 2024 年获 SuperPOD 认证；2024 年获 NCP HPS 认证；STX 合作伙伴。但没有 NVIDIA 内部的旗舰集群。'),
      ddn: cell(3, '5/5 · runs NVIDIA’s own clusters', '5/5 · 为 NVIDIA 自家集群提供存储',
        'NVIDIA’s own Selene and Eos run on DDN; a SuperPOD reference since the DGX A100 era; NCP HPS 2024; GPU-initiated access work with NVIDIA (August 2026).',
        'NVIDIA 自己的 Selene 和 Eos 跑在 DDN 上；自 DGX A100 时代起即为 SuperPOD 参考；2024 年获 NCP HPS 认证；与 NVIDIA 合作 GPU 发起式访问（2026 年 8 月）。'),
    } },
    { key: 'cloud', group: 'eco', label: { en: 'Cloud availability', zh: '云端可用性' }, note: { en: 'Rated from Ch 45/49', zh: '依据第 45/49 章评分' }, cells: {
      exa: cell(0, 'None found', '未发现',
        'No EXA cloud offering found. Everpure’s cloud presence (Azure Native, Cloud Dedicated) covers block, not EXA, which concedes cloud-native and burst buyers to WEKA, VAST and DDN.',
        '未发现任何 EXA 云端产品。Everpure 的云端布局（Azure Native、Cloud Dedicated）覆盖的是块存储而非 EXA，这等于把云原生和突发型买方让给了 WEKA、VAST 和 DDN。'),
      vast: cell(2, 'Google Cloud managed; Azure announced', 'Google Cloud 托管；Azure 已宣布',
        'A Google Cloud managed service (November 2025); Azure announced in November 2025, GA not confirmed.',
        'Google Cloud 托管服务（2025 年 11 月）；Azure 于 2025 年 11 月宣布，GA 尚未确认。'),
      weka: cell(3, 'Native on AWS, Azure, GCP, OCI', '原生支持 AWS、Azure、GCP、OCI',
        'Native in all four major public clouds since 2022, which is decisive when storage must follow GPUs into a cloud.',
        '自 2022 年起原生运行于四大公有云；当存储必须跟随 GPU 进入云端时，这一点起决定作用。'),
      ddn: cell(2, 'Google Managed Lustre; Infinia on OCI', 'Google Managed Lustre；Infinia 上线 OCI',
        'Google Cloud Managed Lustre runs on EXAScaler (GA July 2025); Infinia is available on OCI.',
        'Google Cloud Managed Lustre 运行于 EXAScaler 之上（2025 年 7 月 GA）；Infinia 已上线 OCI。'),
    } },
    { key: 'gtm', group: 'eco', label: { en: 'Go-to-market & target buyers', zh: '市场进入策略与目标买家' }, note: { en: 'Descriptive, not rated', zh: '描述性，不评分' }, cells: {
      exa: cell(null, 'Everpure direct + channel; enterprises, neoclouds, HPC', 'Everpure 直销 + 渠道；企业、新兴 GPU 云、HPC',
        'Sold direct and through channel to enterprises scaling AI, neoclouds and HPC. Everpure holds an equity stake in CoreWeave and is on its dedicated-storage list; multi-tenancy and QoS for neoclouds arrived in June 2026.',
        '通过直销和渠道销售给扩展 AI 的企业、新兴 GPU 云和 HPC 客户。Everpure 持有 CoreWeave 的股权，并列入其专用存储选项；面向新兴 GPU 云的多租户与 QoS 于 2026 年 6 月推出。'),
      vast: cell(null, 'Direct to neoclouds and labs; OEMs; NVIDIA co-sell', '直销新兴 GPU 云和实验室；OEM；NVIDIA 联合销售',
        'Direct to neoclouds, frontier labs and large enterprise data platforms; OEMs (HPE, Cisco, Supermicro); NVIDIA co-sell.',
        '直销新兴 GPU 云、前沿实验室和大型企业数据平台；OEM（HPE、Cisco、Supermicro）；与 NVIDIA 联合销售。'),
      weka: cell(null, 'Direct + hardware partners; labs, GPU clouds', '直销 + 硬件合作伙伴；实验室、GPU 云',
        'Direct plus hardware partners into AI labs, GPU clouds and cloud-native AI; HPE’s resale ended on 3 March 2026.',
        '通过直销加硬件合作伙伴，面向 AI 实验室、GPU 云和云原生 AI；HPE 转售已于 2026 年 3 月 3 日终止。'),
      ddn: cell(null, 'NVIDIA reference designs; labs, sovereign AI', 'NVIDIA 参考设计；实验室、主权 AI',
        'NVIDIA-led reference designs, HPC integrators and Google Cloud; national labs, sovereign AI and buyers who copy NVIDIA’s reference designs.',
        'NVIDIA 主导的参考设计、HPC 集成商和 Google Cloud；面向国家实验室、主权 AI 以及照搬 NVIDIA 参考设计的买方。'),
    } },
  ];
  const MATRIX = {
    rowHeader: { en: 'Dimension', zh: '维度' },
    cols: [
      { key: 'exa', label: 'FlashBlade//EXA', color: C.exa }, { key: 'vast', label: 'VAST', color: C.vast },
      { key: 'weka', label: 'WEKA', color: C.weka }, { key: 'ddn', label: 'DDN', color: C.ddn },
    ],
    groups: [
      { key: 'arch', label: { en: 'Architecture', zh: '架构' } }, { key: 'proof', label: { en: 'Performance & proof', zh: '性能与证明' } },
      { key: 'biz', label: { en: 'Business model', zh: '商业模式' } }, { key: 'eco', label: { en: 'Ecosystem & GTM', zh: '生态与市场进入' } },
    ],
    rows: MX_ROWS,
  };

  // ================================================================ subsection 1: explorer
  function explorerHTML() {
    return TB(
      `<p>FlashBlade//EXA (GA June 2025) is Everpure’s entry ticket to the GPU-cluster market that VAST, WEKA and DDN built. All four split metadata from data, but in different places, and that one choice sets the data path, the client software, the cost per terabyte and, in the end, which deals each vendor wins. Every scale-out file system has to answer three questions: where does the namespace (the metadata) live, how many ${G('h2h_hop', 'network hops')} does a byte take from flash to GPU, and what must be installed on the client?</p>`,
      `<p>FlashBlade//EXA（2025 年 6 月 GA）是 Everpure 进入由 VAST、WEKA 和 DDN 开拓的 GPU 集群市场的入场券。四家都把元数据与数据分开，但分开的位置各不相同；这一个选择决定了数据路径、客户端软件、每 TB 成本，并最终决定各家能赢下哪些交易。每个横向扩展文件系统都必须回答三个问题：命名空间（元数据）放在哪里？一个字节从闪存到 GPU 要经过几次${G('h2h_hop', '网络跳转')}？客户端上必须安装什么？</p>`) +
      UI.figure(archSvg, {
        en: 'Four architectures in one visual grammar (simplified, redrawn from atlas Fig. 45.1). Violet = clients; blue = metadata or protocol servers; green = where bulk data lives; grey = WEKA’s hashing step (logic, not a server); orange = DDN’s separate Infinia engine. EXA and DDN send bulk data one hop, straight to where it lives; VAST adds a CNode hop in exchange for shared, stateless compute; WEKA removes the metadata server by hashing metadata across every node.',
        zh: '用同一套图示语法绘制的四种架构（简化，据图谱图 45.1 重绘）。紫色 = 客户端；蓝色 = 元数据或协议服务器；绿色 = 大块数据存放之处；灰色 = WEKA 的哈希步骤（逻辑而非服务器）；橙色 = DDN 独立的 Infinia 引擎。EXA 和 DDN 让大块数据一跳直达其存放位置；VAST 多了一跳 CNode，换来共享的无状态计算；WEKA 把元数据哈希分散到每个节点，从而取消了元数据服务器。' }) +
      UI.callout('bridge',
        `<p>Read the four as memory-system topologies. EXA and Lustre resemble a <strong>directory-based</strong> design: one lookup in the directory (the metadata server), then a direct transfer from the bank that holds the line. VAST is <strong>uniform memory access through a crossbar</strong>: every core is one hop from every bank, and the crossbar is always on the path. WEKA resembles <strong>address-interleaved channels with distributed tag ownership</strong>: no central directory, and the cost appears when one operation spans many owners.</p>`,
        `<p>可以把这四种架构理解为存储器系统拓扑。EXA 和 Lustre 类似<strong>基于目录</strong>的设计：先在目录（元数据服务器）中查找一次，然后直接从存放该缓存行的存储体（bank）传输数据。VAST 是<strong>经由交叉开关（crossbar）的一致性内存访问</strong>：每个核到每个存储体都只有一跳，但交叉开关始终在路径上。WEKA 类似<strong>按地址交织的通道加分布式标签归属</strong>：没有中央目录，代价出现在一个操作横跨多个归属者的时候。</p>`) +
      `<h3>${T('Explore the full comparison', '浏览完整对比')}</h3>` +
      TB(`<p>Filter by group, click a vendor to focus its column, and click any cell for the reasoning. Ratings are the atlas’s judgment as of 23 December 2026, not measurements ${UI.claim('judgment')}. Rows marked “radar axis” use the 1–5 scores charted below (5 → ●, 4 or 3 → ◐, 2 → ○, 1 → ✕); other rows use Ch 45/49 judgments; descriptive rows are not rated.</p>`,
        `<p>可按组筛选，点击厂商以聚焦其所在列，点击任一单元格查看理由。评分是本图谱截至 2026 年 12 月 23 日的判断，而非测量值 ${UI.claim('judgment')}。标注“雷达轴”的行使用下方雷达图的 1–5 分（5 → ●，4 或 3 → ◐，2 → ○，1 → ✕）；其余行采用第 45/49 章的判断；描述性的行不评分。</p>`) +
      `<div id="${SID}-mx"></div>` +
      `<h3>${T('The eight-axis scorecard', '八轴评分卡')}</h3>` +
      TB(`<p>The radar condenses the matrix into eight axes scored 1–5 ${UI.claim('judgment')} (data: <code>ch45_radar.csv</code>). Toggle a pair to compare EXA with one rival at a time.</p>`,
        `<p>雷达图把矩阵浓缩为 8 个轴，每轴 1–5 分 ${UI.claim('judgment')}（数据：<code>ch45_radar.csv</code>）。切换组合，可把 EXA 与单个对手逐一比较。</p>`) +
      `<div id="${SID}-radar" class="figure"></div>` +
      UI.callout('caution',
        `<p><strong>Never sum the axes.</strong> They are unweighted: a sovereign lab may weight NVIDIA standing at zero and procurement record at everything. The scores also date quickly. Two EXA scores (NVIDIA standing, capacity economics) hinge on pending items: the ${G('h2h_cert', 'NVIDIA levels')} above Foundation (Enterprise, then NCP, which Everpure has said it is working toward), and DFM-based data nodes. Either could move a full point in one quarter.</p>`,
        `<p><strong>切勿把各轴分数相加。</strong>各轴没有加权：一个主权实验室可能给 NVIDIA 地位的权重为零，而把采购记录看得高于一切。这些分数过时也很快。EXA 有两项分数（NVIDIA 地位、容量经济性）取决于尚未落地的事项：Foundation 之上的 ${G('h2h_cert', 'NVIDIA 认证级别')}（先 Enterprise，再到 Everpure 表示正在争取的 NCP），以及基于 DFM 的数据节点。任一项都可能在一个季度内让分数变动整整 1 分。</p>`) +
      UI.callout('example',
        `<p><strong>One checkpoint, two kinds of number.</strong> A 405B-parameter model with Adam optimizer state is about 6.5 TB. EXA’s peer-reviewed 877.5 GiB/s in ${G('h2h_mlperf', 'MLPerf Storage')} v3.0 is about 942 GB/s from 30 data nodes, so a synchronous save takes 6.5 ÷ 0.942 ≈ <strong>6.9 s</strong>, or about 31 GB/s per data node. Eight DDN AI400X3 appliances at a reseller-listed 110 GB/s write each give about 880 GB/s, or <strong>7.4 s</strong>.</p><p>The times look equivalent, but EXA’s is a measured system result and DDN’s is a sum of datasheet figures (though DDN’s Eos install delivered about 93% of its summed datasheets). Neither says anything about cost per usable TB or per kilowatt, which is what decides the purchase. Insist that every competitive claim states which kind of number it is.</p>`,
        `<p><strong>一次检查点，两种数字。</strong>一个带 Adam 优化器状态的 405B 参数模型约 6.5 TB。EXA 在 ${G('h2h_mlperf', 'MLPerf Storage')} v3.0 中经同行评审的 877.5 GiB/s 约合 942 GB/s，来自 30 个数据节点，因此一次同步保存耗时 6.5 ÷ 0.942 ≈ <strong>6.9 秒</strong>，即每个数据节点约 31 GB/s。8 台 DDN AI400X3 设备按经销商标注的每台 110 GB/s 写入计算，合计约 880 GB/s，即 <strong>7.4 秒</strong>。</p><p>两个时间看似相当，但 EXA 的是实测的系统结果，DDN 的是数据手册数字的加总（不过 DDN 的 Eos 部署实际交付了数据手册加总值的约 93%）。两者都没有告诉买方每可用 TB 或每千瓦的成本，而那才是真正决定采购的比较。应坚持要求每一项竞争性声明说明它属于哪一种数字。</p>`) +
      UI.callout('takeaway',
        `<p>EXA has the most lopsided profile of the four: excellent on peer-reviewed proof and client simplicity, thin on scale references, deployment flexibility and ecosystem. VAST has the broadest shape. Because features are converging (every vendor is an ${G('h2h_stx', 'NVIDIA STX')} partner, all sell or have announced a KV-cache tier, and WEKA and DDN are adding data reduction), the 2027 fight is over reference scale, $/TB while NAND is expensive, and operations.</p>`,
        `<p>EXA 是四家中轮廓最不均衡的一家：在经同行评审的证明和客户端简洁性上出色，在规模化参考案例、部署灵活性和生态上单薄。VAST 的轮廓最宽。由于功能正在趋同（每家都是 ${G('h2h_stx', 'NVIDIA STX')} 合作伙伴，每家都已在销售或已宣布 KV 缓存层，WEKA 和 DDN 也在补上数据缩减），2027 年的竞争将集中在参考案例规模、NAND 高价环境下的 $/TB，以及运维能力。</p>`);
  }

  // ================================================================ subsection 2: deals
  const decSvg = (() => {
    const cols = [
      { x: 10, col: C.weka, c: { en: 'Must run in a public\ncloud or inside\nGPU servers', zh: '必须运行在公有云\n或 GPU 服务器内部' }, o: { en: 'WEKA favoured', zh: 'WEKA 占优' } },
      { x: 178, col: C.ddn, c: { en: 'Lustre estate,\nsovereign buyer,\nNVIDIA reference copy', zh: '既有 Lustre 资产、\n主权采购、\n照搬 NVIDIA 设计' }, o: { en: 'DDN favoured', zh: 'DDN 占优' } },
      { x: 346, col: C.vast, c: { en: 'Multi-tenant service,\nmany protocols,\none namespace', zh: '多租户服务、\n多协议、\n单一命名空间' }, o: { en: 'VAST favoured', zh: 'VAST 占优' } },
      { x: 514, col: C.exa, c: { en: 'Standard client,\npeer-reviewed speed,\nenterprise operations', zh: '标准客户端、\n经同行评审的吞吐量、\n企业级运维' }, o: { en: 'EXA favoured', zh: 'EXA 占优' } },
    ];
    let s = Svg.box(`${SID}-dec-q`, 190, 8, 300, 36, { en: 'What is the buyer’s binding constraint?', zh: '买方的约束性条件是什么？' }, { kind: 'net' });
    cols.forEach((k, i) => {
      const cx = k.x + 78;
      s += Svg.edge(`${SID}-dec-a${i}`, [[340, 44], [340, 62], [cx, 62], [cx, 84]]) +
        Svg.box(`${SID}-dec-c${i}`, k.x, 84, 156, 60, k.c, { kind: 'client' }) +
        Svg.edge(`${SID}-dec-b${i}`, [[cx, 144], [cx, 170]]) +
        Svg.box(`${SID}-dec-o${i}`, k.x, 170, 156, 38, k.o, { kind: 'compute' }) +
        `<rect x="${k.x}" y="170" width="7" height="38" rx="3" fill="${k.col}"/>`;
    });
    s += Svg.edge(`${SID}-dec-g`, [[592, 208], [592, 228]]).replace('class="edge arrow"', 'class="edge arrow" stroke-dasharray="5 4"') +
      Svg.box(`${SID}-dec-gate`, 470, 228, 200, 50, { en: 'Gate: higher NVIDIA level\nfor EXA + a scale reference', zh: '门槛：EXA 更高的 NVIDIA 级别\n+ 规模化参考案例' }, { kind: 'memory' }) +
      Svg.text(10, 250, { en: 'Deals are usually decided by one binding\nconstraint, not by a weighted average.', zh: '交易通常由一个约束性条件决定，\n而不是由加权平均决定。' }, 'note', 'start');
    return Svg.wrap(680, 290, s);
  })();

  function card(o) {
    return `<div class="row" style="gap:10px 28px">` +
      `<div><div class="lbl">${T('Likely winner', '可能的赢家')}</div><div class="big">${TX(o.win)}</div></div>` +
      `<div><div class="lbl">${T('Runner-up', '第二名')}</div><div class="big">${TX(o.ru)}</div></div>` +
      `<div><div class="lbl">${T('FlashBlade//EXA position', 'FlashBlade//EXA 处境')}</div><div class="big">${TX(o.pos)}</div></div></div>` +
      TB(`<p><strong>Decisive factor.</strong> ${o.f.en}</p><p><strong>Where Everpure stands, and where EXA is behind.</strong> ${o.b.en}</p><p><strong>${o.sn.en}.</strong> ${o.s.en}</p>`,
        `<p><strong>决定性因素。</strong>${o.f.zh}</p><p><strong>Everpure 的处境，以及 EXA 落后之处。</strong>${o.b.zh}</p><p><strong>${o.sn.zh}。</strong>${o.s.zh}</p>`);
  }
  const DEALS = [
    { label: { en: 'Neocloud, 10K+ GPU training cluster', zh: '新兴 GPU 云，10K+ GPU 训练集群' }, card: card({
      win: 'VAST', ru: { en: 'DDN or WEKA', zh: 'DDN 或 WEKA' }, pos: { en: 'Credible challenger', zh: '有分量的挑战者' },
      f: { en: 'A reference at that scale, mature multi-tenancy, standard NFS, and hardware bought at cost through partners.', zh: '该规模的参考案例、成熟的多租户能力、标准 NFS，以及通过合作伙伴按成本价采购硬件。' },
      b: { en: 'EXA brings a one-hop data path, customer-sourced data nodes and Evergreen//One for AI. But multi-tenancy and QoS arrived only in June 2026, and there is no public 10,000-GPU EXA reference. Neoclouds rarely single-source: CoreWeave, VAST’s largest customer, also lists WEKA and Everpure among its dedicated-storage options, and Everpure holds an equity stake in CoreWeave. The realistic entry is a second-source tier, won on per-rack throughput, power and data-node sourcing. The aim is a named reference by 2027, not displacing VAST at CoreWeave.', zh: 'EXA 具备一跳数据路径、客户自购数据节点和 Evergreen//One for AI。但多租户与 QoS 直到 2026 年 6 月才推出，也没有公开的 10,000 GPU 规模 EXA 参考案例。新兴 GPU 云很少单一采购：VAST 的最大客户 CoreWeave 同样把 WEKA 和 Everpure 列为专用存储选项，而 Everpure 持有 CoreWeave 的股权。现实的切入方式是成为第二供应商层级，凭借每机架吞吐量、功耗和数据节点采购方式取胜。目标是到 2027 年拿到一个具名参考案例，而不是在 CoreWeave 取代 VAST。' },
      sn: { en: 'Steelman VAST', zh: 'VAST 的最强论证' },
      s: { en: `Breadth compounds. One Element Store serves files, objects, tables, block and Kafka streams, every new engine reuses the same data without copies, and VAST runs the largest neocloud fleet in the category. A US$1.17B multi-year CoreWeave agreement (reported by Reuters), committed ARR above US$500M and a US$30B valuation ${UI.claim('company')} give it currency to outspend everyone on field engineering. VAST also cites more than US$10B of customer commitments in the nine months to 31 October 2026 ${UI.claim('company')}; that includes partners’ hardware, so it is not VAST revenue.`, zh: `广度会产生复利。一个 Element Store 同时提供文件、对象、表、块和 Kafka 流服务，每个新引擎都复用同一份数据而无需拷贝，而运行 VAST 的新兴 GPU 云群体是该品类中最大的。与 CoreWeave 的 US$1.17B 多年期协议（Reuters 报道）、超过 US$500M 的已承诺 ARR 和 US$30B 估值 ${UI.claim('company')}，让它有本钱在现场工程投入上压倒所有人。VAST 还称，在截至 2026 年 10 月 31 日的九个月里获得超过 US$10B 的客户承诺 ${UI.claim('company')}；其中包含合作伙伴的硬件，因此并不是 VAST 的收入。` },
    }) },
    { label: { en: 'Enterprise AI factory on DGX SuperPOD', zh: '基于 DGX SuperPOD 的企业 AI 工厂' }, card: card({
      win: 'DDN', ru: 'VAST', pos: { en: 'Competes via FlashBlade//S', zh: '以 FlashBlade//S 参与竞争' },
      f: { en: 'Being on NVIDIA’s certified list for that GPU generation, and copying NVIDIA’s own design.', zh: '进入 NVIDIA 针对该代 GPU 的认证名单，并照搬 NVIDIA 自家的设计。' },
      b: { en: 'Everpure competes here with FlashBlade//S500, which is on NVIDIA’s DGX SuperPOD and NCP lists, not with EXA. As of December 2026 EXA is NVIDIA-certified at Foundation level only (up to 256 GPUs) and is not on the SuperPOD list. In enterprise AI factories, the vendor selling the GPU servers often controls the storage line too, which brings Dell into the room (see the Incumbents subsection).', zh: 'Everpure 在这里以已列入 NVIDIA DGX SuperPOD 和 NCP 名单的 FlashBlade//S500 参与竞争，而不是 EXA。截至 2026 年 12 月，EXA 只取得 NVIDIA 的 Foundation 级认证（最多 256 块 GPU），不在 SuperPOD 名单上。在企业 AI 工厂中，卖 GPU 服务器的厂商往往也掌控存储采购，这就把 Dell 带进了竞争（见“传统厂商”一节）。' },
      sn: { en: 'Steelman DDN', zh: 'DDN 的最强论证' },
      s: { en: 'NVIDIA runs its own supercomputers on DDN: Eos used 48 AI400X2 appliances for about 4 TB/s, and DDN has been a SuperPOD reference since the DGX A100 era. A buyer that copies NVIDIA’s design gets the storage NVIDIA itself runs.', zh: 'NVIDIA 自己的超级计算机跑在 DDN 上：Eos 使用 48 台 AI400X2 设备，实现约 4 TB/s；DDN 自 DGX A100 时代起就是 SuperPOD 参考。照搬 NVIDIA 设计的买方，得到的正是 NVIDIA 自己在用的存储。' },
    }) },
    { label: { en: 'Sovereign / government HPC + AI', zh: '主权 / 政府 HPC + AI' }, card: card({
      win: 'DDN', ru: 'VAST', pos: { en: 'Weak', zh: '弱' },
      f: { en: 'Open-source Lustre, decades of lab references, POSIX shared-file semantics and a procurement track record; DDN has also launched sovereign AI blueprints (SC25).', zh: '开源 Lustre、数十年的实验室参考案例、POSIX 共享文件语义和采购记录；DDN 还推出了主权 AI 蓝图（SC25）。' },
      b: { en: 'No sovereign EXA reference was found, and Lustre shops resist changing their client and semantics. Outside the US, Huawei also competes in sovereign tenders on price, full-stack supply and financing.', zh: '未发现主权领域的 EXA 参考案例，而 Lustre 用户抗拒更换客户端和语义。在美国以外，Huawei 也凭借价格、全栈供应链和融资参与主权招标。' },
      sn: { en: 'Steelman DDN', zh: 'DDN 的最强论证' },
      s: { en: `Lustre’s coherent shared-file writes and open code suit labs and governments, and a profitable, founder-owned supplier passes procurement tests that venture-backed rivals sometimes fail. Blackstone’s US$300M at a US$5B valuation and a revenue doubling toward about US$1B in 2026 ${UI.claim('press')} show momentum.`, zh: `Lustre 的一致性共享文件写入和开源代码适合实验室和政府，而一家盈利的、由创始人持股的供应商，能通过风险投资支持的对手有时通不过的采购审查。Blackstone 以 US$5B 估值投资 US$300M，以及 2026 年营收翻倍至约 US$1B ${UI.claim('press')}，都显示了其增长势头。` },
    }) },
    { label: { en: 'Inference / KV-cache-heavy service', zh: '推理 / 重度 KV 缓存服务' }, card: card({
      win: { en: 'WEKA (today)', zh: 'WEKA（目前）' }, ru: 'FlashBlade//EXA', pos: { en: 'Runner-up', zh: '第二名' },
      f: { en: 'A production KV-cache tier wired into Dynamo/NIXL, with time-to-first-token measured at the buyer’s own context length.', zh: '已接入 Dynamo/NIXL 的生产级 KV 缓存层，并在买方自己的上下文长度下实测首 token 延迟（TTFT）。' },
      b: { en: 'EXA has the only peer-reviewed KV number: 1,623.4 GiB/s of KV-cache read on 51 hosts in MLPerf Storage v3.0. In tokens: 1,623.4 GiB/s ≈ 1,743 GB/s, and a 70B model’s 128K-token context is about 42 GB in FP16, so the system could reload about <strong>41 such contexts per second</strong>. PureKVA 1.0 has been GA since 26 June 2026, but Everpure’s own test puts it only 1.7–2x ahead of LMCache, an open-source alternative (vendor-run), and NVIDIA’s STX turns the KV tier into a standard slot that shortens anyone’s lead.', zh: 'EXA 拥有唯一经同行评审的 KV 数字：在 MLPerf Storage v3.0 中，51 台主机上实现 1,623.4 GiB/s 的 KV 缓存读取。换算成 token：1,623.4 GiB/s ≈ 1,743 GB/s，而一个 70B 模型 128K token 的上下文在 FP16 下约为 42 GB，因此系统每秒可重新加载约 <strong>41 个这样的上下文</strong>。PureKVA 1.0 已于 2026 年 6 月 26 日 GA，但 Everpure 自己的测试显示，它只比开源替代方案 LMCache 快 1.7–2 倍（厂商自测）；而 NVIDIA 的 STX 把 KV 层变成标准插槽，缩短了任何一家的领先期。' },
      sn: { en: 'Steelman WEKA', zh: 'WEKA 的最强论证' },
      s: { en: 'Augmented Memory Grid has been commercially available since 18 November 2025, about seven months ahead of both DDN’s Dynamo-integrated release and PureKVA 1.0. A joint OCI test (June 2026, vendor-run) grew the cache from 8.64 TiB of DRAM to 287 TiB of NVMe. And WEKA follows the GPUs anywhere: on-premises, inside GPU servers and in four clouds.', zh: 'Augmented Memory Grid 自 2025 年 11 月 18 日起商用，比 DDN 集成 Dynamo 的版本和 PureKVA 1.0 都早约 7 个月。一次 OCI 联合测试（2026 年 6 月，厂商自测）把缓存从 8.64 TiB DRAM 扩大到 287 TiB NVMe。而且 WEKA 能跟着 GPU 走到任何地方：本地部署、GPU 服务器内部和四大公有云。' },
    }) },
    { label: { en: 'Enterprise consolidating file + object for analytics and AI', zh: '企业整合文件 + 对象存储用于分析与 AI' }, card: card({
      win: 'VAST', ru: { en: 'Everpure (FlashBlade//S or //E)', zh: 'Everpure（FlashBlade//S 或 //E）' }, pos: { en: 'Wrong tool; FlashBlade//S competes', zh: '工具不对；由 FlashBlade//S 竞争' },
      f: { en: 'One namespace across NFS, S3 and SQL; data reduction; enterprise operations.', zh: '横跨 NFS、S3 和 SQL 的单一命名空间；数据缩减；企业级运维。' },
      b: { en: 'EXA is built for pNFS at very large scale, and its S3 over RDMA support is new and still limited, so it is the wrong product here. FlashBlade//S is Everpure’s entry, and it meets Dell and NetApp as well as VAST.', zh: 'EXA 为超大规模 pNFS 而设计，其 S3 over RDMA 支持刚刚推出且仍有限制，因此在这里是不合适的产品。FlashBlade//S 才是 Everpure 的切入点，而它面对的不仅是 VAST，还有 Dell 和 NetApp。' },
      sn: { en: 'Steelman VAST', zh: 'VAST 的最强论证' },
      s: { en: 'NFS, SMB, S3, NVMe/TCP block, Kafka API and SQL tables sit on one Element Store, with DataEngine and InsightEngine on top. That is the data-intelligence cell Everpure is only now entering: its Data Intelligence went GA in June 2026.', zh: 'NFS、SMB、S3、NVMe/TCP 块、Kafka API 和 SQL 表都位于同一个 Element Store 之上，再加上 DataEngine 和 InsightEngine。这正是 Everpure 刚刚进入的数据智能领域：其 Data Intelligence 于 2026 年 6 月才 GA。' },
    }) },
    { label: { en: 'Existing FlashArray shop starting AI', zh: '开始做 AI 的既有 FlashArray 客户' }, card: card({
      win: 'Everpure', ru: 'VAST', pos: { en: 'Strong', zh: '强' },
      f: { en: 'The incumbent relationship, Pure1/Fusion operations, an Evergreen//One contract and one support desk.', zh: '在位客户关系、Pure1/Fusion 运维、Evergreen//One 合同和单一支持窗口。' },
      b: { en: 'Strong: FlashBlade//S first, EXA as scale grows. The risk is not architecture but the bundle, where Dell or HPE already supplies the GPU servers.', zh: '强：先上 FlashBlade//S，随规模增长再上 EXA。风险不在架构而在捆绑，尤其是 Dell 或 HPE 已在供应 GPU 服务器的场合。' },
      sn: { en: 'Steelman the bundle (Dell, HPE)', zh: '捆绑方案（Dell、HPE）的最强论证' },
      s: { en: `Dell can quote GPUs, networking, storage, services and financing on one purchase order, and HPE can do the same on one GreenLake contract. ${G('h2h_attach', 'Server attach')} is the hardest weapon for Everpure to copy; its options are partnerships (NVIDIA and Cisco reference designs) or making storage a separate consumption purchase.`, zh: `Dell 可以把 GPU、网络、存储、服务和融资放进同一张采购订单报价，HPE 也能用一份 GreenLake 合同做到同样的事。${G('h2h_attach', '服务器附带销售')}是 Everpure 最难复制的武器；它的选择是合作（NVIDIA 和 Cisco 参考设计），或把存储变成单独的消费型采购。` },
    }) },
  ];

  function dealsHTML() {
    return TB(
      `<p>A matrix describes vendors; deals are decided differently. Usually one ${G('h2h_binding', 'binding constraint')} eliminates most options, and the shortlist picks itself. Ch 45 condenses the market into six recurring ${G('h2h_archetype', 'deal archetypes')}: start from the buyer’s constraint, not from the feature list.</p>`,
      `<p>矩阵描述的是厂商，而交易的决定方式不同。通常是一个${G('h2h_binding', '约束性条件')}排除了大多数选项，短名单随之自然浮现。第 45 章把市场浓缩为六类反复出现的${G('h2h_archetype', '交易类型')}：从买方的约束条件出发，而不是从功能清单出发。</p>`) +
      UI.figure(decSvg, { en: 'Redrawn from atlas Fig. 45.2. EXA’s natural constraint still has a certification and reference gate in front of it.', zh: '据图谱图 45.2 重绘。EXA 天然占优的约束条件前面，仍横着认证和参考案例这道门槛。' }) +
      `<div id="${SID}-scn"></div>` +
      `<h3>${T('Where FlashBlade//EXA is behind, stated plainly', '直言 FlashBlade//EXA 的落后之处')}</h3>` +
      UI.table([{ en: 'Gap', zh: '差距' }, { en: 'Evidence (as of Dec 2026)', zh: '证据（截至 2026 年 12 月）' }, { en: 'Why it matters', zh: '为何重要' }, { en: 'What would close it', zh: '如何弥补' }], [
        [{ en: 'Scale references', zh: '规模化参考案例' }, { en: 'First enterprise EXA customer reported in Q4 FY26; no public 10K-GPU EXA reference', zh: '首个企业 EXA 客户于 Q4 FY26 披露；没有公开的 10K GPU EXA 参考案例' }, { en: 'Buyers ask “who runs this at my scale?” before asking about speed', zh: '买方在问速度之前会先问“谁在我这个规模上跑它？”' }, { en: 'A named neocloud or lab reference', zh: '一个具名的新兴 GPU 云或实验室参考案例' }],
        [{ en: 'NVIDIA level for EXA', zh: 'EXA 的 NVIDIA 认证级别' }, { en: 'Listed at Foundation (up to 256 GPUs) only; Enterprise, NCP and SuperPOD entries are for FlashBlade//S500', zh: '仅列入 Foundation（最多 256 块 GPU）；Enterprise、NCP 和 SuperPOD 名单上的都是 FlashBlade//S500' }, { en: 'Gates large NVIDIA-led deals', zh: '构成 NVIDIA 主导的大型交易的门槛' }, { en: 'Enterprise, then NCP (levels are earned in order); SuperPOD listing', zh: '先取得 Enterprise，再取得 NCP（须逐级取得）；列入 SuperPOD 名单' }],
        [{ en: 'Cloud reach', zh: '云端覆盖' }, { en: 'No EXA cloud offering found', zh: '未发现 EXA 云端产品' }, { en: 'Concedes cloud-native and burst buyers to WEKA, VAST, DDN', zh: '把云原生和突发型买方让给了 WEKA、VAST、DDN' }, { en: 'Partner-hosted EXA or software on cloud instances', zh: '合作伙伴托管的 EXA，或在云实例上运行的软件' }],
        [{ en: 'Data-node maturity', zh: '数据节点成熟度' }, { en: 'Third-party NVMe; Purity//DN on its own release train; no sign of DFM nodes shipping', zh: '第三方 NVMe；Purity//DN 有独立版本线；未发现 DFM 节点出货的迹象' }, { en: 'Weakens $/TB and Everpure’s own-media story', zh: '削弱 $/TB 和 Everpure 自研介质的故事' }, { en: 'DFM data nodes; published erasure-code and reduction ratios', zh: 'DFM 数据节点；公布纠删码与缩减比' }],
        [{ en: 'Protocol breadth', zh: '协议广度' }, { en: 'pNFS, plus S3 over RDMA since Purity//FB 4.8.4 with early-release constraints', zh: 'pNFS；自 Purity//FB 4.8.4 起新增 S3 over RDMA，但仍有早期版本的限制' }, { en: 'VAST wins multiprotocol consolidation', zh: 'VAST 赢下多协议整合交易' }, { en: 'S3 on EXA without the constraints, or a clear FlashBlade//S hand-off', zh: '取消 EXA 上 S3 的限制，或与 FlashBlade//S 明确分工衔接' }],
        [{ en: 'Tenancy track record', zh: '多租户记录' }, { en: 'Multi-tenancy and QoS added June 2026', zh: '多租户与 QoS 于 2026 年 6 月新增' }, { en: 'Neoclouds sell tenancy', zh: '新兴 GPU 云卖的就是租户服务' }, { en: 'Production tenancy references', zh: '生产环境中的多租户参考案例' }],
      ]) +
      TB(`<p><strong>Where EXA leads.</strong> The bulk-data path is one hop and clients need no module. The metadata core runs mature Purity software on Everpure’s own DirectFlash, data nodes can be customer-sourced, and EXA’s peer-reviewed MLPerf results scale about 89% per node from 10 to 30 data nodes. Of the four, only Everpure is a public company with audited financials.</p>`,
        `<p><strong>EXA 领先之处。</strong>大块数据路径只有一跳，客户端无需安装模块。元数据核心在 Everpure 自研的 DirectFlash 上运行成熟的 Purity 软件，数据节点可由客户自购，EXA 经同行评审的 MLPerf 结果从 10 个数据节点扩展到 30 个时，每节点扩展效率约为 89%。四家中只有 Everpure 是拥有经审计财务报表的上市公司。</p>`) +
      UI.callout('caution',
        `<p><strong>Don’t say this:</strong></p><ul><li>“EXA beat VAST, WEKA and DDN in MLPerf.” They did not enter v3.0.</li><li>“FlashBlade//EXA is SuperPOD-certified.” The public record shows FlashBlade//S, not EXA.</li><li>“VAST is a hardware company.” It earns mostly software revenue on partner hardware.</li><li>“DDN is legacy Lustre.” It runs NVIDIA’s clusters, sells Lustre as a Google service and ships a second, newer engine.</li><li>“Everyone has KV cache, so it’s a wash.” Maturity, evidence and Dynamo integration differ by up to a year.</li></ul>`,
        `<p><strong>不要这样说：</strong></p><ul><li>“EXA 在 MLPerf 中击败了 VAST、WEKA 和 DDN。”它们没有参加 v3.0。</li><li>“FlashBlade//EXA 已获 SuperPOD 认证。”公开记录显示获认证的是 FlashBlade//S，而不是 EXA。</li><li>“VAST 是一家硬件公司。”它的收入主要来自运行在合作伙伴硬件上的软件。</li><li>“DDN 只是老旧的 Lustre。”它为 NVIDIA 的集群提供存储，把 Lustre 作为 Google 的服务出售，还推出了第二套更新的引擎。</li><li>“大家都有 KV 缓存，所以没区别。”成熟度、证据和 Dynamo 集成程度相差可达一年。</li></ul>`) +
      UI.callout('why',
        `<p>Everpure is the likely winner in one archetype of six, runner-up in two more and a credible challenger in a third. EXA’s growth therefore depends on converting the enterprise base and on closing the neocloud reference gap. The gaps are maturity and proof, not architecture, so they are closable, but only with time and reference wins. Treat the table as a base rate, not a forecast: specific deals flip on price, supply and timing.</p>`,
        `<p>在六类交易中，Everpure 在一类中是可能的赢家，在另外两类中是第二名，在第三类中是有分量的挑战者。因此，EXA 的增长取决于转化企业客户群，以及弥补新兴 GPU 云的参考案例缺口。这些差距在于成熟度和证明，而不在架构，因此可以弥补，但需要时间和参考案例的胜利。应把这张表视为基准概率而非预测：具体交易会因价格、供应和时机而翻转。</p>`);
  }

  // ================================================================ subsection 3: incumbents
  function profile(p) {
    const box = (t, h) => `<div class="card"><h4 style="margin-top:0">${TX(t)}</h4>${TB(h.en, h.zh)}</div>`;
    return `<div class="grid c2">` + box({ en: 'Architecture', zh: '架构' }, p.arch) + box({ en: 'AI strategy, 2025–26', zh: 'AI 战略（2025–26）' }, p.ai) +
      box({ en: 'Business model', zh: '商业模式' }, p.biz) + box({ en: 'How it shows up against Everpure', zh: '与 Everpure 交锋的方式' }, p.vs) + `</div>` +
      `<div class="prosCons" style="margin-top:12px"><div class="pros"><h4>${T('Strengths', '优势')}</h4>${TB(p.pro.en, p.pro.zh)}</div>` +
      `<div class="cons"><h4>${T('Weaknesses', '弱点')}</h4>${TB(p.con.en, p.con.zh)}</div></div>`;
  }
  const TABS = [
    { label: 'Dell', html: profile({
      arch: { en: 'The broadest portfolio, much of it inherited from EMC: PowerStore and PowerMax (scale-up block), PowerFlex (software-defined block), PowerScale/OneFS, ex-Isilon (shared-nothing scale-out NAS) and ObjectScale (object). The new piece is the Lightning File System, a parallel file system built on OneFS foundations with a client that stripes I/O across nodes.', zh: '产品组合最广，其中大部分继承自 EMC：PowerStore 和 PowerMax（纵向扩展块存储）、PowerFlex（软件定义块存储）、PowerScale/OneFS（原 Isilon，无共享横向扩展 NAS）和 ObjectScale（对象存储）。新成员是 Lightning File System：一个构建在 OneFS 基础之上的并行文件系统，其客户端把 I/O 条带化分布到各节点。' },
      ai: { en: 'In 2024 Dell said PowerScale was the first Ethernet storage certified for DGX SuperPOD. At GTC 2026 it recast the Dell AI Data Platform as three engines on common hardware: PowerScale for file, Lightning for parallel “Tier 0” file and ObjectScale for object. It claims Lightning delivers 2x the throughput of competing parallel file systems and up to 150 GB/s per rack unit (vendor claim). Exascale Storage for Dell PowerRack was slated for 2H 2026, and by November the software-defined PowerScale running on it had reached NVIDIA’s Foundation certification level.', zh: '2024 年，Dell 称 PowerScale 是首个获得 DGX SuperPOD 认证的以太网存储。在 GTC 2026 上，它把 Dell AI Data Platform 重新定义为同一硬件上的三套引擎：PowerScale 负责文件、Lightning 负责并行“Tier 0”文件、ObjectScale 负责对象。它宣称 Lightning 的吞吐量是竞争并行文件系统的 2 倍，每机架单元最高 150 GB/s（厂商宣称）。面向 Dell PowerRack 的 Exascale Storage 计划于 2026 年下半年推出；到 11 月，运行于其上的软件定义 PowerScale 已取得 NVIDIA 的 Foundation 级认证。' },
      biz: { en: 'Storage is a line inside the Infrastructure Solutions Group (ISG). In FY26 (to 30 January 2026) storage revenue was $16.63B, up 1%, while ISG grew 40% to $60.8B on AI servers, so storage fell to about 27% of ISG from roughly 38%. In Q3 FY27 (to 30 October 2026) storage was $4.93B, up 24%, inside a company whose revenue rose 103% to $54.9B with a $132.3B AI-server backlog; Dell said customers put servers ahead of storage that quarter.', zh: '存储是基础设施解决方案集团（ISG）内的一条收入线。FY26（截至 2026 年 1 月 30 日）存储收入为 $16.63B，同比增长 1%，而 ISG 受 AI 服务器带动增长 40% 至 $60.8B，因此存储在 ISG 中的占比从约 38% 降至约 27%。Q3 FY27（截至 2026 年 10 月 30 日）存储收入为 $4.93B，同比增长 24%；同期公司总收入增长 103% 至 $54.9B，AI 服务器积压订单达 $132.3B。Dell 表示，该季度客户优先采购服务器而非存储。' },
      vs: { en: 'The most frequent opponent: PowerStore against FlashArray in block, PowerScale and Lightning against FlashBlade in file and AI. Dell can quote GPUs, networking, storage, services and financing on one purchase order. Everpure’s counter: one OS against five-plus, Evergreen upgrades, DirectFlash density and power. Where Everpure is exposed: it cannot bundle servers and has a smaller field force.', zh: '最常见的对手：块存储领域是 PowerStore 对 FlashArray，文件与 AI 领域是 PowerScale 和 Lightning 对 FlashBlade。Dell 可以把 GPU、网络、存储、服务和融资放进同一张采购订单报价。Everpure 的反击：一套操作系统对五套以上、Evergreen 升级、DirectFlash 的密度与功耗优势。Everpure 的软肋：无法捆绑服务器，现场销售团队规模更小。' },
      pro: { en: '<ul><li>Largest share: 23.9% of IDC external storage in 3Q26</li><li>An enormous channel, and AI servers to attach storage to</li><li>Future-Proof Program positioned against Evergreen</li></ul>', zh: '<ul><li>份额最大：3Q26 占 IDC 外置存储的 23.9%</li><li>庞大的渠道，以及可附带存储销售的 AI 服务器</li><li>Future-Proof Program 对标 Evergreen</li></ul>' },
      con: { en: '<ul><li>Five or more storage operating systems with separate management and replication</li><li>Flat FY26 storage while Everpure grew 16%: the franchise underperformed before AI demand and NAND price rises arrived</li><li>Lightning’s scale and customer base are not yet public</li></ul>', zh: '<ul><li>五套以上存储操作系统，管理和复制各自独立</li><li>FY26 存储收入持平，而 Everpure 增长 16%：在 AI 需求和 NAND 涨价到来之前，这块业务已经表现落后</li><li>Lightning 的规模和客户群尚未公开</li></ul>' },
    }) },
    { label: 'NetApp', html: profile({
      arch: { en: 'A storage pure-play on one OS, ONTAP, which rests on the WAFL file system (first published in 1994) and runs as HA pairs clustered into a scale-out namespace. AFF and ASA serve file and block, StorageGRID object, E-Series with BeeGFS parallel HPC. In October 2025 it launched AFX, a disaggregated ONTAP system: AFX 1K controllers share NVMe enclosures over a fabric, so performance and capacity scale independently; an optional DX50 node hosts GPU work. Novus, a disaggregated ONTAP design aimed at AI factories, became generally available in late 2026.', zh: '纯存储厂商，基于同一套操作系统 ONTAP；ONTAP 建立在 WAFL 文件系统之上（1994 年首次发表），以 HA 对的形式集群成横向扩展的命名空间。AFF 和 ASA 提供文件和块存储，StorageGRID 提供对象存储，E-Series 搭配 BeeGFS 提供并行 HPC 存储。2025 年 10 月推出 AFX，即分解式 ONTAP 系统：AFX 1K 控制器通过网络共享 NVMe 存储柜，使性能与容量可独立扩展；可选的 DX50 节点承载 GPU 工作负载。面向 AI 工厂的分解式 ONTAP 设计 Novus 已于 2026 年末正式可用。' },
      ai: { en: 'The AI Data Engine (AIDE) adds metadata indexing, vectorisation and guardrail services to ONTAP, integrated with NVIDIA’s AI Data Platform. Then acquisitions: DataPelago, a GPU-accelerated data-processing engine (16 July 2026, price undisclosed), and PEAK:AIO, a maker of high-performance AI storage software (announced September 2026, since completed). NetApp says Novus is designed for up to 100 TB/s and has booked a first win; no public proof of the speed was found, and a software-only version is planned for the first half of 2027. The AFF A90 was validated for DGX SuperPOD and NVIDIA Cloud Partner designs in March 2025.', zh: 'AI Data Engine（AIDE）为 ONTAP 增加元数据索引、向量化和护栏服务，并与 NVIDIA 的 AI Data Platform 集成。其次是收购：GPU 加速的数据处理引擎 DataPelago（2026 年 7 月 16 日，价格未披露），以及高性能 AI 存储软件厂商 PEAK:AIO（2026 年 9 月宣布，现已完成）。NetApp 称 Novus 的设计吞吐量最高达 100 TB/s，并已赢得首单；目前未发现支撑该速度的公开证据，纯软件版本计划于 2027 年上半年推出。AFF A90 于 2025 年 3 月通过 DGX SuperPOD 和 NVIDIA 云合作伙伴设计的验证。' },
      biz: { en: 'FY26 (to April 2026) revenue was $6.93B (+5%), with all-flash arrays at $4.2B (+11%) and free cash flow of $1.87B. Q2 FY27 (to 30 October 2026) revenue was $2.30B (+35%), all-flash $1.48B (+45%), and FY27 guidance rose to $8.925–9.175B. NetApp buys finished SSDs, so the NAND surge hit margins hard: product gross margin was 54.6% in the July quarter, and company GAAP gross margin fell to 66% in Q2 from 72% a year earlier.', zh: 'FY26（截至 2026 年 4 月）收入 $6.93B（+5%），其中全闪存阵列 $4.2B（+11%），自由现金流 $1.87B。Q2 FY27（截至 2026 年 10 月 30 日）收入 $2.30B（+35%），全闪存 $1.48B（+45%），FY27 指引上调至 $8.925–9.175B。NetApp 采购成品 SSD，因此 NAND 涨价对其利润率冲击很大：截至 7 月的季度产品毛利率为 54.6%，Q2 公司整体 GAAP 毛利率从上年同期的 72% 降至 66%。' },
      vs: { en: 'Everpure’s closest like-for-like rival: a storage pure-play selling unified block and file, subscriptions (Keystone against Evergreen//One) and AI data services. AFX and Novus against FlashBlade//EXA is the cleanest head-to-head in disaggregated AI storage. Everpure’s counter: simpler operations and peer-reviewed EXA results against first-generation AFX and Novus. Where Everpure is exposed: cloud-native file, where ONTAP is a first-party service in all three hyperscalers.', zh: 'Everpure 最直接的同类对手：同为纯存储厂商，销售统一块与文件存储、订阅（Keystone 对 Evergreen//One）和 AI 数据服务。AFX 和 Novus 对 FlashBlade//EXA 是分解式 AI 存储领域最清晰的正面对决。Everpure 的反击：更简单的运维，以及用经同行评审的 EXA 成绩对阵第一代的 AFX 和 Novus。Everpure 的软肋：云原生文件存储，ONTAP 在三大超大规模云中都是第一方服务。' },
      pro: { en: '<ul><li>ONTAP runs as a first-party service inside AWS, Azure and Google Cloud: true hybrid file</li><li>A huge NAS installed base and mature data management</li><li>AFX 1K is on NVIDIA’s Enterprise and DGX SuperPOD lists, where EXA is not (December 2026)</li></ul>', zh: '<ul><li>ONTAP 在 AWS、Azure 和 Google Cloud 中均作为第一方服务运行：真正的混合云文件存储</li><li>庞大的 NAS 装机基础和成熟的数据管理能力</li><li>AFX 1K 已列入 NVIDIA 的 Enterprise 和 DGX SuperPOD 名单，而 EXA 尚未列入（2026 年 12 月）</li></ul>' },
      con: { en: '<ul><li>ONTAP’s write path and HA-pair design date from a pre-flash era</li><li>AFX and Novus are first-generation, with little public field evidence</li><li>Two AI acquisitions in three months suggest it is buying capability it did not build</li></ul>', zh: '<ul><li>ONTAP 的写入路径和 HA 对设计源自闪存出现之前的时代</li><li>AFX 和 Novus 都是第一代产品，公开的现场证据很少</li><li>三个月内两起 AI 收购，说明它在购买自己没能自建的能力</li></ul>' },
    }) },
    { label: 'HPE', html: profile({
      arch: { en: 'Consolidated onto Alletra Storage MP, one hardware platform with two personalities. The B10000 runs block (3PAR/Primera lineage) and now scales out to six nodes; the X10000 is a disaggregated object store with native NFS, scaling to 16 compute and 16 storage nodes and 23 PB raw. Enterprise AI file came first from GreenLake for File Storage: VAST Data software on Alletra MP hardware (2023). Cray ClusterStor serves Lustre.', zh: '已整合到 Alletra Storage MP，即同一硬件平台的两种形态。B10000 运行块存储（源自 3PAR/Primera），现可横向扩展至 6 个节点；X10000 是带原生 NFS 的分解式对象存储，可扩展到 16 个计算节点和 16 个存储节点、23 PB 原始容量。面向企业 AI 的文件存储最早来自 GreenLake for File Storage：运行在 Alletra MP 硬件上的 VAST Data 软件（2023 年）。Cray ClusterStor 提供 Lustre。' },
      ai: { en: 'HPE describes the X10000 as the first platform with NVIDIA-Certified Storage credentials for both file and object; no HPE system is on NVIDIA’s Enterprise or NCP file lists or the SuperPOD list (checked December 2026). A sponsored validation of X10000 KV-cache offload on H200 GPUs reported up to 20x faster time-to-first-token than no offload (partner content, not independent). Closing the ~$14B Juniper acquisition on 2 July 2025 added data-centre and AI networking to the bundle.', zh: 'HPE 称 X10000 是首个同时取得文件和对象两类 NVIDIA-Certified Storage 认证的平台；但 NVIDIA 的 Enterprise 与 NCP 文件存储名单以及 SuperPOD 名单上都没有 HPE 的系统（2026 年 12 月核查）。一项赞助性验证显示，在 H200 GPU 上用 X10000 做 KV 缓存卸载，首 token 延迟比不卸载最多快 20 倍（合作伙伴内容，非独立测试）。约 $14B 的 Juniper 收购于 2025 年 7 月 2 日完成，为其捆绑方案增加了数据中心与 AI 网络。' },
      biz: { en: 'From FY26, storage is reported within Cloud & AI: Q4 FY26 (to 31 October 2026) storage was $1.5B (+33.8%), taking the year to $5.0B (+11.8%), with Alletra MP above a $1B annual run-rate. HPE expects supply constraints until at least the second half of 2028. In FY25 the Hybrid Cloud segment ($5.75B, +4.9%) saw gross profit fall 2.5% during the move to Alletra. HPE was named a Leader in Gartner’s 2026 Magic Quadrant for Enterprise Storage Platforms.', zh: '自 FY26 起，存储计入 Cloud & AI 板块报告：Q4 FY26（截至 2026 年 10 月 31 日）存储收入 $1.5B（+33.8%），全年 $5.0B（+11.8%），Alletra MP 年化收入超过 $1B。HPE 预计供应紧张至少持续到 2028 年下半年。FY25 混合云板块（$5.75B，+4.9%）在向 Alletra 迁移期间毛利下降 2.5%。HPE 入选 Gartner 2026 年企业存储平台魔力象限领导者。' },
      vs: { en: 'Shows up in mid-range block refreshes, especially where GreenLake or HPE servers are already standard, and in sovereign and HPC AI deals. Its strongest argument is compute, Juniper networking and storage on one GreenLake contract. Everpure’s counter: a mature subscription (Evergreen//One) and its own AI file system rather than a partner’s. Where Everpure is exposed: sovereign and HPC relationships.', zh: '常出现在中端块存储更新换代中，尤其是已把 GreenLake 或 HPE 服务器作为标准的客户，以及主权和 HPC AI 交易中。它最有力的论点是：计算、Juniper 网络和存储放在同一份 GreenLake 合同中。Everpure 的反击：成熟的订阅模式（Evergreen//One），以及自有而非合作伙伴的 AI 文件系统。Everpure 的软肋：主权与 HPC 客户关系。' },
      pro: { en: '<ul><li>Compute, networking and storage on one GreenLake contract, with financing</li><li>A credible disaggregated platform (Alletra MP)</li><li>Cray/HPC heritage and public-sector reach</li></ul>', zh: '<ul><li>计算、网络和存储放在同一份 GreenLake 合同中，并提供融资</li><li>可信的分解式平台（Alletra MP）</li><li>Cray/HPC 传承和公共部门覆盖</li></ul>' },
      con: { en: '<ul><li>Depends on a partner (VAST) for high-end AI file, and that partner competes with it in neoclouds</li><li>X10000 native file now overlaps GreenLake for File</li><li>Storage grew only 11.8% in FY26, with the pickup coming late in the year; its 6.3% share trails Everpure’s 8.8%</li></ul>', zh: '<ul><li>高端 AI 文件存储依赖合作伙伴（VAST），而该合作伙伴在新兴 GPU 云市场与它竞争</li><li>X10000 的原生文件能力如今与 GreenLake for File 重叠</li><li>FY26 存储全年只增长 11.8%，提速发生在年末；6.3% 的份额落后于 Everpure 的 8.8%</li></ul>' },
    }) },
    { label: 'IBM · Hitachi · Huawei', html: `<div class="grid c3">` + [
      ['IBM', { en: '<p><strong>Architecture and AI.</strong> Its AI weight sits on Storage Scale (ex-GPFS), a parallel file system: Scale System 6000 was SuperPOD-certified in 2024, and the Storage Scale AI Data Platform (GA June 2026) adds content-aware storage. FlashSystem block arrays use IBM’s own FlashCore Modules (105 TB modules in 2026), the closest analogue to DirectFlash: Everpure is not the only vendor that owns its flash module.</p><p><strong>Business.</strong> IBM does not disclose storage revenue; IDC has it level with HPE at fifth, with 6.3% in 3Q26 after the fastest growth in the top group (+85%).</p><p><strong>Against Everpure.</strong> FlashSystem in regulated enterprises; Storage Scale in large training and research clusters.</p>', zh: '<p><strong>架构与 AI。</strong>其 AI 实力系于并行文件系统 Storage Scale（原 GPFS）：Scale System 6000 于 2024 年获 SuperPOD 认证，Storage Scale AI Data Platform（2026 年 6 月 GA）加入了内容感知存储。FlashSystem 块存储阵列采用 IBM 自研的 FlashCore 模块（2026 年推出 105 TB 模块），是与 DirectFlash 最接近的同类：Everpure 并不是唯一自有闪存模块的厂商。</p><p><strong>商业。</strong>IBM 不披露存储收入；按 IDC 数据，它在 3Q26 以 6.3% 的份额与 HPE 并列第五，增速（+85%）为头部厂商中最快。</p><p><strong>与 Everpure 交锋。</strong>受监管企业中的 FlashSystem；大型训练与科研集群中的 Storage Scale。</p>' }],
      ['Hitachi Vantara', { en: '<p><strong>Architecture and AI.</strong> High-end and mid-range scale-up block (VSP One) plus file and object; Hitachi iQ, a full-stack NVIDIA-based AI platform; VSP One earned DGX BasePOD certification in 2024. Scale-out AI file comes partly through Hammerspace, a partnership it widened in December 2026.</p><p><strong>Business.</strong> Storage revenue not disclosed; it grew 45% (block +49%) in Q1 FY2026 (April–June 2026). Outside IDC’s top five.</p><p><strong>Against Everpure.</strong> High-end block consolidation and mainframe-adjacent estates; rarely in AI-factory file deals.</p>', zh: '<p><strong>架构与 AI。</strong>高端和中端纵向扩展块存储（VSP One），另有文件和对象存储；Hitachi iQ 是基于 NVIDIA 的全栈 AI 平台；VSP One 于 2024 年获 DGX BasePOD 认证。面向 AI 的横向扩展文件能力部分来自 Hammerspace，双方于 2026 年 12 月扩大了合作。</p><p><strong>商业。</strong>存储收入未披露；Q1 FY2026（2026 年 4–6 月）增长 45%（块存储 +49%）。未进入 IDC 前五。</p><p><strong>与 Everpure 交锋。</strong>高端块存储整合和与大型机相关的环境；很少出现在 AI 工厂文件存储交易中。</p>' }],
      ['Huawei', { en: '<p><strong>Architecture and AI.</strong> A vertically integrated range: OceanStor Dorado (block), the A-series for AI (A800: up to 512 controllers and more than 1 EB), Pacific (scale-out file and object) and, from September 2026, the OceanStor M900 context-memory system (vendor claim: up to 64 PB of shared KV cache). Its UCM KV-cache software aims to reduce reliance on scarce HBM.</p><p><strong>Business.</strong> Tied for second with NetApp in IDC’s table, at 10.4% (3Q26). On the US Entity List since May 2019, and outside NVIDIA’s STX programme.</p><p><strong>Against Everpure.</strong> Rarely met in the US; matters in EMEA, APJ and sovereign tenders, on price and full-stack supply.</p>', zh: '<p><strong>架构与 AI。</strong>垂直整合的产品线：OceanStor Dorado（块存储）、面向 AI 的 A 系列（A800：最多 512 个控制器、超过 1 EB）、Pacific（横向扩展文件与对象存储），以及 2026 年 9 月推出的 OceanStor M900 上下文内存系统（厂商宣称：最高 64 PB 共享 KV 缓存）。其 UCM KV 缓存软件旨在降低对稀缺 HBM 的依赖。</p><p><strong>商业。</strong>在 IDC 榜单上以 10.4% 与 NetApp 并列第二（3Q26）。自 2019 年 5 月起列入美国实体清单，且不在 NVIDIA 的 STX 计划之内。</p><p><strong>与 Everpure 交锋。</strong>在美国很少相遇；在 EMEA、亚太和主权招标中凭借价格和全栈供应占有一席之地。</p>' }],
    ].map(([n, h]) => `<div class="card"><h4 style="margin-top:0">${n}</h4>${TB(h.en, h.zh)}</div>`).join('') + `</div>` },
  ];

  function incumbentsHTML() {
    const revChart = Charts.bar({
      title: { en: 'Storage-relevant revenue, fiscal quarter ending around 31 Oct 2026, vs IDC 3Q26 external-storage revenue (US$B)', zh: '与存储相关的收入（截至 2026 年 10 月底前后的财季）对比 IDC 3Q26 外置存储收入（US$B）' },
      categories: [{ en: 'Dell\nISG storage', zh: 'Dell\nISG 存储' }, { en: 'NetApp\ntotal revenue', zh: 'NetApp\n公司总收入' }, { en: 'Everpure\ntotal revenue', zh: 'Everpure\n公司总收入' }, { en: 'HPE\nstorage line', zh: 'HPE\n存储收入线' }],
      series: [
        { name: { en: 'Company line, year-earlier quarter', zh: '公司口径，上年同期' }, values: [3.982, 1.705, 0.964, 1.12], color: 'var(--line-2)' },
        { name: { en: 'Company line, latest quarter', zh: '公司口径，最新季度' }, values: [4.93, 2.3, 1.46, 1.5], color: 'var(--accent)' },
        { name: { en: 'IDC external-storage revenue, 3Q26', zh: 'IDC 外置存储收入，3Q26' }, values: [2.699, 1.187, 0.992, 0.717], color: 'var(--accent-2)' },
      ],
      fmt: v => String(+v.toFixed(3)), unit: 'US$B', max: 6, height: 280,
    });
    return TB(
      `<p>The AI-storage debate centres on VAST, WEKA and DDN, but most of Everpure’s revenue is won from or lost to incumbents, the vendors whose arrays Pure Storage displaced for a decade. Treat each as a bundle of three assets: an <strong>installed base</strong> (which sets refresh timing and switching costs), a <strong>route to market</strong> (direct, channel, OEM or ${G('h2h_attach', 'server attach')}), and an <strong>AI architecture</strong> (which decides whether it can keep the AI workload or must cede it to a specialist). Their real weapons are commercial: installed base, channel, bundling with servers and networking, and captive financing that competes with Evergreen//One.</p><p>Each answers the AI problem in up to four ways: <strong>build</strong> (Dell Lightning FS, NetApp AFX and Novus, HPE X10000), <strong>partner</strong> (HPE with VAST, Hitachi with Hammerspace), <strong>acquire</strong> (NetApp: DataPelago, PEAK:AIO) and <strong>certify</strong> through NVIDIA programmes. All except Huawei were named NVIDIA STX co-design partners in March 2026.</p>`,
      `<p>AI 存储的讨论集中在 VAST、WEKA 和 DDN 身上，但 Everpure 的大部分收入是从传统厂商手中赢来或输给传统厂商的，也就是 Pure Storage 用十年时间取代其阵列的那些厂商。可以把每家传统厂商看作三项资产的组合：<strong>装机基础</strong>（决定更新换代时点和转换成本）、<strong>市场通路</strong>（直销、渠道、OEM 或${G('h2h_attach', '服务器附带销售')}），以及 <strong>AI 架构</strong>（决定它能否留住 AI 负载，还是必须让给专业厂商）。它们真正的武器在商业层面：装机基础、渠道、与服务器和网络捆绑，以及与 Evergreen//One 竞争的自有融资。</p><p>每家最多用四种方式应对 AI 问题：<strong>自建</strong>（Dell Lightning FS、NetApp AFX 与 Novus、HPE X10000）、<strong>合作</strong>（HPE 与 VAST、Hitachi 与 Hammerspace）、<strong>收购</strong>（NetApp：DataPelago、PEAK:AIO），以及通过 NVIDIA 计划<strong>认证</strong>。除 Huawei 外，其余各家均在 2026 年 3 月入选 NVIDIA STX 协同设计合作伙伴。</p>`) +
      UI.callout('bridge',
        `<p>Incumbents resemble integrated device makers when fabless-plus-foundry took off: their fabs (installed base, field sales) stay valuable, but their process (architecture) trails the specialist, so they license IP or partner while protecting legacy margin.</p>`,
        `<p>传统厂商很像无晶圆厂加代工模式兴起时的 IDM：它们的“晶圆厂”（装机基础、现场销售）依然有价值，但“工艺”（架构）落后于专业厂商，于是它们一边授权 IP 或寻求合作，一边守护原有利润。</p>`) +
      `<div id="${SID}-tabs"></div>` +
      `<h3>${T('What the revenue numbers do and don’t say', '收入数字能说明什么、不能说明什么')}</h3>` +
      TB(`<p>Only four companies disclose a storage-relevant line, and each defines it differently. The chart aligns them on the fiscal quarter ending on or around 31 October 2026 and sets them beside IDC’s 3Q26 (July–September) external-storage revenue for the same vendors.</p>`,
        `<p>只有四家公司披露了与存储相关的收入线，且各自口径不同。下图将它们统一对齐到截至 2026 年 10 月 31 日前后的财季，并与 IDC 统计的同一批厂商 3Q26（7–9 月）外置存储收入并列比较。</p>`) +
      `<div class="figure">${revChart}</div>` +
      UI.callout('caution',
        `<p><strong>Never mix the two in one ratio.</strong> Dell’s line is ISG storage net revenue, including attached services and data-protection appliances; NetApp’s is total company revenue, public cloud services included; Everpure’s is total revenue, including about $0.5B of subscription services; HPE’s is the storage line inside Cloud &amp; AI (its year-earlier value is derived from reported growth). IDC counts external systems only, so company lines run roughly 1.5–2x IDC’s figures. IDC puts Huawei at $1.17B for the quarter, level with NetApp’s $1.19B of external systems. Use IDC for share and filings for growth and margin.</p>`,
        `<p><strong>切勿把两种口径混在一个比率里。</strong>Dell 的数字是 ISG 存储净收入，含附带服务和数据保护设备；NetApp 的是公司总收入，含公有云服务；Everpure 的是公司总收入，含约 $0.5B 订阅服务；HPE 的是 Cloud &amp; AI 板块中的存储收入线（其上年同期值由公布的增速推算）。IDC 只统计外置系统，因此公司口径约为 IDC 数字的 1.5–2 倍。IDC 统计 Huawei 该季度为 $1.17B，与 NetApp 的 $1.19B 外置系统收入不相上下。份额请用 IDC 数据，增速和利润率请用财报数据。</p>`) +
      UI.callout('takeaway',
        `<p>Threat to Everpure, roughly: <strong>Dell &gt; NetApp &gt; HPE &gt; Huawei (outside the US) &gt; IBM &gt; Hitachi</strong> ${UI.claim('judgment')}. Dell wins on bundling, NetApp on unified file and installed base, the rest in niches. Incumbents mostly win on the commercial bundle; Everpure mostly wins on architecture and operating model.</p>`,
        `<p>对 Everpure 的威胁排序大致为：<strong>Dell &gt; NetApp &gt; HPE &gt; Huawei（美国以外）&gt; IBM &gt; Hitachi</strong> ${UI.claim('judgment')}。Dell 胜在捆绑销售，NetApp 胜在统一文件存储和装机基础，其余厂商则在细分领域取胜。传统厂商主要靠商业捆绑取胜；Everpure 主要靠架构和运营模式取胜。</p>`);
  }

  // ================================================================ subsection 4: market
  function marketHTML() {
    const shareChart = Charts.bar({
      horizontal: true, labelWidth: 190,
      title: { en: 'IDC external enterprise storage, vendor share of revenue (%), with 3Q26 YoY revenue growth', zh: 'IDC 外置企业存储：厂商收入份额（%），括号内为 3Q26 收入同比增速' },
      categories: [{ en: 'Dell (+48.9%)', zh: 'Dell（+48.9%）' }, { en: 'NetApp (+58.2%)', zh: 'NetApp（+58.2%）' }, { en: 'Huawei (+23.0%)', zh: 'Huawei（+23.0%）' },
        { en: 'Everpure (+54.6%)', zh: 'Everpure（+54.6%）' }, { en: 'HPE (+59.2%)', zh: 'HPE（+59.2%）' }, { en: 'IBM (+85.0%)', zh: 'IBM（+85.0%）' }, { en: 'Others (+23.6%)', zh: '其他（+23.6%）' }],
      series: [
        { name: { en: '3Q25 (IDC)', zh: '3Q25（IDC）' }, values: [22.4, 9.3, 11.8, 7.9, 5.6, 4.8, 38.2], color: 'var(--line-2)' },
        { name: { en: '3Q26 (IDC)', zh: '3Q26（IDC）' }, values: [23.9, 10.5, 10.4, 8.8, 6.3, 6.3, 33.7], color: 'var(--accent)' },
      ],
      fmt: v => v.toFixed(1) + '%',
    });
    const sizeChart = Charts.bar({
      title: { en: 'IDC external enterprise storage revenue by quarter, US$B (* derived from IDC growth rates or shares)', zh: 'IDC 外置企业存储收入（按季度，US$B；* 为由 IDC 增速或份额推算）' },
      categories: ['3Q24', '4Q24*', '1Q25*', '2Q25*', '3Q25', '4Q25', '1Q26', '2Q26', '3Q26'],
      series: [{ name: { en: 'Revenue', zh: '收入' }, values: [7.81, 9.16, 7.52, 7.74, 8.08, 9.7, 9.23, 10.34, 11.29], color: C.exa }],
      fmt: v => String(+v.toFixed(2)), unit: 'US$B', max: 12, height: 230,
    });
    return TB(
      `<p>When someone says “the storage market”, they usually mean the ${G('h2h_ess', 'IDC external storage tracker')}: branded arrays sold by OEMs to enterprises, measured as vendor revenue. It was <strong>US$33.0B in calendar 2025 (+3.9%)</strong> and <strong>US$11.29B in 3Q26 (+39.8%)</strong>. Share is fragmented and moves slowly: Dell 23.9%, NetApp 10.5% and Huawei 10.4% (tied for second), Everpure 8.8%, HPE and IBM 6.3% each (tied for fifth), and about a third with everyone else.</p>`,
      `<p>人们说“存储市场”时，通常指的是 ${G('h2h_ess', 'IDC 外置存储追踪数据')}：由 OEM 销售给企业的品牌阵列，以厂商收入计。它在 <strong>2025 自然年为 US$33.0B（+3.9%）</strong>，<strong>3Q26 为 US$11.29B（+39.8%）</strong>。份额分散且变化缓慢：Dell 23.9%，NetApp 10.5% 与 Huawei 10.4%（并列第二），Everpure 8.8%，HPE 与 IBM 各 6.3%（并列第五），约三分之一属于其他厂商。</p>`) +
      `<div class="figure">${shareChart}</div>` +
      TB(`<p>Most of the big names took share from Huawei and the long tail in 3Q26. Dell added about US$0.89B of revenue over the year and Everpure about US$0.35B, rising from 7.9% to 8.8%. Everpure outgrew the market (+54.6% against +39.8%) but was not the fastest: IBM (+85.0%), HPE (+59.2%) and NetApp (+58.2%) all grew faster. IDC also says some buyers pulled purchases forward to beat price rises, which borrows from later quarters. Quarters are seasonal too (Q4 budgets, a weak Chinese Q1), so compare four-quarter totals.</p>`,
        `<p>3Q26，多数头部厂商从 Huawei 和长尾厂商手中拿走了份额。Dell 的收入同比增加约 US$0.89B，Everpure 约 US$0.35B，份额从 7.9% 升至 8.8%。Everpure 的增速高于市场（+54.6% 对 +39.8%），但并不是最快的：IBM（+85.0%）、HPE（+59.2%）和 NetApp（+58.2%）都更快。IDC 还指出，一些买家为赶在涨价前下单而提前采购，这等于预支了后续季度的需求。各季度还有季节性（第四季度预算、中国第一季度偏弱），因此应比较四个季度的合计。</p>`) +
      `<div class="figure">${sizeChart}</div>` +
      UI.callout('example',
        `<p><strong>Price, not units.</strong> Revenue growth = (1 + price-per-TB change) × (1 + capacity change) − 1. With 3Q26 revenue up 39.8%: if capacity shipped fell 10%, price per TB rose about <strong>55%</strong>; flat capacity means <strong>+40%</strong>; +10% capacity means +27%; and a normal pre-2026 year (+25%) would imply only +12%, which would need a historic demand surge. IDC said of 2Q26 that customers paid more for <em>less</em> capacity (no 3Q26 capacity figure was found), so most of the growth looks like price. Growth rates will compress mechanically once NAND contract prices plateau, and TrendForce now expects them to start falling in 1Q27.</p>`,
        `<p><strong>是价格，不是出货量。</strong>收入增速 = (1 + 每 TB 价格变化) × (1 + 容量变化) − 1。3Q26 收入增长 39.8%：若出货容量下降 10%，每 TB 价格约上涨 <strong>55%</strong>；容量持平则为 <strong>+40%</strong>；容量 +10% 则为 +27%；而按 2026 年以前的正常年份（+25%）计算，价格只需 +12%，但那需要一次历史性的需求激增。IDC 谈到 2Q26 时称，客户花了更多的钱却买到<em>更少</em>的容量（未找到 3Q26 的容量数据），因此增长看来大部分来自价格。一旦 NAND 合约价格趋于平稳，增速就会机械性地回落；而 TrendForce 现在预计合约价从 1Q27 开始下跌。</p>`) +
      UI.acc({ en: 'Go a bit deeper: four different “storage markets”', zh: '再深入一点：四种不同的“存储市场”' },
        UI.table([{ en: 'Market', zh: '市场' }, { en: 'What it counts', zh: '统计范围' }, { en: 'Size signal', zh: '规模信号' }], [
          [{ en: 'External enterprise storage (IDC)', zh: '外置企业存储（IDC）' }, { en: 'Branded arrays sold by OEMs into enterprise and public-sector datacentres', zh: 'OEM 销售给企业和公共部门数据中心的品牌阵列' }, { en: 'US$33.0B in 2025, +3.9%', zh: '2025 年 US$33.0B，+3.9%' }],
          [{ en: 'Total enterprise storage', zh: '企业存储总量' }, { en: 'Adds server-based storage and ODM direct (systems ODMs build to a hyperscaler’s design)', zh: '加上基于服务器的存储和 ODM 直销（ODM 按超大规模云厂商设计制造的系统）' }, { en: 'ODM direct was US$3.9B a quarter, 27.7% of the total, in 3Q18; IDC no longer publicises the total', zh: '3Q18 时 ODM 直销已达每季度 US$3.9B、占总量 27.7%；IDC 已不再公开总量' }],
          [{ en: 'Cloud storage services', zh: '云存储服务' }, { en: 'S3, Azure Blob, Google Cloud Storage: rented, not bought', zh: 'S3、Azure Blob、Google Cloud Storage：租用而非购买' }, { en: 'In cloud-provider revenue; big-four hyperscaler capex ~US$725B guided for 2026', zh: '计入云厂商收入；四大超大规模云厂商 2026 年资本支出指引约 US$725B' }],
          [{ en: 'Media', zh: '介质' }, { en: 'The SSDs and HDDs themselves', zh: 'SSD 和 HDD 本身' }, { en: 'Top-five enterprise SSD vendors ~US$37.6B in 2Q26: 3.6× the external array market', zh: '2Q26 前五大企业级 SSD 厂商约 US$37.6B：是外置阵列市场的 3.6 倍' }],
        ]) +
        UI.callout('bridge',
          `<p>Hyperscaler storage works like a captive fabless model: the hyperscaler does the design (software), the ODM is the foundry and NAND makers sell the wafers. An array vendor captures margin only by licensing something the hyperscaler cannot build cheaply, which is how Everpure’s second top-five hyperscaler deal is structured: software and non-NAND parts, with the hyperscaler buying the NAND and revenue starting in FY28.</p>`,
          `<p>超大规模云厂商的存储类似一种自有无晶圆厂模式：超大规模云厂商负责设计（软件），ODM 相当于晶圆代工厂，NAND 厂商出售晶圆。阵列厂商只有在授权超大规模云厂商难以低成本自建的东西时才能获取利润，Everpure 与第二家前五大超大规模云厂商的交易正是这样设计的：提供软件和非 NAND 部件，NAND 由超大规模云厂商自购，收入从 FY28 开始确认。</p>`)) +
      `<h3>${T('Sizing AI storage: a labelled triangulation', 'AI 存储规模测算：一次标注清楚的三角测算')}</h3>` +
      TB(`<p>No analyst firm publicly publishes a measured, vendor-addressable AI-storage market. The big “AI storage” figures come from market-research firms that count any storage with AI features, so a strategy team has to triangulate ${UI.claim('estimate')}:</p>`,
        `<p>没有任何分析机构公开发布经实测、厂商可争取的 AI 存储市场规模。那些大数字的“AI 存储”报告来自把任何带 AI 功能的存储都计算在内的市场研究公司，因此战略团队必须自行三角测算 ${UI.claim('estimate')}：</p>`) +
      UI.table([{ en: 'Method', zh: '方法' }, { en: 'Arithmetic (atlas assumptions in italics)', zh: '算法（本图谱的假设以斜体标注）' }, { en: '2026 AI-storage spend', zh: '2026 年 AI 存储支出' }], [
        [{ en: 'Run-rate', zh: '年化运行率' }, { en: 'IDC AI Infrastructure Tracker: storage US$2.2B in 1Q26 (2.4% of US$89.7B) × 4', zh: 'IDC AI 基础设施追踪数据：1Q26 存储 US$2.2B（占 US$89.7B 的 2.4%）× 4' }, '≈ US$9B'],
        [{ en: 'Top-down, measured share', zh: '自上而下，实测占比' }, { en: 'IDC 2026 AI-infrastructure forecast US$497B × 2.4% <em>(an extrapolation: IDC gives no storage share for the forecast)</em>', zh: 'IDC 2026 年 AI 基础设施预测 US$497B × 2.4% <em>（外推：IDC 未给出预测中的存储占比）</em>' }, '≈ US$12B'],
        [{ en: 'Top-down, upper bound', zh: '自上而下，上限' }, { en: 'US$497B × <em>5%, a plausible upper bound for data-heavy training clusters</em>', zh: 'US$497B × <em>5%，对数据密集型训练集群而言是合理上限</em>' }, '≈ US$25B'],
        [{ en: 'Vendor-addressable', zh: '厂商可争取部分' }, { en: '<em>Assume half is hyperscaler self-build that no vendor can address</em>', zh: '<em>假设其中一半是任何厂商都无法触及的超大规模云厂商自建</em>' }, '≈ US$5–12B'],
        [{ en: 'Bottom-up floor', zh: '自下而上的下限' }, { en: 'VAST >US$0.5B committed ARR at the end of its last fiscal year (company-stated) + DDN ~US$1B 2026 revenue (reported by press) + WEKA US$0.10–0.15B ARR (estimate). Different, unaudited metrics: an order of magnitude, not a sum', zh: 'VAST 上一财年末已承诺 ARR >US$0.5B（公司自述）+ DDN 2026 年收入约 US$1B（媒体报道）+ WEKA ARR US$0.10–0.15B（估算）。指标各不相同且未经审计：只代表数量级，不是加总' }, '≈ US$1.6–1.7B'],
      ]) +
      TB(`<p>In a vendor-addressable pool of US$5–12B, ten points of share is worth US$0.5–1.2B a year, which helps explain specialist valuations that price in share not yet won. The number to watch is IDC’s 2.4%: if inference and KV-cache tiers push it toward 4–5%, the AI-storage pool doubles at the same compute spend.</p>`,
        `<p>在 US$5–12B 的厂商可争取资金池中，10 个百分点的份额每年价值 US$0.5–1.2B，这有助于解释为何专业厂商的估值已经计入了尚未赢得的份额。值得关注的数字是 IDC 的 2.4%：如果推理和 KV 缓存层把它推向 4–5%，在算力支出不变的情况下，AI 存储资金池就会翻倍。</p>`) +
      UI.callout('caution',
        `<p><strong>Don’t say this:</strong></p><ul><li>“The storage market grew 40%.” External array <em>revenue</em> grew 39.8% in 3Q26, mostly on price and partly on orders pulled forward.</li><li>“Everpure has 9% of the storage market.” It has 8.8% of IDC external storage in one quarter; of total storage spend including hyperscalers and cloud, far less.</li><li>“AI storage is a US$100B+ market.” Such figures are low-confidence and broadly defined (for example, “AI-powered storage” at US$30.6B → US$118.4B, 2024–2030); IDC measures storage at 2.4% of AI infrastructure.</li><li>“Gartner ranks Everpure #1.” It is highest on both axes of the 2026 Magic Quadrant: an assessment, not share.</li></ul>`,
        `<p><strong>不要这样说：</strong></p><ul><li>“存储市场增长了 40%。”3Q26 增长 39.8% 的是外置阵列<em>收入</em>，主要来自价格，部分来自提前采购。</li><li>“Everpure 拥有 9% 的存储市场。”它在一个季度里占 IDC 外置存储的 8.8%；若计入超大规模云厂商和云在内的全部存储支出，份额要小得多。</li><li>“AI 存储是一个 US$100B+ 的市场。”这类数字可信度低、定义宽泛（例如“AI 驱动的存储”2024–2030 年从 US$30.6B 增至 US$118.4B）；IDC 测得的存储仅占 AI 基础设施的 2.4%。</li><li>“Gartner 把 Everpure 排第一。”它在 2026 年魔力象限的两个维度上都最高：这是评估，而非份额。</li></ul>`) +
      `<h3>${T('The other challengers', '其他挑战者')}</h3>` +
      TB(`<p>Beyond VAST, WEKA, DDN and the incumbents, pressure on Everpure’s margin comes from layers it does not control: the namespace above the array, software on commodity servers, the VMware-exit platform, and the hyperscalers’ own storage.</p>`,
        `<p>除 VAST、WEKA、DDN 和传统厂商之外，Everpure 的利润压力还来自它无法掌控的层级：阵列之上的命名空间、通用服务器上的软件、VMware 迁出带来的平台之争，以及超大规模云厂商自己的存储。</p>`) +
      UI.table([{ en: 'Player', zh: '厂商' }, { en: 'What it is / layer it attacks', zh: '是什么 / 攻击哪一层' }, { en: 'Proof point', zh: '佐证' }, { en: 'Threat to Everpure (atlas judgment)', zh: '对 Everpure 的威胁（本图谱判断）' }], [
        [{ en: 'Hyperscaler-native (AWS, Azure, Google)', zh: '超大规模云原生（AWS、Azure、Google）' }, { en: 'Proprietary object, block and file services, plus partner-built file services (e.g., Managed Lustre on EXAScaler)', zh: '专有的对象、块和文件服务，外加合作伙伴构建的文件服务（如基于 EXAScaler 的 Managed Lustre）' }, { en: 'S3 holds >500 trillion objects; Azure Managed Lustre posted 642.2 GiB/s checkpoint write in MLPerf v3.0, the first hyperscale cloud entry', zh: 'S3 存储超过 500 万亿个对象；Azure Managed Lustre 在 MLPerf v3.0 中取得 642.2 GiB/s 检查点写入，是首个参赛的超大规模云服务' }, { en: '<strong>High.</strong> Substitutes for the whole stack for cloud-born data; Everpure can partner (Azure Native) or win repatriation', zh: '<strong>高。</strong>对云上产生的数据替代整个技术栈；Everpure 只能合作（Azure Native）或赢得数据回迁' }],
        [{ en: 'Hammerspace', zh: 'Hammerspace' }, { en: 'pNFS Flex Files global namespace above everyone’s storage; “Tier 0” pools GPU-server NVMe', zh: '位于所有存储之上的 pNFS Flex Files 全局命名空间；“Tier 0”汇集 GPU 服务器内的 NVMe' }, { en: 'Meta’s GenAI clusters; US$100M Series B at >US$500M valuation (reported by press); wider Hitachi Vantara partnership (December 2026)', zh: 'Meta 的 GenAI 集群；US$100M B 轮融资，估值 >US$500M（媒体报道）；与 Hitachi Vantara 扩大合作（2026 年 12 月）' }, { en: '<strong>Medium-high.</strong> Commoditises the arrays beneath it, yet can also run over FlashBlade', zh: '<strong>中高。</strong>会让其下方的阵列商品化，但也可以运行在 FlashBlade 之上' }],
        [{ en: 'Nutanix', zh: 'Nutanix' }, { en: 'HCI platform (AHV) plus external arrays; Nutanix Unified Storage', zh: 'HCI 平台（AHV）加外部阵列；Nutanix Unified Storage' }, { en: 'ARR US$2.55B (+16%, FY26); AHV supports FlashArray over NVMe/TCP since May 2025', zh: 'ARR US$2.55B（FY26，+16%）；自 2025 年 5 月起 AHV 支持通过 NVMe/TCP 连接 FlashArray' }, { en: '<strong>Medium.</strong> Wins VMware-exit platform budgets, but is also a FlashArray channel', zh: '<strong>中。</strong>赢得 VMware 迁出的平台预算，但同时也是 FlashArray 的渠道' }],
        [{ en: 'MinIO (AIStor)', zh: 'MinIO（AIStor）' }, { en: 'S3 object store; community repository archived April 2026, users pushed to paid AIStor', zh: 'S3 对象存储；社区版代码库于 2026 年 4 月归档，用户被推向付费的 AIStor' }, { en: 'US$103M at US$1B (2022, company-stated); AIStor is an NVIDIA STX partner', zh: '以 US$1B 估值融资 US$103M（2022 年，公司自述）；AIStor 是 NVIDIA STX 合作伙伴' }, { en: '<strong>Medium-low.</strong> The licensing fallout opens doors for FlashBlade S3', zh: '<strong>中低。</strong>许可变更的余波为 FlashBlade S3 创造了机会' }],
        [{ en: 'Cloudian', zh: 'Cloudian' }, { en: 'S3-native object storage for regulated on-premises buyers', zh: '面向受监管本地部署买方的 S3 原生对象存储' }, { en: '~US$256M raised (company-stated); NVIDIA-Certified (Foundation) in March 2026', zh: '累计融资约 US$256M（公司自述）；2026 年 3 月获 NVIDIA-Certified（Foundation 级）认证' }, { en: '<strong>Low-medium.</strong> A strong on-premises S3 niche', zh: '<strong>低中。</strong>在本地部署 S3 细分市场实力较强' }],
        [{ en: 'Qumulo', zh: 'Qumulo' }, { en: 'Scale-out NAS, now software; Azure Native Qumulo sold and billed inside Azure', zh: '横向扩展 NAS，现以软件形式销售；Azure Native Qumulo 在 Azure 内销售和计费' }, { en: 'Last disclosed priced round US$1.2B, 2020 (company-stated)', zh: '最近一次披露的定价融资：2020 年，US$1.2B（公司自述）' }, { en: '<strong>Low-medium.</strong> Competes with FlashBlade file in the mid-range', zh: '<strong>低中。</strong>在中端市场与 FlashBlade 文件存储竞争' }],
      ]) +
      UI.callout('why',
        `<p>Everpure’s fastest-growing lines sit partly or wholly <em>outside</em> the tracker that ranks it fourth: hyperscaler DirectFlash design wins (Meta, plus a second, unnamed top-five hyperscaler signed on 10 August 2026) and AI-factory storage for neoclouds. Whether IDC counts the hyperscaler licence deals at all is unclear. Tracker share therefore understates Everpure’s exposure to where storage dollars are growing. Among the other challengers, threat follows layer, not size: whoever owns the namespace or the cloud account matters more than another box vendor. Hammerspace over FlashBlade is the open partner-or-threat decision.</p>`,
        `<p>Everpure 增长最快的业务线部分或全部位于把它排在第四位的那份追踪数据<em>之外</em>：超大规模云厂商的 DirectFlash 设计导入（Meta，以及 2026 年 8 月 10 日签约的第二家未具名前五大超大规模云厂商）和面向新兴 GPU 云的 AI 工厂存储。IDC 是否统计这些超大规模授权交易尚不清楚。因此，追踪数据中的份额低估了 Everpure 在存储支出增长领域的敞口。在其他挑战者中，威胁大小取决于所处层级而非规模：掌握命名空间或云账户的一方，比又一家卖盒子的厂商更重要。Hammerspace 运行在 FlashBlade 之上，究竟是合作伙伴还是威胁，仍是一个悬而未决的选择。</p>`);
  }

  // ================================================================ subsection 5: NAND cycle (data/ch48_nand_price.csv, TrendForce forecast midpoints; 4Q26 blended = the November 2026 cut, 1Q27 = first forecast decline)
  const NAND_Q = ['1Q23', '2Q23', '3Q23', '4Q23', '1Q24', '2Q24', '3Q24', '4Q24', '1Q25', '2Q25', '3Q25', '4Q25', '1Q26', '2Q26', '3Q26', '4Q26', '1Q27'];
  // latest published range per quarter (low, high), null = no figure published
  const NAND_BLEND = [[-15, -10], [-10, -5], [-8, -3], [8, 13], [15, 20], [13, 18], [5, 10], [-8, -3], [-15, -10], null, [5, 10], [20, 25], [55, 60], [70, 75], [10, 15], [8, 13], [-5, 0]];
  const NAND_ESSD = [[-18, -13], null, null, [5, 10], null, [20, 25], [15, 15], [0, 5], null, [0, 0], [5, 10], [25, 25], [53, 58], null, null, [23, 28], null];
  const mid = r => (r ? (r[0] + r[1]) / 2 : NaN);

  function nandHTML() {
    const blend = NAND_BLEND.map(mid), essd = NAND_ESSD.map(mid);
    let level = 100; const index = blend.map(v => { if (isFinite(v)) level *= 1 + v / 100; return level; });
    const pct = v => (v > 0 ? '+' : '') + Fmt.num(v, 0) + '%';
    const qoq = Charts.line({
      title: { en: 'TrendForce NAND contract-price forecasts, quarter on quarter (midpoint of each published range)', zh: 'TrendForce NAND 合约价预测，环比（取每个已发布区间的中点）' },
      x: NAND_Q, min: -25, max: 75, fmt: pct, height: 260,
      series: [
        { name: { en: 'Blended NAND', zh: '综合 NAND' }, values: blend, color: 'var(--accent)' },
        { name: { en: 'Enterprise SSD (dots only: quarters with a published figure)', zh: '企业级 SSD（仅标点：有发布数据的季度）' }, values: essd, color: 'var(--accent-2)', dashed: true },
      ],
    })
      // enterprise SSD has gaps: drop its connecting line and enlarge its dots so no trend is implied between published quarters
      .replace(/<polyline fill="none" stroke="var\(--accent-2\)"[^>]*\/>/, '')
      .replace(/r="3" fill="var\(--accent-2\)"/g, 'r="4.5" fill="var(--accent-2)"');
    const idx = Charts.line({
      title: { en: 'Compounded blended-NAND index, end-4Q22 = 100 (2Q25 held flat): atlas arithmetic on forecast midpoints', zh: '综合 NAND 复合指数，2022 年第四季度末 = 100（2Q25 持平处理）：本图谱基于预测中点的计算' },
      x: NAND_Q, min: 0, max: 500, fmt: v => Fmt.num(v, 0), height: 220,
      series: [{ name: { en: 'Index', zh: '指数' }, values: index, color: C.exa }],
    });
    return TB(
      `<p><strong>The cycle.</strong> NAND is an oligopoly: five companies take about 86% of revenue, and top-five revenue hit $86.25B in 3Q26, up 25% in a quarter after +77% in 2Q26. 2026 is a supply-side super-cycle. AI pulled enterprise SSD bits to about 48% of NAND shipments; suppliers scarred by the 2022–23 bust added wafers slowly, with meaningful new capacity not expected before late 2027–28; the nearline HDD shortage (lead times beyond 52 weeks) spilled demand into QLC; and supply moved into multi-year ${G('h2h_lta', 'LTAs')} with prepayments, floors and ceilings.</p><p><strong>The prices.</strong> TrendForce’s quarterly forecasts went from declines through 3Q23 to <strong>+57.5% in 1Q26</strong> (midpoint, revised up from +35.5%) and <strong>+72.5% in 2Q26</strong> (both reported via secondary coverage of TrendForce, not confirmed against the original releases), then a slowing +12.5% in 3Q26. Compounded, contract prices end 2026 at roughly <strong>4.4×</strong> their mid-2025 level, the same order as the Everpure CEO’s April 2026 letter: input costs for many components up 300–900% since mid-2025. These are forecasts, not realised prices: most were revised up, the latest one down.</p><p><strong>The turn, and the argument about it.</strong> On 19 November 2026 TrendForce cut its 4Q26 blended forecast to +8–13% (from +15–20%) and called for <strong>0 to −5% in 1Q27, with every category falling from 2Q27</strong>. Its reason: Chinese cloud providers cut 2027 enterprise-SSD orders by more than US providers added. Spot prices had already dropped more than 20%. Others disagree. Micron expects NAND to be as tight in 2027 as in 2026, Kioxia says its 2027 output is sold out, IDC sees prices peaking in 2027 with no real relief before 2028, and HPE expects constraints to at least the second half of 2028. Note who is speaking (two sellers, one buyer), and that TrendForce’s call is for blended NAND, not enterprise SSDs alone. Treat the question as open.</p>`,
      `<p><strong>周期。</strong>NAND 是寡头市场：五家公司拿走约 86% 的收入，3Q26 前五大厂商收入达 $86.25B，在 2Q26 单季增长 77% 之后又环比增长 25%。2026 年是一轮供给侧超级周期。AI 把企业级 SSD 的位元占比拉高到 NAND 出货的约 48%；经历过 2022–23 年行业崩盘的供应商扩产谨慎，有意义的新产能预计要到 2027 年末至 2028 年才会到来；近线 HDD 短缺（交货周期超过 52 周）把需求溢出到 QLC；供应也转向附带预付款、价格下限与上限的多年期${G('h2h_lta', '长期协议')}。</p><p><strong>价格。</strong>TrendForce 的季度预测从 3Q23 之前的下跌，转为 <strong>1Q26 的 +57.5%</strong>（中点，由 +35.5% 上调）和 <strong>2Q26 的 +72.5%</strong>（两者均来自对 TrendForce 的二手报道，尚未与原始发布核对），随后在 3Q26 放缓至 +12.5%。复合计算，2026 年末的合约价约为 2025 年年中水平的 <strong>4.4 倍</strong>，与 Everpure CEO 2026 年 4 月的信件处于同一量级：许多元器件的投入成本自 2025 年年中以来上涨了 300–900%。这些是预测而非实际成交价：多数曾被上调，最近一次则是下调。</p><p><strong>拐点，以及围绕它的争论。</strong>2026 年 11 月 19 日，TrendForce 把 4Q26 综合 NAND 预测从 +15–20% 下调至 +8–13%，并预计 <strong>1Q27 环比变动为 0 至 −5%，且从 2Q27 起所有品类都将下跌</strong>。理由是：中国云厂商削减的 2027 年企业级 SSD 订单，多于美国云厂商增加的订单。现货价格此前已下跌超过 20%。其他人并不认同：Micron 预计 2027 年 NAND 与 2026 年一样紧张；Kioxia 称其 2027 年产量已售罄；IDC 认为价格将在 2027 年见顶，2028 年之前不会有实质性缓解；HPE 预计供应紧张至少持续到 2028 年下半年。要注意说话者的立场（两家卖方、一家买方），也要注意 TrendForce 的判断针对综合 NAND，而不只是企业级 SSD。这个问题应视为尚无定论。</p>`) +
      `<div class="figure"><div style="margin-bottom:18px">${qoq}</div>${idx}</div>` +
      UI.src({ en: 'Data: atlas ch48_nand_price.csv (TrendForce releases and syndicated coverage). No blended figure was published for 2Q25, so the blue line bridges it. The revised 4Q25 and 1Q26 figures and the 2Q26 figure come from secondary reports of TrendForce and are not confirmed against the original releases; the 3Q24 enterprise SSD point is an approximate realised ASP and the 4Q25 enterprise SSD point is a lower bound (“more than 25%”). The 4Q26 enterprise SSD point (+23–28%) dates from September 2026, before TrendForce’s November cut to its blended forecast.', zh: '数据：图谱 ch48_nand_price.csv（TrendForce 发布及转载报道）。2Q25 没有发布综合 NAND 数据，蓝线直接跨过该季度。4Q25 和 1Q26 的上调值以及 2Q26 数据来自对 TrendForce 的二手报道，尚未与原始发布核对；3Q24 企业级 SSD 数据点为近似的实际平均售价，4Q25 企业级 SSD 数据点为下限（“超过 25%”）。4Q26 企业级 SSD 数据点（+23–28%）发布于 2026 年 9 月，早于 TrendForce 11 月对综合预测的下调。' }) +
      UI.callout('bridge',
        `<p>This is the DRAM playbook seen from downstream: a handful of IDMs, each node a capex cliff, so wafer starts are the swing factor. The difference in 2026 is that much of the supply was sold forward under multi-year contracts, which smooths prices for contracted buyers and makes spot supply choppier for everyone else.</p>`,
        `<p>这是从下游视角看到的 DRAM 剧本：少数几家 IDM，每代工艺节点都是一道资本支出悬崖，因此晶圆投片量是摇摆因素。2026 年的不同之处在于，大量供应已通过多年期合同提前售出，这让签约买方的价格更平稳，而其他人面对的现货供应则更加起伏。</p>`) +
      `<h3>${T('What the surge does to array vendors vs software-only vendors', '涨价对阵列厂商和纯软件厂商的不同影响')}</h3>` +
      TB(`<p>Array vendors feel the cycle as a ${G('h2h_lag', 'lag')}. Costs reprice quarterly; price lists and contracts reprice more slowly. So product gross margin dips then recovers, revenue inflates, and cash goes into inventory and components. Everpure raised prices on 9 February 2026; its non-GAAP product gross margin went from 67.3% in Q4 FY26 to 65.5% in Q1 FY27, 66.2% in Q2 and back to 67.3% in Q3, when product revenue grew 77%. Then, from the start of Q4 FY27, it cut average prices on most models, which it credits to value engineering and better data reduction. NetApp, which buys finished SSDs, shows the lag more starkly.</p>`,
        `<p>阵列厂商感受到的周期是${G('h2h_lag', '滞后')}的。成本按季度重新定价，价目表和合同的重新定价则更慢。于是产品毛利率先降后升，收入被推高，现金被投入存货和元器件。Everpure 于 2026 年 2 月 9 日提价；其非 GAAP 产品毛利率从 Q4 FY26 的 67.3% 降至 Q1 FY27 的 65.5%，Q2 回升至 66.2%，Q3 重回 67.3%，当季产品收入增长 77%。随后，从 Q4 FY27 开始，它下调了多数型号的平均价格，并将其归因于价值工程和更好的数据缩减。采购成品 SSD 的 NetApp 则更明显地体现了这种滞后。</p>`) +
      UI.table([{ en: 'Vendor model', zh: '厂商模式' }, { en: 'What it buys', zh: '采购什么' }, { en: 'Who carries NAND price risk', zh: '谁承担 NAND 价格风险' }, { en: '2026 evidence', zh: '2026 年证据' }], [
        [{ en: 'Everpure arrays', zh: 'Everpure 阵列' }, { en: 'Raw NAND (Micron, Kioxia) → its own DirectFlash modules', zh: '原始 NAND（Micron、Kioxia）→ 自有 DirectFlash 模块' }, 'Everpure', { en: '~70% average price rise, then cuts on most models from Q4 FY27; product GM 65.5–67.3% (non-GAAP); FCF −$238M in Q2 FY27, +$265M in Q3', zh: '平均提价约 70%，随后从 Q4 FY27 起下调多数型号价格；产品毛利率 65.5–67.3%（非 GAAP）；自由现金流 Q2 FY27 为 −$238M，Q3 为 +$265M' }],
        [{ en: 'Everpure Evergreen//One', zh: 'Everpure Evergreen//One' }, { en: 'The same NAND, owned by Everpure', zh: '同样的 NAND，由 Everpure 持有' }, { en: 'Everpure, at a fixed $/TB', zh: 'Everpure，按固定 $/TB' }, { en: 'Subscription GM 72.6% in Q3 FY27, down from 75.6% in Q1 (non-GAAP)', zh: 'Q3 FY27 订阅毛利率 72.6%，低于 Q1 的 75.6%（非 GAAP）' }],
        [{ en: 'Everpure hyperscale licence', zh: 'Everpure 超大规模授权' }, { en: 'Nothing: the customer buys the NAND', zh: '不采购：NAND 由客户购买' }, { en: 'The hyperscaler', zh: '超大规模云厂商' }, { en: 'No NAND procured; 75–85% gross margin (company-stated)', zh: '不采购 NAND；毛利率 75–85%（公司自述）' }],
        [{ en: 'NetApp, Dell, HPE arrays', zh: 'NetApp、Dell、HPE 阵列' }, { en: 'Finished SSDs from NAND makers', zh: '从 NAND 厂商采购成品 SSD' }, { en: 'The vendor, after the SSD maker takes its margin', zh: '厂商自身，且 SSD 厂商先赚取了自身利润' }, { en: 'NetApp product GM 54.6% (July quarter), company GAAP GM 66% vs 72% (October quarter); Dell repriced ISG and shortened quote validity', zh: 'NetApp 产品毛利率 54.6%（截至 7 月的季度），公司 GAAP 毛利率从 72% 降至 66%（截至 10 月的季度）；Dell 对 ISG 重新定价并缩短报价有效期' }],
        [{ en: 'Software-only (VAST, WEKA)', zh: '纯软件（VAST、WEKA）' }, { en: 'No media; hardware partners or the customer buy it', zh: '不采购介质；由硬件合作伙伴或客户采购' }, { en: 'The customer or hardware partner', zh: '客户或硬件合作伙伴' }, { en: 'Off the vendor’s P&amp;L; deal sizes and timing exposed instead', zh: '不在厂商损益表上；风险转而体现在交易规模和时点上' }],
      ]) +
      UI.callout('example',
        `<p><strong>Why margin % falls even as profit dollars rise</strong> ${UI.claim('illustrative')}. An array sells for $100 with a $35 bill of materials, $20 of it NAND: 65% gross margin. NAND doubles, so the BOM becomes $55. <strong>Hold price:</strong> GM falls to 45%. <strong>Pass through the dollars only</strong> (price $120): gross profit stays $65, but GM falls to 54%. <strong>Hold GM at 65%:</strong> price must rise to $55 ÷ 0.35 ≈ $157, and gross-profit dollars rise 57%. That last case is the “revenue inflation” printing across 2026.</p>`,
        `<p><strong>为什么毛利额上升而毛利率却下降</strong> ${UI.claim('illustrative')}。一台阵列售价 $100，物料成本（BOM）$35，其中 NAND 占 $20：毛利率 65%。NAND 价格翻倍，BOM 变为 $55。<strong>维持售价：</strong>毛利率降至 45%。<strong>只传导成本金额</strong>（售价 $120）：毛利保持 $65，但毛利率降至 54%。<strong>维持 65% 毛利率：</strong>售价须升至 $55 ÷ 0.35 ≈ $157，毛利额增长 57%。最后这种情形，就是 2026 年财报中普遍出现的“收入通胀”。</p>`) +
      UI.callout('why',
        `<p>Everpure is unusual in holding all three exposures at once: direct NAND buyer, fixed-price subscription owner and royalty-only licensor. Its stock of parts bought early is, in derivatives terms, a <strong>long position in NAND</strong>: strategic purchases pushed Q2 FY27 free cash flow to −$238M (it recovered to +$265M in Q3), and inventory reached $379.5M against $75.9M at the end of FY26. That pays if prices keep rising and becomes write-down risk if they fall. A far larger commitment followed in Q3: a supply agreement to buy <strong>$5.8–6.7B of components in calendar 2028</strong>, on top of about $1.1B through 2027. Everpure expects its contract manufacturers to do almost all of the buying but must cover any shortfall. The price terms were not visible in the filing text we read, so read it as a bet on <em>volume</em> ${UI.claim('judgment')}: it secures supply if the shortage lasts, and hurts if demand or NAND prices fall. Evergreen//One is the opposite, a <strong>short position</strong>: capacity added mid-contract is bought at today’s NAND price but billed at yesterday’s rate. In a shortage, the vendor with secured NAND ships, so share gains partly reflect supply access; and guaranteed delivery of media a vendor designs can beat a cheaper software licence on hardware the buyer cannot source. In EXA deals that edge applies only once data nodes use DFMs.</p>`,
        `<p>Everpure 的特殊之处在于同时承担三种敞口：直接 NAND 买家、固定价格订阅持有者和仅收授权费的许可方。用衍生品的语言来说，提前买入的零部件库存是一份 <strong>NAND 多头头寸</strong>：战略性采购把 Q2 FY27 自由现金流压到 −$238M（Q3 回升至 +$265M），存货从 FY26 末的 $75.9M 增至 $379.5M。价格继续上涨时它获利，价格下跌时它就变成减值风险。Q3 又增加了一笔大得多的承诺：一份供应协议要求在 <strong>2028 自然年采购 $5.8–6.7B 的元器件</strong>，此外到 2027 年底前还有约 $1.1B。Everpure 预计几乎全部由其合同制造商采购，但任何缺口都必须由自己补足。我们读到的申报文本中看不到价格条款，因此应把它理解为对<em>数量</em>的押注 ${UI.claim('judgment')}：短缺持续时它保障供应，需求或 NAND 价格下跌时则会造成伤害。Evergreen//One 则相反，是一份 <strong>空头头寸</strong>：合同期内新增的容量按今天的 NAND 价格采购，却按过去的费率计费。短缺时期，手握 NAND 的厂商才能出货，因此份额提升部分反映的是供应保障；而能保证交付自研介质的厂商，可能胜过一个价格更低、但买方买不到配套硬件的软件许可。在 EXA 交易中，只有当数据节点采用 DFM 之后，这一优势才成立。</p>`) +
      UI.callout('takeaway',
        `<p>Steelman the alternatives: buying finished SSDs lets NetApp or Dell switch among four or five suppliers without qualifying dies, and software-only vendors keep NAND off their P&amp;L entirely, though customers still pay it. VAST’s wide erasure codes need about 11 PB less raw flash per 50 PB usable, a design that pays most when flash is dear. Read every 2026 growth number, Everpure’s included, as price versus units, and expect growth to compress mechanically when contract prices plateau or, as TrendForce now forecasts for 2027, fall.</p>`,
        `<p>为其他模式做最强论证：采购成品 SSD 让 NetApp 或 Dell 能在四五家供应商之间切换，而无需逐一认证晶粒；纯软件厂商则完全把 NAND 挡在自己的损益表之外，尽管客户仍要为此买单。VAST 的宽条带纠删码在每 50 PB 可用容量上少用约 11 PB 原始闪存，这种设计在闪存昂贵时回报最大。应把 2026 年的每一个增长数字（包括 Everpure 的）拆成价格与出货量来解读，并预期合约价格趋稳后（或如 TrendForce 现在预测的那样在 2027 年下跌后），增速会机械性地回落。</p>`);
  }

  function rememberHTML() {
    return `<h2>${T('If you remember five things', '如果只记住五件事')}</h2>` + UI.keypoints([
      ['<strong>One binding constraint decides most deals.</strong> Cloud or inside GPU servers → WEKA; Lustre estate, sovereign or NVIDIA-reference buyer → DDN; multi-tenant, multiprotocol service → VAST; standard client, peer-reviewed throughput and enterprise operations → EXA, gated by an NVIDIA level above Foundation and a scale reference.',
        '<strong>大多数交易由一个约束性条件决定。</strong>必须上云或进入 GPU 服务器 → WEKA；既有 Lustre、主权采购或照搬 NVIDIA 参考设计 → DDN；多租户、多协议服务 → VAST；标准客户端、经同行评审的吞吐量和企业级运维 → EXA，但前面还横着一道门槛：Foundation 之上的 NVIDIA 认证级别，以及规模化参考案例。'],
      ['<strong>EXA’s evidence is strong but narrow.</strong> Top MLPerf Storage v3.0 checkpoint write (877.5 GiB/s) and KV-cache read (1,623.4 GiB/s), in a round VAST, WEKA and DDN skipped. Its gaps (references, NVIDIA certification above Foundation level, cloud reach, data-node maturity) are about maturity and proof, not architecture.',
        '<strong>EXA 的证据有力但覆盖面窄。</strong>在 VAST、WEKA 和 DDN 都缺席的 MLPerf Storage v3.0 中，取得检查点写入（877.5 GiB/s）和 KV 缓存读取（1,623.4 GiB/s）第一。它的差距（参考案例、Foundation 级以上的 NVIDIA 认证、云端覆盖、数据节点成熟度）在于成熟度和证明，而不在架构。'],
      ['<strong>Incumbents fight with the commercial bundle.</strong> Installed base, channel, server attach and financing. Threat to Everpure runs roughly Dell &gt; NetApp &gt; HPE; NetApp AFX and Novus vs EXA is the cleanest head-to-head, and HPE’s high-end AI file runs on VAST.',
        '<strong>传统厂商靠商业捆绑作战。</strong>装机基础、渠道、服务器附带销售和融资。对 Everpure 的威胁大致为 Dell &gt; NetApp &gt; HPE；NetApp AFX 和 Novus 对 EXA 是最清晰的正面对决，而 HPE 的高端 AI 文件存储运行的是 VAST。'],
      ['<strong>Market numbers need a definition.</strong> Everpure is #4 with 8.8% of IDC external storage (3Q26), a tracker that grew 39.8% mostly on price and misses hyperscaler and much AI spend. No credible public AI-storage TAM exists; the triangulation gives about US$9–25B for 2026.',
        '<strong>市场数字必须先讲清定义。</strong>Everpure 以 8.8% 的份额位居 IDC 外置存储第四（3Q26），而这份追踪数据增长 39.8% 主要来自价格，且遗漏了超大规模云厂商和大量 AI 支出。不存在可信的公开 AI 存储 TAM；三角测算给出 2026 年约 US$9–25B。'],
      ['<strong>NAND rewrites vendor economics.</strong> Forecast contract prices compound to about 4.4× from 2Q25 to 4Q26, and whether they fall in 2027 is disputed. Array vendors see margin % dip and revenue inflate; Everpure is long NAND through its inventory, short through Evergreen//One, and committed to buy $5.8–6.7B of components in calendar 2028; software-only vendors push the risk to customers.',
        '<strong>NAND 改写了厂商的经济账。</strong>按预测，4Q26 的合约价约为 2Q25 的 4.4 倍，2027 年是否下跌则存在分歧。阵列厂商的毛利率先降、收入被推高；Everpure 通过存货做多 NAND，又通过 Evergreen//One 做空，并承诺在 2028 自然年采购 $5.8–6.7B 的元器件；纯软件厂商则把风险转嫁给客户。'],
    ]);
  }

  Atlas.addSection({
    id: SID, order: 51, group: 'compete', num: '9',
    kicker: { en: 'Part 9 · Head-to-head & the wider field', zh: '第 9 部分 · 正面对比与整体格局' },
    title: { en: 'Head-to-head: FlashBlade//EXA vs VAST, WEKA and DDN, and the wider field', zh: '正面对比：FlashBlade//EXA 对阵 VAST、WEKA 与 DDN，以及整体格局' },
    navTitle: { en: 'Head-to-head & incumbents', zh: '正面对比与传统厂商' },
    lede: { en: 'Who wins which AI-storage deal and why; how Dell, NetApp and HPE fight back; what the share and TAM numbers really measure; and how the 2026 NAND surge reshapes vendor economics.', zh: '谁能赢下哪类 AI 存储交易及其原因；Dell、NetApp 和 HPE 如何反击；份额与 TAM 数字究竟衡量什么；以及 2026 年的 NAND 涨价如何重塑厂商的经济账。' },
    minutes: 14, chapters: [40, 45, 46, 47, 48, 49],
    subs: [
      { id: 'explorer', title: { en: 'Four-way explorer', zh: '四方对比浏览器' } },
      { id: 'deals', title: { en: 'Who wins which deal', zh: '谁赢哪类交易' } },
      { id: 'incumbents', title: { en: 'Incumbents', zh: '传统厂商' } },
      { id: 'market', title: { en: 'Market structure', zh: '市场结构' } },
      { id: 'nand', title: { en: 'The NAND cycle', zh: 'NAND 周期' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'explorer', { en: 'The four-way head-to-head explorer', zh: '四方正面对比浏览器' }, explorerHTML()) +
        UI.sub(SID, 'deals', { en: 'Who wins which deal, and why', zh: '谁赢哪类交易，以及原因' }, dealsHTML()) +
        UI.sub(SID, 'incumbents', { en: 'Incumbents: Dell, NetApp, HPE and the rest', zh: '传统厂商：Dell、NetApp、HPE 及其他' }, incumbentsHTML()) +
        UI.sub(SID, 'market', { en: 'Market structure: shares, TAM and the other challengers', zh: '市场结构：份额、TAM 与其他挑战者' }, marketHTML()) +
        UI.sub(SID, 'nand', { en: 'The NAND cycle and what it does to vendor economics', zh: 'NAND 周期及其对厂商经济账的影响' }, nandHTML()) +
        rememberHTML();
      UI.matrix(root.querySelector(`#${SID}-mx`), MATRIX);
      mountRadar(root.querySelector(`#${SID}-radar`));
      UI.scenarios(root.querySelector(`#${SID}-scn`), {
        prompt: { en: 'Pick a deal archetype to see the likely winner, the decisive factor, where FlashBlade//EXA stands, and the strongest case for the rival.', zh: '选择一类交易，查看可能的赢家、决定性因素、FlashBlade//EXA 的处境，以及对手的最强论证。' },
        items: DEALS.map((d, i) => ({ key: 'd' + i, label: d.label, card: d.card })),
      });
      UI.tabs(root.querySelector(`#${SID}-tabs`), TABS);
    },
  });
})();
