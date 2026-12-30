"""图解 6: half of an eight-GPU server, drawn twice. Same board, two routes for the same gigabyte."""
from common import *

H = tr(850, 850)
S = new(H, "p6", tr("服务器里面：数据绕路与直达", "Inside the server: the detour and the direct way"), tr("两块相同的主板布局：网卡、PCIe 交换芯片、CPU、内存条、四块带 HBM 的 GPU。左边红线从网卡经 CPU 到内存再回来到 GPU；右边红线从网卡经交换芯片直接到 GPU。", "Two identical boards with a NIC, a PCIe switch, a CPU, memory modules and four GPUs with HBM. Left, the red line runs from the NIC through the CPU to memory and back to the GPU. Right, it runs from the NIC through the switch straight to the GPU."))


def board(ox, gds):
    P = lambda x, y: (ox + x, y)
    R(S, ox + 14, 84, 442, 470, "#F2F7F4", "#6E9C86", 1.4, 8)
    # CPU and DIMMs
    R(S, ox + 170, 104, 120, 92, "#D5DBE1", INK, 1.3, 4); R(S, ox + 188, 118, 84, 64, "#AEB7C0", INK, 1, 3)
    for k in range(4):
        for sx in (ox + 118 - k * 24, ox + 328 + k * 24):
            R(S, sx, 100, 14, 100, C["mem"][1], C["mem"][2], 1, 1.5)
            for j in range(5):
                R(S, sx + 3, 107 + j * 18, 8, 13, C["mem"][3], None, 0, 1)
    # PCIe switch
    R(S, ox + 186, 288, 88, 58, "#C3CBD3", INK, 1.3, 4); R(S, ox + 202, 300, 56, 34, "#8D97A1", INK, .9, 2)
    # NIC card with cage
    R(S, ox + 30, 282, 84, 70, "#3E8E6B", INK, 1.2, 3); R(S, ox + 66, 300, 34, 34, "#8D97A1", INK, .9, 2); R(S, ox + 22, 296, 32, 42, "#B9C1CA", INK, 1.1, 2)
    # links
    for a in ([(230, 196), (230, 288)], [(114, 317), (186, 317)], [(230, 346), (230, 392)], [(170, 150), (132, 150)], [(290, 150), (328, 150)]):
        S.raw(f'<path d="M{ox+a[0][0]} {a[0][1]}L{ox+a[1][0]} {a[1][1]}" stroke="#7B8591" stroke-width="7"/>')
    S.raw(f'<path d="M{ox+74} 392H{ox+398}" stroke="#7B8591" stroke-width="7"/>')
    for g in range(4):
        gx = ox + 30 + g * 106
        S.raw(f'<path d="M{gx+44} 392V424" stroke="#7B8591" stroke-width="7"/>')
        R(S, gx, 424, 92, 106, "#DDE3E9", INK, 1.3, 4); R(S, gx + 26, 440, 40, 74, "#8D97A1", INK, 1, 2)
        for k in range(4):
            for sx in (gx + 6, gx + 70):
                R(S, sx, 440 + k * 19, 16, 16, C["mem"][1], C["mem"][2], .9, 1.5)
    p = lambda pts: S.path_arrow([(ox + a, b) for a, b in pts], FORCE, 5, 13, px=True)
    if gds:
        p([(4, 317), (230, 317), (230, 392), (74, 392), (74, 432), (47, 432), (47, 446)])
    else:
        p([(4, 311), (223, 311), (223, 164), (134, 164)])
        p([(134, 134), (238, 134), (238, 392), (74, 392), (74, 432), (47, 432), (47, 446)])


board(0, False); board(480, True)
S.raw(f'<path d="M480 12V566" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, 32, tr("左", "Left"), 20, 700, fill="#0b3a5c"); S.text(tr(56, 72), 32, tr("传统路径：先进内存，再出内存", "Traditional: into memory, then out again"), 20, 600)
S.text(24, 58, tr("数据绕上去一趟，CPU 的线被走了两次。", "The data makes a trip up and back; the CPU’s link is used twice."), 14.5, 400, fill=SOFT)
S.text(504, 32, tr("右", "Right"), 20, 700, fill="#0b3a5c"); S.text(tr(536, 566), 32, tr("GPUDirect：在交换芯片拐弯", "GPUDirect: turn at the switch"), 20, 600)
S.text(504, 58, tr("CPU 只发命令，数据不进它的内存。", "The CPU gives the orders; the data never enters its memory."), 14.5, 400, fill=SOFT)
lab(S, 26, (252, 176), (284, 232), "l", "CPU"); lab(S, 25, (359, 190), (356, 232), "l", tr("内存 DRAM", "DRAM"))
lab(S, 27, (258, 330), (316, 344), "l", tr("PCIe 交换芯片", "PCIe switch"))
lab(S, 2, (84, 290), (60, 250), "l", tr("网卡，与 GPU 挂在|同一颗交换芯片下", "NIC on the|GPUs’ switch"))
lab(S, 23, (182, 470), (152, 580), "l", "GPU"); lab(S, 24, (320, 490), (262, 580), "l", tr("显存 HBM", "GPU memory (HBM)"))

y0 = 606
S.raw(f'<path d="M0 {y0}H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, y0 + 32, tr("同一个 GPU 收 1 GB 数据，各处要搬多少？", "One GPU receives 1 GB. How much has to be moved in each place?"), 20, 650)
hd = [tr((330, "传统路径"), (330, "Traditional path")), (600, "GPUDirect")]
for x, t in hd:
    S.text(x, y0 + 64, t, 15, 650, fill=SOFT)
rows = [(tr("进出内存条", "in and out of DRAM"), 2, 0), (tr("经过 CPU 的 PCIe 口", "through the CPU’s PCIe port"), 2, 0), (tr("经过网卡", "through the NIC"), 1, 1)]
for i, (n, a, b) in enumerate(rows):
    y = y0 + 76 + i * 30
    S.text(310, y + 16, n, 15, 500, "end")
    for x, v in ((330, a), (600, b)):
        if v:
            R(S, x, y, v * 80, 21, C["mem"][1] if i == 0 else C["host"][1], C["mem"][2] if i == 0 else C["host"][2], 1, 1)
        S.text(x + v * 80 + 10, y + 16, f"{v} GB", 16, 700)
    if i == 1:
        S.text(664, y + 16, tr("（共用一颗交换芯片时）", "if they share a switch"), 14.5, 400, fill=SOFT)
S.text(24, y0 + 192, tr("NVIDIA 给的实例：某些 PCIe 4 代服务器，每棵 PCIe 树绕 CPU 上限 25 GB/s，走交换芯片可达 50 GB/s。", "NVIDIA’s own example: on some PCIe Gen 4 servers, 25 GB/s per PCIe tree through the CPU, up to 50 GB/s through a switch."), 15, 600)
foot(S, H - 32, tr("只画了半台服务器，而且是最理想的接法：网卡与 GPU 同在一颗交换芯片下。\nDGX B200 的存储网卡挂在另一颗上，直达时数据仍要穿过 CPU 芯片，但不进它的内存。", "Half of the server is drawn, wired in the best way: NIC and GPUs under one switch. In a DGX B200 the storage NICs\nhang on another switch, so GPUDirect data still passes through the CPU chip, but not through its memory."))

if __name__ == "__main__":
    save(S, "p06")
