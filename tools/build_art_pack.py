#!/usr/bin/env python3
"""Build the UltiNode Starter Art Pack.

Generates, from one source of truth:

  downloads/ultinode-starter-art-pack.zip   8 screens as .PRG + .petmate (+ PNG previews, README.txt)
  js/starter-art-pack.js                    the same 8 screens for the Web Banner Maker
  js/c64-chargen.js                         the real C64 character ROM (901225-01) as base64

Only the Python standard library is used. Output is byte-for-byte reproducible.

UltiNode .PRG layout written here (2004 bytes, the "2002 payload" format UltiNode imports):
  0..1       $00 $04            load address $0400
  2..1001    1000 screen codes  25 rows x 40 columns
  1002..2001 1000 colour bytes  0..15
  2002       border colour
  2003       background colour

Every screen keeps row 24 (the bottom row) blank so a C64 terminal does not scroll on
login and there is room for NO CARRIER on logoff.

Usage:  python3 tools/build_art_pack.py [--chargen PATH]
"""

import argparse
import base64
import json
import os
import random
import struct
import sys
import zipfile
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_CHARGEN = "/workspace/geos/vice-roms/chargen-901225-01.bin"

COLS, ROWS = 40, 25
LAST_ROW = 23  # row 24 stays empty

# C64 colour indices
BLACK, WHITE, RED, CYAN, PURPLE, GREEN, BLUE, YELLOW = range(8)
ORANGE, BROWN, LRED, DGREY, GREY, LGREEN, LBLUE, LGREY = range(8, 16)

# Colodore palette (VICE colodore.vpl), used for the PNG previews
PALETTE = [
    (0x00, 0x00, 0x00), (0xFF, 0xFF, 0xFF), (0x81, 0x33, 0x38), (0x75, 0xCE, 0xC8),
    (0x8E, 0x3C, 0x97), (0x56, 0xAC, 0x4D), (0x2E, 0x2C, 0x9B), (0xED, 0xF1, 0x71),
    (0x8E, 0x50, 0x29), (0x55, 0x38, 0x00), (0xC4, 0x6C, 0x71), (0x4A, 0x4A, 0x4A),
    (0x7B, 0x7B, 0x7B), (0xA9, 0xFF, 0x9F), (0x70, 0x6D, 0xEB), (0xB2, 0xB2, 0xB2),
]

COLOR_NAMES = ["Black", "White", "Red", "Cyan", "Purple", "Green", "Blue", "Yellow", "Orange", "Brown",
               "Light red", "Dark grey", "Grey", "Light green", "Light blue", "Light grey"]

# Upper/Graphics screen codes used by the art
SPACE = 32
HLINE, VLINE = 64, 93
R_TL, R_TR, R_BL, R_BR = 85, 73, 74, 75          # rounded corners
S_TL, S_TR, S_BL, S_BR = 112, 110, 109, 125      # square corners
T_L, T_R, T_UP, T_DN, CROSS = 107, 115, 113, 114, 91
FULL = 160
HALF_L, HALF_B, HALF_R, HALF_T = 97, 98, 225, 226
CHECKER = 102
TRI_TL, TRI_TR, TRI_BR, TRI_BL = 105, 95, 233, 223  # filled corner triangles
DIAG_UP, DIAG_DN = 78, 77                           # / and \
DOT, STAR, PLUS = 46, 42, 43
BALL, RING, DIAMOND, HEART = 81, 87, 90, 83
EDGE_T, EDGE_B, EDGE_L, EDGE_R = 99, 100, 101, 103  # 1-pixel lines on the cell edge

