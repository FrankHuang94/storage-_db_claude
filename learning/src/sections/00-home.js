/* Section: Home — orientation, the industry on one picture, ten numbers, learning path. Sources: Ch 0.2, 40, 58. */
(function () {
  const SID = 'home';

  const chainSvg = Svg.wrap(660, 340,
    Svg.text(330, 16, { en: 'Where the money and the technology sit (simplified)', zh: '资金与技术分布在哪里（简化示意）' }, 'title', 'middle') +
    Svg.box('h-nand', 10, 50, 140, 70, { en: 'NAND makers', zh: 'NAND 厂商' }, { kind: 'media', sub: { en: 'Samsung, Kioxia…', zh: '三星、铠侠…' } }) +
    Svg.box('h-dev', 180, 50, 140, 70, { en: 'Drives / modules', zh: '硬盘 / 闪存模块' }, { kind: 'media', sub: { en: 'SSDs · DirectFlash', zh: 'SSD · DirectFlash' } }) +
    Svg.box('h-sys', 350, 40, 150, 90, { en: 'Storage systems\n& software', zh: '存储系统\n与软件' }, { kind: 'compute', sub: { en: 'Everpure, Dell, VAST…', zh: 'Everpure、Dell、VAST…' } }) +
    Svg.box('h-buy', 530, 50, 120, 70, { en: 'Buyers', zh: '买方' }, { kind: 'client', sub: { en: 'enterprise · cloud', zh: '企业 · 云' } }) +
    Svg.edge('h-e1', [[150, 85], [180, 85]]) + Svg.edge('h-e2', [[320, 85], [350, 85]]) + Svg.edge('h-e3', [[500, 85], [530, 85]]) +
    Svg.box('h-nv', 350, 175, 150, 56, { en: 'NVIDIA', zh: 'NVIDIA' }, { kind: 'net', sub: { en: 'designs · certification', zh: '参考设计 · 认证' } }) +
    Svg.edge('h-e4', [[425, 175], [425, 130]], { label: { en: 'kingmaker', zh: '“造王者”' }, lx: 470, ly: 152 }) +
    Svg.box('h-ent', 520, 150, 130, 44, { en: 'Enterprises', zh: '企业' }, { kind: 'client' }) +
    Svg.box('h-neo', 520, 202, 130, 44, { en: 'Neoclouds', zh: '新兴 GPU 云' }, { kind: 'client' }) +
    Svg.box('h-hyp', 520, 254, 130, 44, { en: 'Hyperscalers', zh: '超大规模云' }, { kind: 'client' }) +
    Svg.edge('h-e5', [[590, 120], [590, 150]], { arrow: false }) +
    Svg.text(20, 170, { en: 'Value moves up the stack:\nraw NAND is a commodity;\nsoftware, data services and\nconsumption models carry\nthe margin.', zh: '价值沿栈向上移动：\n原始 NAND 是大宗商品；\n软件、数据服务与\n消费模式承载利润。' }, 'note', 'start', 17) +
    Svg.text(20, 326, { en: 'Hyperscalers mostly build their own systems — but buy NAND and sometimes license IP (e.g., DirectFlash).', zh: '超大规模云厂商多自建系统——但会采购 NAND，有时也授权引入 IP（如 DirectFlash）。' }, 'elabel', 'start')
  );

  const numbers = [
    [T('FY27 revenue guidance', 'FY27 收入指引'), T('US$5.20–5.21B (~+42%)', 'US$5.20–5.21B（约 +42%）'), T('Raised three times from US$4.3–4.4B (Feb 2026); latest 18 Nov 2026', '自 2026 年 2 月的 US$4.3–4.4B 三次上调；最近一次为 2026-11-18')],
    [T('Subscription ARR / RPO', '订阅 ARR / RPO'), 'US$2.2B / US$4.2B', T('Q3 FY27 — the recurring base and backlog', 'Q3 FY27——经常性收入基础与在手订单')],
    [T('External storage share', '外置存储份额'), T('8.8%, #4 (Dell 23.9%)', '8.8%，第 4（Dell 23.9%）'), T('IDC, 3Q26, branded arrays only; 7.9% a year earlier', 'IDC，2026 年第三季度，仅品牌阵列；一年前为 7.9%')],
    [T('Non-GAAP gross margin', '非 GAAP 毛利率'), T('product 67.3% vs subscription 72.6%', '产品 67.3%，订阅 72.6%'), T('Q3 FY27 — core product margin is run near the bottom of a 65–70% range', 'Q3 FY27——核心产品毛利率有意维持在 65–70% 区间低端')],
    [T('Largest DirectFlash module vs largest shipping SSD', '最大 DirectFlash 模块 vs 最大在售 SSD'), '300 TB vs 245.76 TB', T('FY26 10-K says the 300 TB DFM was released in 2025; supported arrays not listed', 'FY26 10-K 称 300 TB DFM 已于 2025 年发布；支持的阵列未列出')],
    [T('Hyperscale volume', '超大规模出货量'), T('> 2 EB in FY26', 'FY26 超过 2 EB'), T('First customer Meta; second (unnamed) win Aug 2026, shipments from about mid-2027', '首家客户 Meta；第二家（未具名）2026 年 8 月签约，预计 2027 年年中前后开始出货')],
    [T('FlashBlade//EXA checkpoint write (MLPerf Storage v3.0)', 'FlashBlade//EXA 检查点写入（MLPerf Storage v3.0）'), '877.5 GiB/s', T('Peer-reviewed; VAST, WEKA, DDN did not enter', '经同行评审；VAST、WEKA、DDN 未参加')],
    [T('Enterprise SSD ÷ nearline HDD, $/TB', '企业级 SSD ÷ 近线 HDD，每 TB 价格'), '~18.6×', T('Aug 2026, one vendor index; other readings up to ~23×. SSD prices have since started to ease', '2026 年 8 月，单一厂商指数；其他口径高至约 23×。此后 SSD 价格开始回落')],
    [T('VAST valuation vs committed ARR', 'VAST 估值 vs 承诺 ARR'), T('US$30B vs > US$500M', 'US$30B vs 超过 US$500M'), T('Both company-stated. The “>US$10B” of 2026 customer commitments includes partner hardware: not ARR', '均为公司自述。2026 年“超过 US$10B”的客户承诺包含合作伙伴硬件，不是 ARR')],
    [T('Storage share of AI infrastructure spend', '存储占 AI 基础设施支出的比例'), '2.4%', T('IDC, 1Q26 — small, but it gates the GPUs', 'IDC，2026 年第一季度——占比小，但决定 GPU 能否吃饱')],
  ];

  Atlas.addSection({
    id: SID, order: 0, group: 'start', num: '0',
    kicker: { en: 'Start here', zh: '从这里开始' },
    title: { en: 'Storage, Everpure and its competitors — an interactive executive guide', zh: '存储、Everpure 与竞争对手——互动式高管指南' },
    navTitle: { en: 'Start here', zh: '从这里开始' },
    lede: { en: 'About two hours end to end — including time with the interactive tools — from “what is a storage array?” to “who wins which AI deal and why.” A 45-minute fast track is below. Everything is drawn from the Everpure Tech Atlas (public information as of 2026-12-23).', zh: '全程约两小时（含互动工具的使用时间），从“什么是存储阵列？”讲到“谁会赢下哪类 AI 订单、为什么”。下方另有 45 分钟快速路线。所有内容均取自《Everpure 技术图谱》（截至 2026-12-23 的公开信息）。' },
    minutes: 5, chapters: [0.2, 58],
    subs: [
      { id: 'how', title: { en: 'How to use this guide', zh: '如何使用本指南' } },
      { id: 'map', title: { en: 'The industry in one picture', zh: '一张图看懂行业' } },
      { id: 'numbers', title: { en: 'Ten numbers to remember', zh: '值得记住的十个数字' } },
      { id: 'path', title: { en: 'Your learning path', zh: '学习路径' } },
    ],
    render(root) {
      const path = Atlas.sections.filter(s => s.id !== SID).map(s =>
        `<a href="#${s.id}"><div class="n">${T('Part', '第')} ${s.num}${T('', ' 部分')} · ${T(s.minutes + ' min', '约 ' + s.minutes + ' 分钟')}</div><div class="t">${TX(s.navTitle || s.title)}</div><div class="d">${TX(s.lede || '')}</div></a>`).join('');
      root.innerHTML =
        UI.sub(SID, 'how', { en: 'How to use this guide', zh: '如何使用本指南' },
          TB(`<p>Read the parts in order, or jump to what you need. Each part starts in plain English, then lets you <em>play</em> with the idea:</p>`,
            `<p>可以按顺序阅读，也可以直接跳到需要的部分。每一部分先用通俗语言讲清楚，再让你<em>动手</em>体验：</p>`) +
          `<div class="grid c2">` +
          `<div class="card"><strong>${T('▶ Architecture walkthroughs', '▶ 架构分步演示')}</strong><br>${T('Step through how a write or read flows through each design, then press a red button to fail a part and watch how the system copes.', '逐步观察一次写入或读取如何流经每种架构，再按红色按钮让某个部件“故障”，看系统如何应对。')}</div>` +
          `<div class="card"><strong>${T('∑ Explainable calculators', '∑ 可解释的计算器')}</strong><br>${T('Move sliders (model size, data reduction, GPU count…) and read the arithmetic in plain words underneath.', '拖动滑块（模型规模、数据缩减率、GPU 数量……），下方会用通俗语言写出计算过程。')}</div>` +
          `<div class="card"><strong>${T('⊞ Competitor explorer', '⊞ 竞争对手探索器')}</strong><br>${T('Filter comparison matrices, focus on one vendor, click any cell for the reasoning; pick a deal type to see who tends to win.', '筛选对比矩阵、聚焦单个厂商、点击任一单元格看理由；选择一种交易类型，看谁更可能赢。')}</div>` +
          `<div class="card"><strong>${T('Aa Language & glossary', 'Aa 语言与术语')}</strong><br>${T('Switch EN / 中文 at the top right at any time. Dotted-underlined terms show a definition when you hover or tap.', '随时在右上角切换 EN / 中文。带虚线下划线的术语，悬停或点按即可看到定义。')}</div>` +
          `</div>` +
          UI.callout('caution', `<p>Figures for private companies (VAST, WEKA, DDN) are labelled <em>company-stated</em>, <em>reported by press</em> or <em>estimate</em>. Charts marked <em>illustrative</em> are simple models from the atlas, not vendor data. The English atlas is the authoritative source.</p>`,
            `<p>私营公司（VAST、WEKA、DDN）的数据均标注为<em>公司自述</em>、<em>媒体报道</em>或<em>估算</em>。标注<em>示意</em>的图表是图谱中的简化模型，并非厂商数据。英文版图谱为权威来源。</p>`)) +
        UI.sub(SID, 'map', { en: 'The industry in one picture', zh: '一张图看懂行业' },
          TB(`<p>Storage is the layer that keeps data safe and serves it to applications and GPUs. A storage company like Everpure buys flash chips (NAND), builds them into systems with its own software, and sells to enterprises, GPU clouds and — increasingly — hyperscalers. NVIDIA, which does not sell storage, shapes AI storage deals through its reference designs and certifications.</p>`,
            `<p>存储这一层负责保护数据，并把数据供给应用和 GPU。像 Everpure 这样的存储公司采购闪存芯片（NAND），用自研软件做成系统，卖给企业、GPU 云，以及越来越多的超大规模云厂商。NVIDIA 本身不卖存储，却通过参考设计和认证左右 AI 存储订单。</p>`) +
          UI.figure(chainSvg, { en: 'Figure 0.1 — The storage value chain. Everpure is unusual in reaching down into flash-module design (DirectFlash) while also selling software and subscriptions.', zh: '图 0.1 — 存储价值链。Everpure 的特别之处在于：既向下深入闪存模块设计（DirectFlash），又向上销售软件与订阅。' }) +
          UI.callout('takeaway', `<p>Three forces shape the market in 2026: <strong>AI</strong> (GPUs must be fed and their state saved), <strong>the NAND cycle</strong> (flash prices rose sharply in 2025–26; whether they fall in 2027 is now contested) and <strong>consumption models</strong> (storage bought as a subscription). Everything in this guide connects back to one of them.</p>`,
            `<p>2026 年塑造市场的三股力量：<strong>AI</strong>（GPU 必须“吃饱”，其状态必须保存）、<strong>NAND 周期</strong>（2025–26 年闪存价格大涨；2027 年是否回落，各方看法不一）和<strong>消费模式</strong>（以订阅方式购买存储）。本指南的每一部分都与其中之一相关。</p>`)) +
        UI.sub(SID, 'numbers', { en: 'Ten numbers to remember', zh: '值得记住的十个数字' },
          UI.table([{ en: 'Metric', zh: '指标' }, { en: 'Value', zh: '数值' }, { en: 'Context', zh: '背景' }], numbers) +
          UI.src({ en: 'Sources: atlas Ch 0.2 “If you only remember 10 numbers” (Everpure filings/releases, IDC via StorageReview and IT-Online, HPCwire, Blocks & Files, CNBC, Futurum). Say each number with its date.', zh: '来源：图谱第 0.2 章“如果只记 10 个数字”（Everpure 财报/公告、IDC（经 StorageReview 与 IT-Online）、HPCwire、Blocks & Files、CNBC、Futurum）。引用每个数字时请带上日期。' })) +
        UI.sub(SID, 'path', { en: 'Your learning path', zh: '学习路径' },
          TB('<p>About two hours in total. Parts 1–3 build the vocabulary; 4–5 apply it to Everpure; 6–7 add the AI context; 8–9 cover competitors; Part 10 is the one-page summary you can review before meetings.</p><p><strong>45-minute fast track:</strong> Part 2 (dual-controller and DASE walkthroughs) → Part 4 (DirectFlash and FlashBlade//EXA) → Part 8 (VAST, WEKA, DDN) → Part 9 (the head-to-head explorer) → Part 10.</p>',
            '<p>总计约两小时。第 1–3 部分建立基本概念；第 4–5 部分应用于 Everpure；第 6–7 部分补充 AI 背景；第 8–9 部分讲竞争对手；第 10 部分是会前可快速回顾的一页纸总结。</p><p><strong>45 分钟快速路线：</strong>第 2 部分（双控制器与 DASE 分步演示）→ 第 4 部分（DirectFlash 与 FlashBlade//EXA）→ 第 8 部分（VAST、WEKA、DDN）→ 第 9 部分（正面对比探索器）→ 第 10 部分。</p>') +
          `<div class="pathgrid">${path}</div>`);
    },
  });
})();
