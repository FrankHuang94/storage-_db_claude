"""Opening pages: cover, how to use + contents, ten conclusions, one-page map, ten numbers."""
from .lib import *


def cover():
    rows = [("AI 数据平台与智能体", .16), ("数据管理", .2), ("控制平面", .24), ("KV 缓存", .28), ("文件 · 对象 · 并行", .34), ("阵列软件  Purity", 1), ("闪存管理  DirectFlash", 1), ("NAND 介质", .4)]
    s, y = "", 0
    for i, (t, o) in enumerate(rows):
        hot = o == 1
        s += f'<rect x="0" y="{y}" width="712" height="44" fill="{"#257de0" if hot else "#ffffff"}" opacity="{1 if hot else o * .32:.2f}"/>'
        s += T(18, y + 28, t, 16, "#ffffff", "start", 700 if hot else 400)
        y += 48
    return (f'<div style="padding:34mm 20mm 0"><div style="font-size:11pt;color:#a9c4dc;font-weight:500">EVERPURE TECH ATLAS · 中文高管速读版</div>'
            f'<div style="font-size:35pt;line-height:1.28;font-weight:700;margin-top:7mm">Everpure<br>与 AI 存储</div>'
            f'<div style="font-size:14.5pt;line-height:1.7;margin-top:6mm;color:#dbe7f1">用近七十页和十四张图解读懂存储技术、Everpure 的护城河、<br>竞争对手，以及背后的战略含义</div>'
            f'<div style="margin-top:20mm;width:170mm">{svg(y, s)}</div>'
            f'<div style="font-size:8.6pt;color:#a9c4dc;margin-top:3.5mm">存储价值栈的八层。高亮两层是 Everpure 真正自有的核心：阵列软件与闪存管理。</div>'
            f'<div style="position:absolute;bottom:17mm;left:20mm;right:20mm;font-size:8.6pt;line-height:1.75;color:#a9c4dc;border-top:.25mm solid #3c6485;padding-top:3.5mm">'
            f'内容截至 2026 年 12 月 23 日，仅使用公开信息。Everpure 原名 Pure Storage，2026 年 2 月更名，NYSE 代码 P（原 PSTG）。<br>'
            f'本册浓缩自 Everpure Tech Atlas 全书 62 章；每页页脚注明对应章节与主要来源。不构成投资建议。</div></div>')


def fig_map():
    o = ""
    rows = [
        ("负载", "谁在用存储", ["数据库 / 虚拟机", "备份与归档", "AI 训练", "推理与智能体"], "comp", "买家按负载划分，不按技术划分"),
        ("数据服务", "管理与理解数据", ["设备群管理", "数据目录与治理", "向量检索 / RAG"], "meta", "Fusion、Pure1、Portworx、\nData Intelligence（起步阶段）"),
        ("架构", "状态放在哪里", ["双控制器", "无共享", "DASE", "并行文件", "对象", "SDS / HCI"], "data", "FlashArray、FlashBlade、EXA；\n六种架构中唯独没有 DASE"),
        ("协议与网络", "数据怎么走", ["块", "文件", "对象 S3", "以太网 / RDMA", "GPU 直连"], "comp", "跟随行业标准，\n受 NVIDIA 参考设计牵引"),
        ("设备", "谁来管理闪存", ["通用 SSD：每块盘自管", "裸 NAND 模块：系统统管"], "data", "DirectFlash 自研模块；\n这是最独特的资产"),
        ("介质", "比特存在哪里", ["NAND 闪存", "HDD 磁盘", "磁带"], "comp", "外购 NAND，没有晶圆厂；\n受周期影响"),
    ]
    y = 26
    o += T(108, 14, "行业全景", 12, INK2, "start", 600) + T(530, 14, "Everpure 的位置", 12, BLUE, "start", 600)
    for i, (a, b, items, k, e) in enumerate(rows):
        h = 58
        o += T(0, y + 25, a, 14, NAVY, "start", 700) + T(0, y + 43, b, 10.5, INK2)
        x0, wtot = 108, 404
        n = len(items); ww = (wtot - 6 * (n - 1)) / n
        for j, it in enumerate(items):
            o += B(round(x0 + j * (ww + 6), 1), y, round(ww, 1), h - 10, it, "", k, 11.8 if n < 6 else 11, pad=4)
        o += T(530, y + 20, e, 11, INK, lh=1.45)
        o += L(0, y + h - 3, 712, y + h - 3, RULE) if i < len(rows) - 1 else ""
        y += h + 5
    y += 6
    o += T(0, y + 14, "三股外力", 14, NAVY, "start", 700)
    fw = (604 - 16) / 3
    for j, (t, s) in enumerate([("NVIDIA", "认证与参考设计决定谁能进入 AI 交易"), ("超大规模云厂商", "自建存储，只买零部件与 IP"), ("NAND 厂商", "价格周期决定阵列厂商的毛利与现金")]):
        o += B(round(108 + j * (fw + 8), 1), y - 8, round(fw, 1), 50, t, s, "warn", 12.5, 10.5)
    return svg(y + 46, o)