# 5x7 pixel font for big titles. Each glyph pixel is one C64 quadrant (4x4 real pixels),
# so a glyph plus its 1-pixel gap is exactly 3 character cells wide and 4 cells tall.
BIG_FONT = {
    "A": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "B": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    "C": [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    "D": ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    "E": ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    "F": ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    "G": [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
    "H": ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "I": [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "J": ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
    "K": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    "L": ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    "M": ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    "N": ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
    "O": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "P": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    "Q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    "R": ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    "S": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    "T": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    "U": ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "V": ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    "W": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
    "X": ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    "Y": ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    "Z": ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    "3": ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
    "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    "6": ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
    "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    "9": [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
    "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
    "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
    "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
    ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
    ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
    "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
    "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
    " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
}
BIG_W, BIG_H, BIG_STRIDE = 5, 7, 6


# --------------------------------------------------------------------------- chargen

def load_chargen(path):
    with open(path, "rb") as fh:
        rom = fh.read()
    if len(rom) != 4096:
        sys.exit("chargen ROM must be 4096 bytes, got %d: %s" % (len(rom), path))
    return rom


def quadrant_map(rom):
    """Find, in the Upper/Graphics ROM, the screen code for each 2x2 quadrant pattern.

    Mask bits: 1 = top-left, 2 = top-right, 4 = bottom-left, 8 = bottom-right.
    Derived from the ROM itself so the mapping is authentic, preferring unreversed codes.
    """
    found = {}
    for code in list(range(128)) + list(range(128, 256)):
        g = rom[code * 8: code * 8 + 8]
        mask = 0
        ok = True
        for qi, (y0, x0) in enumerate(((0, 0), (0, 4), (4, 0), (4, 4))):
            bits = [(g[y0 + y] >> (7 - (x0 + x))) & 1 for y in range(4) for x in range(4)]
            if all(bits):
                mask |= 1 << qi
            elif any(bits):
                ok = False
                break
        if ok and mask not in found:
            found[mask] = code
    found[0] = SPACE
    if len(found) != 16:
        sys.exit("chargen ROM is missing quadrant glyphs: %r" % sorted(found))
    return [found[m] for m in range(16)]


# --------------------------------------------------------------------------- screen model

def sc(ch):
    """ASCII character -> Upper/Graphics screen code."""
    o = ord(ch)
    if "A" <= ch <= "Z":
        return o - 64
    if "a" <= ch <= "z":
        return o - 96
    if ch == "@":
        return 0
    if 32 <= o <= 63:
        return o
    return {"[": 27, "£": 28, "]": 29, "^": 30, "←": 31}.get(ch, SPACE)


class Screen:
    def __init__(self, sid, filename, title, description, mode, border, bg, fg=LBLUE):
        self.id = sid
        self.filename = filename
        self.title = title
        self.description = description
        self.mode = mode
        self.border = border
        self.bg = bg
        self.charset = "upper"
        self.codes = [SPACE] * (COLS * ROWS)
        self.colors = [fg] * (COLS * ROWS)
        self.qmask = {}  # (x, y) -> quadrant mask drawn by pixel layers

    # -- primitives
    def put(self, x, y, code, color):
        if 0 <= x < COLS and 0 <= y <= LAST_ROW:
            self.codes[y * COLS + x] = code & 0xFF
            self.colors[y * COLS + x] = color & 0x0F

    def get(self, x, y):
        return self.codes[y * COLS + x]

    def text(self, x, y, s, color, rev=False):
        for i, ch in enumerate(s):
            self.put(x + i, y, sc(ch) | (0x80 if rev else 0), color)

    def center(self, y, s, color, rev=False, x0=0, x1=COLS - 1):
        x = x0 + (x1 - x0 + 1 - len(s)) // 2
        self.text(x, y, s, color, rev)
        return x

    def hline(self, x0, x1, y, code, color):
        for x in range(x0, x1 + 1):
            self.put(x, y, code, color)

    def vline(self, x, y0, y1, code, color):
        for y in range(y0, y1 + 1):
            self.put(x, y, code, color)

    def fill(self, x0, y0, x1, y1, code, color):
        for y in range(y0, y1 + 1):
            self.hline(x0, x1, y, code, color)

    def box(self, x0, y0, x1, y1, color, rounded=False, fill=None):
        tl, tr, bl, br = (R_TL, R_TR, R_BL, R_BR) if rounded else (S_TL, S_TR, S_BL, S_BR)
        if fill is not None:
            self.fill(x0 + 1, y0 + 1, x1 - 1, y1 - 1, SPACE, fill)
        self.hline(x0 + 1, x1 - 1, y0, HLINE, color)
        self.hline(x0 + 1, x1 - 1, y1, HLINE, color)
        self.vline(x0, y0 + 1, y1 - 1, VLINE, color)
        self.vline(x1, y0 + 1, y1 - 1, VLINE, color)
        self.put(x0, y0, tl, color)
        self.put(x1, y0, tr, color)
        self.put(x0, y1, bl, color)
        self.put(x1, y1, br, color)

    def divider(self, x0, x1, y, color):
        self.put(x0, y, T_L, color)
        self.hline(x0 + 1, x1 - 1, y, HLINE, color)
        self.put(x1, y, T_R, color)

    # -- quadrant pixel layer (80 x 48 "pixels", each a 4x4 quadrant of a cell)
    def plot(self, px, py, color):
        x, y = px // 2, py // 2
        if not (0 <= x < COLS and 0 <= y <= LAST_ROW):
            return
        bit = 1 << ((py % 2) * 2 + (px % 2))
        mask = self.qmask.get((x, y), 0) | bit
        self.qmask[(x, y)] = mask
        self.put(x, y, QUAD[mask], color)

    def line(self, x0, y0, x1, y1, color):
        """Bresenham line in quadrant pixels."""
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        err = dx + dy
        while True:
            self.plot(x0, y0, color)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy

    def big_width(self, s):
        return len(s) * BIG_STRIDE - 1

    def big(self, px, py, s, color, row_colors=None):
        """Draw big 5x7 text with its top-left pixel at (px, py) in quadrant pixels."""
        for i, ch in enumerate(s.upper()):
            glyph = BIG_FONT.get(ch, BIG_FONT[" "])
            for gy, line in enumerate(glyph):
                for gx, bit in enumerate(line):
                    if bit == "#":
                        c = color
                        if row_colors:
                            c = row_colors[min(gy, len(row_colors) - 1)]
                        self.plot(px + i * BIG_STRIDE + gx, py + gy, c)

    def big_center(self, cell_y, s, color, row_colors=None):
        w = self.big_width(s)
        px = (COLS * 2 - w) // 2
        self.big(px, cell_y * 2, s, color, row_colors)

    def disc(self, cx, cy, r, color_for_row, keep=None):
        """Filled circle in quadrant pixels. keep(px, py) may veto pixels (stripes, crescents)."""
        for py in range(int(cy - r), int(cy + r) + 1):
            for px in range(int(cx - r), int(cx + r) + 1):
                if (px - cx) ** 2 + (py - cy) ** 2 <= r * r:
                    if keep is None or keep(px, py):
                        self.plot(px, py, color_for_row(py))

    def clear_cells(self, cells):
        for (x, y) in cells:
            self.qmask.pop((x, y), None)

    # -- validation and export
    def validate(self):
        assert len(self.codes) == 1000 and len(self.colors) == 1000
        assert all(c == SPACE for c in self.codes[24 * COLS:]), self.id + ": row 24 must stay empty"
        assert all(0 <= c <= 255 for c in self.codes)
        assert all(0 <= c <= 15 for c in self.colors)

    def prg(self):
        data = bytes([0x00, 0x04]) + bytes(self.codes) + bytes(self.colors) + bytes([self.border, self.bg])
        assert len(data) == 2004
        return data

    def petmate(self):
        rows = []
        for y in range(ROWS):
            rows.append([{"code": self.codes[y * COLS + x], "color": self.colors[y * COLS + x]}
                         for x in range(COLS)])
        doc = {
            "version": 1,
            "framebufs": [{
                "width": COLS,
                "height": ROWS,
                "backgroundColor": self.bg,
                "borderColor": self.border,
                "charset": self.charset,
                "name": self.id,
                "framebuf": rows,
            }],
        }
        return json.dumps(doc, separators=(",", ":")).encode("ascii")

    def png(self, rom, scale=2):
        bw, bh = 32, 36
        w, h = 320 + bw * 2, 200 + bh * 2
        border = PALETTE[self.border]
        bgc = PALETTE[self.bg]
        pix = [[border] * w for _ in range(h)]
        base = 0 if self.charset == "upper" else 2048
        for cy in range(ROWS):
            for cx in range(COLS):
                code = self.codes[cy * COLS + cx]
                fg = PALETTE[self.colors[cy * COLS + cx]]
                for gy in range(8):
                    b = rom[base + code * 8 + gy]
                    row = pix[bh + cy * 8 + gy]
                    for gx in range(8):
                        row[bw + cx * 8 + gx] = fg if b & (0x80 >> gx) else bgc
        raw = bytearray()
        for row in pix:
            line = bytearray([0])
            for (r, g, b) in row:
                line += bytes([r, g, b]) * scale
            for _ in range(scale):
                raw += line
        return png_bytes(w * scale, h * scale, bytes(raw))


def png_bytes(w, h, raw):
    def chunk(kind, data):
        c = struct.pack(">I", len(data)) + kind + data
        return c + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9))
            + chunk(b"IEND", b""))


