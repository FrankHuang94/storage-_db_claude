/* Section: Architectures II — parallel file systems, object storage, SDS/HCI/cloud block, metadata + durability,
   and the architecture decision matrix. Sources: atlas Ch 17, 18, 19, 20, 21, 24 (+ Chinese translation for terminology). */
(function () {
  const SID = 'arch2';

  Atlas.addTerms({
    arch2_mds: { name: { en: 'MDS / MDT', zh: 'MDS / MDT（元数据服务器 / 元数据目标）' }, def: { en: 'Metadata server and the metadata target it serves. Holds the namespace — directories, inodes, permissions — and each file’s layout: which data servers hold which pieces.', zh: '元数据服务器及其所服务的元数据目标。保存命名空间——目录、inode、权限——以及每个文件的布局：文件的哪些分块存放在哪些数据服务器上。' } },
    arch2_oss: { name: { en: 'OSS / OST', zh: 'OSS / OST（对象存储服务器 / 对象存储目标）' }, def: { en: 'Object storage server and its targets: the data tier of a Lustre-style parallel file system. Each OST is a local file system on RAID-protected devices that holds file data as objects.', zh: '对象存储服务器及其目标：Lustre 式并行文件系统的数据层。每个 OST 都是建立在 RAID 保护设备上的本地文件系统，以对象形式保存文件数据。' } },
    arch2_stripe: { name: { en: 'Striping (stripe size / count)', zh: '条带化（条带大小 / 条带数）' }, def: { en: 'Cutting a file into fixed chunks (stripe size, commonly 1 MiB) dealt round-robin across several data targets (stripe count). The file-system version of memory channel interleaving.', zh: '把文件切成固定大小的分块（条带大小，通常为 1 MiB），以轮询方式分发到多个数据目标上（条带数）。相当于文件系统层面的内存通道交织。' } },
    arch2_pnfs: { name: { en: 'pNFS (parallel NFS)', zh: 'pNFS（并行 NFS）' }, def: { en: 'An NFSv4.1+ feature: a metadata server hands the client a layout, and the client then reads and writes many data servers directly — the parallel-file-system split, using the stock Linux NFS client.', zh: 'NFSv4.1 及以上版本的功能：元数据服务器向客户端下发布局，客户端随后直接读写众多数据服务器——即并行文件系统式的拆分，但使用 Linux 自带的标准 NFS 客户端。' } },
    arch2_evict: { name: { en: 'Client eviction', zh: '客户端驱逐' }, def: { en: 'A parallel-file-system server dropping a client that missed a lock callback in time and reclaiming its locks. Dirty data in that client’s cache is lost and applications see I/O errors.', zh: '并行文件系统的服务器把未能按时响应锁回调的客户端踢出，并收回其锁。该客户端缓存中的脏数据会丢失，应用会看到 I/O 错误。' } },
    arch2_ec: { name: { en: 'Erasure coding (k+m)', zh: '纠删码（k+m）' }, def: { en: 'Splitting data into k data fragments plus m parity fragments on different drives or nodes; any k of them rebuild the data. 8+4 survives four losses at 1.5× raw capacity, versus 3× for three full copies.', zh: '把数据切成 k 个数据分片和 m 个校验分片，分别存放在不同硬盘或节点上；任意 k 个分片即可恢复数据。8+4 可承受四个分片丢失，原始容量开销为 1.5 倍，而三副本为 3 倍。' } },
    arch2_index: { name: { en: 'Metadata index (object store)', zh: '元数据索引（对象存储）' }, def: { en: 'The replicated, sharded table that maps bucket + key + version to size, ETag and fragment locations. Kept sorted, so LIST is a range scan; it grows with object count, not bytes.', zh: '一张多副本、分片化的表，把“桶 + 键 + 版本”映射到大小、ETag 和分片位置。保持有序，因此 LIST 就是一次范围扫描；其大小随对象数量而非字节数增长。' } },
    arch2_hedged: { name: { en: 'Hedged read', zh: '对冲读取' }, def: { en: 'Requesting more fragments than needed and using the first k to arrive, so one slow node no longer sets the tail latency of a wide-stripe GET.', zh: '请求多于所需数量的分片，并采用最先到达的 k 个，这样单个慢节点就不再决定宽条带 GET 的尾延迟。' } },
    arch2_hci: { name: { en: 'HCI (hyperconverged infrastructure)', zh: 'HCI（超融合基础设施）' }, def: { en: 'Storage software running on the same nodes as the VMs (Nutanix, VMware vSAN): one building block that adds compute and capacity together.', zh: '存储软件与虚拟机运行在同一批节点上（Nutanix、VMware vSAN）：一个同时增加计算与容量的构建模块。' } },
    arch2_strand: { name: { en: 'Stranded resources', zh: '闲置资源（stranded resources）' }, def: { en: 'Capacity or compute bought only because a node bundles it — for example, idle cores in an HCI cluster sized for storage.', zh: '仅因节点捆绑而被迫购买的容量或计算资源——例如按存储容量配置的 HCI 集群中闲置的 CPU 核心。' } },
    arch2_mttdl: { name: { en: 'MTTDL / durability nines', zh: 'MTTDL / 持久性的 9' }, def: { en: 'Mean time to data loss: a model of how often enough overlapping failures lose data, driven by parity, rebuild time and drive failure rate (AFR). “Eleven nines” of durability is a model output, not a measurement.', zh: '平均数据丢失时间：一种模型，估算足够多的故障在时间上重叠从而丢失数据的频率，由校验冗余、重建时间和硬盘年故障率（AFR）决定。“11 个 9”的持久性是模型输出，而非实测结果。' } },
    arch2_fd: { name: { en: 'Failure domain', zh: '故障域' }, def: { en: 'Everything one fault can take down together — a drive, node, enclosure, rack, power zone or site. Protection is only as good as the highest domain a stripe or replica set spans.', zh: '一次故障可能同时拖垮的全部范围——硬盘、节点、机柜、机架、供电区或站点。保护能力取决于条带或副本集所跨越的最高一级故障域。' } },
  });

  // ====================================================================== 1. PARALLEL FILE SYSTEMS
  const P = id => `${SID}-p-${id}`;
  const OSSALL = [P('oss1'), P('oss2'), P('oss3'), P('oss4')];
  const OSSEDGES = [P('eo1'), P('eo2'), P('eo3'), P('eo4')];
  const ossBox = (n, x, sub) => Svg.box(P('oss' + n), x, 166, 98, 54, 'OSS ' + n, { kind: 'compute', sub });
  const pfsSvg = Svg.wrap(640, 356,
    Svg.group(10, 146, 172, 178, null) + Svg.group(188, 146, 442, 178, null) +
    Svg.box(P('c1'), 40, 12, 160, 50, { en: 'GPU node 1', zh: 'GPU 节点 1' }, { kind: 'client', sub: { en: 'kernel client', zh: '内核客户端' } }) +
    Svg.box(P('c2'), 240, 12, 160, 50, { en: 'GPU node 2', zh: 'GPU 节点 2' }, { kind: 'client', sub: { en: 'kernel client', zh: '内核客户端' } }) +
    Svg.box(P('c3'), 440, 12, 160, 50, { en: 'GPU node N', zh: 'GPU 节点 N' }, { kind: 'client', sub: { en: 'kernel client', zh: '内核客户端' } }) +
    Svg.edge(P('ec1'), [[120, 62], [120, 94]], { arrow: 'both' }) +
    Svg.edge(P('ec2'), [[320, 62], [320, 94]], { arrow: 'both' }) +
    Svg.edge(P('ec3'), [[520, 62], [520, 94]], { arrow: 'both' }) +
    Svg.box(P('fab'), 20, 94, 600, 34, { en: 'RDMA fabric (LNet: InfiniBand, RoCE or TCP)', zh: 'RDMA 网络（LNet：InfiniBand、RoCE 或 TCP）' }, { kind: 'net' }) +
    Svg.edge(P('emds'), [[96, 128], [96, 166]], { arrow: 'both' }) +
    Svg.box(P('mds1'), 22, 166, 148, 54, 'MDS 1', { kind: 'memory', sub: { en: 'MDT0: namespace', zh: 'MDT0：命名空间' } }) +
    Svg.edge(P('emfo'), [[96, 220], [96, 256]], { arrow: 'both', label: { en: 'failover', zh: '故障切换' }, lx: 138, ly: 238 }) +
    Svg.box(P('mds2'), 22, 256, 148, 54, 'MDS 2', { kind: 'memory', sub: { en: 'standby / DNE peer', zh: '备用 / DNE 对等节点' } }) +
    ossBox(1, 198, 'OST0 · OST1') + ossBox(2, 308, 'OST2 · OST3') + ossBox(3, 418, 'OST4 · OST5') + ossBox(4, 528, 'OST6 · OST7') +
    Svg.edge(P('eo1'), [[247, 128], [247, 166]], { arrow: 'both' }) +
    Svg.edge(P('eo2'), [[357, 128], [357, 166]], { arrow: 'both' }) +
    Svg.edge(P('eo3'), [[467, 128], [467, 166]], { arrow: 'both' }) +
    Svg.edge(P('eo4'), [[577, 128], [577, 166]], { arrow: 'both' }) +
    Svg.edge(P('o1a'), [[247, 220], [247, 256]], { arrow: 'both' }) +
    Svg.edge(P('o2a'), [[357, 220], [357, 256]], { arrow: 'both' }) +
    Svg.edge(P('o3b'), [[467, 220], [467, 256]], { arrow: 'both' }) +
    Svg.edge(P('o4b'), [[577, 220], [577, 256]], { arrow: 'both' }) +
    Svg.box(P('encA'), 198, 256, 208, 54, { en: 'Shared enclosure A', zh: '共享机柜 A' }, { kind: 'media', sub: { en: 'OST0–3 on RAID, dual-ported', zh: 'OST0–3：RAID、双端口' } }) +
    Svg.box(P('encB'), 418, 256, 208, 54, { en: 'Shared enclosure B', zh: '共享机柜 B' }, { kind: 'media', sub: { en: 'OST4–7 on RAID, dual-ported', zh: 'OST4–7：RAID、双端口' } }) +
    Svg.text(96, 340, { en: 'Metadata tier', zh: '元数据层' }, 'note', 'middle') +
    Svg.text(409, 340, { en: 'Data tier: OSS pairs share an enclosure (failover pairs)', zh: '数据层：每对 OSS 共享一个机柜（故障切换对）' }, 'note', 'middle')
  );

  const pfsModes = [
    { key: 'write', label: { en: 'Open + write', zh: '打开 + 写入' }, steps: [
      { title: { en: 'Open: the client is the smart part', zh: '打开：客户端才是“聪明”的一端' }, token: P('c1'), hl: [P('c1')],
        text: { en: 'A training job on GPU node 1 calls open() to write a checkpoint. A kernel module on every node presents an ordinary POSIX mount — and does the striping, locking and RDMA itself.', zh: 'GPU 节点 1 上的训练作业调用 open() 写检查点。每个节点上的内核模块对外呈现普通的 POSIX 挂载点——条带化、加锁和 RDMA 都由它自己完成。' } },
      { title: { en: 'Ask the metadata server for a layout', zh: '向元数据服务器索取布局' }, token: P('mds1'), hl: [P('ec1'), P('fab'), P('emds'), P('mds1')],
        text: { en: 'The MDS allocates an inode in its MDT, chooses which OSTs will hold the data and returns a handle plus the <strong>layout</strong>: stripe size (commonly 1 MiB) and stripe count. That is the only metadata round trip until close.', zh: 'MDS 在其 MDT 中分配一个 inode，选定由哪些 OST 存放数据，并返回文件句柄和<strong>布局</strong>：条带大小（通常为 1 MiB）和条带数。在关闭文件之前，这是唯一一次元数据往返。' } },
      { title: { en: 'Compute where every byte goes', zh: '自行算出每个字节的去向' }, token: P('c1'), hl: [P('c1')],
        text: { en: 'With the layout cached, the client maps any byte offset to an OST and an offset inside that OST’s object — no server involved, exactly as a memory controller picks a DRAM channel from address bits.', zh: '布局缓存在本地后，客户端可把任意字节偏移映射到某个 OST 及其对象内的偏移——无需询问服务器，就像内存控制器根据地址位选择 DRAM 通道一样。' } },
      { title: { en: 'Write stripes to many servers at once', zh: '同时向多台服务器写入条带' }, token: P('oss3'), hl: [P('ec1'), P('fab')].concat(OSSEDGES, OSSALL),
        text: { en: '<p>The client takes byte-range extent locks and writes stripes to every OST in parallel over RDMA; bandwidth grows almost linearly with the number of servers. It keeps its copy until the servers confirm the commit, so it can replay after a crash.</p><p><strong>Why stripe count matters</strong> (illustrative): a 6.5 TB checkpoint at 5 GB/s per OST takes ~22 min on one OST and ~20 s across 64.</p>', zh: '<p>客户端获取字节范围的区间锁，经 RDMA 并行地把条带写入每个 OST；带宽随服务器数量近线性增长。在服务器确认提交之前，客户端会保留数据副本，以便崩溃后重放。</p><p><strong>条带数为何重要</strong>（示意）：6.5 TB 的检查点按每个 OST 5 GB/s 计算，落在单个 OST 上约需 22 分钟，分布到 64 个 OST 上约 20 秒。</p>' } },
      { title: { en: 'Close — the MDS saw two requests', zh: '关闭——MDS 只收到两次请求' }, token: P('mds1'), hl: [P('mds1'), P('emds')],
        text: { en: 'The MDS was touched at open and close; terabytes flowed straight from client to data servers. Wider striping is not free, though: every client then locks every OST and one slow OST stalls the write, so checkpoint libraries usually write one file per rank.', zh: 'MDS 只在打开和关闭时被访问；TB 级数据直接从客户端流向数据服务器。但条带更宽并非没有代价：每个客户端都要锁定每个 OST，任何一个慢速 OST 都会拖住整个写入，因此检查点库通常让每个 rank 各写一个文件。' } },
    ] },
    { key: 'read', label: { en: 'Read', zh: '读取' }, steps: [
      { title: { en: 'Layout cached? Skip the MDS', zh: '布局已缓存？跳过 MDS' }, token: P('c2'), hl: [P('c2')], dim: [P('mds1'), P('mds2')],
        text: { en: 'If the client still holds the layout under a valid lock, it needs no metadata round trip — a TLB hit. Otherwise it does one lookup and open.', zh: '如果客户端仍持有有效锁下的布局，就无需任何元数据往返——相当于 TLB 命中。否则只需一次 lookup 和 open。' } },
      { title: { en: 'Read stripes in parallel', zh: '并行读取条带' }, token: P('oss2'), hl: [P('ec2'), P('fab')].concat(OSSEDGES, OSSALL),
        text: { en: 'The client takes read locks and pulls stripes from all OSTs at once as RDMA bulk transfers, then reassembles them in its page cache.', zh: '客户端获取读锁，以 RDMA 批量传输的方式同时从所有 OST 拉取条带，再在页缓存中重新拼装。' } },
      { title: { en: 'Why reads scale: the ratio is the design', zh: '读取为何能扩展：比例本身就是设计' }, hl: OSSALL, dim: [P('mds1'), P('mds2')],
        text: { en: 'Large sequential reads never touch the metadata server, so they scale almost linearly with OSS count. Frontier’s 679 PB Orion file system has 40 metadata servers and 450 storage servers.', zh: '大块顺序读取完全不经过元数据服务器，因此几乎随 OSS 数量线性扩展。Frontier 的 679 PB Orion 文件系统有 40 台元数据服务器和 450 台存储服务器。' } },
      { title: { en: 'The slowest server sets the pace', zh: '最慢的服务器决定速度' }, token: P('oss4'), hl: [P('oss4'), P('o4b'), P('encB')],
        text: { en: 'A drive rebuild inside one OST’s RAID degrades that OST, and every file striped over it slows down. Wide striping makes the slowest OST everyone’s problem.', zh: '某个 OST 底层 RAID 中的硬盘重建会使该 OST 性能降级，所有条带化到其上的文件都会变慢。条带越宽，最慢的 OST 就越成为所有人的问题。' } },
    ] },
    { key: 'storm', label: { en: 'Small-file storm', zh: '小文件风暴' }, fail: true, steps: [
      { title: { en: 'A data loader opens millions of small files', zh: '数据加载器打开数以百万计的小文件' }, token: P('c1'), hl: [P('c1'), P('c2'), P('c3')],
        text: { en: 'ImageNet-1k: 1,281,167 JPEGs averaging ~113 KB. A per-file loader pays about four metadata operations (lookup, open, stat, close) for every data read — in a shuffled order nothing can prefetch.', zh: 'ImageNet-1k：1,281,167 张 JPEG，平均约 113 KB。逐文件加载器每读一次数据，大约要付出四次元数据操作（lookup、open、stat、close）——而随机洗牌后的顺序无法预取。' } },
      { title: { en: 'Every open queues at one MDT', zh: '每次 open 都在同一个 MDT 排队' }, token: P('mds1'), hl: [P('ec1'), P('ec2'), P('ec3'), P('fab'), P('emds')], fail: [P('mds1')],
        text: { en: '<p>One MDT serializes every create, open and stat in its namespace slice.</p><p>Illustrative: a billion 100 KB images (100 TB) read in 100 s at 1 TB/s — but at 50,000 opens/s per MDT the opens alone take 20,000 s (5.6 hours), <strong>200× longer</strong>.</p>', zh: '<p>一个 MDT 会把其命名空间分片内的每一次 create、open 和 stat 串行化。</p><p>示意：十亿张 100 KB 图片（100 TB）以 1 TB/s 读取只需 100 s——但若每个 MDT 每秒 50,000 次 open，仅 open 就需 20,000 s（5.6 小时），<strong>慢 200 倍</strong>。</p>' } },
      { title: { en: 'Data servers sit idle', zh: '数据服务器闲置' }, fail: [P('mds1')], dim: OSSALL.concat([P('encA'), P('encB')]),
        text: { en: 'Bandwidth is paid for but unused. Checkpoints have their own version: a 16,384-GPU job creating 16,384 rank files in one directory at once serializes on that directory’s lock.', zh: '带宽花钱买了却用不上。检查点也有同样的问题：一个 16,384 GPU 的作业几乎同时在一个目录中创建 16,384 个 rank 文件，这些操作会在该目录的锁上串行排队。' } },
      { title: { en: 'The fixes — each with a catch', zh: '解决办法——各有代价' }, hl: [P('mds1'), P('mds2')],
        text: { en: '<p>Lustre’s DNE spreads the namespace over several MDTs (remote directories in 2.4, striped directories in 2.8) and Data-on-MDT keeps tiny files on the MDT (2.11) — but the workload must spread out. WEKA shards metadata across every node; FlashBlade//EXA runs it on a scale-out Purity core.</p><p>Or change the data: pack samples into large shards. The calculator in the metadata section lets you try it.</p>', zh: '<p>Lustre 的 DNE 把命名空间分布到多个 MDT 上（2.4 版的远程目录、2.8 版的条带化目录），Data-on-MDT（2.11 版）把极小的文件留在 MDT 上——但前提是负载本身足够分散。WEKA 把元数据分片到每个节点上；FlashBlade//EXA 则把它运行在横向扩展的 Purity 核心上。</p><p>或者改变数据本身：把样本打包成大分片。可以用元数据一节中的计算器试一试。</p>' } },
    ] },
    { key: 'ossfail', label: { en: 'Data server fails', zh: '数据服务器故障' }, fail: true, failIds: [P('oss1'), P('eo1'), P('o1a')], steps: [
      { title: { en: 'OSS 1 crashes', zh: 'OSS 1 崩溃' }, hl: [],
        text: { en: 'OSS 1 served OST0 and OST1. The data is not lost: those OSTs live on RAID-protected, dual-ported storage in shared enclosure A. (A failed drive would be rebuilt by that RAID locally; Lustre itself would not even see it.)', zh: 'OSS 1 原本服务 OST0 和 OST1。数据并未丢失：这些 OST 位于共享机柜 A 中受 RAID 保护的双端口存储上。（若只是一块硬盘故障，由该 RAID 在本地重建即可；Lustre 本身甚至感知不到。）' } },
      { title: { en: 'Its partner mounts the OSTs', zh: '伙伴服务器挂载这些 OST' }, token: P('oss2'), hl: [P('oss2'), P('o2a'), P('encA')],
        text: { en: 'OSS 2, its failover partner, mounts OST0 and OST1 from the shared enclosure. Pairs need shared enclosures and fencing so the two servers never write at once.', zh: 'OSS 2 作为故障切换伙伴，从共享机柜中挂载 OST0 和 OST1。服务器对需要共享机柜和隔离（fencing）机制，确保两台服务器绝不同时写入。' } },
      { title: { en: 'Clients reconnect and replay', zh: '客户端重连并重放' }, token: P('c1'), hl: [P('c1'), P('ec1'), P('fab'), P('eo2'), P('oss2')],
        text: { en: 'Clients reconnect and replay requests that were not yet committed. I/O to those OSTs pauses for the recovery window. Protection is per server pair — not cross-server erasure coding as in shared-nothing clusters.', zh: '客户端重新连接，并重放尚未提交的请求。恢复窗口期间，对这些 OST 的 I/O 暂停。保护是按服务器对进行的——而不是像无共享集群那样跨服务器做纠删码。' } },
      { title: { en: 'The weakest link is the client', zh: '最薄弱的环节是客户端' }, token: P('c3'), fail: [P('c3')],
        text: { en: 'If a client misses a lock callback before its timer expires, the server <strong>evicts</strong> it: dirty data in its cache is lost and applications see I/O errors — a frequent operational complaint. An MDS failure is wider still: namespace operations stall cluster-wide until a standby takes over.', zh: '如果客户端在计时器到期前未响应锁回调，服务器会将其<strong>驱逐</strong>：其缓存中的脏数据丢失，应用会看到 I/O 错误——这是运维中常见的抱怨。MDS 故障的影响更大：在备用节点接管之前，全集群的命名空间操作都会停滞。' } },
    ] },
  ];

  const stripeKinds = ['compute', 'media', 'memory', 'client'];
  let stripeInner = Svg.text(20, 12, { en: 'One 8 MiB file · stripe size 1 MiB · stripe count 4', zh: '一个 8 MiB 文件 · 条带大小 1 MiB · 条带数 4' }, 'note', 'start');
  for (let i = 0; i < 8; i++) stripeInner += Svg.edge(`${SID}-s-e${i}`, [[70 + i * 70, 64], [100 + (i % 4) * 150, 130]]);
  for (let i = 0; i < 8; i++) stripeInner += Svg.box(`${SID}-s-u${i}`, 40 + i * 70, 30, 60, 34, String(i), { kind: stripeKinds[i % 4] });
  for (let j = 0; j < 4; j++) stripeInner += Svg.box(`${SID}-s-ost${j}`, 40 + j * 150, 130, 120, 46, 'OST' + j, { kind: stripeKinds[j], sub: { en: `stripes ${j} and ${j + 4}`, zh: `条带 ${j} 和 ${j + 4}` } });
  const stripeSvg = Svg.wrap(640, 186, stripeInner);

  function pfsHTML() {
    return TB(
      `<p>A parallel file system splits “where is it?” from “give me the bytes.” A small ${G('arch2_mds', 'metadata tier (MDS)')} answers once per file with a <em>layout</em>; each client then moves the file’s pieces directly to and from many ${G('arch2_oss', 'data servers (OSS)')} at once. HPC built them in the late 1990s, when simulations on thousands of nodes dumped memory simultaneously and overwhelmed NFS’s single head (IBM’s GPFS shipped in 1998; Lustre began at Carnegie Mellon in 1999). Lustre is the reference design and runs on more than 60% of the Top500; DDN sells it as EXAScaler, IBM sells GPFS as Storage Scale, and BeeGFS and WEKA are the other common names.</p>`,
      `<p>并行文件系统把“数据在哪里？”与“把字节给我”拆分开来。规模较小的${G('arch2_mds', '元数据层（MDS）')}对每个文件只应答一次，返回一份<em>布局</em>；之后每个客户端直接与众多${G('arch2_oss', '数据服务器（OSS）')}同时传输文件的各个分块。它们由 HPC 在 1990 年代末打造：当时运行在数千个节点上的仿真会同时转储内存，压垮了 NFS 的单一机头（IBM 的 GPFS 于 1998 年发布；Lustre 于 1999 年起步于卡内基梅隆大学）。Lustre 是参考设计，运行在 Top500 中超过 60% 的系统上；DDN 以 EXAScaler 之名销售它，IBM 以 Storage Scale 之名销售 GPFS，BeeGFS 和 WEKA 是另外两个常见名字。</p>`) +
      `<div id="${SID}-wt-pfs"></div>` +
      TB(`<p>The layout is ${G('arch2_stripe', 'striping')}: chunks of the stripe size dealt round-robin across stripe-count targets, set per file or directory. Stripe unit = offset ÷ stripe size; target = unit mod stripe count.</p>`,
        `<p>布局的核心是${G('arch2_stripe', '条带化')}：按条带大小切分的分块，以轮询方式分发到“条带数”个目标上，可按文件或目录设置。条带单元 = 偏移 ÷ 条带大小；目标 = 条带单元 mod 条带数。</p>`) +
      UI.figure(stripeSvg, { en: 'Striping, redrawn from atlas Ch 17: the client computes which OST holds any byte without asking a server.', zh: '条带化（据图谱第 17 章重绘）：客户端无需询问服务器即可算出任意字节位于哪个 OST。' }) +
      UI.callout('bridge',
        `<p>Striping is <strong>memory channel interleaving</strong>: consecutive lines spread across channels so one stream uses all of them. The failure modes match — interleave too finely and every access touches every bank; let an access stride align with the pattern and all clients hammer one OST, the “partition camping” GPU programmers know. The MDS is the tag lookup before the data access, a cached layout is a TLB entry, and a lock callback is a TLB shootdown.</p>`,
        `<p>条带化就是<strong>内存通道交织</strong>：连续的缓存行分散到各个通道上，使一个数据流能用满所有通道。失效模式也一样——交织粒度太细，每次访问都会触及所有 bank；访问步长若与交织模式对齐，所有客户端就会集中冲击同一个 OST，也就是 GPU 程序员熟知的“分区驻留（partition camping）”。MDS 相当于数据访问之前的标签查找，缓存的布局就是 TLB 表项，锁回调就是一次 TLB 击落（shootdown）。</p>`) +
      `<h3>${T('Why AI inherited them — with their pain points', 'AI 为何继承了它们——连同其痛点')}</h3>` +
      TB(`<p>Early AI training looked like HPC — synchronous jobs, giant checkpoints, InfiniBand, lab-trained buyers — so GPU clusters inherited parallel file systems and the clouds followed: AWS launched FSx for Lustre in 2018, Google’s Managed Lustre runs DDN EXAScaler, and Azure Managed Lustre entered MLPerf Storage in 2026. AI also brought what HPC tolerated badly:</p>
<ul><li><strong>Metadata.</strong> One MDT serializes its namespace slice; spreading it (DNE) helps only if the workload spreads too.</li>
<li><strong>Small files.</strong> Billions of ~100 KB samples turn a bandwidth problem into an operations-per-second problem (try “Small-file storm” above).</li>
<li><strong>Client software.</strong> The Lustre client left mainline Linux in 2018, so every kernel update waits for a matching client build; a 2025 effort aims to upstream it again. ${G('arch2_evict', 'Client evictions')} cost GPU time.</li>
<li><strong>Tenancy.</strong> A kernel module on thousands of GPU nodes is a security and change-control burden neoclouds dislike; multi-tenancy came late (Lustre 2.17, December 2025, headlined dynamic nodemaps).</li></ul>`,
      `<p>早期的 AI 训练看起来与 HPC 很像——同步作业、巨型检查点、InfiniBand、在实验室环境中成长的买家——因此 GPU 集群继承了并行文件系统，云厂商也随之跟进：AWS 于 2018 年推出 FSx for Lustre，Google 的 Managed Lustre 运行的是 DDN EXAScaler，Azure Managed Lustre 则于 2026 年参加了 MLPerf Storage。AI 也带来了 HPC 难以很好应对的东西：</p>
<ul><li><strong>元数据。</strong>一个 MDT 会把其命名空间分片上的操作串行化；把命名空间分散开（DNE）只有在负载本身也分散时才有用。</li>
<li><strong>小文件。</strong>数十亿个约 100 KB 的样本，把带宽问题变成了每秒操作数问题（可试试上方的“小文件风暴”）。</li>
<li><strong>客户端软件。</strong>Lustre 客户端于 2018 年被移出 Linux 主线，此后每次内核更新都要等待匹配的客户端版本；2025 年有一项工作旨在将其重新合入上游。${G('arch2_evict', '客户端驱逐')}会浪费 GPU 时间。</li>
<li><strong>多租户。</strong>在数千个 GPU 节点上部署内核模块，是新兴 GPU 云（neocloud）所厌恶的安全与变更管控负担；多租户能力来得较晚（2025 年 12 月的 Lustre 2.17 才以动态 nodemap 为主打特性）。</li></ul>`) +
      UI.table([{ en: 'System', zh: '系统' }, { en: 'Where metadata lives', zh: '元数据放在哪里' }, { en: 'Client / data path', zh: '客户端 / 数据路径' }, { en: 'Notes', zh: '备注' }], [
        ['Lustre / DDN EXAScaler', T('MDS/MDT, scaled out with DNE', 'MDS/MDT，通过 DNE 扩展'), T('Kernel client, LNet RDMA', '内核客户端，LNet RDMA'), T('RAID under OSTs plus failover pairs; Google Cloud Managed Lustre runs EXAScaler; EXAScaler 7 is due on qualified third-party servers in 1H 2027', 'OST 底层 RAID 加故障切换对；Google Cloud Managed Lustre 运行的是 EXAScaler；EXAScaler 7 计划 2027 年上半年支持经认证的第三方服务器')],
        ['IBM Storage Scale (GPFS)', T('Distributed: any node can manage metadata, token-based locking', '分布式：任意节点均可管理元数据，基于令牌（token）加锁'), T('Kernel client; shared-disk (NSD) or shared-nothing', '内核客户端；共享磁盘（NSD）或无共享'), T('NVIDIA-certified “AI Data Platform” (6.0.1, June 2026)', '获 NVIDIA 认证的“AI Data Platform”（6.0.1，2026 年 6 月）')],
        ['BeeGFS (ThinkParQ)', T('Separate metadata services, namespace split by directory', '独立的元数据服务，命名空间按目录切分'), T('Kernel client', '内核客户端'), T('Buddy mirroring; v8.2 (Nov 2025) added background rebalancing', '伙伴镜像；v8.2（2025 年 11 月）新增后台再均衡')],
        ['WEKA NeuralMesh', T('Sharded into “buckets” across all nodes; no dedicated MDS', '分片为“桶”分布在所有节点上；没有专用 MDS'), T('Proprietary client: user-space DPDK data path plus a kernel driver', '专有客户端：用户态 DPDK 数据路径加内核驱动'), T('Distributed erasure coding', '分布式纠删码')],
        ['Hammerspace', T('Anvil metadata servers', 'Anvil 元数据服务器'), T('pNFS Flex Files, stock Linux client', 'pNFS Flex Files，Linux 标准客户端'), T('Parallel NFS co-developed for Meta’s GenAI clusters', '为 Meta 的 GenAI 集群共同开发的 Parallel NFS')],
        ['Everpure FlashBlade//EXA', T('Purity//FB metadata core on DirectFlash blades', '运行在 DirectFlash 刀片上的 Purity//FB 元数据核心'), T('pNFS: metadata over NFSv4.1/TCP, data over NFSv3/RDMA to third-party Linux data nodes; stock client', 'pNFS：元数据走 NFSv4.1/TCP，数据经 NFSv3/RDMA 直达第三方 Linux 数据节点；标准客户端'), T('GA June 2025; data-node protection not yet publicly documented', '2025 年 6 月正式发布；数据节点的保护机制尚未公开记录')],
      ]) +
      UI.callout('why',
        `<p><strong>FlashBlade//EXA is architecturally a parallel file system, not DASE.</strong> The metadata core plays the MDS role, data nodes play the OSS role, and clients move bytes directly to data nodes with the stock ${G('arch2_pnfs', 'pNFS')} client — no kernel module. In MLPerf Storage v3.0 (September 2026, peer-reviewed) 30 EXA data nodes posted the top checkpoint write, 877.5 GiB/s, versus Azure Managed Lustre’s 642.2 GiB/s from 128 clients on a different configuration — in a thin field: VAST has never submitted, and WEKA and DDN skipped v3.0. Open item: NVIDIA lists EXA at Foundation level only, for up to 256 GPUs (December 2026); FlashBlade//S500 holds the Enterprise, NCP and DGX SuperPOD badges.</p><p><strong>Steelman the incumbents:</strong> Lustre and Storage Scale give coherent shared-file writes that NFS lacks, decades of exascale references and, for Lustre, an open-source licence; WEKA sidesteps the MDS by sharding metadata across every node. Whether a buyer weighs client management and metadata pain over shared-file semantics decides the deal.</p>`,
        `<p><strong>FlashBlade//EXA 在架构上是并行文件系统，而非 DASE。</strong>元数据核心扮演 MDS 的角色，数据节点扮演 OSS 的角色，客户端用标准的 ${G('arch2_pnfs', 'pNFS')} 客户端直接与数据节点传输字节——无需内核模块。在 MLPerf Storage v3.0（2026 年 9 月，经同行评审）中，30 个 EXA 数据节点取得了最高的检查点写入成绩 877.5 GiB/s，而 Azure Managed Lustre 以 128 个客户端、在不同配置下取得 642.2 GiB/s——但参赛者寥寥：VAST 从未提交过成绩，WEKA 和 DDN 也未参加 v3.0。待解事项：NVIDIA 仅把 EXA 列在 Foundation 级别，适用于最多 256 个 GPU（2026 年 12 月）；Enterprise、NCP 和 DGX SuperPOD 认证由 FlashBlade//S500 持有。</p><p><strong>为传统厂商构建最强版本论证（steelman）：</strong>Lustre 和 Storage Scale 提供 NFS 所缺乏的共享文件一致性写入，拥有数十年的百亿亿次（exascale）级参考案例，Lustre 还有开源许可证；WEKA 则通过把元数据分片到每个节点上绕开了 MDS。买家更看重客户端管理和元数据之痛，还是共享文件语义，决定了交易的走向。</p>`) +
      UI.callout('caution',
        `<p>Don’t say “Lustre is legacy” — it runs most of the largest systems and three hyperscalers sell it as a managed service. Don’t say “pNFS is Lustre with NFS” — it drops the kernel module but also Lustre’s coherent shared-file locking. And “wider striping is always faster” is wrong: it multiplies locks and makes the slowest OST everyone’s problem.</p>`,
        `<p>不要说“Lustre 已经过时”——最大的那些系统大多在运行它，三家超大规模云厂商都在把它作为托管服务出售。不要说“pNFS 就是 NFS 版的 Lustre”——它去掉了内核模块，但也去掉了 Lustre 的共享文件一致性锁。“条带越宽越快”也是错的：它会让锁成倍增加，并让最慢的 OST 成为所有人的问题。</p>`);
  }

  // ====================================================================== 2. OBJECT STORAGE
  const O = id => `${SID}-o-${id}`;
  const DATA = [O('d1'), O('d2'), O('d3'), O('d4'), O('d5'), O('d6')];
  const dn = (n, x, lab, sub) => Svg.box(O('d' + n), x, 314, 86, 46, lab, { kind: 'media', sub });
  const dataSub = { en: 'data', zh: '数据' }, paritySub = { en: 'parity', zh: '校验' };
  const objSvg = Svg.wrap(640, 380,
    Svg.box(O('cli'), 230, 10, 180, 46, { en: 'S3 client', zh: 'S3 客户端' }, { kind: 'client', sub: { en: 'data loader, app, backup', zh: '数据加载器、应用、备份' } }) +
    Svg.edge(O('elb'), [[320, 56], [320, 80]], { arrow: 'both' }) +
    Svg.box(O('lb'), 230, 80, 180, 34, { en: 'Load balancer', zh: '负载均衡器' }, { kind: 'net' }) +
    Svg.edge(O('eg1'), [[270, 114], [120, 140]], { arrow: 'both' }) +
    Svg.edge(O('eg2'), [[320, 114], [320, 140]], { arrow: 'both' }) +
    Svg.edge(O('eg3'), [[370, 114], [520, 140]], { arrow: 'both' }) +
    Svg.box(O('gw1'), 30, 140, 180, 50, { en: 'S3 gateway 1', zh: 'S3 网关 1' }, { kind: 'compute', sub: { en: 'stateless: auth, EC', zh: '无状态：鉴权、纠删编码' } }) +
    Svg.box(O('gw2'), 230, 140, 180, 50, { en: 'S3 gateway 2', zh: 'S3 网关 2' }, { kind: 'compute', sub: { en: 'stateless: auth, EC', zh: '无状态：鉴权、纠删编码' } }) +
    Svg.box(O('gw3'), 430, 140, 180, 50, { en: 'S3 gateway 3', zh: 'S3 网关 3' }, { kind: 'compute', sub: { en: 'stateless: auth, EC', zh: '无状态：鉴权、纠删编码' } }) +
    Svg.edge(O('eidx'), [[250, 190], [200, 218]], { arrow: 'both', label: { en: 'lookup / commit', zh: '查找 / 提交' }, lx: 150, ly: 204 }) +
    Svg.box(O('idx'), 30, 218, 240, 56, { en: 'Metadata index', zh: '元数据索引' }, { kind: 'memory', sub: { en: 'sharded, replicated; key → fragments', zh: '分片、多副本：键 → 分片位置' } }) +
    Svg.edge(O('edata'), [[300, 190], [300, 290]], { label: { en: 'fragments', zh: '分片' }, lx: 346, ly: 246 }) +
    Svg.box(O('bg'), 390, 218, 220, 56, { en: 'Background services', zh: '后台服务' }, { kind: 'net', sub: { en: 'scrub · rebuild · lifecycle · GC', zh: '巡检 · 重建 · 生命周期 · 垃圾回收' } }) +
    Svg.group(20, 290, 600, 80, { en: '12 data nodes in separate failure domains, one fragment each (8 data + 4 parity)', zh: '12 个数据节点分属不同故障域，每个存一个分片（8 数据 + 4 校验）' }) +
    dn(1, 30, { en: 'Nodes 1–2', zh: '节点 1–2' }, dataSub) + dn(2, 130, { en: 'Nodes 3–4', zh: '节点 3–4' }, dataSub) +
    dn(3, 230, { en: 'Nodes 5–6', zh: '节点 5–6' }, dataSub) + dn(4, 330, { en: 'Nodes 7–8', zh: '节点 7–8' }, dataSub) +
    dn(5, 430, { en: 'Nodes 9–10', zh: '节点 9–10' }, paritySub) + dn(6, 530, { en: 'Nodes 11–12', zh: '节点 11–12' }, paritySub)
  );

  const objModes = [
    { key: 'put', label: { en: 'PUT', zh: 'PUT（写入）' }, steps: [
      { title: { en: 'Client sends a PUT', zh: '客户端发出 PUT' }, token: O('cli'), hl: [O('cli')],
        text: { en: 'A pipeline writes bucket/key with a 64 MB body over HTTPS. The object is written whole and is immutable — no in-place updates, no rename. That simplicity is what lets object stores reach hundreds of trillions of objects.', zh: '某条数据管道经 HTTPS 写入 bucket/key，主体为 64 MB。对象整体写入且不可变——不能原地更新，也不能重命名。正是这种简单性，让对象存储能达到数百万亿个对象的规模。' } },
      { title: { en: 'Any gateway can take it', zh: '任一网关均可接收' }, token: O('gw2'), hl: [O('elb'), O('lb'), O('eg1'), O('eg2'), O('eg3'), O('gw2')],
        text: { en: 'The load balancer picks any healthy gateway — gateways hold no durable state, so they scale with request rate. The gateway checks the SigV4 signature and bucket policy, then asks the index where the object should go. (MinIO skips the database: it hashes the key to pick an erasure set of 2–16 drives.)', zh: '负载均衡器任选一个健康的网关——网关不保存持久状态，因此随请求速率扩展。网关校验 SigV4 签名和桶策略，再向索引询问对象应放在哪里。（MinIO 则不用数据库：它对键做哈希，选出一个由 2–16 块硬盘组成的纠删集。）' } },
      { title: { en: 'Erasure-code and spread the fragments', zh: '纠删编码并分散分片' }, token: O('d3'), hl: [O('edata')].concat(DATA),
        text: { en: '<p>The gateway cuts 64 MB into 8 data + 4 parity fragments of 8 MB and streams one to each failure domain, waiting for a write quorum.</p><p>Worked example: 96 MB lands on disk (1.5×), and the gateway NIC carries 64 MB in plus 96 MB out — 2.5× the client’s bandwidth.</p>', zh: '<p>网关把 64 MB 切成 8 个数据分片和 4 个校验分片（每片 8 MB），分别发往不同故障域，等待写入法定数达成。</p><p>算例：磁盘上落下 96 MB（1.5 倍），网关网卡要承载 64 MB 入流量加 96 MB 出流量——相当于客户端带宽的 2.5 倍。</p>' } },
      { title: { en: 'Commit to the index — now it is visible', zh: '提交到索引——此刻才可见' }, token: O('idx'), hl: [O('eidx'), O('idx')],
        text: { en: 'The gateway conditionally commits the new version and its fragment map on an index quorum. Data becomes durable first and visible second: the commit is the single point where the new version appears to every reader — which is how S3 has been strongly consistent since December 2020.', zh: '网关在索引法定数上条件提交新版本及其分片映射。数据先变得持久，再变得可见：提交是新版本对所有读者可见的唯一时点——S3 自 2020 年 12 月起实现强一致性，靠的正是这一点。' } },
      { title: { en: '200 OK — and the small-object trap', zh: '200 OK——以及小对象陷阱' }, token: O('cli'), hl: [O('cli'), O('bg')],
        text: { en: '<p>The client gets an ETag; scrubbing, rebalancing, lifecycle and garbage collection run later in the background.</p><p>A 4 KB object under the same 8+4 code makes 512 B fragments, each padded to a 4 KiB sector: 48 KiB on disk (12×) and 12 drive writes. So systems inline small objects (MinIO, Cloudian) or mirror first and erasure-code later (Dell ObjectScale converts full 128 MB chunks to 12+4).</p>', zh: '<p>客户端收到 ETag；巡检、再均衡、生命周期和垃圾回收随后在后台运行。</p><p>同样的 8+4 编码下，一个 4 KB 对象会产生 512 B 的分片，每个都被填充到 4 KiB 扇区：磁盘上占用 48 KiB（12 倍），并需要 12 次硬盘写入。因此各系统要么把小对象内联存储（MinIO、Cloudian），要么先镜像、后纠删编码（Dell ObjectScale 在 128 MB 块写满后再转换为 12+4）。</p>' } },
    ] },
    { key: 'get', label: { en: 'GET', zh: 'GET（读取）' }, steps: [
      { title: { en: 'GET, optionally a byte range', zh: 'GET，可指定字节范围' }, token: O('gw2'), hl: [O('cli'), O('elb'), O('lb'), O('eg2'), O('gw2')],
        text: { en: 'Large objects can be pulled as parallel range GETs. The gateway verifies the signature and policy first.', zh: '大对象可以拆成多个并行的范围 GET 来拉取。网关先校验签名和策略。' } },
      { title: { en: 'Find the latest version', zh: '查找最新版本' }, token: O('idx'), hl: [O('eidx'), O('idx')],
        text: { en: 'If the location is not cached (or is stale), the gateway reads the latest committed version, ETag and fragment map from the index shard. The index is a page table and the gateway cache its TLB: data can live anywhere, but a miss costs a walk.', zh: '如果位置信息没有缓存（或已过期），网关从索引分片读取最新已提交版本、ETag 和分片映射。索引相当于页表，网关缓存相当于它的 TLB：数据可以放在任何地方，但一次未命中就要付出一次页表遍历的代价。' } },
      { title: { en: 'Ask nine, use the first eight', zh: '请求九个，取最先到的八个' }, token: O('d2'), hl: [O('edata'), O('d1'), O('d2'), O('d3'), O('d4'), O('d5')],
        text: { en: '<p>A GET waits for the slowest of its fragment reads, so the tail comes from the wide stripe, not the average drive. Hedged reads fix it.</p><p>Worked example: if each node stalls 1% of the time, waiting on 8 specific fragments stalls 7.7% of GETs; asking 9 and using the first 8 stalls only 0.34%. 12% more reads buys a ~20× better tail.</p>', zh: '<p>一次 GET 要等待最慢的那个分片读取，因此尾延迟来自宽条带，而非一般硬盘。对冲读取可以解决这一点。</p><p>算例：若每个节点有 1% 的时间卡顿，等待 8 个指定分片会使 7.7% 的 GET 卡顿；请求 9 个、取最先到的 8 个，卡顿比例仅为 0.34%。多花 12% 的读取，换来约 20 倍的尾延迟改善。</p>' } },
      { title: { en: 'Return the bytes', zh: '返回数据' }, token: O('cli'), hl: [O('cli'), O('elb'), O('eg2'), O('gw2')],
        text: { en: 'The gateway decodes only if a data fragment is missing, verifies checksums and returns 200 (or 206 for a range). Bandwidth scales with nodes; the fixed cost per request does not shrink — which is why small objects hurt.', zh: '只有在缺少数据分片时网关才需解码；它校验校验和后返回 200（范围请求返回 206）。带宽随节点扩展，但每个请求的固定开销不会缩小——这正是小对象伤性能的原因。' } },
    ] },
    { key: 'list', label: { en: 'LIST a billion keys', zh: '列出十亿个键' }, steps: [
      { title: { en: 'LIST is a range scan…', zh: 'LIST 是一次范围扫描……' }, token: O('idx'), hl: [O('gw2'), O('eidx'), O('idx')],
        text: { en: 'The index is sorted by bucket + key + version, so listing a prefix is a range scan over a few shards. Index size grows with object count, not bytes: at an illustrative ~500 bytes per record and 3 replicas, 100 billion objects need ~150 TB of index flash.', zh: '索引按“桶 + 键 + 版本”排序，因此列出某个前缀就是在少数几个分片上做范围扫描。索引大小随对象数量而非字节数增长：按每条记录约 500 字节（示意）、3 个副本计算，1000 亿个对象需要约 150 TB 的索引闪存。' } },
      { title: { en: '…unless there is no index', zh: '……除非根本没有索引' }, token: O('d4'), hl: [O('edata')].concat(DATA), dim: [O('idx')],
        text: { en: 'A hash-placed store such as MinIO is a set-associative cache: address bits pick the set, no table needed — but a cache cannot be enumerated in address order. LIST must query every erasure set and merge-sort the replies. Write scaling is excellent; listing is a cluster-wide fan-out.', zh: 'MinIO 这类哈希放置的存储相当于组相联缓存：由地址位选出组，不需要任何表——但缓存无法按地址顺序枚举。LIST 必须查询每一个纠删集，并对返回结果做归并排序。写入扩展性极好，列举则是一次全集群范围的扇出查询。' } },
      { title: { en: 'How long does a huge LIST take?', zh: '超大规模 LIST 要多久？' }, token: O('cli'), hl: [O('cli'), O('idx')],
        text: { en: 'Pure Storage listed a 67-billion-object FlashBlade bucket in ~43 hours with a parallel Go client — about 433,000 keys/s. A single thread at 20 ms per 1,000-key page would need ~15.5 days. Client parallelism matters as much as the index.', zh: 'Pure Storage 使用一个并行 Go 客户端，在约 43 小时内列出了一个含 670 亿个对象的 FlashBlade 桶——约每秒 433,000 个键。若单线程以每页 1,000 个键、每页 20 ms 的速度执行，则需要约 15.5 天。客户端并行度与索引同样重要。' } },
      { title: { en: 'Hot shards', zh: '热点分片' }, token: O('idx'), fail: [O('idx')],
        text: { en: 'Sequential keys such as timestamps pile onto one index range. Ceph reshards a bucket index above 100,000 objects per shard and briefly blocks that bucket’s writes while it does.', zh: '时间戳之类的顺序键会集中堆积到同一个索引范围。Ceph 在每个分片超过 100,000 个对象时对桶索引重分片，并在此期间短暂阻塞该桶的写入。' } },
    ] },
    { key: 'fail', label: { en: 'Node or index fails', zh: '节点或索引故障' }, fail: true, failIds: [O('d3')], steps: [
      { title: { en: 'A data node dies', zh: '一个数据节点宕机' }, hl: [],
        text: { en: 'Nodes 5–6 drop out. With 8+4 coding any 8 of the 12 fragments rebuild the object, so GETs keep working: they read other fragments and decode on the fly.', zh: '节点 5–6 掉线。在 8+4 编码下，12 个分片中任意 8 个即可恢复对象，因此 GET 照常工作：读取其他分片并即时解码。' } },
      { title: { en: 'Rebuild wide and in parallel', zh: '大范围并行重建' }, token: O('d5'), hl: [O('d1'), O('d2'), O('d4'), O('d5'), O('d6'), O('bg')],
        text: { en: 'Background services rebuild the lost fragments from k survivors onto many drives at once. Rebuild traffic is roughly k × the lost data — routine, but it competes with clients.', zh: '后台服务从 k 个幸存分片重建丢失的分片，同时写到许多硬盘上。重建流量约为丢失数据的 k 倍——这是例行事件，但会与客户端争抢资源。' } },
      { title: { en: 'The outage that matters: index quorum', zh: '真正要紧的故障：索引法定数' }, fail: [O('idx')],
        text: { en: 'Data-node failures are routine. Lose quorum on an index shard and its keys become unwritable even though every fragment is intact. A network partition does the same to the minority side — quorum is what prevents split brain.', zh: '数据节点故障是例行事件。一旦某个索引分片失去法定数，即使所有分片完好，其中的键也无法写入。网络分区对少数派一侧的影响相同——法定数机制正是为了防止脑裂。' } },
      { title: { en: 'Losing a whole site', zh: '整个站点丢失' }, hl: [O('bg')],
        text: { en: 'With geo-dispersed 6+3 across three sites, a site loss leaves zero margin, and rebuilding the 5 PB it held means reading 10 PB over the WAN — about 9.3 days at 100 Gb/s. Replication between sites rebuilds faster but stores more raw capacity (see the chart below).', zh: '采用跨三个站点的 6+3 地理分散纠删码时，丢失一个站点后就没有任何余量，而重建该站点上的 5 PB 数据需要经广域网读取 10 PB——按 100 Gb/s 计算约需 9.3 天。站点间复制重建更快，但需要更多原始容量（见下图）。' } },
    ] },
  ];

  function objectHTML() {
    return TB(
      `<p>An object store keeps whole, immutable objects in a flat namespace — a bucket plus a key, no directory tree to lock — reached over HTTP with the S3 API, which has become the default interface for AI data lakes, datasets, checkpoints and RAG corpora. Behind the API sit three planes that scale independently: stateless <strong>gateways</strong> (request rate), an ${G('arch2_index', 'index')} (object count and LIST) and <strong>data nodes</strong> holding ${G('arch2_ec', 'erasure-coded')} fragments (capacity and bandwidth). AWS S3, which turned 20 in 2026, holds more than 500 trillion objects and serves over 200 million requests a second.</p>`,
      `<p>对象存储在扁平命名空间中保存整体、不可变的对象——只有桶加键，没有需要加锁的目录树——通过 HTTP 以 S3 API 访问；S3 已成为 AI 数据湖、数据集、检查点和 RAG 语料的默认接口。API 背后是三个各自独立扩展的平面：无状态的<strong>网关</strong>（随请求速率扩展）、${G('arch2_index', '索引')}（随对象数量和 LIST 扩展），以及保存${G('arch2_ec', '纠删码')}分片的<strong>数据节点</strong>（随容量和带宽扩展）。2026 年满 20 周年的 AWS S3 保存着超过 500 万亿个对象，每秒处理超过 2 亿次请求。</p>`) +
      `<div id="${SID}-wt-obj"></div>` +
      UI.callout('bridge',
        `<p>The index is a <strong>page table</strong> and the gateway cache its TLB. Hash placement (MinIO, Scality RING, Ceph CRUSH) is a <strong>set-associative cache</strong> — no table, but no ordered enumeration either. Erasure coding across nodes is <strong>chipkill</strong> one level up: server ECC spreads a codeword across DRAM chips; object stores spread a stripe across nodes, racks or sites. Wider spread means cheaper protection and dearer reconstruction; ${G('arch2_hedged', 'hedged reads')} are how you pay for the tail.</p>`,
        `<p>索引就是<strong>页表</strong>，网关缓存就是它的 TLB。哈希放置（MinIO、Scality RING、Ceph CRUSH）则是<strong>组相联缓存</strong>——不需要表，但也无法按序枚举。跨节点的纠删码是更高一层的 <strong>chipkill</strong>：服务器 ECC 把一个码字分散到多颗 DRAM 芯片上，对象存储则把一个条带分散到多个节点、机架或站点上。分散越广，保护越便宜、重建越昂贵；${G('arch2_hedged', '对冲读取')}则是为尾延迟买单的方式。</p>`) +
      UI.table([{ en: 'System', zh: '系统' }, { en: 'Where the index lives', zh: '索引放在哪里' }, { en: 'Protection', zh: '保护方式' }, { en: 'Public data point', zh: '公开数据点' }], [
        ['AWS S3', T('Not published (ShardStore engine on storage nodes, ~40,000 lines of Rust)', '未公开（存储节点上运行 ShardStore 引擎，约 40,000 行 Rust）'), T('At least 3 Availability Zones; designed for 11 nines', '至少 3 个可用区；按 11 个 9 设计'), T('>500 T objects, >200 M requests/s (Mar 2026)', '>500 万亿个对象，>2 亿次请求/秒（2026 年 3 月）')],
        ['MinIO AIStor', T('None: the key’s hash picks a 2–16-drive erasure set; metadata sits beside the data', '没有：用键的哈希选出 2–16 块硬盘组成的纠删集；元数据与数据存放在一起'), T('EC per erasure set; objects under ~128 KiB inlined', '按纠删集做 EC；约 128 KiB 以下对象内联'), T('325 GiB/s GET from 32 nodes', '32 个节点 325 GiB/s GET') + UI.claim('vendor')],
        ['Cloudian HyperStore', T('Cassandra; small objects inline', 'Cassandra；小对象内联'), T('Replication or EC per policy', '按策略选择复制或 EC'), T('~200 GiB/s from 6 flash nodes', '6 个闪存节点约 200 GiB/s') + UI.claim('vendor')],
        ['Ceph RGW', T('Bucket index in RocksDB omap; resharded above 100,000 objects per shard', '桶索引存于 RocksDB omap；每个分片超过 100,000 个对象时重分片'), T('Replicated or EC pools', '复制池或 EC 池'), T('Open source; IBM and Red Hat distributions', '开源；有 IBM 和 Red Hat 发行版')],
        ['Scality RING', T('Chord-style key ring', 'Chord 式键环'), T('Replication or EC', '复制或 EC'), T('RING XP all-flash: microsecond-level 4 KB latency', 'RING XP 全闪存：微秒级 4 KB 延迟') + UI.claim('vendor')],
        ['NetApp StorageGRID', T('Cassandra, three copies per site', 'Cassandra，每站点三份副本'), T('ILM rules; 6+3 across 3 sites (advised below 100 ms between sites)', 'ILM 规则；跨 3 个站点 6+3（建议站点间延迟低于 100 ms）'), T('Smallest node caps a site’s metadata capacity', '最小节点决定站点元数据容量上限')],
        ['Dell ObjectScale', T('Chunk-based store', '基于块（chunk）的存储'), T('Triple-mirror until a 128 MB chunk fills, then 12+4 or 10+2', '先三副本镜像，128 MB 块写满后转为 12+4 或 10+2'), T('XF960 all-flash appliance positioned for AI', 'XF960 全闪存一体机，定位于 AI')],
        ['Everpure FlashBlade', T('Distributed key-value database across blades, shared with NFS/SMB', '横跨各刀片的分布式键值数据库，与 NFS/SMB 共享'), T('NVRAM write staging, then wide N+2 EC across blades', '先写入 NVRAM 暂存，再跨刀片做宽 N+2 EC'), T('>3 trillion objects on one //E', '单台 //E 超过 3 万亿个对象') + UI.claim('company')],
      ]) +
      `<h3>${T('Erasure coding across sites: the capacity lever', '跨站点纠删码：容量杠杆')}</h3>` +
      Charts.bar({
        horizontal: true, labelWidth: 210, max: 40,
        title: { en: 'Raw capacity needed for 10 PB usable (atlas Ch 18 worked example)', zh: '10 PB 可用容量所需的原始容量（图谱第 18 章算例）' },
        categories: [{ en: 'A. 3 copies, 3 sites', zh: 'A. 三副本，3 个站点' }, { en: 'B. 12+4 per site, 2 sites', zh: 'B. 每站点 12+4，2 个站点' }, { en: 'C. 6+3 across 3 sites', zh: 'C. 6+3 跨 3 个站点' }],
        series: [{ name: { en: 'Raw PB', zh: '原始 PB' }, values: [30, 26.7, 15], color: 'var(--accent)' }],
        fmt: v => Fmt.num(v, v % 1 ? 1 : 0) + ' PB',
      }) +
      TB(`<p>Geo-dispersed 6+3 halves raw capacity against replication, but puts the WAN on every normal GET (at least 3 of 6 data fragments come from remote sites) and on every rebuild — the ~9.3-day site rebuild in the walkthrough. StorageGRID advises against it above 100 ms between sites; AWS spreads S3 Standard across at least three Availability Zones, where metro distances keep the penalty small.</p>`,
        `<p>地理分散的 6+3 比复制节省一半原始容量，但会让每次普通 GET（6 个数据分片中至少 3 个来自远端站点）和每次重建都经过广域网——也就是上文演示中约 9.3 天的站点重建。StorageGRID 不建议在站点间延迟超过 100 ms 时使用；AWS 把 S3 Standard 分布在至少三个可用区，城域距离使代价保持很小。</p>`) +
      `<h3>${T('From “cheap and deep” to fast', '从“便宜大容量”到“高性能”')}</h3>` +
      TB(`<p>HDD-era object stores were built around a disk’s ~100–200 random IOPS: big chunks, metadata on a thin flash slice, tens of milliseconds of latency. Flash removes the IOPS-per-TB constraint, so metadata and small objects share fast media; falling QLC $/TB, S3-native AI pipelines and RDMA into GPU memory make it pay. Every major vendor now markets flash object — MinIO, Cloudian, Scality RING XP, Dell’s all-flash ObjectScale XF960 and FlashBlade — and the battleground has moved to object count, LIST speed and small-object latency. (Vendor figures in the table are not comparable with each other.)</p>`,
        `<p>HDD 时代的对象存储是围绕每块硬盘约 100–200 次随机 IOPS 构建的：大分块、元数据放在薄薄一层闪存上、延迟达数十毫秒。闪存消除了“每 TB IOPS”的约束，使元数据和小对象可以共享高速介质；QLC 每 TB 成本下降、S3 原生的 AI 管道以及直达 GPU 内存的 RDMA，让这一切变得划算。如今每家主要厂商都在推销闪存对象存储——MinIO、Cloudian、Scality RING XP、Dell 全闪存 ObjectScale XF960 以及 FlashBlade——竞争焦点已转向对象数量、LIST 速度和小对象延迟。（表中厂商数据彼此不可比。）</p>`) +
      UI.callout('why',
        `<p>Pure Storage built FlashBlade as all-flash object (S3 features from 2017) while object still meant disk archives. Its bet is that object metadata is a database problem, solved in flash and NVRAM and shared with file. Now that rivals are on flash too, the question is whether that metadata engine still differentiates. Steelman for software-defined rivals: cheaper capacity, geo-erasure coding and free choice of servers. Options a strategy team might evaluate, based on public information: publish LIST and small-object benchmarks, and test whether FlashBlade//E with DeepReduce wins capacity deals now lost to Ceph or MinIO on HDD.</p>`,
        `<p>当对象存储还意味着磁盘归档时，Pure Storage 就把 FlashBlade 做成了全闪存对象存储（2017 年起提供 S3 功能）。它押注的是：对象元数据是一个数据库问题，应在闪存和 NVRAM 中解决，并与文件共享。如今对手也都上了闪存，问题变成这一元数据引擎是否仍能形成差异化。为软件定义对手构建最强版本论证：容量更便宜、支持跨地域纠删码、服务器可自由选择。基于公开信息，战略团队可能评估的选项包括：公布 LIST 和小对象基准测试结果，以及检验搭载 DeepReduce 的 FlashBlade//E 能否赢回目前输给 HDD 上的 Ceph 或 MinIO 的容量型交易。</p>`) +
      UI.callout('takeaway',
        `<p>The API is the same everywhere; <strong>the index is the product</strong>. In a deal, ask for objects per bucket, LIST rate, the cost of a small PUT, and what happens when a node — or index quorum — is lost. And never say “object storage is cheap and slow”: it increasingly runs on flash and feeds GPUs.</p>`,
        `<p>API 到处都一样；<strong>索引才是产品本身</strong>。在交易中要问：每个桶的对象数、LIST 速率、一次小 PUT 的成本，以及节点——或索引法定数——丢失时会发生什么。也永远不要说“对象存储又便宜又慢”：它越来越多地运行在闪存上并为 GPU 供数。</p>`);
  }

  // ====================================================================== 3. SDS, HCI, CLOUD BLOCK
  const Q = id => `${SID}-q-${id}`;
  const sdsSvg = Svg.wrap(640, 290,
    Svg.text(110, 14, { en: 'Appliance', zh: '一体机' }, 'title', 'middle') +
    Svg.text(320, 14, { en: 'Software-defined (SDS)', zh: '软件定义存储（SDS）' }, 'title', 'middle') +
    Svg.text(530, 14, { en: 'Hyperconverged (HCI)', zh: '超融合（HCI）' }, 'title', 'middle') +
    Svg.box(Q('app1'), 30, 30, 160, 38, { en: 'App servers', zh: '应用服务器' }, { kind: 'client' }) +
    Svg.edge(Q('n1'), [[110, 68], [110, 104]], { label: 'SAN / NAS', lx: 152, ly: 86 }) +
    Svg.group(20, 104, 180, 132, { en: 'Vendor-built box', zh: '厂商制造的设备' }) +
    Svg.box(Q('ca'), 32, 128, 74, 40, { en: 'Ctrl A', zh: '控制器 A' }, { kind: 'compute' }) +
    Svg.box(Q('cb'), 114, 128, 74, 40, { en: 'Ctrl B', zh: '控制器 B' }, { kind: 'compute' }) +
    Svg.box(Q('med'), 32, 182, 156, 42, { en: 'Vendor-qualified media', zh: '厂商认证的介质' }, { kind: 'media' }) +
    Svg.box(Q('app2'), 240, 30, 160, 38, { en: 'App servers', zh: '应用服务器' }, { kind: 'client' }) +
    Svg.edge(Q('n2'), [[320, 68], [320, 104]], { label: { en: 'Ethernet', zh: '以太网' }, lx: 358, ly: 86 }) +
    Svg.group(230, 104, 180, 132, { en: 'Commodity servers (HCL)', zh: '通用服务器（HCL）' }) +
    Svg.box(Q('s1'), 242, 124, 156, 26, { en: 'Server: SDS + drives', zh: '服务器：SDS + 硬盘' }, { kind: 'compute' }) +
    Svg.box(Q('s2'), 242, 162, 156, 26, { en: 'Server: SDS + drives', zh: '服务器：SDS + 硬盘' }, { kind: 'compute' }) +
    Svg.box(Q('s3'), 242, 200, 156, 26, { en: 'Server: SDS + drives', zh: '服务器：SDS + 硬盘' }, { kind: 'compute' }) +
    Svg.text(530, 56, { en: 'No separate storage tier', zh: '没有独立的存储层' }, 'note', 'middle') +
    Svg.group(440, 104, 180, 132, { en: 'Cluster nodes', zh: '集群节点' }) +
    Svg.box(Q('h1'), 452, 124, 156, 26, { en: 'VMs + storage + drives', zh: '虚拟机 + 存储 + 硬盘' }, { kind: 'memory' }) +
    Svg.box(Q('h2'), 452, 162, 156, 26, { en: 'VMs + storage + drives', zh: '虚拟机 + 存储 + 硬盘' }, { kind: 'memory' }) +
    Svg.box(Q('h3'), 452, 200, 156, 26, { en: 'VMs + storage + drives', zh: '虚拟机 + 存储 + 硬盘' }, { kind: 'memory' }) +
    Svg.text(110, 264, { en: 'One vendor designs, ships\nand supports the whole box', zh: '一家厂商负责设计、\n交付和支持整台设备' }, 'note', 'middle') +
    Svg.text(320, 264, { en: 'Customer picks servers;\nscales node by node', zh: '客户自选服务器；\n逐节点扩展' }, 'note', 'middle') +
    Svg.text(530, 264, { en: 'Compute and capacity scale\ntogether; replicas cross nodes', zh: '计算与容量一起扩展；\n副本写入跨越节点' }, 'note', 'middle')
  );

  function sdsHTML() {
    return TB(
      `<p>The same storage software can be packaged three ways. An <strong>appliance</strong> vendor designs, qualifies, ships and supports the whole box. <strong>Software-defined storage (SDS)</strong> sells the storage OS without the box, to run on commodity servers from a hardware compatibility list (HCL) — Ceph, MinIO, VAST, WEKA. ${G('arch2_hci', 'HCI')} runs it on the same nodes as the VMs (Nutanix, vSAN). And cloud block storage such as AWS EBS is SDS run by a hyperscaler as a service. The lines are blurring: DDN plans to free EXAScaler 7 from its own appliances, and NetApp plans a software-only version of its Novus AI system, both in 1H 2027.</p>`,
      `<p>同一套存储软件可以有三种打包方式。<strong>一体机</strong>厂商负责整台设备的设计、认证、交付和支持。<strong>软件定义存储（SDS）</strong>卖的是不带硬件盒子的存储操作系统，运行在硬件兼容性列表（HCL）所列的通用服务器上——Ceph、MinIO、VAST、WEKA。${G('arch2_hci', 'HCI')} 则把它与虚拟机运行在同一批节点上（Nutanix、vSAN）。而 AWS EBS 之类的云块存储，就是由超大规模云厂商以服务形式运营的 SDS。界线正在模糊：DDN 计划让 EXAScaler 7 不再绑定自家一体机，NetApp 计划为其 Novus AI 系统推出纯软件版本，时间都在 2027 年上半年。</p>`) +
      UI.figure(sdsSvg, { en: 'Three packages for similar software (redrawn from atlas Ch 19): what changes is who supplies the hardware and what must scale together.', zh: '同类软件的三种打包方式（据图谱第 19 章重绘）：变化的是由谁提供硬件，以及哪些资源必须一起扩展。' }) +
      UI.table(['', { en: 'Appliance', zh: '一体机' }, { en: 'SDS on commodity servers', zh: '通用服务器上的 SDS' }, { en: 'HCI', zh: 'HCI' }, { en: 'Cloud block service', zh: '云块存储服务' }], [
        [{ en: 'Strength', zh: '优势' }, T('Predictable latency; one support owner; media co-design', '延迟可预测；单一支持责任方；介质协同设计'), T('Hardware choice; scale-out; no box markup', '硬件可选；横向扩展；无设备溢价'), T('One building block; simple ops for VM estates', '单一构建模块；虚拟机环境运维简单'), T('No hardware; elastic; API-driven', '无需硬件；弹性；API 驱动')],
        [{ en: 'Weakness', zh: '劣势' }, T('Box markup; vendor lock on media', '设备溢价；介质被厂商锁定'), T('Customer owns integration and HCL drift', '客户承担集成和 HCL 漂移'), T('Coupled scaling; rebuilds hit apps', '扩展耦合；重建冲击应用'), T('Single-AZ volumes; egress and per-IOPS pricing', '卷限于单一可用区；出口流量费和按 IOPS 计价')],
        [{ en: 'Best fit', zh: '最适合' }, T('Databases, mixed enterprise block, consolidation', '数据库、混合企业块存储、整合'), T('Large object and file, AI data lakes, hyperscale', '大规模对象与文件、AI 数据湖、超大规模'), T('Edge, branch offices, mid-size VM clusters', '边缘、分支机构、中等规模虚拟机集群'), T('Elastic cloud apps; dev/test', '弹性云应用；开发测试')],
        [{ en: 'Examples', zh: '例子' }, 'FlashArray, PowerStore, NetApp AFF', 'Ceph, MinIO, VAST, WEKA, Portworx', 'Nutanix, vSAN', T('EBS, Azure Disk, Pure Storage Cloud Azure Native', 'EBS、Azure Disk、Pure Storage Cloud Azure Native')],
      ]) +
      UI.callout('example',
        `<p><strong>HCI’s wall is coupled scaling.</strong> Illustrative node: 64 cores and 8 × 15.36 TB SSDs (123 TB raw, ~61 TB usable at replication factor 2). The estate needs 400 cores and 2 PB usable.</p><ul><li>Sized for compute: ⌈400 ÷ 64⌉ = 7 nodes give only ~430 TB.</li><li>Sized for capacity: ⌈2,000 ÷ 61⌉ = 33 nodes give 2,112 cores — <strong>81% idle</strong> ${G('arch2_strand', 'stranded')} cores, which under per-core subscriptions such as VMware Cloud Foundation (VCF) still need licences.</li></ul><p>Two more walls: every write crosses the cluster network again, and rebuilding a failed 123 TB node at ~5 GB/s of spare bandwidth takes ≈6.8 hours while the same nodes run VMs. The fix is to un-converge — Nutanix storage-only nodes, vSAN Max (2023, up to 8.6 PB), or an external array behind HCI compute — each conceding HCI’s one-building-block promise.</p>`,
        `<p><strong>HCI 的瓶颈在于耦合扩展。</strong>示意节点：64 个核心和 8 × 15.36 TB SSD（原始容量 123 TB，在复制因子 2 下可用约 61 TB）。某环境需要 400 个核心和 2 PB 可用容量。</p><ul><li>按计算需求配置：⌈400 ÷ 64⌉ = 7 个节点，只能提供约 430 TB。</li><li>按容量需求配置：⌈2,000 ÷ 61⌉ = 33 个节点，带来 2,112 个核心——其中 <strong>81% 闲置</strong>，成为${G('arch2_strand', '闲置资源')}；在 VMware Cloud Foundation（VCF）这类按核心订阅的模式下，这些闲置核心同样需要授权。</li></ul><p>另外两道墙：每次写入都要再穿越一次集群网络；以约 5 GB/s 的富余带宽重建一个故障的 123 TB 节点约需 6.8 小时，而这些节点同时还在运行虚拟机。解决办法是“去融合”——Nutanix 的纯存储节点、vSAN Max（2023 年，最大 8.6 PB），或在 HCI 计算节点后面接外置阵列——每一种都意味着放弃 HCI“单一构建模块”的承诺。</p>`) +
      UI.acc({ en: 'Inside an EBS-style cloud block volume', zh: '深入 EBS 式云块存储卷' }, TB(
        `<p>An EBS volume lives in one Availability Zone, replicated across several servers there. On Nitro instances the guest sees an ordinary NVMe device; a Nitro card turns block commands into network requests (io2 Block Express uses SRD, a multipath transport in the Nitro card). Classic EBS keeps each volume on a <strong>replication chain</strong> — primary, then replica — and completes a write only when both copies persist it, so network round trips, not flash, dominate latency. A separate configuration master (Physalia) records chain membership in a seven-node Paxos cell per volume, off the data path.</p><p>io2 Block Express: 256,000 IOPS, 4,000 MB/s and 64 TiB per volume, under 500 µs average for 16 KiB I/O, 99.999% durability. The fleet-level lesson came in April 2011: a network change cut many volumes off from their replicas, all re-mirrored at once, and the “re-mirroring storm” exhausted the zone’s spare capacity — the HCI rebuild problem at cloud scale. Rate-limit repair and reserve capacity, or recovery becomes the outage.</p>`,
        `<p>EBS 卷只存在于一个可用区内，在该区的多台服务器之间复制。在 Nitro 实例上，客户机看到的是一块普通的 NVMe 设备；Nitro 卡把块命令转换为网络请求（io2 Block Express 使用 SRD，即 Nitro 卡中的一种多路径传输协议）。经典 EBS 把每个卷放在一条<strong>复制链</strong>上——先主副本、再从副本——只有两份副本都持久化后才完成写入，因此主导延迟的是网络往返，而非闪存。一个独立的配置主控（Physalia）为每个卷用七节点的 Paxos 单元记录链成员关系，不在数据路径上。</p><p>io2 Block Express：单卷 256,000 IOPS、4,000 MB/s、64 TiB，16 KiB I/O 平均延迟低于 500 µs，持久性 99.999%。设备群层面的教训出现在 2011 年 4 月：一次网络变更使大量卷与其副本断开，所有卷同时重新镜像，这场“重新镜像风暴”耗尽了整个可用区的富余容量——这就是云规模的 HCI 重建问题。必须对修复限速并预留容量，否则恢复本身就会变成故障。</p>`)) +
      `<h3>${T('The business-model trade-off', '商业模式的权衡')}</h3>` +
      UI.callout('bridge',
        `<p>An appliance vendor is an <strong>IDM</strong>: it owns design and integration, carries inventory and captures integration margin. A software-only vendor is an <strong>IP licensor</strong> like Arm, collecting a high-margin fee on hardware others build. VAST’s “Gemini” model is <strong>fabless</strong>: VAST specifies the hardware, a manufacturing partner sells it to the customer at cost, and VAST books only software.</p>`,
        `<p>一体机厂商相当于 <strong>IDM</strong>：掌握设计与集成，承担库存，赚取集成利润。纯软件厂商相当于 Arm 这样的 <strong>IP 授权商</strong>，在他人制造的硬件上收取高毛利的授权费。VAST 的 “Gemini” 模式则类似 <strong>fabless</strong>：VAST 规定硬件规格，由制造合作伙伴以成本价把硬件卖给客户，VAST 只确认软件收入。</p>`) +
      Charts.bar({
        height: 230, max: 1200,
        title: { en: 'Illustrative US$1M system: revenue booked vs gross profit, US$ thousands (atlas Ch 19)', zh: '示意：一套 US$1M 系统的确认收入与毛利润，单位千美元（图谱第 19 章）' },
        categories: [{ en: 'Appliance vendor (66%)', zh: '一体机厂商（66%）' }, { en: 'Software-only vendor (88%)', zh: '纯软件厂商（88%）' }],
        series: [{ name: { en: 'Revenue booked', zh: '确认收入' }, values: [1000, 400], color: 'var(--c-everpure)' }, { name: { en: 'Gross profit', zh: '毛利润' }, values: [660, 352], color: 'var(--good)' }],
        fmt: v => Fmt.num(v),
      }) +
      UI.callout('example',
        `<p>${UI.claim('illustrative')} On a US$1M system, an appliance vendor books US$1M at 66%: <strong>US$660k of gross profit</strong>. A software-only vendor might book US$400k at 88%: <strong>US$352k</strong>, with the OEM taking US$600k of hardware. Higher margin %, less gross profit per deal — but no inventory or NAND risk, and it ships on new CPUs immediately. Real anchors: Nutanix runs an 88.0% non-GAAP gross margin on US$2.55B of ARR growing 16% (FY2026); Everpure’s product gross margin was 67.3% and subscription 72.6% in Q3 FY27 (non-GAAP). Open source caps pricing from below: MinIO fenced its free tier with AGPLv3 (2021), a stripped community console (2025) and maintenance mode (December 2025).</p>`,
        `<p>${UI.claim('illustrative')} 对于一套 US$1M 的系统，一体机厂商按 66% 毛利率确认 US$1M 收入：<strong>毛利润 US$660k</strong>。纯软件厂商可能按 88% 毛利率确认 US$400k：<strong>US$352k</strong>，另外 US$600k 硬件收入归 OEM。毛利率百分比更高，单笔交易毛利润额却更少——但它不承担库存或 NAND 风险，并能在新 CPU 上市后立即支持。真实参照：Nutanix 以 88.0% 的非 GAAP 毛利率运营 US$2.55B ARR，增速 16%（FY2026）；Everpure 在 Q3 FY27 的产品毛利率为 67.3%、订阅毛利率为 72.6%（非 GAAP）。开源从下方压制定价：MinIO 先后以 AGPLv3（2021 年）、精简社区版控制台（2025 年）和进入维护模式（2025 年 12 月）来隔离其免费版本。</p>`) +
      UI.table([{ en: 'Dimension', zh: '维度' }, { en: 'Software-only subscription', zh: '纯软件订阅' }, { en: 'Appliance', zh: '一体机' }, { en: 'Cloud service', zh: '云服务' }], [
        [{ en: 'Support burden', zh: '支持负担' }, T('Highest: any HCL server, firmware and NIC combination can fail', '最重：任何 HCL 服务器、固件和网卡组合都可能出故障'), T('Lowest per system: vendor controls the whole bill of materials', '单系统最轻：厂商掌控整个物料清单'), T('Provider absorbs it; customer sees only the SLA', '由云厂商承担；客户只看到 SLA')],
        [{ en: 'NAND / component exposure', zh: 'NAND / 元器件风险敞口' }, T('Passed to customer or OEM', '转嫁给客户或 OEM'), T('On the vendor’s P&L — Everpure raised prices in early February 2026, and again later, citing NAND and component costs, then cut average prices on most models from the start of Q4 FY27', '计入厂商损益表——Everpure 于 2026 年 2 月初及之后再次提价，理由是 NAND 和元器件成本；从 Q4 FY27 初起又下调了多数型号的平均售价'), T('On the provider’s capex', '计入云厂商资本开支')],
        [{ en: 'Pricing power', zh: '定价能力' }, T('Depends on lock-in: high for VMware (VCF), eroded for open-source-based products', '取决于锁定程度：VMware（VCF）高，基于开源的产品被削弱'), T('Earned through efficiency (TB/W, data reduction) and lifecycle programmes', '靠效率（TB/W、数据缩减）和生命周期计划赢得'), T('Strong for small users; weak against large customers who can repatriate', '对小用户强；对可以回迁的大客户弱')],
      ]) +
      `<h3>${T('The Broadcom–VMware effect', 'Broadcom–VMware 效应')}</h3>` +
      UI.timeline([
        { date: '2023-11-22', title: { en: 'Broadcom closes VMware', zh: 'Broadcom 完成 VMware 收购' }, text: { en: 'Then ends perpetual licences and folds thousands of SKUs into two bundles: VCF and vSphere Foundation.', zh: '随后终止永久授权，并把数千个 SKU 合并为两个套件：VCF 和 vSphere Foundation。' } },
        { date: '2024', title: { en: 'AT&T sues', zh: 'AT&T 提起诉讼' }, text: { en: 'Its filing cites a proposed 1,050% renewal increase; the case later settled.', zh: '诉状援引了一项拟议的 1,050% 续约涨价；该案后来和解。' } },
        { date: { en: 'May 2025', zh: '2025 年 5 月' }, title: { en: 'Nutanix opens to external arrays', zh: 'Nutanix 向外置阵列开放' }, text: { en: 'Dell PowerFlex is first; Nutanix and Pure Storage partner on FlashArray as external storage for the AHV hypervisor.', zh: 'Dell PowerFlex 率先接入；Nutanix 与 Pure Storage 合作，把 FlashArray 作为 AHV 虚拟化平台的外置存储。' } },
        { date: { en: 'Jun 2025', zh: '2025 年 6 月' }, title: { en: 'Most big customers pay', zh: '大多数大客户选择付费' }, text: { en: 'Broadcom’s CEO says over 87% of its 10,000 largest customers have adopted VCF.', zh: 'Broadcom CEO 表示，前 10,000 大客户中超过 87% 已采用 VCF。' } },
        { date: '2025', title: { en: 'VCF 9 deprecates vVols', zh: 'VCF 9 弃用 vVols' }, text: { en: 'The main external-array hook; removal is planned for 9.1.', zh: '这是外置阵列最主要的接入点；计划在 9.1 中移除。' } },
        { date: { en: 'Sep 2025', zh: '2025 年 9 月' }, title: { en: 'Gartner forecast', zh: 'Gartner 预测' }, text: { en: 'More than 35% of VMware workloads expected to move by 2028.', zh: '预计到 2028 年将有超过 35% 的 VMware 工作负载迁出。' } },
        { date: { en: 'Turn of 2026', zh: '2026 年初前后' }, title: { en: 'Nutanix with FlashArray GA', zh: 'Nutanix 搭配 FlashArray 正式发布' }, text: { en: 'Dell PowerStore support follows during 2026. By late 2026 more than 100 joint Everpure deployments are in production.', zh: 'Dell PowerStore 的支持于 2026 年跟进。到 2026 年底，与 Everpure 的联合部署已有 100 多个投入生产。' } },
      ]) +
      TB(`<p>The reset made platform choice a board-level cost decision. Every renewal now has three exits: stay on vSAN (VCF bundles 1 TiB of vSAN per licensed core, so many customers own more of it), switch HCI stacks (Nutanix), or split compute from storage. The trajectory is un-convergence: split node types, arrays behind HCI, Kubernetes-native SDS for VMs.</p>`,
        `<p>这次授权重置让平台选择变成了董事会层面的成本决策。如今每次续约都有三条出路：继续使用 vSAN（VCF 为每个已授权核心捆绑 1 TiB vSAN 容量，因此许多客户手里的 vSAN 反而更多了）、换用其他 HCI 平台（Nutanix），或把计算与存储拆开。大趋势是“去融合”：拆分节点类型、在 HCI 后面接阵列、用 Kubernetes 原生 SDS 承载虚拟机。</p>`) +
      UI.callout('why',
        `<p>Everpure (NYSE: P) mostly sells appliances built on its own DirectFlash modules, justified by density and power advantages over commodity SSDs. Yet it already runs every other model: <strong>Portworx</strong> (container-native SDS, bought for about US$370M in 2020), Purity on cloud infrastructure (Pure Storage Cloud), off-the-shelf FlashBlade//EXA data nodes, and a hyperscale model with Meta — a DirectFlash technology licence plus some non-NAND parts, not appliances. The Nutanix partnership is a bet on the third Broadcom exit. Options a strategy team might evaluate, based on public information: more “array behind someone else’s HCI” partnerships, DirectFlash licensing as a repeatable IP business, and Portworx against VMware for VMs moving to Kubernetes.</p>`,
        `<p>Everpure（NYSE: P）主要销售基于自有 DirectFlash 模块的一体机，依据是其相对通用 SSD 的密度和功耗优势。但其他每一种模式它其实都已在运营：<strong>Portworx</strong>（容器原生 SDS，2020 年以约 US$370M 收购）、运行在云基础设施上的 Purity（Pure Storage Cloud）、采用现成服务器的 FlashBlade//EXA 数据节点，以及与 Meta 的超大规模模式——DirectFlash 技术授权加部分非 NAND 部件，而非一体机。与 Nutanix 的合作押注的是 Broadcom 冲击下的第三条出路。基于公开信息，战略团队可能评估的选项包括：更多“在他人 HCI 后面接阵列”的合作；把 DirectFlash 授权做成可复制的 IP 业务；以及在虚拟机迁往 Kubernetes 的过程中，以 Portworx 对抗 VMware。</p>`) +
      UI.callout('caution',
        `<p>Don’t say “software-only is always better economics” — higher %, smaller revenue base, support shifted to the HCL. Don’t say “HCI is just SDS” — it is SDS sharing nodes with applications, and that coupling is its defining weakness. And “Ceph is free” only for the software; people, testing and hardware qualification are not.</p>`,
        `<p>不要说“纯软件的经济性总是更好”——毛利率更高，但收入基数更小，支持负担也转嫁到了 HCL 上。不要说“HCI 就是 SDS”——它是与应用共享节点的 SDS，而这种耦合正是其决定性的弱点。“Ceph 是免费的”也只对软件本身成立；人员、测试和硬件认证都不免费。</p>`);
  }

  // ====================================================================== 4. METADATA + DURABILITY
  const sig = (v, s) => Fmt.sig(v, s).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); // 3 significant digits, no trailing zeros
  const kbFmt = kb => (kb < 1000 ? sig(kb, 3) + ' KB' : kb < 1e6 ? sig(kb / 1e3, 3) + ' MB' : kb < 1e9 ? sig(kb / 1e6, 3) + ' GB' : sig(kb / 1e9, 3) + ' TB');
  const cntEn = n => (n >= 1e9 ? sig(n / 1e9, 3) + 'B' : n >= 1e6 ? sig(n / 1e6, 3) + 'M' : n >= 1e4 ? sig(n / 1e3, 3) + 'K' : Fmt.num(n));
  const cntZh = n => (n >= 1e8 ? sig(n / 1e8, 3) + ' 亿' : n >= 1e4 ? sig(n / 1e4, 3) + ' 万' : Fmt.num(n));
  const opsEn = m => (m >= 1e6 ? sig(m / 1e6, 3) + 'M ops/s' : sig(m / 1e3, 3) + 'K ops/s');
  const opsZh = m => sig(m / 1e4, 3) + ' 万次/秒';
  const niceMax4 = v => { const s = v / 4, p = Math.pow(10, Math.floor(Math.log10(s))), n = s / p; const m = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => x >= n - 1e-9) || 10; return 4 * m * p; };

  const mdCalc = {
    title: { en: 'Small files vs throughput — illustrative model from atlas Ch 21', zh: '小文件与吞吐量——图谱第 21 章的示意模型' },
    inputs: [
      { id: 'B', label: { en: 'Data bandwidth (B)', zh: '数据带宽（B）' }, min: 10, max: 2000, step: 10, value: 500, unit: 'GB/s', fmt: v => Fmt.num(v),
        help: { en: 'What the data path can stream when files are large.', zh: '文件足够大时数据路径可提供的流式带宽。' } },
      { id: 'M', label: { en: 'Metadata operations per second (M)', zh: '每秒元数据操作数（M）' }, min: 4, max: 7.3, step: 0.01, value: 6, fmt: v => L(opsEn(Math.pow(10, v)), opsZh(Math.pow(10, v))),
        help: { en: 'Log scale, 10K to 20M. One busy MDT might manage tens of thousands; a distributed metadata tier, millions.', zh: '对数刻度，1 万至 2,000 万。单个繁忙的 MDT 可能只有每秒数万次；分布式元数据层可达每秒数百万次。' } },
      { id: 'S', label: { en: 'Average file size (S)', zh: '平均文件大小（S）' }, min: 0, max: 7, step: 0.01, value: Math.log10(113), fmt: v => kbFmt(Math.pow(10, v)),
        help: { en: 'Log scale, 1 KB to 10 GB.', zh: '对数刻度，1 KB 至 10 GB。' } },
      { id: 'k', label: { en: 'Metadata ops per file (k)', zh: '每个文件的元数据操作数（k）' }, min: 1, max: 8, step: 1, value: 4, fmt: v => Fmt.num(v),
        help: { en: 'A per-file loader pays about 4: lookup, open, stat, close.', zh: '逐文件加载器约为 4：lookup、open、stat、close。' } },
      { id: 'N', label: { en: 'Number of files (N)', zh: '文件数量（N）' }, min: 2, max: 10, step: 0.01, value: Math.log10(1281167), fmt: v => L(cntEn(Math.round(Math.pow(10, v))), cntZh(Math.round(Math.pow(10, v)))),
        help: { en: 'Log scale, 100 to 10 billion.', zh: '对数刻度，100 至 100 亿。' } },
    ],
    presets: [
      { label: { en: 'ImageNet-style JPEGs', zh: 'ImageNet 式 JPEG' }, values: { B: 500, M: 6, S: Math.log10(113), k: 4, N: Math.log10(1281167) } },
      { label: { en: 'Packed / tokenized 256 MB shards', zh: '打包 / 分词后的 256 MB 分片' }, values: { B: 500, M: 6, S: Math.log10(256000), k: 4, N: Math.log10(566) } },
      { label: { en: 'Checkpoint: 16,384 rank files on one MDT', zh: '检查点：单个 MDT 上的 16,384 个 rank 文件' }, values: { B: 500, M: Math.log10(50000), S: Math.log10(396700), k: 4, N: Math.log10(16384) } },
    ],
    compute(v) {
      const B = v.B, M = Math.pow(10, v.M), Skb = Math.pow(10, v.S), S = Skb * 1e3, k = v.k, N = Math.max(1, Math.round(Math.pow(10, v.N)));
      const metaBW = M * S / k / 1e9;              // GB/s the metadata tier can sustain
      const eff = Math.min(B, metaBW), util = eff / B, metaBound = metaBW < B;
      const crossKB = k * B * 1e9 / M / 1e3;       // S* = k x B / M
      const totalGB = N * S / 1e9, tTotal = totalGB / eff, tMeta = N * k / M, tData = totalGB / B;
      const fps = M / k;
      const pct = Fmt.pct(util, util < 0.01 ? 2 : 0);
      const sizes = [4, 32, 256, 2000, 16000, 128000, 1e6];
      const chart = Charts.line({
        x: sizes.map(kbFmt), height: 220, fmt: x => sig(x, 3), max: niceMax4(B * 1.05),
        title: { en: 'Effective throughput (GB/s) vs file size at your B, M and k', zh: '当前 B、M、k 下有效吞吐量（GB/s）随文件大小的变化' },
        series: [
          { name: { en: 'Effective throughput', zh: '有效吞吐量' }, values: sizes.map(s => Math.min(B, M * s * 1e3 / k / 1e9)), color: 'var(--accent)' },
          { name: { en: 'Bandwidth paid for (B)', zh: '所购带宽（B）' }, values: sizes.map(() => B), color: 'var(--ink-3)', dashed: true },
        ],
      });
      const formula = `min(${Fmt.num(B)} GB/s, ${Fmt.num(M)} × ${kbFmt(Skb)} ÷ ${k}) = min(${Fmt.sig(B, 3)}, ${Fmt.sig(metaBW, 3)}) = ${Fmt.sig(eff, 3)} GB/s`;
      const soEn = metaBound
        ? `<p><strong>So what:</strong> this job is <strong>metadata-bound</strong> — more TB/s would change nothing. The fixes are more metadata ops/s (a distributed metadata tier) or fewer operations per byte (pack samples into large shards). In a deal, ask for creates/s and stats/s per metadata tier, in one directory and in many, not just TB/s.</p>`
        : `<p><strong>So what:</strong> this job is <strong>bandwidth-bound</strong> — the metadata tier keeps up, and GB/s per dollar and per watt are the right yardsticks. Metadata still matters for bursts: here the opens or creates alone take ${Fmt.dur(tMeta)} before the bytes flow, and a one-file-per-tensor checkpoint multiplies the file count.</p>`;
      const soZh = metaBound
        ? `<p><strong>含义：</strong>该作业<strong>受元数据限制</strong>——再多的 TB/s 也无济于事。解决办法是提高每秒元数据操作数（分布式元数据层），或减少每字节所需的操作（把样本打包成大分片）。在交易中，要问元数据层的每秒 create 和 stat 次数——包括单目录和多目录两种情形——而不只是 TB/s。</p>`
        : `<p><strong>含义：</strong>该作业<strong>受带宽限制</strong>——元数据层跟得上，此时每美元、每瓦的 GB/s 才是合适的衡量标准。但元数据对突发仍然重要：这里仅 open 或 create 就需要 ${Fmt.dur(tMeta)}，之后数据才开始流动；而“每个张量一个文件”的检查点模式还会使文件数成倍增加。</p>`;
      return {
        outputs: [
          { label: { en: 'Effective throughput', zh: '有效吞吐量' }, value: Fmt.sig(eff, 3) + ' GB/s', sub: metaBound ? { en: 'metadata-bound', zh: '受元数据限制' } : { en: 'bandwidth-bound', zh: '受带宽限制' }, tone: metaBound ? 'bad' : 'good' },
          { label: { en: 'Share of bandwidth used', zh: '带宽利用率' }, value: pct, tone: util < 0.5 ? 'bad' : 'good' },
          { label: { en: 'Crossover file size S*', zh: '交叉点文件大小 S*' }, value: kbFmt(crossKB), sub: { en: 'smaller files are metadata-bound', zh: '更小的文件受元数据限制' }, tone: 'accent' },
          { label: { en: 'Time for all N files', zh: '处理全部 N 个文件耗时' }, value: Fmt.dur(tTotal), sub: { en: 'metadata alone: ' + Fmt.dur(tMeta), zh: '仅元数据：' + Fmt.dur(tMeta) } },
        ],
        chart,
        explain: TB(
          `<div class="formula">throughput = min(B, M × S ÷ k) = ${formula}</div>` +
          `<p>The metadata tier can open M ÷ k = ${Fmt.num(fps)} files/s. Each brings ${kbFmt(Skb)}, so it can feed ${Fmt.sig(metaBW, 3)} GB/s against ${Fmt.num(B)} GB/s of bandwidth: the system delivers ${Fmt.sig(eff, 3)} GB/s, ${pct} of what was paid for. The crossover is S* = k × B ÷ M = ${kbFmt(crossKB)}; files smaller than that are limited by metadata, not bandwidth.</p>` +
          `<p>For ${cntEn(N)} files of ${kbFmt(Skb)} (${Fmt.bytes(totalGB)} in all): ${Fmt.dur(tTotal)}, of which metadata alone needs ${Fmt.dur(tMeta)}; at full bandwidth the bytes alone would take ${Fmt.dur(tData)}.</p>` + soEn,
          `<div class="formula">吞吐量 = min(B, M × S ÷ k) = ${formula}</div>` +
          `<p>元数据层每秒可打开 M ÷ k = ${Fmt.num(fps)} 个文件，每个文件带来 ${kbFmt(Skb)}，因此元数据最多能支撑 ${Fmt.sig(metaBW, 3)} GB/s，而带宽为 ${Fmt.num(B)} GB/s：系统实际交付 ${Fmt.sig(eff, 3)} GB/s，即所购带宽的 ${pct}。交叉点为 S* = k × B ÷ M = ${kbFmt(crossKB)}；小于该值的文件受元数据而非带宽限制。</p>` +
          `<p>处理 ${cntZh(N)} 个 ${kbFmt(Skb)} 的文件（共 ${Fmt.bytes(totalGB)}）需 ${Fmt.dur(tTotal)}，其中仅元数据就需 ${Fmt.dur(tMeta)}；若按满带宽计算，数据本身只需 ${Fmt.dur(tData)}。</p>` + soZh),
      };
    },
  };

  const fdLabels = [{ en: 'Drive', zh: '硬盘' }, { en: 'Node', zh: '节点' }, { en: 'Enclosure', zh: '机柜' }, { en: 'Rack', zh: '机架' }, { en: 'Power zone', zh: '供电区' }, { en: 'Site / AZ', zh: '站点/可用区' }, { en: 'Region', zh: '区域' }];
  let fdInner = Svg.text(10, 10, { en: 'Each step right is rarer — and takes out everything to its left', zh: '越往右越少发生——但一旦发生，会拖垮其左侧的一切' }, 'note', 'start');
  fdLabels.forEach((lab, i) => {
    fdInner += Svg.box(`${SID}-fd-${i}`, 10 + 90 * i, 24, 80, 40, lab, { kind: i === 0 ? 'media' : i === 1 ? 'compute' : 'net' });
    if (i < 6) fdInner += Svg.edge(`${SID}-fd-e${i}`, [[90 + 90 * i, 44], [100 + 90 * i, 44]]);
  });
  fdInner += Svg.edge(`${SID}-fd-a0`, [[50, 64], [50, 82]], { arrow: false }) + Svg.text(10, 94, { en: 'parity within a group', zh: '组内校验冗余' }, 'note', 'start') +
    Svg.edge(`${SID}-fd-a2`, [[230, 64], [230, 82]], { arrow: false }) + Svg.text(230, 94, { en: 'stripe across enclosures', zh: '跨机柜分布条带' }, 'note', 'middle') +
    Svg.edge(`${SID}-fd-a5`, [[500, 64], [500, 82]], { arrow: false }) + Svg.text(500, 94, { en: 'sync metro or async DR', zh: '同步城域或异步容灾' }, 'note', 'middle') +
    Svg.text(10, 120, { en: 'Rule: at most m strips of a stripe in any domain you intend to survive.', zh: '规则：在任何希望扛住的故障域中，同一条带最多只放 m 个条块。' }, 'note', 'start');
  const fdSvg = Svg.wrap(640, 132, fdInner);

  function metadataHTML() {
    return TB(
      `<p>Metadata is the data about data: names, directories, permissions, sizes and the maps from file offsets to physical blocks. Open, stat, list, create and rename are metadata operations; only read and write move payload. Metadata operations are small, latency-bound and serialized on shared structures such as a directory lock — so a system sized in GB/s can stall on operations per second. AI is metadata-heavy: millions of ~100 KB samples, and checkpoints that create a file per GPU.</p>`,
      `<p>元数据是关于数据的数据：名称、目录、权限、大小，以及从文件偏移到物理块的映射。open、stat、list、create 和 rename 都是元数据操作；只有 read 和 write 才搬运有效数据。元数据操作体量小、受延迟约束，并在目录锁之类的共享结构上串行执行——所以一个按 GB/s 配置的系统，可能卡在每秒操作数上。AI 恰恰是元数据密集型的：数以百万计约 100 KB 的样本，以及为每块 GPU 创建一个文件的检查点。</p>`) +
      UI.callout('bridge',
        `<p>Data reads are DRAM burst streaming: wide and bandwidth-bound. Metadata lookups are <strong>pointer chasing</strong>: each step needs the previous result, so latencies add serially and extra bandwidth buys nothing. Client metadata caches are TLBs; a random shuffle over a billion files blows through them, and every miss becomes a page walk across the network.</p>`,
        `<p>数据读取类似 DRAM 突发传输：宽、受带宽约束。元数据查找则是<strong>指针追逐</strong>：每一步都依赖上一步的结果，因此延迟串行累加，额外的带宽毫无用处。客户端元数据缓存相当于 TLB；在十亿个文件上做随机洗牌会把它彻底击穿，每一次未命中都变成一次跨网络的页表遍历。</p>`) +
      `<div id="${SID}-calc-md"></div>` +
      UI.table([{ en: 'How metadata scales', zh: '元数据扩展方式' }, { en: 'Wall / trade-off', zh: '瓶颈 / 取舍' }, { en: 'Examples', zh: '例子' }], [
        [T('Single server, often in RAM', '单服务器，常驻内存'), T('RAM and one CPU’s lock throughput (~150 B of heap per object in HDFS)', '内存和单个 CPU 的锁吞吐（HDFS 中每个对象约 150 B 堆内存）'), T('HDFS NameNode, classic NAS head', 'HDFS NameNode、传统 NAS 机头')],
        [T('Active/standby pair', '主备对'), T('Adds availability, not performance', '提升可用性，不提升性能'), T('Lustre single MDT with failover', '带故障切换的 Lustre 单 MDT')],
        [T('Subtree partitioning (static or dynamic)', '子树分区（静态或动态）'), T('Hot directories still hit one server; balancers are complex', '热点目录仍压在一台服务器上；均衡器复杂'), T('Lustre DNE remote directories (2.4); CephFS', 'Lustre DNE 远程目录（2.4）；CephFS')],
        [T('Hash-distributed directories', '哈希分布式目录'), T('Rename and readdir span shards', 'rename 和 readdir 要跨分片'), T('Lustre striped directories (2.8); WEKA; Meta Tectonic', 'Lustre 条带化目录（2.8）；WEKA；Meta Tectonic')],
        [T('Shared SCM under stateless nodes', '无状态节点下的共享 SCM'), T('A fabric round trip per lookup; SCM capacity', '每次查找一次网络往返；SCM 容量'), T('VAST V-tree', 'VAST V-tree')],
        [T('Distributed key-value store on flash', '闪存上的分布式键值存储'), T('Compaction; a dedicated metadata tier to buy', '压实（compaction）；需购买专用元数据层'), T('Everpure FlashBlade; FlashBlade//EXA metadata core', 'Everpure FlashBlade；FlashBlade//EXA 元数据核心')],
        [T('Transactional KV database, stateless servers', '事务型 KV 数据库，无状态服务器'), T('Transaction conflicts and retries', '事务冲突与重试'), T('DeepSeek 3FS on FoundationDB; Google Colossus on Bigtable', '基于 FoundationDB 的 DeepSeek 3FS；基于 Bigtable 的 Google Colossus')],
      ]) +
      UI.callout('takeaway',
        `<p>Metadata has moved from one server, to partitions, to a distributed database under stateless servers — every AI-native contender now treats it that way. It is a buying criterion: ask for creates/s and stats/s, not just TB/s. Packing samples into shards cuts metadata operations ~2,000-fold for training, but not for checkpoint bursts, curation, RAG corpora or KV caches.</p>`,
        `<p>元数据已经从单台服务器，走向分区，再走向无状态服务器之下的分布式数据库——如今每个 AI 原生竞争者都这样对待它。它已成为采购标准：要问每秒 create 和 stat 次数，而不只是 TB/s。把样本打包成分片可使训练的元数据操作减少约 2,000 倍，但对检查点突发、数据整理、RAG 语料或 KV 缓存无效。</p>`) +
      `<h3>${T('Durability basics: “nines” are a model output', '持久性基础：“几个 9”是模型输出')}</h3>` +
      TB(`<p><strong>Availability</strong> is the share of time data can be served, measured from telemetry: six nines is ~31.5 seconds of downtime a year (Everpure claims 99.9999% across its FlashArray installed base ${UI.claim('company')}). <strong>Durability</strong> is the probability of not losing data in a year. S3 is designed for eleven nines, but nobody can observe a 10⁻¹¹ event, so it is a ${G('arch2_mttdl', 'model output')} driven by parity, rebuild time and drive failure rate — and at 100 trillion objects, eleven nines still implies ~1,000 losses a year.</p>`,
        `<p><strong>可用性</strong>是数据可被访问的时间占比，可从遥测数据中测得：六个 9 相当于每年约 31.5 秒停机（Everpure 宣称其 FlashArray 装机群达到 99.9999% ${UI.claim('company')}）。<strong>持久性</strong>是一年内不丢失数据的概率。S3 按 11 个 9 设计，但没有人能观测到 10⁻¹¹ 量级的事件，因此它是一个${G('arch2_mttdl', '模型输出')}，由校验冗余、重建时间和硬盘故障率决定——而在 100 万亿个对象的规模下，11 个 9 仍意味着每年约 1,000 次丢失。</p>`) +
      Charts.bar({
        horizontal: true, labelWidth: 230, max: 20,
        title: { en: 'Modelled durability nines: 10 PB usable, 30 TB drives, 1.36% AFR (illustrative, atlas Ch 20)', zh: '建模得出的持久性“9 的个数”：10 PB 可用、30 TB 硬盘、AFR 1.36%（示意，图谱第 20 章）' },
        categories: [{ en: 'RAID 6 (8+2), 42 h rebuild', zh: 'RAID 6（8+2），42 小时重建' }, { en: '8+2 declustered, 4 h rebuild', zh: '8+2 分散式，4 小时重建' }, { en: '3-way replication, 4 h', zh: '三副本复制，4 小时' }, { en: 'EC 16+4, 4 h rebuild', zh: 'EC 16+4，4 小时重建' }],
        series: [{ name: { en: 'Nines', zh: '9 的个数' }, values: [5.8, 7.8, 9.0, 15.1], color: 'var(--violet)' }],
        fmt: v => Fmt.num(v, 1),
      }) +
      TB(`<p>Extra parity moves durability by many nines; device reliability helps less. Cutting AFR from 1.36% to 0.15% (Everpure’s company-stated DirectFlash Module figure, disputed by NetApp) adds 2.9 nines to RAID 6; moving from 8+2 to 16+4 adds 7.3. And the model assumes independent failures. If each further failure during a rebuild is ten times likelier — same batch, firmware or power feed — 16+4 loses four nines; in 2019 HPE warned that certain SAS SSDs would die at exactly 32,768 power-on hours without a firmware fix. That is why placement across ${G('arch2_fd', 'failure domains')} matters:</p>`,
        `<p>增加校验冗余可使持久性提升许多个 9；设备可靠性的帮助较小。把 AFR 从 1.36% 降到 0.15%（Everpure 自述的 DirectFlash Module 数字，NetApp 对此有异议）可为 RAID 6 增加 2.9 个 9；而从 8+2 改为 16+4 可增加 7.3 个。并且模型假定故障相互独立。若重建期间每次后续故障的概率高出十倍——同一批次、同一固件或同一供电线路——16+4 就会损失四个 9；2019 年 HPE 就曾警告，某些 SAS SSD 若不更新固件，会在通电恰好 32,768 小时时失效。这就是为什么要跨${G('arch2_fd', '故障域')}放置数据：</p>`) +
      UI.figure(fdSvg, { en: 'Failure domains, redrawn from atlas Ch 20: protection is only as good as the highest domain a stripe spans.', zh: '故障域（据图谱第 20 章重绘）：保护能力取决于条带所跨越的最高一级故障域。' }) +
      UI.callout('caution',
        `<p>Ask which nines are being quoted: availability is measured, durability is modelled. Don’t say “eleven nines means we never lose data” — it models independent drive failures, not bugs or people (hence immutable snapshots). And RAID 6 versus 8+2 erasure coding is the same code; rebuild speed and placement are what differ.</p>`,
        `<p>要问清楚引用的是哪一种 9：可用性是测量出来的，持久性是建模出来的。不要说“11 个 9 意味着我们永远不会丢数据”——它模拟的是相互独立的硬盘故障，而非软件缺陷或人为失误（所以才需要不可变快照）。RAID 6 与 8+2 纠删码是同一种编码；不同的只是重建速度和数据放置。</p>`);
  }

  // ====================================================================== 5. DECISION MATRIX
  const c = (r, te, tz, de, dz) => ({ r, t: { en: te, zh: tz }, d: { en: de, zh: dz } });
  const mxCols = [
    { key: 'su', label: { en: 'Scale-up dual-controller', zh: '纵向扩展双控制器' }, color: 'var(--c-everpure)' },
    { key: 'sn', label: { en: 'Scale-out shared-nothing', zh: '横向扩展无共享' }, color: 'var(--c-weka)' },
    { key: 'dase', label: 'DASE', color: 'var(--c-vast)' },
    { key: 'pfs', label: { en: 'Parallel FS (incl. pNFS split)', zh: '并行文件系统（含 pNFS 分离式）' }, color: 'var(--c-ddn)' },
    { key: 'obj', label: { en: 'Object', zh: '对象' }, color: 'var(--c-netapp)' },
    { key: 'hci', label: 'SDS / HCI', color: 'var(--c-dell)' },
    { key: 'cb', label: { en: 'Cloud block (EBS-style)', zh: '云块存储（EBS 式）' }, color: 'var(--c-hpe)' },
  ];
  const mxRows = [
    { key: 'oltp', group: 'ent', label: { en: 'OLTP databases', zh: 'OLTP 数据库' }, cells: {
      su: c(3, 'sub-ms, sync replication, mature', '亚毫秒、同步复制、成熟', 'Home ground. The latency winner is the design with the fewest hops between host and NVRAM: a 4 KB write on a networked all-flash array completes in roughly 100–250 µs, with synchronous replication and decades of database integration.', '主场。延迟上的赢家是主机与 NVRAM 之间跳数最少的设计：在联网的全闪存阵列上，一次 4 KB 写入约在 100–250 µs 内完成，并具备同步复制和数十年的数据库集成经验。'),
      sn: c(2, 'east-west hop adds latency', '东西向跳转增加延迟', 'Workable, not ○: block SDS such as Dell PowerFlex runs production databases. But every I/O crosses a back-end hop (tens of microseconds each), and few banks yet run tier-1 databases on it.', '可用，而非 ○：Dell PowerFlex 等块 SDS 在运行生产数据库。但每次 I/O 都要经过一次后端跳转（每跳数十微秒），目前也很少有银行在其上运行一级数据库。'),
      dase: c(2, 'block new, fabric hop', '块存储较新，需经网络跳转', 'VAST added NVMe/TCP block in 2025, so it can be done. Every I/O still crosses the fabric to shared media, and tier-1 database references are few.', 'VAST 于 2025 年加入了 NVMe/TCP 块存储，因此可行。但每次 I/O 仍要经网络访问共享介质，一级数据库的参考案例也很少。'),
      pfs: c(1, 'wrong semantics and latency', '语义和延迟都不对', 'Built to stream large files to thousands of clients, not to serve small random in-place updates at sub-millisecond latency.', '它是为向数千个客户端流式传输大文件而建的，而不是为亚毫秒级的小块随机原地更新而建的。'),
      obj: c(1, 'no in-place updates', '不支持原地更新', 'Objects are written and replaced whole — no in-place updates, no rename — and every request pays a fixed HTTP cost. Databases need block.', '对象只能整体写入和替换——不能原地更新、不能重命名——且每个请求都有固定的 HTTP 开销。数据库需要块存储。'),
      hci: c(2, 'local reads, coupled scaling', '本地读取，扩展耦合', 'Reads can come from local drives, but every write is replicated to another node, rebuilds compete with the database, and compute and capacity must scale together.', '读取可以走本地硬盘，但每次写入都要复制到其他节点，重建会与数据库争抢资源，而且计算与容量必须一起扩展。'),
      cb: c(3, 'sub-ms io2, pay per IOPS', '亚毫秒 io2，按 IOPS 付费', 'io2 Block Express promises under 500 µs average at 16 KiB and 256K IOPS per volume. The objection is price per IOPS, not fit.', 'io2 Block Express 承诺在 16 KiB 下平均延迟低于 500 µs，单卷 256K IOPS。异议在于每 IOPS 的价格，而非契合度。'),
    } },
    { key: 'vm', group: 'ent', label: { en: 'VMs / VDI', zh: '虚拟机 / VDI' }, cells: {
      su: c(3, 'clones dedupe, deep hypervisor integration', '克隆可去重、与虚拟化平台深度集成', 'VM clones deduplicate well and arrays integrate deeply with hypervisors — the classic external-array estate. Watch Broadcom: VCF 9 deprecated vVols, the main external-array hook.', '虚拟机克隆去重效果好，阵列与虚拟化平台深度集成——这是经典的外置阵列场景。需关注 Broadcom：VCF 9 弃用了外置阵列最主要的接入点 vVols。'),
      sn: c(2, 'works; rebuilds hit tail latency', '可用；重建会冲击尾延迟', 'Scale-out file can host VM datastores, but a node failure puts a slice of the namespace into rebuild, which shows up in tail latency.', '横向扩展文件存储可以承载虚拟机数据存储，但节点故障会让命名空间的一部分进入重建，体现为尾延迟上升。'),
      dase: c(2, 'NFS datastores; young block', 'NFS 数据存储；块存储尚年轻', 'VMs run on NFS datastores today; DASE block support is young.', '虚拟机目前可运行在 NFS 数据存储上；DASE 的块存储支持尚年轻。'),
      pfs: c(1, 'not a datastore', '不适合作数据存储（datastore）', 'Hypervisors want block or NFS datastores with snapshots and data reduction; a parallel file system offers neither the semantics nor the data services.', '虚拟化平台需要带快照和数据缩减的块或 NFS 数据存储；并行文件系统既不提供这种语义，也不提供这些数据服务。'),
      obj: c(1, 'not block', '不是块存储', 'Virtual disks need block (or file) semantics with in-place updates; object storage has neither.', '虚拟磁盘需要支持原地更新的块（或文件）语义；对象存储两者皆无。'),
      hci: c(3, 'HCI’s original use case', 'HCI 最初的用例', 'One building block of compute plus storage for VM clusters — what Nutanix and vSAN were built for. The wall appears when the estate grows capacity-heavy and cores are stranded.', '计算加存储的单一构建模块，服务虚拟机集群——这正是 Nutanix 和 vSAN 的设计初衷。当环境变得容量密集、CPU 核心被闲置时，瓶颈就出现了。'),
      cb: c(3, 'native boot volumes', '原生启动卷', 'In the public cloud, block volumes are the native boot and data disks of every instance.', '在公有云中，块存储卷就是每个实例原生的启动盘和数据盘。'),
    } },
    { key: 'cont', group: 'ent', label: { en: 'Containers', zh: '容器' }, cells: {
      su: c(2, 'CSI works, one array’s ceiling', 'CSI 可用，受单阵列上限约束', 'A CSI driver gives Kubernetes persistent volumes from an array, but scale stops at one controller pair.', 'CSI 驱动可让 Kubernetes 从阵列获得持久卷，但规模止于一对控制器。'),
      sn: c(2, 'Ceph/Rook common, ops-heavy', 'Ceph/Rook 常见，运维负担重', 'Ceph with Rook is a common choice, but operations-heavy: the software is free, the people and testing are not.', 'Ceph 加 Rook 是常见选择，但运维负担重：软件免费，人员和测试却不免费。'),
      dase: c(2, 'CSI fine, large minimum', 'CSI 没问题，最小规模大', 'CSI works; the catch is a large minimum configuration for what may be a small cluster.', 'CSI 可用；问题在于最小配置规模较大，而容器集群可能很小。'),
      pfs: c(2, 'shared mounts, client friction', '共享挂载，客户端有摩擦', 'Shared POSIX mounts are useful, but a kernel client on every node fights container platforms’ change control; a stock pNFS client eases this.', '共享 POSIX 挂载很有用，但每个节点上的内核客户端与容器平台的变更管控相冲突；标准 pNFS 客户端可缓解这一点。'),
      obj: c(2, 'cloud-native apps use S3', '云原生应用使用 S3', 'Cloud-native apps increasingly keep their data in S3 rather than in mounted volumes.', '云原生应用越来越多地把数据存放在 S3 中，而非挂载卷。'),
      hci: c(3, 'container-native data services', '容器原生数据服务', 'Container-native SDS (Everpure’s Portworx is one) runs replication, snapshots and migration inside the cluster, so data services follow the app.', '容器原生 SDS（Everpure 的 Portworx 即属此类）在集群内部完成复制、快照和迁移，使数据服务随应用而动。'),
      cb: c(2, 'CSI works, AZ-pinned volumes', 'CSI 可用，卷绑定可用区', 'Volumes attach via CSI but live in one Availability Zone, so stateful pods are pinned to it.', '卷可通过 CSI 挂载，但只存在于一个可用区内，因此有状态 Pod 被绑定在该可用区。'),
    } },
    { key: 'backup', group: 'data', label: { en: 'Backup / restore', zh: '备份 / 恢复' }, cells: {
      su: c(2, 'fast restores, pricey per TB', '恢复快，每 TB 价格高', 'Restores are fast, but performance flash arrays are an expensive place to keep many copies.', '恢复很快，但在高性能闪存阵列上保存大量副本成本高昂。'),
      sn: c(3, 'capacity grows node by node', '容量逐节点增长', 'Backup targets grow with data; scale-out adds capacity and ingest bandwidth one node at a time.', '备份目标随数据增长；横向扩展可逐节点增加容量和写入带宽。'),
      dase: c(3, 'QLC plus reduction, fast restore', 'QLC 加数据缩减，恢复快', 'Dense QLC flash plus data reduction makes flash affordable for backup, with fast restores.', '高密度 QLC 闪存加数据缩减，使闪存用于备份变得负担得起，同时恢复很快。'),
      pfs: c(1, 'costly, complex target', '作为备份目标昂贵且复杂', 'A specialist HPC system with little data reduction is a costly, complex backup target.', '数据缩减能力很弱的专业 HPC 系统，作为备份目标既昂贵又复杂。'),
      obj: c(3, 'immutability, cheap, geo-EC', '不可变性、低成本、跨地域 EC', 'Immutable objects, low $/TB and geo-erasure coding make object the default backup target. Test the failure domain: geo-EC 6+3 stores 1.5× raw, but rebuilding a lost site crosses the WAN for days.', '不可变对象、低 $/TB 和跨地域纠删码使对象存储成为默认的备份目标。需检验故障域：跨地域 EC 6+3 原始容量仅 1.5 倍，但站点丢失后的重建要跨广域网持续数日。'),
      hci: c(2, 'small sites only', '仅限小型站点', 'Fine for edge and branch sites; at scale, backup capacity on HCI nodes strands compute.', '适合边缘和分支站点；规模一大，在 HCI 节点上存放备份容量会导致计算资源闲置。'),
      cb: c(2, 'snapshots to S3, egress', '快照存入 S3，有出口流量费', 'Snapshots land in S3 across multiple Availability Zones; moving data out of the cloud pays egress.', '快照存入跨多个可用区的 S3；把数据迁出云端需支付出口流量费。'),
    } },
    { key: 'hpc', group: 'ai', label: { en: 'HPC simulation', zh: 'HPC 仿真' }, cells: {
      su: c(1, 'one pair caps bandwidth', '单个控制器对限制带宽', 'The wall is one controller pair’s CPU and memory; simulation needs hundreds of GB/s into one namespace.', '瓶颈在于一对控制器的 CPU 和内存；而仿真需要以数百 GB/s 写入同一命名空间。'),
      sn: c(2, 'strong in WEKA, weaker NAS', 'WEKA 强，NAS 较弱', 'WEKA’s sharded metadata and its own client compete well in HPC; classic scale-out NAS, where each mount goes to one server, is weaker.', 'WEKA 的分片元数据和自有客户端在 HPC 中颇具竞争力；每个挂载只连一台服务器的经典横向扩展 NAS 则较弱。'),
      dase: c(3, 'one namespace, multi-TB/s', '单一命名空间，数 TB/s', 'Stateless compute nodes reach all flash over the fabric, giving one namespace at multi-TB/s.', '无状态计算节点经网络访问全部闪存，提供数 TB/s 的单一命名空间。'),
      pfs: c(3, 'its home ground', '它的主场', 'Built in the late 1990s for exactly this — thousands of nodes dumping memory at once. Lustre runs on more than 60% of the Top500.', '它在 1990 年代末正是为此而生——数千个节点同时转储内存。Lustre 运行在 Top500 中超过 60% 的系统上。'),
      obj: c(1, 'no POSIX, needs staging', '无 POSIX，需要数据暂存', 'Simulation codes expect POSIX files; object data must be staged in and out.', '仿真程序需要 POSIX 文件；对象数据必须先暂存进出。'),
      hci: c(1, 'coupled nodes, no striping', '节点耦合，无条带化', 'HCI couples compute and storage in each node and has no client-side striping across servers.', 'HCI 在每个节点内耦合计算与存储，且没有跨服务器的客户端条带化。'),
      cb: c(1, 'per-volume throughput caps', '单卷吞吐量上限', 'A volume tops out around 4,000 MB/s (io2 Block Express) and is not a shared namespace.', '单卷吞吐量上限约 4,000 MB/s（io2 Block Express），且不是共享命名空间。'),
    } },
    { key: 'train', group: 'ai', label: { en: 'AI training (data load)', zh: 'AI 训练（数据加载）' }, cells: {
      su: c(1, 'one pair caps GB/s', '单个控制器对限制 GB/s', 'One controller pair cannot feed thousands of GPU clients reading in parallel.', '一对控制器无法喂饱数千个并行读取的 GPU 客户端。'),
      sn: c(3, 'bandwidth grows per node', '带宽随节点增长', 'Every node adds bandwidth to one namespace; for small-file datasets the question becomes metadata rate.', '每个节点都为同一命名空间增加带宽；对于小文件数据集，问题转为元数据速率。'),
      dase: c(3, 'built for GPU-cluster reads', '专为 GPU 集群读取而建', 'Designed for many GPU clients reading one namespace in parallel.', '专为众多 GPU 客户端并行读取同一命名空间而设计。'),
      pfs: c(3, 'striping feeds thousands of GPUs', '条带化可喂饱数千块 GPU', 'Clients stripe reads across many data servers at once. The catch is metadata: small-file datasets can make it metadata-bound (see the calculator).', '客户端同时从多台数据服务器条带化读取。问题在于元数据：小文件数据集可能使其受元数据限制（见计算器）。'),
      obj: c(2, 'fine with streaming loaders', '配合流式加载器可用', 'Many labs stream shards from S3 through caching loaders. Small-file random access drops this cell to ○.', '许多实验室通过带缓存的加载器从 S3 流式读取分片。小文件随机访问会使该单元格降为 ○。'),
      hci: c(1, 'GPU servers aren’t HCI', 'GPU 服务器不是 HCI', 'GPU servers are not hyperconverged nodes; HCI is built for VM estates.', 'GPU 服务器不是超融合节点；HCI 是为虚拟机环境而建的。'),
      cb: c(1, 'single-attach, volume caps', '单挂载，卷容量上限', 'Volumes attach to one instance, with per-volume caps — no shared dataset for a GPU fleet.', '卷只能挂载到单个实例且有单卷上限——无法为 GPU 集群提供共享数据集。'),
    } },
    { key: 'ckpt', group: 'ai', label: { en: 'AI checkpointing', zh: 'AI 检查点保存' }, cells: {
      su: c(2, 'fine for small clusters', '小集群够用', 'A 405B checkpoint (~6.5 TB) at an illustrative 20 GB/s single-array figure takes ≈325 s — tolerable for a small cluster, costly idle time for a big one.', '一个 405B 模型的检查点（约 6.5 TB）按示意性的单阵列 20 GB/s 计算需约 325 s——小集群可以接受，大集群则意味着昂贵的空转时间。'),
      sn: c(3, 'every node absorbs writes', '每个节点都能吸收写入', 'Writes spread over every node, so checkpoint bandwidth grows with the cluster.', '写入分散到每个节点，因此检查点带宽随集群规模增长。'),
      dase: c(3, 'SCM buffer absorbs bursts', 'SCM 缓冲吸收突发写入', 'Writes land in a shared SCM buffer first, so a synchronous checkpoint burst is absorbed quickly.', '写入先落到共享的 SCM 缓冲中，因此同步检查点的突发写入能被迅速吸收。'),
      pfs: c(3, 'clients write servers directly', '客户端直接写入服务器', 'Clients write stripes straight to many data servers. In MLPerf Storage v3.0 (Sep 2026, peer-reviewed), 30 FlashBlade//EXA data nodes posted 877.5 GiB/s of checkpoint writes — ≈7 s for 6.5 TB — in a thin field.', '客户端把条带直接写入众多数据服务器。在 MLPerf Storage v3.0（2026 年 9 月，经同行评审）中，30 个 FlashBlade//EXA 数据节点取得 877.5 GiB/s 的检查点写入成绩——写 6.5 TB 约需 7 s——但参赛者寥寥。'),
      obj: c(2, 'async upload, slow sync', '异步上传可行，同步写入慢', 'Labs often write checkpoints to local NVMe and upload them asynchronously; synchronous checkpoint writes straight to object are slow.', '实验室常把检查点先写入本地 NVMe，再异步上传；直接以同步方式写入对象存储则很慢。'),
      hci: c(1, 'not built for bursts', '并非为突发写入而建', 'HCI clusters are sized for steady VM I/O, not a GPU fleet writing at once.', 'HCI 集群是按平稳的虚拟机 I/O 配置的，而不是为整个 GPU 集群同时写入而建。'),
      cb: c(1, '~4 GB/s per volume', '单卷约 4 GB/s', 'At ~4 GB/s per volume, a multi-TB checkpoint takes far too long unless striped across many volumes and instances.', '单卷约 4 GB/s，若不跨多个卷和实例条带化，写一个数 TB 的检查点耗时过长。'),
    } },
    { key: 'kv', group: 'ai', label: { en: 'AI inference / KV cache', zh: 'AI 推理 / KV 缓存' }, cells: {
      su: c(2, 'low latency, little shared scale', '延迟低，共享规模有限', 'Latency is excellent, but one array offers limited shared capacity and bandwidth to a large inference fleet.', '延迟出色，但单个阵列能为大型推理集群提供的共享容量和带宽有限。'),
      sn: c(2, 'NVMe near GPUs, vendor-dependent', 'NVMe 靠近 GPU，取决于厂商', 'Some designs put NVMe close to the GPUs (WEKA markets a KV-cache extension); results depend on the vendor.', '部分设计把 NVMe 放在靠近 GPU 的位置（WEKA 推出了 KV 缓存扩展）；效果因厂商而异。'),
      dase: c(3, 'any node reaches shared flash', '任一节点都能访问共享闪存', 'Any compute node can serve any KV block from shared flash, which suits a fleet of inference servers sharing context.', '任一计算节点都能从共享闪存中提供任意 KV 块，适合共享上下文的推理服务器集群。'),
      pfs: c(2, 'bandwidth fits, integrations maturing', '带宽够，集成仍在成熟中', 'The bandwidth is there and EXA led the MLPerf Storage v3.0 KV-cache read test, but serving millions of small, latency-sensitive KV blocks is newer ground than streaming checkpoints. Everpure’s PureKVA is generally available; its own test shows 1.7–2× over LMCache, against an “up to 20×” headline.', '带宽是够的，EXA 也在 MLPerf Storage v3.0 的 KV 缓存读取测试中领先，但服务数以百万计、对延迟敏感的小型 KV 块，相比流式写入检查点仍属较新的领域。Everpure 的 PureKVA 已正式发布（GA）；其自测显示比 LMCache 快 1.7–2 倍，而宣传口径是“最高 20 倍”。'),
      obj: c(2, 'latency-tolerant KV tiers', '适合容忍延迟的 KV 层', 'Works as a colder, latency-tolerant tier behind faster cache layers.', '可作为较冷、能容忍延迟的一层，位于更快的缓存层之后。'),
      hci: c(1, 'not on GPU fabric', '不在 GPU 网络上', 'HCI nodes sit on the VM network, not the GPU fabric.', 'HCI 节点位于虚拟机网络上，而非 GPU 网络。'),
      cb: c(1, 'no shared namespace', '无共享命名空间', 'A volume belongs to one instance; an inference fleet needs a shared pool.', '一个卷只属于一个实例；推理集群需要的是共享资源池。'),
    } },
    { key: 'rag', group: 'ai', label: { en: 'RAG / vector', zh: 'RAG / 向量' }, cells: {
      su: c(3, 'vector DB is a database', '向量数据库本质上是数据库', 'A vector database’s hot index lives in DRAM or on low-latency block, which arrays serve well. The corpus belongs in object or file.', '向量数据库的热索引驻留在 DRAM 或低延迟块存储上，阵列很擅长提供这类服务。语料则应放在对象或文件存储中。'),
      sn: c(2, 'corpus fine, index elsewhere', '语料没问题，索引放别处', 'A good home for the document corpus; the vector index usually lives elsewhere.', '适合存放文档语料；向量索引通常放在别处。'),
      dase: c(2, 'corpus fits; engines vendor-specific', '语料适配；引擎因厂商而异', 'The corpus fits well; built-in database or vector engines are vendor-specific.', '语料很适配；内置的数据库或向量引擎因厂商而异。'),
      pfs: c(1, 'small files strain metadata', '小文件给元数据带来压力', 'RAG corpora are many small documents that often cannot be repacked — the metadata tier’s weak spot.', 'RAG 语料由大量小文档组成，往往无法重新打包——这正是元数据层的软肋。'),
      obj: c(3, 'data-lake corpus, native vectors', '数据湖语料、原生向量', 'The corpus lives in the data lake, and object is moving into vectors: AWS made S3 Vectors generally available in December 2025 with up to two billion vectors per index.', '语料存放在数据湖中，对象存储也在向向量领域延伸：AWS 于 2025 年 12 月正式推出 S3 Vectors，每个索引最多支持二十亿个向量。'),
      hci: c(2, 'vector DB pods fine', '向量数据库 Pod 没问题', 'A vector database running as pods on container-native storage works at moderate scale.', '以 Pod 形式运行在容器原生存储上的向量数据库，在中等规模下运行良好。'),
      cb: c(2, 'vector DB on volumes', '向量数据库运行在卷上', 'Cloud vector databases run on block volumes; corpus scale pushes the documents to object.', '云端向量数据库运行在块存储卷上；语料规模会把文档推向对象存储。'),
    } },
    { key: 'arch', group: 'data', label: { en: 'Archive', zh: '归档' }, cells: {
      su: c(1, '$/TB too high', '$/TB 过高', 'Performance flash in a dual-controller array is the wrong price point for data nobody reads.', '双控制器阵列中的高性能闪存，对于无人读取的数据而言价位不对。'),
      sn: c(2, 'HDD nodes, bundled scaling', 'HDD 节点，扩展捆绑', 'Dense HDD nodes work, but compute scales with capacity whether needed or not.', '高密度 HDD 节点可用，但无论是否需要，计算都随容量一起扩展。'),
      dase: c(2, 'cheap only at scale', '只有规模足够大时才便宜', 'QLC plus data reduction approaches archive economics only at large scale.', 'QLC 加数据缩减只有在大规模下才接近归档的经济性。'),
      pfs: c(1, 'flash tier too costly', '闪存层成本过高', 'A flash parallel file system is far too costly per TB for cold data.', '闪存并行文件系统用于冷数据，每 TB 成本过高。'),
      obj: c(3, 'lowest $/TB, geo-EC', '$/TB 最低、跨地域 EC', 'Software-defined object on dense HDD servers is still the lowest $/TB, with wide and geo erasure codes at 1.3–1.5× raw. The hidden cost is operations.', '运行在高密度 HDD 服务器上的软件定义对象存储仍拥有最低的 $/TB，宽条带与跨地域纠删码的原始容量开销仅 1.3–1.5 倍。隐性成本在于运维。'),
      hci: c(1, 'flash HCI costly per TB', '全闪存 HCI 每 TB 成本高', 'Archive on flash HCI nodes pays for compute and flash it does not need.', '在全闪存 HCI 节点上做归档，要为用不上的计算和闪存付费。'),
      cb: c(1, 'use object tiers instead', '应改用对象存储层', 'Cloud block is priced for performance; cold data belongs in object tiers.', '云块存储按性能定价；冷数据应放在对象存储层。'),
    } },
  ];

  const TT = id => `${SID}-t-${id}`;
  const yes = { en: 'yes', zh: '是' }, no = { en: 'no', zh: '否' };
  const treeSvg = Svg.wrap(640, 412,
    Svg.box(TT('q1'), 20, 10, 250, 44, { en: 'Latency-critical block\nor VM data?', zh: '延迟关键型的\n块数据或虚拟机数据？' }, { kind: 'net' }) +
    Svg.edge(TT('e1'), [[270, 32], [300, 32]], { label: yes }) +
    Svg.box(TT('q1a'), 300, 10, 160, 44, { en: 'Lives in a\npublic cloud?', zh: '运行在\n公有云中？' }, { kind: 'net' }) +
    Svg.edge(TT('e2'), [[460, 32], [490, 32]], { label: yes }) +
    Svg.box(TT('lcb'), 490, 10, 140, 44, { en: 'Cloud block\n(EBS-style)', zh: '云块存储\n（EBS 式）' }, { kind: 'compute' }) +
    Svg.edge(TT('e3'), [[380, 54], [380, 68]], { label: no, lx: 398, ly: 61 }) +
    Svg.box(TT('lsu'), 300, 68, 330, 32, { en: 'Scale-up dual-controller', zh: '纵向扩展双控制器' }, { kind: 'compute' }) +
    Svg.edge(TT('e4'), [[145, 54], [145, 124]], { label: no, lx: 160, ly: 89 }) +
    Svg.box(TT('q2'), 20, 124, 250, 44, { en: 'Hundreds of GB/s to TB/s\ninto one namespace?', zh: '需要数百 GB/s 到 TB/s\n写入同一命名空间？' }, { kind: 'net' }) +
    Svg.edge(TT('e5'), [[270, 146], [300, 146]], { label: yes }) +
    Svg.box(TT('q3'), 300, 124, 160, 44, { en: 'POSIX shared-file\nwrites + HPC team?', zh: 'POSIX 共享文件写入\n且有 HPC 团队？' }, { kind: 'net' }) +
    Svg.edge(TT('e6'), [[460, 146], [490, 146]], { label: yes }) +
    Svg.box(TT('lpfs'), 490, 124, 140, 44, { en: 'Parallel file\nsystem', zh: '并行文件系统' }, { kind: 'compute' }) +
    Svg.edge(TT('e7'), [[380, 168], [380, 182]], { label: { en: 'no, mixed protocols', zh: '否，混合协议' }, lx: 450, ly: 175 }) +
    Svg.box(TT('ldase'), 300, 182, 330, 32, { en: 'DASE or pNFS-style split', zh: 'DASE 或 pNFS 式分离' }, { kind: 'compute' }) +
    Svg.edge(TT('e8'), [[145, 168], [145, 238]], { label: no, lx: 160, ly: 203 }) +
    Svg.box(TT('q4'), 20, 238, 250, 44, { en: 'Compute and storage run\nas one estate?', zh: '计算与存储作为\n一体化资产运行？' }, { kind: 'net' }) +
    Svg.edge(TT('e9'), [[270, 260], [300, 260]], { label: yes }) +
    Svg.box(TT('lhci'), 300, 238, 330, 44, { en: 'SDS or HCI', zh: 'SDS 或 HCI' }, { kind: 'compute' }) +
    Svg.edge(TT('e10'), [[145, 282], [145, 306]], { label: no, lx: 160, ly: 294 }) +
    Svg.box(TT('q5'), 20, 306, 250, 44, { en: 'S3 API, retention or\nPB-scale capacity?', zh: 'S3 API、数据保留\n或 PB 级容量？' }, { kind: 'net' }) +
    Svg.edge(TT('e11'), [[270, 328], [300, 328]], { label: yes }) +
    Svg.box(TT('lobj'), 300, 306, 330, 44, { en: 'Object storage', zh: '对象存储' }, { kind: 'compute' }) +
    Svg.edge(TT('e12'), [[145, 350], [145, 370]], { label: no, lx: 160, ly: 360 }) +
    Svg.box(TT('lnas'), 20, 370, 250, 32, { en: 'Scale-out NAS (shared-nothing)', zh: '横向扩展 NAS（无共享）' }, { kind: 'compute' })
  );

  function scnCard(o) {
    const pills = o.path.map(([en, zh, cls]) => `<span class="pill${cls ? ' ' + cls : ''}">${T(en, zh)}</span>`).join(' → ');
    return `<div class="row"><div><div class="lbl">${T('Path through the tree', '决策树路径')}</div><div>${pills}</div></div></div>` +
      `<div class="row"><div><div class="lbl">${T('Start with', '起始架构')}</div><div class="big">${TX(o.pick)}</div></div>` +
      `<div><div class="lbl">${T('Matrix check', '矩阵核对')}</div><div>${TX(o.cell)}</div></div></div>` + TB(o.en, o.zh);
  }
  const NOLAT = ['Latency-critical block? No', '延迟关键型块数据？否'];
  const scnItems = [
    { key: 'oltp', label: { en: 'Tier-1 database', zh: '一级数据库' }, card: scnCard({
      path: [['Latency-critical block? Yes', '延迟关键型块数据？是'], ['Public cloud? No', '公有云？否'], ['Scale-up dual-controller', '纵向扩展双控制器', 'good']],
      pick: { en: 'Scale-up dual-controller', zh: '纵向扩展双控制器' }, cell: { en: 'OLTP: scale-up ●, cloud block ●', zh: 'OLTP：纵向扩展 ●、云块存储 ●' },
      en: `<p><strong>Why:</strong> latency is physics. A 4 KB write on a networked all-flash array completes in roughly 100–250 µs, and every extra fabric hop adds tens of microseconds, so the design with the fewest hops between host and NVRAM wins.</p><p><strong>Then test:</strong> scale (under ~2 PB and tens of hosts fits one array) and failure domain (an array loses at most itself — ask how much performance remains with one controller gone). If the application lives in a public cloud, take the tree’s other branch: cloud block, ● on fit, with price per IOPS as the objection.</p><p><strong>Who competes:</strong> Everpure FlashArray against Dell PowerStore/PowerMax, NetApp AFF/ASA, HPE Alletra MP B10000 and IBM FlashSystem.</p>`,
      zh: `<p><strong>原因：</strong>延迟由物理规律决定。在联网的全闪存阵列上，一次 4 KB 写入约在 100–250 µs 内完成，每多一次网络跳转就增加数十微秒，因此主机与 NVRAM 之间跳数最少的设计胜出。</p><p><strong>随后检验：</strong>规模（不足约 2 PB、数十台主机，一台阵列即可容纳）和故障域（阵列最多只损失它自身——要问清少一个控制器后还剩多少性能）。如果应用运行在公有云中，则走决策树的另一分支：云块存储，契合度为 ●，异议在于每 IOPS 的价格。</p><p><strong>谁在竞争：</strong>Everpure FlashArray 对阵 Dell PowerStore/PowerMax、NetApp AFF/ASA、HPE Alletra MP B10000 和 IBM FlashSystem。</p>` }) },
    { key: 'vmware', label: { en: 'VMware estate at a Broadcom renewal', zh: '面临 Broadcom 续约的 VMware 环境' }, card: scnCard({
      path: [['VM data? Yes', '虚拟机数据？是'], ['Public cloud? No', '公有云？否'], ['Scale-up array', '纵向扩展阵列', 'good'], ['…or SDS / HCI', '……或 SDS / HCI', 'good']],
      pick: { en: 'External array or HCI — economics decide', zh: '外置阵列或 HCI——由经济性决定' }, cell: { en: 'VMs: scale-up ●, SDS/HCI ●, cloud block ●', zh: '虚拟机：纵向扩展 ●、SDS/HCI ●、云块存储 ●' },
      en: `<p><strong>Why:</strong> VMs are one of the few rows with three ● answers, so the tree only picks a starting point; economics decide. In a capacity-heavy estate HCI strands cores: sized for 2 PB, 33 nodes bring 2,112 cores for a 400-core need — 81% idle, and still licensed per core under VCF.</p><p><strong>The three exits:</strong> stay on vSAN (VCF bundles 1 TiB per licensed core), switch HCI stacks (Nutanix), or split compute from storage with an array behind HCI.</p><p><strong>Everpure’s play:</strong> FlashArray as external storage for Nutanix AHV (partnership May 2025, GA around the turn of 2026). Steelman: Dell PowerFlex got there first (May 2025), and PowerStore followed in 2026.</p>`,
      zh: `<p><strong>原因：</strong>虚拟机是少数有三个 ● 答案的行之一，因此决策树只给出起点，最终由经济性决定。在容量密集型环境中，HCI 会闲置大量核心：按 2 PB 配置，33 个节点带来 2,112 个核心，而实际只需 400 个——81% 闲置，在 VCF 下仍要按核心授权。</p><p><strong>三条出路：</strong>继续使用 vSAN（VCF 为每个已授权核心捆绑 1 TiB）、换用其他 HCI 平台（Nutanix），或在 HCI 后面接阵列，把计算与存储拆开。</p><p><strong>Everpure 的打法：</strong>FlashArray 作为 Nutanix AHV 的外置存储（2025 年 5 月合作，2026 年初前后正式发布）。最强版本论证：Dell PowerFlex 率先接入（2025 年 5 月），PowerStore 于 2026 年跟进。</p>` }) },
    { key: 'k8s', label: { en: 'Kubernetes platform', zh: 'Kubernetes 平台' }, card: scnCard({
      path: [['Latency-critical block? Not mainly', '延迟关键型块数据？非主要'], ['TB/s into one namespace? No', 'TB/s 写入同一命名空间？否'], ['One estate with compute? Yes', '与计算一体化运行？是'], ['SDS / HCI', 'SDS / HCI', 'good']],
      pick: { en: 'Container-native SDS', zh: '容器原生 SDS' }, cell: { en: 'Containers: SDS/HCI ●; every other architecture ◐', zh: '容器：SDS/HCI ●；其他所有架构均为 ◐' },
      en: `<p><strong>Why:</strong> container-native SDS runs replication, snapshots and migration inside the cluster, so data services follow the app. The alternatives all work with caveats: an array through CSI stops at one array’s ceiling, Ceph/Rook is operations-heavy, a parallel file system brings client friction, and cloud block volumes are pinned to one Availability Zone.</p><p><strong>Everpure’s play:</strong> Portworx (bought for about US$370M in 2020). An option a strategy team might evaluate: Portworx as the landing zone for VMs moving off VMware onto Kubernetes, pulling arrays through behind it.</p>`,
      zh: `<p><strong>原因：</strong>容器原生 SDS 在集群内部完成复制、快照和迁移，使数据服务随应用而动。其他方案都能用但各有附加条件：经 CSI 接入的阵列受单阵列上限约束，Ceph/Rook 运维负担重，并行文件系统有客户端摩擦，云块存储卷则被绑定在单一可用区。</p><p><strong>Everpure 的打法：</strong>Portworx（2020 年以约 US$370M 收购）。战略团队可能评估的一个选项：让 Portworx 成为虚拟机从 VMware 迁往 Kubernetes 的落脚点，并顺带拉动阵列销售。</p>` }) },
    { key: 'nas', label: { en: 'Enterprise file shares (NFS/SMB)', zh: '企业文件共享（NFS/SMB）' }, card: scnCard({
      path: [NOLAT, ['TB/s into one namespace? No', 'TB/s 写入同一命名空间？否'], ['One estate? No', '一体化运行？否'], ['S3, retention or PB-scale? No', 'S3、数据保留或 PB 级？否'], ['Scale-out NAS', '横向扩展 NAS', 'good']],
      pick: { en: 'Scale-out NAS (shared-nothing or partitioned)', zh: '横向扩展 NAS（无共享或分区式）' }, cell: { en: 'Scale-out: ● for backup, AI data load and checkpoints; ◐ for VMs and containers', zh: '横向扩展：备份、AI 数据加载和检查点为 ●；虚拟机和容器为 ◐' },
      en: `<p><strong>Why:</strong> shares that outgrow one array want capacity and bandwidth that grow node by node in one namespace. Classic NAS has a single-head problem — each mount goes to one server — which scale-out spreads across nodes.</p><p><strong>Then test:</strong> failure domain (a node failure puts a slice of the namespace into rebuild) and whether the estate will soon need S3 or PB-scale retention, which pushes part of it to object.</p><p><strong>Who competes:</strong> Everpure FlashBlade//S and //E (partitioned scale-out; Everpure says “partitioned-writer”) against Dell PowerScale, NetApp ONTAP clusters, Qumulo and WEKA.</p>`,
      zh: `<p><strong>原因：</strong>超出单台阵列能力的文件共享，需要在同一命名空间内逐节点增长的容量和带宽。传统 NAS 有“单机头”问题——每个挂载只连一台服务器——横向扩展则把负载分散到多个节点上。</p><p><strong>随后检验：</strong>故障域（节点故障会让命名空间的一部分进入重建），以及该环境是否很快需要 S3 或 PB 级数据保留——这会把其中一部分推向对象存储。</p><p><strong>谁在竞争：</strong>Everpure FlashBlade//S 和 //E（分区式横向扩展；Everpure 称之为“partitioned-writer”）对阵 Dell PowerScale、NetApp ONTAP 集群、Qumulo 和 WEKA。</p>` }) },
    { key: 'backup', label: { en: 'Backup target and archive', zh: '备份目标与归档' }, card: scnCard({
      path: [NOLAT, ['TB/s into one namespace? No', 'TB/s 写入同一命名空间？否'], ['One estate? No', '一体化运行？否'], ['S3, retention or PB-scale? Yes', 'S3、数据保留或 PB 级？是'], ['Object storage', '对象存储', 'good']],
      pick: { en: 'Object storage', zh: '对象存储' }, cell: { en: 'Backup: object, scale-out, DASE ●. Archive: object ●', zh: '备份：对象、横向扩展、DASE 均为 ●；归档：对象 ●' },
      en: `<p><strong>Why:</strong> immutability, the lowest $/TB and wide or geo erasure codes (1.3–1.5× raw). For restore speed, scale-out and DASE also rate ●; scale-up is ◐ — fast restores, pricey per TB.</p><p><strong>Then test the failure domain:</strong> geo-EC 6+3 across three sites stores 1.5× raw instead of 3× for three copies, but every read crosses the WAN and, after a site loss, rebuilding 5 PB moves 10 PB — about 9.3 days at 100 Gb/s with zero margin left.</p><p><strong>Who competes:</strong> FlashBlade S3 (and FlashArray S3 since 2025) on restore speed, against Dell ObjectScale, NetApp StorageGRID, Cloudian, Scality, MinIO and AWS S3 on $/TB.</p>`,
      zh: `<p><strong>原因：</strong>不可变性、最低的 $/TB，以及宽条带或跨地域纠删码（原始容量 1.3–1.5 倍）。若看重恢复速度，横向扩展和 DASE 同样为 ●；纵向扩展为 ◐——恢复快，但每 TB 价格高。</p><p><strong>随后检验故障域：</strong>跨三个站点的地理 EC 6+3 只需 1.5 倍原始容量（三副本为 3 倍），但每次读取都要跨广域网；一旦丢失一个站点，重建 5 PB 需要搬运 10 PB——按 100 Gb/s 计算约 9.3 天，期间没有任何余量。</p><p><strong>谁在竞争：</strong>FlashBlade S3（以及 2025 年起的 FlashArray S3）以恢复速度竞争，对手 Dell ObjectScale、NetApp StorageGRID、Cloudian、Scality、MinIO 和 AWS S3 则以 $/TB 竞争。</p>` }) },
    { key: 'train', label: { en: 'Lab training cluster with an HPC team', zh: '有 HPC 团队的实验室训练集群' }, card: scnCard({
      path: [NOLAT, ['TB/s into one namespace? Yes', 'TB/s 写入同一命名空间？是'], ['Shared-file writes + HPC team? Yes', '共享文件写入 + HPC 团队？是'], ['Parallel file system', '并行文件系统', 'good']],
      pick: { en: 'Parallel file system', zh: '并行文件系统' }, cell: { en: 'Training and checkpointing: parallel FS, DASE, scale-out ●', zh: '训练与检查点：并行文件系统、DASE、横向扩展均为 ●' },
      en: `<p><strong>Why:</strong> throughput is the reverse of latency. A 405B-parameter checkpoint (~6.5 TB) takes ≈325 s at an illustrative 20 GB/s single-array figure and ≈7 s at the ≈942 GB/s (877.5 GiB/s) that 30 FlashBlade//EXA data nodes posted in MLPerf Storage v3.0. Parallel paths are the whole case.</p><p><strong>Then test:</strong> are kernel clients allowed on the GPU nodes, and who handles evictions and stripe tuning? Is the dataset billions of small files (try the calculator)? Do many ranks write one shared file, which needs coherent locking?</p><p><strong>Who competes:</strong> DDN EXAScaler (Lustre), IBM Storage Scale, WEKA — and FlashBlade//EXA, a pNFS split with the stock client that removes the kernel-module tax but also Lustre’s coherent shared-file locking, the likely first objection.</p>`,
      zh: `<p><strong>原因：</strong>吞吐量问题与延迟问题恰好相反。一个 405B 参数模型的检查点（约 6.5 TB），按示意性的单阵列 20 GB/s 需约 325 s；按 30 个 FlashBlade//EXA 数据节点在 MLPerf Storage v3.0 中取得的约 942 GB/s（877.5 GiB/s）计算，仅需约 7 s。这就是并行路径的全部理由。</p><p><strong>随后检验：</strong>GPU 节点上是否允许安装内核客户端？由谁处理客户端驱逐和条带调优？数据集是否由数十亿个小文件组成（可试试计算器）？是否有许多 rank 写同一个共享文件——这需要一致性锁？</p><p><strong>谁在竞争：</strong>DDN EXAScaler（Lustre）、IBM Storage Scale、WEKA——以及 FlashBlade//EXA：它是使用标准客户端的 pNFS 分离式设计，免去了内核模块之累，但也失去了 Lustre 的共享文件一致性锁，这很可能是买家的第一个异议。</p>` }) },
    { key: 'neo', label: { en: 'Multi-tenant neocloud', zh: '多租户新兴 GPU 云' }, card: scnCard({
      path: [NOLAT, ['TB/s into one namespace? Yes', 'TB/s 写入同一命名空间？是'], ['Shared-file writes + HPC team? No', '共享文件写入 + HPC 团队？否'], ['DASE or pNFS split', 'DASE 或 pNFS 分离式', 'good']],
      pick: { en: 'DASE or pNFS-style split', zh: 'DASE 或 pNFS 式分离' }, cell: { en: 'Training, checkpoints, KV cache: DASE ●', zh: '训练、检查点、KV 缓存：DASE 均为 ●' },
      en: `<p><strong>Why:</strong> a kernel module on thousands of tenant GPU nodes is a security and change-control burden neoclouds dislike, and multi-tenancy came late to Lustre. DASE (VAST) and pNFS splits (FlashBlade//EXA, Hammerspace) keep standard clients. CoreWeave’s reported US$1.17B agreement with VAST shows the one-platform model at work.</p><p><strong>Then test:</strong> failure domain — a failed DASE enclosure puts a slice of a giant namespace into rebuild, and EXA’s data-node protection is not yet publicly documented; operating model — EXA customers still run an RDMA data fabric and source and operate the data-node servers.</p><p><strong>Note:</strong> EXA is a pNFS metadata/data split, not DASE; Everpure sells no DASE system.</p>`,
      zh: `<p><strong>原因：</strong>在数千个租户 GPU 节点上部署内核模块，是新兴 GPU 云所厌恶的安全与变更管控负担，而 Lustre 的多租户能力来得较晚。DASE（VAST）和 pNFS 分离式设计（FlashBlade//EXA、Hammerspace）都使用标准客户端。据报道 CoreWeave 与 VAST 签订的 US$1.17B 协议，展示了“单一平台”模式的实际运作。</p><p><strong>随后检验：</strong>故障域——一个 DASE 机柜故障会让巨型命名空间的一部分进入重建，而 EXA 的数据节点保护机制尚未公开记录；运维模式——EXA 客户仍需运行 RDMA 数据网络，并自行采购和运维数据节点服务器。</p><p><strong>注意：</strong>EXA 是 pNFS 元数据/数据分离式设计，而非 DASE；Everpure 不销售 DASE 系统。</p>` }) },
    { key: 'kv', label: { en: 'Inference KV-cache tier', zh: '推理 KV 缓存层' }, card: scnCard({
      path: [NOLAT, ['TB/s into one namespace? Yes', 'TB/s 写入同一命名空间？是'], ['Shared-file writes + HPC team? No', '共享文件写入 + HPC 团队？否'], ['DASE or pNFS split', 'DASE 或 pNFS 分离式', 'good']],
      pick: { en: 'DASE first; parallel FS and object as tiers', zh: '首选 DASE；并行文件系统与对象存储作为分层' }, cell: { en: 'KV cache: DASE ●; scale-up, scale-out, parallel FS, object ◐', zh: 'KV 缓存：DASE ●；纵向扩展、横向扩展、并行文件系统、对象 ◐' },
      en: `<p><strong>Why:</strong> KV caches create millions of small, latency-sensitive blocks that any inference server may need. DASE rates ● because any node reaches shared flash. A parallel file system has the bandwidth — EXA led the MLPerf Storage v3.0 KV-cache read test — but this is newer ground than streaming checkpoints; object suits colder, latency-tolerant tiers.</p><p><strong>Everpure’s position:</strong> PureKVA 1.0 reached GA in June 2026, and the company says the “up to 20×” release was delivered in Q3 FY27. Its own published test is more modest: 1.7–2× faster than LMCache. Closing this cell faster is an option a strategy team might evaluate, based on public information.</p>`,
      zh: `<p><strong>原因：</strong>KV 缓存会产生数以百万计、对延迟敏感的小块，任何一台推理服务器都可能需要。DASE 得 ●，因为任一节点都能访问共享闪存。并行文件系统带宽足够——EXA 在 MLPerf Storage v3.0 的 KV 缓存读取测试中领先——但这相比流式写入检查点仍属较新的领域；对象存储适合较冷、能容忍延迟的分层。</p><p><strong>Everpure 的位置：</strong>PureKVA 1.0 于 2026 年 6 月 GA，公司称“最高 20 倍”的版本已在 Q3 FY27 交付。其自行公布的测试结果较为温和：比 LMCache 快 1.7–2 倍。基于公开信息，更快地补齐这一单元格是战略团队可能评估的选项。</p>` }) },
    { key: 'rag', label: { en: 'Enterprise RAG assistant', zh: '企业 RAG 助手' }, card: scnCard({
      path: [['Split the workload', '拆分工作负载'], ['Vector index: latency-critical? Yes', '向量索引：延迟关键？是'], ['Scale-up', '纵向扩展', 'good'], ['Corpus: S3 or PB-scale? Yes', '语料：S3 或 PB 级？是'], ['Object', '对象', 'good']],
      pick: { en: 'Two rows: array for the index, object for the corpus', zh: '两行：索引用阵列，语料用对象存储' }, cell: { en: 'RAG: scale-up ●, object ●; parallel FS ○', zh: 'RAG：纵向扩展 ●、对象 ●；并行文件系统 ○' },
      en: `<p><strong>Why:</strong> AI is not one workload. A vector database is a database: its hot index lives in DRAM or low-latency block, which arrays serve well. The source corpus belongs in object (or file); AWS made S3 Vectors GA in December 2025 with up to two billion vectors per index, pulling object further into this column. Parallel file systems rate ○: many small documents strain metadata.</p><p><strong>Then test:</strong> is it really an AI problem? An enterprise “AI storage” request is often mostly capacity and governance.</p><p><strong>Everpure’s play:</strong> FlashArray for vector-database block, FlashBlade S3/NFS for the corpus.</p>`,
      zh: `<p><strong>原因：</strong>AI 并非单一工作负载。向量数据库本质上是数据库：其热索引驻留在 DRAM 或低延迟块存储上，阵列很擅长提供这类服务。源语料应放在对象（或文件）存储中；AWS 于 2025 年 12 月正式推出 S3 Vectors，每个索引最多支持二十亿个向量，把对象存储进一步拉进这一列。并行文件系统为 ○：大量小文档会给元数据带来压力。</p><p><strong>随后检验：</strong>这真的是 AI 问题吗？企业提出的“AI 存储”需求，往往主要是容量和治理问题。</p><p><strong>Everpure 的打法：</strong>向量数据库的块存储用 FlashArray，语料用 FlashBlade S3/NFS。</p>` }) },
    { key: 'small', label: { en: 'Where the tree breaks: billions of small files', zh: '决策树失灵之处：数十亿个小文件' }, card: scnCard({
      path: [['TB/s into one namespace? Looks like yes', 'TB/s 写入同一命名空间？看似是'], ['Actually metadata-bound', '实际受元数据限制', 'bad']],
      pick: { en: 'Size the metadata tier, not just bandwidth', zh: '按元数据层而非仅按带宽选型' }, cell: { en: 'Training: parallel FS ● on bandwidth — RAG column shows its ○ on small files', zh: '训练：并行文件系统按带宽为 ●——RAG 一列显示其在小文件上为 ○' },
      en: `<p><strong>Why:</strong> small-file AI datasets look throughput-bound but are metadata-bound. At 1 million metadata ops/s and 4 operations per file, 113 KB files deliver ~28 GB/s from a 500 GB/s system — 6% of the bandwidth paid for.</p><p><strong>What to ask:</strong> creates/s and stats/s per metadata tier, in one directory and in many, beside TB/s. <strong>What to change:</strong> pack samples into large shards (~2,000× fewer metadata operations) where the workflow allows; curation, RAG corpora and checkpoints often do not.</p><p><strong>Everpure’s angle:</strong> FlashBlade//EXA’s Purity metadata core is pitched at exactly this weakness (company-stated); WEKA (sharded metadata) and VAST (metadata in shared SCM) make the same argument.</p>`,
      zh: `<p><strong>原因：</strong>小文件 AI 数据集看似受吞吐量限制，实则受元数据限制。在每秒 100 万次元数据操作、每个文件 4 次操作的情况下，113 KB 的文件只能让一套 500 GB/s 的系统交付约 28 GB/s——仅为所购带宽的 6%。</p><p><strong>该问什么：</strong>除 TB/s 外，还要问元数据层的每秒 create 和 stat 次数，包括单目录和多目录两种情形。<strong>该改什么：</strong>在流程允许的地方把样本打包成大分片（元数据操作减少约 2,000 倍）；数据整理、RAG 语料和检查点往往做不到。</p><p><strong>Everpure 的切入点：</strong>FlashBlade//EXA 的 Purity 元数据核心正是针对这一弱点（公司自述）；WEKA（分片元数据）和 VAST（共享 SCM 中的元数据）也提出了同样的论点。</p>` }) },
  ];

  function chooseHTML() {
    return TB(
      `<p>Seven architectures cover almost every deal, and each has a home workload and a wall. Read the heatmap by <strong>row</strong> (a workload) to see which architectures compete for it, and by <strong>column</strong> for an architecture’s home turf. Most rows have two or three credible answers, not one — and AI is not one workload: data loading, checkpointing, KV-cache serving and RAG land in different cells, so “AI storage” is a portfolio question.</p>`,
      `<p>七种架构几乎覆盖所有交易，每一种都有其主场工作负载和难以逾越的“墙”。按<strong>行</strong>（某个工作负载）阅读热力图，可看出哪些架构在争夺它；按<strong>列</strong>阅读，可看出某种架构的主场。大多数行都有两三个可信答案，而非唯一答案——而且 AI 并非单一工作负载：数据加载、检查点保存、KV 缓存服务和 RAG 分别落在不同的单元格中，因此“AI 存储”是一个产品组合问题。</p>`) +
      `<div id="${SID}-mx"></div>` +
      `<div class="small">${T('Symbols as in the atlas: ● natural fit (what the architecture was built for) · ◐ workable with caveats or vendor-dependent · ○ poor fit, usually the wrong tool. Typical 2026 deployments, not benchmarks; a strong product can beat its column. The SDS / HCI column rates HCI and container-native SDS — software-only products such as WEKA, Ceph or VAST’s software route are rated in the column of their architecture.', '符号与图谱一致：● 天然契合（该架构的设计初衷）· ◐ 可用但有附加条件，或取决于厂商 · ○ 契合度差，通常是选错了工具。针对 2026 年的典型部署，并非基准测试；强势产品可以超越其所在列的水平。SDS / HCI 一列评价的是 HCI 和容器原生 SDS——WEKA、Ceph 或 VAST 纯软件路线等软件产品按其所属架构的列评级。')} ${UI.claim('judgment')}</div>` +
      UI.acc({ en: 'Why the contentious cells are rated that way', zh: '有争议的单元格为何这样评级' }, TB(
        `<ul><li><strong>Scale-up gets ● for RAG/vector</strong>: a vector database is a database; its hot index wants DRAM or low-latency block. The corpus belongs in object, which also gets ●.</li><li><strong>Shared-nothing and DASE get ◐, not ○, for OLTP</strong>: block SDS such as Dell PowerFlex runs production databases and VAST added NVMe/TCP block in 2025 — but every I/O crosses a back-end hop.</li><li><strong>Object gets ◐ for training and checkpointing</strong>: many labs stream shards from S3 and upload checkpoints asynchronously; synchronous writes and small-file random access are the caveat.</li><li><strong>Parallel FS gets ◐ for KV cache</strong>: the bandwidth is there, but millions of small, latency-sensitive blocks are newer ground than checkpoints.</li><li><strong>Cloud block gets ● for OLTP despite cost</strong>: the objection is price per IOPS, not fit.</li></ul>`,
        `<ul><li><strong>纵向扩展在 RAG/向量上得 ●</strong>：向量数据库本质上是数据库，其热索引需要 DRAM 或低延迟块存储。语料则应放在对象存储中，因此对象同样得 ●。</li><li><strong>无共享和 DASE 在 OLTP 上得 ◐ 而非 ○</strong>：Dell PowerFlex 等块 SDS 在运行生产数据库，VAST 也于 2025 年加入了 NVMe/TCP 块存储——但每次 I/O 都要经过一次后端跳转。</li><li><strong>对象在训练和检查点上得 ◐</strong>：许多实验室从 S3 流式读取分片，并异步上传检查点；附加条件是同步写入和小文件随机访问。</li><li><strong>并行文件系统在 KV 缓存上得 ◐</strong>：带宽是够的，但数以百万计、对延迟敏感的小块，相比检查点仍属较新的领域。</li><li><strong>云块存储虽然成本高，在 OLTP 上仍得 ●</strong>：异议在于每 IOPS 的价格，而非契合度。</li></ul>`)) +
      `<h3>${T('The five questions that actually decide a deal', '真正决定一笔交易的五个问题')}</h3>` +
      UI.table([{ en: 'Question', zh: '问题' }, { en: 'What to ask', zh: '要问什么' }, { en: 'Pushes toward', zh: '倾向于' }], [
        [{ en: '1. Scale', zh: '1. 规模' }, T('Capacity today and in three years; how many clients', '当前和三年后的容量；有多少客户端'), T('&lt;~2 PB and tens of hosts → scale-up; multi-PB and thousands of clients → scale-out, DASE, parallel FS, object', '&lt;~2 PB、数十台主机 → 纵向扩展；多 PB、数千个客户端 → 横向扩展、DASE、并行文件系统、对象')],
        [{ en: '2. Protocol', zh: '2. 协议' }, T('Block, NFS/SMB, POSIX shared-file, S3', '块、NFS/SMB、POSIX 共享文件、S3'), T('Block → scale-up or cloud block; S3 → object; shared-file writes from many nodes → parallel FS', '块 → 纵向扩展或云块存储；S3 → 对象；多节点共享文件写入 → 并行文件系统')],
        [{ en: '3. Latency vs throughput', zh: '3. 延迟 vs 吞吐量' }, T('A p99 latency target, or aggregate GB/s?', 'p99 延迟目标，还是聚合 GB/s？'), T('Latency → fewest hops (scale-up); throughput → most parallel paths (parallel FS, DASE)', '延迟 → 跳数最少（纵向扩展）；吞吐量 → 并行路径最多（并行文件系统、DASE）')],
        [{ en: '4. Failure domain', zh: '4. 故障域' }, T('What may one fault take down, and how long is a rebuild?', '单个故障可能拖垮什么？重建需要多久？'), T('Small blast radius → many small arrays; wide EC → big shared pools', '爆炸半径小 → 多个小阵列；宽 EC → 大型共享池')],
        [{ en: '5. Operating model and economics', zh: '5. 运维模式与经济性' }, T('Who runs it; are kernel clients allowed; capex or service?', '由谁运维；是否允许内核客户端；资本支出还是服务？'), T('Thin team → appliance or cloud; HPC team → parallel FS; cost per TB → object/QLC', '团队精简 → 一体机或云；有 HPC 团队 → 并行文件系统；看重每 TB 成本 → 对象/QLC')],
      ]) +
      UI.callout('example',
        `<p>The first three questions narrow the matrix to one or two columns; the last two usually choose between them. The deepest split is physics. <strong>Latency:</strong> a 4 KB write on a networked all-flash array completes in roughly 100–250 µs and each extra fabric hop adds tens of microseconds. <strong>Throughput:</strong> a 405B-parameter checkpoint is ~405e9 × 16 bytes ≈ 6.5 TB — ≈325 s at an illustrative 20 GB/s single array, ≈7 s at the ≈942 GB/s of 30 FlashBlade//EXA data nodes in MLPerf Storage v3.0. Bridge: HBM wins bandwidth by going wide, DDR wins cost and capacity; no single interface wins both.</p>`,
        `<p>前三个问题把矩阵缩小到一两列；后两个问题通常在其中做出选择。最深的分野来自物理规律。<strong>延迟：</strong>在联网的全闪存阵列上，一次 4 KB 写入约在 100–250 µs 内完成，每多一次网络跳转增加数十微秒。<strong>吞吐量：</strong>一个 405B 参数模型的检查点约为 405e9 × 16 bytes ≈ 6.5 TB——按示意性的单阵列 20 GB/s 需约 325 s，按 30 个 FlashBlade//EXA 数据节点在 MLPerf Storage v3.0 中的约 942 GB/s 仅需约 7 s。半导体类比：HBM 靠加宽接口赢得带宽，DDR 在成本和容量上胜出；没有任何单一接口能两者兼得。</p>`) +
      UI.figure(treeSvg, { en: 'The decision tree (redrawn from atlas Ch 24) picks a starting column; failure-domain and economics questions then test it, and real estates usually end with two or three.', zh: '决策树（据图谱第 24 章重绘）给出起始列；随后用故障域和经济性问题加以检验，实际环境通常最终会用到两三列。' }) +
      `<div id="${SID}-scn"></div>` +
      `<h3>${T('Where Everpure sits', 'Everpure 的位置')}</h3>` +
      UI.table([{ en: 'Architecture', zh: '架构' }, { en: 'Everpure', zh: 'Everpure' }, { en: 'Incumbents', zh: '传统厂商' }, { en: 'AI-native, software and cloud', zh: 'AI 原生、软件及云厂商' }], [
        [{ en: 'Scale-up dual-controller', zh: '纵向扩展双控制器' }, 'FlashArray //X, //C, //XL, //E, //ST', T('Dell PowerStore, PowerMax; NetApp AFF/ASA; HPE Alletra MP B10000; IBM FlashSystem', 'Dell PowerStore、PowerMax；NetApp AFF/ASA；HPE Alletra MP B10000；IBM FlashSystem'), '—'],
        [{ en: 'Scale-out (shared-nothing or partitioned)', zh: '横向扩展（无共享或分区式）' }, T('FlashBlade//S, //E (“partitioned-writer”)', 'FlashBlade//S、//E（“partitioned-writer”）'), T('Dell PowerScale; NetApp ONTAP clusters', 'Dell PowerScale；NetApp ONTAP 集群'), 'WEKA NeuralMesh, Qumulo, Ceph'],
        ['DASE', T('None — EXA splits metadata from data instead', '无——EXA 改为将元数据与数据分离'), T('NetApp AFX; HPE Alletra MP X10000', 'NetApp AFX；HPE Alletra MP X10000'), 'VAST Data'],
        [{ en: 'Parallel file system', zh: '并行文件系统' }, T('FlashBlade//EXA (pNFS metadata/data split)', 'FlashBlade//EXA（pNFS 元数据/数据分离）'), T('Dell PowerScale pNFS / Lightning; HPE Cray E2000 (Lustre); IBM Storage Scale', 'Dell PowerScale pNFS / Lightning；HPE Cray E2000（Lustre）；IBM Storage Scale'), 'DDN EXAScaler, BeeGFS, Hammerspace'],
        [{ en: 'Object', zh: '对象' }, T('FlashBlade S3; FlashArray S3', 'FlashBlade S3；FlashArray S3'), T('Dell ObjectScale; NetApp StorageGRID; HPE X10000', 'Dell ObjectScale；NetApp StorageGRID；HPE X10000'), 'AWS S3, MinIO AIStor, Cloudian, Scality, DDN Infinia'],
        ['SDS / HCI', T('Portworx; FlashArray behind Nutanix', 'Portworx；作为 Nutanix 后端的 FlashArray'), T('Nutanix; VMware vSAN (Broadcom)', 'Nutanix；VMware vSAN（Broadcom）'), T('Ceph (Red Hat and IBM distributions)', 'Ceph（Red Hat 和 IBM 发行版）')],
        [{ en: 'Cloud block', zh: '云块存储' }, T('Pure Storage Cloud Dedicated (ex-Cloud Block Store) and Azure Native', 'Pure Storage Cloud Dedicated（原 Cloud Block Store）及 Azure Native'), T('NetApp ONTAP in hyperscaler clouds', '超大规模云中的 NetApp ONTAP'), 'AWS EBS, Azure Managed Disks, Google Hyperdisk'],
      ]) +
      UI.callout('why',
        `<p>Everpure covers five of the seven columns natively, plus the SDS half of SDS/HCI with Portworx and the HCI half by partnership; DASE is the column it competes against rather than in. FlashBlade//S and //E partition namespace and write ownership into “authorities” on blades while Purity pools flash and NVRAM across the chassis — softening the scale-out column’s rebuild and hot-spot caveats without changing its OLTP or archive cells. Steelman VAST: one DASE system covers most of the AI half of the heatmap with one namespace and one reduction domain, which suits neoclouds. Steelman Dell and NetApp: a native product in nearly every column under one contract. Everpure’s counter: one OS family (Purity) across FlashArray and FlashBlade — including EXA’s metadata core, though not its Linux data nodes — one control plane (Pure1, Fusion) and DirectFlash media economics. Options a strategy team might evaluate, based on public information: close the KV-cache cell faster, use Portworx’s VM-to-Kubernetes cell to pull arrays through, and keep “unified” messaging behind per-workload proof points.</p>`,
        `<p>Everpure 原生覆盖七列中的五列，另外以 Portworx 覆盖 SDS/HCI 中的 SDS 部分，并通过合作覆盖其中的 HCI 部分；DASE 是它与之竞争、而非身处其中的一列。FlashBlade//S 和 //E 把命名空间和写入所有权划分为运行在刀片上的“authorities”，同时由 Purity 在整个机箱范围内池化闪存和 NVRAM——这缓解了横向扩展一列在重建和热点方面的附加条件，但不改变其 OLTP 和归档单元格的评级。为 VAST 构建最强版本论证：一套 DASE 系统以单一命名空间和单一数据缩减域覆盖热力图中 AI 一半的大部分，非常适合新兴 GPU 云。为 Dell 和 NetApp 构建最强版本论证：在一份合同下，几乎每一列都有原生产品。Everpure 的反驳是：FlashArray 和 FlashBlade 运行同一个操作系统家族（Purity）——包括 EXA 的元数据核心，但不包括其 Linux 数据节点——加上统一的控制平面（Pure1、Fusion）和 DirectFlash 的介质经济性。基于公开信息，战略团队可能评估的选项包括：更快地补齐 KV 缓存单元格；利用 Portworx 在“虚拟机迁往 Kubernetes”单元格中的优势带动阵列销售；以及让“统一”的营销话术以逐个工作负载的实证为支撑。</p>`) +
      UI.callout('caution',
        `<p>Test any “unified” claim against the matrix: which column was the protocol <em>added</em> for, and do its latency and ${G('arch2_fd', 'failure domain')} match a native design? Don’t say “one platform for every workload” — no architecture rates ● everywhere, Everpure’s included. Don’t say “FlashBlade is Everpure’s shared-everything answer to VAST” — FlashBlade//S is partitioned scale-out and EXA a metadata/data split; neither is DASE. And don’t say “parallel file systems are legacy HPC” — they lead AI checkpointing benchmarks.</p>`,
        `<p>用矩阵检验任何“统一”的说法：该协议是为哪一列<em>追加</em>的？它的延迟和${G('arch2_fd', '故障域')}能否与原生设计相匹配？不要说“一个平台通吃所有工作负载”——没有任何架构在每一行都是 ●，Everpure 的也不例外。不要说“FlashBlade 是 Everpure 针对 VAST 的全共享方案”——FlashBlade//S 是分区式横向扩展，EXA 是元数据/数据分离；两者都不是 DASE。也不要说“并行文件系统是过时的 HPC 技术”——它们在 AI 检查点基准测试中处于领先地位。</p>`) +
      `<h3>${T('If you remember five things', '如果只记住五件事')}</h3>` +
      UI.keypoints([
        ['<strong>Parallel file systems split metadata from data:</strong> one MDS round trip per file, then clients stripe directly across many data servers — multi-TB/s, at the price of kernel clients, metadata serialization and small-file pain. FlashBlade//EXA keeps the split with a stock pNFS client; it is not DASE.',
          '<strong>并行文件系统把元数据与数据分开：</strong>每个文件只需一次 MDS 往返，之后客户端直接在众多数据服务器上条带化读写——带来数 TB/s 的带宽，代价是内核客户端、元数据串行化和小文件之痛。FlashBlade//EXA 以标准 pNFS 客户端保留了这一拆分；它不是 DASE。'],
        ['<strong>An object store is gateways + index + erasure-coded data nodes</strong>, and the index (object count, LIST, small PUTs) decides most outcomes. All-flash has turned “cheap and deep” into a performance contest, while geo-EC trades raw capacity for WAN reads and multi-day site rebuilds.',
          '<strong>对象存储 = 网关 + 索引 + 纠删码数据节点</strong>，而索引（对象数量、LIST、小 PUT）决定了大部分结果。全闪存已把“便宜大容量”变成了性能竞赛；跨地域 EC 则以广域网读取和长达数日的站点重建，换取原始容量的节省。'],
        ['<strong>SDS, HCI and cloud block package the same idea differently.</strong> HCI’s wall is coupled scaling (81% idle cores in the worked example); software-only wins margin %, appliances win gross profit per deal and media control; Broadcom’s VMware reset reopened “HCI vs array.”',
          '<strong>SDS、HCI 和云块存储是同一理念的不同打包方式。</strong>HCI 的瓶颈在于耦合扩展（算例中 81% 的核心闲置）；纯软件赢在毛利率百分比，一体机赢在单笔交易毛利润额和介质控制权；Broadcom 对 VMware 的授权重置重新打开了“HCI 还是阵列”之争。'],
        ['<strong>Metadata is the hidden bottleneck:</strong> throughput = min(bandwidth, metadata ops/s × file size ÷ ops per file). Below the crossover size TB/s is irrelevant — ask for creates/s and stats/s. And durability nines are modelled, availability nines measured.',
          '<strong>元数据是隐藏的瓶颈：</strong>吞吐量 = min(带宽, 每秒元数据操作数 × 文件大小 ÷ 每个文件的操作数)。低于交叉点文件大小时，TB/s 毫无意义——要问每秒 create 和 stat 次数。另外，持久性的 9 是建模出来的，可用性的 9 是测量出来的。'],
        ['<strong>Choose with five questions</strong> — scale, protocol, latency vs throughput, failure domain, operating model and economics. AI is not one workload, so “AI storage” is a portfolio question, and no architecture (Everpure’s included) is ● everywhere.',
          '<strong>用五个问题做选择</strong>——规模、协议、延迟还是吞吐量、故障域、运维模式与经济性。AI 并非单一工作负载，因此“AI 存储”是一个产品组合问题；没有任何架构（包括 Everpure 的）能在每一处都得 ●。'],
      ]);
  }

  // ====================================================================== section registration
  Atlas.addSection({
    id: SID, order: 21, group: 'learn', num: '3',
    kicker: { en: 'Part 3 · Architectures II', zh: '第 3 部分 · 架构（下）' },
    title: { en: 'Parallel file systems, object storage, software-defined — and how to choose', zh: '并行文件系统、对象存储、软件定义——以及如何选择' },
    navTitle: { en: 'Architectures II', zh: '架构（下）' },
    lede: { en: 'Three more architectures — the parallel file system, the object store, and software-defined/HCI/cloud block — then the hidden bottleneck (metadata) and a decision matrix that maps workloads to architectures.', zh: '再讲三类架构——并行文件系统、对象存储，以及软件定义/HCI/云块存储——然后是隐藏的瓶颈（元数据），最后用一张决策矩阵把工作负载映射到架构。' },
    minutes: 12, chapters: [17, 18, 19, 20, 21, 24],
    subs: [
      { id: 'pfs', title: { en: 'Parallel file systems', zh: '并行文件系统' } },
      { id: 'object', title: { en: 'Object storage', zh: '对象存储' } },
      { id: 'sds', title: { en: 'SDS, HCI and cloud block', zh: 'SDS、HCI 与云块存储' } },
      { id: 'metadata', title: { en: 'Metadata and durability', zh: '元数据与持久性' } },
      { id: 'choose', title: { en: 'Decision matrix', zh: '决策矩阵' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'pfs', { en: 'Parallel file systems: split “where” from “the bytes”', zh: '并行文件系统：把“在哪里”与“字节本身”分开' }, pfsHTML()) +
        UI.sub(SID, 'object', { en: 'Object storage internals', zh: '对象存储的内部机制' }, objectHTML()) +
        UI.sub(SID, 'sds', { en: 'Software-defined storage, HCI and cloud block', zh: '软件定义存储、HCI 与云块存储' }, sdsHTML()) +
        UI.sub(SID, 'metadata', { en: 'Metadata, the hidden bottleneck — and what “nines” mean', zh: '元数据：隐藏的瓶颈——以及“几个 9”的含义' }, metadataHTML()) +
        UI.sub(SID, 'choose', { en: 'How to choose: the architecture decision matrix', zh: '如何选择：架构决策矩阵' }, chooseHTML());
      UI.walkthrough(root.querySelector(`#${SID}-wt-pfs`), {
        title: { en: 'Walk through a Lustre-style parallel file system', zh: '逐步看懂 Lustre 式并行文件系统' },
        svg: pfsSvg, modes: pfsModes,
        note: { en: 'Lustre is the reference design (atlas Ch 17); times and rates are the atlas’s illustrative worked examples, not benchmarks.', zh: 'Lustre 为参考设计（图谱第 17 章）；时间与速率为图谱中的示意算例，并非基准测试结果。' },
      });
      UI.walkthrough(root.querySelector(`#${SID}-wt-obj`), {
        title: { en: 'Walk through an object store', zh: '逐步看懂对象存储' },
        svg: objSvg, modes: objModes,
        note: { en: 'A generic design after atlas Ch 18; real products differ in where the index lives. Worked examples are illustrative.', zh: '依据图谱第 18 章绘制的通用设计；真实产品的差异主要在于索引放在哪里。算例为示意。' },
      });
      UI.calculator(root.querySelector(`#${SID}-calc-md`), mdCalc);
      UI.matrix(root.querySelector(`#${SID}-mx`), {
        rowHeader: { en: 'Workload ↓ · Architecture →', zh: '工作负载 ↓ · 架构 →' },
        cols: mxCols,
        groups: [{ key: 'ent', label: { en: 'Enterprise apps', zh: '企业应用' } }, { key: 'data', label: { en: 'Backup and archive', zh: '备份与归档' } }, { key: 'ai', label: { en: 'HPC and AI', zh: 'HPC 与 AI' } }],
        rows: mxRows, legend: false,
      });
      UI.scenarios(root.querySelector(`#${SID}-scn`), {
        prompt: { en: 'Pick a workload: the path through the decision tree, the starting architecture, and what to test next.', zh: '选择一个工作负载：查看它在决策树中的路径、起始架构，以及下一步要检验什么。' },
        items: scnItems,
      });
    },
  });
})();