PAGES = [
    Page(0, "封面", "", cover(), cls="cover"),
    Page(0, "怎么用这份速读", "",
         COLS(P("读者设定：懂芯片、NAND 基础、数据中心经济性和交易，但不熟悉存储系统。目标不是会做，而是**能在白板上讲清原理、说出取舍、问出好问题**。") +
              P("每页标题就是结论，页脚注明出处。十四张**图解**把最难用文字讲清的机制画了出来，并标明哪些有据可查，哪些是简化或推断。"),
              TBL(["时间", "怎么读"], [["10 分钟", "第 @@ten@@–@@nums@@ 页：十句话、全景图、十个数字"], ["1 小时", "再读第二、三部分：架构与 Everpure"], ["半天", "通读，最后用第 @@dont@@–@@glos@@ 页自测"], ["会前一晚", "第 @@ask@@–@@dont@@ 页的提问与避坑清单"]], [26, 74]), "1.05fr 1fr"),
         P("**数字标签：**{公司自述} 来自厂商、未经独立核实；{媒体报道} 来自媒体；{算例} 是按注明假设推算；{本图谱判断} 是分析意见。{推算} 与 {示意} 分别是由公开数字推出和仅供说明。没有标签的数字，来源见页脚；量级范围为图谱综合估计。引用数字时，请连同日期和标签一起说。"),
         '<div class="tgs">%%TOC%%</div>', src="图谱第 0.1 章", cls="toc"),
    Page(0, "如果只记住十句话", "全书结论。后面每一部分都在解释其中的两三句。",
         OL([
             "**存储设计是在掩盖一道悬崖。** 内存响应约 100 纳秒，闪存约 100 微秒，相差约 1,000 倍。缓存、日志、并行，都是为了让应用感觉不到这道落差。",
             "**架构之争只有一个问题：数据和元数据放在哪里，归谁所有。** 主流架构有六种，每一种都有主场，也都有一堵扩展不过去的“墙”。",
             "**Everpure 真正独特的是闪存管理。** 它用一个全局软件层直接管理裸 NAND，别人则在每块 SSD 里各管各的。结果是更大的模块、更少的浪费，以及一项可以单独授权的 IP。",
             "**Evergreen 把架构变成了商业模式。** 控制器不存状态，才能原地更换；能原地更换，才敢卖永续升级的订阅。订阅 ARR 已达 US$2.2B。",
             "**收入主体仍是阵列。** Q3 FY27 收入 US$1.46B，增长 51%，其中产品增长 77%。超大规模授权毛利高，但公司没有披露金额。",
             "**“AI 存储”至少是八种负载。** 真正吃存储的是检查点保存与恢复，以及推理的 KV 缓存；读训练文本反而很轻。",
             "**NVIDIA 是 AI 交易的看门人。** 不在它的认证名单上，往往进不了门。FlashBlade//EXA 目前只有入门级认证，最多对应 256 块 GPU。",
             "**对手分两类。** VAST、WEKA、DDN 握有最大的 GPU 集群客户；Dell、NetApp、HPE 靠装机基础、渠道和捆绑守住企业市场。",
             "**NAND 周期是所有人的共同变量。** 合约价按预测复合，一年半涨到约 4.4 倍；2027 年是否回落有争议。Everpure 已承诺在 2028 年采购 US$5.8–6.7B 元器件。",
             "**价值正在向两头移动。** 往上是数据目录与治理，往下是网络与 DPU。中间的“存储盒子”要证明自己不会被商品化。",
         ], "ten"),
         BOX("key", "把第 2、3、7 句讲清楚，就足以和产品经理、工程负责人开始一场有质量的对话。"),
         key="ten", src="综合图谱各章。财务数字：Everpure Q3 FY27 新闻稿，2026-11-18；10-Q，2026-12-09"),
    Page(0, "一张图看懂整个领域", "自下而上是一个堆栈。Everpure 的特别之处在于它做得很“低”（自己管理闪存），也做得很“宽”（两大阵列家族加订阅）。",
         FIG(fig_map(), "蓝色是数据与闪存，橙色是元数据与控制，灰色是负载与网络，红色是外部力量。后文的图都沿用这套颜色。"),
         H("看这张图的三种方法"),
         UL(["**从下往上看技术**：每多穿过一层，就多一份延迟；每多掌握一层，就多一份利润。", "**从左往右看竞争**：VAST 从架构层往上爬，NVIDIA 从网络层往上压，云厂商把整个堆栈自己做了。", "**从右边看 Everpure**：下面三层最扎实，最上面两层刚起步。"]),
         BOX("semi", "Everpure 的做法类似把内存控制器收进自己的芯片：不买带控制器的成品 SSD，而是买 NAND 颗粒，自己写调度。换来全局优化，代价是要自己认证每一代 NAND，并承担供应风险。"),
         src="图谱第 0.2、13、54 章"),
    Page(0, "十个必须记住的数字", "每个数字都带日期。口径不同的数字不能直接相比，尤其是私营公司的承诺额、ARR 与上市公司的收入。",
         TBL(["数字", "是什么", "为什么重要", "来源"], [
             ["**US$1.46B**，+51%", "Everpure Q3 FY27 收入（截至 2026-11-01）", "产品 +77%，订阅 +19%；FY27 指引 US$5.20–5.21B，约 +42%", "公司，2026-11-18"],
             ["**US$2.2B / 4.2B**", "订阅 ARR / 已签约未确认收入（RPO）", "同比 +20% / +44%，ARR 是经常性收入底盘，RPO 是在手合同", "公司，2026-11-18"],
             ["**67.3% / 72.6%**", "产品 / 订阅毛利率（非 GAAP）", "NAND 成本与定价策略直接体现在这里", "公司，2026-11-18"],
             ["**8.8%，第 4 名**", "3Q26 外置企业存储份额", "一年前为 7.9%；Dell 以 23.9% 居首", "IDC，2026-12-10"],
             ["**300 TB**", "最大 DirectFlash 模块", "已出货的最大标准 SSD 为 245.76 TB", "10-K FY26；Micron，2026-05"],
             ["**877.5 GiB/s**", "EXA 检查点写入，MLPerf Storage v3.0", "参测者中第一；VAST、WEKA、DDN 没有参加", "MLCommons，2026-09"],
             ["**≤256 块 GPU**", "EXA 在 NVIDIA 认证名单上的级别", "Foundation 入门级；三家主要对手各级都有", "NVIDIA，2026-12 读取"],
             ["**US$5.8–6.7B**", "2028 日历年元器件采购承诺", "超过 FY27 全年收入指引；锁定供应，也锁定风险", "10-Q，2026-12-09"],
             ["**US$30B / >US$0.5B**", "VAST 估值 / 承诺 ARR {公司自述}", "约 60 倍，衡量 AI 原生厂商预期有多高", "CNBC、VAST，2026-04"],
             ["**2.4%**", "存储占 AI 基础设施支出的比例", "占比很小，却能让全部 GPU 停下来等", "IDC，1Q26"],
         ], [19, 27, 34, 20], "big"),
         BOX("warn", "GiB 不是 GB。877.5 GiB/s 约等于 942 GB/s，差约 7%。在工程师面前混用单位，会立刻损失可信度。"),
         key="nums", src="图谱第 0.2、29、40、41、45 章"),
]
