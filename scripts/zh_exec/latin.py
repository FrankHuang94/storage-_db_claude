"""Exact text widths for the English edition, read from the installed Source Sans 3 files.

The Chinese edition estimates widths (CJK glyphs are all one em). Latin text needs the real advance
widths, otherwise labels overflow their boxes. Fonts are open source (SIL OFL). To install them:

  npm i -g source-sans source-serif
  mkdir -p ~/.local/share/fonts/atlas && R=$(npm root -g)
  cp $R/source-sans/TTF/SourceSans3-{Regular,Medium,Semibold,Bold,It,SemiboldIt}.ttf ~/.local/share/fonts/atlas/
  cp $R/source-serif/TTF/SourceSerif4-{Regular,Semibold,Bold,It}.ttf ~/.local/share/fonts/atlas/
  fc-cache -f ~/.local/share/fonts/atlas

Use the TTF files, not the OTF ones: Chromium embeds OTF outlines as Type 3 fonts, and then searching or
copying the PDF loses the spaces between words.
"""
import functools
import subprocess
import sys

FAMILY = "Source Sans 3"


@functools.lru_cache(maxsize=None)
def _font(style):
    from fontTools.ttLib import TTFont
    fam, path = subprocess.run(["fc-match", "-f", "%{family}|%{file}", f"{FAMILY}:style={style}"], capture_output=True, text=True).stdout.split("|")
    if FAMILY not in fam:
        sys.exit(f"Font '{FAMILY}' is not installed. See the note at the top of scripts/zh_exec/latin.py")
    t = TTFont(path)
    return t.getBestCmap(), t["hmtx"], t["head"].unitsPerEm


def width(s, size, weight=400):
    style = "Bold" if weight > 600 else "Semibold" if weight > 500 else "Medium" if weight > 400 else "Regular"
    cmap, hmtx, em = _font(style)
    return sum(hmtx[cmap[ord(c)]][0] / em if ord(c) in cmap else 1.0 for c in str(s)) * size
