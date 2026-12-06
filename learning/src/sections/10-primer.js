/* Section: Storage primer — block/file/object, the media hierarchy, inside an SSD, the metrics that matter,
   and what a usable, effective, protected terabyte really costs.
   Sources: atlas Ch 1–6 (docs/01-storage-fundamentals/*) and their Chinese translations. */
(function () {
  const SID = 'primer';
  const R = (...cs) => cs.map(c => (Array.isArray(c) ? T(c[0], c[1]) : c));

  Atlas.addTerms({
    lba: { name: { en: 'LBA / LUN', zh: 'LBA / LUN' }, def: { en: 'A LUN (logical unit) is a block volume that looks like a raw disk; an LBA (logical block address) is the number of one fixed-size block inside it. The host reads and writes by number and owns the meaning.', zh: 'LUN（逻辑单元）是一个看起来像裸盘的块卷；LBA（逻辑块地址）是其中某个固定大小块的编号。主机按编号读写，并掌握这些块的含义。' } },
    primer_wall: { name: { en: 'Memory–storage wall', zh: '内存–存储墙' }, def: { en: 'The ~1,000× latency step between DRAM-class memory (~100–400 ns) and NAND flash (~50–150 µs). Above it the CPU issues loads and stores; below it the OS queues block I/O through a driver and a software stack.', zh: 'DRAM 级内存（约 100–400 ns）与 NAND 闪存（约 50–150 µs）之间约 1,000× 的延迟跃升。墙之上，CPU 发出 load/store 指令；墙之下，操作系统经由驱动程序和软件栈对块 I/O 排队。' } },
    ftl: { name: { en: 'Flash translation layer (FTL)', zh: '闪存转换层（FTL）' }, def: { en: 'Firmware (or array software) that maps logical addresses to physical NAND pages, because NAND cannot overwrite in place. It also runs garbage collection, wear levelling and bad-block management.', zh: '把逻辑地址映射到物理 NAND 页的固件（或阵列软件）——因为 NAND 不能原地覆盖写。它还负责垃圾回收、磨损均衡和坏块管理。' } },
    gc: { name: { en: 'Garbage collection (GC)', zh: '垃圾回收（GC）' }, def: { en: 'Background work that copies the still-valid pages out of a block full of stale ones, then erases the whole block so it can be written again.', zh: '后台工作：把一个充满失效页的块中仍然有效的页复制出去，再擦除整个块，使其可以重新写入。' } },
    waf: { name: { en: 'Write amplification (WAF)', zh: '写放大（WAF）' }, def: { en: 'NAND bytes written ÷ host bytes written. It exceeds 1 because garbage collection rewrites live data, and it eats endurance and performance.', zh: 'NAND 实际写入字节 ÷ 主机写入字节。由于垃圾回收要重写有效数据，它大于 1，并会消耗耐久度和性能。' } },
    op: { name: { en: 'Over-provisioning (OP)', zh: '预留空间（OP）' }, def: { en: 'Flash installed in a drive or array but hidden from the host, so garbage collection always has room to work. More OP means lower write amplification and higher endurance.', zh: '装在盘或阵列中但对主机隐藏的闪存，让垃圾回收始终有腾挪空间。OP 越多，写放大越低、耐久度越高。' } },
    primer_little: { name: { en: 'Queue depth and Little’s law', zh: '队列深度与利特尔法则' }, def: { en: 'Queue depth is the number of I/Os outstanding at once. Little’s law (1961): requests in flight = arrival rate × time in the system, so outstanding I/Os = IOPS × latency.', zh: '队列深度是同时未完成的 I/O 数。利特尔法则（1961 年）：在途请求数 = 到达率 × 在系统中的停留时间，因此未完成 I/O 数 = IOPS × 延迟。' } },
    tail: { name: { en: 'Tail latency (p99, p99.9)', zh: '尾延迟（p99、p99.9）' }, def: { en: 'The latency exceeded by the slowest 1% (p99) or 0.1% (p99.9) of requests. When work waits for many parallel I/Os, the tail sets the pace.', zh: '最慢的 1%（p99）或 0.1%（p99.9）请求所超过的延迟。当一项工作要等待大量并行 I/O 时，尾部决定节奏。' } },
    drr: { name: { en: 'Data-reduction ratio (DRR)', zh: '数据缩减比（DRR）' }, def: { en: 'Logical bytes written by hosts ÷ physical bytes consumed, after deduplication, compression and pattern removal, before RAID or erasure-coding overhead. A property of the data, not the array.', zh: '主机写入的逻辑字节 ÷ 消耗的物理字节，计入重复数据删除、压缩和模式消除，不含 RAID 或纠删码开销。它是数据的属性，而不是阵列的属性。' } },
    ec: { name: { en: 'Erasure coding (k+m)', zh: '纠删码（k+m）' }, def: { en: 'k data strips plus m parity strips; any k of the k+m rebuild the data, so the stripe survives any m failures. RAID 5 is k+1 and RAID 6 is k+2.', zh: 'k 个数据条带单元加 m 个校验条带单元；k+m 中任意 k 个即可重建数据，因此条带能承受任意 m 个故障。RAID 5 是 k+1，RAID 6 是 k+2。' } },
    rpo: { name: { en: 'RPO / RTO', zh: 'RPO / RTO' }, def: { en: 'Recovery point objective: how much recent data you can afford to lose. Recovery time objective: how long you can afford to be down.', zh: '恢复点目标（RPO）：能承受丢失多少最近的数据。恢复时间目标（RTO）：能承受停机多长时间。' } },
  });

  // =================================================================== 1. block / file / object
  const bfoSvg = (() => {
    let s = '';
    s += Svg.edge(`${SID}-bfo-arrow`, [[24, 32], [636, 32]], { arrow: 'both' });
    s += Svg.text(24, 16, { en: 'Lowest latency · small in-place updates', zh: '延迟最低 · 可原地小块更新' }, 'elabel', 'start');
    s += Svg.text(636, 16, { en: 'Richest metadata · largest scale · lowest $/TB', zh: '元数据最丰富 · 规模最大 · 每 TB 成本最低' }, 'elabel', 'end');
    // column headers
    s += Svg.box(`${SID}-bfo-b`, 10, 46, 200, 44, { en: 'Block', zh: '块存储' }, { kind: 'memory', sub: { en: 'a volume of numbered blocks', zh: '由编号块组成的卷' } });
    s += Svg.box(`${SID}-bfo-f`, 230, 46, 200, 44, { en: 'File', zh: '文件存储' }, { kind: 'compute', sub: { en: 'a shared tree of named files', zh: '共享的命名文件树' } });
    s += Svg.box(`${SID}-bfo-o`, 450, 46, 200, 44, { en: 'Object', zh: '对象存储' }, { kind: 'client', sub: { en: 'a flat bucket of keyed objects', zh: '扁平桶中的键控对象' } });
    // dividers
    s += `<line x1="220" y1="100" x2="220" y2="280" style="stroke:var(--line);stroke-dasharray:4 4"/><line x1="440" y1="100" x2="440" y2="280" style="stroke:var(--line);stroke-dasharray:4 4"/>`;
    // block: grid of numbered LBAs
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const n = r * 5 + c, x = 23 + c * 36, y = 100 + r * 28, on = n === 6;
      s += `<rect x="${x}" y="${y}" width="30" height="24" rx="3" style="fill:${on ? 'var(--accent-soft)' : 'var(--panel-2)'};stroke:${on ? 'var(--accent)' : 'var(--line-2)'};stroke-width:${on ? 2 : 1}"/>` +
        Svg.text(x + 15, y + 12, String(n), 'elabel', 'middle');
    }
    s += Svg.text(110, 196, { en: '“write 8 KB at LBA 6”', zh: '“在 LBA 6 写入 8 KB”' }, 'note', 'middle');
    // file: a directory tree
    const ln = d => `<path d="${d}" style="fill:none;stroke:var(--line-2);stroke-width:1.4"/>`;
    s += Svg.text(250, 104, '/', 'note', 'start');
    s += ln('M254 111 L254 140 M254 122 L266 122 M254 140 L266 140');
    s += Svg.text(270, 122, 'home/', 'note', 'start') + Svg.text(270, 140, 'projects/', 'note', 'start');
    s += ln('M274 147 L274 158 L286 158') + Svg.text(290, 158, 'training/', 'note', 'start');
    s += `<rect x="304" y="167" width="112" height="19" rx="4" style="fill:var(--accent-soft);stroke:var(--accent)"/>`;
    s += ln('M294 165 L294 176 L304 176') + Svg.text(310, 176, 'shard-0001.tar', 'note', 'start');
    s += Svg.text(330, 196, { en: '“read bytes 4–5 MB of this file”', zh: '“读取该文件第 4–5 MB 字节”' }, 'note', 'middle');
    // object: a bucket of keyed objects
    s += `<path d="M462 98 L638 98 L626 186 L474 186 Z" style="fill:none;stroke:var(--line-2);stroke-width:1.4;stroke-dasharray:5 3"/>`;
    s += Svg.text(550, 107, { en: 'bucket “training-data”', zh: '桶 “training-data”' }, 'elabel', 'middle');
    ['images/0001.jpg', 'logs/2026-11-01.gz', 'ckpt/step-9000'].forEach((k, i) => {
      const y = 117 + i * 22;
      s += `<rect x="482" y="${y}" width="136" height="18" rx="9" style="fill:var(--violet-soft);stroke:var(--violet)"/>` +
        Svg.text(550, y + 9, k, 'elabel', 'middle');
    });
    s += Svg.text(550, 196, { en: '“PUT / GET the whole object”', zh: '“整体 PUT / GET 对象”' }, 'note', 'middle');
    // attributes
    const attrs = [
      [110, [{ en: 'Address: volume + LBA', zh: '寻址：卷 + LBA' }, { en: 'Meaning: owned by the host', zh: '含义：由主机掌握' }, 'FC · iSCSI · NVMe-oF', { en: 'Buyers: DBAs, VM admins', zh: '买家：DBA、虚拟机管理员' }]],
      [330, [{ en: 'Address: path + byte offset', zh: '寻址：路径 + 字节偏移' }, { en: 'Meaning: owned by the array', zh: '含义：由存储系统掌握' }, { en: 'NFS · SMB · parallel FS', zh: 'NFS · SMB · 并行文件系统' }, { en: 'Buyers: research, HPC, AI', zh: '买家：科研、HPC、AI' }]],
      [550, [{ en: 'Address: bucket + key', zh: '寻址：桶 + 键' }, { en: 'Meaning: keys + metadata', zh: '含义：键 + 元数据' }, { en: 'S3 API over HTTP', zh: '基于 HTTP 的 S3 API' }, { en: 'Buyers: cloud, data, AI teams', zh: '买家：云原生、数据、AI 团队' }]],
    ];
    attrs.forEach(([cx, lines]) => lines.forEach((l, i) => { s += Svg.text(cx, 216 + i * 18, l, 'note', 'middle'); }));
    s += Svg.box(`${SID}-bfo-base`, 10, 292, 640, 30, { en: 'Underneath, all three are stored as blocks on SSDs or HDDs', zh: '在底层，三者最终都以块的形式存放在 SSD 或 HDD 上' }, { kind: 'media' });
    return Svg.wrap(660, 330, s);
  })();

  function scnCard(o) {
    const cell = (lbl, val, big) => `<div style="flex:1 1 190px;min-width:0"><div class="lbl">${TX(lbl)}</div><div class="${big ? 'big' : ''}">${TX(val)}</div></div>`;
    return `<div class="row">${cell({ en: 'Best fit', zh: '最适合' }, o.fit, true)}${cell({ en: 'Addressed by', zh: '寻址方式' }, o.addr)}${cell({ en: 'Protocols', zh: '协议' }, o.proto)}</div>` +
      TB(`<p>${o.why[0]}</p>`, `<p>${o.why[1]}</p>`) +
      `<div class="row">${cell({ en: 'Who buys, and on what', zh: '谁来买、看重什么' }, o.buyer)}${cell({ en: 'Everpure fit', zh: 'Everpure 对应产品' }, o.ep)}</div>` +
      `<div class="small">${TX(o.drr)}</div>`;
  }

  const scnItems = [
    { key: 'db', label: { en: 'Database (Oracle, SQL Server)', zh: '数据库（Oracle、SQL Server）' }, card: scnCard({
      fit: { en: 'Block', zh: '块存储' }, addr: { en: 'volume (LUN) + block number (LBA)', zh: '卷（LUN）+ 块编号（LBA）' }, proto: { en: 'Fibre Channel, iSCSI, NVMe-oF', zh: 'Fibre Channel、iSCSI、NVMe-oF' },
      why: ['The database already knows what every 8 KB page means, so it wants the array to store numbered blocks, update them in place and answer with the lowest, most predictable latency. Commits wait on log writes, so the array is judged on p99 latency under load, not on averages.',
        '数据库本身清楚每个 8 KB 页的含义，因此它要求阵列只管存储编号块、支持原地更新，并以最低、最可预测的延迟响应。事务提交要等日志写完，所以阵列的评判标准是负载下的 p99 延迟，而不是平均值。'],
      buyer: { en: 'DBAs and infrastructure admins — latency consistency, uptime, snapshots, ease of operation, vendor stability', zh: 'DBA 与基础设施管理员——延迟一致性、正常运行时间、快照、易运维、厂商稳定性' },
      ep: { en: 'FlashArray (//X, //XL); rivals Dell, NetApp, HPE, Hitachi, IBM, Huawei', zh: 'FlashArray（//X、//XL）；对手为 Dell、NetApp、HPE、Hitachi、IBM、Huawei' },
      drr: { en: 'Typical data reduction (Everpure guidance from Pure1 telemetry): SQL Server 2.2–2.9:1, Oracle 3.5–4.1:1.', zh: '典型数据缩减比（Everpure 基于 Pure1 遥测的指引）：SQL Server 2.2–2.9:1，Oracle 3.5–4.1:1。' },
    }) },
    { key: 'home', label: { en: 'Home directories & media', zh: '用户主目录与媒体文件' }, card: scnCard({
      fit: { en: 'File (NAS)', zh: '文件存储（NAS）' }, addr: { en: 'path + byte offset', zh: '路径 + 字节偏移' }, proto: { en: 'NFS, SMB', zh: 'NFS、SMB' },
      why: ['Many users and applications share one directory tree with permissions, locks and renames, so the storage system must own the namespace. The cost is metadata work: every open, stat and rename hits a shared structure, and billions of small files can choke it.',
        '众多用户和应用共享同一棵目录树，涉及权限、锁和重命名，因此命名空间必须由存储系统掌握。代价是元数据开销：每一次 open、stat 和 rename 都要访问共享结构，数十亿个小文件可能把它压垮。'],
      buyer: { en: 'Enterprise IT, plus media and research groups — shared access, permissions, throughput', zh: '企业 IT，以及媒体与科研团队——共享访问、权限、吞吐量' },
      ep: { en: 'FlashArray file services; FlashBlade (file and object since its 2017 GA)', zh: 'FlashArray 文件服务；FlashBlade（自 2017 年 GA 起提供文件和对象服务）' },
      drr: { en: 'Already-compressed media (JPEG, MP4) reduces only ~1.0–1.1:1 — size it on usable TB.', zh: '已压缩的媒体文件（JPEG、MP4）只能缩减约 1.0–1.1:1——应按可用 TB 来估算容量。' },
    }) },
    { key: 'ai', label: { en: 'AI training data lake', zh: 'AI 训练数据湖' }, card: scnCard({
      fit: { en: 'File and object — increasingly both', zh: '文件与对象——越来越多地两者兼备' }, addr: { en: 'path (parallel file) or bucket + key (S3)', zh: '路径（并行文件）或桶 + 键（S3）' }, proto: { en: 'NFS / pNFS, parallel file clients, S3', zh: 'NFS / pNFS、并行文件客户端、S3' },
      why: ['Training needs file-like speed — thousands of GPUs reading in parallel — at object-like scale. S3 is becoming the default AI data interface, so file systems add S3 front doors and object stores move onto flash and RDMA. Meanwhile “cold” archives are being reheated as training sets.',
        '训练需要文件级的速度——成千上万个 GPU 并行读取——以及对象级的规模。S3 正在成为默认的 AI 数据接口，因此文件系统纷纷增加 S3 入口，对象存储也迁移到闪存和 RDMA 之上。与此同时，“冷”归档正被重新加热为训练集。'],
      buyer: { en: 'AI infrastructure teams and neoclouds — GPU utilisation, TB/s per rack, power, NVIDIA certification', zh: 'AI 基础设施团队与新兴 GPU 云（neocloud）——GPU 利用率、每机架 TB/s、功耗、NVIDIA 认证' },
      ep: { en: 'FlashBlade//S and FlashBlade//EXA; rivals VAST, WEKA, DDN, NetApp, Dell', zh: 'FlashBlade//S 与 FlashBlade//EXA；对手为 VAST、WEKA、DDN、NetApp、Dell' },
      drr: { en: 'AI images and token shards reduce only ~1.0–1.5:1 — raw $/TB, density and power decide.', zh: 'AI 图像和 token 分片的缩减比只有约 1.0–1.5:1——决定胜负的是原始 $/TB、密度和功耗。' },
    }) },
    { key: 'bak', label: { en: 'Backups & archive', zh: '备份与归档' }, card: scnCard({
      fit: { en: 'Object (secondary and archive tiers)', zh: '对象存储（二级与归档层）' }, addr: { en: 'bucket + key', zh: '桶 + 键' }, proto: { en: 'S3 API; tape-library interfaces for archive', zh: 'S3 API；归档使用磁带库接口' },
      why: ['Backup copies are written whole and read rarely, so $/TB, restore speed (RTO) and immutability matter more than latency, and object stores scale across thousands of nodes and sites. Archive is priced to the floor: S3 Standard costs about US$0.023 per GB-month versus US$0.00099 for Glacier Deep Archive — roughly 23× less, with restores measured in hours.',
        '备份副本整体写入、很少读取，因此 $/TB、恢复速度（RTO）和不可变性比延迟更重要，而对象存储可以扩展到数千个节点和多个站点。归档的价格被压到最低：S3 Standard 约为每 GB 每月 US$0.023，Glacier Deep Archive 约为 US$0.00099——便宜约 23 倍，但恢复以小时计。'],
      buyer: { en: 'Backup, security and compliance teams — restore speed, immutability, $/TB', zh: '备份、安全与合规团队——恢复速度、不可变性、$/TB' },
      ep: { en: 'FlashArray//E and FlashBlade//E (QLC, capacity-optimised) — attacking a tier disk still owns', zh: 'FlashArray//E 与 FlashBlade//E（QLC，容量优化型）——进攻仍由磁盘把持的层级' },
      drr: { en: 'Tape is not dead: LTO shipments were 160.3 EB compressed (~64 EB native) in 2025.', zh: '磁带并未消亡：2025 年 LTO 出货量为 160.3 EB（压缩后口径，原生约 64 EB）。' },
    }) },
    { key: 'vm', label: { en: 'Virtual machines', zh: '虚拟机' }, card: scnCard({
      fit: { en: 'Block (some file)', zh: '块存储（部分用文件）' }, addr: { en: 'volume (datastore) + LBA', zh: '卷（数据存储）+ LBA' }, proto: { en: 'FC, iSCSI, NVMe-oF; NFS datastores', zh: 'FC、iSCSI、NVMe-oF；NFS 数据存储' },
      why: ['Each virtual machine’s disk is presented as a block device; the hypervisor and guest file systems own what the blocks mean. Admins want consistent latency, instant snapshots and clones, and upgrades that never take the estate down.',
        '每台虚拟机的磁盘都以块设备的形式呈现；块的含义由虚拟化管理程序和客户机文件系统掌握。管理员需要一致的延迟、即时的快照和克隆，以及永远不会让整个环境停机的升级。'],
      buyer: { en: 'VM and infrastructure admins (VMware, Hyper-V, Kubernetes) — the DBA criteria plus operational simplicity', zh: '虚拟机与基础设施管理员（VMware、Hyper-V、Kubernetes）——标准与 DBA 相同，外加运维简便' },
      ep: { en: 'FlashArray; Portworx for container platforms', zh: 'FlashArray；容器平台使用 Portworx' },
      drr: { en: 'The best case for data reduction: server VMs 6–8:1, VDI 12–20+:1, because common OS images deduplicate.', zh: '数据缩减的最佳场景：服务器虚拟机 6–8:1，VDI 12–20+:1，因为通用操作系统镜像可以去重。' },
    }) },
  ];

  function bfoHTML() {
    return TB(
      `<p>Storage has three jobs: <strong>keep</strong> bytes safely (through power loss and failures), <strong>find</strong> them again (something must keep the map from names to physical locations) and <strong>serve</strong> them fast enough. Every product in this guide trades those three jobs against cost per terabyte.</p>
       <p>There are three ways to address stored bytes, and the real difference is <em>who keeps the map</em>:</p>
       <ul><li><strong>Block</strong> — a volume (${G('lba', 'LUN')}) of numbered, fixed-size blocks. The host says “write 8 KB at LBA 6” and the array has no idea what the blocks mean. Lowest, most predictable latency; small in-place updates.</li>
       <li><strong>File</strong> — the file system moves into the storage system. Clients ask for “bytes 4–5 MB of /projects/training/shard-0001.tar”; the array keeps names, permissions and locks, so many clients can safely share one tree.</li>
       <li><strong>Object</strong> — no tree: a bucket of objects, each a blob plus a key and metadata, written and read whole over HTTP through the S3 API that Amazon launched in 2006. Think hash table, not file system: it spreads across thousands of nodes, but there is no partial overwrite and per-request latency is higher.</li></ul>`,
      `<p>存储有三项任务：安全地<strong>保存</strong>字节（扛住断电和故障）、能再次<strong>找到</strong>它们（必须有人维护从名称到物理位置的映射）、以足够快的速度<strong>提供</strong>它们。本指南中的每一款产品，都是在这三项任务与每 TB 成本之间做权衡。</p>
       <p>寻址已存储字节的方式有三种，真正的区别在于<em>由谁维护这张映射</em>：</p>
       <ul><li><strong>块存储</strong>——一个由编号的固定大小块组成的卷（${G('lba', 'LUN')}）。主机说“在 LBA 6 写入 8 KB”，阵列完全不知道这些块意味着什么。延迟最低、最可预测；支持原地小块更新。</li>
       <li><strong>文件存储</strong>——文件系统被搬进了存储系统。客户端请求“/projects/training/shard-0001.tar 的第 4–5 MB 字节”；阵列维护名称、权限和锁，因此许多客户端可以安全地共享同一棵目录树。</li>
       <li><strong>对象存储</strong>——没有树结构：一个桶里装着若干对象，每个对象由数据、一个键和元数据组成，通过 Amazon 于 2006 年推出的 S3 API 以 HTTP 方式整体读写。可以把它想象成哈希表而非文件系统：它能分布到数千个节点，但不支持部分覆盖写，单次请求延迟也更高。</li></ul>`) +
      UI.figure(bfoSvg, { en: 'Same bytes, three contracts. The abstraction decides who owns the metadata, which protocols apply — and who buys the product.', zh: '同样的字节，三种契约。抽象方式决定了谁掌握元数据、适用哪些协议——以及谁来购买这款产品。' }) +
      UI.callout('example',
        `<p><strong>The same 1 GiB, three ways.</strong> A database writes it as 131,072 independent 8 KB block writes (1 GiB ÷ 8 KiB), each at an address it chose and each updatable in place. A training job reads it as a file in 1,024 requests of 1 MB, each checked against permissions in a shared namespace. An object application issues one PUT (or perhaps 100 parts of 10 MB) and from then on can only replace the gigabyte whole. Same bytes; different metadata burden, different scaling.</p>`,
        `<p><strong>同样的 1 GiB，三种方式。</strong>数据库把它写成 131,072 次独立的 8 KB 块写入（1 GiB ÷ 8 KiB），每次写到自己选定的地址，且每块都可原地更新。训练任务把它当作文件，分 1,024 次读取、每次 1 MB，每次都要在共享命名空间中核对权限。对象应用只发一次 PUT（或者分 100 段、每段 10 MB），此后只能整体替换这 1 GB。字节相同，元数据负担不同，扩展方式也不同。</p>`) +
      TB(`<p><strong>Which one fits?</strong> Buyers split by workload, not by technology — and each has its own budget and criteria.</p>`,
        `<p><strong>哪种最合适？</strong>买家按工作负载而非技术划分——每类买家都有各自的预算和评判标准。</p>`) +
      `<div id="${SID}-scn-bfo"></div>` +
      TB(`<p>Data also has a temperature. It is created <strong>hot</strong>, cools as access falls and is copied for protection along the way, so the industry sorts copies into tiers by the job they do:</p>`,
        `<p>数据还有“温度”。数据在创建时是<strong>热</strong>的，随着访问减少而变冷，期间还会被复制以作保护，因此业界按副本承担的任务把它们划入不同层级：</p>`) +
      UI.table([{ en: 'Tier', zh: '层级' }, { en: 'Job', zh: '任务' }, { en: 'Buyer optimises', zh: '买家优化的目标' }, { en: 'Typical media today', zh: '当前典型介质' }], [
        R(['<strong>Primary</strong>', '<strong>主存储</strong>'], ['Serve live applications: databases, VMs, AI training and inference', '服务在线应用：数据库、虚拟机、AI 训练与推理'], ['Latency, IOPS/throughput, availability (often ≥ 99.999%)', '延迟、IOPS/吞吐量、可用性（常要求 ≥ 99.999%）'], ['TLC/QLC flash', 'TLC/QLC 闪存']),
        R(['<strong>Secondary</strong>', '<strong>二级存储</strong>'], ['Backup, disaster-recovery and dev/test copies', '备份、灾难恢复与开发/测试副本'], ['Ingest speed, fast restore (RTO), immutability, $/TB', '导入速度、快速恢复（RTO）、不可变性、$/TB'], ['HDD appliances, QLC flash, cloud object', 'HDD 设备、QLC 闪存、云对象存储']),
        R(['<strong>Archive</strong>', '<strong>归档存储</strong>'], ['Keep data for years: compliance, future reuse', '长期保存数据：合规、未来再利用'], ['Lowest $/TB, durability', '最低 $/TB、持久性'], ['Tape, high-capacity HDD, cloud archive classes', '磁带、大容量 HDD、云归档存储类别']),
      ]) +
      UI.callout('bridge',
        `<p>Block is a physical address bus: the controller moves data, the OS decides what lives where. File storage means the storage system now runs the page tables. Object storage is a hash table — flat keys, no directory locking — which is exactly why it scales out.</p>`,
        `<p>块存储就是物理地址总线：控制器负责搬运数据，由操作系统决定哪里存放什么。文件存储意味着由存储系统来运行页表。对象存储则是哈希表——扁平的键、没有目录锁——这正是它能横向扩展的原因。</p>`) +
      UI.callout('why',
        `<p>Everpure’s portfolio maps straight onto this vocabulary. <strong>FlashArray</strong> began in 2012 as block storage for databases and VMs and has since added file and S3; <strong>FlashBlade</strong> has served file and object since its 2017 GA; capacity-optimised <strong>//E</strong> models target secondary storage once dominated by disk. Every growth story — AI, hyperscalers, replacing disk — is about entering a new tier, abstraction or buyer. IDC sized the external enterprise storage market at US$10.3B in Q2 2026 (+33.6% YoY), with Everpure #4 at an 8.1% share and the fastest grower in the top five (about +50%).</p>`,
        `<p>Everpure 的产品组合与这套词汇一一对应。<strong>FlashArray</strong> 于 2012 年作为面向数据库和虚拟机的块存储起家，此后增加了文件和 S3 访问；<strong>FlashBlade</strong> 自 2017 年 GA 起一直提供文件和对象服务；容量优化型 <strong>//E</strong> 系列瞄准曾由磁盘主导的二级存储。每一个增长故事——AI、超大规模云厂商、替代磁盘——本质上都是进入新的层级、新的抽象方式或新的买家群体。IDC 测算 2026 年第二季度外部企业存储市场规模为 US$10.3B（同比 +33.6%），Everpure 以 8.1% 的份额位列第四，是前五名中增长最快的厂商（约 +50%）。</p>`);
  }

  // =================================================================== 2. media hierarchy
  const mediaSvg = (() => {
    const L0 = Math.log10(5e-8), L1 = Math.log10(200), X0 = 172, W = 466;
    const X = t => X0 + (Math.log10(t) - L0) / (L1 - L0) * W;
    let s = '';
    [[1e-7, '100 ns'], [1e-6, '1 µs'], [1e-5, '10 µs'], [1e-4, '100 µs'], [1e-3, '1 ms'], [1e-2, '10 ms'], [1e-1, '100 ms'], [1, '1 s'], [10, '10 s'], [100, '100 s']].forEach(([t, l]) => {
      const x = X(t).toFixed(1);
      s += `<line x1="${x}" y1="34" x2="${x}" y2="334" style="stroke:var(--line-2);stroke-dasharray:3 4;opacity:.7"/>` + Svg.text(x, 350, l, 'elabel', 'middle');
    });
    s += Svg.text(X0, 18, { en: 'Typical access latency, log scale →', zh: '典型访问延迟（对数刻度）→' }, 'note', 'start');
    s += Svg.text(12, 18, { en: 'Tier', zh: '层级' }, 'note', 'start');
    const rows = [
      { y: 52, n: 'HBM', sub: { en: 'on the GPU package', zh: '在 GPU 封装上' }, lo: 3.5e-7, hi: 3.5e-7, c: 'var(--accent-2)', v: { en: '~350 ns from the GPU — a bandwidth tier', zh: '从 GPU 访问约 350 ns——带宽层' } },
      { y: 88, n: 'DRAM', sub: { en: 'DDR5 next to the CPU', zh: 'CPU 旁的 DDR5' }, lo: 8e-8, hi: 1.2e-7, c: 'var(--accent-2)', v: { en: '~80–120 ns', zh: '约 80–120 ns' } },
      { y: 124, n: { en: 'CXL memory', zh: 'CXL 内存' }, sub: { en: 'DRAM behind PCIe/CXL', zh: '经 PCIe/CXL 连接的 DRAM' }, lo: 2e-7, hi: 3e-7, c: 'var(--accent-2)', v: { en: '~200–300 ns', zh: '约 200–300 ns' } },
      { y: 208, n: { en: 'Local NVMe SSD', zh: '本地 NVMe SSD' }, sub: { en: 'NAND in the server', zh: '服务器内的 NAND' }, lo: 5e-5, hi: 1.5e-4, c: 'var(--good)', v: { en: '~50–150 µs read', zh: '读取约 50–150 µs' } },
      { y: 244, n: { en: 'Networked flash', zh: '网络化闪存' }, sub: { en: 'all-flash array', zh: '全闪存阵列或集群' }, lo: 1e-4, hi: 1e-3, c: 'var(--good)', v: { en: '~0.1–1 ms', zh: '约 0.1–1 ms' } },
      { y: 280, n: 'HDD', sub: { en: 'nearline 7,200 rpm', zh: '近线 7,200 rpm' }, lo: 5e-3, hi: 1.5e-2, c: 'var(--violet)', v: { en: '~5–15 ms random', zh: '随机访问约 5–15 ms' } },
      { y: 316, n: { en: 'Tape', zh: '磁带' }, sub: { en: 'LTO in a library', zh: '磁带库中的 LTO' }, lo: 60, hi: 60, c: 'var(--violet)', v: { en: '~1 min to first byte', zh: '首字节约 1 分钟' }, left: true },
    ];
    rows.forEach(r => {
      s += Svg.text(12, r.y - 7, r.n, 'title', 'start') + Svg.text(12, r.y + 9, r.sub, 'elabel', 'start');
      let x1 = X(r.lo), x2 = X(r.hi);
      if (x2 - x1 < 12) { const m = (x1 + x2) / 2; x1 = m - 6; x2 = m + 6; }
      s += `<rect x="${x1.toFixed(1)}" y="${r.y - 7}" width="${(x2 - x1).toFixed(1)}" height="14" rx="7" style="fill:${r.c};opacity:.85"/>`;
      s += r.left ? Svg.text((x1 - 8).toFixed(1), r.y, r.v, 'note', 'end') : Svg.text((x2 + 8).toFixed(1), r.y, r.v, 'note', 'start');
    });
    // the memory–storage wall
    const wa = X(3.3e-7), wb = X(5e-5);
    s += `<path d="M12 166 L${(wa - 12).toFixed(1)} 166 M${(wb + 12).toFixed(1)} 166 L648 166" style="fill:none;stroke:var(--accent-2);stroke-width:1.6;stroke-dasharray:6 4"/>`;
    s += Svg.edge(`${SID}-wall`, [[wa, 166], [wb, 166]], { arrow: 'both' });
    s += Svg.text((wa + wb) / 2, 153, '≈1,000×', 'title', 'middle');
    s += Svg.text(648, 155, { en: 'memory–storage wall', zh: '内存–存储墙' }, 'note', 'end');
    s += Svg.text(12, 156, { en: '↑ load/store, volatile', zh: '↑ load/store，易失' }, 'elabel', 'start');
    s += Svg.text(12, 177, { en: '↓ block I/O, persistent', zh: '↓ 块 I/O，持久' }, 'elabel', 'start');
    return Svg.wrap(660, 362, s);
  })();

  function mediaHTML() {
    return TB(
      `<p>A semiconductor person already knows this hierarchy: each tier down is roughly 10× cheaper per GB and 10× bigger. Storage adds a <strong>cliff in the middle</strong>. Memory tiers answer in ~100–400 ns; NAND flash in ~50–150 µs. Most of storage-system design — write buffers, caches, parallelism — exists to hide that ~1,000× ${G('primer_wall', 'memory–storage wall')}.</p>`,
      `<p>半导体背景的读者早已熟悉这种层级：每往下一层，每 GB 成本大约便宜 10 倍，容量大约大 10 倍。存储在中间加了一道<strong>断崖</strong>：内存层的响应时间约为 100–400 ns，NAND 闪存约为 50–150 µs。存储系统设计的大部分内容——写缓冲、缓存、并行化——都是为了掩盖这道约 1,000× 的${G('primer_wall', '内存–存储墙')}。</p>`) +
      UI.figure(mediaSvg, { en: 'Order-of-magnitude 2026 values, excluding queueing. Networked flash = local flash + ~5–15 µs of fabric + array software; tape = load and locate.', zh: '2026 年数量级数值，不含排队时间。网络化闪存 = 本地闪存 + 约 5–15 µs 网络开销 + 阵列软件；磁带 = 装载与定位时间。' }) +
      UI.table([{ en: 'Tier', zh: '层级' }, { en: 'Latency', zh: '延迟' }, { en: '$ per GB (2026)', zh: '每 GB 价格（2026 年）' }, { en: 'Typical capacity', zh: '典型容量' }], [
        R('HBM', ['~350 ns from GPU', '从 GPU 访问约 350 ns'], '~$8–18', ['~0.1–0.3 TB per GPU', '每 GPU 约 0.1–0.3 TB']),
        R('DRAM', '~80–120 ns', ['~$10–25 (2026 spike)', '约 $10–25（2026 年飙升）'], ['~0.5–4 TB per server', '每台服务器约 0.5–4 TB']),
        R(['CXL memory', 'CXL 内存'], '~200–300 ns', ['≈ DRAM or less', '≈ DRAM 或更低'], ['0.25–16 TB per device', '每台设备 0.25–16 TB']),
        R(['Local NVMe SSD', '本地 NVMe SSD'], ['~50–150 µs read', '读取约 50–150 µs'], '~$0.30–0.80', ['8–245 TB per drive', '每块盘 8–245 TB']),
        R(['Networked flash', '网络化闪存'], '~0.1–1 ms', ['SSD + system markup', 'SSD + 系统溢价'], ['PB to EB per system', '每套系统 PB 至 EB 级']),
        R('HDD', ['~5–15 ms random', '随机访问约 5–15 ms'], '~$0.015–0.04', ['20–44 TB per drive', '每块盘 20–44 TB']),
        R(['Tape', '磁带'], ['~1 min to first byte', '首字节约 1 分钟'], ['~$0.01 (media only)', '约 $0.01（仅介质）'], ['30 TB per cartridge', '每盒 30 TB']),
      ]) +
      UI.callout('bridge',
        `<p>Two details a chip person will appreciate. <strong>HBM is a bandwidth tier, not a latency tier:</strong> a GPU load that misses the caches takes roughly 350 ns on an H100, slower than a CPU’s local DRAM — and the 2026 shortage brought HBM and server DDR5 to a similar $/GB. <strong>The wall is architectural:</strong> above it the CPU issues loads and stores to byte-addressable, volatile media; below it the OS queues block I/O to persistent media through a driver and a software stack. Intel’s Optane partly filled the gap but needed new software models, and Intel wound it down in 2022.</p>`,
        `<p>有两个细节半导体读者会觉得有意思。<strong>HBM 是带宽层，而非延迟层：</strong>在 H100 上，一次未命中缓存的 GPU 加载约需 350 ns，比 CPU 访问本地 DRAM 还慢——而 2026 年的短缺让 HBM 与服务器 DDR5 的每 GB 价格相差无几。<strong>这道墙是架构性的：</strong>墙之上，CPU 对可按字节寻址的易失性介质发出 load 和 store；墙之下，操作系统经由驱动程序和软件栈，把块 I/O 排队送往持久介质。Intel 的 Optane 曾部分填补这一空白，但需要新的软件模型，Intel 已于 2022 年将其逐步停产。</p>`) +
      TB(`<p><strong>NAND has its own dial: bits per cell.</strong> Each extra bit doubles the voltage states that must fit in the same few-volt window, roughly halving the margin. The capacity gain shrinks with every step while the physics penalty grows — which is why the industry now adds layers rather than bits.</p>`,
        `<p><strong>NAND 自身也有一个调节旋钮：每单元位数。</strong>每多存 1 bit，同样几伏的电压窗口里要容纳的状态数就翻倍，裕量大约减半。每前进一步，容量收益在缩小，物理代价却在增大——这就是业界如今选择增加层数而非位数的原因。</p>`) +
      UI.table([{ en: 'Cell', zh: '单元类型' }, { en: 'Bits / states', zh: '位数 / 状态数' }, { en: 'Extra capacity vs previous', zh: '相对上一代的容量增益' }, { en: 'Typical page read (tR)', zh: '典型页读取时间（tR）' }, { en: '2026 role', zh: '2026 年定位' }], [
        R('SLC', '1 / 2', '—', ['~20–30 µs', '约 20–30 µs'], ['Caches, write buffers', '缓存、写缓冲']),
        R('MLC', '2 / 4', '+100%', ['~50 µs', '约 50 µs'], ['Largely displaced in data centres', '在数据中心中已基本被取代']),
        R('TLC', '3 / 8', '+50%', ['~40–80 µs', '约 40–80 µs'], ['Performance tier; the volume workhorse', '性能层；出货量主力']),
        R('QLC', '4 / 16', '+33%', ['~100–160 µs', '约 100–160 µs'], ['Capacity tier; 122–256 TB SSDs', '容量层；122–256 TB SSD']),
        R('PLC', '5 / 32', '+25%', ['Slower still', '更慢'], ['Research only (SK hynix split-cell, IEDM Dec 2025)', '仅限研究（SK hynix 分裂单元设计，IEDM 2025 年 12 月）']),
      ]) +
      UI.callout('example',
        `<p><strong>How you write matters as much as what you buy.</strong> Micron rates its 245.76 TB QLC 6600 ION at 1.0 drive writes per day for 128 KB sequential writes but 0.3 for 16 KB random writes — a 3× endurance gap from the write pattern alone. QLC works in enterprise systems only when software turns small random writes into large sequential ones. Disk has the opposite problem: a random read costs a ~8 ms seek plus ~4.2 ms of rotation at 7,200 rpm, so ~80 IOPS per drive — and a 30 TB drive delivers only ~3–6 IOPS per TB.</p>`,
        `<p><strong>怎么写和买什么同样重要。</strong>Micron 为其 245.76 TB QLC 6600 ION 给出的额定值是：128 KB 顺序写为每日 1.0 次全盘写入，16 KB 随机写仅 0.3 次——单凭写入模式就造成 3 倍的耐久度差距。只有当软件把小块随机写转换为大块顺序写时，QLC 才能胜任企业级系统。磁盘的问题恰好相反：在 7,200 rpm 下，一次随机读要付出约 8 ms 寻道加约 4.2 ms 旋转等待，因此每块盘约 80 IOPS——一块 30 TB 的盘每 TB 只有约 3–6 IOPS。</p>`) +
      UI.callout('why',
        `<p>Everpure’s core technical bet is that whoever manages raw NAND best wins on cost, density and power: DirectFlash Modules expose raw NAND to Purity instead of hiding it behind a per-drive controller, and the same technology underpins its hyperscaler design wins (Meta, and a second top-five hyperscaler in August 2026). The 2026 shortage cuts both ways. By one vendor’s index a 30 TB QLC SSD cost 22.6× a 30 TB HDD per TB in Q1 2026, up from 4.9× in Q2 2025 ${UI.claim('vendor')} — read the level with caution, but the direction is clear: “flash replaces disk” now rests on power, density and operations, not purchase price. Management has said Everpure does not buy the NAND for the hyperscaler business, which insulates that line from NAND price spikes.</p>`,
        `<p>Everpure 的核心技术押注是：谁能把原始 NAND 管理得最好，谁就能在成本、密度和功耗上胜出。DirectFlash 模块把原始 NAND 直接交给 Purity 管理，而不是藏在每块盘的控制器后面；同一技术也支撑着它的超大规模云厂商设计导入（Meta，以及 2026 年 8 月的第二家前五大超大规模云厂商）。2026 年的短缺是一把双刃剑。按某厂商的指数，2026 年第一季度 30 TB QLC SSD 的每 TB 成本是 30 TB HDD 的 22.6 倍，而 2025 年第二季度为 4.9 倍 ${UI.claim('vendor')}——具体水平需谨慎看待，但方向很清楚：“闪存取代磁盘”的论据如今建立在功耗、密度和运维上，而非采购价格。管理层表示，Everpure 不为超大规模云业务采购 NAND，这使该业务线免受 NAND 价格飙升的冲击。</p>`);
  }

  // =================================================================== 3. inside an SSD (walkthrough)
  const pg = (blk, i) => `${SID}-${blk}${i}`;
  const ssdSvg = (() => {
    let s = '';
    s += Svg.box(`${SID}-n-host`, 210, 10, 220, 50, { en: 'Host', zh: '主机' }, { kind: 'client', sub: { en: 'server, or array software', zh: '服务器或阵列软件' } });
    s += Svg.edge(`${SID}-e-hc`, [[262, 60], [165, 100]], { label: 'PCIe · NVMe', lx: 178, ly: 76 });
    s += Svg.box(`${SID}-n-ctrl`, 30, 100, 270, 60, { en: 'SSD controller (runs the FTL)', zh: 'SSD 控制器（运行 FTL）' }, { kind: 'compute', sub: { en: 'Arm cores · LDPC ECC · 8–16 channels', zh: 'Arm 内核 · LDPC 纠错 · 8–16 个通道' } });
    s += Svg.box(`${SID}-n-dram`, 340, 100, 270, 60, { en: 'DRAM: logical→physical map', zh: 'DRAM：逻辑→物理映射表' }, { kind: 'memory', sub: { en: '≈1 GB per TB · capacitor-protected', zh: '每 TB 约 1 GB · 电容掉电保护' } });
    s += Svg.edge(`${SID}-e-cd`, [[300, 130], [340, 130]], { arrow: 'both' });
    s += Svg.edge(`${SID}-e-cn`, [[165, 160], [165, 212]]);
    s += Svg.group(14, 186, 612, 192, { en: 'NAND flash', zh: 'NAND 闪存' });
    s += Svg.text(616, 198, { en: 'program by page · erase only a whole block', zh: '按页编程 · 只能整块擦除' }, 'elabel', 'end');
    const blocks = [
      { k: 'a', x: 34, t: { en: 'Block 17', zh: '块 17' }, written: 8 },
      { k: 'b', x: 230, t: { en: 'Block 92 · open', zh: '块 92 · 开放块' }, written: 4 },
      { k: 'c', x: 426, t: { en: 'Block 5 · erased', zh: '块 5 · 已擦除' }, written: 0 },
    ];
    blocks.forEach(b => {
      s += `<g id="${SID}-blk${b.k}" class="node kind-net"><rect x="${b.x}" y="214" width="180" height="106" rx="8"/>` + Svg.text(b.x + 90, 227, b.t, 'nlabel', 'middle') + `</g>`;
      for (let i = 0; i < 8; i++) {
        const x = b.x + 6 + (i % 4) * 44, y = 238 + Math.floor(i / 4) * 38;
        s += Svg.box(pg(b.k, i), x, y, 36, 30, '', { kind: i < b.written ? 'media' : 'net', rx: 4 });
      }
    });
    s += Svg.box(`${SID}-n-spare`, 34, 332, 572, 34, { en: 'Spare blocks (over-provisioning) — hidden from the host', zh: '备用块（预留空间）——主机不可见' }, { kind: 'net' });
    // legend (inline styles so the walkthrough's class resets cannot touch it)
    const lg = (x, rectStyle, label, cross) => `<rect x="${x}" y="392" width="16" height="14" rx="3" style="${rectStyle}"/>` +
      (cross ? `<path d="M${x + 4} 395 l8 8 M${x + 12} 395 l-8 8" style="stroke:var(--bad);stroke-width:2"/>` : '') + Svg.text(x + 22, 399, label, 'elabel', 'start');
    s += lg(34, 'fill:color-mix(in srgb, var(--good) 22%, var(--node));stroke:var(--line-2)', { en: 'data', zh: '数据' });
    s += lg(160, 'fill:var(--panel-2);stroke:var(--line-2)', { en: 'erased (free)', zh: '已擦除（空闲）' });
    s += lg(300, 'fill:var(--bad-soft);stroke:var(--bad);stroke-width:1.5', { en: 'stale (invalid)', zh: '失效页' }, true);
    s += lg(440, 'fill:color-mix(in srgb, var(--accent) 22%, var(--node));stroke:var(--accent);stroke-width:2', { en: 'just written / copied', zh: '刚写入 / 复制' });
    return Svg.wrap(640, 416, s);
  })();

  const A = (...is) => is.map(i => pg('a', i));
  const Cc = (...is) => is.map(i => pg('c', i));
  const N = k => `${SID}-${k}`;
  const stale0 = A(1, 3, 4, 6, 7);
  const ssdModes = [
    { key: 'ow', label: { en: 'One overwrite', zh: '一次覆盖写' }, steps: [
      { title: { en: 'The host overwrites 4 KB', zh: '主机覆盖写 4 KB' }, token: N('n-host'), hl: [N('n-host')], fail: stale0,
        text: { en: '<p>A database updates 4 KB at logical block address (LBA) 1234. An enterprise SSD parks the data in DRAM — protected by power-loss capacitors — and can acknowledge at once.</p><p>The red ✕ pages in block 17 are already stale, left behind by earlier overwrites.</p>',
          zh: '<p>数据库更新逻辑块地址（LBA）1234 上的 4 KB。企业级 SSD 先把数据放进 DRAM（由掉电保护电容兜底），即可立即确认写入。</p><p>块 17 中标红 ✕ 的页早已失效，是此前的覆盖写留下的。</p>' } },
      { title: { en: 'Look up the map', zh: '查映射表' }, token: N('n-dram'), hl: [N('n-ctrl'), N('e-cd'), N('n-dram'), pg('a', 2)], fail: stale0,
        text: { en: '<p>The FTL’s logical-to-physical (L2P) table — a page table for flash — says LBA 1234 lives in block 17 (highlighted page).</p><p>But NAND cannot overwrite a page in place: a page can be programmed again only after its <strong>whole block</strong>, many megabytes, has been erased.</p>',
          zh: '<p>FTL 的逻辑到物理（L2P）映射表——相当于闪存的页表——显示 LBA 1234 位于块 17（高亮页）。</p><p>但 NAND 不能原地覆盖一页：只有在<strong>整个块</strong>（数 MB）擦除之后，页才能再次编程。</p>' } },
      { title: { en: 'Write the new copy elsewhere', zh: '把新数据写到别处' }, token: pg('b', 4), hl: [N('n-ctrl'), N('e-cn'), N('blkb'), pg('b', 4)], fail: stale0,
        text: { en: '<p>So the controller programs the new data into the next free page of open block 92. A TLC page program takes hundreds of µs — one more reason the drive acknowledges from protected DRAM instead of waiting.</p>',
          zh: '<p>于是控制器把新数据编程到开放块 92 的下一个空闲页。一次 TLC 页编程需要数百微秒——这也是盘从受保护的 DRAM 确认写入、而不是等编程完成的原因之一。</p>' } },
      { title: { en: 'Update the map; the old page goes stale', zh: '更新映射表；旧页失效' }, token: N('n-dram'), hl: [N('n-dram'), N('e-cd'), pg('b', 4)], fail: [...stale0, pg('a', 2)],
        text: { en: '<p>The map now points LBA 1234 at block 92. The old copy in block 17 is garbage, yet it still occupies flash until the entire block is erased.</p><p>Block 17 is now only <strong>25% valid</strong>: 2 live pages out of 8.</p>',
          zh: '<p>映射表现在把 LBA 1234 指向块 92。块 17 中的旧副本成了垃圾，但在整个块擦除之前，它仍占着闪存空间。</p><p>块 17 此时只有 <strong>25% 有效</strong>：8 页中仅剩 2 个有效页。</p>' } },
      { title: { en: 'Garbage collection moves the survivors', zh: '垃圾回收搬走有效页' }, token: pg('c', 0), hl: [pg('b', 4), ...A(0, 5), ...Cc(0, 1), N('blkc')], fail: [...stale0, pg('a', 2)],
        text: { en: '<p>When free blocks run low, garbage collection picks the victim with the fewest valid pages — block 17 — and copies its 2 live pages into an erased block.</p><p>Those copies are NAND writes the host never asked for: <strong>write amplification</strong>.</p>',
          zh: '<p>当空闲块不足时，垃圾回收选出有效页最少的“牺牲块”——块 17——把其中 2 个有效页复制到一个已擦除的块中。</p><p>这些复制是主机从未要求过的 NAND 写入，也就是<strong>写放大</strong>。</p>' } },
      { title: { en: 'Erase the block and keep score', zh: '擦除整块并算账' }, token: N('blka'), hl: [N('blka'), pg('b', 4), ...Cc(0, 1)], dim: A(0, 1, 2, 3, 4, 5, 6, 7),
        text: { en: '<p>The controller erases all of block 17 at once (several ms) and returns it to the free pool.</p><p>Score: to free 6 pages it copied 2, so write amplification = (6 + 2) ÷ 6 = <strong>1.33</strong> NAND writes per host write. Cheap — because the victim was mostly stale.</p>',
          zh: '<p>控制器一次性擦除整个块 17（需数毫秒），并将其放回空闲池。</p><p>算账：为腾出 6 页复制了 2 页，写放大 = (6 + 2) ÷ 6 = <strong>1.33</strong>，即主机每写 1 次，NAND 写 1.33 次。代价不高——因为牺牲块里大多是失效页。</p>' } },
    ] },
    { key: 'full', label: { en: 'Drive nearly full', zh: '盘接近写满' }, steps: [
      { title: { en: 'Same overwrite, fuller drive', zh: '同样的覆盖写，盘更满' }, token: N('n-host'), hl: [N('n-host'), N('e-hc')], fail: A(6),
        text: { en: '<p>The same 4 KB overwrite of LBA 1234 — but now the drive is nearly full. Few erased blocks remain, and every block holds mostly live data.</p>',
          zh: '<p>同样是对 LBA 1234 的 4 KB 覆盖写——但此时盘已接近写满。剩下的已擦除块很少，每个块里大部分都是有效数据。</p>' } },
      { title: { en: 'New copy, map update, stale page', zh: '写新副本、改映射、旧页失效' }, token: pg('b', 4), hl: [pg('b', 4), N('n-dram'), N('e-cd')], fail: A(6, 2),
        text: { en: '<p>As before, the new data lands on a free page, the map moves and the old page goes stale. But this time the best victim block is still <strong>75% valid</strong>: 6 live pages out of 8.</p>',
          zh: '<p>与前面一样：新数据写入空闲页，映射随之更新，旧页失效。但这一次，最佳牺牲块仍有 <strong>75% 有效</strong>：8 页中有 6 页有效。</p>' } },
      { title: { en: 'GC copies 6 pages to free 2', zh: 'GC 复制 6 页只为腾出 2 页' }, token: pg('c', 0), hl: [pg('b', 4), ...A(0, 1, 3, 4, 5, 7), ...Cc(0, 1, 2, 3, 4, 5), N('blkc')], fail: A(6, 2),
        text: { en: '<p>To reclaim block 17 the controller must copy 6 live pages to free just 2.</p><p>Write amplification = 8 ÷ 2 = <strong>4.0</strong>: four NAND page writes for every page the host wrote. In general, WAF = 1 ÷ (1 − valid fraction of the victim).</p>',
          zh: '<p>为了回收块 17，控制器必须复制 6 个有效页，却只腾出 2 页。</p><p>写放大 = 8 ÷ 2 = <strong>4.0</strong>：主机每写 1 页，NAND 要写 4 页。一般规律：WAF = 1 ÷（1 − 牺牲块的有效页比例）。</p>' } },
      { title: { en: 'Why it hurts', zh: '代价何在' }, token: N('n-ctrl'), hl: [N('n-ctrl'), N('e-cn'), pg('b', 4), ...Cc(0, 1, 2, 3, 4, 5)], fail: A(6, 2),
        text: { en: '<p>Write amplification burns endurance, because each block survives only a finite number of program/erase cycles. It steals die time from host reads, so latency spikes. And it drags down sustained write speed.</p>',
          zh: '<p>写放大会消耗耐久度，因为每个块只能承受有限次编程/擦除循环；它会抢占本该服务主机读取的晶粒时间，导致延迟尖峰；它还会拖慢持续写入速度。</p>' } },
      { title: { en: 'The cure: spare flash', zh: '解药：备用闪存' }, token: N('n-spare'), hl: [N('n-spare'), pg('b', 4), ...Cc(0, 1, 2, 3, 4, 5)], dim: A(0, 1, 2, 3, 4, 5, 6, 7),
        text: { en: '<p>Over-provisioning — NAND installed but never shown to the host — keeps victim blocks emptier. In the atlas’s illustrative random-write model, WAF falls from ~7.8 at 7% OP (client drives) to ~4.1 at 14.5% (read-intensive enterprise) and ~2.1 at 37% (mixed-use).</p><p>That is most of the gap between “read-intensive” and “mixed-use” drives built from the same NAND.</p>',
          zh: '<p>预留空间——装在盘里却从不暴露给主机的 NAND——能让牺牲块更“空”。在图谱的示意随机写模型中，OP 为 7%（消费级盘）时 WAF 约 7.8，14.5%（读密集型企业盘）时约 4.1，37%（混合负载型）时约 2.1。</p><p>用同样 NAND 做成的“读密集型”盘与“混合负载型”盘之间的差距，大部分就来自这里。</p>' } },
    ] },
    { key: 'lol', label: { en: 'SSDs under an array', zh: '阵列下的 SSD' }, steps: [
      { title: { en: 'The array already runs a log', zh: '阵列自己已在运行日志' }, token: N('n-host'), hl: [N('n-host')],
        text: { en: '<p>Most all-flash arrays — Purity, WAFL-style designs, VAST — are log-structured: they buffer writes in NVRAM, reduce them, write large sequential segments and run <strong>their own</strong> garbage collection.</p>',
          zh: '<p>多数全闪存阵列——Purity、WAFL 类设计、VAST——都是日志结构的：在 NVRAM 中缓冲写入、做数据缩减、写出大块顺序段，并运行<strong>自己的</strong>垃圾回收。</p>' } },
      { title: { en: 'The drive cannot see it', zh: '盘对此一无所知' }, token: N('n-ctrl'), hl: [N('n-ctrl'), N('n-dram'), N('e-cd'), N('n-spare')],
        text: { en: '<p>Behind a block interface, each SSD still keeps its own map, its own spare area and its own GC, on its own schedule. Researchers call the result <strong>log-on-log</strong>.</p>',
          zh: '<p>隔着块接口，每块 SSD 依然维护自己的映射表、自己的备用区和自己的 GC，并按自己的节奏运行。研究者把这种结果称为<strong>日志叠日志</strong>（log-on-log）。</p>' } },
      { title: { en: 'The costs multiply', zh: '成本相乘' }, hl: [N('n-ctrl'), N('n-dram'), N('n-spare')],
        text: { en: '<ul><li><strong>Duplicate GC:</strong> the two amplifications multiply — illustratively 1.5 × 2.0 = 3.0 NAND bytes per host byte.</li><li><strong>Hidden OP, paid twice:</strong> 7–37% spare in every drive plus the array’s own free space, and neither can lend to the other.</li><li><strong>Duplicate DRAM:</strong> ~1 GB per TB per drive — about 10 TB across a 10 PB array — to translate addresses the array already translated.</li><li><strong>Unpredictable tails:</strong> each drive collects garbage whenever it likes.</li></ul>',
          zh: '<ul><li><strong>重复 GC：</strong>两层放大相乘——示意性地，1.5 × 2.0 = 每主机字节 3.0 NAND 字节。</li><li><strong>隐藏的 OP，付两次钱：</strong>每块盘预留 7–37%，阵列自己还要留空闲空间，二者无法互相借用。</li><li><strong>重复 DRAM：</strong>每块盘每 TB 约 1 GB——10 PB 阵列合计约 10 TB——用来翻译阵列早已翻译过的地址。</li><li><strong>尾延迟不可预测：</strong>每块盘想什么时候做垃圾回收就什么时候做。</li></ul>' } },
      { title: { en: 'Three ways out', zh: '三条出路' }, token: N('n-host'), hl: [N('n-host'), N('e-hc'), N('e-cn'), N('n-spare')], dim: [N('n-ctrl'), N('n-dram'), N('e-cd')],
        text: { en: '<p><strong>ZNS</strong> (ratified 2020) exposes zones the host must write sequentially, removing drive GC. <strong>FDP</strong> (2022) lets the host tag data by lifetime while the drive keeps its FTL. <strong>DirectFlash</strong> removes the drive FTL altogether: modules expose raw NAND and one FTL in Purity spans every module — no map DRAM on the module, spare flash pooled once. More in the Everpure section.</p>',
          zh: '<p><strong>ZNS</strong>（2020 年获批）向主机暴露必须顺序写入的分区，去掉盘内 GC。<strong>FDP</strong>（2022 年）让主机按数据寿命打标签，盘保留自己的 FTL。<strong>DirectFlash</strong> 则彻底去掉盘内 FTL：模块直接暴露原始 NAND，由 Purity 中的一个 FTL 统管所有模块——模块上没有映射 DRAM，备用闪存只需全局预留一次。详见 Everpure 一节。</p>' } },
    ] },
  ];

  function ssdHTML() {
    return TB(
      `<p>An SSD is a small computer wrapped around NAND. A controller SoC — Arm cores, LDPC error-correction engines, 8–16 flash channels — runs firmware that makes erase-before-write NAND look like a simple disk. That firmware is the ${G('ftl', 'flash translation layer (FTL)')}, and it is effectively a page table: a logical-to-physical map held in on-drive DRAM, about <strong>1 GB per TB of flash</strong> at 4 KB granularity, kept crash-safe by power-loss capacitors.</p>
       <p>The root cause of everything that follows: NAND programs ~16 KB pages but erases only whole blocks of many megabytes, so it <strong>cannot overwrite in place</strong>. Step through what a single overwrite really costs.</p>`,
      `<p>SSD 是包裹着 NAND 的一台小型计算机。控制器 SoC——Arm 内核、LDPC 纠错引擎、8–16 个闪存通道——运行固件，让“先擦后写”的 NAND 看起来像一块简单的磁盘。这套固件就是${G('ftl', '闪存转换层（FTL）')}，它实质上是一张页表：存放在盘上 DRAM 中的逻辑到物理映射表，按 4 KB 粒度约为<strong>每 TB 闪存 1 GB</strong>，并由掉电保护电容保证崩溃安全。</p>
       <p>下面一切的根源在于：NAND 以约 16 KB 的页为单位编程，却只能以数 MB 的整块为单位擦除，因此它<strong>不能原地覆盖写</strong>。逐步看一看，一次覆盖写的真实代价是什么。</p>`) +
      `<div id="${SID}-wt-ssd"></div>` +
      TB(`<p>Three terms carry the story: ${G('gc', 'garbage collection')} reclaims blocks full of stale pages, ${G('waf', 'write amplification')} measures the extra NAND writes it causes, and ${G('op', 'over-provisioning')} is the spare flash that keeps both in check.</p>`,
        `<p>三个术语串起整个故事：${G('gc', '垃圾回收')}回收充满失效页的块，${G('waf', '写放大')}衡量它带来的额外 NAND 写入，${G('op', '预留空间')}则是让二者受控的备用闪存。</p>`) +
      UI.callout('example',
        `<p><strong>Why giant drives penalise small writes.</strong> At ~1 GB of map per TB, a 245.76 TB drive mapped in 4 KB units would need ~240 GB of DRAM — more than many servers carry, and about $3,500 of it at 2026 server-DRAM prices (~$14.5/GB). So Micron’s 245.76 TB drive maps 16 KB units instead (~60 GB of map). The price: a 4 KB write now forces a read-modify-write of 16 KB — 4× the NAND writes before garbage collection adds its own multiple. Big QLC drives suit large aligned writes (object stores, AI datasets, checkpoints) or hosts that coalesce writes first.</p>`,
        `<p><strong>为什么超大容量盘对小写入不友好。</strong>按每 TB 约 1 GB 映射表计算，一块 245.76 TB 的盘若按 4 KB 单元映射，需要约 240 GB DRAM——比许多服务器的内存还多，按 2026 年服务器 DRAM 价格（约 $14.5/GB）约值 $3,500。因此 Micron 的 245.76 TB 盘改用 16 KB 映射单元（映射表约 60 GB）。代价是：一次 4 KB 写入会触发对整个 16 KB 的读-改-写——在垃圾回收叠加自身倍数之前，NAND 写入就已是 4 倍。大容量 QLC 盘适合大块对齐写入（对象存储、AI 数据集、检查点），或先合并写入的主机。</p>`) +
      UI.callout('bridge',
        `<p>The map is a page table, the slice cached in controller SRAM is the TLB, and choosing the mapping unit is the huge-page trade-off. Channels are memory channels and dies are banks, so throughput is a scheduling problem. Garbage collection is a background housekeeping tax set by cell physics — much as refresh is for DRAM.</p>`,
        `<p>映射表就是页表，缓存在控制器 SRAM 中的那部分就是 TLB，而选择映射单元大小就是大页（huge page）式的权衡。通道相当于内存通道，晶粒相当于 bank，因此吞吐量是一个调度问题。垃圾回收是由单元物理特性决定的后台“家务税”——就像 DRAM 的刷新一样。</p>`) +
      UI.callout('why',
        `<p>This is the mechanism behind DirectFlash. Everpure buys raw NAND and runs one FTL across the whole system, removing per-drive map DRAM, duplicate spare flash and unscheduled drive GC from the bill of materials, at the cost of qualifying every NAND generation itself. Steelman the standard drive: it is multi-sourced and fast to adopt, its FTL is co-designed by firms with fab data, and FDP recovers much of the write-amplification benefit with standard parts. The durable edge may therefore shift from “lower WAF” to “less DRAM and spare flash per TB” — which matters more as drives grow and DRAM stays expensive.</p>`,
        `<p>这正是 DirectFlash 背后的机制。Everpure 采购原始 NAND，在整个系统上运行一个 FTL，从物料清单中去掉了每块盘的映射 DRAM、重复的备用闪存和不受调度的盘内 GC，代价是每一代 NAND 都要自己做认证。为标准盘做最强论证（steelman）：它多源供应、导入快，其 FTL 由掌握晶圆厂数据的公司协同设计，而 FDP 能用标准部件收回大部分写放大收益。因此持久的优势可能会从“更低的 WAF”转向“每 TB 更少的 DRAM 和备用闪存”——随着盘越来越大、DRAM 持续昂贵，这一点愈发重要。</p>`);
  }

  // =================================================================== 4. metrics
  function metricsHTML() {
    const util = [10, 20, 30, 40, 50, 60, 70, 80, 90];
    const mean = util.map(u => 100 / (1 - u / 100));
    const p99 = mean.map(m => m * 4.6);
    const fmtLat = v => (v >= 1000 ? (Math.round(v / 10) / 100) + ' ms' : Math.round(v) + ' µs');
    const latChart = Charts.line({
      x: util.map(u => u + '%'),
      series: [{ name: { en: 'Mean', zh: '均值' }, values: mean, color: 'var(--c-everpure)' }, { name: { en: 'p99 (≈ 4.6 × mean)', zh: 'p99（约为均值的 4.6 倍）' }, values: p99, color: 'var(--bad)', dashed: true }],
      fmt: fmtLat, height: 250,
      title: { en: 'Illustrative: response time vs utilization of the bottleneck (100 µs service time, single-server queue)', zh: '示意：响应时间随瓶颈资源利用率的变化（服务时间 100 µs，单服务台排队模型）' },
    });
    const capChart = Charts.bar({
      categories: [{ en: 'Raw (TB)', zh: '原始（TB）' }, { en: 'Usable (TiB)', zh: '可用（TiB）' }, { en: 'Effective\nat 2:1 (TiB)', zh: '有效\n按 2:1（TiB）' }, { en: 'Effective\nat claimed 4:1', zh: '有效\n按宣称的 4:1' }],
      series: [{ name: { en: 'Capacity', zh: '容量' }, values: [1475, 1075, 2150, 4300], color: 'var(--c-everpure)' }],
      fmt: v => Fmt.num(v), height: 230,
      title: { en: 'Illustrative: one shelf of 24 × 61.44 TB QLC drives — raw → usable → effective', zh: '示意：一个装有 24 块 61.44 TB QLC 盘的机框——原始 → 可用 → 有效' },
    });
    return TB(
      `<p>Performance comes as three numbers that are really one equation. <strong>IOPS</strong> counts operations per second (usually small 4 KiB random reads); <strong>throughput</strong> counts bytes per second (usually large sequential transfers); <strong>latency</strong> is the time one request takes. Two identities tie them together: <strong>throughput = IOPS × I/O size</strong>, and ${G('primer_little', 'Little’s law')}: <strong>requests in flight = IOPS × latency</strong> — the queue depth.</p>`,
      `<p>性能用三个数字描述，但它们其实是一个方程。<strong>IOPS</strong> 是每秒操作数（通常针对 4 KiB 小块随机读）；<strong>吞吐量</strong>是每秒字节数（通常针对大块顺序传输）；<strong>延迟</strong>是单个请求所需的时间。两个恒等式把它们联系在一起：<strong>吞吐量 = IOPS × I/O 大小</strong>；以及${G('primer_little', '利特尔法则')}：<strong>在途请求数 = IOPS × 延迟</strong>——也就是队列深度。</p>`) +
      UI.table([{ en: 'System', zh: '系统' }, { en: 'Rate', zh: '速率' }, { en: '× latency', zh: '× 延迟' }, { en: '= must be in flight', zh: '= 必须保持的在途量' }], [
        R(['NVMe SSD', 'NVMe SSD'], '1M IOPS', '100 µs', ['100 I/Os outstanding', '100 个未完成 I/O']),
        R(['DDR5-6400 channel', 'DDR5-6400 通道'], '51.2 GB/s', '~100 ns', ['5.1 KB = 80 cache lines', '5.1 KB = 80 条缓存行']),
        R(['GPU cluster read', 'GPU 集群读取'], '1 TB/s', '2 ms', ['2 GB ≈ 2,000 × 1 MB requests', '2 GB ≈ 2,000 个 1 MB 请求']),
      ]) +
      UI.callout('bridge',
        `<p>Little’s law is why memory controllers carry deep request queues and bank-level parallelism, and why one CPU core cannot saturate a socket’s memory bandwidth. Storage repeats the pattern: each PCIe generation doubles the link, but NAND read time has not improved (and is worse for QLC). Bandwidth scales with parallelism; latency is set by physics.</p>`,
        `<p>利特尔法则解释了为什么内存控制器要配备深请求队列和 bank 级并行，以及为什么单个 CPU 内核无法吃满一个插槽的内存带宽。存储重复着同样的模式：每一代 PCIe 都把链路带宽翻倍，但 NAND 读取时间并未改善（QLC 甚至更差）。带宽随并行度扩展；延迟由物理决定。</p>`) +
      UI.callout('example',
        `<p>A database thread that waits for each 100 µs read before issuing the next runs at queue depth 1: 1 ÷ 100 µs = <strong>10,000 IOPS</strong> — from an SSD rated at a million. Conversely, Micron’s PCIe 6.0 9650 is rated at 5.5 million random-read IOPS and 28 GB/s; at 4 KiB, 5.5M IOPS is only 22.5 GB/s, so small-block work hits the controller’s command limit before the link. A 30 TB HAMR disk manages ~170 random-read IOPS — under 6 IOPS per TB, the metric that killed disk for primary storage.</p>`,
        `<p>一个数据库线程若每次都要等 100 µs 的读取返回后才发出下一次读取，就是以队列深度 1 运行：1 ÷ 100 µs = <strong>10,000 IOPS</strong>——而这块 SSD 的额定值是一百万。反过来，Micron 的 PCIe 6.0 9650 额定随机读 550 万 IOPS、顺序读 28 GB/s；按 4 KiB 计，5.5M IOPS 只有 22.5 GB/s，因此小块负载先碰到的是控制器的命令处理上限，而不是链路上限。一块 30 TB HAMR 磁盘约 170 随机读 IOPS——每 TB 不足 6 IOPS，正是这个指标让磁盘退出了主存储。</p>`) +
      TB(`<p><strong>Latency is flat until something saturates, then it hockey-sticks.</strong> Any shared resource — a NAND die, a controller CPU, a network port — behaves like a queue. In the textbook single-server model, mean response time = service time ÷ (1 − utilization): a 100 µs operation takes 200 µs at 50% busy, 1 ms at 90% and 2 ms at 95%, and p99 runs about 4.6× the mean at any load. Hence the operating rule: size systems so the bottleneck runs 50–70% busy at peak.</p>`,
        `<p><strong>延迟在某个环节饱和之前保持平坦，之后呈曲棍球棒式陡升。</strong>任何共享资源——一颗 NAND 晶粒、一颗控制器 CPU、一个网络端口——都像一个队列。在教科书式的单服务台模型中，平均响应时间 = 服务时间 ÷（1 − 利用率）：一个 100 µs 的操作，在 50% 繁忙时需 200 µs，90% 时需 1 ms，95% 时需 2 ms；而在任何负载下，p99 都约为均值的 4.6 倍。由此得出运营规则：按峰值时瓶颈资源 50–70% 繁忙来规划系统。</p>`) +
      latChart +
      TB(`<p><strong>The tail, not the mean, sets application speed.</strong> When work waits for the slowest of N parallel I/Os, rare slowness becomes common: if each of 100 sub-requests has a 1% chance of being slow, 63% of requests hit at least one (Dean and Barroso). A training step fetching data for 512 GPUs contains a straggler 99% of the time unless prefetch buffers absorb it, and with 1,024 ranks writing checkpoint shards, ~64% of checkpoints wait on a p99.9 write — while the whole cluster idles. That is why ${G('tail', 'tail latency')} is the number to ask for.</p>
       <p><strong>Capacity has three prices.</strong> <em>Raw</em> is the sum of drive capacities in decimal TB (operating systems report binary TiB, ~9% smaller — a unit change, not a loss). <em>Usable</em> is what is left after parity, spares, metadata and reserves: wide erasure codes reach 85–90% of raw, small narrow-stripe systems 60–70%. <em>Effective</em> is usable × an <em>assumed</em> data-reduction ratio.</p>`,
        `<p><strong>决定应用速度的是尾部，而非均值。</strong>当一项工作要等 N 个并行 I/O 中最慢的那个时，罕见的慢请求就变得常见：如果 100 个子请求各有 1% 的概率变慢，那么 63% 的请求至少会碰到一个（Dean 与 Barroso）。一个为 512 个 GPU 取数据的训练步，除非有预取缓冲吸收，否则 99% 的情况下都会出现掉队者；1,024 个 rank 写检查点分片时，约 64% 的检查点要等一次 p99.9 写入——而整个集群都在空等。这就是为什么要问的是${G('tail', '尾延迟')}。</p>
       <p><strong>容量有三种价格。</strong><em>原始容量</em>是各盘容量之和，以十进制 TB 计（操作系统以二进制 TiB 报告，读数小约 9%——这只是单位换算，并无损失）。<em>可用容量</em>是扣除校验、备用、元数据和预留后剩下的部分：宽条带纠删码可达原始容量的 85–90%，条带窄的小系统只有 60–70%。<em>有效容量</em>是可用容量 × 一个<em>假设的</em>数据缩减比。</p>`) +
      capChart +
      TB(`<p><strong>$/TB and TB/W.</strong> Power, not floor space, is now the scarce input (Gartner forecasts data-centre electricity use to grow 26% in 2026). At the drive level flash has overtaken disk on capacity per watt: Micron rates its 245 TB QLC SSD at ~8.2 TB/W against ~4.4 TB/W for a 44 TB HDD ${UI.claim('vendor')}. Always ask the basis — raw or effective, active or idle, drive or whole system — and remember that TB/W says nothing about performance.</p>`,
        `<p><strong>$/TB 与 TB/W。</strong>如今稀缺的投入是电力，而不是机房面积（Gartner 预测 2026 年数据中心用电量将增长 26%）。在单盘层面，闪存的每瓦容量已经超过磁盘：Micron 将其 245 TB QLC SSD 标定为约 8.2 TB/W，而 44 TB HDD 约为 4.4 TB/W ${UI.claim('vendor')}。一定要问清口径——原始还是有效、运行还是空闲、单盘还是整机——并记住 TB/W 完全不反映性能。</p>`) +
      UI.table([{ en: 'Headline metric', zh: '宣传指标' }, { en: 'What it flatters', zh: '它美化了什么' }, { en: 'Ask instead', zh: '应当追问' }], [
        R(['Peak IOPS (4 KiB random, deep queue)', '峰值 IOPS（4 KiB 随机、深队列）'], ['Parallelism', '并行度'], ['IOPS at a stated p99, 70/30 read/write, on a full system', '在给定 p99、70/30 读写比、满载系统下的 IOPS']),
        R(['Average latency', '平均延迟'], ['The quiet hours', '空闲时段'], ['p99.9 at 70% of rated load, full, during a rebuild', '在 70% 额定负载、满盘、重建期间的 p99.9']),
        R(['GB/s per rack unit', '每机架单元 GB/s'], ['Front-end bandwidth density', '前端带宽密度'], ['GB/s per rack and per kW, network included, at stated capacity', '在给定容量下、含网络的每机架和每 kW GB/s']),
        R(['Effective PB per rack', '每机架有效 PB'], ['The DRR assumption', '数据缩减比假设'], ['Usable PB, plus DRR measured on your data', '可用 PB，以及基于自家数据实测的 DRR']),
        R(['“Up to 75% less power than disk”', '“功耗比磁盘最多低 75%”'], ['Choice of disk baseline', '磁盘基准的选择'], ['W per usable TB at your duty cycle', '在自身工作负载下的每可用 TB 瓦数']),
        R(['$/TB raw', '原始 $/TB'], ['Media cost', '介质成本'], ['$/TB at the required IOPS and GB/s', '满足所需 IOPS 和 GB/s 时的 $/TB']),
      ]) +
      UI.callout('takeaway',
        `<p>Never accept a storage number without its conditions. Every headline metric is true at one corner of the operating envelope; the counter-question moves it to the customer’s corner. The question is never “what is your latency?” but “what is your p99.9 at 70% of rated load, on a full system, during a rebuild?”</p>`,
        `<p>不要接受任何不带条件的存储数字。每个宣传指标都只在工作区间的某个角落成立；追问能把它拉回客户所处的角落。该问的从来不是“你们的延迟是多少？”，而是“在 70% 额定负载、系统满盘、正在重建时，你们的 p99.9 是多少？”</p>`);
  }

  // =================================================================== 5. cost of an effective, protected TB
  const PROT = {
    m: { e: 0.5, en: 'mirror / RAID 10', zh: '镜像 / RAID 10' },
    r6: { e: 0.8, en: 'RAID 6, 8+2', zh: 'RAID 6，8+2' },
    ec16: { e: 16 / 18, en: 'EC 16+2', zh: 'EC 16+2' },
    ec20: { e: 20 / 22, en: 'EC 20+2', zh: 'EC 20+2' },
    ec146: { e: 146 / 150, en: 'EC 146+4', zh: 'EC 146+4' },
  };
  const calcCfg = {
    title: { en: 'What does a usable, effective terabyte really cost? (illustrative)', zh: '一个可用、有效 TB 的真实成本是多少？（示意）' },
    inputs: [
      { id: 'raw', label: { en: 'Raw capacity purchased', zh: '购买的原始容量' }, min: 100, max: 10000, step: 100, value: 1000, unit: 'TB', fmt: v => Fmt.num(v),
        help: { en: 'Sum of drive capacities, in decimal TB.', zh: '各盘容量之和，以十进制 TB 计。' } },
      { id: 'prot', label: { en: 'Protection scheme (share of raw kept)', zh: '保护方案（保留的原始容量比例）' }, value: 'ec20', options: [
        { value: 'm', label: { en: 'Mirror / RAID 10 — 50%', zh: '镜像 / RAID 10——50%' } },
        { value: 'r6', label: { en: 'RAID 6, 8+2 — 80%', zh: 'RAID 6，8+2——80%' } },
        { value: 'ec16', label: { en: 'Erasure code 16+2 — 88.9%', zh: '纠删码 16+2——88.9%' } },
        { value: 'ec20', label: { en: 'Erasure code 20+2 — 90.9%', zh: '纠删码 20+2——90.9%' } },
        { value: 'ec146', label: { en: 'Very wide EC 146+4 — 97.3%', zh: '超宽纠删码 146+4——97.3%' } },
      ], help: { en: 'Wider stripes waste less capacity but read more data to rebuild.', zh: '条带越宽，浪费的容量越少，但重建时要读取的数据越多。' } },
      { id: 'res', label: { en: 'Spares, metadata and system reserve', zh: '备用、元数据与系统预留' }, min: 0, max: 20, step: 1, value: 12, fmt: v => Fmt.num(v) + '%',
        help: { en: 'Distributed spare space, metadata and headroom; ~12% mirrors the atlas example shelf.', zh: '分布式备用空间、元数据和余量；约 12% 与图谱算例中的机框一致。' } },
      { id: 'drr', label: { en: 'Data-reduction ratio (DRR)', zh: '数据缩减比（DRR）' }, min: 1, max: 6, step: 0.1, value: 4, fmt: v => Fmt.num(v, 1) + ':1',
        help: { en: 'A property of the customer’s data: VMs 6–8:1, databases 2–4:1, AI data and media ~1:1.', zh: '取决于客户数据：虚拟机 6–8:1，数据库 2–4:1，AI 数据和媒体约 1:1。' } },
      { id: 'price', label: { en: 'Price per raw TB (all-in system)', zh: '每原始 TB 价格（整套系统）' }, min: 50, max: 1000, step: 1, value: 450, fmt: v => Fmt.usd(v),
        help: { en: 'The atlas worked example uses $450 for flash; its hybrid-disk TCO inputs come to ~$62.', zh: '图谱算例中闪存取 $450；其混合磁盘 TCO 输入合计约 $62。' } },
    ],
    presets: [
      { label: { en: 'Vendor quote: 4:1', zh: '厂商报价：4:1' }, values: { raw: 1000, prot: 'ec20', res: 12, drr: 4, price: 450 } },
      { label: { en: 'Data reduces only 1.5:1', zh: '数据只缩减 1.5:1' }, values: { raw: 1000, prot: 'ec20', res: 12, drr: 1.5, price: 450 } },
      { label: { en: 'Hybrid disk (Ch 4 inputs)', zh: '混合磁盘（第 4 章输入）' }, values: { raw: 1000, prot: 'r6', res: 6, drr: 1.3, price: 62 } },
    ],
    compute(v) {
      const p = PROT[v.prot] || PROT.ec20;
      const keep = 1 - v.res / 100, uPct = p.e * keep;
      const usable = v.raw * uPct, eff = usable * v.drr, total = v.raw * v.price;
      const perU = total / usable, perE = total / eff;
      const alt = v.drr > 1.5 ? 1.5 : 1, perAlt = total / (usable * alt);
      const d = Fmt.num(v.drr, 1);
      const n0 = x => Fmt.num(x);
      const chart = Charts.bar({
        categories: [{ en: 'per raw TB', zh: '每原始 TB' }, { en: 'per usable TB', zh: '每可用 TB' }, { en: 'per effective TB', zh: '每有效 TB' }],
        series: [{ name: '$/TB', values: [v.price, perU, perE], color: 'var(--c-everpure)' }],
        horizontal: true, labelWidth: 130, fmt: x => '$' + Fmt.num(x),
        title: { en: 'Price per TB at each layer', zh: '各层级的每 TB 价格' },
      });
      let noteEn, noteZh;
      if (v.drr >= 4) {
        noteEn = `<strong>Caution:</strong> ${d}:1 is the territory of fleet averages, which blend VDI (12–20+:1) and server VMs (6–8:1) with databases (2–4:1). AI data, media and encrypted volumes sit near 1:1. Ask whether the ratio is reduction only or “total efficiency” that counts thin provisioning and snapshots.`;
        noteZh = `<strong>注意：</strong>${d}:1 属于设备群平均值的区间，而平均值是把 VDI（12–20+:1）、服务器虚拟机（6–8:1）和数据库（2–4:1）混在一起算出来的。AI 数据、媒体和加密卷接近 1:1。要问清这个比率是纯数据缩减，还是把精简配置和快照也算进去的“总效率”。`;
      } else if (v.drr <= 1.5) {
        noteEn = `At ${d}:1 you are close to what compressed media, encrypted data and most AI training corpora deliver. Here flash’s case rests on performance, density and power, not on effective $/TB.`;
        noteZh = `${d}:1 已接近已压缩媒体、加密数据和大多数 AI 训练语料的实际水平。此时闪存的理由在于性能、密度和功耗，而不是有效 $/TB。`;
      } else {
        noteEn = `${d}:1 is a plausible blended assumption — VAST cites a ~2:1 median for its similarity reduction (company-stated). Size on the customer’s own measured mix, and blend it harmonically, not as a simple average.`;
        noteZh = `${d}:1 是一个合理的混合假设——VAST 称其相似性缩减的中位数约为 2:1（公司自述）。应按客户自己实测的数据构成来估算，并用调和方式混合，而不是简单平均。`;
      }
      const altEn = alt === 1 ? 'with no reduction at all' : 'if the data reduces only 1.5:1';
      const altZh = alt === 1 ? '若完全没有数据缩减' : '若数据只缩减 1.5:1';
      return {
        outputs: [
          { label: { en: 'Usable capacity', zh: '可用容量' }, value: n0(usable) + ' TB', sub: T(`${Fmt.pct(uPct, 1)} of raw`, `占原始容量 ${Fmt.pct(uPct, 1)}`) },
          { label: { en: 'Effective capacity', zh: '有效容量' }, value: n0(eff) + ' TB', sub: T(`at an assumed ${d}:1`, `按假设的 ${d}:1`) },
          { label: { en: '$ per usable TB', zh: '每可用 TB 价格' }, value: Fmt.usd(perU), sub: T('what physically exists', '物理上真实存在的容量') },
          { label: { en: '$ per effective TB', zh: '每有效 TB 价格' }, value: Fmt.usd(perE), tone: 'accent', sub: T(`${Fmt.usd(perAlt)} ${altEn}`, `${altZh}：${Fmt.usd(perAlt)}`) },
        ],
        chart,
        explain: TB(
          `<div class="formula">Usable    = ${n0(v.raw)} TB × ${Fmt.pct(p.e, 1)} (${p.en}) × (1 − ${v.res}%) = ${n0(usable)} TB
Effective = ${n0(usable)} TB × ${d} = ${n0(eff)} TB
Price     = ${n0(v.raw)} TB × ${Fmt.usd(v.price)} = ${Fmt.usd(total)}
$/usable TB    = ${Fmt.usd(total)} ÷ ${n0(usable)} = ${Fmt.usd(perU)}
$/effective TB = ${Fmt.usd(total)} ÷ ${n0(eff)} = ${Fmt.usd(perE)}</div>
           <p>${noteEn}</p>
           <p><strong>For a buyer:</strong> compare bids on $ per usable TB, then apply your own DRR. <strong>For Everpure:</strong> Evergreen//One bills on effective used capacity, so if data reduces less than sized, Everpure ships more hardware for the same fee — the DRR is a margin line. Acquisition price only: power, space, support and refresh are excluded.</p>`,
          `<div class="formula">可用容量 = ${n0(v.raw)} TB × ${Fmt.pct(p.e, 1)}（${p.zh}）×（1 − ${v.res}%）= ${n0(usable)} TB
有效容量 = ${n0(usable)} TB × ${d} = ${n0(eff)} TB
总价     = ${n0(v.raw)} TB × ${Fmt.usd(v.price)} = ${Fmt.usd(total)}
每可用 TB = ${Fmt.usd(total)} ÷ ${n0(usable)} = ${Fmt.usd(perU)}
每有效 TB = ${Fmt.usd(total)} ÷ ${n0(eff)} = ${Fmt.usd(perE)}</div>
           <p>${noteZh}</p>
           <p><strong>对买家：</strong>先按每可用 TB 价格比较各家报价，再套用自己的 DRR。<strong>对 Everpure：</strong>Evergreen//One 按已用有效容量计费，若数据缩减不及预估，Everpure 就要以同样的费用交付更多硬件——DRR 是一条利润率线。此处只计采购价格，不含电力、空间、支持和换代成本。</p>`),
      };
    },
  };

  function costHTML() {
    const teChart = Charts.bar({
      categories: [{ en: 'Reduction only', zh: '仅数据缩减' }, { en: '+ thin provisioning', zh: '+ 精简配置' }, { en: '+ 7 snapshots\ncounted as copies', zh: '+ 7 个快照\n按完整副本计' }],
      series: [{ name: { en: 'Headline ratio', zh: '宣传比率' }, values: [3, 12, 31], color: 'var(--accent-2)' }],
      fmt: v => Fmt.num(v) + ':1', max: 40, height: 210,
      title: { en: 'Illustrative: the same 100 TB of data, three headline ratios', zh: '示意：同样的 100 TB 数据，三种宣传比率' },
    });
    return TB(
      `<p>Between the price per raw terabyte and what a customer can actually store sit two adjustments that pull in opposite directions. <strong>Protection subtracts:</strong> parity, spares and reserves. <strong>Data reduction multiplies:</strong> deduplication, compression and pattern removal let one physical TB hold several logical ones. The ${G('drr', 'data-reduction ratio (DRR)')} is logical bytes written ÷ physical bytes consumed. Savings are 1 − 1/DRR: 2:1 saves 50%, 5:1 saves 80%, 10:1 saves 90% — so returns diminish fast; compare percentages, not ratios.</p>`,
      `<p>在每原始 TB 价格与客户真正能存下的数据之间，有两项方向相反的调整。<strong>数据保护做减法：</strong>校验、备用和预留。<strong>数据缩减做乘法：</strong>重复数据删除、压缩和模式消除让 1 个物理 TB 容纳多个逻辑 TB。${G('drr', '数据缩减比（DRR）')} = 写入的逻辑字节 ÷ 消耗的物理字节。节省比例为 1 − 1/DRR：2:1 节省 50%，5:1 节省 80%，10:1 节省 90%——收益递减很快，应比较百分比而非比率。</p>`) +
      `<div id="${SID}-calc"></div>` +
      UI.callout('caution',
        `<p><strong>The ratio belongs to the data, not the array.</strong> Two marketing traps:</p>
         <ul><li><strong>Blends are harmonic, not averages.</strong> An estate of 80% VMs at 6:1 and 20% images at 1:1 needs 0.8/6 + 0.2/1 = 0.333 of its logical size: <strong>3:1</strong>, not the 5:1 a simple average suggests.</li>
         <li><strong>“Total efficiency” is not data reduction.</strong> 100 TB written that reduces 3:1 becomes 12:1 if you count 400 TB of thin-provisioned space, and about 31:1 if you also count seven daily snapshots as full copies — with no change in the data. Pure Storage’s own datasheet separates ~5:1 average reduction from ~10:1 “total efficiency” that includes thin provisioning.</li></ul>`,
        `<p><strong>缩减比取决于数据，而非阵列。</strong>两个营销陷阱：</p>
         <ul><li><strong>混合比率按调和方式计算，而不是简单平均。</strong>一个由 80% 虚拟机（6:1）和 20% 图像（1:1）组成的环境，所需物理容量为逻辑容量的 0.8/6 + 0.2/1 = 0.333：即 <strong>3:1</strong>，而不是简单平均得出的 5:1。</li>
         <li><strong>“总效率”不等于数据缩减。</strong>写入 100 TB、缩减比 3:1 的数据，若把 400 TB 精简配置空间算进去就成了 12:1；若再把七个每日快照按完整副本计入，约为 31:1——而数据本身毫无变化。Pure Storage 自己的产品手册就把约 5:1 的平均缩减比与包含精简配置的约 10:1“总效率”分开列示。</li></ul>`) +
      teChart +
      UI.acc({ en: 'Go a bit deeper: what different data reduces to', zh: '再深入一点：不同数据的缩减效果' },
        UI.table([{ en: 'Data type', zh: '数据类型' }, { en: 'Typical reduction', zh: '典型缩减比' }, { en: 'Why', zh: '原因' }], [
          R('VDI', '12–20+:1', ['Near-identical desktop images (Everpure guidance)', '几乎相同的桌面镜像（Everpure 指引）']),
          R(['Server VMs', '服务器虚拟机'], '6–8:1', ['Common OS and application images deduplicate (Everpure guidance)', '通用操作系统和应用镜像可去重（Everpure 指引）']),
          R(['Oracle databases', 'Oracle 数据库'], '3.5–4.1:1', ['Compressible block formats (Everpure guidance)', '块格式较易压缩（Everpure 指引）']),
          R(['SQL Server databases', 'SQL Server 数据库'], '2.2–2.9:1', ['Page compression; little duplication (Everpure guidance)', '页压缩；重复很少（Everpure 指引）']),
          R(['Compressed media, backups (JPEG, MP4, Parquet)', '已压缩的媒体与备份（JPEG、MP4、Parquet）'], '~1.0–1.1:1', ['Already entropy-coded', '已经过熵编码']),
          R(['Host-encrypted data', '主机端加密数据'], '1.0:1', ['Ciphertext looks random', '密文看起来是随机的']),
          R(['AI training images', 'AI 训练图像'], '~1.0–1.1:1', ['Already compressed; few duplicates after curation', '已压缩；经过清洗后重复很少']),
          R(['BF16 checkpoints, format-aware coding', 'BF16 检查点，格式感知编码'], '~1.5:1', ['Skewed exponent bits; ~33% savings (ZipNN)', '指数位分布偏斜；节省约 33%（ZipNN）']),
        ])) +
      UI.callout('why',
        `<p>The DRR is a margin line for Everpure, because Evergreen//One is billed on effective used capacity. Guarantees transfer the same risk: Dell (6:1 on PowerStore Gen 3), NetApp (4:1 for SAN) and HPE (≥ 4:1) promise banner ratios that mostly cover “reducible data” and pay out in capacity, while Everpure’s Right-Size Guarantee sizes each customer’s workloads and guarantees the resulting effective capacity. A guarantee’s scope is worth as much as its ratio — and a conservative sizer can make any guarantee safe. AI shifts the mix toward near-1:1 data, which is why similarity reduction is the new battleground: VAST built its pitch on it, and Everpure brought Purity DeepReduce to FlashBlade in 2026 (a ~2:1 median on top of already-compressed data ${UI.claim('company')}).</p>`,
        `<p>对 Everpure 而言，DRR 是一条利润率线，因为 Evergreen//One 按已用有效容量计费。保证计划转移的是同一种风险：Dell（PowerStore Gen 3 为 6:1）、NetApp（SAN 为 4:1）和 HPE（≥ 4:1）承诺醒目的比率，但大多只覆盖“可缩减数据”，且以容量形式赔付；Everpure 的 Right-Size Guarantee 则按每个客户的工作负载估算容量，并保证由此得出的有效容量。保证的覆盖范围与比率本身同样重要——而保守的容量估算可以让任何保证都变得稳妥。AI 把数据构成推向接近 1:1，这就是相似性缩减成为新战场的原因：VAST 以此为卖点起家，Everpure 则在 2026 年把 Purity DeepReduce 带到 FlashBlade（在已压缩数据之上中位数约 2:1 ${UI.claim('company')}）。</p>`) +
      `<h3>${T('Protection: what each layer covers', '数据保护：每一层覆盖什么')}</h3>` +
      TB(`<p>Protection is layered because each layer covers exactly one class of failure and is blind to the others — which is why “we have RAID and replication” is not a ransomware plan. Two terms anchor every conversation: ${G('rpo', 'RPO')}, how much recent data you can afford to lose, and RTO, how long you can afford to be down. ${G('ec', 'Erasure coding')} generalises RAID: a k+m stripe survives any m failures.</p>`,
        `<p>数据保护是分层的，因为每一层只覆盖一类故障，对其他故障视而不见——这就是为什么“我们有 RAID 和复制”不等于勒索软件应对方案。每次讨论都离不开两个术语：${G('rpo', 'RPO')}，即能承受丢失多少最近的数据；RTO，即能承受停机多长时间。${G('ec', '纠删码')}是 RAID 的推广：k+m 条带可承受任意 m 个故障。</p>`) +
      UI.table([{ en: 'Layer', zh: '层' }, { en: 'Covers', zh: '应对' }, { en: 'Blind to', zh: '无法应对' }, { en: 'Cost / trade-off', zh: '成本 / 权衡' }], [
        R(['<strong>RAID / erasure coding</strong>', '<strong>RAID / 纠删码</strong>'], ['A drive or component dies', '硬盘或组件损坏'], ['Deletion and corruption — it faithfully protects them', '删除与数据损坏——它会忠实地保护这些错误'], ['8+2 costs 25% extra raw, 146+4 under 3%; a rebuild reads k strips for every strip it recreates', '8+2 多占 25% 原始容量，146+4 不到 3%；每重建一个条带单元，要读取 k 个条带单元']),
        R(['<strong>Snapshots and clones</strong>', '<strong>快照与克隆</strong>'], ['Bad writes, deletions, application bugs', '错误写入、误删、应用缺陷'], ['Losing the array; an attacker who can delete snapshots', '整个阵列丢失；能删除快照的攻击者'], ['Near-free on redirect-on-write designs (Purity, WAFL, ZFS); cost moves to metadata and GC', '在写时重定向设计（Purity、WAFL、ZFS）上几乎免费；成本转移到元数据和垃圾回收']),
        R(['<strong>Replication</strong>', '<strong>复制</strong>'], ['A lost site: fire, flood, regional outage', '站点丢失：火灾、洪水、区域性中断'], ['Corruption and ransomware, which replicate within seconds', '数据损坏和勒索软件——几秒内就会被复制过去'], ['Sync: RPO 0 but ~1 ms per 100 km on every write (metro only). Async / near-sync: any distance, RPO of seconds or more', '同步：RPO 为 0，但每次写入每 100 km 增加约 1 ms（仅限同城）。异步 / 准同步：不限距离，RPO 为数秒或更长']),
        R(['<strong>Immutable copies</strong>', '<strong>不可变副本</strong>'], ['An attacker holding stolen admin credentials', '持有被盗管理员凭据的攻击者'], ['Data never captured (the RPO gap)', '从未捕获的数据（RPO 缺口）'], ['Locks that cannot be shortened by one admin; separation of duties; retention capacity', '单个管理员无法缩短的锁定期；职责分离；保留所需的容量']),
      ]) +
      UI.callout('example',
        `<p><strong>Big drives make rebuild time strategic.</strong> A 245.76 TB QLC SSD rebuilt onto one spare at a throttled 1 GB/s takes ~68 hours — longer than a 30 TB hard drive at 200 MB/s (~42 hours). Spread the rebuild across 100 surviving drives (declustered, 8+2 stripes, 4 GB/s of reads each) and it takes ~1.4 hours. That is why large-drive systems decluster, evacuate failing modules early or add parity.</p>`,
        `<p><strong>大容量盘让重建时间成为战略问题。</strong>一块 245.76 TB 的 QLC SSD 以限速后的 1 GB/s 重建到单块热备盘上，约需 68 小时——比 30 TB 机械硬盘以 200 MB/s 重建（约 42 小时）还长。若把重建分散到 100 块幸存盘上（分散式布局、8+2 条带、每块盘贡献 4 GB/s 读取），只需约 1.4 小时。这就是大容量盘系统采用分散式布局、提前迁出将坏的模块或增加校验的原因。</p>`) +
      UI.callout('why',
        `<p>Ransomware turned storage into a security product: attackers log in with stolen admin credentials and delete snapshots before encrypting (94% of victims in Sophos’s 2024 survey said attackers tried to compromise their backups). Everpure’s <strong>SafeMode</strong> makes deleted snapshots wait for eradication — 24 hours by default, up to 30 days on FlashArray — and changing it needs Everpure Support plus pre-registered customer contacts; since Purity//FA 6.4.10 it is on by default for new volumes. The Evergreen//One Cyber Recovery and Resilience SLA (an add-on) commits to ship clean arrays the next business day, a recovery plan within 48 hours and 8 TiB/h transfer. Steelman the alternatives: a NetApp SnapLock Compliance lock cannot be shortened by anyone, and backup vendors argue — credibly — that a copy on a different system with different credentials beats any same-array snapshot. Scale is the open question: at 8 TiB/h, restoring a 5 PB AI dataset would take about 24 days.</p>`,
        `<p>勒索软件把存储变成了安全产品：攻击者用窃取的管理员凭据登录，先删除快照再加密（在 Sophos 2024 年的调查中，94% 的受害者表示攻击者曾试图破坏其备份）。Everpure 的 <strong>SafeMode</strong> 让被删除的快照必须等待清除——默认 24 小时，在 FlashArray 上最长可设 30 天——而修改它需要 Everpure Support 加上预先登记的客户联系人共同参与；自 Purity//FA 6.4.10 起，新建卷默认开启。Evergreen//One 网络恢复与韧性 SLA（附加服务）承诺下一个工作日发出干净的阵列、48 小时内给出恢复计划、传输速率 8 TiB/h。为其他方案做最强论证：NetApp 的 SnapLock Compliance 锁任何人都无法缩短；备份厂商则主张——且有说服力——位于不同系统、使用不同凭据的副本胜过任何同阵列快照。规模是悬而未决的问题：按 8 TiB/h 计算，恢复一个 5 PB 的 AI 数据集约需 24 天。</p>`) +
      `<h3>${T('If you remember five things', '如果只记住五件事')}</h3>` +
      UI.keypoints([
        ['<strong>Block, file and object differ in who keeps the map</strong> — the host, the storage system, or flat keys. That decides latency, scale and the buyer; AI wants file-like speed at object-like scale.',
          '<strong>块、文件和对象的区别在于由谁维护映射</strong>——主机、存储系统，还是扁平的键。这决定了延迟、规模和买家；AI 需要文件级的速度与对象级的规模。'],
        ['<strong>Storage is a cache hierarchy with a ~1,000× wall</strong> between memory (~100–400 ns) and flash (~50–150 µs). In 2026 flash’s premium over disk widened sharply, so flash wins on power, density and performance — not on purchase price.',
          '<strong>存储是一个带有约 1,000× 断崖的缓存层级</strong>，断崖位于内存（约 100–400 ns）与闪存（约 50–150 µs）之间。2026 年闪存相对磁盘的溢价大幅扩大，因此闪存的胜负手在功耗、密度和性能，而非采购价格。'],
        ['<strong>NAND cannot overwrite in place</strong>, so every SSD runs an FTL, garbage collection and spare flash; write amplification rises as the drive fills. Under a log-structured array that work is duplicated (log-on-log) — the waste DirectFlash removes.',
          '<strong>NAND 不能原地覆盖写</strong>，所以每块 SSD 都要运行 FTL、垃圾回收并预留备用闪存；盘越满，写放大越高。在日志结构阵列之下，这些工作被重复执行（日志叠日志）——DirectFlash 去掉的正是这种浪费。'],
        ['<strong>No metric without its conditions.</strong> Throughput = IOPS × I/O size; in-flight I/Os = IOPS × latency; tails rule. Ask for p99.9 at 70% load, on a full system, during a rebuild.',
          '<strong>任何指标都要带条件。</strong>吞吐量 = IOPS × I/O 大小；在途 I/O = IOPS × 延迟；尾部说了算。要问的是 70% 负载、满盘、重建期间的 p99.9。'],
        ['<strong>$ per effective TB = total price ÷ (raw × usable share × DRR)</strong>, and the DRR belongs to the data (VMs 6–8:1, AI ~1:1). Protection is layered: RAID is not backup, replication copies ransomware, and immutability plus recovery SLAs are now part of the sale.',
          '<strong>每有效 TB 价格 = 总价 ÷（原始容量 × 可用比例 × DRR）</strong>，而 DRR 取决于数据（虚拟机 6–8:1，AI 约 1:1）。数据保护是分层的：RAID 不是备份，复制会把勒索软件一并复制，不可变性加恢复 SLA 如今已是销售内容的一部分。'],
      ]);
  }

  // =================================================================== section
  Atlas.addSection({
    id: SID, order: 10, group: 'learn', num: '1',
    kicker: { en: 'Part 1 · Foundations', zh: '第 1 部分 · 基础' },
    title: { en: 'Storage primer — what storage does, what it is made of, how it is measured', zh: '存储入门——存储做什么、由什么构成、如何衡量' },
    navTitle: { en: 'Storage primer', zh: '存储入门' },
    lede: { en: 'Five ideas every later section builds on: the three ways to address data, the media hierarchy, what really happens inside an SSD, the metrics vendors argue about, and what a usable, protected terabyte actually costs.', zh: '后续各节都建立在五个概念之上：寻址数据的三种方式、介质层级、SSD 内部究竟发生了什么、厂商争论不休的各项指标，以及一个可用且受保护的 TB 实际要花多少钱。' },
    minutes: 10, chapters: [1, 2, 3, 4, 5, 6],
    subs: [
      { id: 'bfo', title: { en: 'Block, file, object', zh: '块、文件、对象' } },
      { id: 'media', title: { en: 'Media hierarchy', zh: '介质层级' } },
      { id: 'ssd', title: { en: 'Inside an SSD', zh: 'SSD 内部' } },
      { id: 'metrics', title: { en: 'Metrics', zh: '性能与经济指标' } },
      { id: 'cost', title: { en: 'Cost and protection', zh: '成本与保护' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'bfo', { en: 'What storage does: block, file and object', zh: '存储做什么：块、文件与对象' }, bfoHTML()) +
        UI.sub(SID, 'media', { en: 'The memory and media hierarchy', zh: '内存与介质层级' }, mediaHTML()) +
        UI.sub(SID, 'ssd', { en: 'Inside an SSD: why flash needs a translator', zh: 'SSD 内部：闪存为何需要“翻译官”' }, ssdHTML()) +
        UI.sub(SID, 'metrics', { en: 'The metrics that matter', zh: '真正重要的指标' }, metricsHTML()) +
        UI.sub(SID, 'cost', { en: 'What a usable terabyte really costs: reduction and protection', zh: '一个可用 TB 的真实成本：数据缩减与数据保护' }, costHTML());
      UI.scenarios(root.querySelector(`#${SID}-scn-bfo`), {
        prompt: { en: 'Pick a workload to see which abstraction fits, and why.', zh: '选择一种工作负载，看看哪种抽象方式最合适，以及原因。' },
        items: scnItems,
      });
      UI.walkthrough(root.querySelector(`#${SID}-wt-ssd`), {
        title: { en: 'Walk through an overwrite inside an SSD', zh: '逐步看懂 SSD 内部的一次覆盖写' },
        svg: ssdSvg, modes: ssdModes,
        note: { en: 'Simplified: real blocks hold hundreds of pages (the atlas example uses 256). WAF figures come from the atlas’s illustrative model, not a vendor specification.', zh: '简化示意：真实的块包含数百页（图谱算例为 256 页）。WAF 数字来自图谱的示意模型，并非厂商规格。' },
      });
      UI.calculator(root.querySelector(`#${SID}-calc`), calcCfg);
    },
  });
})();
