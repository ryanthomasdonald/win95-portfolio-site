"""Snap W95FA onto an exact pixel grid.

W95FA (by Alina Sava / FontsArena, SIL Open Font License) is drawn as pixel
art: every outline coordinate sits on an 80-unit grid. But each glyph has a
50-unit left side bearing and an advance that is 20 units too wide. So at any
font size the glyphs start between pixels and drift sideways, and browsers
anti-alias them.

This script makes a derivative ("W95FA Grid"):
  * moves each glyph so its outlines land on whole grid cells,
  * rounds advance widths and vertical metrics to whole grid cells,
  * sets unitsPerEm so that one grid cell = 1px at `font-size: 11px`
    (the nominal size of Win95's MS Sans Serif 8pt UI font).

Usage:  python3 tools/pixel-font.py tools/source/W95FA.otf src/assets/fonts/W95FA-Grid.woff2
        python3 tools/pixel-font.py tools/source/W95FA.otf src/assets/fonts/W95FA-Grid-Bold.woff2 --bold
"""

import sys

from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.ttLib import TTFont

GRID = 80          # source units per pixel
SHIFT = -50 + GRID # remove W95FA's 50-unit bearing, then leave 1px on the left:
                   # real MS Sans Serif glyphs start 1px into their cell (accelerator
                   # underlines in real Win95 begin 1px left of the letter)
TARGET_PX = 11     # font-size at which one grid cell = 1 CSS px

# Letters that are 1px wider in real Windows 95 than in W95FA (and in the
# 98.css conversion of MS Sans Serif). Measured from real Win95 captures
# (Start button, taskbar, title bars, menus, Explorer and Start menu labels).
# With this table applied, ~65 words from real Win95 screenshots match to the pixel.
# Verified pixel for pixel against exact captures (reference/win95/*.png) so far:
#   regular: A-I K-P R-Z, a-p r-y, 0-8 . : ( ) / + - ! space
#   bold:    C D E P S a e g i l n o p r s t x y ( ) : - space
# Everything else is unverified; extend this table from more real screenshots.
# Letters whose ink starts at the very left of their cell in real Win95 (no 1px
# left gap), measured from desktop and menu labels (diagonal capitals). Their cell is 1px
# narrower (EXTRA_PX -1), so the gap on the right is kept.
NO_LEFT_GAP = {
    "regular": set("AVWXZ"),
    "bold": set(),
}

# Glyphs drawn at a different height in real Win95 (pixels; negative = lower).
# Parentheses start level with the capitals and reach 2px below the baseline ("(C)" label);
# "+" sits 1px higher (Notepad's "Ctrl+Z").
Y_SHIFT = {
    "regular": {"(": -1, ")": -1, "+": 1},
    "bold": {"(": -1, ")": -1},
}

EXTRA_PX = {
    "regular": {**{c: 1 for c in "MSDORN .IEB:UTHG"}, "1": 2, **{c: -1 for c in "AVWXZ"}},
    "bold": {c: 1 for c in "SDCEy "},
}

# Glyphs redrawn as pixel boxes (x0, y0, x1, y1 above the baseline, then the advance), where
# W95FA's shape is wrong: Win95's hyphen is a short 2px dash (3px in bold), not an en dash.
REDRAW = {
    "regular": {"-": ((1, 3, 3, 4), 3)},
    "bold": {"-": ((1, 3, 4, 4), 4)},
}


def snap(v: float) -> int:
    return int(round(v / GRID)) * GRID


