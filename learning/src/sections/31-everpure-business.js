/* Section: Everpure platform & business — Evergreen and consumption models, the platform stack,
   the hyperscaler licensing business, and the financial snapshot through a tech lens.
   Sources: atlas Ch 22, 23, 28, 29 (+ Chinese translation); data/ch25_revenue.csv, data/ch29_revenue_mix.csv,
   data/ch29_arr.csv, data/ch23_cashflow.csv. All margins non-GAAP unless marked GAAP. */
(function () {
  const SID = 'epbiz';
  const P = (id) => `${SID}-${id}`;

  Atlas.addTerms({
    epbiz_staas: { name: { en: 'Storage-as-a-service (STaaS)', zh: '存储即服务（STaaS）' }, def: { en: 'Vendor-owned storage billed on consumption against SLAs. The vendor carries refresh, idle-capacity and data-reduction risk; the customer pays a usage-tracking fee, usually above a minimum commitment.', zh: '由厂商拥有硬件、按消费量并依据 SLA 计费的存储。厂商承担更新换代、闲置容量和数据缩减风险；客户支付随用量变化的费用，通常设有最低承诺量。' } },
    epbiz_ratable: { name: { en: 'Ratable recognition', zh: '按期确认（ratable）' }, def: { en: 'Revenue spread evenly over the service period instead of booked when hardware ships. Subscriptions and STaaS are ratable; array sales are mostly recognised upfront.', zh: '收入在服务期内平均确认，而不是在硬件发货时一次性确认。订阅和 STaaS 按期确认；阵列销售主要一次性确认。' } },
    epbiz_arr: { name: { en: 'Subscription ARR', zh: '订阅 ARR' }, def: { en: 'Everpure’s definition: annualised contract value of active subscriptions at quarter-end, plus that quarter’s on-demand revenue × 4.', zh: 'Everpure 的定义：季末有效订阅的年化合同价值，加上该季度按需（on-demand）收入 × 4。' } },
    epbiz_rpo: { name: { en: 'RPO (remaining performance obligations)', zh: 'RPO（剩余履约义务）' }, def: { en: 'Contracted revenue not yet recognised: undelivered product plus the unexpired years of multi-year subscriptions. It is not all subscription.', zh: '已签约但尚未确认的收入：包括尚未交付的产品，以及多年期订阅中尚未到期的年份。它并不全是订阅。' } },
    epbiz_tcv: { name: { en: 'TCV (total contract value)', zh: 'TCV（合同总价值）' }, def: { en: 'The full-term value of contracts signed in a period — a leading indicator for ratable revenue that has not been recognised yet.', zh: '某一期间所签合同在整个合同期内的总价值——是尚未确认的按期收入的先行指标。' } },
    epbiz_ndr: { name: { en: 'Net dollar retention (NDR)', zh: '净美元留存率（NDR）' }, def: { en: 'What last year’s subscribers pay this year as a % of what they paid last year. Everpure’s subscription NDR was 113% in FY26 (117% in FY25): a cohort paying $100 paid $113 the next year.', zh: '去年的订阅客户今年支付的金额占其去年支付金额的比例。Everpure FY26 订阅净美元留存率为 113%（FY25 为 117%）：某客户群第一年支付 $100，第二年支付 $113。' } },
    epbiz_ndu: { name: { en: 'Non-disruptive upgrade (NDU)', zh: '不停机升级（NDU）' }, def: { en: 'Replacing controllers or media while applications keep running and without migrating data — possible because Purity controllers hold no unique state.', zh: '在应用持续运行、无需迁移数据的情况下更换控制器或介质——之所以可行，是因为 Purity 控制器不保存独有状态。' } },
    epbiz_preset: { name: { en: 'Fusion preset', zh: 'Fusion 预设（preset）' }, def: { en: 'A fleet-wide template of performance limits, snapshot and replication policy, and tags — much like a Kubernetes storage class. Automation built on presets outlives any hardware refresh.', zh: '覆盖整个设备群的模板，包含性能上限、快照与复制策略以及标签——很像 Kubernetes 的存储类（storage class）。基于预设构建的自动化比任何一次硬件更新都更持久。' } },
    epbiz_dfm: { name: { en: 'DirectFlash Module (DFM)', zh: 'DirectFlash 模块（DFM）' }, def: { en: 'Everpure’s own flash module: raw NAND without a per-drive SSD controller ASIC or FTL DRAM. Purity manages the flash globally across all modules.', zh: 'Everpure 自研的闪存模块：裸 NAND，不含每块盘的 SSD 控制器 ASIC 和 FTL DRAM；由 Purity 在所有模块之间全局管理闪存。' } },
    epbiz_designwin: { name: { en: 'Design win', zh: '设计导入（design win）' }, def: { en: 'A customer selecting a supplier’s technology for its platform. Revenue follows only as the customer actually deploys volume.', zh: '客户选定某供应商的技术用于其平台。只有当客户实际部署出货量后，收入才会随之产生。' } },
    epbiz_nongaap: { name: { en: 'Non-GAAP gross margin', zh: '非 GAAP 毛利率' }, def: { en: 'Gross margin as adjusted by the company, excluding some items GAAP includes. Margins in this section are non-GAAP unless marked GAAP (e.g., Q3 FY27: 69.2% non-GAAP vs 68.0% GAAP).', zh: '公司调整后的毛利率，剔除了 GAAP 口径包含的部分项目。本节毛利率除标明 GAAP 者外均为非 GAAP（例如 Q3 FY27：非 GAAP 69.2%，GAAP 68.0%）。' } },
  });

  // ================================================================ 1. Evergreen & consumption models
  /** Atlas Ch 23 illustrative five-year model, generalised: demand +20%/yr; owner sizes the first buy for the year
      before its top-up (rounded up to 0.1x starting capacity, as the atlas buys 1.5 PB for 1.44 PB); later purchases
      15%/yr cheaper; support from the year after each purchase; STaaS bills actual usage; payments at start of year. */
  function buyVsSubscribe(v) {
    const C = v.cap, p0 = v.price, m = v.maint / 100, s = v.rate, r = v.disc / 100, R = +v.refresh;
    const step = 0.1 * C;
    const dem = [0, 1, 2, 3, 4].map(i => C * Math.pow(1.2, i));
    const up = x => Math.max(0, Math.ceil(x / step - 1e-6)) * step;
    const topYear = R >= 2 && R <= 5 ? R : 0;
    const initTB = up(topYear ? dem[topYear - 2] : dem[4]);
    const topTB = topYear ? up(dem[4] - initTB) : 0;
    const pTop = topYear ? p0 * Math.pow(0.85, topYear - 1) : 0;
    const buy = [], sub = [];
    let installed = 0;
    for (let t = 1; t <= 5; t++) {
      const purchase = (t === 1 ? initTB * p0 : 0) + (t === topYear ? topTB * pTop : 0);
      buy.push(purchase + m * installed);
      installed += purchase;
      sub.push(dem[t - 1] * s * 12);
    }
    const sum = a => a.reduce((x, y) => x + y, 0);
    const pv = a => a.reduce((acc, cf, i) => acc + cf / Math.pow(1 + r, i), 0);
    return { dem, initTB, topTB, pTop, topYear, buy, sub, sumB: sum(buy), sumS: sum(sub), pvB: pv(buy), pvS: pv(sub), idle: (initTB - dem[0]) / initTB };
  }

  const FORMULA = 'style="font-family:var(--mono);font-size:12.5px;white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:6px 8px;margin:6px 0;overflow-x:auto"';
  const yearCats = [1, 2, 3, 4, 5].map(i => ({ en: 'Year ' + i, zh: '第 ' + i + ' 年' }));
  const kfmt = v => '$' + Fmt.num(v / 1000, 0) + 'K';

  const calcCfg = {
    title: { en: 'Buy vs subscribe — 5-year cash flow (illustrative)', zh: '购买还是订阅——5 年现金流（示意）' },
    inputs: [
      { id: 'cap', label: { en: 'Capacity used in year 1', zh: '第 1 年使用容量' }, min: 200, max: 5000, step: 100, value: 1000, unit: 'TB', fmt: v => Fmt.num(v, 0),
        help: { en: 'Effective TB; demand then grows 20% a year (Ch 23 assumption).', zh: '有效容量 TB；此后需求每年增长 20%（第 23 章假设）。' } },
      { id: 'price', label: { en: 'Purchase price', zh: '采购单价' }, min: 150, max: 800, step: 10, value: 400, unit: { en: 'per TB', zh: '每 TB' }, fmt: v => '$' + Fmt.num(v, 0),
        help: { en: 'Year-1 price per effective TB ($400K per PB in Ch 23); later buys are 15% a year cheaper.', zh: '第 1 年每有效 TB 价格（第 23 章为每 PB $400K）；之后的采购每年便宜 15%。' } },
      { id: 'maint', label: { en: 'Maintenance', zh: '维保费率' }, min: 5, max: 20, step: 1, value: 12, unit: { en: '% / yr', zh: '% / 年' }, fmt: v => Fmt.num(v, 0),
        help: { en: 'Annual support as a % of installed hardware cost, from the year after purchase.', zh: '每年支持费用占已装硬件成本的比例，自采购次年起计。' } },
      { id: 'rate', label: { en: 'STaaS price', zh: 'STaaS 价格' }, min: 6, max: 20, step: 0.5, value: 12, unit: { en: 'per TB-month', zh: '每 TB·月' }, fmt: v => '$' + Fmt.num(v, 1),
        help: { en: 'Ch 23 uses $144K per PB-year = $12 per TB-month on actual usage, refresh and support included.', zh: '第 23 章按实际用量收取 $144K per PB-year，即每 TB·月 $12，含更新换代和支持服务。' } },
      { id: 'disc', label: { en: 'Discount rate', zh: '折现率' }, min: 0, max: 15, step: 0.5, value: 8, unit: '%', fmt: v => Fmt.num(v, v % 1 ? 1 : 0),
        help: { en: 'Used for present value; payments at the start of each year.', zh: '用于计算现值；每年年初付款。' } },
      { id: 'refresh', label: { en: 'Owner’s top-up / refresh year', zh: '自购方追加 / 更新年份' }, value: 4,
        options: [
          { value: 2, label: { en: 'Year 2', zh: '第 2 年' } },
          { value: 3, label: { en: 'Year 3', zh: '第 3 年' } },
          { value: 4, label: { en: 'Year 4 (atlas case)', zh: '第 4 年（图谱情形）' } },
          { value: 5, label: { en: 'Year 5', zh: '第 5 年' } },
          { value: 6, label: { en: 'Never — buy year-5 capacity up front', zh: '不追加——一次买足第 5 年所需容量' } },
        ],
        help: { en: 'The first buy is sized for demand in the year before this one (rounded up); the top-up covers demand to year 5.', zh: '首次采购按该年前一年的需求配置（向上取整）；追加采购覆盖到第 5 年的需求。' } },
    ],
    presets: [
      { label: { en: 'Atlas Ch 23 base case', zh: '图谱第 23 章基准情形' }, values: { cap: 1000, price: 400, maint: 12, rate: 12, disc: 8, refresh: 4 } },
      { label: { en: 'STaaS at $10/TB-month', zh: 'STaaS 每 TB·月 $10' }, values: { cap: 1000, price: 400, maint: 12, rate: 10, disc: 8, refresh: 4 } },
      { label: { en: 'Buy year-5 capacity up front', zh: '一次买足第 5 年容量' }, values: { cap: 1000, price: 400, maint: 12, rate: 12, disc: 8, refresh: 6 } },
      { label: { en: 'Costly capital (12%)', zh: '资金成本高（12%）' }, values: { cap: 1000, price: 400, maint: 12, rate: 12, disc: 12, refresh: 4 } },
    ],
    compute(v) {
      const x = buyVsSubscribe(v);
      const n0 = q => Fmt.num(q, 0);
      const pct = Fmt.num(v.disc, v.disc % 1 ? 1 : 0);
      const gap = Math.abs(x.pvB - x.pvS), gapPct = gap / Math.max(x.pvB, x.pvS);
      const lowerEn = x.pvB < x.pvS ? 'buying' : 'subscribing', lowerZh = x.pvB < x.pvS ? '购买' : '订阅';
      const demTxt = x.dem.map(d => n0(d)).join(' → ');
      const topEn = x.topYear ? `Buy Y${x.topYear}: ${n0(x.topTB)} TB × $${n0(x.pTop)} = ${Fmt.usd(x.topTB * x.pTop)}` : 'No top-up: year-5 capacity bought in Y1';
      const topZh = x.topYear ? `购买 第 ${x.topYear} 年：${n0(x.topTB)} TB × $${n0(x.pTop)} = ${Fmt.usd(x.topTB * x.pTop)}` : '不追加：第 1 年一次买足第 5 年容量';
      const formulaEn = `Demand +20%/yr: ${demTxt} TB\n` +
        `Buy Y1: ${n0(x.initTB)} TB × $${n0(v.price)} = ${Fmt.usd(x.initTB * v.price)}\n` +
        `${topEn}\n` +
        `Support: ${n0(v.maint)}% × installed cost, from the next year\n` +
        `STaaS: usage × $${Fmt.num(v.rate, 1)} × 12 = ${Fmt.usd(x.sub[0])} (Y1) … ${Fmt.usd(x.sub[4])} (Y5)\n` +
        `PV = Σ cash(t) ÷ (1 + ${pct}%)^(t − 1), paid at start of year`;
      const formulaZh = `需求每年 +20%：${demTxt} TB\n` +
        `购买 第 1 年：${n0(x.initTB)} TB × $${n0(v.price)} = ${Fmt.usd(x.initTB * v.price)}\n` +
        `${topZh}\n` +
        `支持费：${n0(v.maint)}% × 已装硬件成本，自次年起计\n` +
        `STaaS：用量 × $${Fmt.num(v.rate, 1)} × 12 = ${Fmt.usd(x.sub[0])}（第 1 年）… ${Fmt.usd(x.sub[4])}（第 5 年）\n` +
        `现值 = Σ 第 t 年现金 ÷ (1 + ${pct}%)^(t − 1)，年初付款`;
      const gapEn = gapPct < 0.1
        ? `The present-value gap is only ${Fmt.usd(gap)} (${Fmt.pct(gapPct)}) — small enough that the negotiated STaaS rate or a different top-up year flips it.`
        : `Under these inputs ${lowerEn} has the lower present cost by ${Fmt.usd(gap)} (${Fmt.pct(gapPct)}) — before the omissions below.`;
      const gapZh = gapPct < 0.1
        ? `现值差距仅 ${Fmt.usd(gap)}（${Fmt.pct(gapPct)}）——谈判出的 STaaS 费率或不同的追加年份就足以使结论反转。`
        : `在这组输入下，${lowerZh}的现值成本低 ${Fmt.usd(gap)}（${Fmt.pct(gapPct)}）——但尚未考虑下文所列的遗漏项。`;
      return {
        outputs: [
          { label: { en: 'Buy: 5-year cash out', zh: '购买：5 年累计现金流出' }, value: Fmt.usd(x.sumB), sub: { en: 'Year 1: ' + Fmt.usd(x.buy[0]), zh: '第 1 年：' + Fmt.usd(x.buy[0]) } },
          { label: { en: `Buy: present value @ ${pct}%`, zh: `购买：现值（折现率 ${pct}%）` }, value: Fmt.usd(x.pvB), tone: 'accent' },
          { label: { en: 'Subscribe: 5-year cash out', zh: '订阅：5 年累计现金流出' }, value: Fmt.usd(x.sumS), sub: { en: 'Year 1: ' + Fmt.usd(x.sub[0]), zh: '第 1 年：' + Fmt.usd(x.sub[0]) } },
          { label: { en: `Subscribe: present value @ ${pct}%`, zh: `订阅：现值（折现率 ${pct}%）` }, value: Fmt.usd(x.pvS), tone: 'accent' },
        ],
        chart: Charts.bar({
          title: { en: 'Cash out per year — the timing is the point', zh: '每年现金流出——关键在于时点' },
          categories: yearCats, fmt: kfmt, height: 230,
          series: [
            { name: { en: 'Buy (capex + support)', zh: '购买（资本支出 + 支持费）' }, values: x.buy, color: 'var(--accent)' },
            { name: { en: 'Subscribe (STaaS)', zh: '订阅（STaaS）' }, values: x.sub, color: 'var(--accent-2)' },
          ],
        }),
        explain: TB(
          `<div class="formula">${formulaEn}</div>` +
          `<p>Buying costs ${Fmt.usd(x.sumB)} in cash (${Fmt.usd(x.pvB)} present value); subscribing costs ${Fmt.usd(x.sumS)} (${Fmt.usd(x.pvS)}). Year-1 cash: ${Fmt.usd(x.buy[0])} versus ${Fmt.usd(x.sub[0])}. The owner runs ${Fmt.pct(x.idle)} idle in year 1 (${n0(x.dem[0])} of ${n0(x.initTB)} TB used). ${gapEn}</p>` +
          `<p><strong>What this does not tell you: which is cheaper.</strong> The owner ends year 5 with five-year-old controllers due for a forklift refresh that the subscription already includes; residual value, power and tax are ignored; and the STaaS rate is the negotiated variable that decides the winner. For Everpure the buy path is mostly upfront product revenue, the subscribe path ratable — same customer, very different reported growth.</p>`,
          `<div class="formula">${formulaZh}</div>` +
          `<p>购买的现金总支出为 ${Fmt.usd(x.sumB)}（现值 ${Fmt.usd(x.pvB)}）；订阅为 ${Fmt.usd(x.sumS)}（现值 ${Fmt.usd(x.pvS)}）。第 1 年现金支出：${Fmt.usd(x.buy[0])} 对 ${Fmt.usd(x.sub[0])}。自购方第 1 年有 ${Fmt.pct(x.idle)} 的容量闲置（${n0(x.initTB)} TB 中仅用 ${n0(x.dem[0])} TB）。${gapZh}</p>` +
          `<p><strong>它不能告诉你的是：哪种方式更便宜。</strong>第 5 年末，自购方的控制器已使用五年，面临整机替换，而订阅已包含这笔成本；模型忽略了残值、电费和税；STaaS 费率才是决定胜负的谈判变量。对 Everpure 而言，购买路径主要是一次性确认的产品收入，订阅路径则按期确认——同一位客户，报告的增长却大不相同。</p>`),
      };
    },
  };

  const revTimingChart = Charts.bar({
    title: { en: 'Same $1.2M, three-year deal — revenue recognised per year ($M, illustrative, Ch 23)', zh: '同一笔 $1.2M 三年期交易——每年确认的收入（$M，示意，第 23 章）' },
    categories: [1, 2, 3].map(i => ({ en: 'Year ' + i, zh: '第 ' + i + ' 年' })), height: 210, max: 1.2,
    fmt: v => '$' + Fmt.num(v, 1) + 'M',
    series: [
      { name: { en: 'Sold as capex (product + support)', zh: '以资本支出方式出售（产品 + 支持）' }, values: [1.0, 0.1, 0.1], color: 'var(--accent)' },
      { name: { en: 'Sold as STaaS ($100K a quarter)', zh: '以 STaaS 方式出售（每季度 $100K）' }, values: [0.4, 0.4, 0.4], color: 'var(--accent-2)' },
    ],
  });

  function evergreenHTML() {
    return TB(
      `<p>Storage can be paid for four ways: buy it outright (capex), lease it, buy it and add an upgrade subscription, or rent it as a service where the vendor owns the hardware. Everpure’s <strong>Evergreen</strong> family covers the last two. Over five years the totals can look alike; what differs is <em>when cash moves, whose balance sheet holds the asset, and who carries refresh and idle-capacity risk</em>.</p>`,
      `<p>存储有四种付费方式：一次性购买（资本支出）、租赁、购买后再加升级订阅，或由厂商拥有硬件、以服务形式租用。Everpure 的 <strong>Evergreen</strong> 系列覆盖后两种。五年总额可能相差不大；真正不同的是<em>现金何时流出、资产记在谁的资产负债表上，以及由谁承担更新换代和闲置容量风险</em>。</p>`) +
      UI.table(
        [{ en: 'Tier', zh: '层级' }, { en: 'Who owns the hardware', zh: '硬件归属' }, { en: 'What the customer pays for', zh: '客户付费对象' }, { en: 'Refresh', zh: '更新换代' }, { en: 'Revenue for Everpure', zh: 'Everpure 的收入确认' }],
        [
          ['Evergreen//Forever', { en: 'Customer', zh: '客户' }, { en: 'Array purchase plus a recurring subscription', zh: '购买阵列，加经常性订阅' }, { en: 'Controller refresh tied to three-year renewals, subject to program terms', zh: '控制器更新与三年续约挂钩，受计划条款约束' }, { en: 'Product upfront; subscription ratable', zh: '产品收入一次性确认；订阅按期确认' }],
          ['Evergreen//Flex', { en: 'Customer', zh: '客户' }, { en: 'Capacity actually used, pooled across the fleet', zh: '实际使用的容量，可在设备群层面汇集' }, { en: 'As //Forever; capacity can move across the fleet', zh: '与 //Forever 相同；容量可在设备群内调配' }, { en: 'Product when the subscription starts; fees ratable', zh: '产品收入在订阅开始时确认；订阅费按期确认' }],
          [T('Evergreen//One <span class="pill accent">STaaS</span>', 'Evergreen//One <span class="pill accent">STaaS</span>'), 'Everpure', { en: 'A performance tier priced per unit of used capacity, with a minimum commit', zh: '按已用容量单位计价的性能层级，设有最低承诺量' }, { en: 'Everpure’s job, invisible to the customer', zh: '由 Everpure 负责，客户无感知' }, { en: 'Over time, on consumption: minimum commitment plus fees above it', zh: '按消费量在服务期内确认：最低承诺量加超出部分费用' }],
        ]) +
      UI.src({ en: 'Moving down the table shifts asset ownership, refresh risk and revenue timing from the customer to Everpure. Evergreen//One offers up to ten SLAs, including 99.9999% availability, a 25% capacity buffer, energy efficiency, zero planned downtime and zero data loss ' + UI.claim('company') + '. Source: atlas Ch 23 and Ch 28.', zh: '沿表格向下，资产所有权、更新换代风险和收入确认时点逐步从客户转移到 Everpure。Evergreen//One 提供最多十项 SLA，包括 99.9999% 可用性、25% 容量缓冲、能效、零计划停机和零数据丢失 ' + UI.claim('company') + '。来源：图谱第 23、28 章。' }) +
      UI.callout('example',
        `<p><strong>The “25%” in Evergreen//One is a capacity buffer — not a discount and not a margin.</strong> A customer using 800 TiB gets headroom: Everpure keeps at least 1,000 TiB effective on site (800 × 1.25; the buffer goes up to 1 PiB), on hardware Everpure owns. If data reduces worse than planned, Everpure adds flash at its own cost. The buffer is sized from historical growth with Pure1’s workload planner, so the vendor now carries the utilisation and data-reduction risk a capex buyer would carry — priced into the per-TiB rate and profitable only if telemetry keeps forecasts accurate.</p><p class="small">Not to be confused with Overdrive, announced in 2026 to let customers burst above their subscribed level; its terms are not confirmed.</p>`,
        `<p><strong>Evergreen//One 中的“25%”是容量缓冲——既不是折扣，也不是利润率。</strong>某客户使用 800 TiB，就能获得余量保障：Everpure 在客户现场、在其自有硬件上保持至少 1,000 TiB 有效容量（800 × 1.25；缓冲最高 1 PiB）。如果数据缩减效果不及预期，Everpure 自费追加闪存。缓冲容量依据 Pure1 工作负载规划器中的历史增长确定，因此原本由资本支出型买家承担的利用率和数据缩减风险转到了厂商身上——这些风险已计入每 TiB 价格，且只有在遥测保证预测准确时才能盈利。</p><p class="small">不要与 Overdrive 混淆：后者于 2026 年宣布，允许客户的用量突发超出订阅水平，其条款尚未得到确认。</p>`) +
      `<h3>${T('Why the architecture makes the subscription credible', '为什么架构让订阅变得可信')}</h3>` +
      TB(
        `<p>A promise of “never migrate again” is a liability unless swapping controllers is routine. In a Purity array, persistent state — data, metadata and the write log — lives on flash modules and NVRAM in the chassis, not inside the controllers. So a controller can be replaced while its partner serves I/O, and a new generation reads the old data layout. Media is upgraded by adding modules and evacuating old ones. Pure Storage had delivered more than 10,000 ${G('epbiz_ndu', 'non-disruptive controller upgrades')} to more than 3,000 customers by 2022 ${UI.claim('press')}.</p>` +
        `<p>The second ingredient is measurement. Evergreen//One’s SLAs are underwritable only because Pure1 telemetry watches every array’s capacity, performance and health — including a watts-per-TiB energy guarantee introduced in January 2023. Once the vendor pays for hardware and power, density becomes margin, which ties DirectFlash to the subscription model.</p>` +
        `<p><strong>Steelman the competitors.</strong> HPE launched GreenLake pay-per-use in 2017, NetApp Keystone came in 2019 and Dell APEX in 2021; NetApp’s and Dell’s controller-refresh programs now mirror Evergreen//Forever on paper. Everpure’s edge is architecture and a decade of delivered refreshes, not contract terms: a vendor that must migrate data to refresh carries that cost inside every STaaS contract.</p>`,
        `<p>“永不迁移”的承诺，除非更换控制器已是例行操作，否则就是一项负债。在 Purity 阵列中，持久状态——数据、元数据和写日志——保存在机箱内的闪存模块和 NVRAM 上，而不在控制器内部。因此，一个控制器可以在伙伴控制器继续处理 I/O 的同时被更换，新一代控制器也能读取旧的数据布局。介质升级则通过加入新模块、迁出并退役旧模块来完成。截至 2022 年，Pure Storage 已为超过 3,000 家客户完成超过 10,000 次${G('epbiz_ndu', '不停机控制器升级')} ${UI.claim('press')}。</p>` +
        `<p>第二个要素是计量。Evergreen//One 的 SLA 之所以能够承保，是因为 Pure1 遥测监控着每台阵列的容量、性能和健康状况——包括 2023 年 1 月推出的每 TiB 功耗能效保证。一旦硬件和电费由厂商承担，密度就等于利润率，这正是 DirectFlash 与订阅模式绑定在一起的原因。</p>` +
        `<p><strong>为竞争对手做最强辩护。</strong>HPE 于 2017 年推出 GreenLake 按用量付费，NetApp Keystone 于 2019 年推出，Dell APEX 于 2021 年推出；NetApp 和 Dell 的控制器更新计划如今在合同条款上已与 Evergreen//Forever 相当。Everpure 的优势在于架构和十年来兑现的更新记录，而不在合同条款：一家必须迁移数据才能完成更新的厂商，会把这笔成本带进每一份 STaaS 合同。</p>`) +
      UI.callout('bridge',
        `<p>Stateless controllers are a CPU socket kept compatible across generations: the chassis is the motherboard, the controller is the chip you drop in. And ${G('epbiz_staas', 'STaaS')} itself is a foundry capacity reservation — the customer commits to a minimum take; the vendor owns the fab, the utilisation risk and the node upgrades.</p>`,
        `<p>无状态控制器就像跨代保持兼容的 CPU 插槽：机箱是主板，控制器是插上去的芯片。而 ${G('epbiz_staas', 'STaaS')} 本身相当于晶圆代工的产能预订——客户承诺最低采购量，厂商拥有晶圆厂，承担产能利用率风险和制程节点升级。</p>`) +
      `<h3>${T('The CFA angle: upfront versus ratable revenue', 'CFA 视角：一次性确认与按期确认')}</h3>` +
      TB(
        `<p>For the vendor, STaaS trades upfront product revenue for ${G('epbiz_ratable', 'ratable')} revenue. Take a three-year, $1.2M deal. Sold as capex, perhaps $0.9M is product revenue in the quarter it ships and $0.3M of support is recognised at $25K a quarter — about $1.0M in year one. Sold as STaaS it is roughly $100K a quarter, $0.4M in year one: same economics, 60% less year-one revenue, while the vendor pays for the hardware up front.</p>`,
        `<p>对厂商而言，STaaS 是用一次性的产品收入换取${G('epbiz_ratable', '按期确认')}的收入。以一笔三年期、$1.2M 的交易为例：若以资本支出方式出售，可能有 $0.9M 在发货当季确认为产品收入，$0.3M 的支持服务按每季度 $25K 确认——第一年收入约 $1.0M。若以 STaaS 方式出售，则约为每季度 $100K，第一年 $0.4M：经济实质相同，第一年收入却少 60%，而厂商还要预先支付硬件成本。</p>`) +
      revTimingChart +
      TB(
        `<ul><li><strong>Reported growth versus backlog.</strong> A mix shift toward Evergreen//One depresses reported growth while lifting ${G('epbiz_arr', 'ARR')}, ${G('epbiz_rpo', 'RPO')} and ${G('epbiz_tcv', 'TCV')} — which is why Everpure leads with those metrics. In FY24 product revenue fell 9% while subscription rose 26%; the 10-K partly blamed Evergreen//One.</li>` +
        `<li><strong>Momentum.</strong> STaaS TCV, mainly Evergreen//One, was $277M in Q2 FY27 (+121%) and $188M in Q3 (+57%), on a run-rate towards more than $1B for FY27; in Q2 the CEO said growth adjusted for the Evergreen//One shift exceeded 40% ${UI.claim('company')}.</li>` +
        `<li><strong>Margin optics.</strong> Subscription gross margin (72.6% in Q3 FY27, non-GAAP) exceeds product (67.3%), but Evergreen//One’s hardware costs sit inside the subscription line.</li>` +
        `<li><strong>The customer’s books.</strong> STaaS is usually opex and off balance sheet — but only if the vendor’s right to substitute hardware is substantive under ASC 842; otherwise there is an embedded lease. STaaS fees sit above EBITDA; depreciation of purchased hardware sits below it.</li></ul>` +
        `<p>Try it below. The calculator rebuilds atlas Ch 23’s illustrative five-year model; it shows <em>timing</em> — when the cash goes out — not which option is cheaper.</p>`,
        `<ul><li><strong>报告增长与积压订单。</strong>收入结构向 Evergreen//One 倾斜会压低报告的增长率，同时抬升 ${G('epbiz_arr', 'ARR')}、${G('epbiz_rpo', 'RPO')} 和 ${G('epbiz_tcv', 'TCV')}——这正是 Everpure 优先披露这些指标的原因。FY24 产品收入下降 9%，订阅收入增长 26%；10-K 将部分原因归于 Evergreen//One。</li>` +
        `<li><strong>增长势头。</strong>以 Evergreen//One 为主的 STaaS TCV 在 Q2 FY27 为 $277M（+121%），Q3 为 $188M（+57%），按目前节奏 FY27 全年将超过 $1B；CEO 在 Q2 表示，剔除向 Evergreen//One 转移的影响后，增长率超过 40% ${UI.claim('company')}。</li>` +
        `<li><strong>利润率的观感。</strong>订阅毛利率（Q3 FY27 为 72.6%，非 GAAP）高于产品毛利率（67.3%），但 Evergreen//One 的硬件成本计入订阅这一行。</li>` +
        `<li><strong>客户的账本。</strong>STaaS 通常计入运营支出且不入表——但前提是厂商替换硬件的权利在 ASC 842 下具有实质性，否则合同中就嵌有租赁。STaaS 费用位于 EBITDA 之上，而所购硬件的折旧位于其下。</li></ul>` +
        `<p>下面动手试试。该计算器复现了图谱第 23 章的五年示意模型；它展示的是<em>时点</em>——现金何时流出——而不是哪种方式更便宜。</p>`) +
      `<div id="${P('calc')}"></div>` +
      UI.src({ en: 'Illustrative model from atlas Ch 23 (data/ch23_cashflow.csv), not vendor pricing. Fixed assumptions: demand +20% a year; later purchases 15% a year cheaper; no residual value, power or tax. The base case reproduces Ch 23’s present costs (buy ≈$968K, which the atlas rounds to ~$969K; STaaS ≈$899K). Ch 23 also models an operating lease of the same hardware at 7%: about $1,200K nominal and $1,007K present cost.', zh: '示意模型来自图谱第 23 章（data/ch23_cashflow.csv），并非厂商报价。固定假设：需求每年 +20%；之后的采购每年便宜 15%；不计残值、电费和税。基准情形复现了第 23 章的现值成本（购买约 $968K，图谱取整为约 $969K；STaaS 约 $899K）。第 23 章还以 7% 利率为同样的硬件建模了经营租赁：名义总额约 $1,200K，现值成本约 $1,007K。' }) +
      UI.callout('takeaway',
        `<p>A subscription is a <strong>risk transfer, not a discount</strong>. The buyer swaps a lumpy, front-loaded purchase for a usage-tracking fee; Everpure takes on refresh, idle-capacity and data-reduction risk, and profits only if its architecture makes refreshes cheap and its telemetry makes forecasts accurate. When reported growth slows on a mix shift, check TCV and RPO before concluding demand is weaker.</p>`,
        `<p>订阅是一种<strong>风险转移，而不是折扣</strong>。买方把一次性、前置的大额采购换成随用量变化的费用；Everpure 承担更新换代、闲置容量和数据缩减风险，只有当其架构让更新足够便宜、其遥测让预测足够准确时才能盈利。当报告增长因收入结构转变而放缓时，先看 TCV 和 RPO，再下需求走弱的结论。</p>`);
  }

  // ================================================================ 2. Platform layer
  const platSvg = Svg.wrap(600, 350,
    Svg.box(P('di'), 16, 14, 400, 42, 'Everpure Data Intelligence', { kind: 'memory', sub: { en: 'ex-1touch · $125.0M · closed 2026-05-07', zh: '原 1touch · $125.0M · 2026-05-07 完成交割' } }) +
    Svg.box(P('rival'), 432, 14, 152, 42, { en: 'Rival data layers', zh: '竞争性数据层' }, { kind: 'net', sub: { en: 'catalogs, DSPM', zh: '数据目录、DSPM' } }) +
    Svg.box(P('px'), 16, 70, 193, 42, 'Portworx', { kind: 'client', sub: { en: 'containers + VMs, any HW', zh: '容器 + 虚拟机，任意硬件' } }) +
    Svg.box(P('cloud'), 223, 70, 193, 42, 'Everpure Cloud', { kind: 'client', sub: { en: 'Purity in AWS + Azure', zh: 'Purity 运行于 AWS + Azure' } }) +
    Svg.box(P('base'), 432, 70, 152, 42, { en: 'Installed base', zh: '装机客户群' }, { kind: 'net', sub: { en: '~15,000 customers', zh: '约 15,000 家客户' } }) +
    Svg.box(P('cp'), 16, 126, 400, 42, { en: 'Control plane: Fusion + Pure1', zh: '控制平面：Fusion + Pure1' }, { kind: 'compute', sub: { en: 'presets, placement, telemetry, AIOps', zh: '预设、放置、遥测、AIOps' } }) +
    Svg.box(P('arr'), 16, 182, 400, 42, { en: 'Arrays', zh: '阵列' }, { kind: 'compute', sub: 'FlashArray · FlashBlade · FlashBlade//EXA' }) +
    Svg.box(P('os'), 16, 238, 400, 42, { en: 'Purity operating system', zh: 'Purity 操作系统' }, { kind: 'compute', sub: { en: 'one OS on every array and in the cloud', zh: '所有阵列和云端共用一套操作系统' } }) +
    Svg.box(P('dfm'), 16, 294, 400, 42, { en: 'DirectFlash Modules on raw NAND', zh: '基于裸 NAND 的 DirectFlash 模块' }, { kind: 'media', sub: { en: 'no SSD controller or FTL DRAM per drive', zh: '每块盘不含 SSD 控制器和 FTL DRAM' } }) +
    Svg.box(P('ever'), 432, 126, 152, 210, { en: 'Evergreen', zh: 'Evergreen 订阅' }, { kind: 'memory', sub: 'Forever · Flex · One' })
  );

  const ALL = ['dfm', 'os', 'arr', 'cp', 'px', 'cloud', 'di'].map(P);
  const platModes = [
    { key: 'layers', label: { en: 'Layer by layer', zh: '逐层看' }, steps: [
      { title: { en: 'Raw NAND → DirectFlash Modules', zh: '裸 NAND → DirectFlash 模块' }, token: P('dfm'), hl: [P('dfm')],
        text: { en: `<p>Everpure buys raw NAND (Micron and Kioxia supply and co-qualify it) and builds its own ${G('epbiz_dfm', 'DirectFlash Modules')}: no per-drive controller ASIC, no FTL DRAM. Purity manages the flash globally.</p><p>IBM’s FlashCore is the other in-house module, but it keeps an in-module FTL and adds compute instead of removing it.</p>`, zh: `<p>Everpure 采购裸 NAND（由 Micron 和 Kioxia 供应并联合认证），自行制造 ${G('epbiz_dfm', 'DirectFlash 模块')}：每块盘既没有控制器 ASIC，也没有 FTL DRAM，由 Purity 全局管理闪存。</p><p>IBM 的 FlashCore 是另一种自研模块，但它保留了模块内的 FTL，并增加了计算能力，而不是将其去掉。</p>` } },
      { title: { en: 'One operating system', zh: '一套操作系统' }, token: P('os'), hl: [P('os')],
        text: { en: '<p>Purity runs on every FlashArray (block) and FlashBlade (file and object) and, as Everpure Cloud, in AWS and Azure. One OS lineage is what makes in-place upgrades and a single control plane practical.</p>', zh: '<p>Purity 运行在每一台 FlashArray（块）和 FlashBlade（文件与对象）上，并以 Everpure Cloud 的形式运行在 AWS 和 Azure 中。正是一脉相承的单一操作系统，让原地升级和统一控制平面成为可能。</p>' } },
      { title: { en: 'The arrays Everpure sells — or keeps', zh: 'Everpure 出售——或自留——的阵列' }, token: P('arr'), hl: [P('arr'), P('ever')],
        text: { en: '<p>FlashArray, FlashBlade and FlashBlade//EXA are the hardware. Under //Forever and //Flex the customer owns them; under Evergreen//One Everpure does. Evergreen wraps these hardware layers: controllers and media are refreshed in place.</p>', zh: '<p>FlashArray、FlashBlade 和 FlashBlade//EXA 是硬件层。在 //Forever 和 //Flex 下硬件归客户所有；在 Evergreen//One 下归 Everpure 所有。Evergreen 覆盖这些硬件层：控制器和介质都在原地更新。</p>' } },
      { title: { en: 'Control plane: Fusion + Pure1', zh: '控制平面：Fusion + Pure1' }, token: P('cp'), hl: [P('cp')],
        text: { en: `<p>Fusion, built into Purity since 2024, turns a fleet into one pool: a ${G('epbiz_preset', 'preset')} encodes performance limits, protection and tags, and a placement engine picks an array with headroom. Pure1 supplies telemetry, forecasts and predictive support. In 2026 both gained MCP servers, so AI agents can query fleet state and carry out supervised actions.</p>`, zh: `<p>Fusion 自 2024 年起内置于 Purity，把整个设备群变成一个资源池：${G('epbiz_preset', '预设')}定义性能上限、保护策略和标签，放置引擎挑选有余量的阵列。Pure1 提供遥测、预测和预测性支持。2026 年两者都推出了 MCP 服务器，AI 智能体可以查询设备群状态并执行受监督的操作。</p>` } },
      { title: { en: 'Portworx and Everpure Cloud', zh: 'Portworx 与 Everpure Cloud' }, token: P('px'), hl: [P('px'), P('cloud')],
        text: { en: '<p><strong>Portworx</strong> (acquired October 2020) gives containers — and, via KubeVirt, VMs — persistent volumes, replication and DR on any hardware or cloud; customers run over 100,000 VM volumes on it (company-stated). <strong>Everpure Cloud</strong> runs Purity in the customer’s AWS or Azure account (Dedicated) or as a managed Azure Native service (launched September 2025). Neither needs Everpure hardware.</p>', zh: '<p><strong>Portworx</strong>（2020 年 10 月收购）为容器——并通过 KubeVirt 为虚拟机——在任意硬件或云上提供持久卷、复制和灾备；客户在其上运行超过 100,000 个虚拟机卷（公司自述）。<strong>Everpure Cloud</strong> 在客户自己的 AWS 或 Azure 账户中运行 Purity（Dedicated），或作为托管的 Azure Native 服务运行（2025 年 9 月推出）。两者都不需要 Everpure 硬件。</p>' } },
      { title: { en: 'Data Intelligence (ex-1touch)', zh: 'Data Intelligence（原 1touch）' }, token: P('di'), hl: [P('di')],
        text: { en: '<p>1touch closed on 2026-05-07 for $125.0M (subject to adjustments and escrow). As Everpure Data Intelligence (GA June 2026) it discovers data, classifies it at entity level (flagging PII and PHI) into a knowledge graph, tracks lineage and enforces access and residency policy.</p><p>Why a storage company? The array already holds the inventory and sits on the write path, so classification can trigger as data lands instead of by weekly crawls.</p>', zh: '<p>1touch 于 2026-05-07 完成交割，对价 $125.0M（可能因调整和托管安排而变化）。作为 Everpure Data Intelligence（2026 年 6 月 GA），它发现数据，在实体级别分类（标记 PII 和 PHI）并纳入知识图谱，追踪数据血缘，并执行访问控制和数据驻留策略。</p><p>为什么由存储公司来做？阵列本来就掌握数据清单，并且位于写入路径上，因此分类可以在数据落盘时触发，而不必依赖每周一次的爬取。</p>' } },
    ] },
    { key: 'money', label: { en: 'How it is meant to make money', zh: '商业逻辑' }, steps: [
      { title: { en: 'Lever 1 — attach', zh: '杠杆一：附加销售' }, token: P('base'), hl: [P('base'), P('di'), P('px')],
        text: { en: '<p>Each layer sells into ~15,000 customers who already trust the vendor and run Pure1. <em>Illustrative:</em> 5% attaching Data Intelligence at an assumed $150k ARR is 750 × $150k ≈ <strong>$113M of ARR</strong> — about 5% on top of the $2.2B base.</p>', zh: '<p>每一层都可以卖给约 15,000 家已经信任该厂商并在使用 Pure1 的客户。<em>示意：</em>若 5% 的客户按假设的 $150k ARR 附加购买 Data Intelligence，即 750 × $150k ≈ <strong>$113M ARR</strong>——约为 $2.2B 基数之上再增加 5%。</p>' } },
      { title: { en: 'Lever 2 — ARR quality', zh: '杠杆二：ARR 质量' }, token: P('cp'), hl: [P('cp'), P('ever'), P('px'), P('di')],
        text: { en: `<p>Software raises subscription mix, margin and retention. Subscription gross margin was 72.6% in Q3 FY27 against 67.3% for product (non-GAAP). Subscription ${G('epbiz_ndr', 'net dollar retention')} was 113% in FY26: a cohort paying $100 one year paid $113 the next.</p>`, zh: `<p>软件可以提升订阅占比、利润率和留存率。Q3 FY27 订阅毛利率为 72.6%，产品毛利率为 67.3%（均为非 GAAP）。FY26 订阅${G('epbiz_ndr', '净美元留存率')}为 113%：某客户群第一年支付 $100，第二年支付 $113。</p>` } },
      { title: { en: 'Lever 3 — switching costs move up', zh: '杠杆三：转换成本上移' }, token: P('cp'), hl: [P('cp')], dim: [P('arr'), P('os'), P('dfm')],
        text: { en: '<p>Evergreen makes the box easy to refresh, so lock-in must live higher up: presets, automation and, eventually, the knowledge graph are costly to rebuild elsewhere.</p><p><strong>Semiconductor bridge:</strong> a simulator is easy to swap; a sign-off flow with years of scripts and qualified recipes is not. Fusion presets are Everpure’s “flow”; the arrays are the tools.</p>', zh: '<p>Evergreen 让设备本身易于更新，因此锁定效应必须存在于更高层：预设、自动化，以及最终的知识图谱，在别处重建的成本都很高。</p><p><strong>半导体类比：</strong>仿真器很容易替换；而积累了多年脚本和已认证配方的签核流程则不然。Fusion 预设是 Everpure 的“流程”，阵列只是工具。</p>' } },
      { title: { en: 'Either way, the array stays Everpure', zh: '无论哪条路，阵列仍是 Everpure 的' }, token: P('arr'), hl: [P('px'), P('arr')],
        text: { en: '<p>Everpure hedges the VMware exit both ways: Portworx for Kubernetes and KubeVirt, and the May 2025 Nutanix partnership (FlashArray as external AHV storage; more than 100 joint deployments in production by Q3 FY27) for another hypervisor. Either way the array can stay Everpure.</p>', zh: '<p>Everpure 从两个方向对冲客户离开 VMware 的趋势：Portworx 面向 Kubernetes 和 KubeVirt，2025 年 5 月与 Nutanix 的合作（FlashArray 作为 AHV 外部存储；到 Q3 FY27，联合部署已有 100 多个投入生产）面向另一种虚拟化平台。无论哪条路，阵列都可以继续是 Everpure 的。</p>' } },
    ] },
    { key: 'risk', label: { en: 'Where it may not work', zh: '可能行不通的地方' }, fail: true, steps: [
      { title: { en: 'A crowded top layer', zh: '拥挤的顶层' }, token: P('rival'), hl: [P('rival')], fail: [P('di')],
        text: { en: '<p>Catalogs and lakehouse governance — Databricks Unity Catalog, Snowflake’s governance features, Microsoft Purview — own “what is this data” for analytics. Data-security vendors (BigID, Varonis, Cyera) sell discovery to the CISO, a different buyer from the storage team.</p>', zh: '<p>数据目录和湖仓治理——Databricks Unity Catalog、Snowflake 的治理功能、Microsoft Purview——主导着分析场景中“这是什么数据”的问题。数据安全厂商（BigID、Varonis、Cyera）把数据发现卖给 CISO，这与存储团队是两类买家。</p>' } },
      { title: { en: 'Neutrality is unproven', zh: '中立性尚未得到证明' }, token: P('di'), fail: [P('di')], hl: [P('cloud')],
        text: { en: '<p>Data Intelligence is described as reaching databases, SaaS and third-party storage, not only Everpure arrays — but it is new, and value off Everpure hardware still has to be shown. Futurum’s open question is how quickly customers follow.</p>', zh: '<p>据称 Data Intelligence 可覆盖数据库、SaaS 和第三方存储，而不仅是 Everpure 阵列——但它是新产品，在 Everpure 硬件之外的价值仍有待证明。Futurum 提出的待解问题是：客户会以多快的速度跟进。</p>' } },
      { title: { en: 'Sales incentives', zh: '销售激励' }, token: P('arr'), hl: [P('arr')], fail: [P('px'), P('di')],
        text: { en: '<p>Storage sellers are paid on arrays. Software that covers rival storage needs separate incentives — and separate budgets on the customer side.</p>', zh: '<p>存储销售人员按阵列拿提成。覆盖竞争对手存储的软件需要单独的激励机制——客户那边也需要单独的预算。</p>' } },
      { title: { en: 'Adoption is still small', zh: '采用率仍然很低' }, token: P('base'), hl: [P('base')], fail: [P('cp')],
        text: { en: '<p>Over 1,200 customers used Fusion by Q1 FY27, double the prior quarter — but that is only about 8% of a base of over 14,500 at the end of FY26 (10-K), about 15,000 by the CEO’s September 2026 count. Control-plane lock-in is real only for them.</p>', zh: '<p>截至 Q1 FY27，使用 Fusion 的客户超过 1,200 家，较上一季度翻倍——但这只占客户总数的约 8%（10-K 称 FY26 年末超过 14,500 家；CEO 在 2026 年 9 月称约 15,000 家）。控制平面锁定效应只对这部分客户真正成立。</p>' } },
      { title: { en: 'The rebrand risk', zh: '换招牌的风险' }, fail: [P('cp'), P('px'), P('cloud'), P('di')], hl: [P('arr')],
        text: { en: '<p>If Fusion, Portworx and Data Intelligence mostly ship inside array deals rather than winning standalone budgets, “data management company” is a rebrand on a storage P&amp;L.</p>', zh: '<p>如果 Fusion、Portworx 和 Data Intelligence 主要是随阵列交易一起出货，而不是赢得独立预算，那么“数据管理公司”只不过是在存储业务损益表上换了块招牌。</p>' } },
    ] },
  ];

  function platformHTML() {
    return TB(
      `<p>Everpure’s pitch is <strong>one software stack on many kinds of hardware</strong>: Purity on every array, Fusion and Pure1 running the fleet, Portworx and Everpure Cloud reaching Kubernetes and public cloud, and Data Intelligence (ex-1touch) reading what the data <em>is</em>. The umbrella names keep moving — Enterprise Data Cloud (June 2025), then “Data Primacy” at Accelerate 2026; filings say “Everpure Platform”. Step through the stack, the money logic and the weak points.</p>`,
      `<p>Everpure 的主张是<strong>一套软件栈，多种硬件</strong>：Purity 运行在每一台阵列上，Fusion 和 Pure1 管理设备群，Portworx 和 Everpure Cloud 延伸到 Kubernetes 和公有云，Data Intelligence（原 1touch）则识别数据<em>是什么</em>。统称品牌不断变化——先是 Enterprise Data Cloud（2025 年 6 月），再到 Accelerate 2026 上的“Data Primacy”；监管文件中称为“Everpure Platform”。下面逐步看这套软件栈、它的商业逻辑和薄弱环节。</p>`) +
      `<div id="${P('wt-plat')}"></div>` +
      UI.callout('example',
        `<p><strong>Attach math (illustrative, atlas Ch 28).</strong> 5% of ~15,000 customers × an assumed $150k ARR = 750 × $150k ≈ <strong>$113M ARR</strong>, about 5% on top of the $2.2B subscription ARR base — roughly one year of that revenue to recover the $125.0M paid for 1touch. For scale, Portworx cost $352.9M (plus $32.2M of retention) in 2020, almost three times as much.</p>`,
        `<p><strong>附加销售算术（示意，图谱第 28 章）。</strong>约 15,000 家客户的 5% × 假设的 $150k ARR = 750 × $150k ≈ <strong>$113M ARR</strong>，约为 $2.2B 订阅 ARR 基数之上再增加 5%——大致相当于用一年的这部分收入收回 1touch 的 $125.0M 收购价。作为参照，Portworx 在 2020 年花费 $352.9M（另加 $32.2M 留任安排），几乎是它的三倍。</p>`) +
      `<h3>${T('Every incumbent makes the same pitch', '每家厂商都在讲同一个故事')}</h3>` +
      UI.table(
        [{ en: 'Vendor', zh: '厂商' }, { en: 'What sits underneath', zh: '底层是什么' }, { en: 'Steelman', zh: '最强辩护' }, { en: 'Weak spot', zh: '薄弱点' }],
        [
          ['Everpure', { en: 'One OS (Purity) across all arrays and cloud', zh: '一套操作系统（Purity）覆盖所有阵列和云' }, { en: 'Simplest single-OS stack; mature non-disruptive refresh', zh: '最简单的单一操作系统软件栈；成熟的不停机更新' }, { en: 'Narrow cloud reach; Data Intelligence unproven off Everpure gear; software mostly sold with arrays', zh: '云覆盖面窄；Data Intelligence 在非 Everpure 设备上尚未验证；软件主要随阵列销售' }],
          ['Dell', { en: 'Several OSes (PowerScale, ObjectScale, PowerStore, PowerMax…) under the AI Data Platform', zh: '多套操作系统（PowerScale、ObjectScale、PowerStore、PowerMax 等），统一在 AI Data Platform 之下' }, { en: 'Servers, networking and storage on one PO', zh: '服务器、网络和存储一张订单搞定' }, { en: 'Portfolio sprawl; less unified control plane', zh: '产品组合庞杂；控制平面不够统一' }],
          ['NetApp', { en: 'ONTAP on-premises and as a first-party service in all three hyperscalers; AFX + AI Data Engine', zh: 'ONTAP 部署于本地，并作为第一方服务进入全部三家超大规模云；AFX + AI Data Engine' }, { en: 'Deepest hybrid-cloud reach — the strongest steelman', zh: '混合云覆盖最深——最有力的竞争者' }, { en: 'AFX and AI Data Engine are new; ONTAP complexity', zh: 'AFX 和 AI Data Engine 都很新；ONTAP 较复杂' }],
          ['HPE', { en: 'Alletra MP, Zerto, Data Fabric in GreenLake', zh: 'GreenLake 中的 Alletra MP、Zerto、Data Fabric' }, { en: 'Full stack (compute, networking via Juniper) under one console', zh: '全栈（计算、经由 Juniper 的网络）统一在一个控制台下' }, { en: 'Storage is a small slice of HPE; many products', zh: '存储只占 HPE 的一小块；产品繁多' }],
          ['VAST', { en: 'One software stack (DASE) on partner hardware, with database and functions built in', zh: '在合作伙伴硬件上运行的一套软件栈（DASE），内置数据库和函数' }, { en: 'Most integrated: database and compute live in the storage layer', zh: '集成度最高：数据库和计算都在存储层内' }, { en: 'Asks customers to replace analytics tools too; private-company disclosure', zh: '要求客户连分析工具一起替换；私营公司，披露有限' }],
        ]) +
      UI.callout('caution',
        `<ul><li>“Everpure is now a data-management company like Databricks.” It manages data infrastructure and metadata, not analytics engines.</li><li>“Portworx only works with Everpure arrays.” It is hardware-agnostic by design.</li><li>“1touch is Everpure’s biggest software deal.” Portworx cost almost three times as much.</li></ul>`,
        `<ul><li>“Everpure 现在是像 Databricks 那样的数据管理公司。”它管理的是数据基础设施和元数据，而不是分析引擎。</li><li>“Portworx 只能用于 Everpure 阵列。”它在设计上就与硬件无关。</li><li>“1touch 是 Everpure 最大的软件交易。”Portworx 的花费几乎是它的三倍。</li></ul>`,
        { en: 'Don’t say this', zh: '不要这样说', icon: '!' }) +
      UI.callout('why',
        `<p>The question a strategy team might test, based on public information: do Fusion, Portworx and Data Intelligence win <em>standalone</em> budgets, or ship inside array deals? Signals for the next 12–18 months: whether Fusion adoption keeps doubling, whether Data Intelligence is priced and reported separately and wins non-Everpure estates, and whether Everpure joins metadata-interoperability efforts.</p>`,
        `<p>基于公开信息，战略团队可能要检验的问题是：Fusion、Portworx 和 Data Intelligence 能否赢得<em>独立</em>预算，还是只随阵列交易出货？未来 12–18 个月的信号：Fusion 采用率能否继续翻倍；Data Intelligence 是否单独定价、单独披露，并赢得非 Everpure 数据资产；以及 Everpure 是否加入元数据互操作计划。</p>`);
  }

  // ================================================================ 3. Hyperscale
  const flowSvg = Svg.wrap(680, 360,
    Svg.group(8, 8, 270, 344, { en: 'Enterprise array sale', zh: '企业阵列销售' }) +
    Svg.group(292, 8, 380, 344, { en: 'Hyperscale licence (Meta model)', zh: '超大规模许可（Meta 模式）' }) +
    Svg.box(P('f-nand1'), 38, 44, 210, 44, { en: 'NAND makers', zh: 'NAND 厂商' }, { kind: 'media', sub: 'Micron, Kioxia' }) +
    Svg.edge(P('f-e1'), [[100, 88], [100, 140]], { label: { en: 'NAND, paid\nfor by Everpure', zh: 'NAND，\n由 Everpure 付款' }, lx: 180, ly: 114 }) +
    Svg.box(P('f-ep1'), 38, 140, 210, 56, 'Everpure', { kind: 'compute', sub: { en: 'builds DFMs and arrays', zh: '制造 DFM 和阵列' } }) +
    Svg.edge(P('f-e2'), [[100, 196], [100, 254]], { label: { en: 'array incl. NAND', zh: '含 NAND 的阵列' }, lx: 180, ly: 225 }) +
    Svg.box(P('f-cust'), 38, 254, 210, 48, { en: 'Enterprise customer', zh: '企业客户' }, { kind: 'client', sub: { en: 'buys or subscribes', zh: '购买或订阅' } }) +
    Svg.text(143, 327, { en: 'Product revenue at shipment\nNAND cost on Everpure’s books', zh: '发货时确认产品收入\nNAND 成本计入 Everpure 账目' }, 'note', 'middle') +
    Svg.box(P('f-nand2'), 306, 44, 130, 44, { en: 'NAND makers', zh: 'NAND 厂商' }, { kind: 'media' }) +
    Svg.box(P('f-ep2'), 500, 44, 140, 52, 'Everpure', { kind: 'compute', sub: { en: 'IP, software, parts', zh: 'IP、软件、零部件' } }) +
    Svg.edge(P('f-e3'), [[371, 88], [371, 172], [392, 172]], { label: 'NAND', lx: 350, ly: 128 }) +
    Svg.edge(P('f-e4'), [[545, 96], [545, 150]], { label: { en: 'licence + parts', zh: '许可 + 零部件' }, lx: 494, ly: 124 }) +
    Svg.box(P('f-int'), 392, 150, 170, 44, { en: 'Integrator / ODM', zh: '集成商 / ODM' }, { kind: 'net', sub: { en: 'assembles flash shelves', zh: '组装闪存机架' } }) +
    Svg.edge(P('f-e5'), [[477, 194], [477, 254]], { label: { en: 'flash shelves', zh: '闪存机架' }, lx: 526, ly: 224 }) +
    Svg.box(P('f-hs'), 392, 254, 170, 48, { en: 'Hyperscaler DCs', zh: '超大规模数据中心' }, { kind: 'client', sub: { en: 'first customer: Meta', zh: '首家客户：Meta' } }) +
    Svg.edge(P('f-e6'), [[392, 290], [320, 290], [320, 88]], { label: { en: 'pays for\nNAND', zh: '支付\nNAND 货款' }, lx: 354, ly: 228 }) +
    Svg.edge(P('f-e7'), [[562, 290], [658, 290], [658, 70], [640, 70]], { label: { en: 'licence,\nroyalty,\nsupport fees', zh: '许可费、\n特许权使用费、\n支持费' }, lx: 612, ly: 226 }) +
    Svg.text(482, 327, { en: 'No NAND on Everpure’s books\nlow revenue per EB, high GM %', zh: 'NAND 不进入 Everpure 账目\n每 EB 收入低，毛利率高' }, 'note', 'middle')
  );

  const scnCard = (en, zh) => TB(en, zh);
  const hsScenarios = [
    { key: 'bull', label: { en: '▲ Bull case', zh: '▲ 乐观情形' }, card: scnCard(
      `<div class="row"><div><div class="lbl">Bull case</div><div class="big">DirectFlash becomes a repeatable hyperscale model</div></div></div>` +
      `<ul><li><strong>Two of the top five.</strong> The second hyperscaler signed on the same licence-plus-parts model; management said it mirrors the first.</li>` +
      `<li><strong>Scale already shown.</strong> The first customer passed 2 EB in FY26 against a 1–2 EB plan — roughly 26,700 modules at 75 TB or 13,300 at 150 TB (deployed sizes undisclosed).</li>` +
      `<li><strong>Accretive and NAND-light.</strong> Royalty-like revenue with no NAND on Everpure’s books; Everpure puts the segment’s gross margin at 75–85% ${UI.claim('company')}. In Q3 FY26 royalties helped lift non-GAAP product GM to 72.9% (from 67.4%) and GAAP GM to 72.3%.</li>` +
      `<li><strong>Unique position.</strong> Everpure is the only array vendor publicly known to monetise its flash design inside hyperscalers.</li></ul>`,
      `<div class="row"><div><div class="lbl">乐观情形</div><div class="big">DirectFlash 成为可复制的超大规模模式</div></div></div>` +
      `<ul><li><strong>前五大中已有两家。</strong>第二家超大规模云厂商按同样的“许可 + 零部件”模式签约；管理层表示其与第一家如出一辙。</li>` +
      `<li><strong>规模已得到验证。</strong>首家客户在 FY26 部署量突破 2 EB，而计划为 1–2 EB——约相当于 26,700 个 75 TB 模块或 13,300 个 150 TB 模块（实际部署规格未披露）。</li>` +
      `<li><strong>拉高利润率，且不占用 NAND。</strong>类似特许权使用费的收入，NAND 不进入 Everpure 账目；Everpure 称该业务毛利率为 75–85% ${UI.claim('company')}。Q3 FY26 特许权使用费帮助非 GAAP 产品毛利率升至 72.9%（此前为 67.4%），GAAP 毛利率达到 72.3%。</li>` +
      `<li><strong>独特地位。</strong>Everpure 是公开已知唯一在超大规模云厂商内部将自家闪存设计变现的阵列厂商。</li></ul>`) },
    { key: 'bear', label: { en: '▼ Bear case', zh: '▼ 悲观情形' }, card: scnCard(
      `<div class="row"><div><div class="lbl">Bear case</div><div class="big">Lumpy, concentrated and margin-converging</div></div></div>` +
      `<ul><li><strong>Two customers, their timetable.</strong> Revenue follows the customers’ data-centre build-outs, and the 2026-08-10 release itself warns the second may not order or deploy the volumes contemplated.</li>` +
      `<li><strong>Margins could drift down.</strong> Management said newer models, with Everpure supplying components, bring hyperscale margins closer to the company average. The stated 75–85% range is still above it, but no hyperscale dollar figure is disclosed, so the mix cannot be checked.</li>` +
      `<li><strong>A small lever for years.</strong> At 5% of revenue it lifts blended GM by under a point; Everpure expects its three new vectors (Modern Data Software, Scale AI, Hyperscale Solutions) together to reach only about 20% of revenue by FY2030.</li>` +
      `<li><strong>The default is commodity SSDs.</strong> Hyperscalers have deep firmware teams and buy SSDs at huge volume; DirectFlash must keep winning on power and density TCO, while NAND makers sell straight to the customer and bank the price cycle.</li></ul>`,
      `<div class="row"><div><div class="lbl">悲观情形</div><div class="big">收入起伏、客户集中、利润率趋同</div></div></div>` +
      `<ul><li><strong>两家客户，节奏由人。</strong>收入跟随客户的数据中心建设节奏；2026-08-10 的新闻稿本身也提示，第二家客户可能不会订购或部署所设想的数量。</li>` +
      `<li><strong>利润率可能下移。</strong>管理层表示，在新模式下 Everpure 供应零部件，超大规模业务的利润率会更接近公司平均水平。公司给出的 75–85% 区间仍高于平均水平，但超大规模业务的收入金额未披露，因此无法核对其占比。</li>` +
      `<li><strong>多年内都是小杠杆。</strong>收入占比 5% 时，对综合毛利率的提升不到 1 个百分点；Everpure 预计其三个新增长方向（Modern Data Software、Scale AI、Hyperscale Solutions）合计到 FY2030 也只占收入约 20%。</li>` +
      `<li><strong>默认选项是通用 SSD。</strong>超大规模云厂商拥有强大的固件团队，并以巨量采购 SSD；DirectFlash 必须持续在功耗和密度 TCO 上胜出，而 NAND 厂商直接向客户供货，赚取价格周期的收益。</li></ul>`) },
    { key: 'watch', label: { en: '◎ What to watch', zh: '◎ 关注什么' }, card: scnCard(
      `<div class="row"><div><div class="lbl">What to watch</div><div class="big">Signals that separate the two cases</div></div></div>` +
      `<ul><li><strong>Disclosure at the fiscal year-end.</strong> Q3 FY27 revenue was $1.46B against guidance of $1.325–1.335B, and hyperscale sales “increased substantially” ${UI.claim('company')} — but without a dollar figure. New revenue streams will be reported in aggregate once a year.</li>` +
      `<li><strong>The second hyperscaler</strong> — shipments expected around mid-2027; any FY27 contribution is de minimis.</li>` +
      `<li><strong>A third hyperscaler</strong> — whether the licence model reaches beyond two.</li>` +
      `<li><strong>Disk, not just SSD.</strong> Management says DirectFlash mostly replaces SSDs for now; the $/TB gap with disk delays displacing HDDs.</li>` +
      `<li><strong>Component content.</strong> More Everpure-supplied parts means more revenue per exabyte but a lower margin percentage.</li>` +
      `<li><strong>NAND prices.</strong> The outlook is now contested: TrendForce forecasts contract-price declines from 1Q27, while Micron, Kioxia and IDC still expect tight supply. Hyperscale is insulated either way because the customer buys the NAND; the enterprise array line is not.</li></ul>`,
      `<div class="row"><div><div class="lbl">关注什么</div><div class="big">区分两种情形的信号</div></div></div>` +
      `<ul><li><strong>财年末的披露。</strong>Q3 FY27 收入为 $1.46B，高于 $1.325–1.335B 的指引；公司称超大规模业务销售额“大幅增长” ${UI.claim('company')}，但没有给出金额。新收入来源今后每年年末合并披露一次。</li>` +
      `<li><strong>第二家超大规模云厂商</strong>——预计 2027 年年中前后开始出货；对 FY27 的贡献可以忽略不计。</li>` +
      `<li><strong>第三家超大规模云厂商</strong>——许可模式能否扩展到两家以上。</li>` +
      `<li><strong>磁盘，而不只是 SSD。</strong>管理层表示目前 DirectFlash 主要替代 SSD；与磁盘之间的每 TB 成本差距推迟了对 HDD 的替代。</li>` +
      `<li><strong>零部件含量。</strong>Everpure 供应的零部件越多，每 EB 收入越高，但毛利率百分比越低。</li>` +
      `<li><strong>NAND 价格。</strong>前景如今存在分歧：TrendForce 预测合约价从 1Q27 起下跌，而 Micron、Kioxia 和 IDC 仍认为供应偏紧。无论哪种情形，超大规模业务都因客户自购 NAND 而不受影响；企业阵列业务则不然。</li></ul>`) },
  ];

  function hyperscaleHTML() {
    return TB(
      `<p>Everpure’s newest growth leg sells <strong>IP, not boxes</strong>. Hyperscalers license the DirectFlash design and Purity software, buy their own NAND, and pay Everpure licence, royalty and support fees — plus, for some non-NAND components, a parts price. The revenue lands in the <em>product</em> line, but its economics look nothing like an array sale.</p>`,
      `<p>Everpure 最新的增长引擎卖的是 <strong>IP，而不是设备</strong>。超大规模云厂商获得 DirectFlash 设计和 Purity 软件的许可，自行采购 NAND，向 Everpure 支付许可费、特许权使用费和支持费——对部分非 NAND 零部件另付货款。这部分收入计入<em>产品</em>线，但其经济特征与阵列销售截然不同。</p>`) +
      UI.figure(flowSvg, { en: 'Who buys what. Left: in an array sale Everpure buys the NAND and carries its cost. Right: in the hyperscale model the NAND never touches Everpure’s books — the hyperscaler pays the NAND makers directly and pays Everpure for IP, software, support and some parts. Redrawn from atlas Ch 29, Fig 29.2.', zh: '谁买什么。左：在阵列销售中，Everpure 采购 NAND 并承担其成本。右：在超大规模模式中，NAND 从不进入 Everpure 账目——超大规模云厂商直接向 NAND 厂商付款，并向 Everpure 支付 IP、软件、支持和部分零部件的费用。据图谱第 29 章图 29.2 重绘。' }) +
      UI.callout('bridge',
        `<p>DirectFlash takes the SSD’s controller ASIC and FTL DRAM out of the drive and moves flash management into Purity. The hyperscale deal sells that capability the way an IP vendor sells a design: the customer buys the “wafers” (NAND); Everpure supplies design, software and some non-NAND parts, and is paid as capacity deploys.</p>`,
        `<p>DirectFlash 把 SSD 的控制器 ASIC 和 FTL DRAM 从硬盘中拿掉，把闪存管理移入 Purity。超大规模交易出售这一能力的方式，与 IP 厂商出售设计的方式相同：客户购买“晶圆”（NAND）；Everpure 提供设计、软件和部分非 NAND 零部件，并随容量部署收取费用。</p>`) +
      UI.timeline([
        { date: { en: 'Dec 2024', zh: '2024 年 12 月' }, title: { en: `${G('epbiz_designwin', 'Design win')} with an unnamed top-four hyperscaler`, zh: `与一家未具名的前四大超大规模云厂商达成${G('epbiz_designwin', '设计导入')}` }, text: { en: 'Announced with Q3 FY25 results. Hardware excluded: the customer buys from its integrator.', zh: '随 Q3 FY25 业绩公布。硬件不在其中：客户从其集成商处采购。' } },
        { date: { en: 'FY25 10-K', zh: 'FY25 10-K' }, title: { en: 'Meta named', zh: 'Meta 被点名' }, text: { en: 'The annual report names Meta as the customer.', zh: '年报点名 Meta 为该客户。' } },
        { date: 'FY26', title: { en: 'First revenue (Q2), then more than 2 EB deployed', zh: '首笔收入（Q2），随后部署量超过 2 EB' }, text: { en: 'The FY26 plan assumed 1–2 EB; by Q3 FY26 Everpure said it had beaten 2 EB.', zh: 'FY26 计划假设部署 1–2 EB；到 Q3 FY26，Everpure 表示已超过 2 EB。' } },
        { date: '2026-08-10', title: { en: 'Second unnamed top-five hyperscaler signs', zh: '第二家未具名的前五大超大规模云厂商签约' }, text: { en: 'Design win and supply agreement on DirectFlash; shipments expected around mid-2027, so de minimis in FY27.', zh: '基于 DirectFlash 的设计导入和供货协议；预计 2027 年年中前后开始出货，对 FY27 的贡献可忽略不计。' } },
        { date: 'Q3 FY27', title: { en: 'Hyperscale sales “increased substantially”', zh: '超大规模业务销售额“大幅增长”' }, text: { en: 'Company wording at the 2026-11-18 results; no dollar figure. Everpure put the segment’s gross margin at 75–85%.', zh: '2026-11-18 发布业绩时的公司表述，未给出金额。Everpure 称该业务毛利率为 75–85%。' } },
      ]) +
      UI.callout('example',
        `<p><strong>Why hyperscale lifts margin only at scale (illustrative, non-GAAP).</strong> Everpure states a 75–85% gross margin for hyperscale but not its revenue. Blend both ends of that range with Q3 FY27’s 69.2% company non-GAAP GM:</p>` +
        `<div ${FORMULA}>5% hyperscale at 85%:  0.95 × 69.2% + 0.05 × 85% ≈ 70.0%   (+0.8 pt)\n10% hyperscale at 85%: 0.90 × 69.2% + 0.10 × 85% ≈ 70.8%   (+1.6 pt)\n10% hyperscale at 75%: 0.90 × 69.2% + 0.10 × 75% ≈ 69.8%   (+0.6 pt)</div>` +
        `<p>Hyperscale moves the blend only at double-digit revenue share. The sum is a simplification: the 69.2% already contains some hyperscale revenue, and management says newer models with Everpure-supplied components sit closer to the company average.</p>`,
        `<p><strong>为什么超大规模业务只有达到规模后才能拉高利润率（示意，非 GAAP）。</strong>Everpure 称超大规模业务毛利率为 75–85%，但没有披露其收入。把区间两端分别与 Q3 FY27 公司 69.2% 的非 GAAP 毛利率加权：</p>` +
        `<div ${FORMULA}>占比 5%、毛利率 85%：0.95 × 69.2% + 0.05 × 85% ≈ 70.0%   （+0.8 个百分点）\n占比 10%、毛利率 85%：0.90 × 69.2% + 0.10 × 85% ≈ 70.8%   （+1.6 个百分点）\n占比 10%、毛利率 75%：0.90 × 69.2% + 0.10 × 75% ≈ 69.8%   （+0.6 个百分点）</div>` +
        `<p>只有当收入占比达到两位数时，超大规模业务才会明显拉动综合毛利率。这是简化算法：69.2% 中已包含一部分超大规模收入；管理层还表示，在 Everpure 供应零部件的新模式下，利润率更接近公司平均水平。</p>`) +
      `<div id="${P('scn-hs')}"></div>` +
      UI.callout('caution',
        `<ul><li>“Everpure sells Meta storage arrays.” It licenses technology and supplies some parts; Meta buys the NAND.</li><li>“Everpure has named the second hyperscaler.” It has not; only Meta is named.</li><li>“Hyperscale will lift margins immediately.” Not until it reaches double-digit revenue share.</li></ul>`,
        `<ul><li>“Everpure 向 Meta 销售存储阵列。”它授权技术并供应部分零部件；NAND 由 Meta 自行采购。</li><li>“Everpure 已经点名第二家超大规模云厂商。”并没有；被点名的只有 Meta。</li><li>“超大规模业务会立刻拉高利润率。”要等其收入占比达到两位数才会。</li></ul>`,
        { en: 'Don’t say this', zh: '不要这样说', icon: '!' }) +
      UI.callout('why',
        `<p>Hyperscale validates DirectFlash at exabyte scale and adds high-margin, low-revenue-per-exabyte product revenue with no NAND on Everpure’s books. It is also concentrated in two customers, paced by their build-outs, and small next to the enterprise business. Whether licensing reaches more than two hyperscalers — and whether it complements or cannibalises arrays — sits near the centre of the equity story.</p>`,
        `<p>超大规模业务在 EB 级规模上验证了 DirectFlash，并带来高毛利、每 EB 收入较低、且 NAND 不进入 Everpure 账目的产品收入。但它集中在两家客户，节奏取决于对方的建设进度，与企业业务相比规模仍小。许可模式能否扩展到两家以上的超大规模云厂商，以及它与阵列业务是互补还是相互蚕食，处于这只股票投资逻辑的核心位置。</p>`);
  }

  // ================================================================ 4. Numbers
  // data/ch25_revenue.csv (revenue_musd; FY2027E = guidance midpoint of 5,200–5,210)
  const REV = [['FY16', 440.3], ['FY17', 728.0], ['FY18', 1023.0], ['FY19', 1359.8], ['FY20', 1643.4], ['FY21', 1684.2], ['FY22', 2180.8], ['FY23', 2753.4], ['FY24', 2830.6], ['FY25', 3168.2], ['FY26', 3662.8], ['FY27E', 5205.0]];
  // data/ch29_revenue_mix.csv (product_musd, subscription_musd)
  const MIX = [['FY23', 1792.2, 961.3], ['FY24', 1622.9, 1207.8], ['FY25', 1699.5, 1468.7], ['FY26', 1971.7, 1691.2], ['9M FY27', 2211.1, 1487.4]];
  // data/ch29_arr.csv (subscription_arr_musd, rpo_busd)
  const ARR = [['FY23', 1101.3, NaN], ['FY24', 1373.5, 2.3], ['FY25', 1657.8, 2.6], ['FY26', 1924.3, 3.7], ['Q1 FY27', 2036.0, 3.8], ['Q2 FY27', 2130.0, 4.1], ['Q3 FY27', 2200.0, 4.2]];

  function revenueChart() {
    let html = Charts.bar({
      title: { en: 'Revenue by fiscal year, $B — FY27E is the guidance midpoint, not an actual', zh: '各财年收入，$B——FY27E 为指引中值，并非实际数' },
      categories: REV.map(r => r[0] === 'FY27E' ? { en: 'FY27E\nguide', zh: 'FY27E\n指引' } : r[0]),
      series: [{ name: { en: 'Revenue', zh: '收入' }, values: REV.map(r => r[1] / 1000), color: 'var(--c-everpure)' }],
      fmt: v => Fmt.num(v, 2), height: 250, max: 6,
    });
    // Draw the guidance bar hollow/dashed so it cannot be mistaken for an actual (single series: last fill = FY27E).
    const key = 'fill="var(--c-everpure)"', i = html.lastIndexOf(key);
    if (i >= 0) html = html.slice(0, i) + key + ' fill-opacity="0.25" stroke="var(--c-everpure)" stroke-width="1.5" stroke-dasharray="4 3"' + html.slice(i + key.length);
    return html;
  }

  const shareLbl = r => Math.round(100 * r[2] / (r[1] + r[2]));
  const mixChart = () => Charts.bar({
    title: { en: 'Product vs subscription services revenue, $M (category label shows subscription share)', zh: '产品与订阅服务收入，$M（类别标签显示订阅占比）' },
    categories: MIX.map(r => ({ en: (r[0] === '9M FY27' ? '9M FY27*' : r[0]) + '\n' + shareLbl(r) + '% sub', zh: (r[0] === '9M FY27' ? '9M FY27*' : r[0]) + '\n订阅 ' + shareLbl(r) + '%' })),
    series: [
      { name: { en: 'Product', zh: '产品' }, values: MIX.map(r => r[1]), color: 'var(--c-everpure)' },
      { name: { en: 'Subscription services', zh: '订阅服务' }, values: MIX.map(r => r[2]), color: 'var(--accent-2)' },
    ],
    fmt: v => Fmt.num(v, 0), height: 260,
  });

  const fmtB = v => (v === 0 ? '0' : Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? Fmt.num(v, 1) : Fmt.num(v, 2));
  const arrChart = () => Charts.bar({
    title: { en: 'Subscription ARR and RPO at period end, $B', zh: '期末订阅 ARR 与 RPO，$B' },
    categories: ARR.map(r => r[0].startsWith('Q') ? { en: r[0].replace(' ', '\n'), zh: r[0].replace(' ', '\n') } : { en: r[0] + '\nend', zh: r[0] + '\n年末' }),
    series: [
      { name: { en: 'Subscription ARR', zh: '订阅 ARR' }, values: ARR.map(r => r[1] / 1000), color: 'var(--c-everpure)' },
      { name: 'RPO', values: ARR.map(r => r[2]), color: 'var(--violet)' },
    ],
    fmt: fmtB, height: 260,
  });

  const tile = (lab, val, sub, tone) => `<div class="out ${tone || ''}"><div class="ol">${TX(lab)}</div><div class="ov">${val}</div><div class="os">${TX(sub)}</div></div>`;

  function numbersHTML() {
    return TB(
      `<p>Three revenue engines feed two reported lines. <strong>Arrays sold outright</strong> → product revenue at shipment, with the NAND cost on Everpure’s books. <strong>Evergreen subscriptions</strong> (support and upgrades, //Flex fees, //One STaaS) → subscription services, recognised ratably. <strong>Hyperscale licences</strong> → product, with no NAND. Each has a different margin and cash profile, so <em>where</em> growth comes from matters as much as how fast it is.</p>`,
      `<p>三台收入引擎为两条报告收入线供血。<strong>直接销售的阵列</strong> → 发货时确认的产品收入，NAND 成本计入 Everpure 账目。<strong>Evergreen 订阅</strong>（支持与升级、//Flex 费用、//One STaaS）→ 按期确认的订阅服务收入。<strong>超大规模许可</strong> → 产品收入，不含 NAND。三者的利润率和现金流特征各不相同，因此增长<em>来自哪里</em>与增长有多快同样重要。</p>`) +
      `<h3>${T('Q3 FY27 at a glance (quarter ended 2026-11-01)', 'Q3 FY27 速览（2026-11-01 结束的季度）')}</h3>` +
      `<div class="outs">` +
      tile({ en: 'Revenue', zh: '收入' }, '$1.46B', { en: '+51% YoY; product $948M (+77%)', zh: '同比 +51%；产品 $948M（+77%）' }) +
      tile({ en: 'Subscription ARR', zh: '订阅 ARR' }, '$2.2B', { en: '+20% YoY', zh: '同比 +20%' }) +
      tile('RPO', '$4.2B', { en: '+44% YoY', zh: '同比 +44%' }) +
      tile({ en: 'Gross margin (non-GAAP)', zh: '毛利率（非 GAAP）' }, '69.2%', { en: '68.0% GAAP; product 67.3%, subscription 72.6%', zh: 'GAAP 为 68.0%；产品 67.3%，订阅 72.6%' }) +
      tile({ en: 'Free cash flow', zh: '自由现金流' }, '+$265M', { en: 'after −$238M in Q2; about +$139M over nine months', zh: 'Q2 为 −$238M；前三季度合计约 +$139M' }, 'good') +
      `</div>` +
      TB(`<p>FY27 revenue guidance has been raised three times, from $4.3–4.4B (February 2026) to <strong>$5.20–5.21B</strong> (2026-11-18), about 42% above FY26’s $3.66B. Q4 is guided at $1.505–1.515B and full-year free cash flow at $600–800M, so most of the year’s cash is still to come. The preliminary FY28 outlook of $7.0–7.3B, given on 2026-09-23, was repeated; against the higher FY27 base it now implies growth of about 34–40% (derived), not the 39–45% first implied.</p>`,
        `<p>FY27 收入指引已三次上调，从 $4.3–4.4B（2026 年 2 月）升至 <strong>$5.20–5.21B</strong>（2026-11-18），比 FY26 的 $3.66B 高出约 42%。Q4 收入指引为 $1.505–1.515B，全年自由现金流指引为 $600–800M，也就是说全年大部分现金流仍有待第四季度兑现。2026-09-23 给出的 FY28 初步展望（收入 $7.0–7.3B）得到重申；以上调后的 FY27 为基数，对应增速约为 34–40%（推算），而不是最初的 39–45%。</p>`) +
      `<div id="${P('tabs-fin')}"></div>` +
      `<h3>${T('Gross-margin drivers, traced to technology', '毛利率驱动因素：追溯到技术')}</h3>` +
      UI.table(
        [{ en: 'Driver', zh: '驱动因素' }, { en: 'Technology mechanism', zh: '技术机制' }, { en: 'Margin effect', zh: '利润率影响' }, { en: 'Public evidence (non-GAAP unless marked)', zh: '公开证据（除标明外均为非 GAAP）' }],
        [
          [{ en: 'DirectFlash bill of materials', zh: 'DirectFlash 物料清单' }, { en: 'No per-drive controller ASIC or FTL DRAM (an SSD needs ~1 GB of DRAM per TB: a 4-byte map entry per 4 KiB page); Purity manages NAND globally with less hidden over-provisioning', zh: '无需每块盘配备控制器 ASIC 或 FTL DRAM（SSD 每 TB 约需 1 GB DRAM：每个 4 KiB 页一条 4 字节映射条目）；Purity 全局管理 NAND，隐藏的预留空间更少' }, { en: 'Lower $/TB than buying finished SSDs; supports product GM while pricing aggressively', zh: '每 TB 成本低于采购成品 SSD；在激进定价的同时支撑产品毛利率' }, { en: 'Q4 FY26 product GM 67.3%, up more than 400 bp on mix', zh: 'Q4 FY26 产品毛利率 67.3%，受产品组合推动提升超过 400 bp' }],
          [{ en: 'NAND pass-through lag', zh: 'NAND 价格传导滞后' }, { en: 'Everpure buys NAND for enterprise arrays; contract prices rose steeply through 2026. TrendForce has cut its 4Q26 forecast to +8–13% QoQ and sees declines from 1Q27; Micron and IDC expect supply to stay tight', zh: 'Everpure 为企业阵列采购 NAND；合约价格在 2026 年大幅上涨。TrendForce 已把 4Q26 预测下调至环比 +8–13%，并预计从 1Q27 起下跌；Micron 和 IDC 则认为供应仍将偏紧' }, { en: 'Costs rise before list prices do; margin lags, then recovers; securing supply uses cash', zh: '成本先于价目表上涨；利润率先滞后、后恢复；保障供应会占用现金' }, { en: 'List prices raised 2026-02-09; product GM 65.5%, 66.2% and 67.3% in Q1–Q3 FY27; FCF −$238M in Q2, +$265M in Q3. Average prices cut on most models from the start of Q4', zh: '2026-02-09 提价；FY27 前三季度产品毛利率为 65.5%、66.2%、67.3%；自由现金流 Q2 为 −$238M，Q3 为 +$265M。从 Q4 初起下调多数型号的平均售价' }],
          [{ en: 'Evergreen//One service margin', zh: 'Evergreen//One 服务利润率' }, { en: 'Software-heavy support plus non-disruptive upgrades; under //One Everpure also carries the hardware', zh: '以软件为主的支持服务加不停机升级；在 //One 中 Everpure 还承担硬件' }, { en: 'Subscription GM of about 73–76%; a hardware-heavy //One mix may dilute it versus pure support (cost split undisclosed)', zh: '订阅毛利率约 73–76%；硬件占比高的 //One 组合相对纯支持服务可能稀释利润率（成本构成未披露）' }, { en: 'Subscription GM 75.6%, 74.9% and 72.6% in Q1–Q3 FY27', zh: 'FY27 前三季度订阅毛利率为 75.6%、74.9%、72.6%' }],
          [{ en: 'Hyperscale licensing', zh: '超大规模许可' }, { en: 'Customer buys the NAND; Everpure supplies IP, software, support and some non-NAND parts', zh: '客户采购 NAND；Everpure 提供 IP、软件、支持和部分非 NAND 零部件' }, { en: 'Royalty-like and accretive, but lumpy and tied to customers’ build-outs', zh: '类似特许权使用费，能拉高利润率，但收入起伏且与客户建设节奏挂钩' }, { en: 'Hyperscale GM of 75–85% (company-stated); Q3 FY26 GAAP GM 72.3%, helped by royalties', zh: '超大规模业务毛利率 75–85%（公司自述）；Q3 FY26 GAAP 毛利率 72.3%，得益于特许权使用费' }],
          [{ en: 'Deal and product mix', zh: '交易与产品组合' }, { en: 'Large AI and enterprise deals; QLC capacity tiers (//C, //E) priced against disk', zh: '大型 AI 和企业交易；以磁盘为定价参照的 QLC 容量层（//C、//E）' }, { en: 'Management deliberately runs near the bottom of the range to win share', zh: '管理层有意将毛利率维持在区间底部附近以争取份额' }, { en: 'Core product GM, excluding hyperscale, run at the low end of 65–70% (company-stated)', zh: '不含超大规模业务的核心产品毛利率维持在 65–70% 区间低端（公司自述）' }],
          [{ en: 'Software attach', zh: '软件附加销售' }, { en: 'Portworx, Fusion, Data Intelligence', zh: 'Portworx、Fusion、Data Intelligence' }, { en: 'Close to pure software, but too small today to move the blend', zh: '接近纯软件，但目前规模太小，不足以影响综合毛利率' }, { en: 'Not separately disclosed', zh: '未单独披露' }],
        ]) +
      UI.src({ en: `All margins ${G('epbiz_nongaap', 'non-GAAP')} unless marked GAAP. Source: atlas Ch 29, Table 29.1.`, zh: `除标明 GAAP 者外，毛利率均为${G('epbiz_nongaap', '非 GAAP')}口径。来源：图谱第 29 章表 29.1。` }) +
      UI.callout('caution',
        `<ul><li>“Subscription share fell, so recurring revenue is weakening.” Subscription services still grew 17%, 20% and 19% in Q1–Q3 FY27; product grew faster (55%, 54% and 77%) on post-NAND price rises, larger deals and, from Q3, hyperscale.</li><li>“RPO is all subscription.” It includes undelivered product.</li><li>“Everpure prepaid for its NAND.” True prepaid expenses barely moved ($81.4M against $80.3M at FY26 year-end). The build is in “other receivables”, $784.1M against $250.0M: mainly money owed by contract manufacturers for components Everpure bought and sold on to them, plus tax receivables. Inventory rose too, to $379.5M from $75.9M. Component buying, yes; prepayment, no.</li></ul>`,
        `<ul><li>“订阅占比下降，说明经常性收入在走弱。”订阅服务在 FY27 前三季度仍分别增长 17%、20% 和 19%；产品收入增长更快（55%、54% 和 77%），驱动因素是 NAND 涨价后的提价、更大规模的交易，以及自 Q3 起的超大规模业务。</li><li>“RPO 全是订阅。”它也包含尚未交付的产品。</li><li>“Everpure 预付了 NAND 货款。”真正的预付费用几乎没变（$81.4M，FY26 年末为 $80.3M）。增加的是“其他应收款”：从 $250.0M 升至 $784.1M，主要是 Everpure 买入零部件后转售给代工厂形成的应收款，另有应收退税款。库存也从 $75.9M 升至 $379.5M。是在提前采购零部件，但不是预付货款。</li></ul>`,
        { en: 'Don’t say this', zh: '不要这样说', icon: '!' }) +
      UI.callout('why',
        `<p>Every margin line traces back to a technology choice: who owns the NAND, how much of the drive Everpure designs, and who owns the hardware after the sale. In a NAND upcycle the enterprise array line absorbs the cost — core product GM near the 65% floor and cash tied up in component buying — while hyperscale, where the customer buys the NAND, is insulated. That asymmetry is the tech lens on the P&amp;L.</p>` +
        `<p><strong>The bet now runs to 2028.</strong> In Q3 FY27 Everpure signed an agreement requiring $5.8–6.7B of component purchases during calendar 2028, on top of about $1.1B through calendar 2027. It expects its contract manufacturers to buy substantially all of it, but must cover any shortfall. The atlas’s reading ${UI.claim('judgment')}: this secures supply if the shortage lasts, and adds volume risk if demand or NAND prices fall. The price terms were not in the text the atlas read, so ask about them.</p>`,
        `<p>每一条利润率线都可以追溯到一项技术选择：谁拥有 NAND，Everpure 设计了硬盘的多少部分，以及售后硬件归谁所有。在 NAND 上行周期中，企业阵列业务吸收成本——核心产品毛利率逼近 65% 的下限，现金被零部件采购占用——而由客户自购 NAND 的超大规模业务则不受影响。这种不对称，就是从技术视角看损益表的关键。</p>` +
        `<p><strong>这一押注如今延伸到 2028 年。</strong>Everpure 在 Q3 FY27 签署协议，须在 2028 日历年采购 $5.8–6.7B 的零部件；此外到 2027 日历年底还有约 $1.1B。公司预计几乎全部由其代工厂采购，但若有缺口，须由 Everpure 补足。图谱的解读 ${UI.claim('judgment')}：如果短缺持续，这锁定了供应；如果需求或 NAND 价格下跌，则增加了采购量风险。图谱读到的文本中没有价格条款，这一点值得追问。</p>`) +
      `<h3>${T('If you remember five things', '记住这五点')}</h3>` +
      UI.keypoints([
        ['<strong>Evergreen is a risk transfer that the architecture makes affordable.</strong> Stateless controllers and non-disruptive upgrades let Everpure promise “never migrate again”; the 25% in Evergreen//One is a capacity buffer Everpure carries on its own hardware.',
          '<strong>Evergreen 是一种由架构支撑的风险转移。</strong>无状态控制器和不停机升级让 Everpure 能够承诺“永不迁移”；Evergreen//One 中的 25% 是 Everpure 在自有硬件上承担的容量缓冲。'],
        ['<strong>STaaS moves revenue from upfront to ratable.</strong> The same $1.2M deal books ~$1.0M or ~$0.4M in year one — so read ARR ($2.2B), RPO ($4.2B) and TCV alongside reported growth.',
          '<strong>STaaS 把收入从一次性确认变为按期确认。</strong>同一笔 $1.2M 的交易，第一年确认约 $1.0M 或约 $0.4M——因此要把 ARR（$2.2B）、RPO（$4.2B）和 TCV 与报告增长一起看。'],
        ['<strong>The platform thesis moves switching costs from the box to policy and metadata.</strong> Fusion, Portworx, Everpure Cloud and Data Intelligence (1touch, $125.0M, closed 2026-05-07) — but Fusion reaches only ~8% of customers and the data layer collides with catalog and data-security vendors.',
          '<strong>平台论点把转换成本从设备转移到策略和元数据。</strong>Fusion、Portworx、Everpure Cloud 和 Data Intelligence（1touch，$125.0M，2026-05-07 完成交割）——但 Fusion 只覆盖约 8% 的客户，数据层还与数据目录和数据安全厂商正面相撞。'],
        ['<strong>Hyperscale sells IP, not boxes.</strong> Meta (named in the FY25 10-K) and a second unnamed top-five hyperscaler (signed 2026-08-10, shipments from about mid-2027) buy their own NAND; Everpure earns licence, royalty, support and some parts revenue — gross margin of 75–85% (company-stated), low revenue per exabyte, lumpy.',
          '<strong>超大规模业务卖的是 IP，而不是设备。</strong>Meta（在 FY25 10-K 中被点名）和第二家未具名的前五大超大规模云厂商（2026-08-10 签约，预计 2027 年年中前后出货）自行采购 NAND；Everpure 赚取许可费、特许权使用费、支持费和部分零部件收入——毛利率 75–85%（公司自述）、每 EB 收入低、起伏大。'],
        ['<strong>Margins follow technology and the NAND cycle.</strong> Q3 FY27: revenue +51%, ARR $2.2B, RPO $4.2B, product GM 67.3% vs subscription 72.6% (non-GAAP). Free cash flow swung from −$238M in Q2 to +$265M in Q3, and $5.8–6.7B of component purchases is committed for calendar 2028.',
          '<strong>利润率跟随技术选择和 NAND 周期。</strong>Q3 FY27：收入 +51%，ARR $2.2B，RPO $4.2B，产品毛利率 67.3%、订阅毛利率 72.6%（非 GAAP）。自由现金流从 Q2 的 −$238M 转为 Q3 的 +$265M；公司还承诺在 2028 日历年采购 $5.8–6.7B 的零部件。'],
      ]);
  }

  function finTabs() {
    return [
      { label: { en: 'Revenue by year', zh: '各年收入' }, html: revenueChart() + TB(
        `<ul><li>FY16 $440.3M → FY26 $3,662.8M: (3,662.8 ÷ 440.3)^(1/10) ≈ <strong>23.6% CAGR</strong>, but uneven — FY21 (+2%) and FY24 (+3%) were near-flat transition years.</li><li>FY27 guidance of $5.20–5.21B (+42%) would add about $1.54B at the midpoint; FY21–FY24 added only $1.15B in three years.</li></ul>`,
        `<ul><li>FY16 $440.3M → FY26 $3,662.8M：(3,662.8 ÷ 440.3)^(1/10) ≈ <strong>23.6% 的年复合增长率</strong>，但并不均匀——FY21（+2%）和 FY24（+3%）是近乎持平的转型年份。</li><li>FY27 指引 $5.20–5.21B（+42%）按中值计将新增约 $1.54B 收入；而 FY21–FY24 三年合计只新增 $1.15B。</li></ul>`) +
        UI.src({ en: 'Data: data/ch25_revenue.csv (10-K figures; FY ends late January / early February). FY16–FY18 are as originally reported under ASC 605 (FY17 and FY18 were restated to $739.2M and $1,024.8M under ASC 606), so not strictly comparable; FY22 was a 53-week year. FY27E (hollow bar) = midpoint of $5.20–5.21B guidance dated 2026-11-18 — guidance, not an actual.', zh: '数据：data/ch25_revenue.csv（10-K 数据；财年于 1 月末 / 2 月初结束）。FY16–FY18 为 ASC 605 下的原始报告数（FY17 和 FY18 按 ASC 606 重述后为 $739.2M 和 $1,024.8M），因此不完全可比；FY22 为 53 周财年。FY27E（空心柱）= 2026-11-18 发布的 $5.20–5.21B 指引中值——是指引，不是实际数。' }) },
      { label: { en: 'Product vs subscription', zh: '产品与订阅' }, html: mixChart() + TB(
        `<ul><li>Subscription share rose from 35% (FY23) to 46% (FY25, FY26) as Evergreen//One pulled the mix toward ratable revenue — FY24 product revenue fell 9% while subscription rose 26%.</li><li>It slipped to 40% in the first nine months of FY27 (35% in Q3 alone) because product grew faster, not because subscription shrank.</li></ul>`,
        `<ul><li>随着 Evergreen//One 把收入结构拉向按期确认，订阅占比从 35%（FY23）升至 46%（FY25、FY26）——FY24 产品收入下降 9%，订阅收入增长 26%。</li><li>FY27 前三季度回落至 40%（仅 Q3 单季为 35%），原因是产品收入增长更快，而不是订阅收入萎缩。</li></ul>`) +
        UI.src({ en: 'Data: data/ch29_revenue_mix.csv. * 9M FY27 covers three quarters (Q1–Q3) and is not comparable with the full-year bars. FY25 subscription is derived as total revenue minus product. Shares are computed from these rows.', zh: '数据：data/ch29_revenue_mix.csv。* 9M FY27 仅包含三个季度（Q1–Q3），不能与全年柱直接比较。FY25 订阅收入由总收入减去产品收入推算。占比由上述数据计算。' }) },
      { label: { en: 'ARR and RPO', zh: 'ARR 与 RPO' }, html: arrChart() + TB(
        `<ul><li><strong>Growth.</strong> (2.2 ÷ 1.10)^(1/3.75 years) ≈ 1.20 — ARR has compounded about 20% a year.</li><li><strong>The RPO step.</strong> RPO grew 40% in FY26 (14% in FY25) on large deals and longer Evergreen terms. Some was borrowed: longer renewals slowed FY26 ARR growth to 16% and ${G('epbiz_ndr', 'NDR')} fell from 117% to 113%.</li><li><strong>Sanity check.</strong> Q3 subscription revenue of $512M × 4 ≈ $2.05B sits just below the $2.2B ARR, which also counts on-demand run-rate and late-quarter starts. RPO is about 1.9× ARR.</li></ul>`,
        `<ul><li><strong>增长率。</strong>(2.2 ÷ 1.10)^(1/3.75 年) ≈ 1.20——ARR 以每年约 20% 的速度复利增长。</li><li><strong>RPO 的跃升。</strong>受大额交易和更长 Evergreen 合同推动，RPO 在 FY26 增长 40%（FY25 为 14%）。部分增长是“借来的”：更长的续约期使 FY26 ARR 增速放缓至 16%，${G('epbiz_ndr', '净美元留存率')}从 117% 降至 113%。</li><li><strong>合理性检查。</strong>Q3 订阅收入 $512M × 4 ≈ $2.05B，略低于 $2.2B 的 ARR；ARR 还包含按需收入的年化值和季末才开始的合同。RPO 约为 ARR 的 1.9 倍。</li></ul>`) +
        UI.src({ en: 'Data: data/ch29_arr.csv. RPO is not in the dataset for FY23 end. Q2 and Q3 FY27 ARR are the reported, rounded $2.13B and $2.2B. ARR = annualised active subscriptions plus quarterly on-demand revenue × 4 (Everpure definition).', zh: '数据：data/ch29_arr.csv。数据集中没有 FY23 年末的 RPO。Q2 和 Q3 FY27 ARR 为报告的取整值 $2.13B 和 $2.2B。ARR = 有效订阅年化值 + 季度按需收入 × 4（Everpure 定义）。' }) },
    ];
  }

  Atlas.addSection({
    id: SID, order: 31, group: 'everpure', num: '5',
    kicker: { en: 'Part 5 · Everpure platform & business', zh: '第 5 部分 · Everpure 平台与业务' },
    title: { en: 'How Everpure makes money — subscriptions, platform, hyperscale and the numbers', zh: 'Everpure 如何赚钱——订阅、平台、超大规模业务与财务数字' },
    navTitle: { en: 'Everpure platform & business', zh: 'Everpure 平台与业务' },
    lede: { en: 'Why Evergreen subscriptions depend on the architecture, how the platform layers are meant to compound revenue, what the hyperscaler licensing deals really sell, and how to read Everpure’s revenue, ARR and margins through a technology lens.', zh: '为什么 Evergreen 订阅依赖于架构，平台各层如何实现收入复利增长，超大规模许可交易真正卖的是什么，以及如何从技术视角解读 Everpure 的收入、ARR 和利润率。' },
    minutes: 10, chapters: [22, 23, 28, 29],
    subs: [
      { id: 'evergreen', title: { en: 'Evergreen & consumption models', zh: 'Evergreen 与消费模式' } },
      { id: 'platform', title: { en: 'From array to platform', zh: '从阵列到平台' } },
      { id: 'hyperscale', title: { en: 'The hyperscaler business', zh: '超大规模业务' } },
      { id: 'numbers', title: { en: 'The numbers, through a tech lens', zh: '从技术视角看数字' } },
    ],
    render(root) {
      root.innerHTML =
        UI.sub(SID, 'evergreen', { en: 'Evergreen and consumption models', zh: 'Evergreen 与消费模式' }, evergreenHTML()) +
        UI.sub(SID, 'platform', { en: 'The platform: from storage vendor to data platform', zh: '平台：从存储厂商到数据平台' }, platformHTML()) +
        UI.sub(SID, 'hyperscale', { en: 'The hyperscaler business: licensing a controller, not selling a box', zh: '超大规模业务：授权一颗控制器，而不是卖一台设备' }, hyperscaleHTML()) +
        UI.sub(SID, 'numbers', { en: 'Financial snapshot through a tech lens', zh: '从技术视角看财务快照' }, numbersHTML());
      UI.calculator(root.querySelector(`#${P('calc')}`), calcCfg);
      UI.walkthrough(root.querySelector(`#${P('wt-plat')}`), {
        title: { en: 'Walk the Everpure platform stack', zh: '逐层走读 Everpure 平台' },
        svg: platSvg, modes: platModes,
        note: { en: 'Layer diagram redrawn from atlas Ch 28 (Fig 28.1). Attach figures are the atlas’s illustrative assumptions, not company guidance; customer base: over 14,500 at FY26 year-end (10-K), about 15,000 per the CEO in September 2026.', zh: '分层图据图谱第 28 章（图 28.1）重绘。附加销售数字是图谱的示意假设，并非公司指引；客户总数：FY26 年末超过 14,500 家（10-K），CEO 在 2026 年 9 月称约 15,000 家。' },
      });
      UI.scenarios(root.querySelector(`#${P('scn-hs')}`), {
        prompt: { en: 'Pick a lens on the hyperscale business:', zh: '选择一个视角来看超大规模业务：' },
        items: hsScenarios,
      });
      UI.tabs(root.querySelector(`#${P('tabs-fin')}`), finTabs());
    },
  });
})();
