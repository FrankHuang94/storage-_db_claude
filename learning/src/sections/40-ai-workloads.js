/* Section 6: AI storage — workloads.
   The pipeline as eight workloads, the GPU data path (GPUDirect Storage), training checkpoints,
   inference KV cache and RAG / vectors / lakehouses.
   Sources: atlas Ch 11, 30, 31, 32, 33 and their Chinese translations. */
(function () {
  const SID = 'ai1';

  Atlas.addTerms({
    ai1_gds: { name: { en: 'GPUDirect Storage (GDS)', zh: 'GPUDirect Storage（GDS）' }, def: { en: 'NVIDIA software (the cuFile API) that lets a NIC or NVMe SSD DMA data straight into GPU memory over PCIe, skipping the host-memory bounce buffer. It raises what one GPU server can absorb; it does not make the storage system faster.', zh: 'NVIDIA 的软件（cuFile API），让网卡或 NVMe SSD 经 PCIe 直接把数据 DMA 写入 GPU 显存，跳过主机内存中的中转缓冲区。它提高单台 GPU 服务器的吸收能力，但不会让存储系统本身变快。' } },
    ai1_bounce: { name: { en: 'Bounce buffer', zh: '中转缓冲区（bounce buffer）' }, def: { en: 'A staging copy in host DRAM on the way to the GPU: data is written into DRAM, then read back and copied to HBM, so every byte crosses the memory bus twice.', zh: '数据送往 GPU 途中在主机 DRAM 中的暂存副本：先写入 DRAM，再读出并复制到 HBM，因此每个字节都要两次穿过内存总线。' } },
    ai1_ckpt: { name: { en: 'Checkpoint', zh: '检查点' }, def: { en: 'A saved copy of all training state needed to resume a run — weights plus optimizer state, roughly 14–16 bytes per parameter with mixed-precision Adam.', zh: '恢复训练所需全部状态的保存副本——权重加优化器状态，混合精度 Adam 下约为每参数 14–16 字节。' } },
    ai1_async: { name: { en: 'Asynchronous checkpointing', zh: '异步检查点' }, def: { en: 'GPUs copy their state into host memory in a second or two and keep training while CPU threads write it to storage in the background. It turns a burst-bandwidth problem into a sustained-drain one.', zh: 'GPU 在一两秒内把状态拷贝到主机内存后继续训练，由 CPU 线程在后台写入存储。它把突发带宽问题转化为持续排空问题。' } },
    ai1_young: { name: { en: 'Young’s formula', zh: 'Young 公式' }, def: { en: 'Optimal checkpoint interval ≈ √(2 × GPU stall per checkpoint × mean time between job-killing failures). It balances time spent saving against work redone after a failure.', zh: '最优检查点间隔 ≈ √(2 × 每次检查点的 GPU 停顿 × 导致作业中止的平均故障间隔)。它在保存所花时间与故障后需重做的工作之间求平衡。' } },
    ai1_kv: { name: { en: 'KV cache', zh: 'KV 缓存' }, def: { en: 'The attention keys and values of every token so far in a conversation, kept so the model does not recompute the history for each new token. Per token: 2 × layers × KV heads × head dimension × bytes per value.', zh: '一段对话中迄今每个 token 的注意力键和值，保存下来以免模型每生成一个新 token 都重算历史。每 token 大小 = 2 × 层数 × KV 头数 × 头维度 × 每值字节数。' } },
    ai1_prefill: { name: { en: 'Prefill vs decode', zh: '预填充与解码' }, def: { en: 'Prefill processes the whole prompt in parallel (compute-bound) and ends at the first token. Decode then generates one token per step, rereading all weights and all active KV every step (memory-bound).', zh: '预填充并行处理整个提示（受算力约束），在首个 token 处结束。随后解码每步生成一个 token，每一步都要重读全部权重和全部活跃 KV（受内存约束）。' } },
    ai1_ttft: { name: { en: 'Time to first token (TTFT)', zh: '首 token 延迟（TTFT）' }, def: { en: 'How long a user waits before the answer starts streaming. Prefill dominates it, so a KV-cache hit that skips prefill cuts it directly.', zh: '用户等到答案开始流式输出的时间。它主要由预填充决定，因此跳过预填充的 KV 缓存命中能直接缩短它。' } },
    ai1_nixl: { name: { en: 'Dynamo, KVBM and NIXL', zh: 'Dynamo、KVBM 与 NIXL' }, def: { en: 'NVIDIA’s open-source inference framework (Dynamo); its KV Block Manager, which tiers KV from G1 (HBM) to G4 (remote storage) (KVBM); and the transfer library with plug-in backends that moves the bytes (NIXL). A NIXL backend is where storage vendors plug in.', zh: 'NVIDIA 的开源推理框架（Dynamo）；其 KV Block Manager，在 G1（HBM）到 G4（远程存储）之间分层管理 KV（KVBM）；以及通过插件后端搬运字节的传输库（NIXL）。NIXL 后端正是存储厂商接入的位置。' } },
    ai1_ann: { name: { en: 'ANN index (HNSW, DiskANN)', zh: 'ANN 索引（HNSW、DiskANN）' }, def: { en: 'Approximate-nearest-neighbour index: gives up a few percent of recall for orders-of-magnitude faster vector search. HNSW is an in-DRAM graph; DiskANN keeps compressed codes in DRAM and the graph on SSD.', zh: '近似最近邻索引：牺牲几个百分点的召回率，换取数量级更快的向量检索。HNSW 是驻留 DRAM 的图；DiskANN 把压缩编码放在 DRAM、把图放在 SSD 上。' } },
    ai1_catalog: { name: { en: 'Table format and catalog (Iceberg)', zh: '表格式与目录（Iceberg）' }, def: { en: 'Apache Iceberg (like Delta Lake and Hudi) adds transactions, schema and time travel over plain Parquet or Lance files in object storage. A catalog atomically swaps the table’s root pointer and carries permissions and lineage — the control point.', zh: 'Apache Iceberg（与 Delta Lake、Hudi 类似）在对象存储中的普通 Parquet 或 Lance 文件之上增加事务、模式和时间旅行。目录（catalog）以原子方式切换表的根指针，并承载权限与数据血缘——它才是控制点。' } },
  });

  // ------------------------------------------------------------------ small helpers
  const fact = (lbl, val) => `<div><div class="lbl">${TX(lbl)}</div><div>${TX(val)}</div></div>`;
  const pill = (txt, tone) => `<span class="pill ${tone || ''}">${TX(txt)}</span>`;
  const rectS = (x, y, w, h, tone, dashed) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" style="fill:var(--${tone}-soft);stroke:var(--${tone});stroke-width:1.5${dashed ? ';stroke-dasharray:5 4' : ''}"/>`;
  const durL = (s, zh) => {
    if (!isFinite(s)) return '—';
    if (s < 1) return Fmt.sig(s, 2) + ' s';
    if (s < 120) return Fmt.num(s, s < 10 ? 1 : 0) + ' s';
    if (s < 7200) return Fmt.num(s / 60, 1) + (zh ? ' 分钟' : ' min');
    return Fmt.num(s / 3600, 1) + (zh ? ' 小时' : ' h');
  };
  const durT = s => { const a = durL(s, false), b = durL(s, true); return a === b ? a : T(a, b); };
  const fmtParams = b => (b >= 1000 ? +(b / 1000).toFixed(2) + 'T' : Fmt.num(b) + 'B');
  const ctxLabel = t => (t >= 1048576 ? (t / 1048576) + 'M' : (t / 1024) + 'K');
  const sessionsOf = v => Math.max(1, Math.round(Math.pow(10, v)));
  const fmtX = r => (r < 0.01 ? '<0.01×' : r < 10 ? Fmt.sig(r, 2) + '×' : Fmt.num(r, 0) + '×');
  const narrow = (html, px) => `<div style="max-width:${px || 760}px;margin:0 auto">${html}</div>`;
  /** Compact HTML bar list (crisp at any width; used inside calculators). rows: [{l:{en,zh}, v, c}] */
  const hbars = (title, rows, fmt) => {
    const max = Math.max(...rows.map(r => r.v), 1e-9);
    return `<div style="margin:2px 0 12px"><div class="small" style="font-weight:650;margin-bottom:6px">${TX(title)}</div>` +
      rows.map(r => `<div style="display:grid;grid-template-columns:minmax(96px,36%) minmax(0,1fr);gap:8px;align-items:center;font-size:12.5px;margin:4px 0">` +
        `<div style="color:var(--ink-2);line-height:1.3">${TX(r.l)}</div>` +
        `<div style="display:flex;align-items:center;gap:6px;min-width:0"><span style="display:block;flex:0 1 auto;height:12px;border-radius:3px;background:${r.c || 'var(--c-everpure)'};width:${(Math.max(0.6, 100 * r.v / max) * 0.75).toFixed(2)}%"></span>` +
        `<span style="font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums">${fmt(r.v)}</span></div></div>`).join('') + `</div>`;
  };

  // ================================================================== 1. PIPELINE
  const TIERS = [
    { key: 'lake', label: { en: 'Object lake (HDD/QLC)', zh: '对象数据湖（HDD/QLC）' } },
    { key: 'file', label: { en: 'Fast file / flash tier', zh: '高性能文件 / 闪存层' } },
    { key: 'local', label: { en: 'GPU-local NVMe', zh: 'GPU 本地 NVMe' } },
    { key: 'mem', label: { en: 'Host DRAM / HBM', zh: '主机 DRAM / HBM' } },
  ];
  const BOUND = {
    tp: { t: { en: 'Throughput-bound', zh: '受吞吐量约束' }, tone: 'accent' },
    lat: { t: { en: 'Latency-bound', zh: '受延迟约束' }, tone: 'warn' },
    both: { t: { en: 'Throughput + tail latency', zh: '吞吐量 + 尾延迟' }, tone: 'good' },
  };
  const VALUE_TRAIN = {
    pays: { en: 'GB/s to TB/s, NVIDIA certification', zh: '从 GB/s 到 TB/s 的带宽、NVIDIA 认证' },
    ep: { en: 'FlashBlade//S500, FlashBlade//EXA', zh: 'FlashBlade//S500、FlashBlade//EXA' },
    alt: { en: 'DDN EXAScaler, WEKA, VAST, IBM Storage Scale, Dell Lightning FS', zh: 'DDN EXAScaler、WEKA、VAST、IBM Storage Scale、Dell Lightning FS' },
    wins: { en: 'NVIDIA-aligned specialists', zh: '与 NVIDIA 深度绑定的专业厂商' },
  };
  const STAGES = [
    { key: 'ingest', label: { en: '1 · Ingest', zh: '1 · 数据摄取' }, bound: 'tp', read: 10, tiers: ['lake'],
      pattern: { en: 'Sequential and append-only: crawls, documents, images, video and logs land as large write-once objects.', zh: '顺序、仅追加：爬取数据、文档、图像、视频和日志以大型一次写入对象的形式落盘。' },
      sens: { en: '$/TB and aggregate write GB/s; latency barely matters', zh: '每 TB 成本与聚合写入 GB/s；延迟几乎无关紧要' },
      iface: { en: 'Object (S3 PUT, multipart) · MB–GB objects', zh: '对象（S3 PUT、分段上传）· MB–GB 级对象' },
      num: { en: 'Common Crawl’s January 2025 crawl alone held 3.0 billion pages and 460 TiB uncompressed.', zh: '仅 Common Crawl 2025 年 1 月的一次爬取就包含 30 亿个页面、460 TiB 未压缩数据。' },
      value: { pays: { en: '$/TB, durability, S3 compatibility', zh: '每 TB 成本、持久性、S3 兼容性' }, ep: { en: 'FlashBlade//E, FlashBlade S3, DirectFlash density', zh: 'FlashBlade//E、FlashBlade S3、DirectFlash 密度' },
        alt: { en: 'AWS S3 / Azure Blob (gravity, zero ops); HDD object stores (cheapest TB)', zh: 'AWS S3 / Azure Blob（数据引力、零运维）；HDD 对象存储（最便宜的 TB）' }, wins: { en: 'Hyperscalers in cloud; HDD object on-prem', zh: '云上是超大规模云厂商；本地是 HDD 对象存储' } } },
    { key: 'curate', label: { en: '2 · Curate & preprocess', zh: '2 · 整理与预处理' }, bound: 'tp', read: 60, tiers: ['lake', 'file'],
      pattern: { en: 'Repeated full scans — extract, filter, deduplicate, scrub PII, tokenize — that rewrite shards into Parquet. AI’s closest cousin to analytics.', zh: '反复的全量扫描——提取、过滤、去重、清洗 PII、分词——并把分片重写为 Parquet。这是 AI 中与分析型负载最接近的环节。' },
      sens: { en: 'Scan throughput and CPU/GPU', zh: '扫描吞吐量与 CPU/GPU' },
      iface: { en: 'Object + Parquet / table formats · 100 MB–1 GB shards', zh: '对象 + Parquet / 表格式 · 100 MB–1 GB 分片' },
      num: { en: 'FineWeb filtered 96 Common Crawl snapshots into 15T tokens, about 44 TB. Filtering, not tokenization, does the shrinking.', zh: 'FineWeb 把 96 个 Common Crawl 快照过滤成 15T token，约 44 TB。缩小数据量的是过滤，而不是分词。' },
      value: { pays: { en: 'Scan throughput, table formats, GPU pipelines', zh: '扫描吞吐量、表格式、GPU 流水线' }, ep: { en: 'Data Stream, built on NVIDIA’s AI Data Platform design', zh: 'Data Stream，基于 NVIDIA AI Data Platform 设计' },
        alt: { en: 'Lakehouse platforms on object storage; VAST’s database and compute layer', zh: '构建在对象存储上的湖仓平台；VAST 的数据库与计算层' }, wins: { en: 'Lakehouse software vendors', zh: '湖仓软件厂商' } } },
    { key: 'train', label: { en: '3 · Train: data loading', zh: '3 · 训练：数据加载' }, bound: 'both', read: 100, tiers: ['file', 'local'],
      pattern: { en: 'Thousands of GPUs read shuffled samples and almost never write. Images and video mean floods of small reads; LLM text is packed into large shards and is light.', zh: '数千块 GPU 读取打乱后的样本，几乎从不写入。图像和视频意味着海量小文件读取；LLM 文本被打包成大分片，负载较轻。' },
      sens: { en: 'Throughput and tail latency — a synchronous step waits for its slowest loader; metadata rate when files are tiny', zh: '吞吐量与尾延迟——同步训练步骤要等最慢的加载器；文件很小时还考验元数据速率' },
      iface: { en: 'POSIX / NFS / parallel FS, or S3 with a cache · KB samples to GB shards', zh: 'POSIX / NFS / 并行文件系统，或带缓存的 S3 · KB 级样本到 GB 级分片' },
      num: { en: 'Llama 3’s batch grew to 16M tokens per step: 64 MB at 4 bytes per token, so even one step per second is ~64 MB/s for the whole cluster. Video can need GB/s per node.', zh: 'Llama 3 的批次增至每步 16M token：按每 token 4 字节计为 64 MB，即便每秒一步，整个集群也只需约 64 MB/s。视频则可能需要每节点数 GB/s。' },
      value: VALUE_TRAIN },
    { key: 'ckpt', label: { en: '4 · Checkpoint', zh: '4 · 检查点保存' }, bound: 'tp', read: 5, tiers: ['mem', 'local', 'file', 'lake'],
      pattern: { en: 'Every GPU dumps its state at once: a burst of large sequential writes, read back only after a failure (the restore storm).', zh: '每块 GPU 同时转储状态：一次大块顺序写入的突发，只有故障后才会读回（恢复风暴）。' },
      sens: { en: 'Burst write bandwidth — and cold read bandwidth for the restore', zh: '突发写入带宽——以及恢复时的冷读带宽' },
      iface: { en: 'Parallel FS or object · GBs per GPU, TBs per checkpoint', zh: '并行文件系统或对象 · 每 GPU 数 GB，每个检查点数 TB' },
      num: { en: 'A 405B model at 14–16 bytes per parameter saves 5.7–6.5 TB. At 2 TB/s that takes ~3.3 s; at 100 GB/s, 65 s — with a 16K-GPU job idle throughout.', zh: '405B 模型按每参数 14–16 字节计，每次保存 5.7–6.5 TB。以 2 TB/s 写入约需 3.3 s；以 100 GB/s 则需 65 s——期间 16K GPU 的作业全程空转。' },
      value: Object.assign({}, VALUE_TRAIN, { ep: { en: 'FlashBlade//EXA: top checkpoint write (877.5 GiB/s) in MLPerf Storage v3.0 — vendor-submitted; VAST, WEKA and DDN did not enter', zh: 'FlashBlade//EXA：MLPerf Storage v3.0 检查点写入第一（877.5 GiB/s）——厂商提交；VAST、WEKA 和 DDN 未参加' } }) },
    { key: 'ft', label: { en: '5 · Fine-tune & post-train', zh: '5 · 微调与后训练' }, bound: 'tp', read: 70, tiers: ['file', 'lake'],
      pattern: { en: 'Supervised fine-tuning, reinforcement learning and distillation run many smaller jobs that re-read base weights; RL even runs inference inside training.', zh: '监督微调、强化学习和蒸馏运行许多较小的作业，反复读取基础权重；强化学习甚至在训练中运行推理。' },
      sens: { en: 'Multi-tenancy and QoS', zh: '多租户与 QoS' },
      iface: { en: 'File, object, model hub · GB–TB base weights', zh: '文件、对象、模型仓库 · GB–TB 级基础权重' },
      num: { en: 'To storage it looks like a busy multi-tenant file share — the enterprise incumbents’ home turf.', zh: '对存储而言，它像一个繁忙的多租户文件共享——正是传统企业厂商的主场。' },
      value: { pays: { en: 'Multi-tenancy, QoS, many jobs', zh: '多租户、QoS、大量作业' }, ep: { en: 'FlashBlade//S; FlashBlade//EXA multi-tenancy and QoS (2026)', zh: 'FlashBlade//S；FlashBlade//EXA 多租户与 QoS（2026）' },
        alt: { en: 'NetApp AFX, Dell PowerScale, VAST', zh: 'NetApp AFX、Dell PowerScale、VAST' }, wins: { en: 'Enterprise incumbents', zh: '传统企业厂商' } } },
    { key: 'inf', label: { en: '6 · Inference', zh: '6 · 推理' }, bound: 'lat', read: 80, tiers: ['mem', 'local', 'file'],
      pattern: { en: 'Two kinds of I/O: large sequential weight loads (a cold-start problem when services autoscale) and KV-cache blocks spilling from HBM to DRAM, local NVMe and shared flash.', zh: '两类 I/O：大块顺序的权重加载（服务自动扩缩容时的冷启动问题），以及从 HBM 溢出到 DRAM、本地 NVMe 和共享闪存的 KV 缓存块。' },
      sens: { en: 'Latency — time to first token', zh: '延迟——首 token 延迟' },
      iface: { en: 'File/S3; KV over RDMA · GB–TB weights, KB–MB KV blocks', zh: '文件/S3；KV 经 RDMA · GB–TB 级权重，KB–MB 级 KV 块' },
      num: { en: 'Loading 810 GB of weights at 10 GB/s takes 81 s. Llama 3 70B needs ~320 KiB of KV per token, so a 128K context is ~40 GiB — half an 80 GB GPU’s HBM.', zh: '以 10 GB/s 加载 810 GB 权重需要 81 s。Llama 3 70B 每 token 约需 320 KiB KV，因此 128K 上下文约 40 GiB——相当于一块 80 GB GPU 的 HBM 的一半。' },
      value: { pays: { en: 'Time to first token, tokens per dollar', zh: '首 token 延迟、每美元 token 数' }, ep: { en: 'PureKVA (claims up to 20× faster TTFT; test details unpublished)', zh: 'PureKVA（宣称 TTFT 最高加快 20 倍；测试细节未公开）' },
        alt: { en: 'WEKA Augmented Memory Grid, VAST on BlueField-4, NVIDIA STX/CMX', zh: 'WEKA Augmented Memory Grid、运行于 BlueField-4 的 VAST、NVIDIA STX/CMX' }, wins: { en: 'Too early to call', zh: '尚无定论' } } },
    { key: 'rag', label: { en: '7 · RAG retrieval', zh: '7 · RAG 检索' }, bound: 'lat', read: 95, tiers: ['mem', 'file', 'lake'],
      pattern: { en: 'Search a vector index, then fetch the matching chunks: small random reads on a millisecond budget, plus re-embedding writes as documents change.', zh: '检索向量索引，再取回匹配的文本块：毫秒级预算下的小随机读取，外加文档变化时重新生成嵌入向量的写入。' },
      sens: { en: 'Query latency (ms) and freshness', zh: '查询延迟（毫秒）与新鲜度' },
      iface: { en: 'Vector DB, lakehouse, object · 1–6 KB vectors, KB–MB chunks', zh: '向量数据库、湖仓、对象 · 1–6 KB 向量，KB–MB 级文本块' },
      num: { en: '1 billion chunks × 1,024-dimension float32 embeddings is ~4 TB of vectors before any index overhead.', zh: '10 亿个文本块 × 1,024 维 float32 嵌入向量约为 4 TB，尚未计入任何索引开销。' },
      value: { pays: { en: 'Vectors, freshness, permissions', zh: '向量、新鲜度、权限' }, ep: { en: 'Data Stream vector-database integration', zh: 'Data Stream 向量数据库集成' },
        alt: { en: 'Vector databases; AWS S3 Vectors; NetApp AI Data Engine', zh: '向量数据库；AWS S3 Vectors；NetApp AI Data Engine' }, wins: { en: 'Database vendors + hyperscalers', zh: '数据库厂商 + 超大规模云厂商' } } },
    { key: 'agents', label: { en: '8 · Agents', zh: '8 · 智能体' }, bound: 'lat', read: 70, tiers: ['mem', 'local', 'file', 'lake'],
      pattern: { en: 'Chains of retrieval and tool calls across files, databases and APIs: small, metadata-heavy I/O that leaves a trail of state and logs. Storage becomes data management.', zh: '跨文件、数据库和 API 的检索与工具调用链：小规模、元数据密集的 I/O，并留下状态和日志轨迹。存储变成了数据管理。' },
      sens: { en: 'Latency, permissions and lineage', zh: '延迟、权限与数据血缘' },
      iface: { en: 'APIs, MCP, file, object, DB · KB records', zh: 'API、MCP、文件、对象、数据库 · KB 级记录' },
      num: { en: 'A 50-turn coding agent growing to 100K tokens would re-prefill ~2.5 million tokens without a KV cache — 25× the work with perfect reuse.', zh: '一个运行 50 轮、上下文增长到 100K token 的编程智能体，若没有 KV 缓存需重新预填充约 250 万 token——是完美复用时工作量的 25 倍。' },
      value: { pays: { en: 'Discovery, classification, governance, MCP', zh: '数据发现、分类、治理、MCP' }, ep: { en: 'Data Intelligence (formerly 1touch); native MCP support', zh: 'Data Intelligence（原 1touch）；原生支持 MCP' },
        alt: { en: 'NetApp AI Data Engine, Dell AI Data Platform, governance software', zh: 'NetApp AI Data Engine、Dell AI Data Platform、治理软件' }, wins: { en: 'Open', zh: '尚未定局' } } },
  ];

  function stageCard(s) {
    const b = BOUND[s.bound];
    const tiers = TIERS.map(t => {
      const on = s.tiers.includes(t.key);
      return `<span class="pill${on ? ' accent' : ''}"${on ? '' : ' style="opacity:.55"'}>${on ? '● ' : '○ '}${TX(t.label)}</span>`;
    }).join('');
    const bar = `<div style="display:flex;height:10px;border-radius:5px;overflow:hidden;margin:4px 0 2px;max-width:420px">` +
      `<span style="display:block;width:${s.read}%;background:var(--accent)"></span><span style="display:block;width:${100 - s.read}%;background:var(--accent-2)"></span></div>` +
      `<div class="small">${T(`Read ~${s.read}% · write ~${100 - s.read}% (illustrative mix)`, `读 ~${s.read}% · 写 ~${100 - s.read}%（示意比例）`)}</div>`;
    return `<div class="row" style="align-items:center"><span class="big">${TX(s.label)}</span>${pill(b.t, b.tone)}</div>` + bar +
      `<div class="grid c2" style="margin:12px 0">` +
      fact({ en: 'Dominant I/O pattern', zh: '主导 I/O 模式' }, s.pattern) +
      fact({ en: 'Most sensitive to', zh: '最敏感于' }, s.sens) +
      fact({ en: 'Interface · typical size', zh: '接口 · 典型大小' }, s.iface) +
      fact({ en: 'Worked number', zh: '算例数字' }, s.num) +
      `</div><div class="lbl">${T('Typical storage tier', '典型存储层级')}</div><div style="margin:4px 0 10px">${tiers}</div>` +
      `<div class="lbl">${T('Where vendors capture value', '厂商在哪里获取价值')}</div>` +
      `<div class="grid c2" style="margin-top:6px;padding:10px 12px;border:1px dashed var(--line-2);border-radius:10px;background:var(--panel-2)">` +
      fact({ en: 'Buyer pays for', zh: '买方为何付费' }, s.value.pays) +
      fact({ en: 'Everpure offering', zh: 'Everpure 产品' }, s.value.ep) +
      fact({ en: 'Strongest alternatives (steelman)', zh: '最强替代方案' }, s.value.alt) +
      fact({ en: 'Who tends to win today', zh: '目前通常谁胜出' }, s.value.wins) + `</div>`;
  }

  // quadrant: I/O shape vs sensitivity (positions = atlas Fig 30.2, illustrative judgment)
  const QX = x => 44 + x * 576, QY = y => 300 - y * 270;
  const QPTS = [
    [{ en: 'Ingest', zh: '数据摄取' }, 0.12, 0.10, 'accent'],
    [{ en: 'Curation', zh: '整理' }, 0.25, 0.22, 'accent'],
    [{ en: 'Checkpoint', zh: '检查点' }, 0.10, 0.42, 'accent'],
    [{ en: 'Training reads', zh: '训练读取' }, 0.55, 0.40, 'good'],
    [{ en: 'Fine-tuning', zh: '微调' }, 0.40, 0.30, 'accent'],
    [{ en: 'KV cache', zh: 'KV 缓存' }, 0.62, 0.80, 'accent-2'],
    [{ en: 'RAG', zh: 'RAG' }, 0.85, 0.85, 'accent-2'],
    [{ en: 'Agents', zh: '智能体' }, 0.90, 0.70, 'accent-2'],
  ];
  const quadSvg = Svg.wrap(640, 350,
    `<rect x="44" y="30" width="576" height="270" rx="8" style="fill:var(--panel);stroke:var(--line-2)"/>` +
    `<line x1="332" y1="30" x2="332" y2="300" style="stroke:var(--line-2);stroke-dasharray:4 4"/>` +
    `<line x1="44" y1="165" x2="620" y2="165" style="stroke:var(--line-2);stroke-dasharray:4 4"/>` +
    Svg.text(54, 46, { en: 'Bursty and time-critical', zh: '突发且时间关键' }, 'elabel') +
    Svg.text(610, 46, { en: 'Serving', zh: '服务' }, 'elabel', 'end') +
    Svg.text(54, 289, { en: 'Bulk and cost-bound', zh: '批量且成本敏感' }, 'elabel') +
    Svg.text(610, 289, { en: 'Small-file throughput', zh: '小文件吞吐' }, 'elabel', 'end') +
    QPTS.map(([lab, x, y, c]) => {
      const px = QX(x), py = QY(y), right = x > 0.8;
      return `<circle cx="${px}" cy="${py}" r="6" style="fill:var(--${c});stroke:var(--panel);stroke-width:1.5"/>` +
        Svg.text(right ? px - 10 : px + 10, py, lab, 'note', right ? 'end' : 'start');
    }).join('') +
    `<g transform="rotate(-90 18 165)">${Svg.text(18, 165, { en: 'Throughput-bound  →  Latency-bound', zh: '受吞吐量约束  →  受延迟约束' }, 'note', 'middle')}</g>` +
    Svg.text(332, 326, { en: 'Large sequential I/O  →  Small random I/O', zh: '大块顺序 I/O  →  小块随机 I/O' }, 'note', 'middle')
  );

  function pipelineHTML() {
    return TB(
      `<p>“AI storage” sounds like one market. It is at least <strong>eight workloads</strong> strung along a pipeline: data is ingested into a cheap object lake, curated, streamed into training, checkpointed, fine-tuned, served for inference, retrieved for RAG and chained by agents — whose outputs flow back into the lake. Each stage has its own I/O signature, its own storage tier and its own buyer. Pick a stage to see what it asks of storage and who gets paid.</p>`,
      `<p>“AI 存储”听起来像一个市场，实际上是沿着一条管道排列的至少<strong>八种工作负载</strong>：数据先被摄取进廉价的对象数据湖，经过整理，流入训练，保存检查点，再经过微调，用于推理服务、RAG 检索，并被智能体串联调用——智能体的产出又流回数据湖。每个阶段都有自己的 I/O 特征、自己的存储层级和自己的买方。选择一个阶段，看看它对存储提出什么要求、钱付给了谁。</p>`) +
      `<div id="${SID}-scn-pipe"></div>` +
      narrow(UI.figure(quadSvg, { en: 'The stages scatter across all four quadrants (blue = throughput-bound, green = both, orange = latency-bound), which is why “AI storage” deals are really multi-tier deals. Positions are the atlas’s illustrative judgment (Ch 30).', zh: '各阶段分布在全部四个象限（蓝色 = 受吞吐量约束，绿色 = 两者兼有，橙色 = 受延迟约束），这正是“AI 存储”交易实际上是多层级交易的原因。位置为本图谱的示意判断（第 30 章）。' }), 720) +
      TB(
        `<p>The stages pull a design in opposite directions. The lake wants the cheapest durable TB (HDD or QLC, wide erasure codes); the hot tier wants flash, RDMA and a metadata engine. Wide stripes suit multi-MB writes and punish 4 KB updates. A checkpoint is a few huge files; an image dataset is billions of tiny ones. POSIX offers rename and append; S3 offers immutable objects over HTTP. So <strong>capacity lives in object storage and performance lives in file and flash next to the GPU</strong> — although S3 over RDMA and multiprotocol platforms (VAST, FlashBlade) are blurring the line, and the useful distinction is becoming <em>tier</em>, not <em>protocol</em>.</p>`,
        `<p>各阶段把设计拉向相反的方向。数据湖要最便宜的持久化 TB（HDD 或 QLC、宽条带纠删码）；热层要闪存、RDMA 和元数据引擎。宽条带适合数 MB 的写入，却惩罚 4 KB 的更新。一个检查点只是几个巨大的文件；一个图像数据集却有数十亿个小文件。POSIX 提供重命名和追加；S3 提供通过 HTTP 访问的不可变对象。因此，<strong>容量在对象存储中，性能在 GPU 旁边的文件存储和闪存中</strong>——尽管 S3 over RDMA 和多协议平台（VAST、FlashBlade）正在模糊这条界线，有意义的区分正从<em>协议</em>变为<em>层级</em>。</p>`) +
      UI.callout('bridge',
        `<p>Read the pipeline as a memory hierarchy with a prefetcher: HBM ≈ register file/L1, host DRAM ≈ L2, GPU-local NVMe ≈ last-level cache, shared flash ≈ main memory, object lake ≈ disk. Training is the friendly case — the shuffle order comes from a seed, so the loader is a perfect prefetcher walking a known descriptor list. Checkpoints use a write-back buffer. Inference is a cache whose reuse distance depends on users, and agents are the least predictable of all.</p>`,
        `<p>把管道看作一个带预取器的内存层级：HBM ≈ 寄存器堆/L1，主机 DRAM ≈ L2，GPU 本地 NVMe ≈ 末级缓存，共享闪存 ≈ 主存，对象数据湖 ≈ 磁盘。训练是友好的情形——打乱顺序由随机种子决定，因此加载器是一个沿已知描述符列表遍历的完美预取器。检查点使用写回缓冲。推理则是一个复用距离取决于用户的缓存，而智能体最难预测。</p>`) +
      UI.callout('why',
        `<p>Everpure has a product at most stages — FlashBlade//E and S3 for the lake, FlashBlade//S and FlashBlade//EXA for training and checkpoints, PureKVA for inference, Data Stream and Data Intelligence for RAG and agents — but its strongest positions are the flash tiers in the middle. Hyperscalers own the cloud lake, DDN and WEKA start from the hot tier, VAST argues one platform should span everything, and database vendors contest RAG and agents. Everpure’s counter-thesis is one operating environment and control plane across stages; the risk is being second-best at every stage.</p>`,
        `<p>Everpure 在大多数阶段都有产品——数据湖有 FlashBlade//E 和 S3，训练和检查点有 FlashBlade//S 和 FlashBlade//EXA，推理有 PureKVA，RAG 和智能体有 Data Stream 与 Data Intelligence——但其最强的位置是中间的闪存层。超大规模云厂商掌握云上数据湖，DDN 和 WEKA 从热层起家，VAST 主张一个平台覆盖一切，数据库厂商则争夺 RAG 和智能体。Everpure 的反论点是跨阶段统一的操作环境和控制平面；风险在于每个阶段都只是第二好。</p>`);
  }

  // ================================================================== 2. GPU DATA PATH
  const gdsSvg = Svg.wrap(560, 324,
    Svg.box(`${SID}-g-cpu`, 200, 20, 170, 56, { en: 'CPU (root complex)', zh: 'CPU（根复合体）' }, { kind: 'compute', sub: { en: 'app + file-system client', zh: '应用 + 文件系统客户端' } }) +
    Svg.box(`${SID}-g-dram`, 414, 20, 136, 56, { en: 'Host DRAM', zh: '主机 DRAM' }, { kind: 'memory', sub: { en: 'bounce buffer', zh: '中转缓冲区' } }) +
    Svg.edge(`${SID}-g-e-mem`, [[370, 48], [414, 48]], { arrow: 'both' }) +
    Svg.text(392, 94, { en: 'memory bus', zh: '内存总线' }, 'elabel', 'middle') +
    Svg.box(`${SID}-g-sw`, 215, 140, 140, 44, { en: 'PCIe switch', zh: 'PCIe 交换机' }, { kind: 'net' }) +
    Svg.edge(`${SID}-g-e-up`, [[285, 140], [285, 76]], { arrow: 'both', label: 'PCIe', lx: 308, ly: 108 }) +
    Svg.box(`${SID}-g-st`, 8, 256, 112, 56, { en: 'Storage', zh: '存储系统' }, { kind: 'media', sub: { en: 'file system / array', zh: '文件系统 / 阵列' } }) +
    Svg.box(`${SID}-g-nic`, 158, 256, 116, 56, { en: 'RDMA NIC', zh: 'RDMA 网卡' }, { kind: 'net', sub: { en: 'e.g. 4 × 400 Gb/s', zh: '例如 4 × 400 Gb/s' } }) +
    Svg.box(`${SID}-g-gpu`, 368, 256, 182, 56, { en: 'GPU HBM', zh: 'GPU HBM' }, { kind: 'compute', sub: { en: 'where the bytes must end up', zh: '数据最终要到达这里' } }) +
    Svg.edge(`${SID}-g-e-fab`, [[120, 284], [158, 284]], { arrow: true, label: { en: 'fabric', zh: '网络' }, lx: 139, ly: 272 }) +
    Svg.edge(`${SID}-g-e-nic`, [[216, 256], [255, 184]], { arrow: 'both' }) +
    Svg.edge(`${SID}-g-e-gpu`, [[315, 184], [459, 256]], { arrow: 'both' })
  );
  const g = s => `${SID}-g-${s}`;
  const gdsModes = [
    { key: 'bb', label: { en: 'Traditional: bounce buffer', zh: '传统路径：中转缓冲' }, steps: [
      { title: { en: 'The app asks for 64 MB', zh: '应用请求 64 MB 数据' }, token: g('cpu'), hl: [g('cpu')],
        text: { en: 'On a standard Linux server the data loader calls <code>read()</code>. The file-system client turns it into a request over the storage fabric, with a buffer in host memory as the destination.', zh: '在标准 Linux 服务器上，数据加载器调用 <code>read()</code>。文件系统客户端把它转成一次经存储网络发出的请求，目的地是主机内存中的一个缓冲区。' } },
      { title: { en: 'Bytes land in host DRAM first', zh: '数据先落到主机 DRAM' }, token: g('dram'), hl: [g('st'), g('e-fab'), g('nic'), g('e-nic'), g('sw'), g('e-up'), g('cpu'), g('e-mem'), g('dram')],
        text: { en: 'The NIC DMAs the data up through the PCIe switch and the CPU’s root complex into a <strong>bounce buffer</strong> in host DRAM. That is the first trip across the memory bus.', zh: '网卡把数据经 PCIe 交换机和 CPU 根复合体 DMA 写入主机 DRAM 中的<strong>中转缓冲区</strong>。这是第一次穿过内存总线。' } },
      { title: { en: '…then copied again to the GPU', zh: '……然后再复制一次到 GPU' }, token: g('gpu'), hl: [g('dram'), g('e-mem'), g('cpu'), g('e-up'), g('sw'), g('e-gpu'), g('gpu')],
        text: { en: '<code>cudaMemcpy</code> reads the same bytes back out of DRAM and sends them down to GPU HBM. Every byte crosses the memory bus <strong>twice</strong>, and the CPU pays for system calls, copies and cache management.', zh: '<code>cudaMemcpy</code> 把同样的字节从 DRAM 读出，再下行送入 GPU HBM。每个字节都要<strong>两次</strong>穿过内存总线，CPU 还要为系统调用、复制和缓存管理买单。' } },
      { title: { en: 'Why it bites at AI speeds', zh: '为何在 AI 速率下成为瓶颈' }, hl: [g('dram'), g('e-mem')],
        text: { en: '<p>Give a GPU node 200 GB/s of storage network (four 400 Gb/s ports). Bounce-buffering it creates ~400 GB/s of DRAM traffic, against ~614 GB/s of <em>theoretical</em> peak on a dual-socket DDR5-4800 server: about two-thirds, competing with the data-loader processes.</p><p>NVIDIA’s original GDS case: on a DGX-2, CPU memory could feed GPUs at ~50 GB/s, while drives and NICs reaching GPUs directly could aggregate to nearly 200 GB/s.</p>', zh: '<p>假设一个 GPU 节点有 200 GB/s 的存储网络（四个 400 Gb/s 端口）。采用中转缓冲会产生约 400 GB/s 的 DRAM 流量，而一台双路 DDR5-4800 服务器的<em>理论</em>峰值约 614 GB/s——吃掉约三分之二，还要与数据加载进程争抢。</p><p>NVIDIA 最初的 GDS 论证：在 DGX-2 上，CPU 内存向 GPU 供数约 50 GB/s，而硬盘和网卡直达 GPU 的聚合带宽接近 200 GB/s。</p>' } },
    ] },
    { key: 'gds', label: { en: 'GPUDirect Storage', zh: 'GPUDirect Storage 路径' }, steps: [
      { title: { en: 'The app calls cuFileRead', zh: '应用调用 cuFileRead' }, token: g('cpu'), hl: [g('cpu')],
        text: { en: 'With GPUDirect Storage the loader or checkpoint writer calls <code>cuFileRead</code> with a <strong>GPU</strong> buffer instead of a host buffer. Same file, same storage request.', zh: '使用 GPUDirect Storage 时，数据加载器或检查点写入程序调用 <code>cuFileRead</code>，目标是 <strong>GPU</strong> 缓冲区而非主机缓冲区。文件相同，存储请求也相同。' } },
      { title: { en: 'The request carries a GPU address', zh: '请求附带 GPU 地址' }, token: g('st'), hl: [g('cpu'), g('e-up'), g('sw'), g('e-nic'), g('nic'), g('e-fab'), g('st')],
        text: { en: 'The file-system client sends the request with GPU memory as the DMA target. The client must support it: NFS over RDMA, Lustre, WekaFS, IBM Storage Scale and BeeGFS do; NFS over TCP does not.', zh: '文件系统客户端发出请求，并把 GPU 显存设为 DMA 目标。这需要客户端支持：NFS over RDMA、Lustre、WekaFS、IBM Storage Scale 和 BeeGFS 支持；NFS over TCP 不支持。' } },
      { title: { en: 'The NIC writes straight into HBM', zh: '网卡直接写入 HBM' }, token: g('gpu'), hl: [g('st'), g('e-fab'), g('nic'), g('e-nic'), g('sw'), g('e-gpu'), g('gpu')], dim: [g('dram'), g('e-mem'), g('e-up')],
        text: { en: 'One peer-to-peer DMA across the PCIe switch lands the bytes in HBM. The CPU keeps control but stops touching data; host DRAM is off the data path. Gains are largest when the NIC and GPU share a PCIe switch; unsupported layouts fall back to a bounce-buffer “compatibility mode”.', zh: '一次跨 PCIe 交换机的点对点 DMA 就把字节送进 HBM。CPU 保留控制权但不再接触数据；主机 DRAM 退出数据路径。网卡与 GPU 共享同一个 PCIe 交换机时收益最大；不受支持的拓扑会回退到使用中转缓冲区的“兼容模式”。' } },
      { title: { en: 'What GDS does not do', zh: 'GDS 做不到什么' }, token: g('st'), hl: [g('st')],
        text: { en: '<p>It raises what one GPU server can absorb; it does <strong>not</strong> make the storage system faster — a 100 GB/s array still delivers 100 GB/s.</p><p>Data must also arrive GPU-ready: CPU-side JPEG decode forces a trip through host memory anyway. GDS shines for checkpoints and KV blocks, which are already tensors.</p>', zh: '<p>它提高的是单台 GPU 服务器的吸收能力，<strong>不会</strong>让存储系统变快——100 GB/s 的阵列依然只交付 100 GB/s。</p><p>数据还必须以 GPU 可直接使用的形式到达：在 CPU 侧做 JPEG 解码，照样要经过主机内存。GDS 最适合检查点和 KV 块，因为它们本身就是张量。</p>' } },
    ] },
  ];

  const idleChart = Charts.bar({
    horizontal: true, labelWidth: 200, max: 3,
    title: { en: 'Annual idle-GPU cost on 1,024 H100s — worked example (Ch 11)', zh: '1,024 块 H100 的年度 GPU 空闲成本——算例（第 11 章）' },
    categories: [
      { en: 'Sync ckpt @ 20 GB/s', zh: '同步检查点 @ 20 GB/s' },
      { en: 'Sync ckpt @ 100 GB/s', zh: '同步检查点 @ 100 GB/s' },
      { en: 'Async ckpt (2 s pause)', zh: '异步检查点（暂停 2 s）' },
      { en: 'Data-loading stalls 5%', zh: '数据加载停顿 5%' },
    ],
    series: [
      { name: { en: 'at US$2.00 / GPU-hour', zh: '按 US$2.00 / GPU·小时' }, values: [0.558, 0.112, 0.020, 0.897], color: 'var(--c-everpure)' },
      { name: { en: 'at US$6.16 / GPU-hour (CoreWeave list)', zh: '按 US$6.16 / GPU·小时（CoreWeave 标价）' }, values: [1.719, 0.344, 0.061, 2.763], color: 'var(--accent-2)' },
    ],
    fmt: v => '$' + Fmt.sig(v, 2) + 'M',
  });

  function gpuHTML() {
    return TB(
      `<p>A GPU cluster is like a fab: a fixed-cost machine whose margin is set by utilization. It costs money by the hour whether or not it computes, so storage — a small share of capex — earns its keep by keeping GPUs busy. The plumbing question is how bytes get from the network into GPU memory. On a standard server they detour through a ${G('ai1_bounce', 'bounce buffer')} in host DRAM; <strong>GPUDirect Storage</strong> lets the NIC write straight into HBM. Step through both paths.</p>`,
      `<p>GPU 集群就像一座晶圆厂：固定成本极高，利润由利用率决定。无论是否在计算，它都按小时烧钱，因此存储——只占资本开支的一小部分——的价值在于让 GPU 保持忙碌。管道层面的问题是：字节如何从网络进入 GPU 显存。在标准服务器上，它们要绕道主机 DRAM 中的${G('ai1_bounce', '中转缓冲区')}；<strong>GPUDirect Storage</strong> 则让网卡直接写入 HBM。下面分步对比两条路径。</p>`) +
      `<div id="${SID}-wt-gds"></div>` +
      UI.callout('example',
        `<p><strong>The GPU-idle arithmetic.</strong> CoreWeave lists an 8× HGX H100 node at US$49.24 an hour — US$6.16 per GPU-hour; the market spans roughly US$1.49–6.98. A 1,024-GPU cluster at US$3.99 per GPU-hour costs 1,024 × 3.99 = <strong>US$4,086 an hour, about US$35.8M a year</strong>. Every 1% of idle time is ~US$358,000 a year, and at US$2.00–6.16 per GPU-hour every second the cluster waits on I/O costs US$0.57–1.75.</p>`,
        `<p><strong>GPU 空闲的算术。</strong>CoreWeave 对 8× HGX H100 节点标价每小时 US$49.24，即每 GPU 小时 US$6.16；市场价格大致在 US$1.49–6.98 之间。按每 GPU 小时 US$3.99 计，一个 1,024-GPU 集群每小时花费 1,024 × 3.99 = <strong>US$4,086，每年约 US$35.8M</strong>。每 1% 的空闲时间每年约 US$358,000；按每 GPU 小时 US$2.00–6.16 计，集群每等待 I/O 一秒就损失 US$0.57–1.75。</p>`) +
      TB(
        `<p><strong>Where storage actually stalls a GPU.</strong> Most LLM training is compute-bound: a 70B model on 1,024 H100s at 40% utilization processes ~0.96 million tokens a second — about <strong>4 MB/s</strong> of token IDs for the whole cluster. Any NAS serves that. Storage stalls GPUs in four bursts instead: <strong>checkpoint saves</strong> (multi-TB writes), <strong>restores</strong> (every GPU reads its shard at once), <strong>multimodal loading</strong> (megabyte samples, where “data stalls” can dominate training time) and <strong>inference KV-cache loads</strong> (latency-critical, repeated for every returning user).</p>`,
        `<p><strong>存储究竟在哪里拖住 GPU。</strong>大多数 LLM 训练受算力约束：在 1,024 块 H100 上以 40% 利用率训练 70B 模型，每秒处理约 96 万个 token——整个集群只需约 <strong>4 MB/s</strong> 的 token ID。任何 NAS 都能应付。存储拖住 GPU 的是四类突发：<strong>检查点保存</strong>（数 TB 的写入）、<strong>恢复</strong>（所有 GPU 同时读取各自的分片）、<strong>多模态数据加载</strong>（MB 级样本，“数据停顿”可能主导训练时间），以及<strong>推理 KV 缓存加载</strong>（对延迟极敏感，每位回访用户都要重复一次）。</p>`) +
      narrow(idleChart + UI.src({ en: 'Idle cost = stall fraction × GPUs × 8,760 h × price. Note how asynchronous checkpointing (software) removes more of the cost than 5× faster storage (hardware).', zh: '空闲成本 = 停顿比例 × GPU 数 × 8,760 小时 × 价格。注意：异步检查点（软件）消除的成本比快 5 倍的存储（硬件）还多。' })) +
      UI.acc({ en: 'Know the stack: Magnum IO, cuFile, NIXL, Dynamo', zh: '弄清技术栈：Magnum IO、cuFile、NIXL、Dynamo' },
        UI.table([{ en: 'Name', zh: '名称' }, { en: 'What it is', zh: '是什么' }], [
          ['Magnum IO', { en: 'NVIDIA’s umbrella for GPU I/O libraries (GPUDirect RDMA, GDS, NCCL, NVSHMEM, UCX), launched at SC19 in November 2019. Free software, not a product you buy.', zh: 'NVIDIA GPU I/O 软件库的总称（GPUDirect RDMA、GDS、NCCL、NVSHMEM、UCX），2019 年 11 月在 SC19 上推出。是免费软件，而不是可购买的产品。' }],
          ['GPUDirect RDMA', { en: 'The primitive: a NIC DMAs straight into GPU memory. NCCL moves gradients this way.', zh: '底层原语：网卡直接 DMA 写入 GPU 显存。NCCL 就以这种方式搬运梯度。' }],
          [{ en: 'cuFile = GDS', zh: 'cuFile = GDS' }, { en: 'The API data loaders and checkpoint writers call instead of POSIX; GDS 1.0 shipped in 2021 with about a dozen storage partners.', zh: '数据加载器和检查点写入程序用来替代 POSIX 的 API；GDS 1.0 于 2021 年发布，约有十几家存储合作伙伴。' }],
          ['cuObject', { en: 'The same idea for S3: control stays in S3 calls, payload moves over RDMA.', zh: '同样的思路用于 S3：控制仍走 S3 调用，数据载荷经 RDMA 传输。' }],
          ['NIXL', { en: 'Open-source transfer library that moves KV blocks and tensors between GPU memory, CPU memory and storage through plug-ins (UCX, POSIX, GDS, object and others).', zh: '开源传输库，通过插件（UCX、POSIX、GDS、对象等）在 GPU 内存、CPU 内存与存储之间搬运 KV 块和张量。' }],
          [{ en: 'Dynamo / KVBM', zh: 'Dynamo / KVBM' }, { en: 'NVIDIA’s open-source inference framework (announced 2025-03-18, 1.0 on 2026-03-16); its KV Block Manager tiers KV from G1 (HBM) to G4 (remote storage) and calls NIXL.', zh: 'NVIDIA 的开源推理框架（2025-03-18 发布，2026-03-16 推出 1.0）；其 KV Block Manager 在 G1（HBM）到 G4（远程存储）之间分层管理 KV，并调用 NIXL。' }],
        ]) + TB('<p class="small">Semiconductor bridge: Magnum IO is the DMA engine and bus fabric, cuFile and NIXL the driver API, and Dynamo the memory controller’s page policy deciding what stays in “HBM” and what is evicted to “flash”.</p>',
          '<p class="small">半导体类比：Magnum IO 是 DMA 引擎和总线结构，cuFile 与 NIXL 是驱动 API，Dynamo 则是内存控制器的页策略，决定哪些留在“HBM”、哪些被逐出到“闪存”。</p>')) +
      UI.callout('caution',
        `<p>Don’t say “GDS makes storage faster”: it removes a host copy; array throughput is unchanged. Don’t say “having GDS is a differentiator”: almost every AI storage vendor claims it, Everpure’s FlashBlade//S included. And NIXL is a transfer library, not a storage protocol.</p>`,
        `<p>不要说“GDS 让存储变快”：它只是去掉了一次主机拷贝，阵列吞吐量不变。不要说“支持 GDS 是差异化优势”：几乎所有 AI 存储厂商都宣称支持，Everpure 的 FlashBlade//S 也不例外。另外，NIXL 是传输库，不是存储协议。</p>`) +
      UI.callout('why',
        `<p>${G('ai1_gds', 'GDS')} is table stakes: failing it costs a place in NVIDIA reference architectures; passing it wins nothing by itself. The real trade-off is <strong>client architecture</strong>. WEKA, DDN (Lustre) and IBM ship their own clients that stripe across many servers — top per-node throughput, but a kernel module to qualify on every GPU server. Everpure, VAST, NetApp and Dell use the standard Linux NFS client over RDMA — nothing to install, historically less per-client parallelism; FlashBlade//EXA narrows the gap with pNFS. Meanwhile the integration point is moving up, from “GDS-capable file system” to “${G('ai1_nixl', 'NIXL backend')}” for inference.</p>`,
        `<p>${G('ai1_gds', 'GDS')} 只是入场门槛：过不了这一关就进不了 NVIDIA 参考架构；过关本身则什么也赢不来。真正的权衡在于<strong>客户端架构</strong>。WEKA、DDN（Lustre）和 IBM 提供自有客户端，可在多台服务器间条带化——单节点吞吐量最高，但每台 GPU 服务器都要验证一个内核模块。Everpure、VAST、NetApp 和 Dell 使用标准 Linux NFS over RDMA 客户端——无需安装任何东西，但历来单客户端并行度较低；FlashBlade//EXA 借助 pNFS 缩小了差距。与此同时，集成点正在上移：从“支持 GDS 的文件系统”变为面向推理的“${G('ai1_nixl', 'NIXL 后端')}”。</p>`);
  }

  // ================================================================== 3. TRAINING & CHECKPOINTS
  const syncSvg = Svg.wrap(640, 256,
    Svg.text(16, 60, { en: 'Synchronous', zh: '同步' }, 'title') +
    Svg.text(16, 150, { en: 'Asynchronous', zh: '异步' }, 'title') +
    rectS(140, 44, 330, 32, 'accent') + Svg.text(305, 60, { en: 'training: GPUs busy', zh: '训练：GPU 忙碌' }, 'note', 'middle') +
    rectS(470, 44, 110, 32, 'bad') + Svg.text(525, 60, { en: 'GPUs idle', zh: 'GPU 空闲' }, 'note', 'middle') +
    Svg.text(525, 32, { en: 'checkpoint write', zh: '写入检查点' }, 'elabel', 'middle') +
    rectS(580, 44, 40, 32, 'accent') +
    Svg.text(140, 94, { en: 'stall = size ÷ write bandwidth, e.g. 1.12 TB ÷ 20 GB/s = 56 s', zh: '停顿 = 检查点大小 ÷ 写入带宽，例如 1.12 TB ÷ 20 GB/s = 56 s' }, 'elabel') +
    rectS(140, 134, 330, 32, 'accent') + Svg.text(305, 150, { en: 'training: GPUs busy', zh: '训练：GPU 忙碌' }, 'note', 'middle') +
    rectS(470, 134, 12, 32, 'bad') +
    Svg.text(476, 122, { en: '1–2 s copy to host DRAM', zh: '1–2 s 拷贝到主机 DRAM' }, 'elabel', 'middle') +
    rectS(482, 134, 138, 32, 'accent') + Svg.text(551, 150, { en: 'training continues', zh: '训练继续' }, 'note', 'middle') +
    rectS(482, 176, 138, 24, 'good', true) + Svg.text(551, 188, { en: 'drain in background', zh: '后台排空' }, 'note', 'middle') +
    Svg.text(140, 214, { en: 'storage absorbs size ÷ interval: 1.12 TB in 30 min ≈ 0.6 GB/s', zh: '存储只需吸收 大小 ÷ 间隔：30 分钟内 1.12 TB ≈ 0.6 GB/s' }, 'elabel') +
    Svg.edge(`${SID}-t-axis`, [[140, 230], [616, 230]], { arrow: true }) +
    Svg.text(380, 245, { en: 'one checkpoint interval (e.g. 30 min) · not to scale', zh: '一个检查点间隔（例如 30 分钟）· 未按比例绘制' }, 'elabel', 'middle')
  );

  const bppTable = UI.table(
    [{ en: 'Component (mixed-precision Adam)', zh: '组成部分（混合精度 Adam）' }, { en: 'Bytes / parameter', zh: '每参数字节' }, { en: 'Usually saved?', zh: '通常会保存吗？' }],
    [
      [{ en: 'bf16 working weights', zh: 'bf16 工作权重' }, '2', { en: 'Yes (or re-derived from fp32 master)', zh: '是（或由 fp32 主权重重建）' }],
      [{ en: 'fp32 master weights', zh: 'fp32 主权重' }, '4', { en: 'Yes', zh: '是' }],
      [{ en: 'Adam first moment (m), fp32', zh: 'Adam 一阶动量（m），fp32' }, '4', { en: 'Yes', zh: '是' }],
      [{ en: 'Adam second moment (v), fp32', zh: 'Adam 二阶动量（v），fp32' }, '4', { en: 'Yes', zh: '是' }],
      [{ en: 'bf16 gradients', zh: 'bf16 梯度' }, '2', { en: 'Rarely — transient', zh: '很少——临时数据' }],
      [T('<strong>Total</strong>', '<strong>合计</strong>'), T('<strong>16</strong> in GPU memory', '显存中 <strong>16</strong>'), T('<strong>~12–14</strong> saved', '保存 <strong>~12–14</strong>')],
    ]);

  function trainingHTML() {
    return TB(
      `<p>Training does two very different things to storage. <strong>Data loading</strong> is a steady, read-mostly stream — for text LLMs, astonishingly small. <strong>Checkpointing</strong> is a periodic burst: every GPU dumps its full state at once so the run can resume after a failure. Its mirror image, the <strong>restore</strong>, is every GPU reading at once. For LLMs, checkpoints — not tokens — set the storage spec.</p>`,
      `<p>训练对存储做两件截然不同的事。<strong>数据加载</strong>是稳定、以读为主的数据流——对文本 LLM 而言小得惊人。<strong>检查点保存</strong>是周期性突发：每块 GPU 同时转储完整状态，以便故障后能恢复训练。它的镜像是<strong>恢复</strong>，即所有 GPU 同时读取。对 LLM 而言，决定存储规格的是检查点，而不是 token。</p>`) +
      UI.callout('example',
        `<p><strong>Tokens are cheap.</strong> Llama 3 405B ran at ~41% of the H100’s ~989 dense BF16 TFLOPS on 16,384 GPUs: each GPU consumes ~167 tokens/s — ~0.7 KB/s per GPU, <strong>~11 MB/s for the whole cluster</strong>. Yet Meta built 240 PB of Tectonic storage on 7,500 SSD servers, sustaining 2 TB/s with 7 TB/s peaks, and still called bursty checkpoint writes a major challenge. It was sized for checkpoints, not tokens. (Images and video differ: they can need five to six orders of magnitude more bytes per GPU.)</p>`,
        `<p><strong>token 很便宜。</strong>Llama 3 405B 在 16,384 块 GPU 上以 H100 约 989 dense BF16 TFLOPS 的约 41% 运行：每块 GPU 每秒消耗约 167 个 token——每 GPU 约 0.7 KB/s，<strong>整个集群约 11 MB/s</strong>。然而 Meta 为此搭建了 240 PB 的 Tectonic 存储（7,500 台 SSD 服务器），持续 2 TB/s、峰值 7 TB/s，并仍把突发的检查点写入称为一大挑战。它是按检查点而不是按 token 来规划的。（图像和视频不同：每 GPU 所需字节数可高出五到六个数量级。）</p>`) +
      TB(`<p><strong>How big is a ${G('ai1_ckpt', 'checkpoint')}?</strong> A checkpoint is everything needed to resume training exactly. With the Adam optimizer in mixed precision, each parameter carries far more than its 2-byte weight:</p>`,
        `<p><strong>${G('ai1_ckpt', '检查点')}有多大？</strong>检查点是精确恢复训练所需的一切。采用混合精度 Adam 优化器时，每个参数携带的远不止 2 字节的权重：</p>`) +
      bppTable +
      TB(
        `<p><strong>Why 14 versus 16?</strong> Sixteen bytes per parameter is the <em>full training state</em> in GPU memory. Gradients (2 bytes) are transient and rarely saved, so a typical <em>persisted</em> checkpoint is ~14 bytes; dropping the bf16 copy (rebuilt from fp32 on load) gives 12. Either way, the weights an inference server loads are only about one-seventh of what a checkpoint writes: a 405B checkpoint is ~5.7–6.5 TB, not 810 GB. For mixture-of-experts models size follows <em>total</em> parameters, so a 1T MoE computes like a mid-size model but checkpoints like a 1T one.</p>`,
        `<p><strong>为什么是 14 而不是 16？</strong>每参数 16 字节是显存中的<em>完整训练状态</em>。梯度（2 字节）是临时数据，很少保存，因此典型的<em>持久化</em>检查点约为 14 字节；若不存 bf16 副本（加载时由 fp32 重建），则为 12 字节。无论哪种，推理服务器加载的权重都只占检查点写入量的约七分之一：405B 的检查点约 5.7–6.5 TB，而不是 810 GB。对混合专家（MoE）模型，大小取决于<em>总</em>参数量，因此 1T 的 MoE 计算量像中等模型，检查点却像 1T 模型。</p>`) +
      narrow(UI.figure(syncSvg, { en: 'Synchronous saves idle every GPU for size ÷ bandwidth. Asynchronous saves pause only for a PCIe copy and move the storage write off the critical path — at the cost of a window in which the newest checkpoint is not yet durable.', zh: '同步保存让每块 GPU 空闲“大小 ÷ 带宽”这么久。异步保存只在 PCIe 拷贝期间暂停，把存储写入移出关键路径——代价是存在一个最新检查点尚未持久化的时间窗口。' })) +
      `<div id="${SID}-calc-ckpt"></div>` +
      TB(
        `<p><strong>Failures set the frequency.</strong> During a 54-day snapshot of Llama 3 405B pre-training on 16,384 H100s, Meta logged 466 interruptions: 47 planned and <strong>419 unexpected</strong>, about 78% attributed to confirmed or suspected hardware — one unexpected stop every ~3.1 hours. ${G('ai1_young', 'Young’s formula')} balances save time against rework. With 60-second synchronous saves, even the best interval (~19 min) wastes ~10.4% of the cluster; at 100,000 GPUs it would waste ~25.6%. ${G('ai1_async', 'Asynchronous saves')} keep overhead under 5%, but need steady drain bandwidth.</p>` +
        `<p><strong>The restore is harder than the save.</strong> After a failure every rank reads at once, often cold, with thousands of simultaneous file opens. Naively, each of Llama 3 405B’s 128 data-parallel replicas re-reads its own bf16 weights: ~109 TB of reads to recover ~5.7 TB of unique data. Size to a restore <em>time</em>: 5.7–6.5 TB in two minutes needs 47–54 GB/s; naive replica reads need ~900 GB/s.</p>`,
        `<p><strong>故障决定频率。</strong>在 Llama 3 405B 于 16,384 块 H100 上预训练的 54 天快照期内，Meta 记录了 466 次中断：47 次计划内、<strong>419 次意外</strong>，其中约 78% 归因于已确认或疑似的硬件问题——约每 3.1 小时一次意外中断。${G('ai1_young', 'Young 公式')}在保存时间与重做工作之间求平衡。采用 60 秒同步保存时，即使取最优间隔（约 19 分钟）也会浪费约 10.4% 的集群；在 100,000 块 GPU 时将浪费约 25.6%。${G('ai1_async', '异步保存')}可把开销压到 5% 以下，但需要稳定的排空带宽。</p>` +
        `<p><strong>恢复比保存更难。</strong>故障后所有 rank 同时读取，往往是冷读，还伴随数千次同时打开文件。若采用朴素方式，Llama 3 405B 的 128 个数据并行副本各自重读自己的 bf16 权重：为恢复约 5.7 TB 的唯一数据要读取约 109 TB。应按恢复<em>时间</em>来规划：两分钟内读完 5.7–6.5 TB 需要 47–54 GB/s；朴素的副本读取则需约 900 GB/s。</p>`) +
      UI.callout('bridge',
        `<p>A checkpoint is a power-gating state save: context goes to retention flops before a domain is gated, and designers trade save/restore cost against what is saved. Synchronous checkpointing is an all-bank DRAM refresh that blocks every bank for tRFC; asynchronous checkpointing is per-bank refresh, hiding the burst behind useful work.</p>`,
        `<p>检查点相当于电源门控前的状态保存：电源域关断前，上下文被存入保持触发器，设计者要在保存/恢复成本与所保存内容之间权衡。同步检查点类似 DRAM 全 bank 刷新，在 tRFC 期间阻塞所有 bank；异步检查点则类似按 bank 刷新，把突发隐藏在有效工作之后。</p>`) +
      UI.callout('why',
        `<p>In its first MLPerf Storage entry (v3.0, September 2026), FlashBlade//EXA posted the top checkpoint write among submitters — ≈877.5 GiB/s, with 588.3 GiB/s reading it back. Results are peer-reviewed, but the field was thin: VAST, WEKA and DDN did not enter. The strategic tension: async saves, node-local tiers and in-memory replicas keep shrinking the burst storage must absorb, so a pitch built on peak write bandwidth sells into an eroding requirement. Durable value moves to sustained drain bandwidth, restore speed and checkpoint retention. Everpure itself markets FlashBlade with PyTorch async checkpointing and claims at least 10× lower overhead ${UI.claim('company')} — most of that gain is the software pattern, which works on any storage.</p>`,
        `<p>在首次参加的 MLPerf Storage（v3.0，2026 年 9 月）中，FlashBlade//EXA 取得了提交者中最高的检查点写入成绩——约 877.5 GiB/s，读回为 588.3 GiB/s。结果经同行评审，但参赛者寥寥：VAST、WEKA 和 DDN 均未参加。战略上的矛盾在于：异步保存、节点本地层级和内存副本不断压缩存储必须吸收的突发，因此以峰值写入带宽为卖点的方案，面对的是一个正在萎缩的需求。持久的价值转向持续排空带宽、恢复速度和检查点保留。Everpure 自己也在推广 FlashBlade 搭配 PyTorch 异步检查点，宣称开销至少降低 10 倍 ${UI.claim('company')}——其中大部分收益来自软件模式，而这种模式适用于任何存储。</p>`);
  }

  function mountCkptCalc(el) {
    UI.calculator(el, {
      title: { en: 'How big is a checkpoint, and what does slow storage cost?', zh: '检查点有多大？慢速存储要付出什么代价？' },
      inputs: [
        { id: 'p', label: { en: 'Model size (parameters)', zh: '模型规模（参数量）' }, min: 8, max: 2000, step: 1, value: 70, fmt: fmtParams,
          help: { en: 'Checkpoint size follows total parameters, even for mixture-of-experts models.', zh: '即使是混合专家模型，检查点大小也取决于总参数量。' } },
        { id: 'bpp', label: { en: 'Bytes per parameter saved', zh: '每参数保存字节数' }, value: 16, options: [
          { value: 12, label: { en: '12 — no bf16 copy (rebuilt from fp32)', zh: '12——不存 bf16 副本（由 fp32 重建）' } },
          { value: 14, label: { en: '14 — typical persisted checkpoint', zh: '14——典型的持久化检查点' } },
          { value: 16, label: { en: '16 — full training state (upper bound)', zh: '16——完整训练状态（上限）' } },
        ] },
        { id: 'bw', label: { en: 'Storage write bandwidth (aggregate)', zh: '存储写入带宽（聚合）' }, min: 10, max: 2000, step: 1, value: 20, unit: 'GB/s', fmt: v => Fmt.num(v) },
        { id: 'iv', label: { en: 'Checkpoint interval', zh: '检查点间隔' }, min: 5, max: 120, step: 1, value: 30, unit: { en: 'min', zh: '分钟' }, fmt: v => Fmt.num(v) },
        { id: 'g', label: { en: 'GPUs in the job', zh: '作业中的 GPU 数' }, min: 512, max: 102400, step: 512, value: 1024, fmt: v => Fmt.num(v) },
        { id: 'px', label: { en: 'GPU rental price', zh: 'GPU 租用价格' }, min: 1.49, max: 6.98, step: 0.01, value: 4, unit: { en: 'per GPU-hour', zh: '每 GPU·小时' }, fmt: v => '$' + Fmt.num(v, 2),
          help: { en: 'H100 range US$1.49–6.98 across 15+ providers; CoreWeave lists US$6.16 (2026).', zh: 'H100 价格区间为 US$1.49–6.98（15 家以上供应商）；CoreWeave 标价 US$6.16（2026）。' } },
      ],
      presets: [
        { label: { en: '70B · 1,024 GPUs (Ch 11)', zh: '70B · 1,024 GPU（第 11 章）' }, values: { p: 70, bpp: 16, bw: 20, iv: 30, g: 1024, px: 4 } },
        { label: { en: '405B · 16,384 GPUs (Llama 3 scale)', zh: '405B · 16,384 GPU（Llama 3 规模）' }, values: { p: 405, bpp: 16, bw: 108, iv: 19, g: 16384, px: 4 } },
        { label: { en: '1T · 32,768 GPUs', zh: '1T · 32,768 GPU' }, values: { p: 1000, bpp: 16, bw: 267, iv: 30, g: 32768, px: 4 } },
      ],
      compute(v) {
        const sizeGB = v.p * v.bpp;                 // (params × 1e9) × bytes ÷ 1e9
        const wS = sizeGB / v.bw;
        const ivS = v.iv * 60;
        const over = wS > ivS;
        const stall = Math.min(1, wS / ivS);
        const perYear = v.g * v.px * 8760;
        const annual = perYear * stall;
        const annualFast = perYear * Math.min(1, sizeGB / (v.bw * 5) / ivS);
        const annualAsync = perYear * Math.min(1, 2 / ivS);
        const drain = sizeGB / ivS;
        const mtbfS = 3.1 * 3600 * 16384 / v.g;     // Llama 3 rate, scaled linearly with GPU count (atlas assumption)
        const tauS = Math.sqrt(2 * wS * mtbfS);
        const totalYour = Math.min(1, stall + ivS / (2 * mtbfS));
        const totalOpt = Math.min(1, wS / tauS + tauS / (2 * mtbfS));
        const size = Fmt.bytes(sizeGB), pS = fmtParams(v.p), px = '$' + Fmt.num(v.px, 2);
        const sp = Fmt.pct(stall, 1);
        const small = v.g < 16384;
        return {
          outputs: [
            { label: { en: 'Checkpoint size', zh: '检查点大小' }, value: size, sub: { en: `${pS} × ${v.bpp} bytes`, zh: `${pS} × ${v.bpp} 字节` }, tone: 'accent' },
            { label: { en: 'Synchronous write time', zh: '同步写入时间' }, value: durT(wS), sub: { en: `at ${Fmt.num(v.bw)} GB/s, GPUs idle`, zh: `按 ${Fmt.num(v.bw)} GB/s，GPU 空闲` } },
            { label: { en: 'Share of time stalled', zh: '停顿时间占比' }, value: sp, tone: stall > 0.05 ? 'bad' : stall > 0.01 ? '' : 'good', sub: over ? { en: 'write is longer than the interval!', zh: '写入时间超过了间隔！' } : { en: 'saves only, before failures', zh: '仅保存，不含故障' } },
            { label: { en: 'Annual idle-GPU cost', zh: '年度 GPU 空闲成本' }, value: Fmt.usd(annual), tone: 'bad', sub: { en: `~${Fmt.usd(annualAsync)} with async saves`, zh: `异步保存约 ${Fmt.usd(annualAsync)}` } },
          ],
          chart: hbars({ en: 'Annual idle-GPU cost of checkpoint saves, this cluster', zh: '本集群检查点保存造成的年度 GPU 空闲成本' }, [
            { l: { en: 'Sync, your bandwidth', zh: '同步，当前带宽' }, v: annual, c: 'var(--bad)' },
            { l: { en: 'Sync, 5× the bandwidth', zh: '同步，5 倍带宽' }, v: annualFast, c: 'var(--accent-2)' },
            { l: { en: 'Async, ~2 s pause', zh: '异步，约 2 s 暂停' }, v: annualAsync, c: 'var(--good)' },
          ], x => Fmt.usd(x)),
          explain: TB(
            `<p><strong>The arithmetic, live</strong> ${UI.claim('illustrative')}</p>` +
            `<div class="formula">size  = ${pS} parameters × ${v.bpp} bytes = ${size}\nwrite = ${Fmt.num(sizeGB)} GB ÷ ${Fmt.num(v.bw)} GB/s = ${durL(wS)}\nstall = ${durL(wS)} ÷ ${v.iv} min = ${sp} of wall-clock time\ncost  = ${Fmt.num(v.g)} GPUs × ${px} × 8,760 h × ${sp} = ${Fmt.usd(annual)} a year</div>` +
            `<p><strong>Async checkpointing</strong> pauses the GPUs only for the ~1–2 s copy into host DRAM, then drains in the background. Storage must sustain ~${Fmt.sig(drain, 2)} GB/s (size ÷ interval) instead of a ${Fmt.num(v.bw)} GB/s burst, and with a ~2 s pause the idle cost falls to ~${Fmt.usd(annualAsync)}. Five times the bandwidth would save ${Fmt.usd(annual - annualFast)} a year; async saves ${Fmt.usd(annual - annualAsync)} with no new hardware — which is why a pitch built on burst bandwidth erodes. (IBM measured a 7B model’s checkpoint downtime falling from 148.8 s to 6.3 s with PyTorch’s async mode.)</p>` +
            `<p><strong>Failures:</strong> Llama 3 saw 419 unexpected interruptions in 54 days on 16,384 GPUs, one every ~3.1 h. Scaled linearly to ${Fmt.num(v.g)} GPUs (the atlas’s simplifying assumption), the mean time between failures is ~${durL(mtbfS)}. ${G('ai1_young', 'Young’s formula')} puts the best synchronous interval at √(2 × ${durL(wS)} × ${durL(mtbfS)}) ≈ ${durL(tauS)}. At your ${v.iv}-min interval, saves plus expected rework cost ≈ ${Fmt.pct(totalYour, 1)} of the cluster (≈ ${Fmt.pct(totalOpt, 1)} at the optimum), before restart time.${small ? ' Meta’s research clusters measured a 7.9 h mean time to failure for 1,024-GPU jobs, so small clusters can fare worse than this scaling suggests.' : ''}</p>`,
            `<p><strong>实时算式</strong> ${UI.claim('illustrative')}</p>` +
            `<div class="formula">大小 = ${pS} 参数 × ${v.bpp} 字节 = ${size}\n写入 = ${Fmt.num(sizeGB)} GB ÷ ${Fmt.num(v.bw)} GB/s = ${durL(wS, true)}\n停顿 = ${durL(wS, true)} ÷ ${v.iv} 分钟 = 墙钟时间的 ${sp}\n成本 = ${Fmt.num(v.g)} 块 GPU × ${px} × 8,760 小时 × ${sp} = 每年 ${Fmt.usd(annual)}</div>` +
            `<p><strong>异步检查点</strong>只在约 1–2 s 拷贝到主机 DRAM 期间暂停 GPU，之后在后台排空。存储只需持续吸收约 ${Fmt.sig(drain, 2)} GB/s（大小 ÷ 间隔），而不是 ${Fmt.num(v.bw)} GB/s 的突发；按约 2 s 暂停计，空闲成本降至约 ${Fmt.usd(annualAsync)}。带宽提高 5 倍每年可省 ${Fmt.usd(annual - annualFast)}；异步保存无需新硬件就能省下 ${Fmt.usd(annual - annualAsync)}——这正是以突发带宽为卖点的方案会被侵蚀的原因。（IBM 测得，借助 PyTorch 异步模式，7B 模型的检查点停机时间从 148.8 s 降至 6.3 s。）</p>` +
            `<p><strong>故障：</strong>Llama 3 在 16,384 块 GPU 上 54 天内遭遇 419 次意外中断，约每 3.1 小时一次。按 GPU 数线性折算到 ${Fmt.num(v.g)} 块 GPU（本图谱的简化假设），平均故障间隔约为 ${durL(mtbfS, true)}。${G('ai1_young', 'Young 公式')}给出的最优同步间隔为 √(2 × ${durL(wS, true)} × ${durL(mtbfS, true)}) ≈ ${durL(tauS, true)}。按你设定的 ${v.iv} 分钟间隔，保存加预期重做约占集群的 ${Fmt.pct(totalYour, 1)}（最优间隔下约 ${Fmt.pct(totalOpt, 1)}），尚未计入重启时间。${small ? 'Meta 研究集群中 1,024-GPU 作业的平均无故障时间实测为 7.9 小时，因此小集群的实际情况可能比这种折算更差。' : ''}</p>`),
        };
      },
    });
  }

  // ================================================================== 4. INFERENCE & KV CACHE
  const TIER_ROWS = [
    { y: 40, id: 'g1', kind: 'memory', label: { en: 'G1 · GPU HBM', zh: 'G1 · GPU HBM' }, sub: { en: 'active KV, read every step', zh: '活跃 KV，每步都要读取' },
      lat: { en: '≈350 ns from GPU\n(a bandwidth tier)', zh: '距 GPU ≈350 ns\n（带宽层）' }, bw: { en: '3.35–22 TB/s\nper GPU', zh: '3.35–22 TB/s\n每 GPU' }, cap: { en: '80–288 GB\nper GPU', zh: '80–288 GB\n每 GPU' } },
    { y: 88, id: 'g2', kind: 'memory', label: { en: 'G2 · Host DRAM', zh: 'G2 · 主机 DRAM' }, sub: { en: 'recently evicted blocks', zh: '最近被淘汰的块' },
      lat: { en: '~100 ns;\nµs to GPU', zh: '~100 ns；\n到 GPU 为 µs 级' }, bw: { en: '~64 GB/s per GPU\n(PCIe 5)', zh: '每 GPU ~64 GB/s\n（PCIe 5）' }, cap: { en: '2–4 TB\nper node', zh: '2–4 TB\n每节点' } },
    { y: 136, id: 'g2p', kind: 'memory', label: { en: 'G2+ · CXL memory', zh: 'G2+ · CXL 内存' }, sub: { en: 'optional; enlarges G2', zh: '可选；扩大 G2' },
      lat: { en: '+70–90 ns\nvs DRAM', zh: '比 DRAM\n多 70–90 ns' }, bw: { en: '~64 GB/s per\nx16 device', zh: '每 x16 设备\n~64 GB/s' }, cap: { en: '0.25–2 TB\nper device', zh: '0.25–2 TB\n每设备' } },
    { y: 206, id: 'g3', kind: 'media', label: { en: 'G3 · Local NVMe', zh: 'G3 · 本地 NVMe' }, sub: { en: 'warm sessions; this node only', zh: '温会话；仅本节点可见' },
      lat: { en: '~50–100 µs', zh: '~50–100 µs' }, bw: { en: '~7–14 GB/s\nper drive', zh: '~7–14 GB/s\n每块盘' }, cap: { en: '~30 TB per\nDGX B200', zh: '每台 DGX B200\n约 30 TB' } },
    { y: 276, id: 'g35', kind: 'media', label: { en: 'G3.5 · Pod context memory', zh: 'G3.5 · Pod 上下文内存' }, sub: { en: 'NVIDIA CMX (BlueField-4 STX)', zh: 'NVIDIA CMX（BlueField-4 STX）' },
      lat: { en: '~100s of µs', zh: '~数百 µs' }, bw: { en: '800 Gb/s per\nBF-4 DPU', zh: '每个 BF-4 DPU\n800 Gb/s' }, cap: { en: '“PBs per pod”\n(vendor claim)', zh: '“每 pod 数 PB”\n（厂商宣称）' } },
    { y: 324, id: 'g4', kind: 'media', label: { en: 'G4 · Networked storage', zh: 'G4 · 网络化存储' }, sub: { en: 'shared; survives restarts', zh: '共享；重启后仍保留' },
      lat: { en: '~0.1–1+ ms', zh: '~0.1–1+ ms' }, bw: { en: '50–100 GB/s\nper GPU NIC', zh: '每 GPU 网卡\n50–100 GB/s' }, cap: { en: 'PB to EB\nper cluster', zh: '每集群\nPB 至 EB 级' } },
  ];
  const tierSvg = Svg.wrap(660, 414,
    `<g style="font-weight:700">` +
    Svg.text(156, 24, { en: 'Tier', zh: '层级' }, 'note', 'middle') +
    Svg.text(330, 24, { en: 'Latency', zh: '延迟' }, 'note', 'middle') +
    Svg.text(460, 24, { en: 'Bandwidth to GPU', zh: '到 GPU 的带宽' }, 'note', 'middle') +
    Svg.text(590, 24, { en: 'Capacity', zh: '容量' }, 'note', 'middle') + `</g>` +
    TIER_ROWS.map(r => Svg.box(`${SID}-kv-${r.id}`, 44, r.y, 224, 40, r.label, { kind: r.kind, sub: r.sub }) +
      Svg.text(330, r.y + 20, r.lat, 'note', 'middle', 14) +
      Svg.text(460, r.y + 20, r.bw, 'note', 'middle', 14) +
      Svg.text(590, r.y + 20, r.cap, 'note', 'middle', 14)).join('') +
    `<line x1="44" y1="182" x2="650" y2="182" style="stroke:var(--bad);stroke-width:1.5;stroke-dasharray:6 4"/>` +
    Svg.text(347, 194, { en: '~1,000× latency cliff: memory (load/store) above, I/O below', zh: '约 1,000 倍延迟断崖：上方为内存语义（load/store），下方为 I/O 语义' }, 'elabel', 'middle') +
    `<line x1="44" y1="252" x2="650" y2="252" style="stroke:var(--accent);stroke-width:1.5;stroke-dasharray:2 4"/>` +
    Svg.text(347, 264, { en: 'below this line, KV is shared across servers and survives a restart', zh: '此线以下，KV 可跨服务器共享，重启后仍保留' }, 'elabel', 'middle') +
    Svg.edge(`${SID}-kv-dn`, [[14, 44], [14, 358]], { arrow: true }) +
    Svg.edge(`${SID}-kv-up`, [[30, 358], [30, 44]], { arrow: true }) +
    Svg.text(347, 392, { en: 'outer arrow ↓ offload / evict (LRU with a frequency filter)\ninner arrow ↑ onload / prefetch on a prefix hit (NIXL, GDS, RDMA)', zh: '外侧箭头 ↓ 卸载 / 淘汰（带频率过滤的 LRU）\n内侧箭头 ↑ 前缀命中时回载 / 预取（NIXL、GDS、RDMA）' }, 'elabel', 'middle')
  );

  const KV_MODELS = {
    l8: { name: 'Llama 3.1 8B', layers: 32, kvh: 8, hd: 128, wGB: 8 },
    l70: { name: 'Llama 3.1 70B', layers: 80, kvh: 8, hd: 128, wGB: 71 },
    l405: { name: 'Llama 3.1 405B', layers: 126, kvh: 8, hd: 128, wGB: 405 },
    ds3: { name: 'DeepSeek-V3 671B', layers: 61, width: 576, wGB: 671, mla: true },
  };

  const vendorTable = UI.table(
    [{ en: 'Vendor', zh: '厂商' }, { en: 'KV offering', zh: 'KV 产品' }, { en: 'Status / integration', zh: '状态 / 集成' }, { en: 'Headline claim', zh: '主要宣称' }, { en: 'Caveat', zh: '注意事项' }],
    [
      [T('<strong>Everpure</strong>', '<strong>Everpure</strong>'), { en: 'PureKVA on FlashBlade (S3 and NFS); EXA for scale', zh: '基于 FlashBlade 的 PureKVA（S3 与 NFS）；规模化用 EXA' },
        { en: 'vLLM and Dynamo; RDMA pre-staging into GPU memory. Availability announced for October 2026; GA not confirmed', zh: 'vLLM 与 Dynamo；经 RDMA 预置到 GPU 内存。宣布于 2026 年 10 月上市，正式上市（GA）尚未确认' },
        T('Up to 20× faster TTFT ' + UI.claim('vendor'), 'TTFT 最高加快 20 倍 ' + UI.claim('vendor')),
        { en: 'Test details unpublished. MLPerf Storage v3.0: EXA read KV at 1,623.4 GiB/s on 51 hosts (vendor-submitted)', zh: '测试细节未公开。MLPerf Storage v3.0：EXA 在 51 台主机上以 1,623.4 GiB/s 读取 KV（厂商提交）' }],
      ['WEKA', { en: 'Augmented Memory Grid on NeuralMesh', zh: '基于 NeuralMesh 的 Augmented Memory Grid' },
        { en: 'GA 2025-11-18; RDMA + GDS; open-sourced a NIXL plugin; OCI launch partner', zh: '2025-11-18 正式上市（GA）；RDMA + GDS；开源 NIXL 插件；OCI 为首发合作伙伴' },
        T('“1000×” GPU memory extension; up to 20× lower TTFT ' + UI.claim('vendor'), '“1000×” GPU 内存扩展；TTFT 最高降低 20 倍 ' + UI.claim('vendor')),
        { en: 'Longest commercial track record', zh: '商用记录最长' }],
      ['VAST Data', { en: 'VUA (open source, Apr 2025); CNode software on BlueField-4 (CES 2026)', zh: 'VUA（开源，2025 年 4 月）；运行于 BlueField-4 的 CNode 软件（CES 2026）' },
        { en: 'vLLM, LMCache, Dynamo', zh: 'vLLM、LMCache、Dynamo' },
        T('75% lower power for KV operations; hardware 2H 2026 ' + UI.claim('vendor'), 'KV 操作功耗降低 75%；硬件 2H 2026 ' + UI.claim('vendor')),
        { en: 'Closest fit to NVIDIA’s DPU-centric CMX design', zh: '与 NVIDIA 以 DPU 为中心的 CMX 设计契合度最高' }],
      ['DDN', { en: 'KV cache on Infinia and EXAScaler', zh: '在 Infinia 和 EXAScaler 上提供 KV 缓存' },
        { en: 'Dynamo/NIXL-integrated since June 2026', zh: '自 2026 年 6 月起与 Dynamo/NIXL 集成' },
        T('Up to 55× faster KV loading (2026) ' + UI.claim('vendor'), 'KV 加载最高快 55 倍（2026）' + UI.claim('vendor')),
        { en: 'Multipliers vary widely by baseline', zh: '倍数随基线差异很大' }],
      ['HPE', { en: 'Alletra MP X10000 KV offload', zh: 'Alletra MP X10000 KV 卸载' },
        { en: 'Kamiwaza-validated test on H200', zh: '在 H200 上经 Kamiwaza 验证的测试' },
        T('Up to 20× faster TTFT, 17× effective throughput ' + UI.claim('vendor'), 'TTFT 最高加快 20 倍，有效吞吐量 17 倍 ' + UI.claim('vendor')),
        { en: 'Sponsored content', zh: '赞助内容' }],
      ['NVIDIA', { en: 'BlueField-4 STX / CMX “G3.5” tier', zh: 'BlueField-4 STX / CMX “G3.5”层' },
        { en: 'Native to Dynamo, Spectrum-X, BlueField-4', zh: '原生集成于 Dynamo、Spectrum-X、BlueField-4' },
        T('5× tokens/s and 5× power efficiency vs traditional storage ' + UI.claim('vendor'), '相较传统存储 5 倍 tokens/s、5 倍能效 ' + UI.claim('vendor')),
        { en: 'Defines the socket; partners supply software and flash', zh: '定义插槽；合作伙伴提供软件和闪存' }],
    ]);

  function kvHTML() {
    return TB(
      `<p>A language model writes one token at a time. At each step every layer compares the new token’s <em>query</em> with the <em>keys</em> of all earlier tokens and blends their <em>values</em>. Keeping each token’s K and V — the ${G('ai1_kv', 'KV cache')} — saves recomputing the whole history at every step. It is a conversation’s working memory, and it is big: <strong>KV bytes per token = 2 (K and V) × layers × KV heads × head dimension × bytes per value</strong>.</p>` +
      `<p>Serving has two phases (${G('ai1_prefill', 'prefill vs decode')}). <strong>Prefill</strong> processes the whole prompt in parallel — compute-bound — and ends when the first token appears (${G('ai1_ttft', 'TTFT')}). <strong>Decode</strong> then emits one token per step, and every step rereads the weights and <em>the entire KV cache of every sequence in the batch</em> — memory-bound. So active KV must live in HBM; storage can only hold KV that is not being decoded right now: between turns, while an agent waits on a tool, or a shared prefix not yet in use.</p>`,
      `<p>语言模型一次生成一个 token。每一步，每一层都要把新 token 的<em>查询</em>与此前所有 token 的<em>键</em>比较，并混合它们的<em>值</em>。保存每个 token 的 K 和 V——即 ${G('ai1_kv', 'KV 缓存')}——就不必每一步都重算整段历史。它是一段对话的工作内存，而且很大：<strong>每 token KV 字节数 = 2（K 和 V）× 层数 × KV 头数 × 头维度 × 每值字节数</strong>。</p>` +
      `<p>推理服务分两个阶段（${G('ai1_prefill', '预填充与解码')}）。<strong>预填充</strong>并行处理整个提示——受算力约束——在首个 token 出现时结束（${G('ai1_ttft', 'TTFT')}）。随后<strong>解码</strong>每步输出一个 token，每一步都要重读权重以及<em>批次中每个序列的全部 KV 缓存</em>——受内存约束。因此活跃 KV 必须驻留在 HBM；存储只能保存当前未在解码的 KV：对话轮次之间、智能体等待工具返回时，或尚未使用的共享前缀。</p>`) +
      UI.callout('bridge',
        `<p>Decode is the low-arithmetic-intensity corner of a roofline plot, and the KV cache is its working set. Example: 16 sessions at 128K on a 70B model hold 687 GB of KV. Across eight B200s each GPU reads ~86 GB per step — about 11 ms at 8 TB/s of HBM bandwidth, versus ~1 ms for the weights. Streaming those 86 GB over a 50 GB/s link would take 1.7 s <em>per token</em>. Below HBM it behaves like any cache hierarchy: the block hash is the tag, eviction is LRU with a frequency filter, and a miss costs recompute time — never correctness.</p>`,
        `<p>解码处在屋顶线图中低算术强度的那一角，KV 缓存就是它的工作集。算例：70B 模型上 16 个 128K 会话持有 687 GB KV。分布到八块 B200 上，每块 GPU 每步读取约 86 GB——按 8 TB/s 的 HBM 带宽约需 11 ms，而读取权重仅需约 1 ms。若改从 50 GB/s 的链路流式读取这 86 GB，<em>每个 token</em> 需要 1.7 s。在 HBM 以下，它和任何缓存层级一样：块哈希就是标签（tag），淘汰策略是带频率过滤的 LRU，未命中的代价是重算时间——而绝不影响正确性。</p>`) +
      narrow(UI.figure(tierSvg, { en: 'The KV hierarchy. NVIDIA Dynamo’s KV Block Manager names G1–G4 and NVIDIA labels the BlueField-4 CMX pod tier “G3.5”; CXL memory is not a KVBM tier but enlarges G2 (still DRAM, at roughly 20× flash’s cost per GB-hour). Order-of-magnitude values, 2026; reference node = DGX B200 class.', zh: 'KV 层级结构。NVIDIA Dynamo 的 KV Block Manager 定义了 G1–G4，NVIDIA 把 BlueField-4 CMX 的 pod 层称为“G3.5”；CXL 内存不是 KVBM 层级，而是扩大 G2（仍是 DRAM，每 GB·小时成本约为闪存的 20 倍）。数值为 2026 年的数量级；参考节点为 DGX B200 级。' }), 800) +
      `<div id="${SID}-calc-kv"></div>` +
      UI.callout('example',
        `<p><strong>Recompute or fetch?</strong> (Llama 3.1 70B, 128K context, 8-GPU B200-class node.) Rebuilding the KV takes ≈ 4.1×10¹⁶ FLOPs — ≈ 2.6 s and ≈ 21 GPU-seconds at an assumed 16 PFLOPS delivered. Fetching the 43 GB over eight 400 Gb/s NICs at ~80% efficiency (~320 GB/s) takes ≈ 0.13 s, with the GPUs free. Fetching wins above roughly <strong>2–5 GB/s per GPU</strong>, a low bar for RDMA flash — which is why KV offload works at all. The market already prices a hit: Anthropic bills cache reads at 0.1× the base input price, and DeepSeek prices a disk-cache hit at one-tenth of a miss ${UI.claim('company')}.</p>`,
        `<p><strong>重算还是读取？</strong>（Llama 3.1 70B，128K 上下文，8-GPU B200 级节点。）重建 KV 约需 4.1×10¹⁶ FLOPs——按假设的 16 PFLOPS 实际算力，约 2.6 s、约 21 GPU 秒。经八块 400 Gb/s 网卡以约 80% 效率（约 320 GB/s）读取这 43 GB 约需 0.13 s，且期间 GPU 空闲可用。当带宽高于约<strong>每 GPU 2–5 GB/s</strong> 时读取胜出，对 RDMA 闪存而言门槛很低——这正是 KV 卸载可行的原因。市场已经在为命中定价：Anthropic 对缓存读取按基础输入价格的 0.1 倍计费，DeepSeek 对磁盘缓存命中的定价为未命中的十分之一 ${UI.claim('company')}。</p>`) +
      TB(`<p><strong>Who sells the KV tier.</strong> Every storage vendor now offers one, and every headline number is the vendor’s own:</p>`,
        `<p><strong>谁在销售 KV 层。</strong>如今每家存储厂商都推出了相关产品，而所有主要数字都来自厂商自己：</p>`) +
      vendorTable +
      UI.callout('caution',
        `<p>Discount the multipliers. Most “20× faster TTFT” claims compare against <em>no cache at all</em>; ask for the baseline (recompute, local NVMe or LMCache on DRAM), the context length and the hit rate. The only comparable numbers so far come from MLPerf Storage v3.0’s new KV-cache test (September 2026), which WEKA, VAST and DDN did not enter. And “storage extends GPU memory” is wrong: storage holds <em>inactive</em> KV; decode cannot run from flash.</p>`,
        `<p>对倍数打折看待。大多数“TTFT 快 20 倍”的宣称都以<em>完全没有缓存</em>为基线；要问清基线（重算、本地 NVMe 还是 DRAM 上的 LMCache）、上下文长度和命中率。迄今唯一可比的数字来自 MLPerf Storage v3.0 新增的 KV 缓存测试（2026 年 9 月），而 WEKA、VAST 和 DDN 都没有参加。另外，“存储扩展了 GPU 内存”的说法是错的：存储保存的是<em>非活跃</em> KV；解码无法从闪存上运行。</p>`) +
      UI.callout('why',
        `<p>Training storage is a one-time sale per cluster; inference spending recurs, and KV caching is the first inference workload that needs shared-storage capacity and bandwidth <em>on every user request</em>. If a cache tier lets a GPU fleet serve more conversations per GPU, storage gets paid from the GPU budget. The defensible position is the <strong>shared pod-to-cluster tier</strong> — too big for DRAM, too shared for local NVMe — because any GPU can then hit any session’s prefix. The risks: NVIDIA defines the tier (KVBM names, ${G('ai1_nixl', 'NIXL')}, the CMX rack) and could turn storage into a commodity flash shelf behind its DPUs; a DGX already ships ~31 TB of “free” local NVMe; and model architects keep shrinking KV (MLA and fp8/fp4 KV cut bytes per token 4–10×).</p>`,
        `<p>训练存储是每个集群一次性的销售；推理支出则是经常性的，而 KV 缓存是第一个在<em>每次用户请求</em>时都需要共享存储容量和带宽的推理负载。如果缓存层能让一组 GPU 在每块 GPU 上服务更多对话，存储的费用就来自 GPU 预算。可守住的位置是<strong>从 pod 到集群的共享层</strong>——DRAM 装不下、本地 NVMe 又无法共享——因为这样任何 GPU 都能命中任何会话的前缀。风险在于：NVIDIA 正在定义这一层（KVBM 的命名、${G('ai1_nixl', 'NIXL')}、CMX 机柜），可能把存储变成其 DPU 背后的通用闪存货架；一台 DGX 本身就带有约 31 TB“免费”的本地 NVMe；而模型架构师还在不断压缩 KV（MLA 和 fp8/fp4 KV 使每 token 字节数减少 4–10 倍）。</p>`);
  }

  function mountKvCalc(el) {
    UI.calculator(el, {
      title: { en: 'How much memory does a conversation need?', zh: '一段对话需要多少内存？' },
      inputs: [
        { id: 'm', label: { en: 'Model', zh: '模型' }, value: 'l70', options: [
          { value: 'l8', label: { en: 'Llama 3.1 8B (32 layers · 8 KV heads · dim 128)', zh: 'Llama 3.1 8B（32 层 · 8 个 KV 头 · 维度 128）' } },
          { value: 'l70', label: { en: 'Llama 3.1 70B (80 layers · 8 KV heads · dim 128)', zh: 'Llama 3.1 70B（80 层 · 8 个 KV 头 · 维度 128）' } },
          { value: 'l405', label: { en: 'Llama 3.1 405B (126 layers · 8 KV heads · dim 128)', zh: 'Llama 3.1 405B（126 层 · 8 个 KV 头 · 维度 128）' } },
          { value: 'ds3', label: { en: 'DeepSeek-V3 671B (MLA, 61 layers)', zh: 'DeepSeek-V3 671B（MLA，61 层）' } },
        ] },
        { id: 'b', label: { en: 'KV precision', zh: 'KV 精度' }, value: 2, options: [
          { value: 2, label: { en: 'fp16 / bf16 — 2 bytes per value', zh: 'fp16 / bf16——每值 2 字节' } },
          { value: 1, label: { en: 'fp8 — 1 byte (doubles sessions)', zh: 'fp8——1 字节（会话数翻倍）' } },
        ] },
        { id: 'ctx', label: { en: 'Context length', zh: '上下文长度' }, min: 12, max: 20, step: 1, value: 17, unit: { en: 'tokens', zh: 'token' }, fmt: v => ctxLabel(Math.pow(2, v)),
          help: { en: 'Contexts above 128K are hypothetical for Llama 3.1; they show the linear scaling.', zh: '对 Llama 3.1 而言，128K 以上的上下文是假设情形，用于展示线性增长。' } },
        { id: 's', label: { en: 'Concurrent or retained sessions', zh: '并发或保留的会话数' }, min: 0, max: 5, step: 0.01, value: 1.20412, fmt: v => Fmt.num(sessionsOf(v)),
          help: { en: 'Log scale, 1 to 100,000.', zh: '对数刻度，1 至 100,000。' } },
        { id: 'h', label: { en: 'GPU HBM per 8-GPU node', zh: '每个 8-GPU 节点的 HBM' }, value: 1440, options: [
          { value: 640, label: { en: '8 × 80 GB = 640 GB (H100-class)', zh: '8 × 80 GB = 640 GB（H100 级）' } },
          { value: 1128, label: { en: '8 × 141 GB = 1,128 GB (H200)', zh: '8 × 141 GB = 1,128 GB（H200）' } },
          { value: 1440, label: { en: '8 × 180 GB = 1,440 GB (DGX B200)', zh: '8 × 180 GB = 1,440 GB（DGX B200）' } },
          { value: 2304, label: { en: '8 × 288 GB = 2,304 GB (Rubin-class GPUs)', zh: '8 × 288 GB = 2,304 GB（Rubin 级 GPU）' } },
        ] },
      ],
      presets: [
        { label: { en: 'Llama 3.1 70B · 16 × 128K', zh: 'Llama 3.1 70B · 16 × 128K' }, values: { m: 'l70', b: 2, ctx: 17, s: 1.20412, h: 1440 } },
        { label: { en: 'Llama 3.1 405B · 16 × 128K', zh: 'Llama 3.1 405B · 16 × 128K' }, values: { m: 'l405', b: 2, ctx: 17, s: 1.20412, h: 1440 } },
        { label: { en: 'Agent fleet · 70B · 10,000 sessions', zh: '智能体集群 · 70B · 10,000 个会话' }, values: { m: 'l70', b: 2, ctx: 17, s: 4, h: 1440 } },
      ],
      compute(v) {
        const M = KV_MODELS[v.m] || KV_MODELS.l70;
        const b = v.b === 1 ? 1 : 2;
        const perTok = M.mla ? M.layers * M.width * b : 2 * M.layers * M.kvh * M.hd * b;
        const kib = perTok / 1024;
        const tokens = Math.pow(2, v.ctx);
        const sessGB = perTok * tokens / 1e9;
        const n = sessionsOf(v.s);
        const totGB = sessGB * n;
        const ratio = totGB / v.h;
        const freeGB = v.h - M.wGB;
        const fit = freeGB > 0 ? Math.floor(freeGB / sessGB) : 0;
        const spill = Math.max(0, n - fit);
        const fetchS = sessGB / 320;
        const ctx = ctxLabel(tokens);
        const kibS = Fmt.sig(kib, 3);
        const fEn = M.mla
          ? `KV/token = ${M.layers} layers × 576 values (512-wide latent + 64-wide positional key) × ${b} B = ${Fmt.num(perTok)} B (${kibS} KiB)`
          : `KV/token = 2 × ${M.layers} layers × ${M.kvh} KV heads × ${M.hd} dims × ${b} B = ${Fmt.num(perTok)} B (${kibS} KiB)`;
        const fZh = M.mla
          ? `每 token KV = ${M.layers} 层 × 576 个值（512 维潜在向量 + 64 维位置键）× ${b} B = ${Fmt.num(perTok)} B（${kibS} KiB）`
          : `每 token KV = 2 × ${M.layers} 层 × ${M.kvh} 个 KV 头 × ${M.hd} 维 × ${b} B = ${Fmt.num(perTok)} B（${kibS} KiB）`;
        const hbmEn = freeGB > 0
          ? `After ~${Fmt.num(M.wGB)} GB of fp8 weights, ${Fmt.bytes(freeGB)} of the node’s HBM is left for KV: about <strong>${Fmt.num(fit)} sessions</strong> of this size can be decoded at once (fewer after activations).` +
            (spill > 0 ? ` The other ${Fmt.num(spill)} sessions’ KV — ${Fmt.bytes(spill * sessGB)} — must wait in G2–G4 (host DRAM, local NVMe, shared flash) or be recomputed when the user returns.` : ` All ${Fmt.num(n)} sessions fit; a lower tier pays only for sessions that go idle or share prefixes.`)
          : `${M.name}’s ~${Fmt.num(M.wGB)} GB of fp8 weights alone exceed this node’s HBM: the model must be spread across more GPUs before any KV fits.`;
        const hbmZh = freeGB > 0
          ? `扣除约 ${Fmt.num(M.wGB)} GB 的 fp8 权重后，节点 HBM 还剩 ${Fmt.bytes(freeGB)} 可用于 KV：约可同时解码 <strong>${Fmt.num(fit)} 个</strong>此规模的会话（计入激活值后更少）。` +
            (spill > 0 ? `其余 ${Fmt.num(spill)} 个会话的 KV——${Fmt.bytes(spill * sessGB)}——必须暂存在 G2–G4（主机 DRAM、本地 NVMe、共享闪存）中，或在用户回访时重算。` : `全部 ${Fmt.num(n)} 个会话都能装下；较低层级只对空闲或共享前缀的会话才有价值。`)
          : `${M.name} 约 ${Fmt.num(M.wGB)} GB 的 fp8 权重本身就超过了该节点的 HBM：必须先把模型分布到更多 GPU 上，才能放下任何 KV。`;
        return {
          outputs: [
            { label: { en: 'KV per token', zh: '每 token KV' }, value: kibS + ' KiB', sub: { en: `${Fmt.num(perTok)} bytes`, zh: `${Fmt.num(perTok)} 字节` } },
            { label: { en: 'KV per session', zh: '每会话 KV' }, value: Fmt.bytes(sessGB), sub: { en: `${ctx} tokens`, zh: `${ctx} token` }, tone: 'accent' },
            { label: { en: `Total KV, ${Fmt.num(n)} sessions`, zh: `${Fmt.num(n)} 个会话的 KV 总量` }, value: Fmt.bytes(totGB) },
            { label: { en: '× one node’s HBM', zh: '相当于单节点 HBM 的倍数' }, value: fmtX(ratio), tone: ratio > 1 ? 'bad' : 'good',
              sub: freeGB > 0 ? { en: `~${Fmt.num(fit)} sessions fit after weights`, zh: `扣除权重后约容纳 ${Fmt.num(fit)} 个会话` } : { en: 'weights alone overflow HBM', zh: '仅权重就超出 HBM' } },
          ],
          chart: hbars({ en: 'Your total KV vs one node’s memory tiers (DGX B200 DRAM and NVMe)', zh: '你的 KV 总量 vs 单节点各内存层（DGX B200 的 DRAM 与 NVMe）' }, [
            { l: { en: 'Total KV, this scenario', zh: 'KV 总量（本情景）' }, v: totGB, c: ratio > 1 ? 'var(--bad)' : 'var(--good)' },
            { l: { en: 'G1 · node HBM (selected)', zh: 'G1 · 节点 HBM（所选）' }, v: v.h, c: 'var(--accent-2)' },
            { l: { en: 'G2 · host DRAM (2 TB)', zh: 'G2 · 主机 DRAM（2 TB）' }, v: 2000, c: 'var(--accent-2)' },
            { l: { en: 'G3 · local NVMe (30.7 TB)', zh: 'G3 · 本地 NVMe（30.7 TB）' }, v: 30720, c: 'var(--c-everpure)' },
          ], x => Fmt.bytes(x)),
          explain: TB(
            `<div class="formula">${fEn}\nKV/session = ${kibS} KiB × ${Fmt.num(tokens)} tokens = ${Fmt.bytes(sessGB)}\ntotal = ${Fmt.bytes(sessGB)} × ${Fmt.num(n)} sessions = ${Fmt.bytes(totGB)} → ${fmtX(ratio)} of ${Fmt.num(v.h)} GB node HBM</div>` +
            `<p>${hbmEn}</p>` +
            `<p><strong>Fetch instead of recompute:</strong> pulling one session back over eight 400 Gb/s NICs (~320 GB/s) takes ≈ ${durL(fetchS)}. For comparison, the atlas puts a full 128K prefill recompute on Llama 3.1 70B at ≈ 2.6 s on an 8-GPU B200-class node.${M.mla ? ' MLA caches one compressed latent per layer instead of separate K and V — model-side shrinkage that any storage pitch has to survive.' : ''}</p>` +
            `<p><strong>What it means:</strong> a few hundred retained long conversations exceed everything one node holds, so the shared KV tier is sized by retained sessions × context — and paid for by hit rate. ${UI.claim('illustrative')}</p>`,
            `<div class="formula">${fZh}\n每会话 KV = ${kibS} KiB × ${Fmt.num(tokens)} token = ${Fmt.bytes(sessGB)}\n总量 = ${Fmt.bytes(sessGB)} × ${Fmt.num(n)} 个会话 = ${Fmt.bytes(totGB)} → 节点 ${Fmt.num(v.h)} GB HBM 的 ${fmtX(ratio)}</div>` +
            `<p>${hbmZh}</p>` +
            `<p><strong>以读取代替重算：</strong>经八块 400 Gb/s 网卡（约 320 GB/s）取回一个会话约需 ${durL(fetchS, true)}。作为对比，本图谱估算在 8-GPU B200 级节点上为 Llama 3.1 70B 完整重算 128K 预填充约需 2.6 s。${M.mla ? 'MLA 每层只缓存一个压缩潜在向量，而不是分别缓存 K 和 V——这是任何存储方案都必须经得起的模型侧压缩。' : ''}</p>` +
            `<p><strong>意味着什么：</strong>几百个保留的长对话就会超过单个节点能容纳的全部内存，因此共享 KV 层的规模由“保留会话数 × 上下文长度”决定——而为它买单的是命中率。${UI.claim('illustrative')}</p>`),
        };
      },
    });
  }

  // ================================================================== 5. RAG, VECTORS, LAKEHOUSES
  const ragSvg = Svg.wrap(660, 320,
    Svg.box(`${SID}-r-q`, 12, 30, 136, 56, { en: 'Question', zh: '提问' }, { kind: 'client', sub: { en: 'user or agent', zh: '用户或智能体' } }) +
    Svg.box(`${SID}-r-emb`, 176, 30, 136, 56, { en: 'Embed query', zh: '查询向量化' }, { kind: 'compute', sub: { en: 'GPU · 10–30 ms', zh: 'GPU · 10–30 ms' } }) +
    Svg.box(`${SID}-r-ann`, 340, 30, 136, 56, { en: 'Vector search', zh: '向量检索' }, { kind: 'media', sub: { en: '2–50 ms (DRAM/SSD)', zh: '2–50 ms（DRAM/SSD）' } }) +
    Svg.box(`${SID}-r-get`, 504, 30, 136, 56, { en: 'Fetch 50 chunks', zh: '读取 50 个文本块' }, { kind: 'media', sub: { en: '5–50 ms (GETs)', zh: '5–50 ms（GET）' } }) +
    Svg.edge(`${SID}-r-e1`, [[148, 58], [176, 58]]) + Svg.edge(`${SID}-r-e2`, [[312, 58], [340, 58]]) + Svg.edge(`${SID}-r-e3`, [[476, 58], [504, 58]]) +
    Svg.text(408, 102, { en: 'object-native index: 100–500 ms', zh: '对象原生索引：100–500 ms' }, 'elabel', 'middle') +
    Svg.edge(`${SID}-r-e4`, [[572, 86], [572, 150]]) +
    Svg.box(`${SID}-r-rr`, 504, 150, 136, 56, { en: 'Rerank', zh: '重排序' }, { kind: 'compute', sub: { en: 'GPU · 20–100 ms', zh: 'GPU · 20–100 ms' } }) +
    Svg.box(`${SID}-r-pf`, 340, 150, 136, 56, { en: 'LLM prefill', zh: 'LLM 预填充' }, { kind: 'compute', sub: { en: 'GPU · 200–800 ms', zh: 'GPU · 200–800 ms' } }) +
    Svg.box(`${SID}-r-ft`, 176, 150, 136, 56, { en: 'First token', zh: '首个 token' }, { kind: 'client', sub: { en: 'under ~1 s', zh: '约 1 s 以内' } }) +
    Svg.edge(`${SID}-r-e5`, [[504, 178], [476, 178]]) + Svg.edge(`${SID}-r-e6`, [[340, 178], [312, 178]]) +
    Svg.box(`${SID}-r-kv`, 340, 250, 136, 56, { en: 'Reuse prefix KV', zh: '复用前缀 KV' }, { kind: 'media', sub: { en: 'from flash (Ch 32)', zh: '从闪存加载（第 32 章）' } }) +
    Svg.edge(`${SID}-r-e7`, [[408, 250], [408, 206]]) +
    `<g class="node kind-media"><rect x="12" y="156" width="14" height="14" rx="3"/></g>` + Svg.text(32, 163, { en: 'storage-bound step', zh: '受存储约束的步骤' }, 'note') +
    `<g class="node kind-compute"><rect x="12" y="182" width="14" height="14" rx="3"/></g>` + Svg.text(32, 189, { en: 'GPU step', zh: 'GPU 步骤' }, 'note') +
    Svg.text(12, 278, { en: 'Illustrative budget, not a benchmark:\nstorage steps are ~10–30% of TTFT\nwhen warm; a cold object-store\nindex can become the largest step.', zh: '示意预算，并非基准测试：\n预热时存储步骤约占 TTFT 的\n10–30%；冷的对象存储索引\n可能成为耗时最长的一步。' }, 'elabel')
  );

  const vecChart = Charts.bar({
    horizontal: true, labelWidth: 190,
    title: { en: 'Media cost per replica, 1B × 1,024-dim vectors (US$ thousands, 2026 prices)', zh: '每个副本的介质成本，10 亿 × 1,024 维向量（千美元，2026 年价格）' },
    categories: [
      { en: 'HNSW fp32 in DRAM', zh: 'HNSW fp32 全在 DRAM' },
      { en: 'HNSW int8 + SSD copy', zh: 'HNSW int8 + SSD 副本' },
      { en: 'IVF-PQ + SSD vectors', zh: 'IVF-PQ + SSD 向量' },
      { en: 'DiskANN (graph on SSD)', zh: 'DiskANN（图在 SSD）' },
    ],
    series: [
      { name: { en: 'Total media', zh: '介质总成本' }, values: [66.3, 21.7, 4.1, 4.2], color: 'var(--c-everpure)' },
      { name: { en: 'of which DRAM', zh: '其中 DRAM' }, values: [63.2, 18.7, 1.0, 0.9], color: 'var(--accent-2)' },
    ],
    fmt: v => (v === 0 ? '$0' : '$' + (v >= 10 ? Fmt.num(v, 0) : Fmt.num(v, 1)) + 'k'),
  });

  function ragHTML() {
    return TB(
      `<p><strong>Retrieval-augmented generation (RAG)</strong> turns a company’s documents into an LLM’s working memory. Offline, documents are chunked, each chunk becomes an embedding vector (say 1,024 numbers), and the vectors are indexed. At question time the system embeds the question, finds the nearest chunks and pastes them into the prompt. Storage sits on three steps: vector search, chunk fetch and, increasingly, KV-cache reuse. Retrieval is latency-bound, not bandwidth-bound: fifty 2 KB chunks are only 100 KB, but each GET pays a full round trip.</p>`,
      `<p><strong>检索增强生成（RAG）</strong>把企业的文档变成大语言模型的工作记忆。离线时，文档被切块，每个文本块被转成一个嵌入向量（例如 1,024 个数字），再建立索引。提问时，系统把问题向量化，找到最接近的文本块，粘贴进提示词。存储位于其中三个步骤：向量检索、文本块读取，以及日益重要的 KV 缓存复用。检索受延迟约束，而不是受带宽约束：50 个 2 KB 的文本块只有 100 KB，但每次 GET 都要付出一次完整的往返时间。</p>`) +
      narrow(UI.figure(ragSvg, { en: 'The RAG request path with an illustrative latency budget (Ch 33). Object-native search figures come from vendor documentation (e.g., Databricks ~250 ms for storage-optimized endpoints; AWS ~100 ms for hot S3 Vectors indexes).', zh: '带示意性延迟预算的 RAG 请求路径（第 33 章）。对象原生检索的数字来自厂商文档（例如 Databricks 存储优化端点约 250 ms；AWS 热 S3 Vectors 索引约 100 ms）。' }), 800) +
      UI.callout('example',
        `<p><strong>The 4 TB problem.</strong> 1 billion vectors × 1,024 dimensions × 4 bytes = 4.1×10¹² bytes ≈ <strong>4.1 TB</strong> raw, before an ${G('ai1_ann', 'HNSW')} graph adds ~264 GB of neighbour links. At ~US$14.5/GB for 2026 server DRAM, an all-in-memory replica carries ~US$63,000 of DRAM, plus ~US$3,000 for an fp32 copy on SSD. DiskANN keeps only 64-byte compressed (PQ) codes in DRAM — 64 GB, ~US$900 — and the 4.4 TB graph on SSD at ~US$0.75/GB (~US$3,300). That is <strong>~US$66k versus ~US$4k of media per replica, roughly 16×</strong>, and why billion-scale indexes are moving to flash and object storage. Embeddings can even outweigh the source: 10 TB of text becomes ~5 billion chunks and ~20 TB of vectors.</p>`,
        `<p><strong>4 TB 问题。</strong>10 亿个向量 × 1,024 维 × 4 字节 = 4.1×10¹² 字节 ≈ <strong>4.1 TB</strong> 原始数据，${G('ai1_ann', 'HNSW')} 图还要再加约 264 GB 的邻居链接。按 2026 年服务器 DRAM 约 US$14.5/GB 计算，一个全内存副本需承载约 US$63,000 的 DRAM，另加约 US$3,000 用于在 SSD 上保存 fp32 副本。DiskANN 只在 DRAM 中保留 64 字节的压缩（PQ）编码——64 GB，约 US$900——把 4.4 TB 的图放在约 US$0.75/GB 的 SSD 上（约 US$3,300）。即<strong>每个副本的介质成本约 US$66k 对约 US$4k，约 16 倍</strong>，这正是十亿级索引正迁移到闪存和对象存储的原因。嵌入向量甚至可能比源数据还大：10 TB 文本会变成约 50 亿个文本块、约 20 TB 向量。</p>`) +
      narrow(vecChart) +
      UI.callout('bridge',
        `<p>An HNSW walk is linked-list pointer chasing: the next address depends on data not yet loaded, so it is latency-bound and prefetchers cannot help. DiskANN’s beam width is memory-level parallelism — a few SSD reads in flight per hop. ~30 dependent rounds × ~100 µs per NVMe read ≈ 3 ms per query; behind a networked array adding ~0.5 ms per round trip, ~15–18 ms; behind a 20 ms object GET, ~600 ms. Product quantization is weight quantization for vectors: 4,096 bytes → 64 bytes, with full-precision re-ranking from SSD to recover accuracy.</p>`,
        `<p>HNSW 游走就是链表指针追逐：下一个地址取决于尚未加载的数据，因此受延迟约束，预取器也无能为力。DiskANN 的束宽就是内存级并行度——每一跳同时发出几次 SSD 读取。约 30 轮相互依赖的读取 × 每次 NVMe 读取约 100 µs ≈ 每次查询 3 ms；若放在每次往返增加约 0.5 ms 的网络化阵列后面，约 15–18 ms；若放在 20 ms 的对象 GET 后面，约 600 ms。乘积量化（PQ）就是向量版的权重量化：4,096 字节 → 64 字节，再用 SSD 上的全精度向量重排序来找回精度。</p>`) +
      TB(
        `<p><strong>Lakehouses in brief.</strong> Parquet stores columns in compressed ~1 MB pages — ideal for scans, poor for random rows: fetching 1 million random 4 KB embeddings could drag ~1 TB off storage to deliver 4 GB, a 250× amplification. <strong>Lance</strong> lays out wide values so one row costs about one I/O. <strong>Apache Iceberg</strong> (like Delta Lake and Hudi) adds transactions over plain files in object storage by atomically swapping one root pointer in a ${G('ai1_catalog', 'catalog')} — and the catalog is the prize: Databricks bought Tabular, founded by Iceberg’s creators, for a reported US$1–2B in 2024, and SAP agreed to buy Dremio in 2026. Storage’s part is real but narrow: fast small-object GETs and PUTs, high LIST rates and automatic compaction.</p>`,
        `<p><strong>湖仓简述。</strong>Parquet 把列存储在约 1 MB 的压缩页中——扫描时理想，随机读取行时很差：随机读取 100 万个 4 KB 的嵌入向量，可能要从存储拖出约 1 TB 才能交付 4 GB，放大 250 倍。<strong>Lance</strong> 对宽值的布局使读取一行大约只需一次 I/O。<strong>Apache Iceberg</strong>（与 Delta Lake、Hudi 类似）通过在${G('ai1_catalog', '目录')}中原子切换一个根指针，为对象存储中的普通文件增加事务——而目录才是真正的奖品：2024 年 Databricks 收购了由 Iceberg 创建者创立的 Tabular，据报道价格为 US$1–2B；SAP 于 2026 年同意收购 Dremio。存储在其中的作用真实但有限：快速的小对象 GET 和 PUT、高 LIST 速率，以及自动合并（compaction）。</p>`) +
      TB(`<p><strong>Who captures the value — storage vendors or database vendors?</strong> Steelman both sides:</p>`, `<p><strong>价值归谁——存储厂商还是数据库厂商？</strong>双方的最强论证如下：</p>`) +
      `<div class="grid c2">` +
      `<div class="card"><h4>${T('Case for data platforms', '数据平台一方')}</h4>` +
      TB(`<ul><li>Vector search became a <em>feature</em> within about two years — in Postgres, Elastic, Databricks, Snowflake and S3 itself (S3 Vectors GA December 2025, 2 billion vectors per index).</li><li>The revenue pools dwarf storage data services: Databricks reported a >US$7B run-rate at a US$190B valuation ${UI.claim('company')} (August 2026); Snowflake booked US$4.47B of FY2026 product revenue.</li><li>Specialists are squeezed: Pinecone (US$100M Series B at a US$750M valuation, 2023) replaced its founder-CEO in September 2025.</li><li>Catalogs, not bytes, carry permissions and lineage.</li></ul>`,
        `<ul><li>向量检索在约两年内就变成了一项<em>功能</em>——Postgres、Elastic、Databricks、Snowflake 乃至 S3 本身都有（S3 Vectors 于 2025 年 12 月正式上市，每个索引 20 亿向量）。</li><li>收入池远超存储厂商的数据服务：Databricks 报告年化收入超过 US$7B、估值 US$190B ${UI.claim('company')}（2026 年 8 月）；Snowflake FY2026 产品收入为 US$4.47B。</li><li>专业厂商被两面挤压：Pinecone（2023 年 US$100M B 轮融资，估值 US$750M）于 2025 年 9 月更换了创始人 CEO。</li><li>承载权限和数据血缘的是目录，而不是字节。</li></ul>`) + `</div>` +
      `<div class="card"><h4>${T('Case for storage vendors', '存储厂商一方')}</h4>` +
      TB(`<ul><li>Most enterprise unstructured data sits on on-premises file and object systems, kept there by sovereignty or cost; embedding it in place avoids an expensive copy.</li><li>SSD-resident indexes (DiskANN, IVF/SPANN) expand flash demand.</li><li>Every storage vendor now ships a “data engine”: Everpure Data Stream and Data Intelligence, VAST DataBase with vectors, NetApp AI Data Engine, Dell AI Data Platform (Elastic, Starburst).</li><li>If the data cannot leave the building, the platform that holds it is the natural home for the index.</li></ul>`,
        `<ul><li>企业的大部分非结构化数据位于本地文件和对象系统中，出于数据主权或成本原因留在那里；就地生成嵌入向量可以避免昂贵的复制。</li><li>SSD 常驻索引（DiskANN、IVF/SPANN）扩大了闪存需求。</li><li>每家存储厂商如今都推出了“数据引擎”：Everpure 的 Data Stream 与 Data Intelligence、带向量能力的 VAST DataBase、NetApp AI Data Engine、Dell AI Data Platform（Elastic、Starburst）。</li><li>如果数据不能离开本地机房，承载数据的平台就是索引的天然归宿。</li></ul>`) + `</div></div>` +
      UI.callout('why',
        `<p>Bytes are replaceable; catalogs, metadata and governance are sticky. Everpure’s answer is FlashBlade as the substrate, <strong>Data Stream</strong> (an ingest-to-vector pipeline, GA June 2026) and <strong>Data Intelligence</strong> (formerly 1touch) for metadata. Options a strategy team might evaluate, based on public information: make FlashBlade the best on-premises target for Iceberg and Lance (managed compaction, published small-object and LIST performance, a result on MLPerf Storage v3.0’s new vector-database workload); partner with engines and catalogs rather than build a database; and treat Data Intelligence’s metadata as the control point that makes FlashBlade the system of record for <em>what the data is</em>.</p>`,
        `<p>字节可以替换；目录、元数据和治理则具有黏性。Everpure 的答案是：以 FlashBlade 为底座，配合 <strong>Data Stream</strong>（从摄取到向量的流水线，2026 年 6 月正式上市）和负责元数据的 <strong>Data Intelligence</strong>（原 1touch）。基于公开信息，战略团队可能评估的选项包括：让 FlashBlade 成为 Iceberg 和 Lance 的最佳本地目标平台（托管合并、公布小对象和 LIST 性能、在 MLPerf Storage v3.0 新增的向量数据库负载上提交结果）；与引擎和目录厂商合作而非自建数据库；把 Data Intelligence 的元数据视为控制点，使 FlashBlade 成为关于<em>数据是什么</em>的记录系统。</p>`);
  }

  // ================================================================== 6. RECAP
  function recapHTML() {
    return UI.keypoints([
      ['<strong>“AI storage” is at least eight workloads.</strong> Capacity lives in the object lake, bandwidth in fast file and flash next to the GPU, and serving (inference, RAG, agents) is latency- and metadata-bound — so AI deals are multi-tier deals.',
        '<strong>“AI 存储”至少是八种工作负载。</strong>容量在对象数据湖中，带宽在 GPU 旁边的高性能文件存储和闪存中，而服务环节（推理、RAG、智能体）受延迟和元数据约束——因此 AI 交易都是多层级交易。'],
      ['<strong>Storage is sold on GPU utilization.</strong> 1% idle on 1,024 H100s at ~US$4 per GPU-hour is ~US$358k a year. GPUDirect Storage removes the host bounce buffer, but it is table stakes and does not make the array faster.',
        '<strong>存储的卖点是 GPU 利用率。</strong>1,024 块 H100 按每 GPU 小时约 US$4 计，1% 的空闲每年约 US$358k。GPUDirect Storage 去掉了主机中转缓冲，但它只是入场门槛，不会让阵列变快。'],
      ['<strong>Checkpoints, not tokens, set the training spec.</strong> At 14–16 bytes per parameter a 405B model saves 5.7–6.5 TB. Async checkpointing turns a burst into a sustained drain, and the restore is the hardest moment.',
        '<strong>决定训练存储规格的是检查点，而不是 token。</strong>按每参数 14–16 字节计，405B 模型每次保存 5.7–6.5 TB。异步检查点把突发变成持续排空，而恢复才是最难的时刻。'],
      ['<strong>The KV cache is inference’s new storage tier.</strong> Llama 3.1 70B needs 320 KiB per token — ~43 GB per 128K session. Storage holds inactive KV (G3.5/G4), the economics are hit rate × fetch bandwidth versus recompute, and vendor multipliers deserve a discount.',
        '<strong>KV 缓存是推理的新存储层。</strong>Llama 3.1 70B 每 token 需要 320 KiB——每个 128K 会话约 43 GB。存储保存的是非活跃 KV（G3.5/G4），经济性取决于命中率 × 读取带宽与重算之比，厂商宣称的倍数要打折看待。'],
      ['<strong>RAG pushes vector indexes onto flash, but value accrues to the catalog.</strong> 1B × 1,024 × 4 bytes ≈ 4.1 TB of vectors: ~US$66k of DRAM versus ~US$4k SSD-resident per replica. Whoever owns the metadata and the query owns the control point.',
        '<strong>RAG 把向量索引推向闪存，但价值归于目录。</strong>10 亿 × 1,024 × 4 字节 ≈ 4.1 TB 向量：每个副本约 US$66k 的 DRAM 对约 US$4k 的 SSD 常驻方案。谁掌握元数据和查询，谁就掌握控制点。'],
    ]);
  }

  // ================================================================== section
  Atlas.addSection({
    id: SID, order: 40, group: 'ai', num: '6',
    kicker: { en: 'Part 6 · AI storage: workloads', zh: '第 6 部分 · AI 存储：工作负载' },
    title: { en: 'AI storage is several workloads, not one', zh: 'AI 存储是多种工作负载，而不是一种' },
    navTitle: { en: 'AI workloads', zh: 'AI 工作负载' },
    lede: { en: 'Follow the data from the lake to the GPU and back: what each pipeline stage asks of storage, how GPUDirect keeps GPUs fed, how big checkpoints and KV caches get, and where RAG puts its vectors.', zh: '跟随数据从数据湖流向 GPU 再流回：管道每个阶段对存储提出什么要求、GPUDirect 如何让 GPU 保持忙碌、检查点和 KV 缓存有多大，以及 RAG 把向量放在哪里。' },
    minutes: 12, chapters: [11, 30, 31, 32, 33],
    subs: [
      { id: 'pipeline', title: { en: 'The AI data pipeline', zh: 'AI 数据管道' } },
      { id: 'gpu', title: { en: 'Keep the GPU fed', zh: '让 GPU 保持忙碌' } },
      { id: 'training', title: { en: 'Training & checkpoints', zh: '训练与检查点' } },
      { id: 'kv', title: { en: 'Inference & KV cache', zh: '推理与 KV 缓存' } },
      { id: 'rag', title: { en: 'RAG, vectors, lakehouses', zh: 'RAG、向量与湖仓' } },
      { id: 'recap', title: { en: 'Five things to remember', zh: '记住这五点' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'pipeline', { en: 'The AI data pipeline, end to end', zh: '端到端 AI 数据管道' }, pipelineHTML()) +
        UI.sub(SID, 'gpu', { en: 'Keep the GPU fed: GPUDirect Storage and the cost of idle GPUs', zh: '让 GPU 保持忙碌：GPUDirect Storage 与 GPU 空闲的代价' }, gpuHTML()) +
        UI.sub(SID, 'training', { en: 'Training and checkpoints', zh: '训练与检查点' }, trainingHTML()) +
        UI.sub(SID, 'kv', { en: 'Inference and the KV cache', zh: '推理与 KV 缓存' }, kvHTML()) +
        UI.sub(SID, 'rag', { en: 'RAG, vector indexes and lakehouses', zh: 'RAG、向量索引与湖仓' }, ragHTML()) +
        UI.sub(SID, 'recap', { en: 'If you remember five things', zh: '如果只记住五点' }, recapHTML());

      UI.scenarios(root.querySelector(`#${SID}-scn-pipe`), {
        prompt: { en: 'Pick a pipeline stage:', zh: '选择一个管道阶段：' },
        items: STAGES.map(s => ({ key: s.key, label: s.label, card: stageCard(s) })),
      });
      UI.walkthrough(root.querySelector(`#${SID}-wt-gds`), {
        title: { en: 'How bytes reach GPU memory', zh: '字节如何到达 GPU 显存' },
        svg: gdsSvg, modes: gdsModes,
        note: { en: 'Worked numbers from atlas Ch 11; DRAM bandwidth is theoretical peak, not a measurement.', zh: '算例数字来自图谱第 11 章；DRAM 带宽为理论峰值，并非实测值。' },
      });
      mountCkptCalc(root.querySelector(`#${SID}-calc-ckpt`));
      mountKvCalc(root.querySelector(`#${SID}-calc-kv`));
    },
  });
})();
