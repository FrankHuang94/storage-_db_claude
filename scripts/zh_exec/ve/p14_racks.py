"""Replacement for the density bar chart: four racks to scale. Slot count is equal; capacity per slot is not."""
from common import *

H = 640
S = new(H, "p14", "一个机架能装多少", "四个机柜按同一比例画出：两个机械硬盘柜各七百四十二个盘位，两个闪存柜各七百二十个盘位。盘位数几乎一样，容量从三十三 PB 到一百七十七 PB，差别来自每个盘位的容量。")
racks = [("机械硬盘", "44 TB", 44, "hdd", 11, "今天"), ("机械硬盘", "100 TB", 100, "hdd", 11, "2029 路线图"), ("闪存", "122.88 TB", 122.88, "fl", 32, "今天"), ("闪存", "245.76 TB", 245.76, "fl", 32, "今天")]
RH, RW = 380, 176                                          # 42U rack, 600 mm x ~2000 mm drawn at one scale
U = RH / 42
for i, (a, b, tb, k, kw, when) in enumerate(racks):
    x, y = 40 + i * 232, 74
    S.text(x, 32, a, 18, 650); S.text(x + tw(a, 18) + 8, 32, b, 18, 700, fill=C["data" if k == "fl" else "host"][3])
    S.text(x, 56, f"每个盘位 {b}，{when}", 14, 400, fill=SOFT)
    R(S, x, y, RW, RH, "#F7F8FA", INK, 1.6, 3)
    if k == "hdd":                                         # 7 top-loading 4U-class enclosures x 106
        n = 7 * 106
        for e in range(4):
            R(S, x + 6, y + RH - (29 + e) * U, RW - 12, U - 1.2, C["ctrl"][0], C["ctrl"][2], .7, 1)
        S.text(x + RW / 2, y + 5 * U + 5, "空位：交换机、配电", 14, 400, "middle", "#6B7580")
        for e in range(7):
            ey = y + RH - (e + 1) * 4 * U
            R(S, x + 6, ey, RW - 12, 4 * U - 2, "#DDE3E9", INK, .9, 2)
            for d in range(106):
                R(S, x + 9 + (d % 18) * 8.8, ey + 2 + (d // 18) * 5.4, 7.6, 4.4, C["host"][1], C["host"][2], .35, .6)
    else:                                                  # 30 one-U class enclosures x 24
        n = 30 * 24
        S.text(x + RW / 2, y + 6 * U + 5, "空位：交换机、配电", 14, 400, "middle", "#6B7580")
        for e in range(30):
            ey = y + RH - (e + 1) * U
            R(S, x + 6, ey, RW - 12, U - 1.2, "#DDE3E9", INK, .6, 1)
            for d in range(24):
                R(S, x + 8.5 + d * 6.65, ey + 1.4, 5.6, U - 4, C["data"][1], C["data"][2], .35, .5)
    S.text(x, y + RH + 26, f"{n} 个盘位", 15, 500)
    S.text(x, y + RH + 56, f"{n*tb/1000:.1f} PB", 26, 700, fill="#0b3a5c")
    S.text(x + 100, y + RH + 26, f"约 {kw} kW", 15, 500, fill=SOFT)
S.raw(f'<path d="M0 548H{W}" stroke="{LINE}" stroke-width="1.3"/>')
S.text(24, 578, "四个机架的盘位几乎一样多。密度差距全部来自每个盘位装多少 TB。", 18, 650)
foot(S, 606, "机架高 42U，按真实高度画。机械硬盘：7 个 4U 机箱 × 106 块（俯视），外加 4 台服务器（橙色）；闪存：30 台 1U 服务器 × 24 块。\n原始容量。功率为算例：磁盘每盘位 15 W；闪存每盘 25 W 加每台服务器 450 W。")

if __name__ == "__main__":
    save(S, "p14")
