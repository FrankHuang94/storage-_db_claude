/* Section: Competitors — the AI-native challengers (VAST Data, WEKA, DDN).
   Sources: atlas Ch 41, 42, 43, 44 (English, authoritative) + Chinese translation for terminology.
   Chart data: data/ch41_valuations.csv, data/ch42_funding.csv, data/ch43_funding.csv, data/ch44_milestones.csv.
   Every private-company figure carries a UI.claim label (company-stated / reported by press / estimate). */
(function () {
  const SID = 'rivals';
  const COL = { vast: 'var(--c-vast)', weka: 'var(--c-weka)', ddn: 'var(--c-ddn)', ep: 'var(--c-everpure)' };
  const cl = (k) => UI.claim(k);

  Atlas.addTerms({
    rivals_neocloud: { name: { en: 'Neocloud', zh: '新兴 GPU 云（neocloud）' }, def: { en: 'A GPU-specialist cloud (CoreWeave, Nebius, Lambda…) that rents accelerator capacity and resells storage as a metered, multi-tenant service. Storage is about 1% of its capex but can idle every GPU.', zh: '专做 GPU 的云服务商（CoreWeave、Nebius、Lambda 等），出租算力并把存储作为按量计费的多租户服务转售。存储约占其资本开支的 1%，却可能让所有 GPU 空转。' } },
    rivals_carr: { name: { en: 'Committed ARR (CARR)', zh: '承诺 ARR（CARR）' }, def: { en: 'Annualised value of signed recurring contracts, including those not yet live. Larger than ARR (live contracts only) and not comparable with GAAP revenue.', zh: '已签署经常性合同的年化价值，包括尚未生效的合同。口径大于 ARR（只计已生效合同），也不能与 GAAP 收入直接比较。' } },
    rivals_dase: { name: { en: 'DASE', zh: '分解式全共享架构（DASE）' }, def: { en: 'Disaggregated shared-everything: stateless compute nodes reach every SSD over an NVMe-oF fabric, and all state (including metadata) lives on shared media. VAST’s core design.', zh: '分解式全共享：无状态计算节点通过 NVMe-oF 网络访问每一块 SSD，所有状态（包括元数据）都保存在共享介质上。这是 VAST 的核心设计。' } },
    rivals_gemini: { name: { en: 'Gemini model (VAST)', zh: 'Gemini 模式（VAST）' }, def: { en: 'VAST’s business model since April 2021: customers buy certified hardware at cost through a partner and pay VAST a capacity-priced software subscription.', zh: 'VAST 自 2021 年 4 月起的商业模式：客户通过合作伙伴以成本价购买认证硬件，并向 VAST 支付按容量计价的软件订阅费。' } },
    rivals_secondary: { name: { en: 'Secondary sale', zh: '老股转让（二级交易）' }, def: { en: 'Existing holders (early investors, employees) sell shares in a funding round. The company receives no cash, so a large secondary portion says more about liquidity than about funding needs.', zh: '在融资轮中由现有股东（早期投资人、员工）出售股份。公司本身拿不到现金，因此老股占比高更多反映流动性需求，而非融资需求。' } },
    rivals_kbypass: { name: { en: 'Kernel bypass (DPDK)', zh: '内核旁路（DPDK）' }, def: { en: 'Networking and NVMe I/O handled by user-space processes that poll the hardware instead of going through the operating-system stack. Buys low, steady latency at the cost of dedicated CPU cores.', zh: '由用户态进程轮询硬件来处理网络和 NVMe I/O，绕过操作系统协议栈。以占用专用 CPU 核心为代价，换取低而稳定的延迟。' } },
    rivals_kv: { name: { en: 'KV-cache offload', zh: 'KV 缓存卸载' }, def: { en: 'Storing the attention key/value tensors of a prompt outside GPU memory so a repeated prefix can be fetched instead of recomputed — it cuts time to first token (TTFT) on long contexts.', zh: '把提示词的注意力键/值张量存到 GPU 显存之外，重复的前缀可以直接取回而不必重算——能缩短长上下文的首 token 延迟（TTFT）。' } },
    rivals_lustre: { name: { en: 'Lustre', zh: 'Lustre' }, def: { en: 'Open-source parallel file system: a metadata server hands each client a file layout, then clients stream data in parallel to many object storage servers. Needs a kernel client on every compute node.', zh: '开源并行文件系统：元数据服务器把文件布局交给客户端，之后客户端并行地与多台对象存储服务器直接收发数据。每个计算节点都需要安装内核客户端。' } },
    rivals_kingmaker: { name: { en: 'Kingmaker risk', zh: '“造王者”风险' }, def: { en: 'Dependence on a platform owner — here NVIDIA — whose endorsements (certification, reference designs, equity) can be extended to rivals at any time.', zh: '依赖平台所有者（此处为 NVIDIA）的风险：其背书（认证、参考设计、股权）随时可以延伸给竞争对手。' } },
    rivals_ruleofx: { name: { en: 'Rule of X', zh: 'Rule of X' }, def: { en: 'Bessemer’s growth-weighted variant of the Rule of 40: revenue growth × a multiplier (about 2× for private companies) + free-cash-flow margin.', zh: 'Bessemer 提出的、加大增长权重的“40 法则”变体：收入增速 × 乘数（私营公司约 2 倍）+ 自由现金流利润率。' } },
    rivals_mlperf: { name: { en: 'MLPerf Storage', zh: 'MLPerf Storage' }, def: { en: 'MLCommons’ peer-reviewed storage benchmark that simulates GPUs reading training data, writing checkpoints and (from v3.0, Sep 2026) serving KV cache. Results are peer-reviewed, not audited.', zh: 'MLCommons 的存储基准测试，模拟 GPU 读取训练数据、写检查点，以及（自 2026 年 9 月的 v3.0 起）KV 缓存读写。结果经同行评审，而非审计。' } },
  });

  // ---------------------------------------------------------------- small helpers
  const ul = (items) => '<ul>' + items.map(i => '<li>' + i + '</li>').join('') + '</ul>';
  const pill = (cls, en, zh) => `<span class="pill ${cls}">${T(en, zh)}</span>`;

  /** Row of headline figure cards in a vendor colour. items: [{v, l:{en,zh}, s:{en,zh}, c:'company'|'press'|'estimate'}] */
  function stats(color, items) {
    return `<div class="grid c4" style="margin:14px 0">` + items.map(it =>
      `<div class="card" style="border-top:4px solid ${color};padding:10px 12px">` +
      `<div class="small">${TX(it.l)}</div>` +
      `<div style="font-size:21px;font-weight:750;line-height:1.3">${it.v}</div>` +
      `<div class="small">${TX(it.s)}${it.c ? cl(it.c) : ''}</div></div>`).join('') + `</div>`;
  }

  /** Strengths / limits two-column block. */
  function prosCons(pt, pros, ct, cons) {
    return `<div class="prosCons"><div class="pros"><h4>${TX(pt)}</h4>${TB(pros[0], pros[1])}</div>` +
      `<div class="cons"><h4>${TX(ct)}</h4>${TB(cons[0], cons[1])}</div></div>`;
  }

  /** Horizontal bar chart with a colour per bar (Charts.bar colours per series only).
      rows: [{label:{en,zh}, value, color, dashed, tag:{en,zh}}]; dashed = reported by press. */
  function hbars(cfg) {
    const W = 640, labW = cfg.labelW || 200, plotW = cfg.plotW || 240, rowH = 30, top = 8, n = cfg.rows.length;
    const H = top + n * rowH + 26, max = cfg.max, fmt = cfg.fmt;
    let s = '';
    for (let t = 0; t <= 4; t++) {
      const x = labW + plotW * t / 4;
      s += `<line class="grid" x1="${x}" y1="${top}" x2="${x}" y2="${top + n * rowH}"/>` + Svg.text(x, top + n * rowH + 14, fmt(max * t / 4), '', 'middle');
    }
    cfg.rows.forEach((r, i) => {
      const y = top + i * rowH, cy = y + rowH / 2, bw = Math.max(3, plotW * r.value / max);
      s += Svg.text(labW - 8, cy, r.label, '', 'end');
      s += `<rect x="${labW}" y="${y + 6}" width="${bw}" height="${rowH - 12}" rx="3" fill="${r.color}"` +
        (r.dashed ? ` fill-opacity="0.32" stroke="${r.color}" stroke-width="1.6" stroke-dasharray="4 3"` : '') + `/>`;
      const v = fmt(r.value);
      s += Svg.text(labW + bw + 6, cy, r.tag ? { en: v + ' · ' + r.tag.en, zh: v + ' · ' + r.tag.zh } : v, 'vlabel', 'start');
    });
    s += `<line class="axis" x1="${labW}" y1="${top}" x2="${labW}" y2="${top + n * rowH}"/>`;
    return `<div class="chart">${cfg.title ? `<div class="small" style="font-weight:650">${TX(cfg.title)}</div>` : ''}${Svg.wrap(W, H, s)}` +
      (cfg.legend ? `<div class="legend">${cfg.legend}</div>` : '') + `</div>`;
  }
  const legendSolidHatched = `<span><i style="background:var(--ink-3)"></i>${T('solid = company-stated', '实心 = 公司自述')}</span>` +
    `<span><i style="background:transparent;border:1.6px dashed var(--ink-3)"></i>${T('hatched = reported by press', '虚线 = 媒体报道')}</span>` +
    `<span><i style="background:${COL.vast}"></i>VAST</span><span><i style="background:${COL.weka}"></i>WEKA</span><span><i style="background:${COL.ddn}"></i>DDN</span>`;

  // ================================================================ 1. WHY — driver flywheel (walkthrough)
  const flySvg = Svg.wrap(660, 384,
    Svg.text(16, 36, { en: 'Core drivers — did most of the work', zh: '核心驱动因素——贡献了大部分作用' }, 'note') +
    Svg.edge('rv-fnv', [[630, 192], [652, 192], [652, 24], [330, 24], [330, 50]], { label: { en: 'signals safety', zh: '释放安全信号' }, lx: 500, ly: 14 }) +
    Svg.box('rv-d1', 16, 50, 196, 52, { en: '1 · Architecture fit', zh: '1 · 架构契合' }, { kind: 'compute', sub: { en: 'parallel I/O + spread metadata', zh: '并行 I/O + 分散元数据' } }) +
    Svg.box('rv-d2', 232, 50, 196, 52, { en: '2 · NVIDIA alignment', zh: '2 · 与 NVIDIA 绑定' }, { kind: 'compute', sub: { en: 'certification + equity', zh: '认证 + 股权' } }) +
    Svg.box('rv-d3', 448, 50, 196, 52, { en: '3 · Neoclouds as buyers', zh: '3 · 新兴 GPU 云买家' }, { kind: 'compute', sub: { en: 'tenancy, speed, NVIDIA fit', zh: '多租户、速度、NVIDIA 契合' } }) +
    Svg.edge('rv-e1', [[150, 102], [240, 176]]) +
    Svg.edge('rv-e2', [[330, 102], [295, 176]]) +
    Svg.edge('rv-e3', [[500, 102], [360, 176]]) +
    Svg.box('rv-win', 200, 176, 190, 56, { en: 'Wins at neoclouds\n& AI labs', zh: '赢下新兴 GPU 云\n与 AI 实验室' }, { kind: 'media' }) +
    Svg.edge('rv-ewc', [[390, 204], [440, 204]]) +
    Svg.box('rv-cap', 440, 176, 190, 56, { en: 'Capital, bookings,\nlogos', zh: '资本、订单、\n标杆客户' }, { kind: 'memory' }) +
    Svg.edge('rv-fit', [[600, 232], [600, 318]], { label: { en: 'funds R&D', zh: '为研发供血' }, lx: 634, ly: 275 }) +
    Svg.edge('rv-e4', [[120, 318], [230, 232]]) +
    Svg.edge('rv-e5', [[252, 318], [280, 232]]) +
    Svg.edge('rv-e7', [[400, 318], [330, 232]]) +
    Svg.edge('rv-e6', [[540, 318], [375, 232]]) +
    Svg.text(16, 304, { en: 'Amplifiers', zh: '放大因素' }, 'note') +
    Svg.box('rv-d4', 16, 318, 148, 52, { en: '4 · Software-only', zh: '4 · 软件定义' }, { kind: 'net', sub: { en: 'on commodity servers', zh: '运行于通用服务器' } }) +
    Svg.box('rv-d5', 178, 318, 148, 52, { en: '5 · HPC heritage', zh: '5 · HPC 传承' }, { kind: 'net', sub: { en: 'HPC & flash talent', zh: 'HPC 与闪存人才' } }) +
    Svg.box('rv-d7', 340, 318, 148, 52, { en: '7 · Blind spots', zh: '7 · 传统厂商盲点' }, { kind: 'net', sub: { en: 'incumbents looked away', zh: '在位者忽视新买家' } }) +
    Svg.box('rv-d6', 502, 318, 148, 52, { en: '6 · Iteration speed', zh: '6 · 迭代速度' }, { kind: 'net', sub: { en: 'new tier every 12–18 mo', zh: '每 12–18 个月一个新层' } })
  );

  const flyModes = [
    { key: 'spin', label: { en: 'How the flywheel spun (2019–2024)', zh: '飞轮如何转起来（2019–2024）' }, steps: [
      { title: { en: 'GPU clusters changed the I/O', zh: 'GPU 集群改变了 I/O 形态' }, hl: ['rv-d1'],
        text: { en: '<p>A training cluster makes <strong>thousands of clients read millions of small samples at once</strong>, then write checkpoint shards in synchronized bursts. A dual-controller array tops out at whatever two controllers can serve.</p><p>Two designs handle this well: a parallel file system that stripes data across many servers (DDN EXAScaler, WEKA), and DASE, where every stateless node reaches every SSD (VAST). Both spread metadata across many nodes.</p>', zh: '<p>训练集群会让<strong>成千上万个客户端同时读取数以百万计的小样本</strong>，再以同步突发的方式写入检查点分片。双控制器阵列的上限就是两个控制器能提供的能力。</p><p>有两类设计能很好地应对：把数据条带化到多台服务器上的并行文件系统（DDN EXAScaler、WEKA），以及每个无状态节点都能访问每块 SSD 的 DASE（VAST）。两者都把元数据分散到许多节点上。</p>' } },
      { title: { en: 'Driver 1: architecture fit', zh: '驱动因素 1：架构契合' }, hl: ['rv-d1', 'rv-e1', 'rv-win'], token: 'rv-d1',
        text: { en: '<p>Evidence: NVIDIA’s own Eos supercomputer uses 48 DDN AI400X2 appliances for about 4 TB/s (company-stated); WEKA, on HPE servers, topped all five SPECstorage Solution 2020 workloads in January 2025.</p><p><strong>Rating: strong, but eroding.</strong> The gap explains 2019–2024; by 2026 every major incumbent ships a disaggregated or parallel design.</p>', zh: '<p>证据：NVIDIA 自用的 Eos 超级计算机使用 48 台 DDN AI400X2 一体机，带宽约 4 TB/s（公司自述）；运行在 HPE 服务器上的 WEKA 于 2025 年 1 月包揽 SPECstorage Solution 2020 全部五项工作负载第一。</p><p><strong>评级：强，但正在削弱。</strong>架构差距能解释 2019–2024 年；到 2026 年，每家主要传统厂商都已推出分解式或并行设计。</p>' } },
      { title: { en: 'Driver 2: NVIDIA alignment', zh: '驱动因素 2：与 NVIDIA 绑定' }, hl: ['rv-d2', 'rv-e2', 'rv-win'], token: 'rv-d2',
        text: { en: '<p>NVIDIA’s reference architectures work as <strong>procurement shortlists</strong>. Being early on the list — and inside NVIDIA’s own data centres — de-risks the purchase for a buyer spending hundreds of millions on GPUs. Equity adds a signal of intent.</p><p>NVIDIA joined VAST’s Series D (2021) and WEKA’s Series E (2024); all three were early GPUDirect Storage partners; DDN ran inside Selene and Eos.</p>', zh: '<p>NVIDIA 的参考架构实际上就是<strong>采购短名单</strong>。早早进入名单——并且进入 NVIDIA 自己的数据中心——能为在 GPU 上花费数亿美元的买家降低采购风险。股权投资则进一步释放战略意图信号。</p><p>NVIDIA 参投了 VAST 的 D 轮（2021）和 WEKA 的 E 轮（2024）；三家都是 GPUDirect Storage 的早期合作伙伴；DDN 运行在 Selene 和 Eos 内部。</p>' } },
      { title: { en: 'Driver 3: neoclouds as a new buyer class', zh: '驱动因素 3：新兴 GPU 云成为新买家群体' }, hl: ['rv-d3', 'rv-e3', 'rv-win'], token: 'rv-d3',
        text: { en: '<p>A neocloud resells storage per GB-month to hundreds of tenants. It values hard multi-tenancy, API provisioning, deployment speed and NVIDIA’s blessing over $/TB — storage is about 1% of its capex but can idle every GPU. Enterprise array vendors had built for the opposite buyer.</p><p>CoreWeave’s US$1.17B agreement with VAST is the largest disclosed storage deal. <strong>This is the single best explanation of where the challengers won — and why their revenue is concentrated.</strong></p>', zh: '<p>新兴 GPU 云按 GB·月 把存储转售给数百个租户。它看重的是硬隔离多租户、API 化开通、部署速度和 NVIDIA 的认可，而不是 $/TB——存储只占其资本开支约 1%，却可能让所有 GPU 空转。企业阵列厂商针对的恰恰是相反的买家。</p><p>CoreWeave 与 VAST 的 US$1.17B 协议是已披露的最大存储交易。<strong>这是解释挑战者“在哪里赢”的最佳单一因素——也解释了它们的收入为何高度集中。</strong></p>' } },
      { title: { en: 'Four amplifiers', zh: '四个放大因素' }, hl: ['rv-d4', 'rv-d5', 'rv-d6', 'rv-d7', 'rv-e4', 'rv-e5', 'rv-e6', 'rv-e7'],
        text: { en: '<ul><li><strong>Software on commodity servers</strong> kept vendors capital-light (VAST left hardware in April 2021).</li><li><strong>HPC talent:</strong> DDN bought Intel’s Lustre team (2018); WEKA’s CEO led IBM’s XIV team; VAST’s CEO came from XtremIO.</li><li><strong>Iteration speed:</strong> AI workloads changed every 12–18 months (training → checkpointing → RAG → KV cache).</li><li><strong>Blind spots:</strong> incumbents’ best customers wanted snapshots and five-nines uptime; early GPU clusters looked small and odd.</li></ul><p>All rated <strong>moderate</strong>: they explain how fast, not where.</p>', zh: '<ul><li><strong>通用服务器上的软件</strong>让厂商保持轻资产（VAST 于 2021 年 4 月退出硬件）。</li><li><strong>HPC 人才：</strong>DDN 收购了 Intel 的 Lustre 团队（2018）；WEKA 的 CEO 曾领导 IBM XIV 团队；VAST 的 CEO 来自 XtremIO。</li><li><strong>迭代速度：</strong>AI 工作负载每 12–18 个月就变一次（训练 → 检查点 → RAG → KV 缓存）。</li><li><strong>盲点：</strong>传统厂商最好的客户要的是快照和五个九的可用性；早期 GPU 集群看起来规模小、需求怪。</li></ul><p>这四项均评为<strong>中等</strong>：它们解释的是“多快”，而不是“在哪里”。</p>' } },
      { title: { en: 'The loop closes', zh: '闭环形成' }, hl: ['rv-win', 'rv-ewc', 'rv-cap', 'rv-fnv', 'rv-fit'], token: 'rv-cap',
        text: { en: '<p>Wins produced bookings, valuations and logos. That capital <strong>funded faster iteration</strong> and <strong>signalled safety</strong>, deepening NVIDIA ties — which won the next deals. The drivers form a loop, not a list.</p>', zh: '<p>赢单带来了订单、估值和标杆客户。这些资本<strong>为更快的迭代提供资金</strong>，也<strong>释放了安全信号</strong>、加深了与 NVIDIA 的关系——进而赢下下一批交易。这些驱动因素构成的是一个闭环，而不是一张清单。</p>' } },
    ] },
    { key: 'erode', label: { en: 'Where it is weakening (2024–2026)', zh: '正在削弱之处（2024–2026）' }, fail: true, steps: [
      { title: { en: 'The architecture gap is closing', zh: '架构差距正在缩小' }, fail: ['rv-d1'], hl: ['rv-win'],
        text: { en: '<p>Every major incumbent now ships an AI-scale design: HPE Alletra MP X10000 (Nov 2024), Everpure FlashBlade//EXA (announced Mar 2025, GA Jun 2025), NetApp AFX (Oct 2025), Dell Lightning File System (Mar 2026). Each launch removes a talking point the challengers had in 2023.</p>', zh: '<p>每家主要传统厂商都已推出 AI 规模的设计：HPE Alletra MP X10000（2024 年 11 月）、Everpure FlashBlade//EXA（2025 年 3 月发布，2025 年 6 月正式上市）、NetApp AFX（2025 年 10 月）、Dell Lightning File System（2026 年 3 月）。每一次发布都拿掉了挑战者在 2023 年的一个卖点。</p>' } },
      { title: { en: 'NVIDIA’s blessing is non-exclusive', zh: 'NVIDIA 的背书不再排他' }, fail: ['rv-d2', 'rv-fnv'],
        text: { en: '<p>By GTC 2025 at least seven vendors — including Pure Storage, Dell, NetApp and IBM — had SuperPOD certification or validation. NVIDIA’s 2026 STX storage architecture named 12 co-design partners. <strong>Certification now sets a floor; it no longer separates vendors.</strong></p>', zh: '<p>到 GTC 2025 时，至少已有七家厂商——包括 Pure Storage、Dell、NetApp 和 IBM——获得 SuperPOD 认证或验证。NVIDIA 2026 年的 STX 存储架构列出了 12 家联合设计伙伴。<strong>认证如今只是门槛，已无法区分厂商。</strong></p>' } },
      { title: { en: 'Software-only meets a NAND shortage', zh: '纯软件模式遇上 NAND 短缺' }, fail: ['rv-d4'],
        text: { en: '<p>TrendForce forecast another 15–20% rise in NAND contract prices for 4Q26. VAST passes hardware through at cost, so customers and server partners carry the spike and the allocation risk. DDN sells appliances, and WEKA announced WEKApod 3 appliances (Jul 2026). In a shortage, <strong>owning supply wins deals</strong>.</p>', zh: '<p>TrendForce 预测 4Q26 NAND 合约价格将再涨 15–20%。VAST 以成本价转嫁硬件，因此价格飙升和配额风险由客户和服务器合作伙伴承担。DDN 卖的是一体机，WEKA 也发布了 WEKApod 3 一体机（2026 年 7 月）。短缺时期，<strong>掌握供应才能赢单</strong>。</p>' } },
      { title: { en: 'Blind spots are fading', zh: '盲点正在消退' }, fail: ['rv-d7'],
        text: { en: '<p>HPE told partners in November 2025 it would stop reselling WEKA (and Qumulo, Scality) in favour of its own Alletra MP; orders were no longer accepted from 3 March 2026. IDC’s 2Q26 tracker: external storage +33.6%, Dell +42.5%, Everpure +50% — incumbents grew faster than the market.</p>', zh: '<p>HPE 于 2025 年 11 月通知合作伙伴，将停止转售 WEKA（以及 Qumulo、Scality），转而主推自家 Alletra MP；自 2026 年 3 月 3 日起不再接受订单。IDC 2Q26 数据：外部存储 +33.6%，Dell +42.5%，Everpure +50%——传统厂商增速快于市场。</p>' } },
      { title: { en: 'What still holds', zh: '仍然成立的部分' }, hl: ['rv-d3', 'rv-e3', 'rv-win'], token: 'rv-win',
        text: { en: '<p>Steelman the challengers: incumbents’ launches are 12–24 months old, and the hardest part of a 100,000-GPU deployment is <strong>operational history, not a datasheet</strong>. VAST’s CoreWeave relationship and DDN’s place inside NVIDIA’s clusters are referenceable in a way no 2025 launch is yet. The contest has shifted from architecture to accounts.</p>', zh: '<p>为挑战者做最强论证：传统厂商的新品才推出 12–24 个月，而 10 万卡级部署最难的是<strong>运维历史，而不是数据手册</strong>。VAST 与 CoreWeave 的关系、DDN 在 NVIDIA 集群中的位置，都是 2025 年的新品尚无法比拟的参考案例。竞争已经从架构转向客户。</p>' } },
    ] },
  ];

  function whyHTML() {
    const card = (title, en, zh) => `<div class="card"><h4 style="margin-top:0">${TX(title)}</h4>${TB(en, zh)}</div>`;
    const table = UI.table(
      [{ en: 'Driver', zh: '驱动因素' }, { en: 'Best evidence (dated)', zh: '最佳证据（注明日期）' }, { en: 'Strength', zh: '强度' }, { en: 'Counter-evidence', zh: '反面证据' }],
      [
        [T('1. Architecture fit', '1. 架构契合'), T('DDN in NVIDIA Eos at ~4 TB/s (2024)' + cl('company') + '; WEKA SPECstorage sweep (Jan 2025)', 'DDN 部署于 NVIDIA Eos，约 4 TB/s（2024）' + cl('company') + '；WEKA 包揽 SPECstorage（2025 年 1 月）'), pill('warn', 'Strong, eroding', '强，正在削弱'), T('FlashBlade//EXA top checkpoint result among MLPerf Storage v3.0 entrants (Sep 2026), a round all three skipped; EXA also topped SPECstorage AI_IMAGE (Mar 2026)', 'FlashBlade//EXA 在 MLPerf Storage v3.0 参赛者中检查点成绩第一（2026 年 9 月），三家均缺席该轮；EXA 还登顶 SPECstorage AI_IMAGE（2026 年 3 月）')],
        [T('2. NVIDIA alignment', '2. 与 NVIDIA 绑定'), T('NVIDIA equity in VAST (2021) and WEKA (2024); DDN inside Selene and Eos', 'NVIDIA 入股 VAST（2021）和 WEKA（2024）；DDN 部署于 Selene 和 Eos'), pill('warn', 'Strong, non-exclusive', '强，非排他'), T('7+ SuperPOD vendors by GTC 2025; 12 STX partners (2026)', '到 GTC 2025 已有 7 家以上 SuperPOD 厂商；12 家 STX 合作伙伴（2026）')],
        [T('3. Neocloud buyers', '3. 新兴 GPU 云买家'), T('VAST–CoreWeave US$1.17B (Nov 2025); WEKA–Nebius (Jun 2025)', 'VAST–CoreWeave US$1.17B（2025 年 11 月）；WEKA–Nebius（2025 年 6 月）'), pill('good', 'Strong', '强'), T('CoreWeave runs a five-vendor shelf (VAST, WEKA, DDN, IBM, Pure Storage) plus its own object store', 'CoreWeave 采用五家厂商的“货架”（VAST、WEKA、DDN、IBM、Pure Storage），外加自有对象存储')],
        [T('4. Software on commodity HW', '4. 基于通用硬件的软件'), T('VAST software-only since 2021, FCF positive' + cl('company'), 'VAST 自 2021 年起纯软件，自由现金流为正' + cl('company')), pill('', 'Moderate', '中等'), T('DDN appliances; WEKApod 3 (2026); NAND shortage favours flash buyers', 'DDN 一体机；WEKApod 3（2026）；NAND 短缺有利于自购闪存的厂商')],
        [T('5. HPC heritage, talent', '5. HPC 传承与人才'), T('DDN’s Whamcloud team (2018); ex-XIV and ex-XtremIO founders', 'DDN 的 Whamcloud 团队（2018）；前 XIV 和前 XtremIO 创始人'), pill('', 'Moderate', '中等'), T('VAST won without HPC roots', 'VAST 没有 HPC 根基也赢了')],
        [T('6. Iteration speed', '6. 迭代速度'), T('WEKA AMG GA (Nov 2025); VAST CNode-X announced (Feb 2026)', 'WEKA AMG 正式上市（2025 年 11 月）；VAST 发布 CNode-X（2026 年 2 月）'), pill('', 'Moderate', '中等'), T('Few independent tests; launches are not adoption', '独立测试很少；发布不等于采用')],
        [T('7. Incumbent blind spots', '7. 传统厂商盲点'), T('All incumbent responses dated 2024–2026; HPE ends WEKA resale (announced Nov 2025, effective Mar 2026)', '传统厂商的回应全部发生在 2024–2026 年；HPE 终止转售 WEKA（2025 年 11 月宣布，2026 年 3 月生效）'), pill('bad', 'Moderate, fading', '中等，正在消退'), T('Incumbents grew faster than the market in 2Q26 (IDC)', '2Q26 传统厂商增速快于市场（IDC）')],
      ]);
    return TB(
      `<p>Between 2019 and 2025 three private companies — <strong>VAST Data, WEKA and DDN</strong> — won most of the largest GPU clusters at ${G('rivals_neocloud', 'neoclouds')} and AI labs, while the big array vendors were still selling dual-controller systems. The traction is <strong>real but concentrated</strong>: by revenue, enterprise AI storage still mostly goes to incumbents. The atlas splits the story into seven drivers and asks of each: copyable, structural or fading?</p>`,
      `<p>2019 至 2025 年间，三家私营公司——<strong>VAST Data、WEKA 和 DDN</strong>——拿下了${G('rivals_neocloud', '新兴 GPU 云')}和 AI 实验室中大部分规模最大的 GPU 集群，而大型阵列厂商当时还在卖双控制器系统。这种牵引力<strong>真实但高度集中</strong>：按收入计，企业级 AI 存储的大部分仍流向传统厂商。本图谱把这一故事拆成七个驱动因素，并逐一追问：它是可复制的、结构性的，还是正在消退的？</p>`) +
      `<h3>${T('The scoreboard — four kinds of evidence, not to be blended', '计分板——四类证据，不应混为一谈')}</h3>` +
      `<div class="grid c2">` +
      card({ en: 'Contracts', zh: '合同' },
        `<p class="small">VAST–CoreWeave <strong>US$1.17B</strong> multi-year agreement (reported by Reuters 2025-11-06, confirmed by VAST). DDN says it supports more than 500,000 NVIDIA GPUs, including xAI’s Colossus${cl('company')}. WEKA lists Nebius, Cohere, Midjourney and Stability AI${cl('company')}.</p>`,
        `<p class="small">VAST 与 CoreWeave 签订 <strong>US$1.17B</strong> 多年期协议（Reuters 2025-11-06 报道，VAST 已确认）。DDN 称其支持超过 500,000 块 NVIDIA GPU，包括 xAI 的 Colossus${cl('company')}。WEKA 列出的客户包括 Nebius、Cohere、Midjourney 和 Stability AI${cl('company')}。</p>`) +
      card({ en: 'Capital', zh: '资本' },
        `<p class="small">VAST: US$1.2B (2020) → <strong>US$30B</strong> (Apr 2026)${cl('company')}. Blackstone put US$300M into DDN at <strong>US$5B</strong> (Jan 2025), DDN’s first institutional investment${cl('company')}. WEKA: <strong>US$1.6B</strong> (May 2024)${cl('company')}.</p>`,
        `<p class="small">VAST：US$1.2B（2020）→ <strong>US$30B</strong>（2026 年 4 月）${cl('company')}。Blackstone 以 <strong>US$5B</strong> 估值向 DDN 投资 US$300M（2025 年 1 月），是 DDN 首笔机构投资${cl('company')}。WEKA：<strong>US$1.6B</strong>（2024 年 5 月）${cl('company')}。</p>`) +
      card({ en: 'Revenue signals — all self-reported', zh: '收入信号——全部为自行披露' },
        `<p class="small">VAST: more than US$500M ${G('rivals_carr', 'committed ARR')}${cl('company')}. WEKA: passed US$100M ARR in 2024${cl('company')}. DDN: reportedly targeting ~US$1B revenue in 2026${cl('press')}.</p>`,
        `<p class="small">VAST：${G('rivals_carr', '承诺 ARR')} 超过 US$500M${cl('company')}。WEKA：2024 年 ARR 突破 US$100M${cl('company')}。DDN：据报道 2026 年收入目标约 US$1B${cl('press')}。</p>`) +
      card({ en: 'Analyst recognition', zh: '分析机构认可' },
        `<p class="small">Gartner named VAST a Leader in its 2024 Magic Quadrant for File and Object Storage — the same edition that dropped DDN and NetApp from the report.</p>`,
        `<p class="small">Gartner 在 2024 年文件与对象存储魔力象限中将 VAST 评为领导者——同一版报告将 DDN 和 NetApp 移出。</p>`) +
      `</div>` +
      `<div id="${SID}-wt-fly"></div>` +
      `<h3>${T('Thesis-strength scorecard', '论点强度记分卡')}</h3>` + table +
      `<h3>${T('Where the thesis is weak or overhyped', '论点薄弱或被过度炒作之处')}</h3>` +
      TB(ul([
        `<strong>Valuations versus revenue.</strong> About US$36.6B of combined private valuation sits on roughly US$1.1B of revenue signals (worked below).`,
        `<strong>Customer concentration.</strong> CoreWeave’s agreement alone is about 29% of VAST’s US$4B cumulative bookings; DDN’s 2026 growth is reportedly tied to xAI and sovereign supercomputers. A pause in neocloud capex would hit all three at once.`,
        `<strong>NVIDIA is a ${G('rivals_kingmaker', 'kingmaker')}, and kingmakers change their minds.</strong> The equity and reference status that lifted VAST and WEKA now flow to everyone through STX; NVIDIA’s own software decides which KV-cache tiers matter.`,
        `<strong>Enterprise AI is buying from incumbents.</strong> Dell says more than 5,000 customers are deploying its AI Factory; enterprises run inference and RAG next to existing data, so installed base and channel decide.`,
        `<strong>${G('rivals_mlperf', 'MLPerf')} absences.</strong> None of the three entered MLPerf Storage v3.0 (Sep 2026), the first round with a KV-cache test. DDN entered v0.5–v2.0, WEKA v0.5 and v1.0, VAST never. Absence proves nothing about performance — but it leaves their inference claims vendor-tested.`,
        `<strong>The NAND shortage cuts against software-only vendors.</strong> Everpure made strategic NAND and component purchases in Q2 FY27 that pushed free cash flow negative — the position of an IDM with capacity in a foundry shortage, bought with working capital.`,
      ]), ul([
        `<strong>估值与收入。</strong>合计约 US$36.6B 的私募估值，建立在约 US$1.1B 的收入信号之上（见下方算例）。`,
        `<strong>客户集中度。</strong>仅 CoreWeave 协议一项就约占 VAST US$4B 累计订单额的 29%；据报道，DDN 2026 年的增长与 xAI 及主权超算项目挂钩。新兴 GPU 云资本开支一旦停顿，三家会同时受冲击。`,
        `<strong>NVIDIA 是${G('rivals_kingmaker', '“造王者”')}，而造王者会改变主意。</strong>当初助推 VAST 和 WEKA 的股权与参考地位，如今已通过 STX 惠及所有厂商；哪些 KV 缓存层级重要，由 NVIDIA 自己的软件决定。`,
        `<strong>企业 AI 正在向传统厂商采购。</strong>Dell 称有超过 5,000 家客户正在部署其 AI Factory；企业在现有数据旁边运行推理和 RAG，因此装机基础和渠道起决定作用。`,
        `<strong>${G('rivals_mlperf', 'MLPerf')} 缺席。</strong>三家均未参加 MLPerf Storage v3.0（2026 年 9 月），这是首次包含 KV 缓存测试的一轮。DDN 参加过 v0.5–v2.0，WEKA 参加过 v0.5 和 v1.0，VAST 从未提交。缺席不能证明性能如何——但这使它们关于推理的声明仍停留在厂商自测层面。`,
        `<strong>NAND 短缺对纯软件厂商不利。</strong>Everpure 在 Q2 FY27 进行了战略性 NAND 和元器件采购，导致自由现金流转负——相当于晶圆代工短缺时拥有自有产能的 IDM，代价是占用营运资本。`,
      ])) +
      UI.callout('example',
        `<p><strong>Valuation versus revenue, worked.</strong> Combined last valuations: US$30B (VAST) + US$5B (DDN) + US$1.6B (WEKA) ≈ <strong>US$36.6B</strong>. Combined revenue signals: ~US$0.5B VAST CARR${cl('company')} + at least US$0.1B WEKA ARR${cl('company')} + ~US$0.5B reported DDN 2025 revenue${cl('press')} ≈ <strong>US$1.1B</strong>.</p><p>IDC’s external enterprise storage tracker recorded US$10.34B in 2Q26 alone — about US$41B annualised. The challengers are ≈ <strong>3%</strong> of that by revenue. Definitions differ (IDC counts branded systems and may under-count software on partner servers), but not by an order of magnitude. The valuations price in a winner-take-most outcome.</p>`,
        `<p><strong>估值与收入的算例。</strong>最近一轮估值合计：US$30B（VAST）+ US$5B（DDN）+ US$1.6B（WEKA）≈ <strong>US$36.6B</strong>。收入信号合计：VAST 约 US$0.5B CARR${cl('company')} + WEKA 至少 US$0.1B ARR${cl('company')} + 据报道 DDN 2025 年收入约 US$0.5B${cl('press')} ≈ <strong>US$1.1B</strong>。</p><p>IDC 外部企业存储追踪数据显示，仅 2026 年第二季度就达 US$10.34B，年化约 US$41B。按收入计，挑战者约占其中的 <strong>3%</strong>。口径不同（IDC 统计品牌系统，可能低估在合作伙伴服务器上销售的软件），但不至于相差一个数量级。这些估值所定价的是“赢家通吃大部分”的结局。</p>`) +
      UI.callout('bridge',
        `<p>The closest analogy is <strong>GPUs versus x86 CPUs</strong>. Intel optimised for single-thread latency and high-margin server CPUs; NVIDIA, fabless, won throughput-parallel work with a fitted architecture plus CUDA. Storage incumbents optimised for dual-controller uptime and enterprise data services; the challengers won with DASE or parallel file systems plus NVIDIA reference status, selling software on Supermicro and Cisco servers — the fabless model.</p><p>Where it breaks: <strong>storage has no CUDA</strong>. NFS and S3 clients are standard, so switching is easier. And in a foundry shortage, fabless firms queue behind those with prepaid capacity — in 2026 the “foundry” is NAND.</p>`,
        `<p>最贴切的类比是 <strong>GPU 对 x86 CPU</strong>。Intel 针对单线程延迟和高利润服务器 CPU 做优化；无晶圆厂的 NVIDIA 凭借契合工作负载的架构加 CUDA，赢下了吞吐量并行型工作。存储传统厂商针对双控制器可用性和企业数据服务做优化；挑战者则凭借 DASE 或并行文件系统加 NVIDIA 参考地位胜出，并在 Supermicro 和 Cisco 服务器上销售软件——这就是无晶圆厂模式。</p><p>类比失效之处：<strong>存储没有 CUDA</strong>。NFS 和 S3 客户端是标准的，切换更容易。而且在晶圆代工短缺时，无晶圆厂公司要排在预付产能的公司后面——2026 年的“晶圆厂”就是 NAND。</p>`) +
      UI.callout('caution',
        `<ul><li>Don’t say “AI-native vendors won the AI storage market.” They won the largest neocloud and lab clusters; enterprise AI spend mostly went to incumbents in 2026.</li><li>Don’t say “NVIDIA picked VAST.” NVIDIA invests in and certifies several vendors, and its own clusters run on DDN.</li><li>Don’t say “they avoid MLPerf because they’d lose.” Say “their inference claims are not independently benchmarked.”</li></ul>`,
        `<ul><li>不要说“AI 原生厂商赢下了 AI 存储市场”。它们赢下的是最大的新兴 GPU 云和实验室集群；2026 年企业 AI 支出大多流向了传统厂商。</li><li>不要说“NVIDIA 选择了 VAST”。NVIDIA 投资并认证了多家厂商，而它自己的集群运行在 DDN 上。</li><li>不要说“它们躲着 MLPerf 是因为会输”。应该说“它们关于推理的声明没有经过独立基准测试”。</li></ul>`) +
      UI.callout('why',
        `<p>The drivers sort Everpure’s options. Architecture gaps can be closed by engineering — FlashBlade//EXA is that bet — and NVIDIA certification can be earned. A neocloud anchor account and NVIDIA equity cannot simply be built: they have to be won or partnered for. The window is <strong>closing, not closed</strong>: incumbents removed the architecture gap, not the challengers’ installed base or NVIDIA relationships.</p>`,
        `<p>这些驱动因素可以帮 Everpure 给选项归类。架构差距可以靠工程弥补——FlashBlade//EXA 正是这一押注——NVIDIA 认证也可以争取。但新兴 GPU 云的锚定客户和 NVIDIA 的股权无法简单自建：只能去赢取或通过合作获得。窗口<strong>正在收窄，但尚未关闭</strong>：传统厂商消除了架构差距，却没有消除挑战者的装机基础和与 NVIDIA 的关系。</p>`);
  }

  // ================================================================ 2. VAST
  const vastDaseSvg = Svg.wrap(600, 266,
    Svg.box('vs-cl', 130, 8, 340, 42, { en: 'GPU servers · standard NFS / S3 clients', zh: 'GPU 服务器 · 标准 NFS / S3 客户端' }, { kind: 'client' }) +
    Svg.edge('vs-e0', [[300, 50], [300, 74]]) +
    Svg.group(40, 74, 520, 64, { en: 'Stateless CNodes — run every protocol and data service', zh: '无状态 CNode——运行所有协议和数据服务' }) +
    [56, 182, 308, 434].map((x, i) => Svg.box('vs-c' + i, x, 96, 110, 32, 'CNode', { kind: 'compute' }) +
      Svg.edge('vs-ec' + i, [[x + 55, 128], [x + 55, 154]], { arrow: 'both' })).join('') +
    Svg.box('vs-fab', 40, 154, 520, 30, { en: 'NVMe-over-RDMA fabric — every CNode reaches every SSD', zh: 'NVMe over RDMA 网络——每个 CNode 都能访问每块 SSD' }, { kind: 'net' }) +
    [56, 225, 394].map((x, i) => Svg.edge('vs-ed' + i, [[x + 75, 184], [x + 75, 210]], { arrow: 'both' }) +
      Svg.box('vs-d' + i, x, 210, 150, 46, 'DBox', { kind: 'media', sub: { en: 'SCM ≈1% + QLC ≈99%', zh: 'SCM 约 1% + QLC 约 99%' } })).join('')
  );

  const vastStackSvg = (function () {
    const row = (y, lab) => Svg.text(102, y + 22, lab, 'note', 'end');
    const S = 'media', A = 'memory';
    const b3 = (y, ids, labs, subs, kinds) => [112, 304, 496].map((x, i) => Svg.box(ids[i], x, y, 176, 44, labs[i], { kind: kinds[i], sub: subs[i] })).join('');
    return Svg.wrap(680, 344,
      row(10, { en: 'Announced\nFeb 2026', zh: '2026 年 2 月\n发布' }) +
      b3(10, ['vk-tun', 'vk-pol', 'vk-polaris'], ['TuningEngine', 'PolicyEngine', 'Polaris'],
        [{ en: 'due by end-2026', zh: '计划 2026 年底前' }, { en: 'due by end-2026', zh: '计划 2026 年底前' }, { en: 'control plane · included', zh: '控制平面 · 免费包含' }], [A, A, A]) +
      row(66, { en: 'Engines', zh: '计算引擎' }) +
      [['vk-de', 'DataEngine', { en: 'shipping', zh: '已交付' }, S], ['vk-ie', 'InsightEngine', { en: 'shipping', zh: '已交付' }, S],
        ['vk-ae', 'AgentEngine', { en: 'announced', zh: '已发布' }, A], ['vk-se', 'SyncEngine', { en: 'shipping', zh: '已交付' }, S]]
        .map((r, i) => Svg.box(r[0], 112 + i * 144, 66, 128, 44, r[1], { kind: r[3], sub: r[2] })).join('') +
      row(122, { en: 'Data services', zh: '数据服务' }) +
      b3(122, ['vk-ds', 'vk-db', 'vk-dsp'], ['DataStore', 'DataBase', 'DataSpace'],
        [{ en: 'file · object · block', zh: '文件 · 对象 · 块' }, { en: 'tables · vectors', zh: '表 · 向量' }, { en: 'global namespace', zh: '全局命名空间' }], [S, S, S]) +
      row(178, { en: 'Metadata', zh: '元数据' }) +
      Svg.box('vk-es', 112, 178, 560, 44, 'Element Store', { kind: 'compute', sub: { en: 'one structure for files, objects, tables and blocks', zh: '同一结构承载文件、对象、表和块' } }) +
      row(234, { en: 'Compute', zh: '计算节点' }) +
      b3(234, ['vk-cn', 'vk-cnx', 'vk-bf4'], ['CNode', 'CNode-X', 'BlueField-4 CNode'],
        [{ en: 'stateless x86', zh: '无状态 x86' }, { en: 'GPUs · due later 2026', zh: '带 GPU · 2026 年稍后' }, { en: 'DPU in GPU server · 2H26', zh: 'GPU 服务器内 DPU · 2H26' }], [S, A, A]) +
      row(290, { en: 'Media', zh: '介质' }) +
      Svg.box('vk-db2', 112, 290, 560, 44, { en: 'DBoxes — shared media', zh: 'DBox——共享介质' }, { kind: 'media', sub: { en: 'SCM/SLC ≈1% + QLC ≈99%, reached over NVMe-oF', zh: 'SCM/SLC 约 1% + QLC 约 99%，经 NVMe-oF 访问' } })
    );
  })();

  function vastTabs() {
    const t1 = TB(
      `<p>Recap from Architectures I: VAST’s ${G('rivals_dase', 'DASE')} splits a cluster into <strong>CNodes</strong> — stateless servers that run every protocol and data service — and <strong>DBoxes</strong>, enclosures of SSDs. An NVMe-over-RDMA fabric connects the two tiers, so every CNode reaches every SSD. All state, metadata included, lives on shared media: a small storage-class-memory (SCM) tier — about 0.9% of raw in a DF-3060V2 DBox — and a large QLC tier. A write is acknowledged once it is mirrored into SCM on two enclosures; reduction and wide erasure coding happen later, when data migrates to QLC.</p>`,
      `<p>回顾“架构（上）”：VAST 的 ${G('rivals_dase', 'DASE')} 把集群分成 <strong>CNode</strong>——运行所有协议和数据服务的无状态服务器——和 <strong>DBox</strong>（SSD 机箱）。NVMe over RDMA 网络连接这两层，因此每个 CNode 都能访问每块 SSD。所有状态（包括元数据）都保存在共享介质上：一小层存储级内存（SCM）——在 DF-3060V2 DBox 中约占原始容量的 0.9%——以及一大层 QLC。写入在镜像到两个机箱的 SCM 后即确认；数据缩减和宽条带纠删码在稍后数据迁移到 QLC 时进行。</p>`) +
      UI.figure(vastDaseSvg, { en: 'DASE in one picture (redrawn from atlas Ch 16/42): any CNode can serve any read; adding CNodes adds performance, adding DBoxes adds capacity and metadata space.', zh: 'DASE 一图看懂（据图谱第 16/42 章重绘）：任何 CNode 都能处理任何读请求；增加 CNode 提升性能，增加 DBox 提升容量和元数据空间。' }) +
      `<h4>${T('What VAST adds on top of the pattern', 'VAST 在这一模式之上增加了什么')}</h4>` +
      TB(ul([
        `<strong>One Element Store.</strong> Files, objects, block volumes and tables are all “elements” in one metadata structure in SCM. Multiprotocol is native, not gatewayed: an object written over S3 is the same element an NFS client sees as a file.`,
        `<strong>Similarity-based reduction.</strong> Near-duplicate chunks are stored as small deltas against a reference block. VAST’s co-founder put the average across about 1,000 customers at 3.4:1 but the <strong>median at 1.75:1</strong>${cl('company')} (Jan 2026) — plan on the median.`,
        `<strong>Locally decodable erasure codes.</strong> A 146+4 stripe (on clusters of 75 or more DBoxes) costs 4 ÷ 150 = <strong>2.7%</strong> overhead, versus 20% for a classic 8+2; a lost strip is rebuilt from about a quarter of the stripe (~37 reads, not 146).`,
        `<strong>Standard clients.</strong> NFS (including over RDMA), SMB and S3 — no proprietary driver on GPU nodes, which matters to neoclouds running locked-down images. FlashBlade//EXA makes the same choice with standard pNFS.`,
      ]), ul([
        `<strong>统一的 Element Store。</strong>文件、对象、块卷和表都是 SCM 中同一元数据结构里的“元素”。多协议是原生的，而不是靠网关：通过 S3 写入的对象，就是 NFS 客户端看到的同一个文件。`,
        `<strong>基于相似性的数据缩减。</strong>近似重复的数据块以相对参考块的小增量形式存储。VAST 联合创始人称约 1,000 家客户的平均缩减比为 3.4:1，但<strong>中位数为 1.75:1</strong>${cl('company')}（2026 年 1 月）——规划时应按中位数。`,
        `<strong>可局部解码的纠删码。</strong>146+4 条带（用于 75 个及以上 DBox 的集群）开销为 4 ÷ 150 = <strong>2.7%</strong>，而经典 8+2 为 20%；丢失的一个分片只需读取约四分之一的条带即可重建（约 37 次读取，而非 146 次）。`,
        `<strong>标准客户端。</strong>NFS（包括 RDMA 上的 NFS）、SMB 和 S3——GPU 节点上无需专有驱动，这对运行锁定镜像的新兴 GPU 云很重要。FlashBlade//EXA 也做了同样的选择，采用标准 pNFS。`,
      ])) +
      UI.callout('example',
        `<p>Why wide stripes matter: on a 50 PB usable cluster, the gap between 8+2 (80% efficient) and 146+4 (97.3%) is ≈ 50 ÷ 0.8 − 50 ÷ 0.973 ≈ <strong>11 PB of raw flash</strong>. Together with reduction, that is what made “all-flash for all the data” credible for AI jobs that reread whole datasets every epoch.</p>`,
        `<p>宽条带为何重要：在 50 PB 可用容量的集群上，8+2（效率 80%）与 146+4（效率 97.3%）的差距约为 50 ÷ 0.8 − 50 ÷ 0.973 ≈ <strong>11 PB 原始闪存</strong>。再加上数据缩减，这让“所有数据都放全闪存”对每个 epoch 都要重读整个数据集的 AI 任务变得可信。</p>`) +
      UI.callout('bridge',
        `<p>VAST’s arc resembles a fabless chip company: first a reference board (the 2019 appliance), then a licensed design with partners carrying manufacturing and inventory (the Gemini model, 2021), and most recently its IP on the customer’s own silicon (the BlueField-4 CNode inside GPU servers, announced Jan 2026). Each step lowers capital intensity and cedes some control of the bill of materials.</p>`,
        `<p>VAST 的路径类似一家无晶圆厂芯片公司：先卖参考板（2019 年的一体机），再授权设计、由合作伙伴承担制造与库存（2021 年的 Gemini 模式），最近则把自己的 IP 放到客户自己的芯片上（GPU 服务器内的 BlueField-4 CNode，2026 年 1 月发布）。每一步都降低了资本密集度，也让出了一部分对物料清单的控制。</p>`);

    const st = (cls, en, zh) => pill(cls, en, zh);
    const t2 = TB(
      `<p>VAST rebranded in May 2025 as the <strong>“AI Operating System”</strong>. The label is marketing; the components are concrete — and of very different maturity. Diligence should treat the storage-native half (proven at scale) and the compute and agent half (new, adoption mostly undisclosed) separately.</p>`,
      `<p>VAST 于 2025 年 5 月更名为 <strong>“AI Operating System”（AI 操作系统）</strong>。这个标签是营销说法；组件本身是具体的——但成熟度差别很大。尽职调查应把存储原生的一半（已在规模化中验证）和计算与智能体的一半（较新，采用情况大多未披露）分开看待。</p>`) +
      UI.figure(vastStackSvg, { en: 'The VAST AI OS stack by maturity (redrawn from atlas Ch 42). Green = shipping; orange = announced or rolling out, as of Nov 2026.', zh: '按成熟度划分的 VAST AI OS 技术栈（据图谱第 42 章重绘）。绿色 = 已交付；橙色 = 已发布或正在推出（截至 2026 年 11 月）。' }) +
      UI.table([{ en: 'Component', zh: '组件' }, { en: 'What it does, in plain terms', zh: '通俗地说，它做什么' }, { en: 'First announced', zh: '首次发布' }, { en: 'Status (public sources)', zh: '状态（公开来源）' }], [
        ['DataStore', T('File, object and block personalities of the Element Store', 'Element Store 的文件、对象和块形态'), T('2019 (as Universal Storage)', '2019（以 Universal Storage 之名）'), st('good', 'Shipping', '已交付')],
        ['DataBase', T('Columnar tables stored in the Element Store, queried via Trino or Spark; now holds vectors and event topics', '直接存于 Element Store 的列式表，通过 Trino、Spark 查询；现在也承载向量和事件主题'), '2023', st('good', 'Shipping', '已交付')],
        ['DataSpace', T('Global namespace across sites and clouds; hybrid namespace with Google Cloud (Nov 2025)', '跨站点和跨云的全局命名空间；与 Google Cloud 的混合命名空间（2025 年 11 月）'), '2023', st('good', 'Shipping', '已交付')],
        ['DataEngine', T('Event triggers plus serverless functions and containers running inside the cluster', '事件触发器，以及在集群内运行的无服务器函数和容器'), '2023', st('good', 'Shipping', '已交付')],
        ['InsightEngine', T('Embeds new data as it lands (NVIDIA NIM, triggered by DataEngine) and indexes it for retrieval', '新数据落地即生成嵌入向量（由 DataEngine 触发 NVIDIA NIM），并建立检索索引'), T('Oct 2024', '2024 年 10 月'), T(st('good', 'Shipping', '已交付') + ' GA date unconfirmed', st('good', 'Shipping', '已交付') + ' 正式上市日期未确认')],
        ['AgentEngine', T('Runtime for deploying agents, with MCP-compatible tool access', '部署智能体的运行时，提供兼容 MCP 的工具访问'), T('May 2025', '2025 年 5 月'), T(st('warn', 'Announced', '已发布') + ' adoption undisclosed', st('warn', 'Announced', '已发布') + ' 采用情况未披露')],
        ['SyncEngine', T('Catalogues files and objects in other systems (POSIX, S3, SharePoint), then migrates and keeps them in sync', '为其他系统（POSIX、S3、SharePoint）中的文件和对象编目，然后迁移并保持同步'), T('Aug 2025', '2025 年 8 月'), T(st('good', 'Shipping', '已交付') + ' no charge to VAST customers' + cl('company'), st('good', 'Shipping', '已交付') + ' 对 VAST 客户免费' + cl('company'))],
        ['TuningEngine, PolicyEngine', T('Fine-tuning loops; guardrails and access policy for agents', '微调闭环；智能体的护栏与访问策略'), T('Feb 2026', '2026 年 2 月'), st('warn', 'Due by end of 2026', '计划 2026 年底前')],
        ['Polaris', T('Kubernetes-based control plane across clouds, neoclouds and data centres', '基于 Kubernetes、覆盖云、新兴 GPU 云和数据中心的控制平面'), T('Feb 2026', '2026 年 2 月'), T('Included at no extra cost; multi-cluster orchestration to follow' + cl('company'), '免费包含；多集群编排后续推出' + cl('company'))],
      ]) +
      UI.callout('example',
        `<p><strong>One write, three personalities (illustrative).</strong> Take a 10 PB image corpus. A conventional pipeline lands it in object storage, copies half into a parallel file system for training (5 PB of extra flash) and builds embeddings in a separate vector database. Embeddings for 2 billion images at 1,024 dimensions × 2 bytes come to only ≈ 4 TB. The win is not the vector bytes — it is deleting the 5 PB copy and the staleness between copies. The counter-argument: a specialised file system or vector database may be faster at its single job, and many enterprises already own a lakehouse.</p>`,
        `<p><strong>一次写入，三种形态（示意）。</strong>以 10 PB 图像语料为例。传统流水线先落到对象存储，再把一半复制到并行文件系统用于训练（多出 5 PB 闪存），并在单独的向量数据库中生成嵌入向量。20 亿张图像、1,024 维 × 2 字节的嵌入向量只有约 4 TB。收益不在向量本身——而在省掉 5 PB 副本以及副本之间的数据陈旧窗口。反方观点：专用文件系统或向量数据库在单一任务上可能更快，而且许多企业已经拥有湖仓。</p>`) +
      UI.callout('caution',
        `<p>Don’t say “the AI OS is all shipping.” Several engines and CNode-X were announced in 2026 with GA targeted for later in the year. Buyers so far pay mainly for the storage-native layers (multiprotocol, global namespace, event triggers), not agent runtimes.</p>`,
        `<p>不要说“AI OS 已全部交付”。多个引擎和 CNode-X 于 2026 年发布，正式上市目标在年内稍后。迄今为止，买家主要为存储原生层（多协议、全局命名空间、事件触发）付费，而不是为智能体运行时付费。</p>`);

    const t3 = TB(
      `<p><strong>How VAST makes money.</strong> Since April 2021 (the ${G('rivals_gemini', 'Gemini model')}) VAST sells software, not hardware: customers buy certified servers and enclosures at cost from a manufacturing partner and pay VAST a capacity-priced subscription with support included; VAST says customers can renew at the same price for up to ten years${cl('company')}. It also sells through OEMs that bundle its software (HPE, Cisco, Supermicro) and cloud marketplaces. Per-TB prices are not public.</p><p>Two consequences. VAST’s gross margin should look like a software company’s, while the customer still carries the full hardware cost, including NAND, which VAST neither marks up nor controls. And bookings and CARR capture multi-year commitments that GAAP revenue would spread over time — <strong>they are not comparable with Everpure’s revenue or subscription ARR</strong>.</p>`,
      `<p><strong>VAST 如何赚钱。</strong>自 2021 年 4 月（${G('rivals_gemini', 'Gemini 模式')}）起，VAST 卖的是软件而非硬件：客户以成本价从制造合作伙伴处购买认证服务器和机箱，并向 VAST 支付按容量计价、含支持服务的订阅费；VAST 称客户最长可在十年内按相同价格续约${cl('company')}。它也通过捆绑其软件的 OEM（HPE、Cisco、Supermicro）和云市场销售。每 TB 价格未公开。</p><p>由此带来两个后果。VAST 的毛利率应当接近软件公司，而客户仍承担全部硬件成本（含 NAND），VAST 既不加价也无法控制。同时，订单额和 CARR 反映的是多年期承诺，而 GAAP 收入会将其在时间上分摊——<strong>因此不能与 Everpure 的收入或订阅 ARR 直接比较</strong>。</p>`) +
      Charts.bar({
        title: { en: 'VAST capital raised per round (US$M) — company-stated unless marked', zh: 'VAST 各轮融资额（US$M）——除标注外均为公司自述' },
        categories: [{ en: 'B · Feb 2019\n(reported)', zh: 'B 轮 · 2019.2\n（媒体报道）' }, { en: 'C · Apr 2020', zh: 'C 轮 · 2020.4' }, { en: 'D · May 2021', zh: 'D 轮 · 2021.5' }, { en: 'E · Dec 2023', zh: 'E 轮 · 2023.12' }, { en: 'F · Apr 2026\n(~half secondary)', zh: 'F 轮 · 2026.4\n（约一半为老股）' }],
        series: [{ name: 'VAST', values: [40, 100, 83, 118, 1000], color: COL.vast }],
        fmt: v => Fmt.num(v), max: 1000, height: 250, unit: 'US$M',
      }) +
      UI.src({ en: 'Data: data/ch42_funding.csv (as of 2026-11-01). Series F ≈ US$1B (company-stated); the ~half secondary split is reported by Bloomberg. Valuations are compared across vendors in the last subsection.', zh: '数据：data/ch42_funding.csv（截至 2026-11-01）。F 轮约 US$1B（公司自述）；约一半为老股转让系 Bloomberg 报道。各厂商估值对比见本节最后一小节。' }) +
      TB(ul([
        `<strong>Committed ARR above US$500M</strong> exiting fiscal 2026, <strong>cumulative bookings above US$4B</strong>, and positive operating margin and free cash flow${cl('company')} — unaudited; VAST publishes no financial statements.`,
        `At the Series E (Dec 2023): US$1B cumulative bookings, more than US$200M ARR, 12 consecutive quarters of positive cash flow${cl('company')}. ARR and CARR are different measures, so the two do not give a clean growth rate.`,
        `A <strong>${G('rivals_ruleofx', 'Rule of X')} score of 228%</strong>${cl('company')}. Worked inference: at a 2× growth multiplier and a 10–30% FCF margin, 228 = 2g + FCF implies growth of ~99–109% (~66–73% with a 3× multiplier) — an inference, not a disclosure.`,
        `<strong>Series F</strong>: about US$1B at US$30B, co-led by Drive Capital and Access Industries, with NVIDIA, Fidelity and NEA${cl('company')}; about half went to early investors and employees through a tender${cl('press')} — a ${G('rivals_secondary', 'secondary sale')}.`,
        `Outside estimates vary: Sacra ~US$200M ARR (Jan 2025)${cl('estimate')}, probably stale. A trade-press musing that run-rate “could even be topping $2 billion” is speculation — never quote it as ARR.`,
      ]), ul([
        `截至 2026 财年末，<strong>承诺 ARR 超过 US$500M</strong>，<strong>累计订单额超过 US$4B</strong>，营业利润率和自由现金流均为正${cl('company')}——均未经审计；VAST 不公布财务报表。`,
        `E 轮时（2023 年 12 月）：累计订单额 US$1B、ARR 超过 US$200M、连续 12 个季度正现金流${cl('company')}。ARR 与 CARR 口径不同，二者无法算出干净的增长率。`,
        `<strong>${G('rivals_ruleofx', 'Rule of X')} 得分 228%</strong>${cl('company')}。推算：按 2 倍增长乘数和 10–30% 的自由现金流利润率，228 = 2g + FCF 意味着增速约 99–109%（按 3 倍乘数约 66–73%）——这是推断，并非披露。`,
        `<strong>F 轮</strong>：约 US$1B，估值 US$30B，由 Drive Capital 和 Access Industries 共同领投，NVIDIA、Fidelity 和 NEA 参投${cl('company')}；约一半通过要约收购流向早期投资人和员工${cl('press')}——即${G('rivals_secondary', '老股转让')}。`,
        `外部估计差异很大：Sacra 估计 ARR 约 US$200M（2025 年 1 月）${cl('estimate')}，可能已过时。行业媒体关于运行率“could even be topping $2 billion”的说法只是推测——绝不能当作 ARR 引用。`,
      ])) +
      UI.callout('example',
        `<p><strong>60× and the concentration arithmetic.</strong> US$30B ÷ US$0.5B CARR = <strong>60× trailing CARR</strong> (≈ 30× if CARR doubles in FY2027). The CoreWeave agreement, US$1.17B, is ≈ <strong>29%</strong> of the US$4B cumulative bookings (booking timing undisclosed). For scale, Everpure reported US$2.13B of subscription ARR in Q2 FY27 — about four times VAST’s CARR, though the definitions differ.</p>`,
        `<p><strong>60 倍与集中度算例。</strong>US$30B ÷ US$0.5B CARR = <strong>60 倍历史 CARR</strong>（若 FY2027 CARR 翻倍，约 30 倍）。CoreWeave 协议 US$1.17B 约占 US$4B 累计订单额的 <strong>29%</strong>（入账时间未披露）。作为参照，Everpure 在 Q2 FY27 报告的订阅 ARR 为 US$2.13B——约为 VAST CARR 的四倍，但口径不同。</p>`) +
      UI.table([{ en: 'Segment', zh: '客户类型' }, { en: 'Named customers or partners (public)', zh: '公开的客户或合作伙伴' }, { en: 'What they buy VAST for', zh: '购买 VAST 的用途' }], [
        [T('Neoclouds', '新兴 GPU 云'), T('CoreWeave (US$1.17B), Lambda, Crusoe, Core42, Nebius, Nscale', 'CoreWeave（US$1.17B）、Lambda、Crusoe、Core42、Nebius、Nscale'), T('Multi-tenant shared storage behind GPU fleets, resold as a service', 'GPU 集群背后的多租户共享存储，作为服务转售')],
        [T('Frontier labs', '前沿实验室'), T('xAI Colossus — VAST says it is the primary platform; DDN also claims a primary role', 'xAI Colossus——VAST 称是主要平台；DDN 也声称自己是主要供应商'), T('Training data, checkpoints, model stores at 100k+ GPU scale', '10 万卡以上规模的训练数据、检查点和模型存储')],
        [T('Hyperscaler channels', '超大规模云渠道'), T('Google Cloud managed service (Nov 2025); Azure Native ISV Service (announced Nov 2025, GA unclear)', 'Google Cloud 托管服务（2025 年 11 月）；Azure Native ISV Service（2025 年 11 月发布，正式上市情况不明）'), T('Hybrid namespace and cloud bursting', '混合命名空间与云爆发')],
        [T('Enterprise via OEMs', '经 OEM 进入企业'), T('HPE GreenLake for File (since Apr 2023); Cisco UCS (Oct 2024); Supermicro', 'HPE GreenLake for File（2023 年 4 月起）；Cisco UCS（2024 年 10 月）；Supermicro'), T('All-flash file and object consolidation, AI pilots', '全闪存文件与对象整合、AI 试点')],
      ]);

    const t4 = prosCons({ en: 'Why it wins', zh: '为何能赢' }, [ul([
      'Bet on the right media curve early — QLC, SCM and NVMe-oF in 2016, before all three matured; incumbents could not retrofit dual-controller code.',
      'Made flash cheap enough for “all the data”: ~3% protection overhead plus global reduction.',
      'Fits neocloud operations: standard NFS clients, multi-tenancy, one namespace, throughput and capacity scaled independently.',
      'Chose the software model (Gemini, 2021) before AI demand exploded, so bookings scaled without a manufacturing balance sheet.',
      'Stayed close to NVIDIA: investor since the Series D, GPUDirect Storage over NFS-RDMA, SuperPOD certification, AI Data Platform and STX partner.',
      'Sold a story, then shipped against it: database, event streaming, block and agent tooling at a pace rivals struggled to match.',
    ]), ul([
      '很早押对了介质曲线——2016 年就为 QLC、SCM 和 NVMe-oF 设计，当时三者都未成熟；传统厂商无法在双控制器代码上改造出来。',
      '让闪存便宜到足以容纳“所有数据”：约 3% 的保护开销加全局数据缩减。',
      '契合新兴 GPU 云的运营：标准 NFS 客户端、多租户、单一命名空间、吞吐与容量独立扩展。',
      '在 AI 需求爆发前就选择了软件模式（Gemini，2021），因此订单增长无需制造业资产负债表。',
      '与 NVIDIA 保持紧密：自 D 轮起成为投资方、基于 NFS-RDMA 的 GPUDirect Storage、SuperPOD 认证、AI Data Platform 与 STX 合作伙伴。',
      '先讲故事，再按故事交付：数据库、事件流、块存储和智能体工具，推出节奏令对手难以匹敌。',
    ])], { en: 'Risks', zh: '风险' }, [ul([
      '<strong>Valuation ahead of revenue:</strong> 60× CARR, ~half the Series F secondary; an S-1 would test the number publicly.',
      '<strong>Hardware dependency in a NAND shortage:</strong> customers bear price spikes; deployments can slip.',
      '<strong>Concentration:</strong> one customer ≈ 29% of cumulative bookings; neocloud demand follows GPU financing cycles.',
      '<strong>NVIDIA commoditising the pattern:</strong> STX and BlueField-4 give every partner the DPU-in-GPU-server design.',
      '<strong>Moving up-stack</strong> into Databricks, Snowflake and vector-database territory, where the buyers are different people.',
      '<strong>OEMs as competitors:</strong> HPE sells its own X10000 and decides which VAST features ship on GreenLake.',
      '<strong>No independent benchmarks:</strong> absent from MLPerf Storage v0.5–v3.0.',
    ]), ul([
      '<strong>估值领先于收入：</strong>60 倍 CARR，F 轮约一半为老股；一旦提交 S-1，这个数字将接受公开检验。',
      '<strong>NAND 短缺下依赖硬件：</strong>价格飙升由客户承担；部署可能延期。',
      '<strong>集中度：</strong>单一客户约占累计订单额 29%；新兴 GPU 云的需求随 GPU 融资周期波动。',
      '<strong>NVIDIA 让这一模式商品化：</strong>STX 和 BlueField-4 让每个合作伙伴都能采用“GPU 服务器内 DPU”的设计。',
      '<strong>向上层扩张</strong>进入 Databricks、Snowflake 和向量数据库的地盘，那里的买家是另一批人。',
      '<strong>OEM 也是竞争对手：</strong>HPE 销售自家 X10000，并决定 GreenLake 上开放哪些 VAST 功能。',
      '<strong>没有独立基准测试：</strong>从未参加 MLPerf Storage v0.5–v3.0。',
    ])]) +
      UI.callout('caution',
        `<p>Don’t say “VAST powers xAI.” Both VAST and DDN claim a primary role at Colossus, and xAI has not published a split. Don’t say “VAST’s data reduction is 3:1” — that is near the customer <em>average</em>; the median is 1.75:1${cl('company')}, and the ratio depends entirely on the data.</p>`,
        `<p>不要说“xAI 用的是 VAST”。VAST 和 DDN 都声称在 Colossus 担任主要角色，xAI 并未公布份额。也不要说“VAST 的数据缩减比是 3:1”——那接近客户<em>平均值</em>；中位数是 1.75:1${cl('company')}，而且比率完全取决于数据本身。</p>`);

    const t5 = UI.table([{ en: 'Dimension', zh: '维度' }, { en: 'VAST AI OS', zh: 'VAST AI OS' }, { en: 'Everpure FlashBlade//EXA', zh: 'Everpure FlashBlade//EXA' }], [
      [T('Architecture', '架构'), T('DASE: stateless CNodes share all SSDs over NVMe-oF', 'DASE：无状态 CNode 通过 NVMe-oF 共享所有 SSD'), T('Metadata/data split: Purity//FB metadata core on DirectFlash blades + third-party Linux data nodes (GA Jun 2025). Not DASE.', '元数据/数据分离：DirectFlash 刀片上的 Purity//FB 元数据核心 + 第三方 Linux 数据节点（2025 年 6 月正式上市）。不是 DASE。')],
      [T('Data path', '数据路径'), T('Client → CNode → DBox (two fabric hops)', '客户端 → CNode → DBox（两次网络跳转）'), T('Client → data node directly over RDMA after a pNFS layout fetch', '客户端获取 pNFS 布局后，经 RDMA 直达数据节点')],
      [T('Media', '介质'), T('SCM/SLC + commodity QLC SSDs', 'SCM/SLC + 通用 QLC SSD'), T('Metadata on DirectFlash Modules; data nodes use third-party NVMe today (DFM data nodes planned, not confirmed)', '元数据在 DirectFlash 模块上；数据节点目前使用第三方 NVMe（DFM 数据节点在规划中，未确认）')],
      [T('Protocols', '协议'), T('NFS (incl. RDMA), SMB, S3, NVMe/TCP block, Kafka, SQL', 'NFS（含 RDMA）、SMB、S3、NVMe/TCP 块、Kafka、SQL'), T('Standard pNFS (NFSv4.1; data over RDMA) — no client module', '标准 pNFS（NFSv4.1；数据走 RDMA）——无需客户端模块')],
      [T('Up-stack services', '上层服务'), T('DataBase, DataEngine, InsightEngine, AgentEngine and more', 'DataBase、DataEngine、InsightEngine、AgentEngine 等'), T('PureKVA for KV cache (availability announced for Oct 2026), Fusion control plane, Data Stream preview', 'PureKVA 用于 KV 缓存（宣布 2026 年 10 月可用）、Fusion 控制平面、Data Stream 预览版')],
      [T('Public benchmarks', '公开基准测试'), T('None in MLPerf Storage', 'MLPerf Storage 中无成绩'), T('MLPerf Storage v3.0 (peer-reviewed): 877.5 GiB/s checkpoint write, 1,623.4 GiB/s KV-cache read — in a thin field', 'MLPerf Storage v3.0（经同行评审）：检查点写 877.5 GiB/s、KV 缓存读 1,623.4 GiB/s——参赛者不多')],
      [T('Business model', '商业模式'), T('Software subscription; hardware at cost via partners or OEMs', '软件订阅；硬件经合作伙伴或 OEM 按成本价供应'), T('Everpure metadata hardware + software; customer-sourced data nodes with a 160 TiB entitlement each', 'Everpure 元数据硬件 + 软件；数据节点由客户自购，每个含 160 TiB 授权')],
      [T('Scale proof points', '规模化证明'), T('CoreWeave, xAI (contested), neoclouds', 'CoreWeave、xAI（有争议）、新兴 GPU 云'), T('First enterprise EXA customer in Q4 FY26; NVIDIA-Certified Storage validation announced Mar 2026, not yet listed (FlashBlade//S holds SuperPOD and NCP certification)', 'Q4 FY26 首个企业级 EXA 客户；NVIDIA-Certified Storage 验证于 2026 年 3 月宣布，尚未列入名单（FlashBlade//S 已获 SuperPOD 和 NCP 认证）')],
    ]) + TB(
      `<p><strong>Steelman VAST:</strong> breadth compounds — every new engine runs on the same Element Store, so each one makes the platform harder to remove. <strong>Steelman EXA:</strong> at the 1–10 TB/s frontier the bottleneck is metadata and the data path, not the number of personalities, and EXA removes a hop. Which matters more depends on the buyer: a neocloud selling storage-as-a-service values breadth; a lab running one giant training job values throughput per dollar and per watt.</p>`,
      `<p><strong>VAST 的最强论证：</strong>广度会复利——每个新引擎都运行在同一个 Element Store 上，每多一个都让平台更难被替换。<strong>EXA 的最强论证：</strong>在 1–10 TB/s 的前沿，瓶颈是元数据和数据路径，而不是“形态”的数量，而 EXA 少了一跳。哪一点更重要取决于买家：以存储即服务为业务的新兴 GPU 云看重广度；只跑一个超大训练任务的实验室看重每美元、每瓦的吞吐量。</p>`);

    return [
      { label: { en: 'DASE in one picture', zh: 'DASE 一图看懂' }, html: t1 },
      { label: { en: 'The “AI OS” stack', zh: '“AI OS”技术栈' }, html: t2 },
      { label: { en: 'Business model & numbers', zh: '商业模式与数字' }, html: t3 },
      { label: { en: 'Why it wins · risks', zh: '为何能赢 · 风险' }, html: t4 },
      { label: { en: 'vs FlashBlade//EXA', zh: '对比 FlashBlade//EXA' }, html: t5 },
    ];
  }

  function vastHTML() {
    return TB(
      `<p>VAST is a <strong>software company that built a hardware architecture, then climbed up the stack</strong>. It defined the AI-native category in buyers’ minds, and at large GPU clusters it is often the incumbent that Everpure’s FlashBlade//EXA must displace or sit beside. Its pitch has moved from “cheaper all-flash” to “the operating system for AI data”. Use the tabs: architecture first, then the product stack, the money, and the head-to-head.</p>`,
      `<p>VAST 是一家<strong>先打造硬件架构、再沿技术栈向上攀升的软件公司</strong>。它在买家心目中定义了“AI 原生”这一品类；在大型 GPU 集群中，它往往是 Everpure FlashBlade//EXA 需要替换或与之并存的在位者。它的卖点已从“更便宜的全闪存”变成“AI 数据的操作系统”。请按标签页阅读：先看架构，再看产品栈、财务，最后是正面对比。</p>`) +
      stats(COL.vast, [
        { v: 'US$30B', l: { en: 'Valuation', zh: '估值' }, s: { en: 'Series F, Apr 2026 (~US$1B round)', zh: 'F 轮，2026 年 4 月（约 US$1B）' }, c: 'company' },
        { v: '>US$500M', l: { en: 'Committed ARR (CARR)', zh: '承诺 ARR（CARR）' }, s: { en: 'exiting fiscal 2026', zh: '截至 2026 财年末' }, c: 'company' },
        { v: '>US$4B', l: { en: 'Cumulative bookings', zh: '累计订单额' }, s: { en: 'up from ~US$1B at end-2023', zh: '2023 年底约 US$1B' }, c: 'company' },
        { v: 'US$1.17B', l: { en: 'CoreWeave agreement', zh: 'CoreWeave 协议' }, s: { en: 'multi-year; Reuters, confirmed by VAST', zh: '多年期；Reuters 报道，VAST 确认' }, c: 'press' },
      ]) +
      `<div id="${SID}-tabs-vast"></div>` +
      UI.callout('why',
        `<p>VAST is Everpure’s benchmark three ways: <strong>technically</strong>, the reference design for shared-everything disaggregation; <strong>commercially</strong>, proof — if the company-stated figures hold — that software on partner hardware can generate cash at scale; <strong>strategically</strong>, a test of whether a storage vendor can capture value above the storage layer. Everpure faces the same question with Fusion, its KV-cache work and its data-management roadmap.</p>`,
        `<p>VAST 在三个方面是 Everpure 的标杆：<strong>技术上</strong>，它是分解式全共享架构的参考设计；<strong>商业上</strong>，它证明了——如果公司自述数字属实——在合作伙伴硬件上卖软件可以规模化地产生现金；<strong>战略上</strong>，它检验存储厂商能否在存储层之上获取价值。Everpure 在 Fusion、KV 缓存工作和数据管理路线图上面对的是同一个问题。</p>`);
  }

  // ================================================================ 3. WEKA
  const wekaSvg = Svg.wrap(640, 280,
    Svg.group(20, 6, 600, 78, { en: 'GPU servers (clients)', zh: 'GPU 服务器（客户端）' }) +
    Svg.box('wk-c1', 36, 30, 176, 44, { en: 'WEKA client', zh: 'WEKA 客户端' }, { kind: 'client', sub: { en: 'kernel module + agent', zh: '内核模块 + 代理' } }) +
    Svg.box('wk-c2', 228, 30, 176, 44, { en: 'WEKA client', zh: 'WEKA 客户端' }, { kind: 'client', sub: { en: 'DPDK, user space', zh: 'DPDK，用户态' } }) +
    Svg.box('wk-gw', 420, 30, 184, 44, { en: 'NFS / SMB / S3 gateway', zh: 'NFS / SMB / S3 网关' }, { kind: 'client', sub: { en: 'no agent · slower', zh: '无需代理 · 较慢' } }) +
    Svg.edge('wk-ec1', [[124, 74], [124, 108]], { arrow: 'both' }) +
    Svg.edge('wk-ec2', [[316, 74], [316, 108]], { arrow: 'both' }) +
    Svg.edge('wk-egw', [[512, 74], [512, 108]], { arrow: 'both' }) +
    Svg.box('wk-fab', 20, 108, 600, 32, { en: 'Fabric: Ethernet or InfiniBand · DPDK / RDMA', zh: '网络：以太网或 InfiniBand · DPDK / RDMA' }, { kind: 'net' }) +
    [36, 180, 324, 468].map((x, i) => Svg.edge('wk-eb' + (i + 1), [[x + 65, 140], [x + 65, 166]], { arrow: 'both' }) +
      Svg.box('wk-b' + (i + 1), x, 166, 130, 50, { en: 'Node ' + (i + 1), zh: '节点 ' + (i + 1) }, { kind: 'compute', sub: { en: 'buckets · NVMe', zh: '元数据桶 · NVMe' } })).join('') +
    Svg.text(36, 240, { en: 'Shared-nothing backend: every node runs\nthe same user-space services', zh: '无共享后端：每个节点运行\n相同的用户态服务' }, 'note', 'start') +
    Svg.edge('wk-es3', [[533, 216], [533, 232]]) +
    Svg.box('wk-s3', 448, 232, 172, 38, { en: 'S3 tier (cold data)', zh: 'S3 层（冷数据）' }, { kind: 'media' })
  );
  const allNodes = ['wk-b1', 'wk-b2', 'wk-b3', 'wk-b4', 'wk-eb1', 'wk-eb2', 'wk-eb3', 'wk-eb4'];
  const wekaModes = [
    { key: 'read', label: { en: 'Read (kernel-bypass path)', zh: '读取（内核旁路路径）' }, steps: [
      { title: { en: 'A data loader asks for 4 MB', zh: '数据加载器请求 4 MB' }, token: 'wk-c1', hl: ['wk-c1'],
        text: { en: '<p>A training job on a GPU server reads 4 MB at offset X. The WEKA driver hands the request to the user-space frontend through shared memory — the kernel network stack is never involved.</p>', zh: '<p>GPU 服务器上的训练任务读取偏移 X 处的 4 MB。WEKA 驱动通过共享内存把请求交给用户态前端——全程不经过内核网络协议栈。</p>' } },
      { title: { en: 'Hash to the owning bucket', zh: '哈希定位所属元数据桶' }, token: 'wk-c1', hl: ['wk-c1'],
        text: { en: '<p>Metadata is split into <strong>thousands of buckets</strong>, each run by a virtual metadata server inside every backend node. The frontend hashes file + offset to find the owner, so even the block ranges of one hot file spread across owners — no metadata server to saturate.</p><p>Cost: an operation spanning many buckets (a cross-directory rename) becomes a distributed transaction.</p>', zh: '<p>元数据被拆分为<strong>数千个桶</strong>，每个桶由各后端节点内的虚拟元数据服务器负责。前端对“文件 + 偏移”做哈希找到所属者，因此即使是同一个热点文件的不同块范围也会分散到不同所属者——没有会被打满的元数据服务器。</p><p>代价：跨多个桶的操作（如跨目录重命名）会变成分布式事务。</p>' } },
      { title: { en: 'DPDK message to the owner', zh: '经 DPDK 发消息给所属节点' }, token: 'wk-b2', hl: ['wk-ec1', 'wk-fab', 'wk-eb2', 'wk-b2'],
        text: { en: '<p>The request crosses the fabric using DPDK — user-space networking that polls the NIC instead of waiting for interrupts — to the compute process that owns the bucket. It looks up where the extents live.</p>', zh: '<p>请求通过 DPDK（以轮询网卡代替等待中断的用户态网络）穿过网络，到达拥有该桶的计算进程，由它查出数据区段所在位置。</p>' } },
      { title: { en: 'Strips read in parallel', zh: '并行读取各分片' }, token: 'wk-b3', hl: allNodes,
        text: { en: '<p>Drive processes on several nodes read their strips straight from NVMe in user space (SPDK-style), polled rather than interrupt-driven. Data and parity are spread any-to-any across servers.</p>', zh: '<p>多个节点上的驱动器进程在用户态直接从 NVMe 读取各自的分片（类似 SPDK），采用轮询而非中断驱动。数据和校验以任意对任意的方式分布在各服务器上。</p>' } },
      { title: { en: 'Into GPU memory — and the CPU bill', zh: '送入 GPU 显存——以及 CPU 账单' }, token: 'wk-c1', hl: ['wk-ec1', 'wk-c1'],
        text: { en: '<p>Strips return over DPDK or RDMA; with GPUDirect Storage they DMA straight into GPU memory.</p><p><strong>Illustrative budget:</strong> if a kernel path spends ~5 µs of CPU per small I/O and a polled path ~1 µs, 1M IOPS needs ~5 cores versus ~1. The catch: a polling core stays busy even with no work — on a GPU server in converged mode, that core is taken from the data loaders.</p>', zh: '<p>分片通过 DPDK 或 RDMA 返回；借助 GPUDirect Storage 可直接 DMA 进 GPU 显存。</p><p><strong>示意预算：</strong>若内核路径每次小 I/O 花约 5 µs CPU、轮询路径约 1 µs，那么 1M IOPS 分别需要约 5 个核与约 1 个核。问题在于：即使没有工作，轮询核也一直忙——在融合模式下的 GPU 服务器上，这个核是从数据加载器那里拿走的。</p>' } },
    ] },
    { key: 'write', label: { en: 'Write', zh: '写入' }, steps: [
      { title: { en: 'Checkpoint shard goes to the owner', zh: '检查点分片发往所属节点' }, token: 'wk-b2', hl: ['wk-c2', 'wk-ec2', 'wk-fab', 'wk-eb2', 'wk-b2'],
        text: { en: '<p>A GPU server writes a checkpoint shard. The client hashes it to the owning bucket and sends it over the fabric to that node’s compute process.</p>', zh: '<p>一台 GPU 服务器写入一个检查点分片。客户端将其哈希到所属的桶，并经网络发给该节点的计算进程。</p>' } },
      { title: { en: 'Cut into N + 2 or N + 4 strips', zh: '切分为 N + 2 或 N + 4 个分片' }, token: 'wk-b2', hl: allNodes,
        text: { en: '<p>The owner erasure-codes the data into data strips plus 2 or 4 parity strips (N+2 is the default) and spreads them across failure domains. A 16+4 stripe keeps 16/20 = <strong>80%</strong> of raw capacity as data; 5+2 keeps ≈ <strong>71%</strong>.</p><p>The stripe must fit within the failure domains with spare headroom, so 16+4 needs at least 20 servers — small clusters pay more for parity.</p>', zh: '<p>所属节点把数据做纠删编码，切成数据分片加 2 或 4 个校验分片（默认 N+2），分散到各个故障域。16+4 条带把 16/20 = <strong>80%</strong> 的原始容量用于数据；5+2 约为 <strong>71%</strong>。</p><p>整条条带必须能放进故障域并留出备用空间，因此 16+4 至少需要 20 台服务器——小集群要为校验付出更多。</p>' } },
      { title: { en: 'Acknowledge once durable', zh: '持久化后确认' }, token: 'wk-c2', hl: ['wk-c2', 'wk-ec2'],
        text: { en: '<p>Only when the strips are durable does the client get its acknowledgement. Bucket metadata journals to WEKA’s own protected storage.</p>', zh: '<p>只有在各分片持久化之后，客户端才会收到确认。桶的元数据以日志形式写入 WEKA 自己的受保护存储。</p>' } },
      { title: { en: 'Cold data tiers to object', zh: '冷数据分层到对象存储' }, token: 'wk-s3', hl: ['wk-es3', 'wk-s3'],
        text: { en: '<p>Cold data can tier to an S3-compatible object store, keeping the flash tier for the working set — the same economics every hot/cold design chases.</p>', zh: '<p>冷数据可以分层到兼容 S3 的对象存储，让闪存层只保留工作集——这是所有冷热分层设计追求的经济性。</p>' } },
    ] },
    { key: 'gw', label: { en: 'No agent? Gateway path', zh: '不装代理？走网关' }, steps: [
      { title: { en: 'Locked-down nodes use a gateway', zh: '受限节点走网关' }, token: 'wk-gw', hl: ['wk-gw'],
        text: { en: '<p>Nodes that cannot run the WEKA client reach the same namespace through NFS, SMB or S3 gateways, which run as separate containers on the backend.</p>', zh: '<p>无法运行 WEKA 客户端的节点，可以通过 NFS、SMB 或 S3 网关访问同一个命名空间；网关在后端以独立容器运行。</p>' } },
      { title: { en: 'Same data, slower path', zh: '同样的数据，更慢的路径' }, token: 'wk-b3', hl: ['wk-egw', 'wk-fab', 'wk-eb3', 'wk-b3'],
        text: { en: '<p>The gateway adds a protocol hop and gives up the client-side hashing and polled fast path, so agentless access runs at lower performance.</p>', zh: '<p>网关多了一跳协议转换，也放弃了客户端侧的哈希定位和轮询快速路径，因此无代理访问的性能较低。</p>' } },
      { title: { en: 'Why this matters in a bake-off', zh: '为何这在比拼中很重要' }, hl: ['wk-c1', 'wk-c2'],
        text: { en: '<p>The fast path needs the <strong>WEKA client — a kernel module plus agent — on every compute node</strong>, tracked through every kernel and GPU-server image. VAST (standard NFS) and FlashBlade//EXA (standard pNFS) ask for none. That is WEKA’s trade: an agent in exchange for latency.</p>', zh: '<p>快速路径要求<strong>每个计算节点都安装 WEKA 客户端（内核模块加代理）</strong>，并随每次内核和 GPU 服务器镜像变更而维护。VAST（标准 NFS）和 FlashBlade//EXA（标准 pNFS）都不需要。这就是 WEKA 的取舍：用一个代理换取低延迟。</p>' } },
    ] },
  ];

  const amgSvg = Svg.wrap(640, 262,
    Svg.box('am-eng', 170, 8, 300, 44, { en: 'Inference engine under NVIDIA Dynamo', zh: 'NVIDIA Dynamo 下的推理引擎' }, { kind: 'client', sub: { en: 'vLLM · SGLang · TensorRT-LLM', zh: 'vLLM · SGLang · TensorRT-LLM' } }) +
    Svg.edge('am-e0', [[250, 52], [160, 94]]) +
    Svg.group(10, 72, 300, 180, { en: 'Inside each GPU server (private tiers)', zh: '每台 GPU 服务器内部（私有层级）' }) +
    Svg.box('am-g1', 30, 94, 260, 34, { en: 'G1 · GPU HBM — active KV', zh: 'G1 · GPU HBM——活跃 KV' }, { kind: 'memory' }) +
    Svg.edge('am-e12', [[160, 128], [160, 150]], { arrow: 'both' }) +
    Svg.box('am-g2', 30, 150, 260, 34, { en: 'G2 · host DRAM — warm KV', zh: 'G2 · 主机 DRAM——温 KV' }, { kind: 'memory' }) +
    Svg.edge('am-e23', [[160, 184], [160, 206]], { arrow: 'both' }) +
    Svg.box('am-g3', 30, 206, 260, 34, { en: 'G3 · local NVMe (optional)', zh: 'G3 · 本地 NVMe（可选）' }, { kind: 'media' }) +
    Svg.edge('am-e14', [[290, 111], [350, 146]], { arrow: 'both', label: { en: 'NIXL plugin · RDMA + GDS', zh: 'NIXL 插件 · RDMA + GDS' }, lx: 490, ly: 104 }) +
    Svg.box('am-g4', 350, 120, 280, 56, { en: 'G4 · AMG “token warehouse”', zh: 'G4 · AMG“token 仓库”' }, { kind: 'compute', sub: { en: 'pooled NVMe on NeuralMesh, shared', zh: 'NeuralMesh 上的池化 NVMe，共享' } }) +
    Svg.edge('am-e4s', [[490, 176], [490, 206]], { label: { en: 'tiering', zh: '分层' }, lx: 530, ly: 191 }) +
    Svg.box('am-s3', 350, 206, 280, 34, { en: 'S3 object tier — cold contexts', zh: 'S3 对象层——冷上下文' }, { kind: 'media' })
  );

  function wekaTabs() {
    const t1 = TB(
      `<p>Three design choices define WEKA. <strong>Everything is a user-space process</strong> — frontend processes serve clients, compute processes run file-system logic, drive processes own NVMe devices, a management process handles control. <strong>Metadata is sharded, not centralised</strong> — hashed into thousands of buckets on every node. <strong>Protection is distributed erasure coding</strong> across servers. The data path uses ${G('rivals_kbypass', 'kernel bypass')}. Step through it:</p>`,
      `<p>WEKA 由三项设计选择定义。<strong>一切都是用户态进程</strong>——前端进程服务客户端，计算进程运行文件系统逻辑，驱动器进程掌管 NVMe 设备，管理进程负责控制。<strong>元数据分片而非集中</strong>——哈希到每个节点上的数千个桶中。<strong>保护采用跨服务器的分布式纠删码</strong>。数据路径使用${G('rivals_kbypass', '内核旁路')}。逐步看一遍：</p>`) +
      `<div id="${SID}-wt-weka"></div>` +
      UI.callout('bridge',
        `<p>Hashed metadata buckets are <strong>address interleaving across DRAM channels and banks</strong>: a hashed map stops any one access pattern from hammering one bank, and a cross-bank operation gets more expensive. Kernel bypass is a command engine <strong>spinning on a doorbell register</strong> instead of taking an interrupt — spend silicon (here, CPU cores) to make latency deterministic. NVMe made the same move inside the SSD; WEKA extends it across the network.</p>`,
        `<p>哈希化的元数据桶就是<strong>跨 DRAM 通道和 bank 的地址交织</strong>：哈希映射让任何一种访问模式都不会集中冲击同一个 bank，而跨 bank 的操作则更昂贵。内核旁路就像命令引擎<strong>轮询门铃寄存器</strong>而不是等中断——花硅片（这里是 CPU 核）来换取确定性的延迟。NVMe 在 SSD 内部做了同样的事；WEKA 把它延伸到了网络上。</p>`);

    const t2 = UI.table([{ en: 'Mode', zh: '模式' }, { en: 'Where WEKA runs', zh: 'WEKA 运行在哪里' }, { en: 'Who buys the hardware', zh: '谁买硬件' }, { en: 'Best for', zh: '最适合' }, { en: 'Main cost or risk', zh: '主要代价或风险' }], [
      [T('Dedicated', '专用部署'), T('Qualified servers from Supermicro, Dell, Lenovo, Hitachi and others', 'Supermicro、Dell、Lenovo、Hitachi 等的认证服务器'), T('Customer, via OEM or reseller', '客户，经 OEM 或经销商'), T('Separate enterprise / HPC tier', '独立的企业 / HPC 存储层'), T('Customer integrates a multi-vendor stack', '客户需集成多厂商技术栈')],
      [T('WEKApod appliance', 'WEKApod 一体机'), T('WEKA-branded servers, now WEKApod 3 (Nitro, Prime, Prime Max)', 'WEKA 品牌服务器，现为 WEKApod 3（Nitro、Prime、Prime Max）'), T('Customer, from WEKA', '客户，向 WEKA 购买'), T('One-vendor support, SuperPOD certification', '单一厂商支持、SuperPOD 认证'), T('WEKA takes hardware margin and supply risk', 'WEKA 承担硬件利润与供应风险')],
      [T('Converged / Axon', '融合模式 / Axon'), T('Inside GPU servers, on local NVMe and spare cores', '在 GPU 服务器内部，使用本地 NVMe 和空闲核心'), T('Already bought with the GPUs', '随 GPU 一起已买好'), T('Neoclouds, large training fleets', '新兴 GPU 云、大型训练集群'), T('Shares failure domains, CPU and NICs with compute', '与计算共享故障域、CPU 和网卡')],
      [T('Public cloud', '公有云'), T('AWS, Azure, Google Cloud, OCI instances plus marketplaces (since WEKA 4, Jun 2022)', 'AWS、Azure、Google Cloud、OCI 实例及云市场（自 2022 年 6 月 WEKA 4 起）'), T('Cloud provider', '云服务商'), T('Cloud-native AI, burst capacity', '云原生 AI、突发扩容'), T('Ephemeral instance NVMe; durability rests on EC and object tiering', '实例 NVMe 为临时盘；持久性依赖纠删码和对象分层')],
    ]) +
      UI.callout('example',
        `<p><strong>Converged economics.</strong> A DGX H100-class server carries eight 3.84 TB NVMe drives — about 30.7 TB that many clusters use only as scratch. Across 128 servers that is ≈ <strong>3.9 PB raw</strong>, or ≈ <strong>3.1 PB usable</strong> at 16+4, with no storage-server capex, rack space or power. Stability AI, WEKA’s first converged reference, claimed a 95% storage-cost cut and 93% GPU utilisation${cl('company')}.</p><p>The catch is equally concrete: a GPU-server reboot becomes a storage-node failure, and rebuild traffic shares NICs with the collectives that keep GPUs in lockstep. Axon’s answer — static per-workload allocation of cores, memory, NVMe and NIC bandwidth — is a partitioning fix, not a physics fix.</p>`,
        `<p><strong>融合模式的经济性。</strong>一台 DGX H100 级服务器配有八块 3.84 TB NVMe 盘——约 30.7 TB，许多集群只拿它当临时空间。128 台服务器合计约 <strong>3.9 PB 原始容量</strong>，按 16+4 约 <strong>3.1 PB 可用容量</strong>，无需存储服务器资本开支、机架空间或电力。WEKA 首个融合模式参考客户 Stability AI 声称存储成本降低 95%、GPU 利用率达 93%${cl('company')}。</p><p>代价同样具体：GPU 服务器重启就等于存储节点故障，重建流量要与保持 GPU 同步的集合通信共用网卡。Axon 的应对——按工作负载静态分配核心、内存、NVMe 和网卡带宽——是分区层面的修补，而非物理层面的解决。</p>`) +
      TB(`<p><strong>Closing feature gaps (2026).</strong> NeuralMesh 6 (announced 2026-07-21, GA planned 2H 2026, free upgrade) adds multi-tenancy, native object and always-on data reduction — WEKA claims up to 6x on AI training data and <em>contractually guarantees</em> it${cl('company')}; that is the feature VAST built its business on. WEKApod 3 (deliveries from fall 2026) is WEKA’s first chassis designed for its own software. Prime Max claims 1.1 EB effective per rack from 441.5 PB raw${cl('vendor')}: 1,800 × 245.76 TB ≈ 442 PB, so the exabyte assumes ~2.5:1 reduction — a reduction assumption, not a capacity spec.</p>`,
        `<p><strong>补齐功能短板（2026）。</strong>NeuralMesh 6（2026-07-21 发布，计划 2H 2026 正式上市，免费升级）增加了多租户、原生对象和常开的数据缩减——WEKA 声称在 AI 训练数据上最高可达 6 倍，并<em>以合同形式保证</em>${cl('company')}；这正是 VAST 赖以起家的功能。WEKApod 3（2026 年秋季起交付）是 WEKA 首款为自家软件设计的机箱。Prime Max 宣称每机柜有效容量 1.1 EB、原始容量 441.5 PB${cl('vendor')}：1,800 × 245.76 TB ≈ 442 PB，因此这个“EB 级”假设了约 2.5:1 的缩减比——是缩减假设，而不是容量规格。</p>`);

    const t3 = TB(
      `<p><strong>Augmented Memory Grid (AMG)</strong> is WEKA’s productised ${G('rivals_kv', 'KV-cache offload')}. KV blocks evicted from GPU memory go to a NeuralMesh “token warehouse” on pooled NVMe; when a later request shares the prefix, the blocks stream back over RDMA and GPUDirect Storage instead of being recomputed. Unveiled at GTC in March 2025, it became <strong>commercially available on 2025-11-18, with OCI as exclusive launch partner</strong> — months before NVIDIA standardised the tier.</p>`,
      `<p><strong>Augmented Memory Grid（AMG）</strong>是 WEKA 产品化的 ${G('rivals_kv', 'KV 缓存卸载')}方案。从 GPU 显存中逐出的 KV 块进入池化 NVMe 上的 NeuralMesh“token 仓库”；后续请求共享同一前缀时，这些块经 RDMA 和 GPUDirect Storage 流回，而不必重新计算。它于 2025 年 3 月在 GTC 亮相，<strong>2025-11-18 正式商用，OCI 为独家首发合作伙伴</strong>——比 NVIDIA 将这一层级标准化早了数月。</p>`) +
      UI.figure(amgSvg, { en: 'Where AMG plugs in (redrawn from atlas Ch 43): NVIDIA Dynamo labels the tiers G1 (HBM), G2 (host DRAM), G3 (local SSD) and G4 (remote storage). AMG is a G4 built to perform like a fast G3 — a prefix computed on one GPU server can be reused by any other.', zh: 'AMG 的接入位置（据图谱第 43 章重绘）：NVIDIA Dynamo 把层级标为 G1（HBM）、G2（主机 DRAM）、G3（本地 SSD）和 G4（远端存储）。AMG 是按快速 G3 的性能打造的 G4——一台 GPU 服务器算出的前缀可被任何其他服务器复用。' }) +
      UI.callout('example',
        `<p><strong>Is “up to 20x faster TTFT” plausible? (illustrative, Llama-3-70B geometry, FP16 KV)</strong> Each token’s KV state is 2 × 80 layers × 8 KV heads × 128 dims × 2 bytes = 327,680 bytes ≈ <strong>320 KiB</strong>. A 128,000-token context is ≈ <strong>42 GB</strong> — more than half an 80 GB H100. Recomputing that prefill costs ≈ 2 × 70×10⁹ × 128,000 ≈ 1.8×10¹⁶ FLOPs: about <strong>5.6 s</strong> on eight H100s at ~400 TFLOP/s each. Reading 42 GB at 100 GB/s per server takes ≈ <strong>0.4 s</strong>. A ~13x gap — so 20x at 128K context is physically plausible; short prompts gain little.</p>`,
        `<p><strong>“TTFT 最多快 20 倍”可信吗？（示意，Llama-3-70B 结构，FP16 KV）</strong>每个 token 的 KV 状态为 2 × 80 层 × 8 个 KV 头 × 128 维 × 2 字节 = 327,680 字节 ≈ <strong>320 KiB</strong>。128,000 token 的上下文约 <strong>42 GB</strong>——超过一块 80 GB H100 的一半。重算这段预填充约需 2 × 70×10⁹ × 128,000 ≈ 1.8×10¹⁶ 次浮点运算：在八块各约 400 TFLOP/s 的 H100 上约 <strong>5.6 秒</strong>。以每台服务器 100 GB/s 读取 42 GB 约需 <strong>0.4 秒</strong>。约 13 倍的差距——因此 128K 上下文下的 20 倍在物理上可信；短提示词收益很小。</p>`) +
      TB(ul([
        `<strong>Claim:</strong> up to 20x faster TTFT at 128K tokens versus a standard vLLM baseline on OCI${cl('vendor')}.`,
        `<strong>Joint test (Jun 2026):</strong> nine nodes, 72 H100s, 100K-token contexts — about 2M tokens/s versus under 200K for DRAM-only, ~5,000 versus 600 concurrent users, cache grown from 8.64 TiB of DRAM to 287 TiB of NVMe (vendor-run joint test). Note 5,000 ÷ 600 ≈ 8x, not the headline 10x; NAND Research noted that WEKA’s 10x claims lack a reproducible methodology.`,
        `<strong>No peer-reviewed number:</strong> WEKA did not enter MLPerf Storage v3.0, the first round with a KV-cache workload.`,
        `<strong>The head start is eroding:</strong> NVIDIA’s BlueField-4 STX (Mar 2026) makes the KV tier a standard slot that WEKA, Everpure, VAST and DDN can all fill.`,
      ]), ul([
        `<strong>宣称：</strong>在 OCI 上、以标准 vLLM 为基线，128K token 时 TTFT 最多快 20 倍${cl('vendor')}。`,
        `<strong>联合测试（2026 年 6 月）：</strong>9 个节点、72 块 H100、100K token 上下文——约 2M tokens/s 对比纯 DRAM 不到 200K，约 5,000 对比 600 个并发用户，缓存从 8.64 TiB DRAM 扩大到 287 TiB NVMe（厂商主导的联合测试）。注意 5,000 ÷ 600 ≈ 8 倍，而非宣传的 10 倍；NAND Research 指出 WEKA 的 10 倍宣称缺乏可复现的方法。`,
        `<strong>没有经同行评审的数字：</strong>WEKA 未参加首次包含 KV 缓存负载的 MLPerf Storage v3.0。`,
        `<strong>先发优势正在消退：</strong>NVIDIA 的 BlueField-4 STX（2026 年 3 月）把 KV 层变成了 WEKA、Everpure、VAST 和 DDN 都能填的标准插槽。`,
      ]));

    const t4 = Charts.bar({
      title: { en: 'WEKA capital raised per round (US$M) — company-stated unless marked', zh: 'WEKA 各轮融资额（US$M）——除标注外均为公司自述' },
      categories: [{ en: 'Pre-C 2013–18\n(derived)', zh: 'C 轮前 2013–18\n（推算）' }, { en: 'C · May 2019', zh: 'C 轮 · 2019.5' }, { en: 'Jan 2022\n(label disputed)', zh: '2022.1\n（轮次说法不一）' }, { en: 'D · Nov 2022\n(US$0.75B, press)', zh: 'D 轮 · 2022.11\n（US$0.75B，媒体）' }, { en: 'E · May 2024\n(at US$1.6B)', zh: 'E 轮 · 2024.5\n（估值 US$1.6B）' }],
      series: [{ name: 'WEKA', values: [35, 31.7, 73, 135, 140], color: COL.weka }],
      fmt: v => Fmt.num(v, v % 1 ? 1 : 0), max: 150, height: 250, unit: 'US$M',
    }) +
      UI.src({ en: 'Data: data/ch43_funding.csv (as of 2026-11-01). Pre-C amount derived from WEKA’s stated US$66.7M total after the Series C. Series D valuation reported by Calcalist, not disclosed by WEKA. Series E combined primary and secondary (company-stated); the often-cited US$100M / US$40M split is not in WEKA’s release.', zh: '数据：data/ch43_funding.csv（截至 2026-11-01）。C 轮前金额由 WEKA 公布的 C 轮后累计 US$66.7M 推算。D 轮估值为 Calcalist 报道，WEKA 未披露。E 轮包含一级和二级交易（公司自述）；常被引用的 US$100M / US$40M 拆分并不在 WEKA 的新闻稿中。' }) +
      TB(`<p><strong>Revenue.</strong> WEKA said it passed <strong>US$100M ARR in 2024</strong>, after more than doubling revenue three years running${cl('company')}; Globes later cited US$100–150M ARR${cl('estimate')}. No company-stated figure for 2025 or 2026 was found. At the Series E, US$1.6B on ~US$100M ARR was ≈ <strong>16x</strong>; VAST’s valuation is now ~19 times WEKA’s.</p>`,
        `<p><strong>收入。</strong>WEKA 称其 <strong>2024 年 ARR 突破 US$100M</strong>，此前连续三年收入翻倍以上${cl('company')}；Globes 后来引用的估计为 ARR US$100–150M${cl('estimate')}。未找到 2025 或 2026 年的公司自述数字。E 轮时，US$1.6B 对应约 US$100M ARR，约为 <strong>16 倍</strong>；如今 VAST 的估值约为 WEKA 的 19 倍。</p>`) +
      UI.timeline([
        { date: { en: 'May 2024', zh: '2024 年 5 月' }, title: { en: 'Series E: US$140M at US$1.6B', zh: 'E 轮：US$140M，估值 US$1.6B' }, text: { en: 'Valor led; NVIDIA, Atreides, Generation, Qualcomm Ventures and Hitachi Ventures joined. No priced round since.', zh: 'Valor 领投；NVIDIA、Atreides、Generation、Qualcomm Ventures 和 Hitachi Ventures 跟投。此后再无定价融资。' } },
        { date: { en: 'Dec 2024 – Apr 2025', zh: '2024 年 12 月 – 2025 年 4 月' }, title: { en: 'Leadership turnover', zh: '管理层更替' }, text: { en: 'President, CFO and CRO depart; the replacement CFO leaves after four months; new CRO and CPO in April 2025.', zh: '总裁、CFO 和 CRO 离职；继任 CFO 四个月后离开；2025 年 4 月新任 CRO 和 CPO。' } },
        { date: { en: 'Jan 2025', zh: '2025 年 1 月' }, title: { en: 'Tops all five SPECstorage Solution 2020 workloads', zh: '包揽 SPECstorage Solution 2020 全部五项第一' }, text: { en: 'On HPE Alletra 4110 servers. FlashBlade//EXA displaced that configuration at the top of SPECstorage AI_IMAGE in 2026.', zh: '运行在 HPE Alletra 4110 服务器上。2026 年 FlashBlade//EXA 在 SPECstorage AI_IMAGE 中取代了该配置的榜首位置。' } },
        { date: { en: 'Nov 2025', zh: '2025 年 11 月' }, title: { en: 'AMG GA on OCI · HPE announces end of resale', zh: 'AMG 在 OCI 正式商用 · HPE 宣布停止转售' }, text: { en: 'HPE told partners it would stop selling WEKA (with Qumulo and Scality) to push its own Alletra MP; quoting ended 31 Jan 2026.', zh: 'HPE 通知合作伙伴将停止销售 WEKA（以及 Qumulo、Scality），以主推自家 Alletra MP；报价于 2026 年 1 月 31 日截止。' } },
        { date: { en: 'Mar 2026', zh: '2026 年 3 月' }, title: { en: 'HPE resale ends (orders refused from 3 Mar)', zh: 'HPE 转售终止（3 月 3 日起不再接单）' }, text: { en: 'HPE resellers can still sell WEKA on standard HPE servers; WEKA said only the transaction route changed.', zh: 'HPE 经销商仍可在标准 HPE 服务器上销售 WEKA；WEKA 表示变化的只是交易路径。' } },
        { date: { en: 'Jul 2026', zh: '2026 年 7 月' }, title: { en: 'NeuralMesh 6 and WEKApod 3 announced', zh: '发布 NeuralMesh 6 和 WEKApod 3' } },
        { date: { en: 'Sep 2026', zh: '2026 年 9 月' }, title: { en: 'Absent from MLPerf Storage v3.0', zh: '缺席 MLPerf Storage v3.0' }, text: { en: 'WEKA entered v0.5 (2023) and v1.0 (2024), then skipped v2.0 and v3.0 — no peer-reviewed results from 2025 or 2026.', zh: 'WEKA 参加了 v0.5（2023）和 v1.0（2024），随后缺席 v2.0 和 v3.0——2025 和 2026 年没有经同行评审的成绩。' } },
      ]);

    const t5 = prosCons({ en: 'Why it wins', zh: '为何能赢' }, [ul([
      'Solved GPU starvation early: flash plus kernel bypass made it the default “fast file system that isn’t Lustre”.',
      'Software-only suits neocloud economics: converged mode turns flash the neocloud already owns into a file system.',
      'Portability is real: the same code on-premises and natively in four clouds — it follows labs wherever GPUs are free.',
      'Sharded metadata handles small files that hit a metadata-server ceiling elsewhere.',
      'Productised KV cache first, months before NVIDIA standardised the tier.',
    ]), ul([
      '很早解决了 GPU“饥饿”：闪存加内核旁路使它成为默认的“不是 Lustre 的快速文件系统”。',
      '纯软件契合新兴 GPU 云的经济模型：融合模式把对方已拥有的闪存变成文件系统。',
      '可移植性是真的：同一套代码可在本地和四大公有云原生运行——实验室的 GPU 在哪里，它就跟到哪里。',
      '分片元数据能处理在其他系统中会撞上元数据服务器上限的小文件。',
      '最早把 KV 缓存做成产品，比 NVIDIA 将该层级标准化早了数月。',
    ])], { en: 'Risks', zh: '风险' }, [ul([
      '<strong>Scale and capital asymmetry:</strong> VAST’s company-stated CARR is several times WEKA’s ARR; a flat mark complicates retention and any IPO.',
      '<strong>One demand cycle:</strong> customers cluster in GPU clouds and AI labs whose spend follows NVIDIA cycles.',
      '<strong>NVIDIA gives and takes:</strong> investor and certifier, but STX turns the KV tier into a slot anyone can fill.',
      '<strong>Support burden:</strong> many servers, NICs, kernels and four clouds — and partners can defect, as HPE showed.',
      '<strong>Benchmark posture:</strong> inference claims now rest on vendor-run tests.',
    ]), ul([
      '<strong>规模与资本不对称：</strong>VAST 公司自述的 CARR 是 WEKA ARR 的数倍；估值持平给人才保留和 IPO 都带来麻烦。',
      '<strong>单一需求周期：</strong>客户集中在 GPU 云和 AI 实验室，其支出随 NVIDIA 周期波动。',
      '<strong>NVIDIA 既给予也收回：</strong>它是投资方和认证方，但 STX 把 KV 层变成了谁都能填的插槽。',
      '<strong>支持负担：</strong>众多服务器、网卡、内核和四大云——而且合作伙伴可能倒戈，HPE 就是例子。',
      '<strong>基准测试姿态：</strong>其推理声明如今只靠厂商自测支撑。',
    ])]) + TB(
      `<p><strong>Steelman WEKA:</strong> it is the only one of the three that follows a customer anywhere — into GPU servers, four clouds, customer-chosen hardware and, next, onto DPUs. <strong>Where EXA’s trade is better:</strong> no client agent, metadata on Everpure hardware with mature Purity software, independent data-node scaling, and peer-reviewed MLPerf v3.0 numbers in the very workloads WEKA skipped. EXA trails on cloud reach, converged deployment and KV-cache track record.</p>`,
      `<p><strong>WEKA 的最强论证：</strong>三家中只有它能跟着客户去任何地方——进入 GPU 服务器、四大云、客户自选硬件，下一步还有 DPU。<strong>EXA 的取舍更优之处：</strong>无需客户端代理，元数据运行在 Everpure 硬件和成熟的 Purity 软件上，数据节点可独立扩展，并在 WEKA 缺席的那些负载上拥有经同行评审的 MLPerf v3.0 成绩。EXA 在云覆盖、融合部署和 KV 缓存的实战记录上落后。</p>`);

    return [
      { label: { en: 'How NeuralMesh works', zh: 'NeuralMesh 如何工作' }, html: t1, mount: (p) => UI.walkthrough(p.querySelector(`#${SID}-wt-weka`), {
        title: { en: 'Walk through a WEKA I/O', zh: '逐步看懂一次 WEKA I/O' }, svg: wekaSvg, modes: wekaModes,
        note: { en: 'Simplified from atlas Ch 43: WEKA does not publish the exact internal hop order. The CPU budget is an illustrative order of magnitude, not a WEKA measurement.', zh: '据图谱第 43 章简化：WEKA 未公布确切的内部跳转顺序。CPU 预算仅为示意数量级，并非 WEKA 实测。' } }) },
      { label: { en: 'Deploy anywhere', zh: '随处部署' }, html: t2 },
      { label: { en: 'KV cache (AMG)', zh: 'KV 缓存（AMG）' }, html: t3 },
      { label: { en: 'Money & channel', zh: '资金与渠道' }, html: t4 },
      { label: { en: 'Wins · risks', zh: '优势 · 风险' }, html: t5 },
    ];
  }

  function wekaHTML() {
    return TB(
      `<p>WEKA sells <strong>software, not boxes</strong>: a parallel, shared-nothing file system for NVMe flash. It was WekaFS, became <strong>NeuralMesh</strong> in June 2025 (NeuralMesh 6 announced July 2026), and runs on commodity servers, inside GPU servers, or natively in AWS, Azure, Google Cloud and OCI. Where VAST sells shared-everything plus data reduction and DDN sells Lustre heritage, WEKA sells <strong>portability and latency</strong>. Founded in Israel in 2013, it is now based in Campbell, California.</p>`,
      `<p>WEKA 卖的是<strong>软件，不是硬件盒子</strong>：一套面向 NVMe 闪存的并行、无共享文件系统。它原名 WekaFS，2025 年 6 月更名为 <strong>NeuralMesh</strong>（NeuralMesh 6 于 2026 年 7 月发布），可运行在通用服务器上、GPU 服务器内部，或原生运行于 AWS、Azure、Google Cloud 和 OCI。VAST 卖的是全共享加数据缩减，DDN 卖的是 Lustre 传承，WEKA 卖的则是<strong>可移植性和低延迟</strong>。公司 2013 年创立于以色列，现总部位于加州 Campbell。</p>`) +
      stats(COL.weka, [
        { v: 'US$1.6B', l: { en: 'Last priced valuation', zh: '最近定价估值' }, s: { en: 'Series E (US$140M), May 2024', zh: 'E 轮（US$140M），2024 年 5 月' }, c: 'company' },
        { v: '>US$100M', l: { en: 'ARR', zh: 'ARR' }, s: { en: 'passed during 2024', zh: '2024 年内突破' }, c: 'company' },
        { v: '≈US$415M', l: { en: 'Total raised', zh: '累计融资' }, s: { en: 'sum of rounds; matches PitchBook', zh: '各轮之和；与 PitchBook 一致' }, c: 'estimate' },
        { v: '2025-11-18', l: { en: 'AMG commercially available', zh: 'AMG 正式商用' }, s: { en: 'KV-cache tier; OCI launch partner', zh: 'KV 缓存层；OCI 首发合作伙伴' } },
      ]) +
      `<div id="${SID}-tabs-weka"></div>` +
      UI.callout('why',
        `<p>For Everpure, WEKA is the cleanest <strong>“software-anywhere” foil</strong> to FlashBlade//EXA: a proprietary client versus standard pNFS, any hardware versus DirectFlash, and a KV-cache head start versus PureKVA (availability announced for Oct 2026). Cloud losses are structural, because EXA has no cloud SKU; converged losses come down to capex optics, which a TCO that counts the CPU tax and failure-domain coupling can counter.</p>`,
        `<p>对 Everpure 而言，WEKA 是与 FlashBlade//EXA 对照最鲜明的<strong>“软件随处运行”型对手</strong>：专有客户端对标准 pNFS、任意硬件对 DirectFlash、KV 缓存先发优势对 PureKVA（宣布 2026 年 10 月可用）。在云上丢单是结构性的，因为 EXA 没有云 SKU；在融合模式上丢单则是资本开支观感问题，可以用计入 CPU 开销和故障域耦合的 TCO 来反驳。</p>`);
  }

/*__PART4__*/
})();