def main(src: str, dst: str, bold: bool = False) -> None:
    font = TTFont(src)
    cff = font["CFF "].cff
    top = cff.topDictIndex[0]
    charstrings = top.CharStrings
    glyphset = font.getGlyphSet()
    hmtx = font["hmtx"]
    uni = {g: u for u, g in font.getBestCmap().items()}

    worst = 0.0
    for name in font.getGlyphOrder():
        adv, _lsb = hmtx[name]
        rec = RecordingPen()
        glyphset[name].draw(rec)

        new_adv = max(0, snap(adv - 20))
        # Win95-style bold: every stroke 1px wider (draw the glyph twice,
        # 1px apart) and 1px wider advance. Overlaps fill under nonzero winding.
        passes = (0, GRID) if bold else (0,)
        if bold and new_adv:
            new_adv += GRID
        ch = chr(uni[name]) if name in uni else None
        if ch:
            new_adv += GRID * EXTRA_PX["bold" if bold else "regular"].get(ch, 0)
        pen = T2CharStringPen(new_adv, glyphset)
        xs = []
        shift = -GRID if ch and ch in NO_LEFT_GAP["bold" if bold else "regular"] else 0
        yshift = GRID * Y_SHIFT["bold" if bold else "regular"].get(ch, 0) if ch else 0
        ops = [(op, [(x + dx + shift, y + yshift) for x, y in args]) for dx in passes for op, args in rec.value]
        redraw = REDRAW["bold" if bold else "regular"].get(ch) if ch else None
        if redraw:
            (x0, y0, x1, y1), cells = redraw
            new_adv = cells * GRID
            pen = T2CharStringPen(new_adv, glyphset)
            c = [(x * GRID, y * GRID) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
            pen.moveTo(c[0])
            for pt in c[1:]:
                pen.lineTo(pt)
            pen.closePath()
            xs, ops = [c[0][0]], []
        for op, args in ops:
            pts = []
            for x, y in args:
                nx, ny = x + SHIFT, y
                worst = max(worst, abs(nx - snap(nx)), abs(ny - snap(ny)))
                pts.append((snap(nx), snap(ny)))
                xs.append(snap(nx))
            getattr(pen, {"moveTo": "moveTo", "lineTo": "lineTo", "curveTo": "curveTo",
                          "qCurveTo": "qCurveTo", "closePath": "closePath",
                          "endPath": "endPath"}[op])(*pts)
        cs = pen.getCharString(private=top.Private, globalSubrs=cff.GlobalSubrs)
        charstrings[name] = cs
        hmtx[name] = (new_adv, min(xs) if xs else 0)

    # Scale so GRID units == 1px at TARGET_PX: unitsPerEm = GRID * TARGET_PX.
    upm = GRID * TARGET_PX
    font["head"].unitsPerEm = upm
    top.FontMatrix = [1.0 / upm, 0, 0, 1.0 / upm, 0, 0]

    # Vertical metrics on whole pixels, matching MS Sans Serif 8pt: the baseline
    # sits 10px below the top of a 13px line (10px ascent + 3px descent).
    asc, desc = 10 * GRID, 3 * GRID
    hhea, os2 = font["hhea"], font["OS/2"]
    hhea.ascent, hhea.descent, hhea.lineGap = asc, -desc, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = asc, -desc, 0
    os2.usWinAscent, os2.usWinDescent = asc, desc
    os2.fsSelection |= 1 << 7  # USE_TYPO_METRICS

    family = "W95FA Grid"
    style = "Bold" if bold else "Regular"
    if bold:
        font["OS/2"].usWeightClass = 700
        font["OS/2"].fsSelection = (font["OS/2"].fsSelection & ~1 & ~(1 << 6)) | (1 << 5)
        font["head"].macStyle |= 1
    for rec in font["name"].names:
        if rec.nameID in (1, 16):
            rec.string = family
        elif rec.nameID in (2, 17):
            rec.string = style
        elif rec.nameID == 4:
            rec.string = f"{family} {style}"
        elif rec.nameID == 6:
            rec.string = f"W95FAGrid-{style}"
        elif rec.nameID == 3:
            rec.string = f"1.002-grid;W95FAGrid-{style}"
        elif rec.nameID == 5:
            rec.string = "Version 1.002; pixel-grid derivative of W95FA by Alina Sava (SIL OFL 1.1)"
    top.FullName = top.FamilyName = "W95FA Grid"
    cff.fontNames = [f"W95FAGrid-{style}"]

    font.flavor = "woff2"
    font.save(dst)
    print(f"wrote {dst}; largest off-grid correction: {worst:.2f} units")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], bold="--bold" in sys.argv[3:])