# --------------------------------------------------------------------------- the 8 screens

def starfield(s, rng, density, palette, avoid=lambda x, y: False):
    glyphs = [DOT, DOT, DOT, DOT, PLUS, STAR, DOT, BALL]
    for y in range(0, LAST_ROW + 1):
        for x in range(COLS):
            if not avoid(x, y) and rng.random() < density:
                g = rng.choice(glyphs)
                col = rng.choice(palette)
                if g in (STAR, BALL):
                    col = rng.choice([WHITE, YELLOW, LBLUE])
                s.put(x, y, g, col)


def login_classic():
    s = Screen("LOGIN-CLASSIC", "LOGIN-CLASS", "Classic Commodore",
               "Commodore blue and cyan, a rounded frame and a nod to the C64 power-on screen.",
               "login", LBLUE, BLUE)
    s.box(0, 0, 39, 23, CYAN, rounded=True)
    s.center(1, "**** ULTINODE BBS SYSTEM ****", LBLUE)
    s.center(3, "16MB REU  C64 ULTIMATE  ULTINET READY", LBLUE)
    s.divider(0, 39, 5, CYAN)
    s.big_center(7, "WELCOME", WHITE)
    s.center(12, "TO OUR LITTLE CORNER OF CYBERSPACE", CYAN)
    s.divider(0, 39, 14, CYAN)
    items = ["BOARDS", "MAIL", "FILES", "DOORS"]
    line = " ".join(items)
    x = (COLS - (len(line) + 2 * (len(items) - 1))) // 2
    for i, item in enumerate(items):
        s.text(x, 16, item, YELLOW)
        x += len(item)
        if i < len(items) - 1:
            s.put(x + 1, 16, DIAMOND, CYAN)
            x += 3
    s.center(18, "CALL IN, LOG ON AND STAY AWHILE", LBLUE)
    s.text(2, 20, "READY.", LBLUE)
    s.put(2, 21, FULL, LBLUE)
    s.text(27, 21, "PRESS A KEY", WHITE)
    return s


