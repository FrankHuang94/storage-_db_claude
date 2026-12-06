/* Section: Architectures I — the storage stack, dual-controller arrays, shared-nothing clusters, DASE.
   Sources: atlas Ch 13, 14, 15, 16. The `dual` subsection is the quality-bar exemplar for all sections. */
(function () {
  const SID = 'arch1';

  Atlas.addTerms({
    nvram: { name: { en: 'NVRAM', zh: 'NVRAM（非易失性内存）' }, def: { en: 'Small, fast memory that survives power loss (DRAM/SRAM backed by capacitors or batteries). Arrays log incoming writes here so they can acknowledge in microseconds instead of waiting for flash.', zh: '一小块断电后仍能保存数据的高速内存（由电容或电池保护的 DRAM/SRAM）。阵列先把写入记在这里，从而能以微秒级确认写入，而不必等闪存写完。' } },
    alua: { name: { en: 'ALUA', zh: 'ALUA（非对称逻辑单元访问）' }, def: { en: 'A SCSI standard by which an array tells each host which paths to a volume are “optimized” (go straight to the owning controller) and which are “non-optimized” (one extra hop).', zh: 'SCSI 标准：阵列告诉主机，到某个卷的哪些路径是“优化”路径（直达所属控制器），哪些是“非优化”路径（要多绕一跳）。' } },
    ndu: { name: { en: 'Non-disruptive upgrade (NDU)', zh: '不停机升级（NDU）' }, def: { en: 'Replacing controller hardware or software while applications keep running — done as two planned failovers, one controller at a time.', zh: '在应用持续运行的情况下更换控制器硬件或软件——做法是两次计划内故障切换，每次只换一个控制器。' } },
  });

  // ---------------------------------------------------------------- dual-controller diagram
  const dualSvg = Svg.wrap(640, 380,
    Svg.box('n-host', 230, 14, 180, 44, { en: 'Host (database server)', zh: '主机（数据库服务器）' }, { kind: 'client' }) +
    Svg.edge('e-ha', [[285, 58], [150, 120]], { label: { en: 'path A', zh: '路径 A' } }) +
    Svg.edge('e-hb', [[355, 58], [490, 120]], { label: { en: 'path B', zh: '路径 B' } }) +
    Svg.box('n-ca', 40, 120, 220, 70, { en: 'Controller A', zh: '控制器 A' }, { kind: 'compute', sub: { en: 'CPU + DRAM cache · owns volume', zh: 'CPU + DRAM 缓存 · 拥有该卷' } }) +
    Svg.box('n-cb', 380, 120, 220, 70, { en: 'Controller B', zh: '控制器 B' }, { kind: 'compute', sub: { en: 'CPU + DRAM cache · standby/partner', zh: 'CPU + DRAM 缓存 · 伙伴控制器' } }) +
    Svg.edge('e-ic', [[260, 155], [380, 155]], { arrow: 'both', label: { en: 'HA interconnect', zh: '高可用互连' } }) +
    Svg.box('n-nv', 210, 222, 220, 48, { en: 'NVRAM write log', zh: 'NVRAM 写日志' }, { kind: 'memory', sub: { en: 'survives power loss', zh: '断电不丢失' } }) +
    Svg.edge('e-anv', [[150, 190], [150, 246], [210, 246]]) +
    Svg.edge('e-bnv', [[490, 190], [490, 246], [430, 246]]) +
    Svg.group(30, 292, 580, 76, { en: 'Shared shelf of dual-ported flash drives (RAID-protected)', zh: '共享的双端口闪存盘柜（RAID 保护）' }) +
    Svg.box('n-d1', 60, 318, 100, 38, 'SSD 1', { kind: 'media' }) +
    Svg.box('n-d2', 190, 318, 100, 38, 'SSD 2', { kind: 'media' }) +
    Svg.box('n-d3', 320, 318, 100, 38, 'SSD 3', { kind: 'media' }) +
    Svg.box('n-d4', 450, 318, 100, 38, { en: 'SSD n (parity)', zh: 'SSD n（校验）' }, { kind: 'media' }) +
    Svg.edge('e-aflash', [[110, 190], [110, 318]]) +
    Svg.edge('e-bflash', [[530, 190], [530, 318]])
  );

  const dualModes = [
    { key: 'write', label: { en: 'Write', zh: '写入' }, steps: [
      { title: { en: 'Host sends a write', zh: '主机发出写请求' }, token: 'n-host', hl: ['n-host'],
        text: { en: 'A database commits a transaction: “write these 8 KB to volume 7.” The request goes down the optimized path to the controller that owns volume 7.', zh: '数据库提交一笔事务：“把这 8 KB 写到 7 号卷。”请求沿“优化路径”发往拥有 7 号卷的控制器。' } },
      { title: { en: 'Controller A receives it', zh: '控制器 A 接收' }, token: 'n-ca', hl: ['e-ha', 'n-ca'],
        text: { en: 'Controller A checks the request and keeps a copy in its DRAM cache. DRAM is fast but volatile — a power cut would lose it, so it cannot acknowledge yet.', zh: '控制器 A 检查请求，并在 DRAM 缓存中保留一份。DRAM 很快但易失——一旦断电数据就没了，所以此时还不能确认。' } },
      { title: { en: 'Log it in NVRAM (two persistent copies)', zh: '写入 NVRAM（两份持久副本）' }, token: 'n-nv', hl: ['e-anv', 'n-nv'],
        text: { en: 'The write is appended to the NVRAM log. On FlashArray that NVRAM sits in the chassis and both controllers can reach it; on NetApp ONTAP each controller has its own NVRAM and mirrors to the partner. Either way the rule is the same: the data now exists in two places that survive a failure.', zh: '这笔写入被追加到 NVRAM 日志。在 FlashArray 上，NVRAM 位于机箱内，两个控制器都能访问；在 NetApp ONTAP 上，每个控制器有自己的 NVRAM，并镜像给伙伴。无论哪种方式，规则相同：数据此刻已存在于两个能扛住故障的地方。' } },
      { title: { en: 'Acknowledge — in about 100 µs', zh: '确认——约 100 微秒' }, token: 'n-host', hl: ['e-ha', 'n-host', 'n-nv'],
        text: { en: '<p>The host gets “done” long before anything touches flash. Illustrative budget: wire ≈ 20 µs + NVRAM append ≈ 10 µs + mirror hop ≈ 15 µs + software ≈ 50 µs ≈ <strong>100 µs</strong>.</p><p>A single TLC page program takes hundreds of µs, so waiting for NAND would multiply write latency.</p>', zh: '<p>主机在任何数据落到闪存之前就收到“完成”。示意预算：链路 ≈ 20 µs + NVRAM 追加 ≈ 10 µs + 镜像一跳 ≈ 15 µs + 软件 ≈ 50 µs ≈ <strong>100 µs</strong>。</p><p>一次 TLC 页编程就要数百微秒，若等 NAND 写完，写延迟会成倍增加。</p>' } },
      { title: { en: 'Later: flush to flash in big batches', zh: '稍后：大批量刷入闪存' }, token: 'n-d2', hl: ['e-aflash', 'n-d1', 'n-d2', 'n-d3', 'n-d4'],
        text: { en: 'In the background the controller deduplicates and compresses, then writes full RAID stripes across the drives. Batching is what keeps flash wear and latency low.', zh: '控制器在后台做重复数据删除和压缩，然后把完整的 RAID 条带写到各块盘上。批量写入正是降低闪存磨损和延迟的关键。' } },
    ] },
    { key: 'read', label: { en: 'Read', zh: '读取' }, steps: [
      { title: { en: 'Host asks for data', zh: '主机请求数据' }, token: 'n-host', hl: ['n-host', 'e-ha'],
        text: { en: 'The read goes to the owning controller over the optimized path (ALUA tells the host which path that is).', zh: '读请求沿优化路径发往所属控制器（由 ALUA 告诉主机哪条是优化路径）。' } },
      { title: { en: 'Cache hit? Done.', zh: '缓存命中？直接返回。' }, token: 'n-ca', hl: ['n-ca'],
        text: { en: 'Recently written or hot data may still be in DRAM (or the NVRAM log) and returns in microseconds.', zh: '刚写入或热点数据可能仍在 DRAM（或 NVRAM 日志）中，微秒级即可返回。' } },
      { title: { en: 'Otherwise read from flash', zh: '否则从闪存读取' }, token: 'n-d3', hl: ['e-aflash', 'n-d3'],
        text: { en: 'The controller looks up where the block lives (metadata), reads it from the SSDs, decompresses, and returns it. Typical all-flash read latency is a few hundred microseconds.', zh: '控制器查元数据找到数据块位置，从 SSD 读出、解压后返回。全闪存阵列的典型读延迟为几百微秒。' } },
      { title: { en: 'Wrong door costs one hop', zh: '走错门要多一跳' }, token: 'n-cb', hl: ['e-hb', 'n-cb', 'e-ic'],
        text: { en: 'If the host uses the non-optimized path, Controller B forwards the request over the HA interconnect. It still works; it just adds latency. That is what “asymmetric active/active” means.', zh: '如果主机走了非优化路径，控制器 B 会通过高可用互连把请求转给 A。仍然可用，只是多了延迟。这就是“非对称双活”的含义。' } },
    ] },
    { key: 'fail', label: { en: 'Controller A fails', zh: '控制器 A 故障' }, fail: true, failIds: ['n-ca', 'e-ha', 'e-anv', 'e-aflash'], steps: [
      { title: { en: 'Controller A dies', zh: '控制器 A 宕机' }, hl: [],
        text: { en: 'A power supply, CPU or software crash takes Controller A down. Its DRAM cache is lost — but every acknowledged write is safe in NVRAM.', zh: '电源、CPU 或软件崩溃导致控制器 A 宕机。它的 DRAM 缓存丢失了——但所有已确认的写入都安全地保存在 NVRAM 中。' } },
      { title: { en: 'B takes over and replays the log', zh: 'B 接管并重放日志' }, token: 'n-nv', hl: ['n-cb', 'e-bnv', 'n-nv'],
        text: { en: 'Controller B takes ownership of A’s volumes and replays the NVRAM log so nothing acknowledged is lost. Vendors describe the pause as short (ONTAP: “generally measured in seconds”).', zh: '控制器 B 接管 A 的卷，并重放 NVRAM 日志，确保已确认的写入一个不丢。厂商称暂停很短（ONTAP 的说法是“通常以秒计”）。' } },
      { title: { en: 'Hosts switch paths', zh: '主机切换路径' }, token: 'n-host', hl: ['e-hb', 'n-host', 'n-cb'],
        text: { en: 'ALUA marks B’s paths optimized; host multipathing software switches over. Applications see a brief I/O pause, not an outage.', zh: 'ALUA 把 B 的路径标为优化路径，主机多路径软件随之切换。应用只会看到短暂的 I/O 暂停，而不是宕机。' } },
      { title: { en: 'The catch: half the horsepower', zh: '代价：只剩一半算力' }, hl: ['n-cb'],
        text: { en: '<p>If both controllers were running hot (“true active/active”), one survivor now carries 100% of the load and performance drops. The real question to ask any vendor: <strong>how much performance remains with one controller gone?</strong></p>', zh: '<p>如果两个控制器原本都满负荷运行（“真双活”），现在仅存的一个要扛 100% 负载，性能会下降。该问任何厂商的真正问题是：<strong>少了一个控制器后还剩多少性能？</strong></p>' } },
    ] },
    { key: 'ndu', label: { en: 'Upgrade without downtime', zh: '不停机升级' }, steps: [
      { title: { en: 'Fail over on purpose', zh: '主动故障切换' }, hl: ['n-cb', 'e-hb'], dim: ['n-ca'],
        text: { en: 'A non-disruptive upgrade is just two planned failovers. Move all work to B, then pull Controller A out.', zh: '不停机升级其实就是两次计划内的故障切换。先把所有工作移到 B，再拔出控制器 A。' } },
      { title: { en: 'Swap in a newer controller', zh: '换上新一代控制器' }, token: 'n-ca', hl: ['n-ca'],
        text: { en: 'Insert a next-generation controller in slot A. Because FlashArray keeps no unique state inside the controller (data, metadata and the write log live in the shared chassis and drives), the new one just joins.', zh: '在 A 槽位插入新一代控制器。由于 FlashArray 的控制器内不保存独有状态（数据、元数据和写日志都在共享的机箱和盘里），新控制器直接加入即可。' } },
      { title: { en: 'Repeat for B — same data, new hardware', zh: '对 B 重复一次——数据不动，硬件换新' }, hl: ['n-ca', 'n-cb', 'e-ha'],
        text: { en: '<p>Fail back to A, replace B. Applications never stopped and no data was migrated.</p><p>Everpure turned this mechanism into a business model: <strong>Evergreen</strong> subscriptions include controller refreshes — see the Everpure section.</p>', zh: '<p>切回 A，再更换 B。应用全程不停，数据也无需迁移。</p><p>Everpure 把这一机制变成了商业模式：<strong>Evergreen</strong> 订阅包含控制器换代——详见 Everpure 一节。</p>' } },
    ] },
  ];

  function dualHTML() {
    return TB(
      `<p>The oldest and still most common enterprise design: <strong>two controllers (servers) in front of one shared shelf of drives</strong>. If one controller dies, the other takes over. It powers databases, virtual machines and most “tier-1” business applications. Everpure's FlashArray, Dell PowerStore/PowerMax, NetApp AFF, IBM FlashSystem and HPE Alletra all work this way.</p>`,
      `<p>最古老、至今最常见的企业级设计：<strong>两个控制器（服务器）共用一个盘柜</strong>。一个控制器宕机，另一个接管。它支撑着数据库、虚拟机和大多数“一级”业务应用。Everpure 的 FlashArray、Dell PowerStore/PowerMax、NetApp AFF、IBM FlashSystem 和 HPE Alletra 都采用这种方式。</p>`) +
      `<div id="${SID}-wt-dual"></div>` +
      UI.callout('bridge',
        `<p>${G('nvram', 'NVRAM')} is array-scale power-loss protection — the same idea as the capacitor-backed DRAM inside an enterprise SSD. ${G('alua', 'ALUA')} is NUMA advertised to the host: a non-optimized path is like a remote-socket memory access.</p>`,
        `<p>${G('nvram', 'NVRAM')} 是阵列级的掉电保护——与企业级 SSD 内部由电容保护的 DRAM 原理相同。${G('alua', 'ALUA')} 相当于把 NUMA 拓扑告诉主机：非优化路径就像跨插槽访问内存。</p>`) +
      `<div class="prosCons"><div class="pros"><h4>${T('Strengths', '优势')}</h4>` +
      TB('<ul><li>Lowest, most predictable latency for small random I/O (databases)</li><li>Simple to buy, run and support; huge installed base</li><li>Rich data services: snapshots, replication, ransomware recovery</li></ul>',
        '<ul><li>小块随机 I/O（数据库）延迟最低、最可预测</li><li>购买、运维和支持都简单；装机量巨大</li><li>数据服务丰富：快照、复制、勒索软件恢复</li></ul>') +
      `</div><div class="cons"><h4>${T('Limits', '局限')}</h4>` +
      TB('<ul><li>The wall is one pair’s CPU and memory — performance stops scaling</li><li>Beyond that, vendors <em>federate</em> pairs, which is not one bigger system</li><li>Not built for thousands of GPU clients reading in parallel</li></ul>',
        '<ul><li>瓶颈在于一对控制器的 CPU 和内存——性能无法继续扩展</li><li>再往上，厂商只能把多对控制器<em>联邦</em>起来，这并不等于一个更大的系统</li><li>不是为成千上万个 GPU 客户端并行读取而设计的</li></ul>') +
      `</div></div>` +
      UI.callout('why',
        `<p>FlashArray is the core of Everpure's revenue. Its “stateless controller” design is what makes ${G('ndu', 'non-disruptive upgrades')} routine — and that mechanism is the technical foundation of the Evergreen subscription model, a key differentiator versus Dell and NetApp.</p>`,
        `<p>FlashArray 是 Everpure 收入的核心。它的“无状态控制器”设计让${G('ndu', '不停机升级')}成为常规操作——这一机制正是 Evergreen 订阅模式的技术基础，也是相对 Dell 和 NetApp 的关键差异点。</p>`);
  }

  Atlas.addSection({
    id: SID, order: 20, group: 'learn', num: '2',
    kicker: { en: 'Part 2 · Architectures I', zh: '第 2 部分 · 架构（上）' },
    title: { en: 'How storage systems are built — arrays, clusters and disaggregation', zh: '存储系统如何构建——阵列、集群与解耦架构' },
    navTitle: { en: 'Architectures I', zh: '架构（上）' },
    lede: { en: 'Four ideas explain most of the market: the storage stack, the dual-controller array, the shared-nothing cluster and disaggregated shared-everything (DASE).', zh: '四个概念能解释市场的大部分：存储栈、双控制器阵列、无共享集群，以及解耦式全共享架构（DASE）。' },
    minutes: 20, chapters: [13, 14, 15, 16],
    subs: [
      { id: 'stack', title: { en: 'The stack', zh: '存储栈' } },
      { id: 'dual', title: { en: 'Dual-controller arrays', zh: '双控制器阵列' } },
      { id: 'sn', title: { en: 'Shared-nothing clusters', zh: '无共享集群' } },
      { id: 'dase', title: { en: 'Disaggregated shared-everything', zh: '解耦式全共享' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'stack', { en: 'The storage stack, layer by layer', zh: '逐层理解存储栈' }, '<p>TODO</p>') +
        UI.sub(SID, 'dual', { en: 'Dual-controller (scale-up) arrays', zh: '双控制器（纵向扩展）阵列' }, dualHTML()) +
        UI.sub(SID, 'sn', { en: 'Scale-out shared-nothing clusters', zh: '横向扩展的无共享集群' }, '<p>TODO</p>') +
        UI.sub(SID, 'dase', { en: 'Disaggregated shared-everything (DASE)', zh: '解耦式全共享（DASE）' }, '<p>TODO</p>');
      UI.walkthrough(root.querySelector(`#${SID}-wt-dual`), {
        title: { en: 'Walk through a dual-controller array', zh: '逐步看懂双控制器阵列' },
        svg: dualSvg, modes: dualModes,
        note: { en: 'Latency figures are an illustrative budget from the atlas (Ch 14), not a vendor benchmark.', zh: '延迟数字为图谱（第 14 章）中的示意预算，并非厂商基准测试结果。' },
      });
    },
  });
})();
