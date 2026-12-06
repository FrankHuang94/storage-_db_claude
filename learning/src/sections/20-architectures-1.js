/* Section: Architectures I — the storage stack, dual-controller arrays, shared-nothing clusters, DASE.
   Sources: atlas Ch 13, 14, 15, 16. The `dual` subsection is the quality-bar exemplar for all sections. */
(function () {
  const SID = 'arch1';

  Atlas.addTerms({
    nvram: { name: { en: 'NVRAM', zh: 'NVRAM（非易失性内存）' }, def: { en: 'Small, fast memory that survives power loss (DRAM/SRAM backed by capacitors or batteries). Arrays log incoming writes here so they can acknowledge in microseconds instead of waiting for flash.', zh: '一小块断电后仍能保存数据的高速内存（由电容或电池保护的 DRAM/SRAM）。阵列先把写入记在这里，从而能以微秒级确认写入，而不必等闪存写完。' } },
    alua: { name: { en: 'ALUA', zh: 'ALUA（非对称逻辑单元访问）' }, def: { en: 'A SCSI standard by which an array tells each host which paths to a volume are “optimized” (go straight to the owning controller) and which are “non-optimized” (one extra hop).', zh: 'SCSI 标准：阵列告诉主机，到某个卷的哪些路径是“优化”路径（直达所属控制器），哪些是“非优化”路径（要多绕一跳）。' } },
    ndu: { name: { en: 'Non-disruptive upgrade (NDU)', zh: '不停机升级（NDU）' }, def: { en: 'Replacing controller hardware or software while applications keep running — done as two planned failovers, one controller at a time.', zh: '在应用持续运行的情况下更换控制器硬件或软件——做法是两次计划内故障切换，每次只换一个控制器。' } },
    arch1_ftl: { name: { en: 'Flash translation layer (FTL)', zh: '闪存转换层（FTL）' }, def: { en: 'Logic inside an SSD controller that maps logical blocks to physical NAND pages, levels wear and runs garbage collection — the flash equivalent of a memory controller.', zh: 'SSD 控制器内部的逻辑，负责把逻辑块映射到物理 NAND 页、做磨损均衡并执行垃圾回收——相当于闪存世界里的内存控制器。' } },
    arch1_directflash: { name: { en: 'DirectFlash', zh: 'DirectFlash' }, def: { en: 'Everpure’s flash modules (DFMs) expose raw NAND to Purity, which does the FTL’s job — mapping, garbage collection, wear levelling — across all modules at once. Module capacity went from 75 TB (2023) to 150 TB.', zh: 'Everpure 的闪存模块（DFM）把裸 NAND 直接交给 Purity；由 Purity 对所有模块统一承担 FTL 的工作——映射、垃圾回收、磨损均衡。模块容量从 2023 年的 75 TB 增长到 150 TB。' } },
    arch1_ec: { name: { en: 'Erasure coding (EC)', zh: '纠删码（EC）' }, def: { en: 'Protection that splits data into k data strips plus m parity strips on different drives or nodes; any m can be lost. 8+2 spends 20% of raw capacity on protection; 146+4 spends 2.7%.', zh: '一种保护方式：把数据切成 k 个数据条带和 m 个校验条带，分散到不同驱动器或节点上，任意丢失 m 个都能恢复。8+2 要花 20% 的原始容量做保护；146+4 只花 2.7%。' } },
    arch1_chash: { name: { en: 'Consistent hashing / CRUSH', zh: '一致性哈希 / CRUSH' }, def: { en: 'Ways to compute where data lives instead of looking it up. Nodes and keys sit on a hash ring (or, in Ceph’s CRUSH, a host-and-rack hierarchy), so adding a node moves only about 1/(N+1) of the data.', zh: '通过计算而不是查表来确定数据位置的方法。节点和键被放在哈希环上（Ceph 的 CRUSH 则沿主机—机架层级映射），因此新增一个节点只需迁移约 1/(N+1) 的数据。' } },
    arch1_quorum: { name: { en: 'Quorum', zh: '仲裁（quorum）' }, def: { en: 'A small, odd-numbered group (for example 3 or 5 monitors) that must agree by majority before the cluster map changes. Five members tolerate two failures; in a network split only the majority side keeps writing.', zh: '由奇数个成员（如 3 或 5 个监视器）组成的小组，集群映射表的任何变更都须经其多数同意。5 个成员可容忍 2 个故障；发生网络分区时，只有多数一侧能继续写入。' } },
    arch1_eastwest: { name: { en: 'East-west traffic', zh: '东西向流量' }, def: { en: 'Traffic between storage nodes on the back-end network — replicas, erasure-coded strips, forwarded reads, rebalancing and rebuilds — as opposed to front-end traffic between clients and the system.', zh: '存储节点之间在后端网络上的流量——副本、纠删码条带、转发读取、再平衡和重建——区别于客户端与系统之间的前端流量。' } },
    arch1_scm: { name: { en: 'Storage-class memory (SCM)', zh: '存储级内存（SCM）' }, def: { en: 'Persistent media much faster than NAND (VAST began with Intel Optane and added Kioxia’s SLC-based FL6). In DASE it holds the shared write buffer and all metadata — about 0.9% of raw capacity in a VAST DF-3060V2 DBox.', zh: '比 NAND 快得多的持久化介质（VAST 最初使用 Intel Optane，后来加入 Kioxia 基于 SLC 的 FL6）。在 DASE 中它存放共享写缓冲和全部元数据——在 VAST DF-3060V2 DBox 中约占原始容量的 0.9%。' } },
    arch1_nvmeof: { name: { en: 'NVMe over Fabrics (NVMe-oF)', zh: 'NVMe over Fabrics（NVMe-oF）' }, def: { en: 'The NVMe command set carried over a network (RDMA, TCP or Fibre Channel) so a remote SSD looks almost local. Over RDMA it adds roughly 5–15 µs per I/O versus a local drive.', zh: '把 NVMe 命令集承载在网络上（RDMA、TCP 或 Fibre Channel），使远端 SSD 看起来几乎像本地盘。基于 RDMA 时，每次 I/O 比本地盘约多 5–15 µs。' } },
    arch1_pnfs: { name: { en: 'pNFS (parallel NFS)', zh: 'pNFS（并行 NFS）' }, def: { en: 'A standard extension of NFS: a metadata server hands the client a “layout”, and the client then reads and writes the data servers directly and in parallel — no proprietary client module needed.', zh: 'NFS 的标准扩展：元数据服务器向客户端下发“布局（layout）”，客户端随后直接、并行地读写数据服务器——无需专有客户端模块。' } },
  });

  // ================================================================ 1. THE STACK
  const STK = [
    [{ en: '1 · Application', zh: '1 · 应用' }, { en: 'decides what must be durable, and when', zh: '决定哪些数据必须持久化、何时持久化' }, 'client'],
    [{ en: '2 · File system / object API', zh: '2 · 文件系统 / 对象 API' }, { en: 'names → blocks or objects; namespace', zh: '名称 → 块或对象；命名空间' }, 'compute'],
    [{ en: '3 · Volume manager', zh: '3 · 卷管理器' }, { en: 'pools and remaps block addresses', zh: '池化并重映射块地址' }, 'compute'],
    [{ en: '4 · Protocol', zh: '4 · 协议' }, { en: 'SCSI/NVMe · NFS/SMB · S3', zh: 'SCSI/NVMe · NFS/SMB · S3' }, 'net'],
    [{ en: '5 · Network', zh: '5 · 网络' }, { en: 'FC · Ethernet · IB; PCIe in DAS', zh: 'FC · 以太网 · IB；DAS 中为 PCIe' }, 'net'],
    [{ en: '6 · Array software', zh: '6 · 阵列软件' }, { en: 'placement, EC, snapshots, reduction', zh: '放置、纠删码、快照、缩减' }, 'compute'],
    [{ en: '7 · SSD controller / FTL', zh: '7 · SSD 控制器 / FTL' }, { en: 'maps blocks to NAND pages; wear; GC', zh: '块到 NAND 页的映射；磨损；垃圾回收' }, 'memory'],
    [{ en: '8 · Media', zh: '8 · 介质' }, { en: 'NAND · storage-class memory · disk', zh: 'NAND · 存储级内存 · 磁盘' }, 'media'],
  ];
  // Which layer holds the main (filled) and secondary (ring) intelligence — atlas Ch 13, Fig 13.1.
  const STK_COLS = [
    { label: 'DAS', main: [2, 3], sec: [] },
    { label: { en: 'SAN\narray', zh: 'SAN\n阵列' }, main: [6], sec: [] },
    { label: { en: 'Shared-\nnothing', zh: '无共享' }, main: [6], sec: [5] },
    { label: 'DASE', main: [6], sec: [5] },
    { label: { en: 'Parallel\nFS', zh: '并行\n文件系统' }, main: [6], sec: [2] },
  ];
  const stkY = i => 52 + (i - 1) * 46; // layer i = 1..8, rows 40 px high
  const stkX = j => 290 + j * 58;      // architecture column centres
  const stackSvg = (() => {
    let s = '';
    STK_COLS.forEach((c, j) => { s += `<g style="font-weight:700">${Svg.text(stkX(j), 24, c.label, 'note', 'middle')}</g>`; });
    STK.forEach((r, k) => {
      const y = stkY(k + 1);
      s += `<line x1="266" y1="${y + 20}" x2="${stkX(4) + 20}" y2="${y + 20}" style="stroke:var(--line);stroke-dasharray:2 4"/>`;
      s += Svg.box(`a1s-n-${k + 1}`, 8, y, 250, 40, r[0], { kind: r[2], sub: r[1] });
    });
    const dot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="7.5" style="fill:var(--accent)"/>`;
    const ring = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="6.5" style="fill:var(--panel);stroke:var(--accent-2);stroke-width:2.6"/>`;
    STK_COLS.forEach((c, j) => {
      c.main.forEach(i => { s += dot(stkX(j), stkY(i) + 20); });
      c.sec.forEach(i => { s += ring(stkX(j), stkY(i) + 20); });
    });
    const y6 = stkY(6), y8 = stkY(8) + 40;
    s += `<path d="M546 ${y6} L556 ${y6} L556 ${y8} L546 ${y8}" style="fill:none;stroke:var(--c-everpure);stroke-width:2.4"/>`;
    s += Svg.text(564, (y6 + y8) / 2, { en: 'Everpure:\nPurity +\nDirectFlash\n(NAND bought)', zh: 'Everpure：\nPurity +\nDirectFlash\n（NAND 外购）' }, 'note', 'start');
    const ly = y8 + 24;
    s += dot(16, ly) + Svg.text(30, ly, { en: 'main intelligence: placement, protection, reduction, metadata', zh: '主要智能：放置、保护、缩减、元数据' }, 'note');
    s += ring(16, ly + 22) + Svg.text(30, ly + 22, { en: 'secondary: back-end network (scale-out) or client library (parallel FS)', zh: '次要智能：后端网络（横向扩展）或客户端库（并行文件系统）' }, 'note');
    return Svg.wrap(680, ly + 38, s);
  })();

  function stackHTML() {
    return TB(
      `<p>Every read or write passes through the same eight layers, from the application down to the flash cells. Architectures differ in <strong>which layer does the clever work</strong> — placing, protecting, shrinking and tracking data (the “intelligence”) — and on whose hardware it runs. Two questions decode any design: <em>where does the metadata live</em>, and <em>how many hops does a write cross before it is safe?</em></p>`,
      `<p>每一次读写都要穿过同样的八个层次，从应用一直到闪存单元。各种架构的区别在于<strong>哪一层承担巧妙的工作</strong>——放置、保护、缩减和追踪数据（即“智能”）——以及它跑在谁的硬件上。用两个问题就能拆解任何设计：<em>元数据存放在哪里？一次写入在安全之前要经过多少跳？</em></p>`) +
      UI.figure(stackSvg, {
        en: 'Same eight layers in every design; what differs is where the main intelligence sits (filled dots) and what extra the network must carry (rings). Everpure designs layers 6–7 and the flash module of layer 8 as one system, and buys the NAND. Redrawn from atlas Ch 13, Fig 13.1.',
        zh: '所有设计都有同样的八层；区别在于主要智能位于哪一层（实心点），以及网络还要额外承担什么（圆环）。Everpure 把第 6–7 层和第 8 层的闪存模块作为一个整体来设计，NAND 则外购。据图谱第 13 章图 13.1 重绘。',
      }) +
      TB(
        `<p>Read it top to bottom as the path of a database write. The <strong>application</strong> decides what must be durable (at commit). The <strong>file system</strong> turns a name such as <code>/db/redo01.log</code> into blocks and keeps the namespace. The <strong>volume manager</strong> remaps addresses. The <strong>protocol</strong> (NVMe, NFS, S3) and the <strong>network</strong> carry the command. <strong>Array software</strong> — Purity, ONTAP, VAST — places, protects and reduces the data. The SSD’s ${G('arch1_ftl', 'FTL')} maps it onto NAND pages, and the <strong>media</strong> stores it.</p>`,
        `<p>从上到下，把它当作一次数据库写入的路径来读。<strong>应用</strong>决定什么必须持久化（在提交时）。<strong>文件系统</strong>把 <code>/db/redo01.log</code> 这样的名称变成块，并维护命名空间。<strong>卷管理器</strong>重映射地址。<strong>协议</strong>（NVMe、NFS、S3）和<strong>网络</strong>负责传送命令。<strong>阵列软件</strong>——Purity、ONTAP、VAST——负责放置、保护和缩减数据。SSD 的 ${G('arch1_ftl', 'FTL')} 把数据映射到 NAND 页上，最后由<strong>介质</strong>保存。</p>`) +
      UI.callout('example',
        `<p><strong>One 4 KB database write.</strong> On a local NVMe SSD (DAS) it takes ~20–40 µs, acknowledged from the drive’s power-loss-protected DRAM. On a networked all-flash array it takes ~100–250 µs. The critical path (illustrative, order of magnitude):</p><ul><li>kernel file system and block layer ≈ 5–20 µs</li><li>NVMe-oF initiator ≈ 5–15 µs extra over RDMA (≈ 20–35 µs over TCP in early tests)</li><li>NIC plus 2–3 switch hops ≈ 1–5 µs</li><li>array software persisting to NVRAM ≈ 30–100 µs</li></ul><p>That is ≈ 45–165 µs one way; with the return trip and queueing, 100–250 µs. FlashArray//XL170 is quoted at 150 µs ${UI.claim('company')}. Note what is <em>not</em> on the list: programming the NAND, which happens later. The network and the software dominate — and the extra ~100 µs buys what DAS lacks: one copy shared by many hosts that survives a controller loss and is deduplicated, snapshotted and replicated.</p>`,
        `<p><strong>一次 4 KB 数据库写入。</strong>在本地 NVMe SSD（DAS）上约需 20–40 µs，由盘内带掉电保护的 DRAM 确认。在网络化全闪存阵列上约需 100–250 µs。关键路径（示意，数量级）：</p><ul><li>内核文件系统与块层 ≈ 5–20 µs</li><li>NVMe-oF 发起端：基于 RDMA 额外 ≈ 5–15 µs（早期测试中基于 TCP 为 ≈ 20–35 µs）</li><li>网卡加 2–3 跳交换机 ≈ 1–5 µs</li><li>阵列软件持久化到 NVRAM ≈ 30–100 µs</li></ul><p>单程合计 ≈ 45–165 µs；加上返回路径和排队，为 100–250 µs。FlashArray//XL170 所称为 150 µs ${UI.claim('company')}。注意清单里<em>没有</em>什么：NAND 编程——它稍后才进行。延迟由网络和软件主导，而多出的约 100 µs 换来了 DAS 所缺的能力：一份由多台主机共享的数据，能扛住控制器故障，并且经过去重、拥有快照和复制。</p>`) +
      `<h3>${T('How the intelligence moved', '智能如何迁移')}</h3>` +
      TB(`<p>Storage history is that intelligence moving to a new layer, each time to escape a bottleneck.</p>`,
        `<p>存储的历史，就是这份智能为了摆脱瓶颈而一次次迁移到新层次的历史。</p>`) +
      UI.timeline([
        { date: { en: '1956–1988', zh: '1956–1988 年' }, title: { en: 'Direct-attached: intelligence in the host', zh: '直连存储：智能在主机里' },
          text: { en: 'IBM’s 350 RAMAC ships the first commercial disk (1956); the Berkeley RAID paper puts protection in a controller (1988). The limit: capacity stranded inside each server.', zh: 'IBM 350 RAMAC 成为首款商用磁盘（1956）；Berkeley RAID 论文把保护功能放进控制器（1988）。局限：容量被困在每台服务器内部。' } },
        { date: { en: '1990s', zh: '1990 年代' }, title: { en: 'SAN and NAS: a shared, networked box', zh: 'SAN 与 NAS：共享的网络化设备' },
          text: { en: 'EMC Symmetrix (1990); NetApp founded to build dedicated file servers (1992); ANSI approves Fibre Channel FC-PH (1994). Sharing fixed stranded capacity; the new wall was the controller pair.', zh: 'EMC Symmetrix（1990）；NetApp 成立，打造专用文件服务器（1992）；ANSI 批准 Fibre Channel FC-PH（1994）。共享解决了容量被困的问题；新的瓶颈变成了那一对控制器。' } },
        { date: { en: '2003–2011', zh: '2003–2011 年' }, title: { en: 'Distributed: across commodity server clusters', zh: '分布式：分散到通用服务器集群' },
          text: { en: 'Google File System paper (2003); Amazon S3 launches and the Ceph paper appears (2006); Nutanix ships hyperconverged software (2011). Clusters escaped the controller limit.', zh: 'Google File System 论文（2003）；Amazon S3 上线、Ceph 论文发表（2006）；Nutanix 推出超融合软件（2011）。集群摆脱了控制器的限制。' } },
        { date: { en: '2012–2026', zh: '2012–2026 年' }, title: { en: 'Flash and disaggregation', zh: '闪存与分解式' },
          text: { en: 'Pure Storage ships FlashArray (2012); NVMe-oF 1.0 (2016); DirectFlash moves flash management into array software (2017); VAST emerges (2019); FlashBlade//EXA and NetApp AFX disaggregate (2025); NVIDIA’s STX runs storage services on BlueField-4 DPUs (2026). With flash, the bottleneck became the network and the software themselves.', zh: 'Pure Storage 推出 FlashArray（2012）；NVMe-oF 1.0 发布（2016）；DirectFlash 把闪存管理移入阵列软件（2017）；VAST 亮相（2019）；FlashBlade//EXA 与 NetApp AFX 走向分解式（2025）；NVIDIA STX 把存储服务放到 BlueField-4 DPU 上（2026）。有了闪存之后，瓶颈变成了网络和软件本身。' } },
      ]) +
      `<h3>${T('Everpure’s unusual choice: own layers 6 to 8', 'Everpure 的特别选择：掌控第 6 至第 8 层')}</h3>` +
      TB(
        `<p>Most array vendors stop at layer 6 and buy standard SSDs; software-only vendors stop above the hardware entirely. Everpure — and, notably, IBM with its own FlashCore Modules — goes further. With ${G('arch1_directflash', 'DirectFlash')}, Purity drives raw NAND and does the FTL’s job (placement, garbage collection, wear levelling) across all modules at once.</p>`,
        `<p>多数阵列厂商止步于第 6 层，外购标准 SSD；纯软件厂商则完全停留在硬件之上。Everpure——值得注意的是，还有拥有自研 FlashCore Modules 的 IBM——走得更远。借助 ${G('arch1_directflash', 'DirectFlash')}，Purity 直接驱动裸 NAND，对所有模块统一承担 FTL 的工作（数据放置、垃圾回收、磨损均衡）。</p>`) +
      UI.table(
        [{ en: 'Player', zh: '厂商' }, { en: 'Layers owned', zh: '掌控的层次' }, { en: 'What it implies', zh: '战略含义' }],
        [
          ['Everpure FlashArray / FlashBlade', { en: '6, 7 + module design for 8 (Purity + DirectFlash); buys NAND', zh: '第 6、7 层 + 第 8 层模块设计（Purity + DirectFlash）；外购 NAND' }, { en: 'Density and efficiency; NAND supply exposure', zh: '密度与效率优势；承担 NAND 供应敞口' }],
          [{ en: 'Everpure hyperscaler deals', zh: 'Everpure 超大规模云厂商订单' }, { en: '7 + module design (DirectFlash, flash management)', zh: '第 7 层 + 模块设计（DirectFlash、闪存管理）' }, { en: 'A layer sold on its own: the customer sources hardware; Everpure does not procure the NAND', zh: '一个单独出售的层：客户自行采购硬件；Everpure 不采购 NAND' }],
          ['IBM FlashSystem', { en: '6 and 7 (own FlashCore Modules)', zh: '第 6、7 层（自有 FlashCore Modules）' }, { en: 'The closest integrated rival', zh: '最接近的整合型对手' }],
          [{ en: 'Dell, NetApp arrays', zh: 'Dell、NetApp 阵列' }, { en: '6, on standard third-party SSDs', zh: '第 6 层，使用标准第三方 SSD' }, { en: 'Multi-source drives; adopt each SSD generation quickly', zh: '硬盘多源采购；快速采用每一代 SSD' }],
          ['VAST', { en: '6, plus enclosure designs; commodity SSDs', zh: '第 6 层，外加机箱设计；通用 SSD' }, { en: 'Software margin on partner hardware (Supermicro, HPE, Cisco)', zh: '在合作伙伴硬件（Supermicro、HPE、Cisco）上赚软件利润' }],
          [{ en: 'WEKA, Ceph, Nutanix', zh: 'WEKA、Ceph、Nutanix' }, { en: '6 (or 3 in HCI); software on commodity servers', zh: '第 6 层（HCI 中为第 3 层）；通用服务器上的软件' }, { en: 'Ride server cost curves; no hardware inventory', zh: '搭乘服务器成本曲线；无硬件库存' }],
          ['AWS', { en: 'All eight (own Nitro SSDs, rewritten FTL)', zh: '全部八层（自有 Nitro SSD，重写了 FTL）' }, { en: 'Proof that the largest buyers can build layer 7 themselves', zh: '证明最大的买家能够自建第 7 层' }],
        ]) +
      TB(
        `<p><strong>Why fold the FTL into array software?</strong> A standard SSD’s FTL works blind: it cannot know which blocks the array is about to overwrite, so garbage collection may copy data that is about to die, and every drive carries its own spare area and DRAM. The DRAM bill grows with the drive: one 4-byte map entry per 4 KB page is 1 TB ÷ 4 KB × 4 B ≈ <strong>1 GB of DRAM per TB</strong>, or ~150 GB for a 150 TB drive. Purity already keeps metadata for deduplication and snapshots, so absorbing the map lets module capacity scale without that bill: DirectFlash Modules went from 75 TB (2023) to 150 TB, with 300 TB reported in August 2026 (general-availability date not confirmed).</p>`,
        `<p><strong>为什么要把 FTL 并入阵列软件？</strong>标准 SSD 的 FTL 是“盲目”工作的：它不知道阵列即将覆盖哪些块，因此垃圾回收时可能搬运即将失效的数据，而且每块盘都自带预留空间和 DRAM。DRAM 成本随盘的容量增长：每 4 KB 页对应一个 4 字节映射条目，即 1 TB ÷ 4 KB × 4 B ≈ <strong>每 TB 1 GB DRAM</strong>，一块 150 TB 的盘就要约 150 GB。Purity 本来就为去重和快照维护元数据，把映射并进来，模块容量就能扩展而无需承担这笔 DRAM 成本：DirectFlash 模块从 2023 年的 75 TB 增长到 150 TB，2026 年 8 月有报道称已达 300 TB（正式上市日期尚未确认）。</p>`) +
      UI.callout('bridge',
        `<p>Computing runs application → compiler → ISA → microarchitecture → memory controller → DRAM cells, and profit follows layer ownership. NVIDIA owns CUDA, the compiler and the silicon and posted a 71.1% GAAP gross margin in FY26; Everpure posted 70.4% GAAP in FY26; Supermicro, assembling servers largely from bought-in parts, 11.1% in FY25. In storage, the FTL plays the memory controller: whoever owns it decides how much raw NAND capability reaches the customer, and at what DRAM and spare-capacity cost. (Layers are not the whole margin story — R&amp;D intensity and scale matter too.)</p>`,
        `<p>计算从应用到编译器、ISA、微架构、内存控制器，再到 DRAM 单元，利润跟随层次的掌控权分布。NVIDIA 掌控 CUDA、编译器和芯片，2026 财年 GAAP 毛利率为 71.1%；Everpure 2026 财年 GAAP 毛利率为 70.4%；主要用外购零部件组装服务器的 Supermicro，2025 财年为 11.1%。在存储中，FTL 扮演内存控制器的角色：谁掌控它，谁就决定有多少裸 NAND 能力能传递给客户，以及要付出多少 DRAM 和预留容量成本。（层次并不能解释全部利润差异；研发强度和规模同样重要。）</p>`) +
      UI.callout('caution',
        `<p>Software-only vendors (WEKA, Ceph) ride server and SSD cost curves for free, run in any cloud and focus all R&amp;D on one layer. Array vendors on standard SSDs multi-source drives and adopt each SSD generation once it is qualified. Everpure must engineer modules for every NAND generation and carries supply risk — it raised prices in February 2026 as NAND costs surged. AWS’s Nitro SSD, claimed at 60% lower latency than OEM drives ${UI.claim('company')}, proves the largest buyers can build layer 7 themselves; NVMe Flexible Data Placement lets any array steer placement on standard SSDs, narrowing (not erasing) the advantage. The licensing thesis therefore rests on staying ahead in time-to-capacity, not on the layer being impossible to copy.</p>`,
        `<p>纯软件厂商（WEKA、Ceph）免费搭乘服务器和 SSD 的成本曲线，可在任何云中运行，并把研发全部集中在一个层次上。采用标准 SSD 的阵列厂商可以多源采购硬盘，每一代 SSD 一经认证即可采用。Everpure 则必须为每一代 NAND 设计模块，并承担供应风险——2026 年 2 月 NAND 成本飙升时，它上调了价格。AWS 的 Nitro SSD 号称延迟比 OEM 硬盘低 60% ${UI.claim('company')}，证明最大的买家能够自建第 7 层；NVMe 灵活数据放置（FDP）让任何阵列都能在标准 SSD 上引导数据放置，缩小（而非消除）了这一优势。因此，授权业务的逻辑建立在保持容量上市时间（time-to-capacity）领先之上，而不是建立在这一层无法被复制之上。</p>`,
        { en: 'Steelman the alternatives', zh: '替代方案的最强版本论证', icon: '⚖' }) +
      UI.callout('why',
        `<p>Vertical integration is a bet, not a default. It buys density and efficiency, and it created a <strong>separately licensable layer</strong>: Everpure’s hyperscaler design wins license DirectFlash modules and flash management without the array software, on hardware the customer sources. The price is more R&amp;D and NAND exposure. Options a strategy team might evaluate, based on public information: how far to license layers 7 and 8, and whether FlashBlade//EXA’s third-party data nodes (below) dilute the integration thesis or extend Purity’s reach.</p>`,
        `<p>垂直整合是一种押注，而非默认选项。它带来密度和效率，还造就了一个<strong>可单独授权的层</strong>：Everpure 的超大规模云厂商设计导入授权的是 DirectFlash 模块和闪存管理，不含阵列软件，运行在客户自行采购的硬件上。代价是更高的研发投入和 NAND 敞口。基于公开信息，战略团队可评估的选项包括：对第 7、8 层的授权应走多远；以及 FlashBlade//EXA 采用第三方数据节点（见下文）是稀释了整合逻辑，还是扩展了 Purity 的覆盖范围。</p>`);
  }

  // ================================================================ 3. SHARED-NOTHING (walkthrough)
  const snX = i => 12 + (i - 1) * 128; // node group x, i = 1..5 (group 116 wide)
  const snSvg = (() => {
    let s = Svg.box('sn-n-client', 140, 10, 156, 44, { en: 'Client', zh: '客户端' }, { kind: 'client', sub: { en: 'file or object request', zh: '文件或对象请求' } }) +
      Svg.box('sn-n-map', 400, 10, 240, 44, { en: 'Quorum · cluster map', zh: '仲裁 · 集群映射表' }, { kind: 'memory', sub: { en: 'kept by nodes 1–3 (majority rules)', zh: '由节点 1–3 维护（多数决）' } }) +
      Svg.edge('sn-e-front', [[218, 54], [218, 116]], { label: { en: 'front-end', zh: '前端' }, lx: 256, ly: 80 }) +
      Svg.edge('sn-e-bus', [[12, 258], [640, 258]], { arrow: false });
    for (let i = 1; i <= 5; i++) {
      const gx = snX(i), cx = gx + 58;
      s += Svg.group(gx, 92, 116, 134, i === 5 ? { en: 'Node 5 (new)', zh: '节点 5（新增）' } : { en: `Node ${i}`, zh: `节点 ${i}` }, `sn-g${i}`) +
        Svg.box(`sn-n-c${i}`, gx + 8, 116, 100, 40, { en: 'CPU · NVRAM', zh: 'CPU · NVRAM' }, { kind: 'compute' }) +
        Svg.edge(`sn-e-cd${i}`, [[cx, 156], [cx, 172]], { arrow: false }) +
        Svg.box(`sn-n-d${i}`, gx + 8, 172, 100, 40, { en: 'Own SSDs', zh: '自有 SSD' }, { kind: 'media' }) +
        Svg.edge(`sn-e-b${i}`, [[cx, 226], [cx, 258]], { arrow: false });
    }
    s += Svg.text(326, 276, { en: 'back-end (east-west) network: replicas, strips, forwarded reads, rebuilds', zh: '后端（东西向）网络：副本、条带、转发读取、重建' }, 'elabel', 'middle');
    return Svg.wrap(652, 290, s);
  })();
  const SN_NEW = ['sn-g5', 'sn-n-c5', 'sn-n-d5', 'sn-e-cd5', 'sn-e-b5'];
  const snModes = [
    { key: 'write', label: { en: 'Write', zh: '写入' }, steps: [
      { title: { en: 'Client writes to any node', zh: '客户端写入任一节点' }, token: 'sn-n-client', hl: ['sn-n-client', 'sn-e-front', 'sn-n-c2'],
        text: { en: 'A client writes 1 MB to file F. It may connect to any node; Node 2 takes the request and becomes the <strong>coordinator</strong>.', zh: '客户端向文件 F 写入 1 MB。它可以连接任一节点；节点 2 接下请求，成为<strong>协调节点</strong>。' } },
      { title: { en: 'Compute where it goes — no lookup', zh: '计算数据去向——无需查表' }, token: 'sn-n-c2', hl: ['sn-n-c2', 'sn-n-map'],
        text: { en: '<p>Node 2 hashes (file, offset) against its cached copy of the cluster map. The answer — here “copies on Nodes 2, 3 and 4” — needs no central directory: any node holding the same map computes the same result.</p><p>Requests carry the map’s version (its “epoch”), so a node with a stale view is caught.</p>', zh: '<p>节点 2 用它缓存的集群映射表对（文件，偏移量）做哈希。结果——这里是“副本放在节点 2、3、4”——无需查询任何中心目录：持有同一张映射表的节点都会算出相同答案。</p><p>请求会带上映射表的版本号（epoch），因此持有过期视图的节点会被发现。</p>' } },
      { title: { en: 'Persist locally, fan out east-west', zh: '本地持久化，东西向分发' }, token: 'sn-n-c3', hl: ['sn-n-c2', 'sn-e-b2', 'sn-e-bus', 'sn-e-b3', 'sn-e-b4', 'sn-n-c3', 'sn-n-c4'],
        text: { en: 'Node 2 logs the data in its own NVRAM and sends two replica copies over the back-end to Nodes 3 and 4, which log them in theirs. (Under 8+2 erasure coding it would instead split the write into 10 strips for 10 nodes in distinct failure domains.)', zh: '节点 2 把数据记入自己的 NVRAM，并通过后端网络把两份副本发给节点 3 和 4，由它们各自记入 NVRAM。（若采用 8+2 纠删码，则会把这次写入切成 10 个条带，发往位于不同故障域的 10 个节点。）' } },
      { title: { en: 'ACK after every copy is durable', zh: '所有副本持久化后才确认' }, token: 'sn-n-client', hl: ['sn-n-client', 'sn-e-front', 'sn-n-c2'],
        text: { en: 'Only when all copies (or strips) are safe on peers does Node 2 acknowledge — so write latency always includes at least one back-end round trip. Each node later flushes to its own SSDs.', zh: '只有当所有副本（或条带）都在对等节点上安全落地后，节点 2 才确认——因此写延迟至少包含一次后端往返。之后各节点再把数据刷入自己的 SSD。' } },
      { title: { en: 'Worked example: what the back-end carries', zh: '算例：后端要承载多少流量' }, hl: ['sn-e-bus', 'sn-e-b2', 'sn-e-b3', 'sn-e-b4'],
        text: { en: '<p>A client writes 1 GB/s. Three-way replication sends 2 GB/s of replicas (up to 3 GB/s if the coordinator first forwards to a different primary). 8+2 EC sends 10 ÷ 8 = 1.25 GB/s of strips.</p><p>Against ~4× in DASE, shared-nothing is <strong>cheaper on writes</strong>. Its cost shows up on reads.</p>', zh: '<p>客户端以 1 GB/s 写入。三副本要发送 2 GB/s 的副本流量（若协调节点先转发给另一个主节点，最多 3 GB/s）。8+2 纠删码发送 10 ÷ 8 = 1.25 GB/s 的条带。</p><p>与 DASE 约 4 倍的放大相比，无共享<strong>在写入上更省</strong>。它的代价体现在读取上。</p>' } },
    ] },
    { key: 'read', label: { en: 'Read', zh: '读取' }, steps: [
      { title: { en: 'Client asks Node 2', zh: '客户端向节点 2 请求' }, token: 'sn-n-client', hl: ['sn-n-client', 'sn-e-front', 'sn-n-c2'],
        text: { en: 'The client reads offset X of file F through Node 2, its coordinator.', zh: '客户端通过协调节点 2 读取文件 F 的偏移量 X。' } },
      { title: { en: 'Check cache, resolve the layout', zh: '查缓存，解析布局' }, token: 'sn-n-c2', hl: ['sn-n-c2', 'sn-n-map'],
        text: { en: 'Node 2 checks its DRAM cache, then computes which nodes hold the strips it needs.', zh: '节点 2 先查自己的 DRAM 缓存，再计算所需条带分别在哪些节点上。' } },
      { title: { en: 'Local strips: read its own SSDs', zh: '本地条带：读自己的 SSD' }, token: 'sn-n-d2', hl: ['sn-n-c2', 'sn-e-cd2', 'sn-n-d2'],
        text: { en: 'With data spread evenly over N nodes, only 1/N of it is local — here one strip in four.', zh: '数据均匀分布在 N 个节点上时，只有 1/N 在本地——这里是四个条带中的一个。' } },
      { title: { en: 'Most bytes come from peers', zh: '大部分字节来自对等节点' }, token: 'sn-n-c4', hl: ['sn-e-bus', 'sn-e-b1', 'sn-e-b2', 'sn-e-b3', 'sn-e-b4', 'sn-n-c1', 'sn-n-c3', 'sn-n-c4', 'sn-n-d1', 'sn-n-d3', 'sn-n-d4'],
        text: { en: '<p>The rest is requested from the owner nodes over the back-end. At 4 nodes that is 3/4 of the bytes; at 16 nodes, 15/16 ≈ <strong>94%</strong>. The back-end must be sized at least as large as the front-end.</p><p>Smart clients (Ceph’s, WEKA’s) skip this hop by reading the owners directly.</p>', zh: '<p>其余部分要通过后端向属主节点请求。4 个节点时是 3/4 的字节；16 个节点时为 15/16 ≈ <strong>94%</strong>。因此后端网络的规格至少要与前端相当。</p><p>智能客户端（Ceph、WEKA 的客户端）直接从属主节点读取，省掉这一跳。</p>' } },
      { title: { en: 'Stitch and return', zh: '拼接后返回' }, token: 'sn-n-client', hl: ['sn-n-client', 'sn-e-front', 'sn-n-c2'],
        text: { en: 'Node 2 reassembles the peers’ answers and returns the data. A hot file — one checkpoint read by 1,000 GPUs — still lands on its owners: hashing spreads keys, not load.', zh: '节点 2 把对等节点返回的结果拼接起来交给客户端。热点文件——比如一个被 1,000 块 GPU 同时读取的检查点——仍然压在它的属主节点上：哈希分散的是键，而不是负载。' } },
    ] },
    { key: 'fail', label: { en: 'Node 3 fails', zh: '节点 3 故障' }, fail: true, failIds: ['sn-n-c3', 'sn-n-d3', 'sn-e-b3', 'sn-e-cd3'], steps: [
      { title: { en: 'Node 3 goes silent', zh: '节点 3 失联' }, hl: [],
        text: { en: '<p>Node 3’s CPUs and drives vanish together: 1/N of the capacity <em>and</em> of the performance. A grace timer starts — if it was just a reboot and the node returns in time, only the changes made while it was away are resynced.</p>', zh: '<p>节点 3 的 CPU 和驱动器一起消失：损失 1/N 的容量，<em>也</em>损失 1/N 的性能。宽限计时器启动——如果只是重启且及时恢复，只需重新同步离线期间的变更。</p>' } },
      { title: { en: 'The quorum publishes a new map', zh: '仲裁发布新的映射表' }, token: 'sn-n-map', hl: ['sn-n-map', 'sn-n-c1', 'sn-n-c2'],
        text: { en: '<p>The timer expires. Node 3 was one of three map keepers; Nodes 1 and 2 are still a majority (2 of 3), so they commit a new map epoch marking it out. Its data is served degraded, rebuilt on the fly from replicas or parity.</p><p>Had the network split the cluster in two, only the majority side could keep writing — the minority stops, by design.</p>', zh: '<p>计时器到期。节点 3 是三个映射表维护者之一；节点 1 和 2 仍构成多数（3 个中的 2 个），于是它们提交新的映射表 epoch，把节点 3 标记为下线。它的数据以降级方式提供，从副本或校验中实时重构。</p><p>如果网络把集群一分为二，只有多数一侧能继续写入——少数一侧按设计停止。</p>' } },
      { title: { en: 'Many-to-many rebuild', zh: '多对多重建' }, token: 'sn-n-d4', hl: ['sn-e-bus', 'sn-e-b1', 'sn-e-b2', 'sn-e-b4', 'sn-n-c1', 'sn-n-c2', 'sn-n-c4', 'sn-n-d1', 'sn-n-d2', 'sn-n-d4'],
        text: { en: 'Every survivor reads the surviving copies or strips and writes the missing pieces into spare space on many nodes. It is parallel — but it is heavy east-west traffic: under 8+2 EC, 9 bytes cross the network for every byte restored.', zh: '每个幸存节点读取幸存的副本或条带，把缺失部分写入多个节点的空闲空间。重建是并行的——但东西向流量很大：在 8+2 纠删码下，每恢复 1 字节就有 9 字节穿越网络。' } },
      { title: { en: 'How long? Hours to days', zh: '要多久？数小时到数天' }, hl: ['sn-e-bus'],
        text: { en: '<p>A node of 24 × 30.72 TB drives at 80% full holds 590 TB. At 2 GB/s donated per survivor, a 10-node cluster needs ~<strong>82 hours</strong>, a 64-node cluster ~12 hours; 122.88 TB drives take four times longer. Until it finishes, a second failure is the risk — hence a free-space reserve, often one node’s worth.</p>', zh: '<p>一个装有 24 × 30.72 TB 驱动器、80% 已满的节点存有 590 TB。若每个幸存节点贡献 2 GB/s，10 节点集群需约 <strong>82 小时</strong>，64 节点集群约 12 小时；换成 122.88 TB 驱动器则要四倍时间。重建完成前，第二次故障就是风险所在——所以通常要预留相当于一个节点的空闲空间。</p>' } },
    ] },
    { key: 'add', label: { en: 'Add a node', zh: '新增节点' }, steps: [
      { title: { en: 'Plug in Node 5', zh: '接入节点 5' }, token: 'sn-n-c5', hl: ['sn-n-c5', 'sn-n-d5', 'sn-e-cd5', 'sn-e-b5'],
        text: { en: 'CPU, cache, capacity and network ports arrive together — the whole node is the unit of growth.', zh: 'CPU、缓存、容量和网络端口一起到来——扩展单位是一整个节点。' } },
      { title: { en: 'The quorum commits a new map', zh: '仲裁提交新的映射表' }, token: 'sn-n-map', hl: ['sn-n-map'],
        text: { en: 'A new map epoch includes Node 5. Each node computes which placement groups or stripes now belong to the newcomer.', zh: '新的映射表 epoch 纳入了节点 5。每个节点各自计算哪些放置组（PG）或条带现在归新节点所有。' } },
      { title: { en: 'Move only the fair share', zh: '只迁移应分担的份额' }, token: 'sn-n-d5', hl: ['sn-e-bus', 'sn-e-b1', 'sn-e-b2', 'sn-e-b3', 'sn-e-b4', 'sn-e-b5', 'sn-n-d5'],
        text: { en: '<p>With consistent hashing or CRUSH only ≈ 1/(N+1) of the data moves — here 1/5 = 20%; at 64 nodes about 1.5%. Naive “hash mod N” would reshuffle 80–98%.</p><p>The copy is throttled in the background; old copies are deleted only once the new ones are durable.</p>', zh: '<p>采用一致性哈希或 CRUSH 时，只有约 1/(N+1) 的数据需要迁移——这里是 1/5 = 20%；64 个节点时约 1.5%。朴素的“hash mod N”会打乱 80–98% 的数据。</p><p>复制在后台限速进行；新副本持久化之后才删除旧副本。</p>' } },
      { title: { en: 'Balanced — but bundled', zh: '均衡了——但是捆绑的' }, hl: ['sn-n-c1', 'sn-n-c2', 'sn-n-c3', 'sn-n-c4', 'sn-n-c5', 'sn-n-d1', 'sn-n-d2', 'sn-n-d3', 'sn-n-d4', 'sn-n-d5'],
        text: { en: '<p>Each node now holds about 1/5 of the data. The catch is <strong>bundled scaling</strong>: if you needed only capacity, you also bought CPUs; if you needed only throughput, you bought idle terabytes. That is exactly the wall DASE attacks.</p>', zh: '<p>现在每个节点约持有 1/5 的数据。问题在于<strong>捆绑式扩展</strong>：如果你只需要容量，也得为 CPU 买单；如果只需要吞吐，就得为闲置的 TB 买单。这正是 DASE 所针对的瓶颈。</p>' } },
    ] },
  ];
  snModes.forEach(m => { if (m.key !== 'add') m.steps.forEach(st => { st.dim = (st.dim || []).concat(SN_NEW); }); });

  function snHTML() {
    return TB(
      `<p>The scale-out alternative: a cluster of identical servers (“nodes”), each owning its own CPUs, memory and drives. You grow by adding whole nodes. No node can touch another’s drives — to reach those bytes it must ask the owner’s CPU over the network. Dell PowerScale (Isilon), WEKA, Ceph, Qumulo and Nutanix work this way; NetApp ONTAP does at the level of HA pairs.</p>`,
      `<p>横向扩展的另一条路：由一组相同的服务器（“节点”）组成集群，每个节点各自拥有 CPU、内存和驱动器。扩容就是加一整个节点。任何节点都不能直接访问别人的驱动器——要拿到那些字节，必须通过网络去请求属主节点的 CPU。Dell PowerScale（Isilon）、WEKA、Ceph、Qumulo 和 Nutanix 都采用这种方式；NetApp ONTAP 则在 HA 对层面采用。</p>`) +
      `<div id="${SID}-wt-sn"></div>` +
      TB(
        `<p><strong>Placement is computed, not looked up.</strong> A central table of every object’s location would become the bottleneck, so every node runs the same function. ${G('arch1_chash', 'Consistent hashing')} puts nodes and keys on a ring (Karger et al., 1997; Amazon’s Dynamo added “virtual nodes” in 2007). Ceph’s CRUSH (2006) hashes objects into placement groups and maps each one down a host-and-rack hierarchy under rules such as “three copies in three racks”. The one thing that cannot be sharded is the <strong>cluster map</strong> — membership, health, placement rules — which a small ${G('arch1_quorum', 'quorum')} owns (in Ceph, monitors agreeing by Paxos and majority vote). Everything else — replicas, ${G('arch1_ec', 'erasure-coded')} strips, forwarded reads, rebuilds — is ${G('arch1_eastwest', 'east-west traffic')}.</p>`,
        `<p><strong>数据放置靠计算，不靠查表。</strong>一张记录所有对象位置的中心表会成为瓶颈，所以每个节点都运行同一个函数。${G('arch1_chash', '一致性哈希')}把节点和键放在一个环上（Karger 等，1997；Amazon 的 Dynamo 在 2007 年加入了“虚拟节点”）。Ceph 的 CRUSH（2006）先把对象哈希到放置组，再按“三份副本放在三个机架”之类的规则，沿主机—机架层级把每个放置组映射到驱动器。唯一无法分片的是<strong>集群映射表</strong>——成员关系、健康状况、放置规则——由一个小规模的${G('arch1_quorum', '仲裁')}掌管（在 Ceph 中由监视器通过 Paxos 和多数投票达成一致）。其余一切——副本、${G('arch1_ec', '纠删码')}条带、转发读取、重建——都是${G('arch1_eastwest', '东西向流量')}。</p>`) +
      UI.callout('bridge',
        `<p>Shared-nothing is a multi-socket NUMA server at datacenter scale: a remote access crosses the interconnect to another socket’s memory controller. Directory-based coherence is the closer parallel — every object has a home (owner) node, and a hot key serializes there like a contended cache line at its home directory. Hashing keys across nodes is address interleaving across DRAM channels and LLC slices, with one difference: a memory system never re-interleaves at run time; a cluster must, under live I/O.</p>`,
        `<p>无共享就是数据中心规模的多路 NUMA 服务器：远程访问要经互连到达另一个插槽的内存控制器。更贴切的类比是基于目录的缓存一致性——每个对象都有一个归属（属主）节点，热点键会在那里被串行化，就像存在争用的缓存行在其归属目录处排队。把键哈希到各节点，就是把地址交织到各 DRAM 通道和 LLC 切片上，区别只有一点：内存系统从不在运行时重新交织，而集群必须在承载在线 I/O 的同时完成这件事。</p>`) +
      `<div class="figure">` + Charts.bar({
        title: { en: 'Illustrative: hours to rebuild one lost node (80% full, 8+2 EC, 2 GB/s donated per surviving node)', zh: '示意：重建一个丢失节点所需小时数（80% 已满，8+2 纠删码，每个幸存节点贡献 2 GB/s）' },
        categories: [{ en: '10 nodes', zh: '10 个节点' }, { en: '64 nodes', zh: '64 个节点' }, { en: '252 nodes', zh: '252 个节点' }],
        series: [
          { name: { en: '24 × 30.72 TB drives per node', zh: '每节点 24 × 30.72 TB 驱动器' }, values: [81.9, 11.7, 2.9], color: 'var(--accent)' },
          { name: { en: '24 × 122.88 TB drives per node', zh: '每节点 24 × 122.88 TB 驱动器' }, values: [327.7, 46.8, 11.7], color: 'var(--accent-2)' },
        ],
        unit: { en: 'hours', zh: '小时' }, height: 240, fmt: v => Fmt.num(v, v > 0 && v < 10 ? 1 : 0),
      }) + `<div class="caption">${T('Atlas Ch 15, Fig 15.6 — illustrative worked example, not vendor data. 252 nodes is PowerScale’s maximum cluster size.', '图谱第 15 章图 15.6——示意算例，并非厂商数据。252 个节点是 PowerScale 的最大集群规模。')}</div></div>` +
      UI.callout('example',
        `<p><strong>Rebuild math.</strong> A node of 24 × 30.72 TB drives at 80% full holds 590 TB. Under 8+2 EC each rebuilt strip reads 8 strips and writes 1, so 9 bytes cross the network per byte restored. If each survivor donates 2 GB/s, a 10-node cluster restores 9 × 2 ÷ 9 = 2 GB/s: about <strong>82 hours</strong>. At 64 nodes, ~12 hours. With 122.88 TB drives, four times longer. Real systems show the same scale: at Facebook, recovering Reed-Solomon-coded data added more than 100 TB a day of cross-rack traffic; locally repairable codes roughly halve repair traffic.</p>`,
        `<p><strong>重建的算术。</strong>一个装有 24 × 30.72 TB 驱动器、80% 已满的节点存有 590 TB。在 8+2 纠删码下，每重建一个条带要读取 8 个条带、写入 1 个，因此每恢复 1 字节就有 9 字节穿越网络。若每个幸存节点贡献 2 GB/s，10 节点集群的恢复速率为 9 × 2 ÷ 9 = 2 GB/s：约 <strong>82 小时</strong>。64 个节点时约 12 小时。换成 122.88 TB 驱动器，要四倍时间。真实系统的量级也是如此：在 Facebook，恢复 Reed-Solomon 编码的数据每天增加超过 100 TB 的跨机架流量；局部可修复码可使修复流量大致减半。</p>`) +
      UI.table(
        [{ en: 'System', zh: '系统' }, { en: 'How it is built', zh: '构建方式' }, { en: 'Worth knowing', zh: '值得了解' }],
        [
          ['Dell PowerScale (OneFS)', { en: '3–252 nodes, each with its own drives; Reed-Solomon EC across nodes, metadata mirrored', zh: '3–252 个节点，各自拥有驱动器；跨节点 Reed-Solomon 纠删码，元数据镜像' }, { en: 'The unstructured-data incumbent; OneFS 9.15 claims up to 35 GB/s reads per next-gen node and makes pNFS GA', zh: '非结构化数据领域的传统厂商；OneFS 9.15 宣称新一代节点每节点读取最高 35 GB/s，并使 pNFS 正式可用' }],
          ['WEKA NeuralMesh', { en: 'Software on commodity or cloud servers; stripes of 3–16 data + 2–4 parity strips', zh: '运行在通用服务器或云服务器上的软件；条带由 3–16 个数据条带加 2–4 个校验条带组成' }, { en: 'Data and metadata on all nodes; NeuralMesh 6 announced July 2026', zh: '数据和元数据分布在所有节点上；NeuralMesh 6 于 2026 年 7 月发布' }],
          ['Ceph (RADOS)', { en: 'One OSD daemon per drive; monitors hold the quorum; CRUSH placement', zh: '每块驱动器一个 OSD 守护进程；监视器负责仲裁；CRUSH 放置' }, { en: 'Open source; Red Hat bought Inktank for ~US$175M (2014)', zh: '开源；Red Hat 于 2014 年以约 US$175M 收购 Inktank' }],
          ['Qumulo', { en: 'Software on commodity or cloud nodes', zh: '运行在通用节点或云节点上的软件' }, { en: 'Software-only since 2024', zh: '自 2024 年起转为纯软件' }],
          [{ en: 'NetApp ONTAP cluster', zh: 'NetApp ONTAP 集群' }, { en: 'HA pairs federated over a cluster interconnect; each pair owns its aggregates', zh: '通过集群互连联合起来的 HA 对；每个 HA 对拥有自己的聚合' }, { en: 'Up to 24 nodes (NAS) / 12 (SAN); AFX (2025) moves ONTAP to shared media', zh: '最多 24 个节点（NAS）/ 12 个（SAN）；AFX（2025）使 ONTAP 转向共享介质' }],
          [{ en: 'Nutanix (HCI)', zh: 'Nutanix（HCI）' }, { en: 'One controller VM per node; replication factor 2 or 3', zh: '每个节点一个控制器虚拟机；复制因子 2 或 3' }, { en: 'Supports FlashArray as external storage since 2025', zh: '自 2025 年起支持 FlashArray 作为外部存储' }],
          ['Everpure FlashBlade//S', { en: 'Chassis of 7–10 blades, each with 1–4 DirectFlash Modules, so compute and capacity are sized separately; namespace split into “authorities” on blades', zh: '每个机箱 7–10 个刀片，每个刀片装 1–4 个 DirectFlash 模块，计算与容量可分别配置；命名空间被划分为运行在刀片上的“authority”' }, { en: 'Everpure calls it “partitioned-writer”: partitioned ownership, with flash and NVRAM managed globally — not shared-everything', zh: 'Everpure 称之为“partitioned-writer（分区写入者）”：归属分区，闪存与 NVRAM 全局管理——不是全共享' }],
        ]) +
      `<div class="prosCons"><div class="pros"><h4>${T('Strengths', '优势')}</h4>` +
      TB('<ul><li>Linear add-a-node growth on commodity servers; no special fabric</li><li>Cheaper on the network for writes than DASE (1.25–3 GB/s per GB/s written)</li><li>No controller pair to outgrow; parallel, many-to-many rebuilds</li><li>Rolling node-by-node upgrades; mixed hardware generations</li></ul>',
        '<ul><li>加节点即线性增长，使用通用服务器，无需专用网络</li><li>写入的网络开销低于 DASE（每 1 GB/s 写入产生 1.25–3 GB/s）</li><li>没有需要“长大”的控制器对；并行、多对多重建</li><li>逐节点滚动升级；可混用多代硬件</li></ul>') +
      `</div><div class="cons"><h4>${T('Limits', '局限')}</h4>` +
      TB('<ul><li><strong>Bundled scaling:</strong> capacity buyers pay for idle CPUs, throughput buyers for idle terabytes</li><li>Most reads hop through a peer unless clients are smart</li><li><strong>Rebuild storms</strong> grow with drive size; small clusters need narrow stripes or replication (N+M EC needs ≥ 2M+1 nodes)</li><li>Hot spots and membership limits: PowerScale tops out at 252 nodes, ONTAP at 24 (NAS) / 12 (SAN)</li></ul>',
        '<ul><li><strong>捆绑式扩展：</strong>要容量的买家为闲置 CPU 付费，要吞吐的买家为闲置 TB 付费</li><li>除非使用智能客户端，大多数读取要经对等节点中转</li><li><strong>重建风暴</strong>随驱动器容量变大而加剧；小集群只能用窄条带或复制（N+M 纠删码需要 ≥ 2M+1 个节点）</li><li>热点与成员数上限：PowerScale 最多 252 个节点，ONTAP 最多 24 个（NAS）/ 12 个（SAN）</li></ul>') +
      `</div></div>` +
      UI.callout('caution',
        `<ul><li>“FlashBlade//S is shared-everything, like VAST.” Everpure calls Purity//FB a <em>partitioned-writer</em> design: blades own slices of the namespace, while flash and NVRAM are managed globally. (One Pure data sheet even calls FlashBlade shared-nothing.)</li><li>“Consistent hashing balances load.” It balances <em>keys</em>, not skewed access.</li><li>“Ceph is free.” The operators, spare capacity and rebuild risk are not.</li></ul>`,
        `<ul><li>“FlashBlade//S 是全共享的，和 VAST 一样。”Everpure 称 Purity//FB 为 <em>partitioned-writer</em> 设计：各刀片拥有命名空间的一部分，而闪存和 NVRAM 由全局统一管理。（Pure 的一份数据表甚至把 FlashBlade 称为无共享。）</li><li>“一致性哈希能均衡负载。”它均衡的是<em>键</em>，而不是有偏斜的访问。</li><li>“Ceph 是免费的。”运维人员、预留容量和重建风险都不免费。</li></ul>`,
        { en: 'Don’t say this', zh: '不要这样说', icon: '!' }) +
      UI.callout('why',
        `<p>Most scale-out file and object storage Everpure competes against is shared-nothing: PowerScale is the unstructured-data incumbent, WEKA the software-defined challenger in GPU clusters, Ceph the default for operators building their own. Everpure sells no classic shared-nothing product — FlashBlade//S is a partitioned scale-out design with pooled media management. Steelman the rivals: PowerScale has two decades of OneFS, a vast installed base and now pNFS plus a parallel “Lightning” tier; WEKA and Ceph offer freedom over hardware and clouds. The architecture also explains a partnership: HCI is shared-nothing, so storage grows only with compute — in 2025 Pure Storage and Nutanix announced FlashArray as external storage for Nutanix AHV. Options a strategy team might evaluate, based on public information: lead with rebuild-time and failure-domain math against large-drive clusters, and attack the bundled-scaling wall in HCI estates.</p>`,
        `<p>Everpure 所面对的横向扩展文件和对象存储竞品大多是无共享架构：PowerScale 是非结构化数据领域的传统厂商，WEKA 是 GPU 集群中的软件定义挑战者，Ceph 则是自建存储运营者的默认选择。Everpure 没有经典的无共享产品——FlashBlade//S 是一种带池化介质管理的分区式横向扩展设计。为对手构建最强论证：PowerScale 拥有 OneFS 二十年的积累、庞大的装机基础，如今又加上 pNFS 和并行的“Lightning”层；WEKA 和 Ceph 则提供硬件和云的选择自由。这一架构也解释了一项合作：HCI 是无共享的，存储只能随计算一起扩展——2025 年 Pure Storage 与 Nutanix 宣布将 FlashArray 作为 Nutanix AHV 的外部存储。基于公开信息，战略团队可评估的选项包括：针对大容量驱动器集群，以重建时间和故障域的算账为主打；在 HCI 环境中攻击捆绑式扩展这一瓶颈。</p>`);
  }

  // ================================================================ 4. DASE (walkthrough + calculator + comparison)
  const dcx = i => 28 + (i - 1) * 124 + 54; // CNode centres, i = 1..5
  const dbx = j => 29 + (j - 1) * 154;      // DBox group x, j = 1..4
  const daseSvg = (() => {
    let s = Svg.box('dase-n-client', 255, 8, 150, 40, { en: 'Client', zh: '客户端' }, { kind: 'client', sub: 'NFS · SMB · S3' }) +
      Svg.text(520, 58, { en: 'front-end', zh: '前端' }, 'elabel', 'middle');
    for (let i = 1; i <= 5; i++) {
      const cx = dcx(i);
      s += Svg.edge(`dase-e-f${i}`, [[330, 48], [330, 66], [cx, 66], [cx, 84]]) +
        Svg.box(`dase-n-c${i}`, cx - 54, 84, 108, 46, i === 5 ? { en: 'CNode 5 (new)', zh: 'CNode 5（新增）' } : `CNode ${i}`, { kind: 'compute', sub: { en: 'stateless', zh: '无状态' } }) +
        Svg.edge(`dase-e-cf${i}`, [[cx, 130], [cx, 160]], { arrow: false });
    }
    s += Svg.box('dase-n-fab', 28, 160, 604, 38, { en: 'Back-end NVMe-oF fabric (RDMA): every CNode reaches every SSD', zh: '后端 NVMe-oF 网络（RDMA）：每个 CNode 都能直达每块 SSD' }, { kind: 'net' });
    for (let j = 1; j <= 4; j++) {
      const gx = dbx(j);
      s += Svg.edge(`dase-e-fd${j}`, [[gx + 105, 198], [gx + 105, 228]], { arrow: false }) +
        Svg.group(gx, 228, 140, 152, j === 4 ? { en: 'DBox 4 (new)', zh: 'DBox 4（新增）' } : `DBox ${j}`, `dase-g${j}`) +
        Svg.box(`dase-n-s${j}`, gx + 10, 250, 120, 42, 'SCM', { kind: 'memory', sub: { en: 'buffer + metadata', zh: '写缓冲 + 元数据' } }) +
        Svg.box(`dase-n-q${j}`, gx + 10, 304, 120, 62, { en: 'QLC SSDs', zh: 'QLC SSD' }, { kind: 'media', sub: { en: 'bulk capacity', zh: '大容量' } });
    }
    return Svg.wrap(660, 392, s);
  })();
  const DASE_NEW_C = ['dase-n-c5', 'dase-e-f5', 'dase-e-cf5'];
  const DASE_NEW_D = ['dase-g4', 'dase-n-s4', 'dase-n-q4', 'dase-e-fd4'];
  const daseModes = [
    { key: 'write', label: { en: 'Write', zh: '写入' }, steps: [
      { title: { en: 'Client writes to any CNode', zh: '客户端写入任一 CNode' }, token: 'dase-n-client', hl: ['dase-n-client', 'dase-e-f1', 'dase-n-c1'],
        text: { en: 'A client writes 1 MB to a file. It can land on any CNode — here CNode 1. The CNode runs the protocol (NFS, SMB or S3), but it will keep nothing that matters.', zh: '客户端向一个文件写入 1 MB。请求可以落到任意 CNode 上——这里是 CNode 1。CNode 负责运行协议（NFS、SMB 或 S3），但不会保留任何关键状态。' } },
      { title: { en: 'Mirror into SCM in two enclosures', zh: '镜像写入两个机柜的 SCM' }, token: 'dase-n-s2', hl: ['dase-n-c1', 'dase-e-cf1', 'dase-n-fab', 'dase-e-fd1', 'dase-e-fd2', 'dase-n-s1', 'dase-n-s2'],
        text: { en: 'Over the RDMA fabric, CNode 1 writes the data and the metadata update into SCM in DBox 1, and a mirror copy into DBox 2. The two copies sit in different enclosures and DNodes, so losing one box cannot take both.', zh: 'CNode 1 通过 RDMA 网络把数据和元数据更新写入 DBox 1 的 SCM，并把镜像副本写入 DBox 2。两份副本位于不同的机柜和 DNode 中，因此坏掉一个机柜不会同时丢掉两份。' } },
      { title: { en: 'ACK after two persistent copies', zh: '两份持久副本完成后确认' }, token: 'dase-n-client', hl: ['dase-n-client', 'dase-e-f1', 'dase-n-c1', 'dase-n-s1', 'dase-n-s2'],
        text: { en: '<p>The persistence point is the mirrored SCM copy, so the client gets “done”. If CNode 1 died this instant, nothing would be lost: it holds no authoritative state.</p>', zh: '<p>持久化点是镜像的 SCM 副本，客户端随即收到“完成”。即使 CNode 1 此刻宕机，也不会丢任何东西：它不持有权威状态。</p>' } },
      { title: { en: 'Later: reduce, then lay wide stripes on QLC', zh: '稍后：缩减，再以宽条带写入 QLC' }, token: 'dase-n-q3', hl: ['dase-n-c2', 'dase-e-cf2', 'dase-n-fab', 'dase-n-s1', 'dase-n-q1', 'dase-n-q2', 'dase-n-q3'],
        text: { en: '<p>Asynchronously, <em>any</em> CNode — here CNode 2 — reads the buffer, deduplicates, applies similarity reduction and compresses, then writes a wide erasure-coded stripe across QLC in many DBoxes and frees the buffer.</p><p>Big sequential stripes match QLC’s large program and erase units, keeping write amplification low: a write-combining buffer at storage scale.</p>', zh: '<p>异步地，由<em>任一</em> CNode——这里是 CNode 2——读出缓冲数据，做去重、相似性缩减和压缩，然后把一个宽纠删码条带写到多个 DBox 的 QLC 上，并释放缓冲区。</p><p>大的顺序条带与 QLC 较大的编程和擦除单元相匹配，使写放大保持在低水平：这就是存储规模的写合并缓冲区。</p>' } },
      { title: { en: 'Worked example: the fabric pays ~4×', zh: '算例：网络要承担约 4 倍流量' }, hl: ['dase-n-fab', 'dase-e-cf1', 'dase-e-cf2', 'dase-e-fd1', 'dase-e-fd2', 'dase-e-fd3'],
        text: { en: '<p>A client writes 1 GB/s. The back-end carries 2 GB/s into SCM (two mirrors) + ~1 GB/s back out during migration + ~1.03 GB/s into QLC with a 146+4 stripe ≈ <strong>4 GB/s per 1 GB/s written</strong>, before data reduction (which shrinks only the QLC leg).</p><p>Shared-nothing needs 1.25–3 GB/s for the same write. Sustained DASE writes are bounded by SCM write bandwidth and the fabric, not by QLC.</p>', zh: '<p>客户端以 1 GB/s 写入。后端要承载：写入 SCM 的 2 GB/s（两份镜像）+ 迁移时读出的约 1 GB/s + 加上 146+4 条带校验后写入 QLC 的约 1.03 GB/s ≈ <strong>每 1 GB/s 写入产生 4 GB/s 后端流量</strong>，这还是在数据缩减之前（缩减只能减少写入 QLC 的那一段）。</p><p>同样的写入，无共享只需 1.25–3 GB/s。DASE 的持续写入上限取决于 SCM 写带宽和网络，而不是 QLC。</p>' } },
    ] },
    { key: 'read', label: { en: 'Read', zh: '读取' }, steps: [
      { title: { en: 'Any CNode can take the read', zh: '任一 CNode 都能处理读取' }, token: 'dase-n-client', hl: ['dase-n-client', 'dase-e-f3', 'dase-n-c3'],
        text: { en: 'The read lands on CNode 3. It needs no help from — and sends no coherence traffic to — any other CNode.', zh: '这次读取落到 CNode 3 上。它不需要其他 CNode 协助，也不会向它们发送任何一致性流量。' } },
      { title: { en: 'Walk the metadata in shared SCM', zh: '在共享 SCM 中遍历元数据' }, token: 'dase-n-s1', hl: ['dase-n-c3', 'dase-e-cf3', 'dase-n-fab', 'dase-e-fd1', 'dase-n-s1'],
        text: { en: '<p>CNode 3 walks the file’s metadata tree in SCM over RDMA to find block locations and reduction information.</p><p>Every metadata access is a fabric round trip — roughly 5–15 µs more than a local drive. Small next to a ~100 µs QLC read, but visible on small-file, metadata-heavy work.</p>', zh: '<p>CNode 3 通过 RDMA 在 SCM 中遍历文件的元数据树，找到块的位置和缩减信息。</p><p>每次元数据访问都是一次网络往返——比本地盘约多 5–15 µs。与约 100 µs 的 QLC 读取相比不算多，但在小文件、元数据密集型负载中会显现出来。</p>' } },
      { title: { en: 'Fetch the strips', zh: '读取条带' }, token: 'dase-n-q2', hl: ['dase-n-fab', 'dase-e-fd1', 'dase-e-fd2', 'dase-e-fd3', 'dase-n-q1', 'dase-n-q2', 'dase-n-q3'],
        text: { en: 'If the data is still in the write buffer it comes from SCM; otherwise CNode 3 issues NVMe-oF reads for just the strips it needs, straight from QLC SSDs in several DBoxes.', zh: '如果数据仍在写缓冲中，就从 SCM 读取；否则 CNode 3 发起 NVMe-oF 读取，只取所需的条带，直接来自多个 DBox 中的 QLC SSD。' } },
      { title: { en: 'Decompress, return — scale by adding CNodes', zh: '解压返回——加 CNode 即可扩展' }, token: 'dase-n-client', hl: ['dase-n-c3', 'dase-e-f3', 'dase-n-client'],
        text: { en: '<p>CNode 3 decompresses and rehydrates the blocks and returns them. Because no read needs another CNode, adding CNodes scales reads almost linearly — until the fabric or the media saturates.</p>', zh: '<p>CNode 3 解压、还原数据块后返回。由于任何读取都不需要其他 CNode 参与，增加 CNode 几乎能线性提升读取性能——直到网络或介质饱和为止。</p>' } },
    ] },
    { key: 'fail', label: { en: 'CNode 1 fails', zh: 'CNode 1 故障' }, fail: true, failIds: ['dase-n-c1', 'dase-e-f1', 'dase-e-cf1'], steps: [
      { title: { en: 'CNode 1 dies', zh: 'CNode 1 宕机' }, hl: [],
        text: { en: '<p>A CNode crashes. It held no authoritative state — the data and every piece of metadata live in shared SCM and QLC. <strong>There is nothing to rebuild.</strong></p>', zh: '<p>一个 CNode 崩溃。它不持有任何权威状态——数据和全部元数据都位于共享的 SCM 和 QLC 中。<strong>没有任何东西需要重建。</strong></p>' } },
      { title: { en: 'Clients move to another CNode', zh: '客户端转到另一个 CNode' }, token: 'dase-n-c2', hl: ['dase-n-client', 'dase-e-f2', 'dase-n-c2'],
        text: { en: 'Clients fail over to another CNode’s address and retry in-flight operations. CNode 2 sees exactly the same data, through the same fabric.', zh: '客户端故障切换到另一个 CNode 的地址，并重试进行中的操作。CNode 2 通过同一个网络看到完全相同的数据。' } },
      { title: { en: 'The cost: 1/N of compute', zh: '代价：1/N 的计算能力' }, hl: ['dase-n-c2', 'dase-n-c3', 'dase-n-c4'],
        text: { en: '<p>The cluster loses 1/N of its protocol and reduction horsepower until the node is replaced — cheap, not free. Compare a shared-nothing node loss: hours to days of rebuild (82 hours in the Ch 15 example).</p>', zh: '<p>在更换节点之前，集群损失 1/N 的协议处理和数据缩减算力——代价低，但不是零。对比无共享集群丢失一个节点：要花数小时到数天重建（第 15 章算例中为 82 小时）。</p>' } },
      { title: { en: 'Where the risk moved', zh: '风险转移到了哪里' }, hl: ['dase-n-fab', 'dase-g1', 'dase-n-s1', 'dase-n-q1'],
        text: { en: '<p>DASE makes compute failures trivial and moves the risk to the <strong>enclosure</strong> and the <strong>fabric</strong>. A DBox holds hundreds of TB: surviving its loss needs ≤ 2 strips of any stripe per DBox (VAST’s “DBox-HA”, ≥ 8 DBoxes). A partition between compute and media halts I/O on the affected side — the switch pair is a shared dependency for everything.</p>', zh: '<p>DASE 让计算故障变得无足轻重，同时把风险转移到<strong>机柜</strong>和<strong>网络</strong>上。一个 DBox 容纳数百 TB：要承受其丢失，每个条带在每个 DBox 中最多只能有 2 个分片（VAST 的“DBox-HA”，≥ 8 个 DBox）。计算与介质之间一旦发生网络分区，受影响一侧的 I/O 就会停止——那一对交换机是所有组件的共同依赖。</p>' } },
    ] },
    { key: 'scale', label: { en: 'Scale', zh: '扩展' }, steps: [
      { title: { en: 'More throughput? Add CNodes', zh: '要更多吞吐？加 CNode' }, token: 'dase-n-c5', hl: DASE_NEW_C, dim: DASE_NEW_D,
        text: { en: '<p>CNode 5 joins and serves I/O at once: <strong>no data moves, no rebalance</strong>. Protocol and reduction horsepower grow; capacity does not change.</p>', zh: '<p>CNode 5 加入后立即开始处理 I/O：<strong>数据不迁移，也无需再平衡</strong>。协议处理和数据缩减算力增加；容量不变。</p>' } },
      { title: { en: 'More capacity? Add a DBox', zh: '要更多容量？加 DBox' }, token: 'dase-n-q4', hl: DASE_NEW_D,
        text: { en: 'A new DBox adds capacity, media bandwidth and more SCM. It is the only kind of growth that touches media — and it also makes erasure coding cheaper.', zh: '新 DBox 带来容量、介质带宽和更多 SCM。这是唯一涉及介质的扩展方式——同时还能让纠删码更省。' } },
      { title: { en: 'Wider stripes as DBoxes grow', zh: 'DBox 越多，条带越宽' }, hl: ['dase-n-q1', 'dase-n-q2', 'dase-n-q3', 'dase-n-q4'],
        text: { en: '<p>With enclosure protection on, VAST caps a stripe at twice the number of DBoxes: 20 DBoxes → 36+4 (10% overhead); 75+ DBoxes → 146+4 (2.7%). A shared-nothing 8+2 costs 20%.</p><p>For 10 PB usable: 12.5 PB raw at 8+2 versus ≈ 10.3 PB at 146+4 — <strong>~18% fewer drives</strong>.</p>', zh: '<p>启用机柜级保护时，VAST 把条带宽度上限设为 DBox 数量的两倍：20 个 DBox → 36+4（10% 开销）；75 个以上 DBox → 146+4（2.7%）。无共享常见的 8+2 要花 20%。</p><p>10 PB 可用容量：8+2 需要 12.5 PB 原始容量，146+4 只需约 10.3 PB——<strong>驱动器少约 18%</strong>。</p>' } },
      { title: { en: 'But there is a floor', zh: '但存在成本下限' }, hl: ['dase-n-fab'],
        text: { en: '<p>The fabric is a fixed cost, and wide stripes plus enclosure protection need many DBoxes (≥ 8 for DBox-HA). Small systems pay more overhead or accept less resilience — the atlas rates deployments under ~1 PB a poor fit.</p>', zh: '<p>网络是固定成本，而宽条带加机柜级保护需要大量 DBox（DBox-HA 至少 8 个）。小系统要么承担更高开销，要么接受更低韧性——图谱认为约 1 PB 以下的部署不适合 DASE。</p>' } },
    ] },
  ];
  daseModes.forEach(m => { if (m.key !== 'scale') m.steps.forEach(st => { st.dim = (st.dim || []).concat(DASE_NEW_C, DASE_NEW_D); }); });

  // Illustrative cost model — atlas Ch 16, Fig 16.4 / data/ch16_scaling.csv (reproduces every row).
  const NODE_PB = 24 * 30.72 * 0.8 / 1000;  // shared-nothing node usable PB: 24 × 30.72 TB, 8+2 EC
  const DBOX_PB = 22 * 30.72 * 0.94 / 1000; // DBox usable PB: 22 × 30.72 TB, ~6% EC overhead
  function scaleModel(T, C) {
    const sn = Math.max(3, Math.ceil(T / 20), Math.ceil(C / NODE_PB));
    const cn = Math.max(4, Math.ceil(T / 20));
    const db = Math.max(2, Math.ceil(C / DBOX_PB), Math.ceil(T / 50));
    return { sn, cn, db, snCost: 33 * sn, daseCost: 7 * cn + 29 * db + 10 };
  }
  // Stacked cost bars for the calculator: a bundled node vs CNodes + DBoxes + fabric (fixed 0–1,800 axis so presets compare).
  function costBars(r) {
    const X0 = 118, PW = 250, MAX = 1800, sx = v => PW * v / MAX;
    const seg = (x, y, v, col) => `<rect x="${x}" y="${y}" width="${Math.max(0, sx(v))}" height="22" rx="2" style="fill:${col}"/>`;
    let s = '';
    [0, 600, 1200, 1800].forEach(t => { s += `<line x1="${X0 + sx(t)}" y1="8" x2="${X0 + sx(t)}" y2="76" style="stroke:var(--line);stroke-dasharray:3 3"/>` + Svg.text(X0 + sx(t), 88, Fmt.num(t), 'note', 'middle'); });
    s += Svg.text(X0 - 8, 23, { en: 'Shared-nothing', zh: '无共享' }, 'note', 'end') + seg(X0, 12, r.snCost, 'var(--good)') +
      Svg.text(X0 + sx(r.snCost) + 5, 23, Fmt.num(r.snCost), 'note', 'start');
    const c = 7 * r.cn, d = 29 * r.db;
    s += Svg.text(X0 - 8, 57, 'DASE', 'note', 'end') + seg(X0, 46, c, 'var(--accent)') + seg(X0 + sx(c), 46, d, 'var(--accent-2)') + seg(X0 + sx(c + d), 46, 10, 'var(--violet)') +
      Svg.text(X0 + sx(r.daseCost) + 5, 57, Fmt.num(r.daseCost), 'note', 'start');
    return `<div class="chart">${Svg.wrap(420, 96, s)}` + Charts.legend([
      { name: { en: 'Node: CPU + drives bundled', zh: '节点：CPU 与盘捆绑' }, color: 'var(--good)' },
      { name: 'CNodes', color: 'var(--accent)' }, { name: 'DBoxes', color: 'var(--accent-2)' },
      { name: { en: 'Fabric', zh: '网络' }, color: 'var(--violet)' }]) + `</div>`;
  }
  const scaleCalc = {
    title: { en: 'When does decoupling pay? Shared-nothing vs DASE (illustrative atlas model)', zh: '解耦何时划算？无共享 vs DASE（图谱示意模型）' },
    inputs: [
      { id: 't', label: { en: 'Throughput required', zh: '所需吞吐' }, min: 20, max: 800, step: 20, value: 800, unit: 'GB/s', fmt: v => Fmt.num(v),
        help: { en: 'Aggregate read/write bandwidth the GPU cluster needs.', zh: 'GPU 集群所需的总读写带宽。' } },
      { id: 'c', label: { en: 'Usable capacity required', zh: '所需可用容量' }, min: 1, max: 30, step: 1, value: 5, unit: 'PB', fmt: v => Fmt.num(v),
        help: { en: 'After protection overhead; data reduction ignored.', zh: '扣除保护开销之后；不计数据缩减。' } },
    ],
    presets: [
      { label: { en: 'Throughput-heavy: 800 GB/s on 5 PB', zh: '吞吐密集：5 PB 上 800 GB/s' }, values: { t: 800, c: 5 } },
      { label: { en: 'Near the node ratio: 200 GB/s on 6 PB', zh: '接近节点配比：6 PB 上 200 GB/s' }, values: { t: 200, c: 6 } },
      { label: { en: 'Capacity-heavy: 200 GB/s on 30 PB', zh: '容量密集：30 PB 上 200 GB/s' }, values: { t: 200, c: 30 } },
    ],
    compute(v) {
      const T = v.t, C = v.c, r = scaleModel(T, C);
      const diff = (r.daseCost - r.snCost) / r.snCost;
      const ratio = T / C, nodeRatio = 20 / NODE_PB, k = ratio / nodeRatio;
      const idleCap = r.sn * NODE_PB - C, idleT = r.sn * 20 - T;
      const same = Math.abs(diff) < 0.005;
      let en, zh;
      if (k > 1.5) {
        en = `<strong>Throughput-heavy</strong> (${Fmt.num(k, 1)}× the node’s built-in ratio). Shared-nothing must buy ${r.sn} nodes to reach ${Fmt.num(T)} GB/s and strands about ${Fmt.num(idleCap, 1)} PB of capacity nobody asked for. DASE adds ${r.cn} cheap CNodes and only the ${r.db} DBoxes that capacity and media bandwidth require.`;
        zh = `<strong>吞吐密集</strong>（是节点内置配比的 ${Fmt.num(k, 1)} 倍）。无共享为了达到 ${Fmt.num(T)} GB/s 必须购买 ${r.sn} 个节点，白白多出约 ${Fmt.num(idleCap, 1)} PB 没人需要的容量。DASE 只需加 ${r.cn} 个便宜的 CNode，再配上容量和介质带宽所需的 ${r.db} 个 DBox。`;
      } else if (k < 1 / 1.5) {
        en = `<strong>Capacity-heavy</strong> (only ${Fmt.num(k, 2)}× the node’s built-in ratio). Shared-nothing buys ${r.sn} nodes for capacity and leaves about ${Fmt.num(idleT)} GB/s of throughput idle. In this model most of DASE’s edge here comes from erasure-coding efficiency (≈ 6% overhead per DBox versus 20% for 8+2), not from the idle CPUs.`;
        zh = `<strong>容量密集</strong>（仅为节点内置配比的 ${Fmt.num(k, 2)} 倍）。无共享为容量购买 ${r.sn} 个节点，闲置约 ${Fmt.num(idleT)} GB/s 的吞吐。在这个模型中，DASE 此时的优势主要来自纠删码效率（每个 DBox 约 6% 开销，而 8+2 为 20%），而不是闲置的 CPU。`;
      } else {
        en = `<strong>Near the node’s built-in ratio</strong> (${Fmt.num(k, 2)}×). A shared-nothing node’s CPUs and drives are both put to work, so decoupling buys little — and DASE’s fixed fabric cost and enclosure granularity can make it the dearer option.`;
        zh = `<strong>接近节点内置配比</strong>（${Fmt.num(k, 2)} 倍）。无共享节点的 CPU 和驱动器都得到充分利用，解耦几乎带不来好处——而 DASE 的固定网络成本和机柜颗粒度反而可能让它更贵。`;
      }
      if (r.db <= 2 || r.sn <= 3) {
        en += ' Both designs are near their minimum configurations here; in practice enclosure protection (≥ 8 DBoxes for DBox-HA) raises DASE’s real floor, and the atlas rates DASE a poor fit below ~1 PB.';
        zh += ' 此时两种设计都接近最小配置；实际中机柜级保护（DBox-HA 至少 8 个 DBox）会抬高 DASE 的真实下限，图谱也认为约 1 PB 以下不适合 DASE。';
      }
      const f = (a, b) => `<div class="formula">${a}\n${b}</div>`;
      const formEn = f(
        `Shared-nothing nodes = max(3, ⌈${Fmt.num(T)} ÷ 20 GB/s⌉, ⌈${Fmt.num(C)} PB ÷ 0.59 PB⌉) = ${r.sn};  cost = ${r.sn} × 33 = ${Fmt.num(r.snCost)}`,
        `DASE: CNodes = max(4, ⌈${Fmt.num(T)} ÷ 20⌉) = ${r.cn};  DBoxes = max(2, ⌈${Fmt.num(C)} ÷ 0.635 PB⌉, ⌈${Fmt.num(T)} ÷ 50 GB/s⌉) = ${r.db};  cost = ${r.cn} × 7 + ${r.db} × 29 + 10 (fabric) = ${Fmt.num(r.daseCost)}`);
      const formZh = f(
        `无共享节点数 = max(3, ⌈${Fmt.num(T)} ÷ 20 GB/s⌉, ⌈${Fmt.num(C)} PB ÷ 0.59 PB⌉) = ${r.sn}；成本 = ${r.sn} × 33 = ${Fmt.num(r.snCost)}`,
        `DASE：CNode 数 = max(4, ⌈${Fmt.num(T)} ÷ 20⌉) = ${r.cn}；DBox 数 = max(2, ⌈${Fmt.num(C)} ÷ 0.635 PB⌉, ⌈${Fmt.num(T)} ÷ 50 GB/s⌉) = ${r.db}；成本 = ${r.cn} × 7 + ${r.db} × 29 + 10（网络）= ${Fmt.num(r.daseCost)}`);
      return {
        outputs: [
          { label: { en: 'Shared-nothing cost index', zh: '无共享成本指数' }, value: Fmt.num(r.snCost), sub: { en: `${r.sn} nodes`, zh: `${r.sn} 个节点` } },
          { label: { en: 'DASE cost index', zh: 'DASE 成本指数' }, value: Fmt.num(r.daseCost), sub: { en: `${r.cn} CNodes + ${r.db} DBoxes`, zh: `${r.cn} 个 CNode + ${r.db} 个 DBox` } },
          { label: { en: 'DASE vs shared-nothing', zh: 'DASE 相对无共享' }, value: same ? '≈ 0%' : (diff < 0 ? '−' : '+') + Fmt.pct(Math.abs(diff)),
            sub: same ? { en: 'about the same', zh: '基本持平' } : diff < 0 ? { en: 'DASE cheaper', zh: 'DASE 更便宜' } : { en: 'DASE dearer', zh: 'DASE 更贵' }, tone: same ? 'accent' : diff < 0 ? 'good' : 'bad' },
          { label: { en: 'Workload mix', zh: '负载配比' }, value: `${Fmt.num(ratio, ratio < 10 ? 1 : 0)} GB/s/PB`, sub: { en: `a node bundles ≈ ${Fmt.num(nodeRatio)}`, zh: `单节点内置约 ${Fmt.num(nodeRatio)}` } },
        ],
        chart: costBars(r),
        explain: TB(
          formEn + `<p>${en}</p><p>For a buyer: DASE’s pitch is strongest where a GPU cluster’s throughput need is far from what a server bundles; near that ratio, a well-sized shared-nothing cluster is as cheap or cheaper.</p><p class="small">Assumptions (atlas Ch 16): 30.72 TB QLC drives; shared-nothing node = 24 drives, 8+2 EC, 20 GB/s, cost 33; CNode = 20 GB/s, cost 7; DBox = 22 drives, ~6% EC overhead, 50 GB/s, cost 29; fabric fixed cost 10; minimums 3 nodes / 4 CNodes + 2 DBoxes. Illustrative relative units, not vendor pricing; data reduction ignored.</p>`,
          formZh + `<p>${zh}</p><p>对买家而言：当 GPU 集群的吞吐需求远离服务器捆绑的配比时，DASE 的卖点最强；接近该配比时，规格合理的无共享集群同样便宜甚至更便宜。</p><p class="small">假设（图谱第 16 章）：30.72 TB QLC 驱动器；无共享节点 = 24 块盘、8+2 纠删码、20 GB/s、成本 33；CNode = 20 GB/s、成本 7；DBox = 22 块盘、约 6% 纠删码开销、50 GB/s、成本 29；网络固定成本 10；最小配置为 3 个节点 / 4 个 CNode + 2 个 DBox。示意性相对单位，并非厂商定价；不计数据缩减。</p>`),
      };
    },
  };

  // Two ways to disaggregate (static figure)
  const twoWaySvg = Svg.wrap(660, 252,
    Svg.group(8, 8, 316, 236, { en: 'Shared media (DASE)', zh: '共享介质（DASE）' }) +
    Svg.box('a1w-cl', 116, 40, 100, 34, { en: 'Client', zh: '客户端' }, { kind: 'client' }) +
    Svg.edge('a1w-e1', [[166, 74], [166, 98]]) +
    Svg.box('a1w-cn', 66, 98, 200, 38, { en: 'Stateless compute nodes', zh: '无状态计算节点' }, { kind: 'compute' }) +
    Svg.edge('a1w-e2', [[166, 136], [166, 162]], { label: 'NVMe-oF', lx: 210, ly: 149 }) +
    Svg.box('a1w-en', 28, 162, 276, 38, { en: 'Shared enclosures: SCM + QLC', zh: '共享机柜：SCM + QLC' }, { kind: 'media' }) +
    Svg.text(166, 216, 'VAST · NetApp AFX · HPE X10000', 'note', 'middle') +
    Svg.text(166, 234, { en: 'path: client → compute node → enclosure', zh: '路径：客户端 → 计算节点 → 机柜' }, 'note', 'middle') +
    Svg.group(336, 8, 316, 236, { en: 'Metadata/data split (parallel FS)', zh: '元数据/数据分离（并行文件系统）' }) +
    Svg.box('a1x-cl', 350, 44, 100, 34, { en: 'Client', zh: '客户端' }, { kind: 'client' }) +
    Svg.box('a1x-md', 512, 38, 128, 48, { en: 'Metadata core', zh: '元数据核心' }, { kind: 'compute', sub: 'Purity//FB' }) +
    Svg.edge('a1x-e1', [[450, 61], [512, 61]], { arrow: 'both', label: { en: '① layout', zh: '① 布局' } }) +
    Svg.edge('a1x-e2', [[400, 78], [400, 160]]) +
    Svg.edge('a1x-e3', [[400, 124], [496, 124], [496, 160]]) +
    Svg.edge('a1x-e4', [[496, 124], [592, 124], [592, 160]]) +
    Svg.text(516, 110, { en: '② data direct: pNFS, NFSv3/RDMA', zh: '② 数据直连：pNFS，NFSv3/RDMA' }, 'elabel', 'middle') +
    [0, 1, 2].map(k => Svg.box(`a1x-d${k}`, 356 + k * 96, 160, 88, 44, { en: 'Data node', zh: '数据节点' }, { kind: 'media', sub: { en: 'own NVMe', zh: '自有 NVMe' } })).join('') +
    Svg.text(494, 220, 'FlashBlade//EXA · Dell Lightning FS', 'note', 'middle') +
    Svg.text(494, 236, { en: 'path: client → data node (no compute hop)', zh: '路径：客户端 → 数据节点（无计算层中转）' }, 'note', 'middle'));

  function daseHTML() {
    return TB(
      `<p>Disaggregated shared-everything (DASE) splits the system in two: a pool of <strong>stateless compute nodes</strong> and shared <strong>enclosures of flash</strong>, joined by an ${G('arch1_nvmeof', 'NVMe-oF')} fabric. Every compute node can read and write every SSD, so no node “owns” any data. VAST Data built the category and coined the acronym: compute nodes are “CNodes”; enclosures are “DBoxes”, each fronted by at least two small fabric endpoints (“DNodes” — in the Ceres DBox, four NVIDIA BlueField DPUs).</p><p><strong>The trick is where state lives.</strong> Data and <em>all</em> metadata sit on media everyone shares: a small ${G('arch1_scm', 'storage-class memory (SCM)')} tier holds the write buffer and the metadata (file tree, block maps, locks); QLC flash holds everything else. The SCM tier is tiny — a DF-3060V2 DBox pairs 12 TB of SCM with 1,352 TB of QLC, so SCM is 12 ÷ 1,364 ≈ <strong>0.9% of raw capacity</strong>. CNodes coordinate through that shared media (a lock is a write into SCM), not by talking to each other.</p>`,
      `<p>分解式全共享架构（DASE）把系统一分为二：一组<strong>无状态计算节点</strong>，以及共享的<strong>闪存机柜</strong>，两者通过 ${G('arch1_nvmeof', 'NVMe-oF')} 网络连接。每个计算节点都能读写每块 SSD，因此没有任何节点“拥有”任何数据。VAST Data 开创了这一品类并创造了这个缩略语：计算节点叫“CNode”；机柜叫“DBox”，每个 DBox 前面至少有两个小型网络端点（“DNode”——在 Ceres DBox 中是四个 NVIDIA BlueField DPU）。</p><p><strong>诀窍在于状态存放在哪里。</strong>数据和<em>全部</em>元数据都位于所有节点共享的介质上：一个小容量的${G('arch1_scm', '存储级内存（SCM）')}层存放写缓冲和元数据（文件系统树、块映射、锁）；其余一切都放在 QLC 闪存上。SCM 层非常小——DF-3060V2 DBox 配置 12 TB SCM 和 1,352 TB QLC，因此 SCM 只占 12 ÷ 1,364 ≈ <strong>原始容量的 0.9%</strong>。CNode 通过共享介质来协调（一把锁就是一次对 SCM 的写入），而不是彼此直接通信。</p>`) +
      `<div id="${SID}-wt-dase"></div>` +
      UI.callout('bridge',
        `<p>If shared-nothing is NUMA, DASE is <strong>UMA</strong>: every core equidistant from every memory bank, at the price of never being local — and, as with UMA, the interconnect becomes the critical resource. Locks in shared SCM work like atomics on a shared last-level cache, with no CNode-to-CNode coherence traffic to scale. The chiplet parallel is just as apt: AMD split compute dies from the I/O die so each could scale and refresh on its own cadence and process; DASE does the same with CPUs (which follow Intel/AMD roadmaps) and NAND (which follows the flash cost curve).</p>`,
        `<p>如果说无共享是 NUMA，那么 DASE 就是 <strong>UMA</strong>：每个核心到每个内存存储体的距离都相同，代价是永远不是本地访问——而且和 UMA 一样，互连成为关键资源。共享 SCM 里的锁就像共享末级缓存上的原子操作，不存在需要随规模扩展的 CNode 间一致性流量。芯粒（chiplet）的类比同样贴切：AMD 把计算裸片与 I/O 裸片分开，使两者能按各自的节奏和工艺扩展、更新；DASE 对 CPU（跟随 Intel/AMD 路线图）和 NAND（跟随闪存成本曲线）做了同样的事。</p>`) +
      `<h3>${T('When does decoupling pay?', '解耦何时划算？')}</h3>` +
      TB(`<p>Independent scaling matters most when a workload’s throughput-to-capacity mix is <strong>far from the ratio a server bundles</strong>; near that ratio, shared-nothing can be as cheap or cheaper. The atlas’s illustrative cost model (Ch 16, Fig 16.4) makes this concrete — move the sliders or pick a preset.</p>`,
        `<p>当负载的吞吐与容量配比<strong>远离服务器所捆绑的比例</strong>时，独立扩展才最有价值；接近该比例时，无共享可能同样便宜甚至更便宜。图谱的示意成本模型（第 16 章图 16.4）把这一点具体化了——拖动滑块或选择预设试试。</p>`) +
      `<div id="${SID}-calc-scale"></div>` +
      `<h3>${T('Where it hits walls', '瓶颈在哪里')}</h3>` +
      TB('<ul><li><strong>Fabric bandwidth.</strong> All traffic is back-end, and writes cost ~4× (see the walkthrough). A 1 TB/s read target needs ≥ 1 TB/s of back-end bisection bandwidth as well — dozens of 400 GbE switch ports.</li><li><strong>Fabric cost and lock-in.</strong> Back-end switches are usually specified, sometimes supplied, by the vendor; NetApp supports only approved switches for the AFX back-end.</li><li><strong>Enclosure blast radius.</strong> A DBox holds hundreds of TB; surviving its loss needs DBox-HA (≥ 8 DBoxes), and rack-level protection needs ≥ 7 racks.</li><li><strong>Minimum size.</strong> Wide, cheap stripes need many DBoxes; below ~1 PB the design is a poor fit.</li><li><strong>SCM write ceiling.</strong> The persistent tier is a shared write funnel, and its supply has been disrupted once: VAST began on Intel Optane and qualified Kioxia’s SLC-based FL6 as a second source in 2021, a year before Intel announced the Optane wind-down.</li></ul>',
        '<ul><li><strong>网络带宽。</strong>所有流量都在后端，写入还要放大约 4 倍（见上面的逐步演示）。1 TB/s 的读取目标同样需要 ≥ 1 TB/s 的后端对分带宽——也就是数十个 400 GbE 交换机端口。</li><li><strong>网络成本与锁定。</strong>后端交换机通常由厂商指定，有时由厂商供货；NetApp 的 AFX 后端只支持经批准的交换机。</li><li><strong>机柜爆炸半径。</strong>一个 DBox 容纳数百 TB；要承受其丢失需要 DBox-HA（≥ 8 个 DBox），机架级保护则需要 ≥ 7 个机架。</li><li><strong>最小规模。</strong>宽而廉价的条带需要大量 DBox；约 1 PB 以下不适合这一设计。</li><li><strong>SCM 写入上限。</strong>持久化层是一个共享的写入漏斗，而且其供应已经中断过一次：VAST 最初使用 Intel Optane，2021 年认证 Kioxia 基于 SLC 的 FL6 作为第二供应来源，一年后 Intel 宣布逐步停产 Optane。</li></ul>') +
      `<h3>${T('Two ways to disaggregate — and why FlashBlade//EXA is not DASE', '两种分解方式——以及 FlashBlade//EXA 为何不是 DASE')}</h3>` +
      TB(`<p>Since 2025 “disaggregated” has become table stakes, but the word covers two different designs. <strong>Shared media</strong> puts a compute tier in front of a pool that every compute node can reach: VAST, NetApp AFX and HPE Alletra MP X10000 (which HPE calls “shared-everything”). <strong>Metadata/data split</strong> separates the metadata service from the data nodes and lets clients go to the data nodes directly — the parallel-file-system pattern.</p>`,
        `<p>自 2025 年起，“分解式”已成为基本门槛，但这个词涵盖两种不同的设计。<strong>共享介质</strong>在一个所有计算节点都能访问的介质池前面放置计算层：VAST、NetApp AFX 和 HPE Alletra MP X10000（HPE 称之为“shared-everything”）。<strong>元数据/数据分离</strong>则把元数据服务与数据节点分开，让客户端直接访问数据节点——这是并行文件系统的模式。</p>`) +
      UI.figure(twoWaySvg, { en: 'Shared media versus metadata/data split. Redrawn concept from atlas Ch 16, Table 16.3.', zh: '共享介质与元数据/数据分离的对比。概念据图谱第 16 章表 16.3 重绘。' }) +
      TB(
        `<p><strong>FlashBlade//EXA</strong> (announced March 2025, GA June 2025) is the second kind. A FlashBlade running Purity//FB is the metadata core; data lives on off-the-shelf Linux servers with their own NVMe (DirectFlash-based data nodes are planned). Clients get a layout from the metadata core over standard ${G('arch1_pnfs', 'pNFS')} — no client module — then read and write the data nodes directly over NFSv3/RDMA. No compute tier reaches all media, so architecturally it is the Lustre metadata-server/storage-server pattern with a far stronger metadata engine — not DASE.</p><p><strong>Steelman EXA:</strong> it removes a hop (client → data node, versus client → CNode → DBox), reuses years of hardened Purity metadata code and lets customers source data-node hardware. Pure Storage reported that 60 data nodes exceeded 5 TB/s of reads (≈ 83 GB/s per node), scaling linearly ${UI.claim('company')}; the often-quoted “>10 TB/s” was a launch-time claim from preliminary testing, not a published configuration. <strong>Steelman VAST:</strong> shared media makes cluster-wide data reduction, wide erasure codes and multi-protocol access natural, while EXA’s data-node protection still appears to be maturing.</p>`,
        `<p><strong>FlashBlade//EXA</strong>（2025 年 3 月发布，2025 年 6 月正式上市）属于第二种。运行 Purity//FB 的 FlashBlade 作为元数据核心；数据存放在自带 NVMe 的现成 Linux 服务器上（计划推出基于 DirectFlash 的数据节点）。客户端通过标准 ${G('arch1_pnfs', 'pNFS')} 从元数据核心获取布局——无需客户端模块——然后经 NFSv3/RDMA 直接读写数据节点。没有任何计算层能访问全部介质，因此从架构上看，它是 Lustre 的元数据服务器/存储服务器模式，只是元数据引擎强大得多——而不是 DASE。</p><p><strong>EXA 的最强论证：</strong>它去掉了一跳（客户端 → 数据节点，而不是客户端 → CNode → DBox），复用了多年打磨的 Purity 元数据代码，并允许客户自行采购数据节点硬件。Pure Storage 报告称，60 个数据节点的读取性能超过 5 TB/s（每节点约 83 GB/s），并呈线性扩展 ${UI.claim('company')}；常被引用的“>10 TB/s”是发布时基于初步测试的宣称，而不是已公开的配置。<strong>VAST 的最强论证：</strong>共享介质让全集群范围的数据缩减、宽纠删码和多协议访问变得自然而然，而 EXA 的数据节点保护机制似乎仍在成熟之中。</p>`) +
      UI.table(
        [{ en: 'System', zh: '系统' }, { en: 'Design', zh: '设计' }, { en: 'Shared-everything?', zh: '是否全共享？' }],
        [
          [{ en: 'VAST (CNodes + DBoxes)', zh: 'VAST（CNode + DBox）' }, { en: 'Stateless CNodes; DBoxes of SCM + QLC behind DPUs; metadata in shared SCM', zh: '无状态 CNode；DPU 后面的 SCM + QLC DBox；元数据位于共享 SCM' }, { en: '<strong>Yes</strong> — the reference design', zh: '<strong>是</strong>——参考设计' }],
          ['VAST EBox', { en: 'CNode and DNode software on one server, SSDs pooled', zh: 'CNode 和 DNode 软件运行在同一台服务器上，SSD 池化' }, { en: 'Logically yes, physically converged — gives up independent scaling for hyperscaler/cloud fit', zh: '逻辑上是，物理上融合——为适配超大规模云厂商/云环境而放弃独立扩展' }],
          ['NetApp AFX', { en: 'AFX 1K controllers running ONTAP; NX224 NVMe-oF shelves in one shared pool; design maximum 128 controllers / 52 enclosures; 32 controllers supported in ONTAP 9.19.1 (per WWT)', zh: '运行 ONTAP 的 AFX 1K 控制器；单一共享池中的 NX224 NVMe-oF 柜；设计上限 128 个控制器 / 52 个机柜；据 WWT，ONTAP 9.19.1 支持 32 个控制器' }, { en: '<strong>Yes</strong> (shared pool)', zh: '<strong>是</strong>（共享池）' }],
          ['HPE Alletra MP X10000', { en: 'Containerized compute nodes + JBOF nodes; log-structured key-value store; object plus native NFS since Release 4', zh: '容器化计算节点 + JBOF 节点；日志结构键值存储；自 Release 4 起支持对象及原生 NFS' }, { en: '<strong>Yes</strong> (HPE: “shared-everything”)', zh: '<strong>是</strong>（HPE 称“shared-everything”）' }],
          ['HPE GreenLake for File', { en: 'VAST software on Alletra MP hardware (launched 2023)', zh: '在 Alletra MP 硬件上运行 VAST 软件（2023 年推出）' }, { en: '<strong>Yes</strong> (VAST-based)', zh: '<strong>是</strong>（基于 VAST）' }],
          ['Everpure FlashBlade//EXA', { en: 'Purity//FB metadata core + third-party Linux/NVMe data nodes; clients go direct via pNFS', zh: 'Purity//FB 元数据核心 + 第三方 Linux/NVMe 数据节点；客户端经 pNFS 直连' }, { en: '<strong>No</strong> — metadata/data split', zh: '<strong>否</strong>——元数据/数据分离' }],
          ['Dell Lightning FS / PowerScale pNFS', { en: 'Metadata server + storage nodes with server-attached flash; pNFS Flex Files layout', zh: '元数据服务器 + 服务器直连闪存的存储节点；采用 Flex Files 布局的 pNFS' }, { en: '<strong>No</strong> — parallel file system', zh: '<strong>否</strong>——并行文件系统' }],
        ]) +
      UI.callout('caution',
        `<ul><li>“FlashBlade//EXA is Everpure’s version of VAST.” Say “metadata/data split with a direct data path”.</li><li>“DASE eliminates east-west traffic.” It moves all of it onto the back-end fabric and multiplies it for writes.</li><li>“A CNode failure is free.” It is cheap, not free: in-flight operations retry and compute drops by 1/N.</li><li>“Disaggregated is always cheaper.” Only far from a server’s built-in ratio, or at a scale where wide stripes apply.</li></ul>`,
        `<ul><li>“FlashBlade//EXA 是 Everpure 版的 VAST。”应该说“元数据/数据分离，加直连数据路径”。</li><li>“DASE 消除了东西向流量。”它把全部流量搬到了后端网络上，写入时还会成倍放大。</li><li>“CNode 故障没有代价。”代价低，但不是零：进行中的操作要重试，计算能力下降 1/N。</li><li>“分解式总是更便宜。”只有远离服务器内置配比，或规模大到能用宽条带时才成立。</li></ul>`,
        { en: 'Don’t say this', zh: '不要这样说', icon: '!' }) +
      UI.callout('why',
        `<p>VAST grew with neocloud AI clusters — buyers who want one namespace at hundreds of GB/s to several TB/s without paying for CPUs they do not need. CoreWeave signed a reported US$1.17 billion commercial agreement with VAST in November 2025, and Reuters reported a ~US$30 billion valuation in April 2026 ${UI.claim('press')}. Because CNodes are stateless, VAST can also sell them as software on other people’s servers (EBox, OEM and cloud routes), so its margin rides on software pricing rather than enclosure markup. Every enterprise-AI deal Everpure competes in is now partly an argument about this architecture. Options a strategy team might evaluate, based on public information: how fast DirectFlash-based data nodes close EXA’s media-efficiency gap, and whether EXA wins the >1 TB/s single-namespace deals while FlashBlade//S and FlashArray hold the enterprise.</p>`,
        `<p>VAST 伴随新兴 GPU 云（neocloud）的 AI 集群成长起来，这类买家希望以数百 GB/s 至数 TB/s 的速度访问单一命名空间，又不想为用不上的 CPU 付费。2025 年 11 月，CoreWeave 据报道与 VAST 签署了一份 US$1.17 billion 的商业协议；2026 年 4 月，路透社报道 VAST 估值约 US$30 billion ${UI.claim('press')}。由于 CNode 是无状态的，VAST 还可以把它作为软件运行在别人的服务器上出售（EBox、OEM 和云渠道），因此其利润取决于软件定价，而非机柜加价。Everpure 参与竞争的每一笔企业 AI 交易，如今在一定程度上都是围绕这一架构的争论。基于公开信息，战略团队可评估的选项包括：基于 DirectFlash 的数据节点能以多快速度缩小 EXA 的介质效率差距，以及 EXA 能否赢得 >1 TB/s 的单一命名空间交易，同时由 FlashBlade//S 和 FlashArray 守住企业市场。</p>`);
  }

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

  const KEYPOINTS = [
    ['<strong>Every I/O crosses eight layers</strong>; architectures differ in which layer holds the intelligence (placement, protection, reduction, metadata). Ask two questions of any design: where does the metadata live, and how many hops does a write cross before it is safe?',
      '<strong>每次 I/O 都要穿越八个层次</strong>；各种架构的区别在于智能（放置、保护、缩减、元数据）放在哪一层。对任何设计都问两个问题：元数据存放在哪里？一次写入在安全之前要经过多少跳？'],
    ['<strong>Dual-controller arrays</strong> (FlashArray, PowerStore, ONTAP AFF) give the lowest, most predictable latency by acknowledging writes from NVRAM; their wall is one pair’s CPU. Stateless controllers make non-disruptive upgrades routine — the mechanism behind Evergreen.',
      '<strong>双控制器阵列</strong>（FlashArray、PowerStore、ONTAP AFF）通过 NVRAM 确认写入，提供最低、最可预测的延迟；瓶颈是一对控制器的 CPU。无状态控制器让不停机升级成为常规操作——这正是 Evergreen 背后的机制。'],
    ['<strong>Shared-nothing clusters</strong> (PowerScale, WEKA, Ceph) compute placement by hashing, so adding a node moves only ~1/(N+1) of the data — but most reads and every rebuild cross the back-end, scaling is bundled, and a lost 590 TB node can take ~82 hours to rebuild on 10 nodes.',
      '<strong>无共享集群</strong>（PowerScale、WEKA、Ceph）靠哈希计算数据放置，新增节点只迁移约 1/(N+1) 的数据——但大多数读取和每次重建都要穿越后端，扩展是捆绑式的，在 10 节点集群上重建一个 590 TB 的丢失节点约需 82 小时。'],
    ['<strong>DASE</strong> (VAST; also NetApp AFX and HPE X10000) puts all state in shared SCM (~0.9% of raw) and QLC behind an NVMe-oF fabric: compute failures are trivial, compute and capacity scale separately, and stripes reach 146+4 (2.7%). The price: ~4× back-end traffic on writes, enclosure blast radius and a minimum size — and it only pays off far from a server’s built-in ratio.',
      '<strong>DASE</strong>（VAST；以及 NetApp AFX 和 HPE X10000）把全部状态放在 NVMe-oF 网络后面的共享 SCM（约占原始容量 0.9%）和 QLC 上：计算故障无足轻重，计算与容量可独立扩展，条带可达 146+4（2.7%）。代价是：写入时后端流量约 4 倍、机柜爆炸半径和最小规模门槛——而且只有远离服务器内置配比时才划算。'],
    ['<strong>Place Everpure precisely:</strong> FlashArray is dual-controller; FlashBlade//S is “partitioned-writer” scale-out, not shared-everything; FlashBlade//EXA is a metadata/data split with direct pNFS to third-party data nodes, not DASE. Owning layers 6–8 through DirectFlash is a deliberate bet — and the basis of the hyperscaler licensing deals.',
      '<strong>准确定位 Everpure：</strong>FlashArray 是双控制器架构；FlashBlade//S 是“partitioned-writer”横向扩展，不是全共享；FlashBlade//EXA 是元数据/数据分离、经 pNFS 直连第三方数据节点，不是 DASE。借助 DirectFlash 掌控第 6–8 层是一项有意的押注——也是超大规模云厂商授权订单的基础。'],
  ];

  Atlas.addSection({
    id: SID, order: 20, group: 'learn', num: '2',
    kicker: { en: 'Part 2 · Architectures I', zh: '第 2 部分 · 架构（上）' },
    title: { en: 'How storage systems are built — arrays, clusters and disaggregation', zh: '存储系统如何构建——阵列、集群与分解式架构' },
    navTitle: { en: 'Architectures I', zh: '架构（上）' },
    lede: { en: 'Four ideas explain most of the market: the storage stack, the dual-controller array, the shared-nothing cluster and disaggregated shared-everything (DASE).', zh: '四个概念能解释市场的大部分：存储栈、双控制器阵列、无共享集群，以及分解式全共享架构（DASE）。' },
    minutes: 20, chapters: [13, 14, 15, 16],
    subs: [
      { id: 'stack', title: { en: 'The stack', zh: '存储栈' } },
      { id: 'dual', title: { en: 'Dual-controller arrays', zh: '双控制器阵列' } },
      { id: 'sn', title: { en: 'Shared-nothing clusters', zh: '无共享集群' } },
      { id: 'dase', title: { en: 'Disaggregated shared-everything', zh: '分解式全共享' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'stack', { en: 'The storage stack, layer by layer', zh: '逐层理解存储栈' }, stackHTML()) +
        UI.sub(SID, 'dual', { en: 'Dual-controller (scale-up) arrays', zh: '双控制器（纵向扩展）阵列' }, dualHTML()) +
        UI.sub(SID, 'sn', { en: 'Scale-out shared-nothing clusters', zh: '横向扩展的无共享集群' }, snHTML()) +
        UI.sub(SID, 'dase', { en: 'Disaggregated shared-everything (DASE)', zh: '分解式全共享（DASE）' }, daseHTML()) +
        `<h3>${T('If you remember five things', '如果只记住五件事')}</h3>` + UI.keypoints(KEYPOINTS);
      UI.walkthrough(root.querySelector(`#${SID}-wt-dual`), {
        title: { en: 'Walk through a dual-controller array', zh: '逐步看懂双控制器阵列' },
        svg: dualSvg, modes: dualModes,
        note: { en: 'Latency figures are an illustrative budget from the atlas (Ch 14), not a vendor benchmark.', zh: '延迟数字为图谱（第 14 章）中的示意预算，并非厂商基准测试结果。' },
      });
      UI.walkthrough(root.querySelector(`#${SID}-wt-sn`), {
        title: { en: 'Walk through a shared-nothing cluster', zh: '逐步看懂无共享集群' },
        svg: snSvg, modes: snModes,
        note: { en: 'Four nodes and three-way replication keep the picture simple; real clusters run from 3 to 252 nodes and usually use erasure coding. Rebuild and traffic numbers are illustrative worked examples from atlas Ch 15.', zh: '为简化画面，这里只画了四个节点并采用三副本；真实集群从 3 个到 252 个节点不等，通常使用纠删码。重建和流量数字为图谱第 15 章中的示意算例。' },
      });
      UI.walkthrough(root.querySelector(`#${SID}-wt-dase`), {
        title: { en: 'Walk through a DASE cluster (VAST terms)', zh: '逐步看懂 DASE 集群（采用 VAST 术语）' },
        svg: daseSvg, modes: daseModes,
        note: { en: 'Topology is illustrative. SCM is ≈ 0.9% of raw capacity in a VAST DF-3060V2 DBox (12 TB SCM vs 1,352 TB QLC); stripe and traffic figures are from atlas Ch 16.', zh: '拓扑为示意。在 VAST DF-3060V2 DBox 中，SCM 约占原始容量的 0.9%（12 TB SCM 对 1,352 TB QLC）；条带和流量数字来自图谱第 16 章。' },
      });
      UI.calculator(root.querySelector(`#${SID}-calc-scale`), scaleCalc);
    },
  });
})();