def login_neon():
    s = Screen("LOGIN-NEON", "LOGIN-NEON", "UltiNode Neon",
               "Purple and cyan retro neon: big ULTINODE title over a synthwave sun and grid.",
               "login", BLACK, BLACK)
    # neon tube rules
    s.hline(0, 39, 0, EDGE_B, PURPLE)
    s.big_center(1, "ULTINODE", CYAN)
    s.hline(0, 39, 5, EDGE_T, PURPLE)
    s.center(6, "* RETRO NEON BULLETIN BOARD *", PURPLE)
    # synthwave sun: top half of a disc, stripes cut into its lower part
    sun_colors = [(17, YELLOW), (20, YELLOW), (23, ORANGE), (25, LRED), (99, PURPLE)]
    cut = {22, 25, 27}

    def sun_color(py):
        return next(c for (limit, c) in sun_colors if py <= limit)

    s.disc(40, 28, 13, sun_color, keep=lambda px, py: py <= 28 and py not in cut)
    # horizon and a perspective grid drawn in quadrant pixels, vanishing point (40, 29)
    s.hline(0, 39, 14, HLINE, CYAN)
    for k in range(-5, 6):
        s.line(40 + k * 3, 31, 40 + k * 9, 45, PURPLE)
    for y in (16, 18, 21):
        s.hline(0, 39, y, HLINE, LBLUE if y == 16 else PURPLE)
    s.fill(0, 23, 39, 23, SPACE, CYAN)
    s.center(23, "C64 ULTIMATE // ULTINET // 24 HOURS", CYAN)
    return s


