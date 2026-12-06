/* Section: Part 9 — Head-to-head and the wider field.
   FlashBlade//EXA vs VAST vs WEKA vs DDN; the deal archetypes; incumbents; market structure; the NAND cycle.
   Sources: atlas Ch 40, 45, 46, 47, 48, 49 (+ Chinese translations); data/ch45_radar.csv, ch40_vendor_share.csv,
   ch40_market_size.csv, ch46_storage_revenue.csv, ch48_nand_price.csv. Figures as stated in the atlas (last verified 2026-11-01). */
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
      def: { en: 'NVIDIA programmes that list storage validated for its DGX SuperPOD reference design and for NVIDIA Cloud Partner (NCP) builds. Being on the list for a GPU generation gates many NVIDIA-led deals.', zh: 'NVIDIA 的认证计划，列出经验证可用于其 DGX SuperPOD 参考设计和 NVIDIA 云合作伙伴（NCP）建设的存储。能否进入某代 GPU 的认证名单，是许多由 NVIDIA 主导的交易的门槛。' } },
    h2h_ess: { name: { en: 'IDC external storage tracker', zh: 'IDC 外置存储追踪数据' },
      def: { en: 'IDC’s quarterly count of branded external enterprise storage systems (arrays) sold by OEMs, measured as vendor revenue. It excludes ODM-built hyperscaler storage, server-based storage and cloud services.', zh: 'IDC 按季度统计的由 OEM 销售的品牌外置企业存储系统（阵列），以厂商收入计。不含 ODM 为超大规模云厂商打造的存储、基于服务器的存储和云服务。' } },
    h2h_attach: { name: { en: 'Server attach', zh: '服务器附带销售' },
      def: { en: 'Selling storage as part of a server-led purchase: Dell’s and HPE’s strongest weapon in AI-factory deals.', zh: '把存储作为服务器主导采购的一部分来销售：这是 Dell 和 HPE 在 AI 工厂交易中最有力的武器。' } },
    h2h_lta: { name: { en: 'Long-term agreement (LTA)', zh: '长期协议（LTA）' },
      def: { en: 'A multi-year NAND supply contract, now often with prepayments and price floors and ceilings. Sandisk had over a third of its FY27 bits under LTAs by May 2026.', zh: '多年期 NAND 供应合同，如今常附带预付款以及价格下限和上限。截至 2026 年 5 月，Sandisk 已有超过三分之一的 FY27 位元签入长期协议。' } },
    h2h_lag: { name: { en: 'Pass-through lag', zh: '传导滞后' },
      def: { en: 'The delay between a component-cost change and the matching change in a vendor’s selling prices. It is why gross margin % dips first in an upcycle.', zh: '元器件成本变化与厂商售价相应调整之间的时间差。这正是上行周期中毛利率百分比先下降的原因。' } },
  });

  // ================================================================ 1. four mini-architectures (one visual grammar)
  const PW = 328, PH = 232;
  const elab = (x, y, l) => Svg.text(x, y, l, 'elabel', 'start');
  const foot = (x, y, l) => Svg.text(x, y, l, 'note', 'start');

  function exaPanel(px, py) {
    return Svg.group(px, py, PW, PH, 'Everpure FlashBlade//EXA') +
      Svg.box(`${SID}-exa-cl`, px + 14, py + 26, 300, 34, { en: 'GPU servers · stock Linux pNFS client', zh: 'GPU 服务器 · 标准 Linux pNFS 客户端' }, { kind: 'client' }) +
      Svg.edge(`${SID}-exa-e1`, [[px + 89, py + 60], [px + 89, py + 88]]) + elab(px + 97, py + 74, { en: 'layout', zh: '布局' }) +
      Svg.box(`${SID}-exa-md`, px + 14, py + 88, 150, 44, { en: 'Metadata core', zh: '元数据核心' }, { kind: 'compute', sub: { en: 'Purity//FB · DFM blades', zh: 'Purity//FB · DFM 刀片' } }) +
      Svg.edge(`${SID}-exa-e2`, [[px + 239, py + 60], [px + 239, py + 156]]) + elab(px + 247, py + 102, { en: 'RDMA data\n1 hop', zh: 'RDMA 数据\n1 跳' }) +
      Svg.box(`${SID}-exa-dn`, px + 164, py + 156, 150, 42, { en: 'Data nodes', zh: '数据节点' }, { kind: 'media', sub: { en: 'Purity//DN · 3rd-party', zh: 'Purity//DN · 第三方服务器' } }) +
      foot(px + 14, py + 216, { en: 'Dedicated metadata tier · bulk data: 1 hop', zh: '专用元数据层 · 大块数据：1 跳' });
  }
  function vastPanel(px, py) {
    return Svg.group(px, py, PW, PH, 'VAST Data') +
      Svg.box(`${SID}-vast-cl`, px + 14, py + 26, 300, 34, { en: 'Clients · stock NFS / SMB / S3', zh: '客户端 · 标准 NFS / SMB / S3' }, { kind: 'client' }) +
      Svg.edge(`${SID}-vast-e1`, [[px + 164, py + 60], [px + 164, py + 88]]) + elab(px + 172, py + 74, { en: 'hop 1', zh: '第 1 跳' }) +
      Svg.box(`${SID}-vast-cn`, px + 14, py + 88, 300, 44, { en: 'CNodes (stateless)', zh: 'CNode（无状态）' }, { kind: 'compute', sub: { en: 'run every protocol and data service', zh: '运行所有协议和数据服务' } }) +
      Svg.edge(`${SID}-vast-e2`, [[px + 164, py + 132], [px + 164, py + 156]]) + elab(px + 172, py + 144, { en: 'hop 2 · all-to-all NVMe-oF', zh: '第 2 跳 · 全互连 NVMe-oF' }) +
      Svg.box(`${SID}-vast-db`, px + 14, py + 156, 300, 42, { en: 'DBoxes: SCM (metadata) + QLC (data)', zh: 'DBox：SCM（元数据）+ QLC（数据）' }, { kind: 'media', sub: { en: '~1% SCM · ~99% QLC', zh: '约 1% SCM · 约 99% QLC' } }) +
      foot(px + 14, py + 216, { en: 'Metadata in shared SCM · bulk data: 2 hops', zh: '元数据位于共享 SCM · 大块数据：2 跳' });
  }
  function wekaPanel(px, py) {
    return Svg.group(px, py, PW, PH, 'WEKA NeuralMesh') +
      Svg.box(`${SID}-weka-cl`, px + 14, py + 26, 300, 34, { en: 'Clients + WEKA driver (fast path)', zh: '客户端 + WEKA 驱动（快速路径）' }, { kind: 'client' }) +
      Svg.edge(`${SID}-weka-e1`, [[px + 164, py + 60], [px + 164, py + 88]]) + elab(px + 172, py + 74, 'DPDK / RDMA') +
      Svg.box(`${SID}-weka-h`, px + 14, py + 88, 300, 44, { en: 'No metadata server', zh: '没有元数据服务器' }, { kind: 'net', sub: { en: 'hash(operation) → owning bucket', zh: 'hash(操作) → 所属桶' } }) +
      [60, 164, 268].map((x, i) => Svg.edge(`${SID}-weka-f${i}`, [[px + x, py + 132], [px + x, py + 156]])).join('') +
      [14, 118, 222].map((x, i) => Svg.box(`${SID}-weka-n${i}`, px + x, py + 156, 92, 42, { en: 'Node', zh: '节点' }, { kind: 'media', sub: { en: 'buckets + SSDs', zh: '桶 + SSD' } })).join('') +
      foot(px + 14, py + 216, { en: 'Metadata hashed across nodes · needs driver', zh: '元数据哈希分布于各节点 · 需安装驱动' });
  }
  function ddnPanel(px, py) {
    return Svg.group(px, py, PW, PH, 'DDN EXAScaler (Lustre) + Infinia') +
      Svg.box(`${SID}-ddn-cl`, px + 14, py + 26, 300, 34, { en: 'Clients · Lustre kernel client', zh: '客户端 · Lustre 内核客户端' }, { kind: 'client' }) +
      Svg.edge(`${SID}-ddn-e1`, [[px + 89, py + 60], [px + 89, py + 88]]) + elab(px + 97, py + 74, { en: 'layout', zh: '布局' }) +
      Svg.box(`${SID}-ddn-mds`, px + 14, py + 88, 150, 44, 'MDS / MDT', { kind: 'compute', sub: { en: 'metadata · DNE sharding', zh: '元数据 · DNE 分片' } }) +
      Svg.edge(`${SID}-ddn-e2`, [[px + 239, py + 60], [px + 239, py + 156]]) + elab(px + 247, py + 102, { en: 'RDMA data\n1 hop', zh: 'RDMA 数据\n1 跳' }) +
      Svg.box(`${SID}-ddn-inf`, px + 14, py + 156, 136, 42, { en: 'Infinia (separate)', zh: 'Infinia（独立引擎）' }, { kind: 'memory', sub: { en: 'S3 / KV-cache engine', zh: 'S3 / KV 缓存引擎' } }) +
      Svg.box(`${SID}-ddn-oss`, px + 164, py + 156, 150, 42, { en: 'OSS appliances', zh: 'OSS 设备' }, { kind: 'media', sub: { en: 'AI400X-series', zh: 'AI400X 系列' } }) +
      foot(px + 14, py + 216, { en: 'Lustre MDS + OSS · data: 1 hop · 2nd engine', zh: 'Lustre MDS + OSS · 数据：1 跳 · 第二引擎' });
  }
  const archSvg = Svg.wrap(680, 488, exaPanel(6, 6) + vastPanel(346, 6) + wekaPanel(6, 250) + ddnPanel(346, 250));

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
        Charts.radar({ axes: RADAR_AXES, series: sets[cur].idx.map(i => RADAR_SERIES[i]), max: 5 });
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
      exa: cell(1, '2/5 · pNFS only', '2/5 · 仅支持 pNFS',
        'EXA serves pNFS only (NFSv4.1 metadata, RDMA data). S3, Data Stream and Fusion live elsewhere in the Everpure portfolio, so consolidation deals belong to FlashBlade//S, not EXA.',
        'EXA 仅支持 pNFS（NFSv4.1 元数据、RDMA 数据）。S3、Data Stream 和 Fusion 位于 Everpure 产品组合的其他部分，因此整合类交易应由 FlashBlade//S 而非 EXA 承接。'),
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
        'Purity data reduction runs on the metadata core; data-node protection and reduction run on a separate, young Purity//DN release train, and their specifics are not confirmed publicly. Data nodes are third-party NVMe; DFM data nodes are not confirmed GA. The atlas calls EXA’s data-node $/TB the single most important number for Everpure to publish.',
        'Purity 数据缩减运行在元数据核心上；数据节点的保护与缩减运行在一条独立且尚年轻的 Purity//DN 版本线上，具体细节未获公开确认。数据节点为第三方 NVMe 服务器；DFM 数据节点尚未确认 GA。本图谱认为，EXA 数据节点的 $/TB 是 Everpure 最需要公布的一个数字。'),
      vast: cell(3, '5/5 · 146+4 codes (2.7%), ~2:1 reduction', '5/5 · 146+4 编码（2.7%），约 2:1 缩减',
        'Locally decodable codes up to 146+4 (2.7% overhead; needs ≥75 DBoxes), global similarity reduction (~2:1 median, company-stated), QLC-native. Worked example: 50 PB usable needs 50 ÷ 0.973 ≈ 51.4 PB raw on VAST versus 62.5 PB at 16+4 or 8+2, about 11 PB of flash before any reduction. That gap matters more as NAND prices rise.',
        '局部可解码码最高 146+4（2.7% 开销；需 ≥75 个 DBox）、全局相似性缩减（中位数约 2:1，公司自述）、原生面向 QLC。算例：50 PB 可用容量在 VAST 上需要 50 ÷ 0.973 ≈ 51.4 PB 原始容量，而 16+4 或 8+2 需要 62.5 PB，缩减前就相差约 11 PB 闪存。NAND 涨价时，这一差距更加重要。'),
      weka: cell(2, '3/5 · 16+4 erasure code keeps 80% of raw', '3/5 · 16+4 纠删码保留 80% 原始容量',
        'Erasure coding of 3–16 data + 2 or 4 parity. NeuralMesh 6 adds guaranteed data reduction (claimed up to 6x), but GA was not confirmed as of 1 Nov 2026.',
        '纠删码为 3–16 数据 + 2 或 4 校验。NeuralMesh 6 新增有保证的数据缩减（宣称最高 6 倍），但截至 2026 年 11 月 1 日 GA 尚未确认。'),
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
        'A US$1.17B multi-year CoreWeave agreement (reported by Reuters, November 2025), xAI Colossus (contested with DDN) and the TACC Horizon high-speed tier (400 PB all-flash, TACC-stated).',
        '与 CoreWeave 的 US$1.17B 多年期协议（Reuters 报道，2025 年 11 月）、xAI Colossus（与 DDN 存在争议）以及 TACC Horizon 高速层（400 PB 全闪存，TACC 自述）。'),
      weka: cell(2, '3/5 · neocloud and lab references, no mega-deal', '3/5 · 有新兴 GPU 云与实验室参考案例，无超大单',
        'References at neoclouds and labs (a CoreWeave option, Nebius, Cohere, OCI) but no disclosed mega-deal; ARR above US$100M in 2024 (company-stated).',
        '在新兴 GPU 云和实验室中有参考案例（CoreWeave 的可选方案、Nebius、Cohere、OCI），但没有披露过超大单；2024 年 ARR 超过 US$100M（公司自述）。'),
      ddn: cell(3, '5/5 · NVIDIA’s Selene and Eos, xAI', '5/5 · NVIDIA 的 Selene 与 Eos、xAI',
        'NVIDIA’s own Selene and Eos (Eos: 48 AI400X2, ~4 TB/s), xAI Colossus, a 350 PB Infinia cluster (company-stated) and more than 500k GPUs supported (company-stated).',
        'NVIDIA 自己的 Selene 和 Eos（Eos：48 台 AI400X2，约 4 TB/s）、xAI Colossus、一个 350 PB 的 Infinia 集群（公司自述），以及支持超过 50 万块 GPU（公司自述）。'),
    } },
    { key: 'bench', group: 'proof', label: { en: 'Peer-reviewed benchmark evidence', zh: '经同行评审的基准测试证据' }, note: RADAR_NOTE, cells: {
      exa: cell(3, '5/5 · MLPerf Storage v3.0 leader (thin field)', '5/5 · MLPerf Storage v3.0 领先（参赛者少）',
        'MLPerf Storage v3.0 (September 2026): top checkpoint write at 877.5 GiB/s, and 1,623.4 GiB/s of KV-cache read; SPECstorage AI_IMAGE #1 at 6,300 AI_Jobs (February 2026). Results are peer-reviewed, not audited, and VAST, WEKA and DDN all skipped v3.0, so the field was thin.',
        'MLPerf Storage v3.0（2026 年 9 月）：检查点写入第一，877.5 GiB/s；KV 缓存读取 1,623.4 GiB/s；SPECstorage AI_IMAGE 第一，6,300 AI_Jobs（2026 年 2 月）。结果经同行评审而非审计，而且 VAST、WEKA 和 DDN 都没有参加 v3.0，参赛者稀少。'),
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
      exa: cell(2, '3/5 · best peer-reviewed KV read; PureKVA new', '3/5 · KV 读取经同行评审最佳；PureKVA 新推出',
        'The only peer-reviewed KV number in the field (1,623.4 GiB/s on 51 hosts). But PureKVA was announced on 30 September 2026 with availability slated for October 2026 (GA not confirmed), and its “up to 20x” time-to-first-token claim rests on an unpublished test.',
        '业内唯一经同行评审的 KV 数字（51 台主机上 1,623.4 GiB/s）。但 PureKVA 于 2026 年 9 月 30 日才宣布，计划 2026 年 10 月可用（GA 尚未确认），其“最高 20 倍”首 token 延迟声明基于未公开的测试。'),
      vast: cell(2, '3/5 · VUA library; BlueField-4 CNode 2H26', '3/5 · VUA 软件库；BlueField-4 CNode 2026 下半年',
        'VUA open-source KV software (April 2025) is a library rather than a product; a BlueField-4 CNode inside GPU servers was announced in January 2026 with hardware in 2H 2026; CNode-X; InsightEngine shipping.',
        'VUA 开源 KV 软件（2025 年 4 月）是软件库而非产品；GPU 服务器内的 BlueField-4 CNode 于 2026 年 1 月宣布，硬件于 2026 年下半年推出；另有 CNode-X；InsightEngine 已发货。'),
      weka: cell(2, '4/5 · AMG on sale since Nov 2025', '4/5 · AMG 自 2025 年 11 月起销售',
        'Augmented Memory Grid has been commercially available since 18 November 2025 (OCI launch partner), the longest sales record of the four. A joint OCI validation (June 2026) grew the cache from 8.64 TiB of DRAM to 287 TiB of NVMe; the evidence is vendor-run.',
        'Augmented Memory Grid 自 2025 年 11 月 18 日起商用（OCI 为首发合作伙伴），是四家中销售记录最长的。一次 OCI 联合验证（2026 年 6 月）把缓存从 8.64 TiB DRAM 扩大到 287 TiB NVMe；证据为厂商自测。'),
      ddn: cell(2, '3/5 · Dynamo/NIXL integration (Jun 2026)', '3/5 · 集成 Dynamo/NIXL（2026 年 6 月）',
        'Infinia and EXAScaler KV cache via Dynamo/NIXL (June 2026); a 27x vendor test; a joint release with Nebul claims about 10x faster time-to-first-token (October 2026).',
        'Infinia 与 EXAScaler 通过 Dynamo/NIXL 提供 KV 缓存（2026 年 6 月）；厂商测试为 27 倍；与 Nebul 的联合发布宣称首 token 延迟改善约 10 倍（2026 年 10 月）。'),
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
      ddn: cell(2, '3/5 · DDN appliances; Infinia on commodity/OCI', '3/5 · DDN 设备；Infinia 运行于通用服务器/OCI',
        'DDN-built AI400X-series appliances for EXAScaler; Infinia on commodity servers and OCI; Google Cloud Managed Lustre is built on EXAScaler (GA July 2025).',
        'EXAScaler 使用 DDN 自制的 AI400X 系列设备；Infinia 运行于通用服务器和 OCI；Google Cloud Managed Lustre 构建于 EXAScaler 之上（2025 年 7 月 GA）。'),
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
        'Of the four, only Everpure is a public company (NYSE: P, formerly PSTG) with audited financials, a point procurement teams weigh. Q2 FY27 revenue was US$1.19B, up 38%.',
        '四家中只有 Everpure 是拥有经审计财务报表的上市公司（NYSE: P，原 PSTG），采购团队会看重这一点。Q2 FY27 收入为 US$1.19B，同比增长 38%。'),
      vast: cell(null, 'Private; US$30B valuation (Apr 2026)', '私营；估值 US$30B（2026 年 4 月）',
        'Committed ARR above US$500M (company-stated) and a US$30B valuation (April 2026) give it currency to outspend everyone on field engineering. A VAST IPO would be the first public look at AI-native storage economics.',
        '超过 US$500M 的已承诺 ARR（公司自述）和 US$30B 估值（2026 年 4 月）让它有本钱在现场工程投入上压倒所有人。VAST 若 IPO，将首次公开呈现 AI 原生存储的经济性。'),
      weka: cell(null, 'Private; US$1.6B (May 2024)', '私营；US$1.6B（2024 年 5 月）',
        'Last priced round: US$1.6B (Series E, May 2024), flat while VAST’s valuation tripled; ARR above US$100M in 2024 (company-stated). HPE stopped reselling WEKA in March 2026.',
        '最近一次定价融资：US$1.6B（E 轮，2024 年 5 月），在 VAST 估值翻了三倍的同时原地踏步；2024 年 ARR 超过 US$100M（公司自述）。HPE 于 2026 年 3 月停止转售 WEKA。'),
      ddn: cell(null, 'Private; US$5B (Blackstone, Jan 2025)', '私营；US$5B（Blackstone，2025 年 1 月）',
        'Profitable and founder-owned. Blackstone invested US$300M at a US$5B valuation (January 2025); revenue reportedly heading toward about US$1B in 2026 (Forbes, reported by press); seeking strategic investors (June 2026).',
        '盈利且由创始人持股。Blackstone 以 US$5B 估值投资 US$300M（2025 年 1 月）；据 Forbes 报道，2026 年收入将接近约 US$1B（媒体报道）；正在寻求战略投资者（2026 年 6 月）。'),
    } },
    // ---------------- ecosystem & GTM
    { key: 'nvidia', group: 'eco', label: { en: 'NVIDIA standing & certification', zh: 'NVIDIA 生态地位与认证' }, note: RADAR_NOTE, cells: {
      exa: cell(1, '2/5 · badges sit on FlashBlade//S', '2/5 · 认证徽章属于 FlashBlade//S',
        'An STX partner. In March 2026 Everpure announced that NVIDIA-Certified Storage validation is being extended to EXA as a step toward NCP level; no completed EXA certification or SuperPOD listing was found by 1 Nov 2026. FlashBlade//S holds the SuperPOD and NCP badges.',
        'STX 合作伙伴。2026 年 3 月，Everpure 宣布正把 NVIDIA-Certified Storage 验证扩展到 EXA，作为迈向 NCP 级别的一步；截至 2026 年 11 月 1 日，未发现已完成的 EXA 认证或 SuperPOD 列名。SuperPOD 和 NCP 徽章属于 FlashBlade//S。'),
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
