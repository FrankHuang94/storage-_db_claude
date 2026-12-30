"""Part 2: the six architectures, metadata, and how to choose."""
from zh_exec.lib import *


def client(x, y, w=92, t="Client", s=""): return B(x, y, w, 34 if not s else 42, t, s, "comp", 12.4, 11, pad=3)


def fig_six():
    o = ""
    names = [("Dual controller", "two brains sharing one set of drives", "Wall: the CPUs of one controller pair"), ("Shared nothing", "every node has its own brain and drives", "Wall: node-to-node traffic and rebuilds"), ("DASE", "brains and drives apart; all reach all", "Wall: the network and a minimum scale"),
             ("Parallel file system", "get the map, then go direct to many", "Wall: the metadata server"), ("Object storage", "gateways, an index, masses of drives", "Wall: small objects and listings"), ("SDS / HCI", "storage lives with the virtual machines", "Wall: compute and capacity tied together")]
    for i, (n, s, wall) in enumerate(names):
        x, y = (i % 3) * 241, (i // 3) * 212
        o += R(x, y, 230, 200, "none", 6, fill=SOFT, stroke=RULE) + T(x + 115, y + 22, n, 15, NAVY, "middle", 700) + T(x + 115, y + 40, s, 11.6, INK2, "middle")
        o += L(x + 14, y + 172, x + 216, y + 172, RULE) + T(x + 115, y + 190, wall, 12, RED, "middle", 600)
        c = lambda a, b, w, h, k: R(round(x + a, 1), y + b, w, h, k, 3)
        if i == 0:
            o += c(34, 58, 72, 34, "meta") + c(124, 58, 72, 34, "meta") + T(x + 70, y + 79, "Controller A", 11.6, INK, "middle") + T(x + 160, y + 79, "Controller B", 11.6, INK, "middle") + A(x + 106, y + 75, x + 124, y + 75, both=True)
            for j in range(6): o += c(38 + j * 26, 124, 22, 34, "data")
            o += L(x + 71, y + 92, x + 71, y + 124, GREY) + L(x + 159, y + 92, x + 159, y + 124, GREY) + L(x + 49, y + 118, x + 181, y + 118, GREY)
        elif i == 1:
            for j in range(4): o += c(16 + j * 51, 62, 45, 34, "meta") + c(16 + j * 51, 98, 45, 30, "data") + L(x + 38 + j * 51, y + 128, x + 38 + j * 51, y + 146, GREY)
            o += L(x + 38, y + 146, x + 191, y + 146, GREY, 2) + T(x + 115, y + 162, "east-west network", 11.2, INK2, "middle")
        elif i == 2:
            for j in range(4): o += c(20 + j * 49, 56, 43, 28, "comp") + T(x + 41.5 + j * 49, y + 74, "compute", 10.4, INK, "middle")
            for j in range(4):
                for k in range(2): o += L(x + 41 + j * 49, y + 84, x + 64 + k * 102, y + 128, "#c3ccd6")
            o += c(20, 128, 88, 32, "data") + c(122, 128, 88, 32, "data") + T(x + 64, y + 148, "flash enclosure", 11, INK, "middle") + T(x + 166, y + 148, "flash enclosure", 11, INK, "middle")
        elif i == 3:
            o += c(14, 62, 60, 30, "comp") + T(x + 44, y + 81, "client", 11.6, INK, "middle") + c(144, 56, 72, 28, "meta") + T(x + 180, y + 74, "metadata", 11.6, INK, "middle") + A(x + 74, y + 74, x + 144, y + 70, "1 ask", ORANGE, size=11.2)
            for j in range(4): o += c(20 + j * 49, 128, 43, 30, "data") + A(x + 44, y + 92, x + 41 + j * 49, y + 128, "", BLUE, sw=1.3)
            o += T(x + 172, y + 110, "2 read, write direct", 11, "#1b5fae", "middle")
        elif i == 4:
            for j in range(3): o += c(20 + j * 66, 56, 58, 24, "comp") + T(x + 49 + j * 66, y + 72, "gateway", 11, INK, "middle")
            o += c(20, 90, 190, 26, "meta") + T(x + 115, y + 107, "index: key → location", 11.6, INK, "middle")
            for j in range(8): o += c(20 + j * 24, 126, 20, 32, "data")
        else:
            for j in range(3): o += c(16 + j * 68, 58, 62, 30, "comp") + T(x + 47 + j * 68, y + 77, "VMs", 11.4, INK, "middle") + c(16 + j * 68, 91, 62, 26, "meta") + T(x + 47 + j * 68, y + 108, "storage SW", 10.8, INK, "middle") + c(16 + j * 68, 120, 62, 30, "data")
    o += legend([("#5a6572", "compute and clients"), (ORANGE, "control and metadata"), (BLUE, "data and flash")], 160, 428, 12)
    return svg(434, o)


def fig_dual():
    o = client(0, 74, 104, "Host", "database, VMs")
    o += R(168, 0, 374, 232, "none", 8, fill=SOFT, stroke=RULE) + T(355, 20, "One array", 12.6, INK2, "middle", 600)
    o += B(190, 36, 140, 60, "Controller A (primary)", "handles all I/O", "meta", 13, 11.4, pad=4) + B(380, 36, 140, 60, "Controller B (standby)", "ready to take over", "meta", 13, 11.4, pad=4)
    o += B(210, 116, 138, 36, "NVRAM, first copy", "", "warn", 12.5) + B(362, 116, 138, 36, "NVRAM, second copy", "", "warn", 12.5, pad=4) + B(190, 176, 330, 42, "Shared flash (dual-ported, so both sides can reach it)", "", "data", 12.5)
    o += A(104, 90, 190, 68, "", NAVY) + N(140, 72, 1) + A(262, 96, 279, 116, "", NAVY) + A(300, 96, 410, 116, "", NAVY) + N(330, 106, 2) + A(190, 84, 104, 104, "", "#00997b") + N(140, 108, 3, "#00997b") + A(355, 152, 355, 176, "", NAVY) + N(374, 164, 4) + L(450, 96, 440, 116, GREY, 1.4, "4 3")
    st = [("The host sends a write", NAVY), ("It goes into two persistent memories", NAVY), ("The array replies “done” at once", "#00997b"), ("Later it reduces the data and writes it to flash in bulk", NAVY)]
    for i, (s, c) in enumerate(st):
        o += N(566, 46 + i * 46, i + 1, c) + T(582, 50 + i * 46, s, 12.4, INK, maxw=130, lh=1.25)
    return svg(234, o)


def fig_sn():
    o = ""
    for i in range(5):
        x = i * 104
        lost = i == 3
        o += R(x, 20, 94, 128, "none", 6, fill="#fff" if lost else SOFT, stroke=RED if lost else RULE, dash="5 4" if lost else None)
        o += T(x + 47, 14, f"Node {i + 1}" + (" (failed)" if lost else ""), 12, RED if lost else INK2, "middle", 600)
        o += B(x + 8, 30, 78, 40, "CPU", "metadata slice", "plain" if lost else "meta", 12, 10.8, pad=2)
        for j in range(4):
            o += f'<rect x="{x + 11 + j * 19}" y="82" width="15" height="54" rx="2" fill="{"#e6e9ed" if lost else BLUE}" opacity="{1 if lost else (.95 if j == i % 4 else .28)}"/>'
        o += L(x + 47, 148, x + 47, 168, GREY, 1.5)
    o += L(47, 168, 463, 168, GREY, 3) + T(255, 188, "East-west network: copies, parity, forwarded reads and rebuilds all use it", 12.2, INK2, "middle")
    o += T(536, 26, "If a node fails", 13.4, NAVY, "start", 700)
    for n, yy, s in ((1, 48, "A majority vote rules it out."), (2, 65, "The other nodes rebuild its data\ntogether (many to many, with no\nsingle bottleneck)."), (3, 114, "Until then, performance and\nredundancy are lower.")):
        o += T(536, yy, f"{n}.", 12, INK) + T(549, yy, s, 12, INK, lh=1.36)
    o += T(536, 158, "With 16 nodes, an ordinary\nclient’s reads must be fetched\nfrom another node ~94% of\nthe time.", 12, "#b4480f", "start", 600, lh=1.3)
    return svg(210, o)


def fig_dase():
    o = T(0, 12, "Compute nodes (stateless: if one dies, just replace it)", 12.4, INK2, "start", 600)
    for i in range(4):
        o += B(i * 114, 22, 104, 44, f"Compute node {i + 1}", "stores no data", "comp", 12.2, 11, pad=2)
        for k in range(2):
            o += L(52 + i * 114, 66, 112 + k * 232, 122, "#b9c4cf", 1.3)
    o += f'<rect x="90" y="84" width="276" height="22" fill="#fff"/>' + T(228, 100, "NVMe over Fabrics: any node reaches any drive", 12.2, NAVY, "middle", 600)
    for k in range(2):
        x = k * 232
        o += R(x, 122, 222, 92, "none", 6, fill=SOFT, stroke=RULE) + T(x + 111, 208, "Flash enclosure (redundant paths)", 11.4, INK2, "middle")
        o += B(x + 8, 130, 72, 62, "SCM", "metadata,\nwrite buffer", "meta", 12.4, 11, pad=2) + B(x + 86, 130, 128, 62, "High-capacity QLC", "all the data", "data", 12.4, 11, pad=4)
    o += T(480, 22, "One write", 13.4, NAVY, "start", 700)
    o += N(489, 42, 1) + T(504, 46, "A compute node takes the data,\nstores it redundantly in SCM, and\ncan then answer the application", 12.2, lh=1.3) + N(489, 98, 2) + T(504, 102, "It builds a very wide stripe and\napplies similarity reduction", 12.2, lh=1.3) + N(489, 138, 3) + T(504, 142, "The data moves to cheap QLC", 12.2)
    o += T(480, 172, "For speed, add compute nodes.\nFor capacity, add enclosures.\nNeither forces the other.", 12.8, "#b4480f", "start", 600, lh=1.35)
    return svg(218, o)


def fig_pfs():
    o = ""
    for i in range(3):
        o += B(0, 20 + i * 62, 118, 48, "GPU server", "client built into Linux", "comp", 12.4, 10.8, pad=2)
    o += B(236, 8, 186, 64, "Metadata core", "who has permission, and which servers hold the data", "meta", 14, 11.4)
    for i in range(5):
        o += B(222 + i * 100, 138, 90, 52, f"Data node {i + 1}" if i < 4 else "…", "NVMe server" if i < 4 else "keep adding", "data", 12.4, 11, pad=2)
    o += A(118, 40, 236, 34, "", ORANGE, both=True) + N(176, 34, 1, "#c2540f")
    for i in range(4):
        o += A(118, 106, 236 + i * 100, 138, "", BLUE, sw=1.7, both=False)
    o += N(170, 124, 2, "#1b5fae")
    o += N(452, 16, 1, "#c2540f") + T(468, 20, "First get the map: a “layout”\nthat says how the file was cut up\nand which servers hold the pieces", 12.4, lh=1.3)
    o += N(452, 76, 2, "#1b5fae") + T(468, 80, "Then go direct: read and write many\nservers at once; traffic no longer\nhas to pass through a controller", 12.4, lh=1.3)
    return svg(196, o)


def fig_ec_small():
    pts = [("4 KB", .1), ("16 KB", .4), ("113 KB (ImageNet average)", 2.825), ("256 KB", 6.4), ("1 MB", 25), ("4 MB", 100)]
    o = ""
    for i, (n, v) in enumerate(pts):
        y = 6 + i * 28
        o += T(190, y + 14, n, 12.4, INK, "end", 600 if i == 2 else 400) + f'<rect x="200" y="{y}" width="390" height="19" fill="#eef1f4"/>' + f'<path d="{bar_path(200, y, max(390 * v / 500, 1.2), 19)}" fill="{ORANGE if i == 2 else BLUE}"/>'
        o += T(600, y + 14, f"{v:.3g} GB/s, {v / 5:.2g}%", 12.4, INK, "start", 600 if i == 2 else 400)
    return svg(178, o)


HEAD = ["Architecture", "Data-<br>base", "VMs", "Backup", "HPC", "Training<br>reads", "Check-<br>point", "KV<br>cache", "RAG", "Archive"]
MAT = [("Dual controller", "221001120"), ("Shared nothing", "112122111"), ("DASE", "112222211"), ("Parallel file system", "000222100"), ("Object storage", "002011122"), ("SDS / HCI", "121000010"), ("Cloud block", "221000010")]


def matrix():
    c = {"2": ("●", "#0b3a5c", "#cfe2f7"), "1": ("◐", "#5a6572", "#eef4fb"), "0": ("○", "#aab4bf", "#ffffff")}
    h = "".join(f"<th style='text-align:{'left' if i == 0 else 'center'};padding:1.3mm 1mm 1.3mm {'2mm' if i == 0 else '1mm'}'>{x}</th>" for i, x in enumerate(HEAD))
    b = "".join(f"<tr><td><b>{n}</b></td>" + "".join(f"<td style='text-align:center;background:{c[v][2]};color:{c[v][1]};font-size:13pt;line-height:1.2;font-family:Noto Sans CJK SC'>{c[v][0]}</td>" for v in s) + "</tr>" for n, s in MAT)
    return f"<table class='big'><colgroup><col style='width:21%'>{'<col style=width:8.77%>' * 9}</colgroup><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>"


PAGES = [
    Page(2, "Six architectures, one question: where is the state?", "An architecture decides who looks after the data and metadata, and by which path they are reached. Get that clear and you can read any vendor’s diagram.",
         FIG(fig_six(), "The six mainstream architectures, each with its “wall”: the bottleneck that more hardware does little to fix."),
         P("**Why six?** Each was designed around whatever was most expensive at the time. In the 1990s that was disks and administrators, so storage was pooled into shared arrays. In the 2000s it was scale, so ordinary servers were joined into clusters. Today it is GPU time, so compute and flash are split apart to keep every path clear."),
         TBL(["Architecture", "Who owns the data", "Path of one read", "Products"], [["Dual controller", "One controller pair, jointly", "Host → controller → flash", "FlashArray, PowerStore"], ["Shared nothing", "Each node holds its slice", "Host → (any node) → the node with the data", "PowerScale; WEKA (without the relay)"], ["DASE", "Nobody; all can reach it", "Host → any compute node → flash enclosure", "VAST"], ["Parallel file system", "The data nodes", "Ask metadata, then go direct to data nodes", "Lustre, EXA"], ["Object", "The nodes, via an index", "App → gateway → pieces from several nodes", "S3, FlashBlade"], ["SDS / HCI", "The local machine first", "VM → this server or a neighbor", "Nutanix, vSAN"]], [17, 25, 37, 21], "small"),
         BOX("semi", "Processors went the same way. Single cores ran out of clock speed, so designs turned to many cores; many cores were choked by memory bandwidth, so designs turned to chiplets and separate memory pools. Each new storage architecture, too, tears down the shared bottleneck of the one before."),
         src="Atlas Ch 13, 24, 51", short="The six architectures at a glance", key="six"),
    Page(2, "Dual controllers: home of the enterprise database", "Two controllers share one set of flash; if one fails, the other takes over. FlashArray, Dell PowerStore and NetApp AFF all belong here.",
         FIG(fig_dual(), "The journey of one write, using FlashArray as the example. Step 3 is the key: the array replies once the data is in two persistent memories, without waiting for flash, so latency can stay below a millisecond."),
         TBL(["", "What to know"], [["**Where it wins**", "Latency is low and steady; it is simple, with no cluster network; the technology is mature and suits databases and VMs"], ["**Its wall**", "Every read and write passes through one controller pair, so the CPU is the ceiling; throughput is far below scale-out systems in the TB/s class"], ["**If something fails**", "If a controller fails, its partner takes over and I/O pauses for a few seconds; a software defect can hit both sides at once"], ["**Products**", "FlashArray, PowerStore, PowerMax, NetApp AFF, HPE Alletra, IBM FlashSystem"]], [18, 82]),
         H("What Everpure does differently: it normally runs at half strength"),
         P("All of a FlashArray’s ports work, but normally the primary controller does the processing while the other stays in sync, on standby. That seems to waste half the CPU. What it buys is that **performance does not drop when one controller fails**, and that replacing a controller is just a planned switchover. (The 2026 //XL190 Turbo mode is an exception: it lets the standby controller help with reads.) And because the controllers hold no data, Evergreen can promise upgrades without downtime."),
         P("The objection is fair too: competitors run both controllers at once and are faster day to day. The question is what is left after one fails, if the two together were already running at 70%."),
         BOX("ask", "“After one controller fails, how much performance is left? Is the number on your datasheet for one controller, or for the two together?”"),
         src="Atlas Ch 14, 23", short="Dual-controller arrays", key="dual"),
    Page(2, "Shared nothing: add a server, get more of everything", "Each node brings its own CPU, memory and drives, and they work together over the network. Dell PowerScale, WEKA, Ceph and Nutanix all work this way.",
         FIG(fig_sn(), "Data is cut up and spread over all the nodes. Where it goes is computed by a formula, not looked up in a table, so adding a node moves only a small part of the data."),
         TBL(["", "What to know"], [["**Where it wins**", "It scales linearly on commodity servers and is easy to start with; there is no single controller bottleneck; all nodes share the rebuild"], ["**Its wall**", "Performance and capacity are bought together; east-west traffic swells with scale; the number of nodes is limited (published limits run from 24 to 252)"], ["**If something fails**", "Losing a node means losing a batch of drives and rebuilding a lot of data; if the network splits, the minority side stops accepting writes, so that two “truths” cannot arise"]], [18, 82]),
         P("**Bundled scaling is what rivals attack most.** Short only of capacity? You must buy the CPUs too. Short only of performance? You must buy more drives. The larger the system, the more sits idle. That is exactly the selling point of DASE, on the next page."),
         P("**It is evolving as well.** WEKA spreads its metadata over every core and lets clients find the right node directly, which avoids the single-head problem of traditional NAS. Two shared-nothing products can be engineered very differently."),
         BOX("warn", "Everpure’s FlashBlade//S is not “shared everything”. The company calls it partitioned-writer: each blade is responsible for its own partition of the metadata, while flash management is pooled. Call it shared-everything and an engineer will correct you on the spot."),
         BOX("key", "When you hear “linear scaling”, ask how many nodes were tested, and by what percentage performance really rose each time the number of nodes doubled."),
         BOX("ask", "“After losing a node, how long does the rebuild take? What latency do clients see in the meantime?”"),
         src="Atlas Ch 15, 24", short="Shared-nothing clusters", key="sn"),
    Page(2, "DASE: split compute from flash, scale each separately", "Disaggregated shared everything was pioneered and named by VAST. Compute nodes keep no state; all the data and metadata sit in shared flash that every node can reach.",
         FIG(fig_dase(), "Any compute node can read and write any drive directly, so the question of who owns a piece of data does not arise. SCM is a small layer of very fast, high-endurance flash."),
         TBL(["", "What to know"], [["**Where it wins**", "Performance and capacity are bought separately; a node can be replaced without moving data; global deduplication and very wide erasure coding (146+4, about 2.7% overhead) bring down the cost of QLC"], ["**Its wall**", "Every read and write crosses the back-end network; a whole flash enclosure (DBox) is one failure domain; to use the widest stripe and still survive losing an enclosure takes at least 75 of them, so a small cluster must choose one or the other"], ["**If something fails**", "Losing a compute node is hardly noticed; losing an enclosure reaches much further and has to be covered by stripes that span enclosures"], ["**Products**", "VAST; NetApp AFX and HPE X10000 have adopted a similar shared-media approach"]], [18, 82]),
         P("**When is its advantage greatest?** When a workload needs an extreme mix of performance and capacity: a huge volume with little access, or the reverse. If the need happens to match the proportions of a standard server, the cost gap between DASE and shared nothing is small."),
         BOX("semi", "Think of it as memory pooling. CPU and memory are no longer soldered to the same board but share a large pool over a fast interconnect. The benefit and the price are the same too: utilization goes up, and the interconnect becomes the lifeline."),
         BOX("warn", "Everpure has no DASE product. FlashBlade//EXA takes a different approach: clients bypass the controllers and go straight to the data nodes, which is closer to the parallel file system on page @@pfs@@."),
         BOX("ask", "“What happens when a whole flash enclosure goes offline? At our scale, how wide can the stripe be, and what is the real overhead?”"),
         src="Atlas Ch 16, 42, 45; stripe width and enclosure counts are company-stated by VAST", short="DASE: compute and flash apart", key="dase"),
    Page(2, "Parallel file systems: get the map, then go direct", "Supercomputing centers have done it this way for more than twenty years, and it is now one of the main choices for AI training. Lustre (DDN) and IBM Storage Scale are the veterans; EXA is the newcomer.",
         FIG(fig_pfs(), "The control path and the data path are separate. The metadata server answers only once per file; after that, thousands of clients can talk to thousands of drives at the same time."),
         P("**Why it is fast.** A file is cut into stripes spread over many servers, so total bandwidth is roughly the sum of all of them. More than 60% of the Top500 supercomputers use Lustre."),
         P("**Why it is hard to run.** Traditional designs put the intelligence in the client. Every GPU server needs a dedicated kernel module, and every operating-system upgrade has to wait for that module to catch up. The metadata server easily becomes a bottleneck too: when ten thousand processes create files at once, a long queue forms."),
         TBL(["", "Lustre (DDN EXAScaler)", "pNFS (FlashBlade//EXA)"], [["Client", "Dedicated kernel module", "Built into Linux; nothing to install"], ["Metadata", "Dedicated servers; can be sharded", "Purity key-value database, spread over the blades"], ["Consistency", "Stricter; suits many processes writing one file", "Looser, in exchange for simpler operations"], ["Track record", "NVIDIA’s own clusters, national laboratories", "Launched in 2025; few references so far"]], [15, 42, 43]),
         P("**EXA’s bet** is that customers will give up a little strictness in the semantics in return for not having to maintain a special client. For a newly built AI cluster that usually holds. For a laboratory with a large stock of Lustre jobs and scripts, it may not."),
         BOX("ask", "“How many files can you create per second? And in one directory?” Everyone has a bandwidth number; the metadata number is the real test."),
         src="Atlas Ch 8, 17, 27; Lustre share: ACM TOS, 2025-06", short="Parallel file systems and pNFS", key="pfs"),
    Page(2, "Object storage and SDS: cheap and open, at a price", "Object storage was built for scale and is turning from a cheap warehouse into the front door for AI data. Software-defined storage takes the “box” out of the business.",
         H("Object storage: a flat namespace in return for almost unlimited scale"),
         P("It has three parts: stateless S3 gateways, an index that turns a key into a location, and nodes that hold the pieces of data. It has no directories, no editing in place and no locks. Giving those up is exactly what lets it grow. Amazon S3 alone holds more than 500 trillion objects."),
         TBL(["Strengths", "Weaknesses", "What has changed in the last two years"], [["Lowest cost per TB; erasure coding across regions; every tool speaks S3", "Inefficient with small objects; slow to list; not for databases", "All-flash object storage and S3 over RDMA have appeared, so objects now feed GPUs directly; MinIO stopped maintaining its free edition, so customers must pay or migrate"]], [31, 28, 41]),
         H("Software-defined storage (SDS) and hyperconverged infrastructure (HCI)"),
         P("SDS sells only the storage operating system; the customer or a partner supplies the hardware. Ceph, VAST and WEKA all work this way. HCI goes a step further and puts storage and virtual machines on the same servers; Nutanix and VMware vSAN are the examples. The licensing changes that Broadcom made after buying VMware have pushed many customers toward Nutanix, public cloud and external arrays."),
         TBL(["The contest of business models", "Software only", "Appliance"], [["Gross margin", "High, close to a software company", "Lower, but more gross-profit dollars per deal"], ["NAND risk", "Holds no inventory; customers or partners absorb price rises", "Carries the risk itself, but can use inventory to win on delivery"], ["Control", "Depends on other companies’ servers; a heavy compatibility burden", "Tuned as one, from media to software"], ["Examples", "VAST, WEKA, Nutanix", "Everpure, NetApp, DDN (for now)"]], [21, 39, 40]),
         BOX("semi", "Software-only is like Arm: it collects license fees and has beautiful margins. An appliance vendor is like a system maker that carries inventory. In a shortage, whoever has inventory or a long-term contract delivers first; when prices turn, whoever stocked up suffers first."),
         P("The line is blurring. WEKA has started to sell its own appliance, and DDN plans to offer EXAScaler 7 as software for third-party servers in the first half of 2027. The market may reward vendors that can offer both."),
         BOX("ask", "“How large is our average object? How many times a day do we list directories?” Those two answers largely decide whether object storage will feel fast or slow."),
         src="Atlas Ch 9, 18, 19, 47; S3 scale: AWS, 2026-03", short="Object storage, SDS and HCI", key="obj"),
    Page(2, "Metadata: the bottleneck you cannot see", "Metadata is data about data: names, permissions, sizes, locations. AI workloads often stall not because data is slow to move but because it is slow to find.",
         FIG(fig_ec_small(), "On the same 500 GB/s system, the smaller the files, the less bandwidth it can deliver. With 100,000 metadata operations a second, it reaches less than 1% of its potential on 113 KB images.", "Worked example: 4 metadata operations per file, 500 GB/s of data bandwidth, 100,000 metadata operations a second. At 1 million a second, 113 KB files reach about 28 GB/s."),
         P("To open a file, the system looks up the directory, checks permissions and gets the location; only then does it read the data, and finally it closes the file. With large files this overhead can be ignored. With millions of 100 KB images, or ten thousand processes creating checkpoint files at once, it becomes the main event."),
         TBL(["Where the metadata is kept", "Example", "Price paid"], [["On one dedicated server", "Traditional NAS, early Lustre", "The ceiling of a single machine"], ["Hashed across all nodes", "WEKA", "Renames and listings must ask many nodes"], ["In shared high-speed flash", "VAST", "Depends on SCM and the network"], ["In a distributed key-value database", "FlashBlade, EXA", "Background housekeeping uses up resources"]], [34, 30, 36]),
         H("Three ideas from distributed systems, while we are here"),
         UL(["**Consistency.** After a write, when can others read the new value? Primary storage chooses “immediately” and pays in latency.", "**Majority vote (quorum).** Three votes tolerate one failure; five tolerate two. That is why two active sites need a third-party witness. Without one, a broken network leaves only bad choices: stop one or both sites, or risk “split brain”.", "**“Eleven nines” of durability** is calculated from a model; only the nines of availability are measured. What really loses data is usually a correlated failure, such as one batch of bad firmware."]),
         BOX("ask", "“Where is your metadata kept, and how does it scale? What happens with a hundred million small files in one directory?”"),
         src="Atlas Ch 20, 21", short="Metadata and consistency", key="meta"),
    Page(2, "No design does everything: workloads × architectures", "Latency workloads (databases, VMs) and bandwidth workloads (HPC, training) sit almost at opposite ends of the table. AI spans several columns, so “AI storage” is a portfolio question.",
         matrix(),
         '<p style="font-family:\'Source Sans 3\',\'Noto Sans CJK SC\',sans-serif;font-size:9.8pt;color:#5a6572;margin-top:-1mm"><span class="sy">●</span> natural fit &ensp;<span class="sy">◐</span> workable, with conditions &ensp;<span class="sy">○</span> poor fit &ensp; <span class="tag">atlas judgment</span></p>',
         H("Five questions that almost pick the architecture for you"),
         TBL(["Ask first", "If the answer is…", "Lean toward"], [["**How big?**", "Under about 2 PB, a few dozen hosts / several PB and more, a thousand clients or more", "Dual controller / scale-out, DASE, parallel or object"], ["**Which protocol?**", "Block / S3 / many machines writing the same files", "Dual controller / object / parallel file system"], ["**Latency or bandwidth?**", "p99 under 1 ms / total bandwidth in TB/s", "The one with the shortest path / the one with the most parallel paths"], ["**How large a blast radius is acceptable?**", "Small / a large pool is fine if it is more efficient", "Several small arrays / one large cluster with wide stripes"], ["**Who will run it?**", "Few people / an HPC team", "An appliance or the cloud / a Lustre-type system"]], [23, 41, 36]),
         P("Suppose a drug company has 300 TB of SQL databases, 2 PB of genome files and a training cluster with 64 GPUs. The three workloads fall in three different columns, and the sensible answer is usually two or three systems. If a proposal says one system covers everything, find the column in which it cuts corners."),
         BOX("key", "Everpure covers five of the six architectures (HCI through partners such as Nutanix); only DASE is missing. Rather than argue about whose architecture is more advanced, ask which cell of the table the deal falls in."),
         src="Atlas Ch 24", short="Workloads × architectures", key="matrix"),
]