def login_starfield():
    s = Screen("LOGIN-STARFIELD", "LOGIN-STARS", "Deep Space Starfield",
               "A deep-space starfield, a shaded planet and its moon, and a crisp framed title banner.",
               "login", BLACK, BLACK)
    rng = random.Random(64)
    starfield(s, rng, 0.11, [DGREY, GREY, LGREY, LBLUE],
              avoid=lambda x, y: 5 <= y <= 17 and 1 <= x <= 38)
    # ringed planet, lower left
    s.disc(12, 39, 7.5, lambda py: ORANGE)
    for (cx, cy) in list(s.qmask):  # shade the lower-right of the planet by cell centre
        if cx < 12 and cy >= 15 and (cx * 2 + 1 - 12) + (cy * 2 + 1 - 39) > 2:
            s.put(cx, cy, s.get(cx, cy), BROWN)
    s.disc(31, 41, 2.5, lambda py: GREY)
    # crisp title banner
    s.box(2, 6, 37, 16, WHITE, fill=BLACK)
    s.hline(3, 36, 7, EDGE_B, LBLUE)
    s.big_center(8, "DEEP SPACE", WHITE, row_colors=[WHITE, WHITE, LBLUE, LBLUE, LBLUE, CYAN, CYAN])
    s.hline(3, 36, 12, EDGE_T, LBLUE)
    s.center(13, "A C64 ULTIMATE BULLETIN BOARD", CYAN)
    s.center(15, "- LIGHT YEARS FROM ANYWHERE -", GREY)
    s.fill(24, 20, 39, 22, SPACE, BLACK)
    s.text(25, 21, "SIGNAL LOCKED", LGREEN)
    s.put(38, 21, BALL, LGREEN)
    return s


def login_phosphor():
    s = Screen("LOGIN-PHOSPHOR", "LOGIN-GREEN", "Green Phosphor",
               "Monochrome green-screen terminal: status bar, boot log and a glowing title.",
               "login", BLACK, BLACK, fg=GREEN)
    s.hline(0, 39, 0, FULL, GREEN)
    s.text(1, 0, "ULTINODE TERMINAL", GREEN, rev=True)
    s.text(29, 0, "NODE 1", GREEN, rev=True)
    s.put(36, 0, BALL | 0x80, GREEN)
    log = [
        ("SWIFTLINK ACIA $DE00", "OK"),
        ("REU 16MB EXPANSION", "OK"),
        ("ULTINET HUB LINK", "OK"),
        ("CARRIER DETECTED", "CONNECT"),
    ]
    for i, (k, v) in enumerate(log):
        y = 2 + i
        s.text(1, y, "> " + k, GREEN)
        s.hline(3 + len(k) + 1, 36 - len(v), y, DOT, GREEN)
        s.text(38 - len(v), y, v, LGREEN)
    s.hline(0, 39, 7, EDGE_B, GREEN)
    s.big_center(9, "WELCOME", LGREEN, row_colors=[LGREEN, LGREEN, LGREEN, GREEN, GREEN, GREEN, GREEN])
    s.hline(0, 39, 14, EDGE_T, GREEN)
    s.center(15, "ESTABLISHED IN THE PHOSPHOR AGE", GREEN)
    s.text(1, 17, "SYSTEM.....", GREEN)
    s.text(13, 17, "COMMODORE 64 ULTIMATE", LGREEN)
    s.text(1, 18, "SOFTWARE...", GREEN)
    s.text(13, 18, "ULTINODE 6502 BBS", LGREEN)
    s.text(1, 19, "NETWORK....", GREEN)
    s.text(13, 19, "ULTINET", LGREEN)
    s.hline(0, 39, 21, EDGE_B, GREEN)
    s.text(1, 22, "READY.", LGREEN)
    s.put(1, 23, FULL, LGREEN)
    s.text(25, 23, "PRESS A KEY", GREEN)
    return s


def login_amber():
    s = Screen("LOGIN-AMBER", "LOGIN-AMBER", "Amber CRT",
               "Warm amber monitor glow with a bezel frame, a gradient title and a system panel.",
               "login", BROWN, BLACK, fg=ORANGE)
    s.box(0, 0, 39, 23, BROWN, rounded=True)
    s.hline(1, 38, 1, CHECKER, BROWN)
    s.center(1, " AMBER  TERMINAL ", YELLOW)
    s.big_center(3, "WELCOME", YELLOW, row_colors=[YELLOW, YELLOW, YELLOW, ORANGE, ORANGE, ORANGE, ORANGE])
    s.hline(2, 37, 8, HLINE, BROWN)
    s.put(19, 8, DIAMOND, ORANGE)
    s.put(20, 8, DIAMOND, YELLOW)
    s.center(9, "THE WARMEST GLOW ON THE NET", ORANGE)
    s.box(3, 11, 36, 18, ORANGE)
    rows = [("NODE", "1 OF 1"), ("SOFTWARE", "ULTINODE BBS"), ("NETWORK", "ULTINET"),
            ("AREAS", "BOARDS FILES DOORS")]
    for i, (k, v) in enumerate(rows):
        y = 12 + i
        s.text(5, y, k, ORANGE)
        s.hline(5 + len(k) + 1, 13, y, DOT, BROWN)
        s.text(15, y, v, YELLOW)
    s.divider(3, 36, 16, ORANGE)
    s.center(17, "THE SYSOP AWAITS YOUR CALL", ORANGE)
    s.center(20, "PRESS A KEY TO CONTINUE", YELLOW)
    s.hline(1, 38, 22, CHECKER, BROWN)
    return s


