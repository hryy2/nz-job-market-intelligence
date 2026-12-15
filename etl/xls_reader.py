#!/usr/bin/env python3
"""Minimal stdlib reader for legacy Excel .xls (BIFF8 inside an OLE2 compound file).

The project is stdlib-only, and ABS publishes ANZSCO v1.2 as .xls. This reads
cell values (shared strings, inline labels, numbers, RK/MULRK) per sheet.
It ignores formatting and does not evaluate formulas (cached string/number
results of FORMULA records are read when present).

Usage: python3 -I etl/xls_reader.py file.xls            # list sheets + sizes
       python3 -I etl/xls_reader.py file.xls SHEET N    # print first N rows
"""
import struct
import sys

ENDOFCHAIN = 0xFFFFFFFE


# ---------------------------------------------------------------- OLE2 / CFB --
def _cfb_stream(data, want):
    assert data[:8] == b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1", "not an OLE2 compound file"
    ssz = 1 << struct.unpack_from("<H", data, 30)[0]
    mssz = 1 << struct.unpack_from("<H", data, 32)[0]
    n_fat, first_dir = struct.unpack_from("<II", data, 44)
    cutoff, first_mfat, n_mfat, first_difat, n_difat = struct.unpack_from("<IIIII", data, 56)

    def sector(i):
        return data[(i + 1) * ssz:(i + 2) * ssz]

    difat = list(struct.unpack_from("<109I", data, 76))
    s = first_difat
    for _ in range(n_difat):
        vals = struct.unpack("<%dI" % (ssz // 4), sector(s))
        difat.extend(vals[:-1])
        s = vals[-1]
    fat = []
    for i in difat[:n_fat]:
        fat.extend(struct.unpack("<%dI" % (ssz // 4), sector(i)))

    def chain(start):
        out, seen = [], set()
        while start != ENDOFCHAIN:
            assert start not in seen and start < len(fat), "corrupt FAT chain"
            seen.add(start)
            out.append(start)
            start = fat[start]
        return out

    dir_bytes = b"".join(sector(i) for i in chain(first_dir))
    entries = []
    for off in range(0, len(dir_bytes), 128):
        e = dir_bytes[off:off + 128]
        nlen = struct.unpack_from("<H", e, 64)[0]
        name = e[:max(nlen - 2, 0)].decode("utf-16-le")
        etype = e[66]
        start, size = struct.unpack_from("<II", e, 116)
        entries.append((name, etype, start, size))

    root = entries[0]
    for name, etype, start, size in entries:
        if etype == 2 and name == want:
            if size >= cutoff:
                return b"".join(sector(i) for i in chain(start))[:size]
            ministream = b"".join(sector(i) for i in chain(root[2]))
            mfat = []
            for i in chain(first_mfat):
                mfat.extend(struct.unpack("<%dI" % (ssz // 4), sector(i)))
            out, s = [], start
            while s != ENDOFCHAIN:
                out.append(ministream[s * mssz:(s + 1) * mssz])
                s = mfat[s]
            return b"".join(out)[:size]
    raise KeyError(f"stream {want!r} not found")


# -------------------------------------------------------------------- BIFF8 --
class _Segments:
    """Byte reader over SST + CONTINUE records, aware of record boundaries."""

    def __init__(self, segs):
        self.segs, self.i, self.p = segs, 0, 0

    def _left(self):
        return len(self.segs[self.i]) - self.p

    def read(self, n):
        out = b""
        while n:
            if self._left() == 0:
                self.i, self.p = self.i + 1, 0
            k = min(n, self._left())
            out += self.segs[self.i][self.p:self.p + k]
            self.p += k
            n -= k
        return out

    def chars(self, cch, wide):
        parts = []
        while cch:
            if self._left() == 0:              # string continues in a CONTINUE record:
                self.i, self.p = self.i + 1, 0  # first byte re-states the encoding
                wide = self.read(1)[0] & 1
            w = 2 if wide else 1
            k = min(cch, self._left() // w)
            raw = self.read(k * w)
            parts.append(raw.decode("utf-16-le") if wide else raw.decode("latin-1"))
            cch -= k
        return "".join(parts)


def _unicode_string(seg):
    cch = struct.unpack("<H", seg.read(2))[0]
    flags = seg.read(1)[0]
    runs = struct.unpack("<H", seg.read(2))[0] if flags & 0x08 else 0
    ext = struct.unpack("<I", seg.read(4))[0] if flags & 0x04 else 0
    s = seg.chars(cch, flags & 0x01)
    seg.read(4 * runs + ext)
    return s


def _rk(v):
    if v & 2:   # 30-bit signed integer
        num = struct.unpack("<i", struct.pack("<I", v))[0] >> 2
    else:       # upper 30 bits of an IEEE double
        num = struct.unpack("<d", struct.pack("<Q", (v & 0xFFFFFFFC) << 32))[0]
    return num / 100 if v & 1 else num


def _records(wb, pos=0):
    while pos + 4 <= len(wb):
        rid, ln = struct.unpack_from("<HH", wb, pos)
        yield pos, rid, wb[pos + 4:pos + 4 + ln]
        pos += 4 + ln


def read_xls(path):
    """Return {sheet_name: [[cell, ...], ...]} with '' for empty cells."""
    data = open(path, "rb").read()
    try:
        wb = _cfb_stream(data, "Workbook")
    except KeyError:
        wb = _cfb_stream(data, "Book")

    sheets, sst = [], []
    recs = list(_records(wb))
    for idx, (pos, rid, body) in enumerate(recs):
        if rid == 0x0085:   # BOUNDSHEET
            off, _vis, typ = struct.unpack_from("<IBB", body, 0)
            cch, flags = body[6], body[7]
            name = body[8:8 + cch * 2].decode("utf-16-le") if flags & 1 \
                else body[8:8 + cch].decode("latin-1")
            if typ == 0:
                sheets.append((name, off))
        elif rid == 0x00FC:  # SST
            segs = [body[8:]]
            j = idx + 1
            while j < len(recs) and recs[j][1] == 0x003C:
                segs.append(recs[j][2])
                j += 1
            total_unique = struct.unpack_from("<I", body, 4)[0]
            seg = _Segments(segs)
            sst = [_unicode_string(seg) for _ in range(total_unique)]
        elif rid == 0x000A and sheets and pos >= sheets[0][1]:
            break

    out = {}
    for name, off in sheets:
        cells, pending_formula = {}, None
        for pos, rid, b in _records(wb, off):
            if rid == 0x000A:  # EOF
                break
            if rid == 0x00FD:      # LABELSST
                r, c, _, i = struct.unpack_from("<HHHI", b, 0)
                cells[(r, c)] = sst[i]
            elif rid == 0x0204:    # LABEL
                r, c, _, cch = struct.unpack_from("<HHHH", b, 0)
                wide = b[8] & 1
                cells[(r, c)] = b[9:9 + cch * 2].decode("utf-16-le") if wide \
                    else b[9:9 + cch].decode("latin-1")
            elif rid == 0x0203:    # NUMBER
                r, c, _, v = struct.unpack_from("<HHHd", b, 0)
                cells[(r, c)] = v
            elif rid == 0x027E:    # RK
                r, c, _, v = struct.unpack_from("<HHHI", b, 0)
                cells[(r, c)] = _rk(v)
            elif rid == 0x00BD:    # MULRK
                r, c0 = struct.unpack_from("<HH", b, 0)
                n = (len(b) - 6) // 6
                for k in range(n):
                    _, v = struct.unpack_from("<HI", b, 4 + 6 * k)
                    cells[(r, c0 + k)] = _rk(v)
            elif rid == 0x0006:    # FORMULA: cached result
                r, c = struct.unpack_from("<HH", b, 0)
                if b[12:14] == b"\xff\xff" and b[6] == 0:
                    pending_formula = (r, c)          # string result follows in STRING
                elif b[12:14] != b"\xff\xff":
                    cells[(r, c)] = struct.unpack_from("<d", b, 6)[0]
            elif rid == 0x0207 and pending_formula:  # STRING
                cch, wide = struct.unpack_from("<H", b, 0)[0], b[2] & 1
                cells[pending_formula] = b[3:3 + cch * 2].decode("utf-16-le") if wide \
                    else b[3:3 + cch].decode("latin-1")
                pending_formula = None
        if cells:
            nr = max(r for r, _ in cells) + 1
            nc = max(c for _, c in cells) + 1
            grid = [["" for _ in range(nc)] for _ in range(nr)]
            for (r, c), v in cells.items():
                grid[r][c] = v
        else:
            grid = []
        out[name] = grid
    return out


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    book = read_xls(sys.argv[1])
    if len(sys.argv) == 2:
        for n, g in book.items():
            print(f"{n!r}: {len(g)} rows x {len(g[0]) if g else 0} cols")
    else:
        for row in book[sys.argv[2]][:int(sys.argv[3])]:
            print(row)