def login_cyber():
    s = Screen("LOGIN-CYBER", "LOGIN-CYBER", "Cyber Grid",
               "Retro geometric block art: sawtooth bands, checker pillars and ACCESS GRANTED.",
               "login", DGREY, BLACK, fg=CYAN)
    band = [CYAN, LBLUE, PURPLE, BLUE]
    for x in range(COLS):
        c = band[(x // 2) % 4]
        s.put(x, 0, FULL, c)
        s.put(x, 1, TRI_TL if x % 2 == 0 else TRI_TR, c)
        s.put(x, 22, TRI_BL if x % 2 == 0 else TRI_BR, c)
        s.put(x, 23, FULL, c)
    for y in range(3, 21):
        s.put(0, y, CHECKER, PURPLE if y % 2 else BLUE)
        s.put(39, y, CHECKER, PURPLE if y % 2 else BLUE)
        s.put(1, y, EDGE_L, DGREY)
        s.put(38, y, EDGE_R, DGREY)
    # pixel grid backdrop
    for y in range(3, 21):
        for x in range(2, 38):
            if (x - 2) % 6 == 0 and (y - 3) % 3 == 0:
                s.put(x, y, CROSS, DGREY)
            elif (y - 3) % 3 == 0:
                s.put(x, y, HLINE, BLUE)
            elif (x - 2) % 6 == 0:
                s.put(x, y, VLINE, BLUE)
    s.fill(5, 5, 34, 17, SPACE, CYAN)
    s.box(5, 5, 34, 17, LBLUE)
    s.put(5, 5, TRI_TL, CYAN)
    s.put(34, 5, TRI_TR, CYAN)
    s.put(5, 17, TRI_BL, CYAN)
    s.put(34, 17, TRI_BR, CYAN)
    s.big_center(7, "ACCESS", CYAN, row_colors=[WHITE, CYAN, CYAN, CYAN, LBLUE, LBLUE, LBLUE])
    s.center(12, "  GRANTED  ", CYAN, rev=True)
    s.center(14, "USER LINK ESTABLISHED", LBLUE)
    s.center(16, "NODE 01 > ULTINET > GRID", GREY)
    s.text(4, 19, "SYS:ONLINE", CYAN)
    s.text(26, 19, "SEC:LEVEL1", PURPLE)
    return s


def logoff_classic():
    s = Screen("LOGOFF-CLASSIC", "LOGOFF-CLASS", "Thanks For Calling",
               "A clean goodbye banner: THANKS FOR CALLING! and COME BACK SOON.",
               "logoff", LBLUE, BLUE)
    s.box(1, 1, 38, 22, CYAN)
    s.box(3, 3, 36, 20, LBLUE)
    s.big_center(5, "THANKS", WHITE)
    s.center(10, " FOR CALLING! ", CYAN, rev=True)
    s.hline(5, 34, 12, HLINE, LBLUE)
    for x in (5, 34):
        s.put(x, 12, DIAMOND, CYAN)
    s.put(19, 12, HEART, LRED)
    s.put(20, 12, HEART, LRED)
    s.center(14, "COME BACK SOON", YELLOW)
    s.center(16, "YOUR SESSION HAS ENDED SAFELY", LBLUE)
    s.center(18, "- THE SYSOP -", CYAN)
    return s


def logoff_stars():
    s = Screen("LOGOFF-STARS", "LOGOFF-STARS", "Carrier Lost",
               "Night sky, crescent moon and CARRIER LOST / SEE YOU NEXT CALL.",
               "logoff", BLACK, BLACK)
    rng = random.Random(1982)
    starfield(s, rng, 0.09, [DGREY, GREY, BLUE, LBLUE],
              avoid=lambda x, y: (1 <= y <= 11 and 3 <= x <= 25) or (14 <= y <= 21 and 2 <= x <= 37))
    # crescent moon, top right
    s.disc(66, 10, 6.5, lambda py: YELLOW,
           keep=lambda px, py: (px - 69) ** 2 + (py - 8) ** 2 > 30)
    s.big(6, 2, "CARRIER", WHITE)
    s.big(6, 12, "LOST", LRED)
    s.hline(2, 37, 14, EDGE_B, BLUE)
    s.center(15, "SEE YOU NEXT CALL", LBLUE)
    s.put(9, 15, DIAMOND, CYAN)
    s.put(30, 15, DIAMOND, CYAN)
    s.center(17, "THE LINE IS QUIET NOW...", GREY)
    s.center(19, "BUT THE STARS STAY ONLINE", LGREY)
    s.hline(2, 37, 21, EDGE_T, BLUE)
    return s


BUILDERS = [login_classic, login_neon, login_starfield, login_phosphor,
            login_amber, login_cyber, logoff_classic, logoff_stars]


# --------------------------------------------------------------------------- outputs

README = """ULTINODE STARTER ART PACK
=========================

Eight ready-to-use 40 x 25 PETSCII screens for UltiNode, the Commodore 64
Ultimate BBS: six login screens and two logoff screens. Each screen is
included as:

  PRG/      UltiNode .PRG files (2004 bytes: screen, colours, border and
            background). These are the files your C64 imports.
  PETMATE/  Petmate .petmate files of the same screens, for editing.
  PREVIEW/  PNG pictures of each screen, so you can choose on a computer.

The bottom row of every screen is left blank on purpose. That way a C64
terminal does not scroll when the screen is shown at login, and there is
room for NO CARRIER when a caller logs off.

THE SCREENS
-----------
{screens}

The .PRG names are short on purpose. UltiNode lists files with names of
up to 16 characters (including ".PRG"), so keep your own names short too.

INSTALL A SCREEN ON YOUR BBS
----------------------------
1. Copy the .PRG files you want from the PRG folder to the folder
   /USB0/ULTINODE/ART on the USB stick of your C64 Ultimate.

2. In the UltiNode sysop console, open System > Login art
   (or System > Logoff art for the LOGOFF screens).

3. Press I (Import) and choose the .PRG file. Press V (Preview) to see
   it on screen, then press E (Enable) to switch it on for callers.

EDIT A SCREEN
-------------
- In Petmate (a free PETSCII editor for Windows, macOS and Linux):
  open a file from the PETMATE folder, change it, and use File > Save
  to save it as a .petmate file. Then open the web Banner Maker at
  www.lexiconbbs.com/banner-maker.html, use Import .PRG / .petmate to
  open that file, and press Download .PRG. That gives you the exact
  2,004-byte $0400 .PRG that UltiNode wants. Do not use Petmate's own
  executable .PRG export: it makes a self-running program that loads
  at $0801, and UltiNode rejects those files.

- In your web browser, with nothing to install:
  www.lexiconbbs.com/banner-maker.html
  Pick a screen from the template list (or import any .PRG or .petmate
  file), draw or type on it, then press Download .PRG. The Banner Maker
  also makes a new login or logoff banner with your board's name.

CREDITS
-------
UltiNode reimagines Image BBS 3.0 for the Commodore 64 Ultimate. Thanks
to the Image BBS 3.0 authors and community for the inspiration.

This art pack, its build tool and the web Banner Maker were made with
AI assistance. Sutehk designs the features, makes every decision, and
tests on real hardware.

Lexicon BBS - www.lexiconbbs.com
"""

ZIP_DATE = (2026, 12, 28, 0, 0, 0)


def zip_add(zf, name, data):
    info = zipfile.ZipInfo(name, ZIP_DATE)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    zf.writestr(info, data)


def build_zip(screens, rom, path):
    lines = []
    for s in screens:
        lines.append("  %-16s %-5s  %s" % (s.filename + ".PRG", s.mode.upper(), s.title))
        lines.append("  %-16s        %s" % ("", s.description))
    readme = README.format(screens="\n".join(lines)).replace("\n", "\r\n")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, "w") as zf:
        zip_add(zf, "README.txt", readme.encode("ascii"))
        for s in screens:
            zip_add(zf, "PRG/%s.PRG" % s.filename, s.prg())
        for s in screens:
            zip_add(zf, "PETMATE/%s.petmate" % s.id, s.petmate())
        for s in screens:
            zip_add(zf, "PREVIEW/%s.png" % s.id, s.png(rom))


def js_header(what):
    return ("/* %s\n * GENERATED by tools/build_art_pack.py - do not edit by hand.\n */\n" % what)


def build_pack_js(screens, path):
    data = {
        "version": 1,
        "palette": ["#%02x%02x%02x" % c for c in PALETTE],
        "colorNames": COLOR_NAMES,
        "quadrants": QUAD,
        "bigFont": {"width": BIG_W, "height": BIG_H, "stride": BIG_STRIDE, "glyphs": BIG_FONT},
        "screens": [{
            "id": s.id,
            "file": s.filename + ".PRG",
            "title": s.title,
            "description": s.description,
            "mode": s.mode,
            "charset": s.charset,
            "border": s.border,
            "background": s.bg,
            "screen": bytes(s.codes).hex(),
            "colors": "".join("%x" % c for c in s.colors),
        } for s in screens],
    }
    compact = lambda v: json.dumps(v, separators=(",", ":"), ensure_ascii=True)
    parts = ['  "%s": %s' % (k, compact(v)) for k, v in data.items() if k not in ("bigFont", "screens")]
    font = data["bigFont"]
    parts.append('  "bigFont": {"width": %d, "height": %d, "stride": %d, "glyphs": {\n%s\n  }}' % (
        font["width"], font["height"], font["stride"],
        ",\n".join("    %s: %s" % (compact(k), compact(v)) for k, v in font["glyphs"].items())))
    shots = []
    for scr in data["screens"]:
        fields = ",\n".join("      %s: %s" % (compact(k), compact(v)) for k, v in scr.items())
        shots.append("    {\n%s\n    }" % fields)
    parts.append('  "screens": [\n%s\n  ]' % ",\n".join(shots))
    body = "{\n" + ",\n".join(parts) + "\n}"
    with open(path, "w", encoding="ascii", newline="\n") as fh:
        fh.write(js_header("UltiNode Starter Art Pack: 8 PETSCII screens. screen = hex screen codes, "
                           "colors = one hex digit per cell."))
        fh.write("window.STARTER_ART_PACK = " + body + ";\n")


def build_chargen_js(rom, path):
    b64 = base64.b64encode(rom).decode("ascii")
    lines = [b64[i:i + 100] for i in range(0, len(b64), 100)]
    with open(path, "w", encoding="ascii", newline="\n") as fh:
        fh.write(js_header("Commodore 64 character ROM 901225-01 (4096 bytes).\n"
                           " * Bytes 0..2047 = Upper/Graphics set, 2048..4095 = Lower/Upper set, 8 bytes per glyph."))
        fh.write("(function () {\n  var b64 =\n")
        fh.write("\n".join('    "%s"%s' % (l, " +" if i < len(lines) - 1 else ";") for i, l in enumerate(lines)))
        fh.write("\n  var bin = atob(b64);\n  var rom = new Uint8Array(bin.length);\n"
                 "  for (var i = 0; i < bin.length; i++) rom[i] = bin.charCodeAt(i);\n"
                 "  window.C64_CHARGEN = rom;\n})();\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--chargen", default=DEFAULT_CHARGEN, help="path to chargen-901225-01.bin")
    args = ap.parse_args()

    rom = load_chargen(args.chargen)
    global QUAD
    QUAD = quadrant_map(rom)

    screens = [b() for b in BUILDERS]
    ids = set()
    for s in screens:
        s.validate()
        assert s.id not in ids
        ids.add(s.id)
        assert len(s.filename) + 4 <= 16, s.filename + ".PRG is longer than 16 characters"

    zip_path = os.path.join(ROOT, "downloads", "ultinode-starter-art-pack.zip")
    build_zip(screens, rom, zip_path)
    build_pack_js(screens, os.path.join(ROOT, "js", "starter-art-pack.js"))
    build_chargen_js(rom, os.path.join(ROOT, "js", "c64-chargen.js"))

    print("Built %d screens:" % len(screens))
    for s in screens:
        print("  %-16s -> PRG/%s.PRG (%d bytes)" % (s.id, s.filename, len(s.prg())))
    for p in (zip_path, "js/starter-art-pack.js", "js/c64-chargen.js"):
        full = p if os.path.isabs(p) else os.path.join(ROOT, p)
        print("  wrote %s (%d bytes)" % (os.path.relpath(full, ROOT), os.path.getsize(full)))


QUAD = None

if __name__ == "__main__":
    main()
