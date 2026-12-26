"""Draws the anatomical figures in public/figures. Schematic drawings, not patient images.

Usage: python3 scripts/draw-figures.py public/figures   (needs numpy and shapely)
All images follow the radiological convention: the patient's right is on the left.
"""
import math, random, sys, os
import numpy as np
from shapely.geometry import Polygon, LineString, Point, MultiLineString
from shapely.prepared import prep
from shapely import affinity
from shapely.ops import unary_union

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/figures"
os.makedirs(OUT, exist_ok=True)

INK = "#24323b"
MUSCLE, MUSCLE_L = "#ecd3c8", "#a86f5e"
GLAND = "#f6ebe3"
ARTERY, ARTERY_L = "#dd9486", "#96392c"
VEIN, VEIN_L = "#c9cfdd", "#566382"
CART, BONE = "#dfe8ec", "#efede6"
LESION, LESION_L = "#a9c6d5", "#0f4c6b"
FAT = "#f7f8f6"
AIR = "#ffffff"


def spline(pts, closed=True, n=10):
    p = [np.array(q, float) for q in pts]
    N = len(p)
    out = []
    for i in range(N if closed else N - 1):
        g = (lambda k: p[k % N]) if closed else (lambda k: p[min(max(k, 0), N - 1)])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    if not closed:
        out.append(p[-1])
    return [tuple(q) for q in out]


def blob(pts, n=10):
    return Polygon(spline(pts, True, n)).buffer(0)


def ell(cx, cy, rx, ry, rot=0):
    return affinity.rotate(affinity.scale(Point(cx, cy).buffer(1, 32), rx, ry), rot, origin=(cx, cy))


class Fig:
    def __init__(s, name, w, h, seed=3):
        s.name, s.w, s.h, s.o = name, w, h, []
        s.r = random.Random(seed)

    def path(s, g, close=True):
        gs = getattr(g, "geoms", [g])
        d = ""
        for q in gs:
            rings = [q.exterior, *q.interiors] if q.geom_type == "Polygon" else [q]
            for r in rings:
                c = list(r.simplify(.12).coords)
                if q.geom_type == "Polygon":
                    c = c[:-1]
                x0, y0 = round(c[0][0], 1), round(c[0][1], 1)
                d += f"M{x0:g} {y0:g}l"
                seg = []
                for x, y in c[1:]:
                    x, y = round(x, 1), round(y, 1)
                    seg.append(f"{x-x0:.4g} {y-y0:.4g}".replace(" -", "-"))
                    x0, y0 = x, y
                d += " ".join(seg)
                if q.geom_type == "Polygon":
                    d += "z"
        return d

    def fill(s, g, f, stroke=INK, w=1.0, op=1):
        if g.is_empty: return
        st = f' stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"' if stroke else ""
        o = f' fill-opacity="{op}"' if op != 1 else ""
        s.o.append(f'<path d="{s.path(g)}" fill="{f}"{o}{st}/>')

    def line(s, g, stroke=INK, w=.8, dash=None):
        if g.is_empty: return
        if g.geom_type == "GeometryCollection":
            g = MultiLineString([q for q in g.geoms if q.geom_type == "LineString"])
        da = f' stroke-dasharray="{dash}"' if dash else ""
        s.o.append(f'<path d="{s.path(g)}" fill="none" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{da}/>')

    def curve(s, pts, **k):
        s.line(LineString(spline(pts, False)), **k)

    def stipple(s, g, spacing, color=INK, size=.9):
        """Dots at a spacing that may depend on the position."""
        f = spacing if callable(spacing) else (lambda x, y: spacing)
        x0, y0, x1, y1 = g.bounds
        P = prep(g)
        cell, grid, pts = 4., {}, []
        tries = int((x1 - x0) * (y1 - y0) * 1.1)
        for _ in range(tries):
            x, y = s.r.uniform(x0, x1), s.r.uniform(y0, y1)
            d = f(x, y)
            ci, cj, m = int(x // cell), int(y // cell), int(d // cell) + 1
            if any((x - a) ** 2 + (y - b) ** 2 < d * d for i in range(ci - m, ci + m + 1) for j in range(cj - m, cj + m + 1) for a, b in grid.get((i, j), ())):
                continue
            if P.contains(Point(x, y)):
                grid.setdefault((ci, cj), []).append((x, y))
                pts.append((x, y))
        for k, z in enumerate((size * .75, size, size * 1.35)):
            sel = pts[k::3]
            s.o.append(f'<path d="{"".join(f"M{x:.1f} {y:.1f}h0" for x, y in sel)}" stroke="{color}" stroke-width="{z:.2f}" stroke-linecap="round" fill="none"/>')

    def fibres(s, g, angle, gap, color=MUSCLE_L, w=.5, wave=1.2, frac=.8):
        """Broken wavy lines along the fibre direction, clipped to the shape."""
        if g.is_empty: return
        cx, cy = g.centroid.x, g.centroid.y
        R = max(g.bounds[2] - g.bounds[0], g.bounds[3] - g.bounds[1])
        inner = g.buffer(-gap * .35)
        segs, y = [], -R
        while y < R:
            x, ph = -R + s.r.uniform(0, 10), s.r.uniform(0, 6)
            while x < R:
                L = s.r.uniform(10, 34)
                if s.r.random() < frac:
                    segs.append(LineString([(cx + t, cy + y + wave * math.sin(t / 13 + ph)) for t in np.linspace(x, x + L, 5)]))
                x += L + s.r.uniform(2, 6)
            y += gap * s.r.uniform(.75, 1.1)
        m = affinity.rotate(MultiLineString(segs), angle, origin=(cx, cy)).intersection(inner)
        s.line(m, color, w)

    def vessel(s, g, f, l, w=1.0, wall=2.2):
        s.fill(g, "#fff", l, w)
        s.fill(g.buffer(-wall), f, l, w * .5)

    def save(s):
        t = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}">' + "".join(s.o) + "</svg>\n"
        open(f"{OUT}/{s.name}.svg", "w").write(t)
        print(s.name, len(t) // 1024, "KB")


# ---------------------------------------------------------------- thyroid, 100 units = 1 cm
def lobulated(cx, cy, rx, ry):
    """An ovoid with a few shallow, unequal lobulations."""
    bumps = [(.1, .20, .26), (.8, .15, .24), (1.5, .24, .27), (2.2, .16, .25), (2.95, .21, .25), (3.65, .17, .26), (4.35, .24, .25), (5.0, .15, .23), (5.6, .18, .24)]
    pts = []
    for a in np.linspace(0, 2 * math.pi, 150, endpoint=False):
        b = .86 + sum(.72 * h * math.exp(-(((a - c + math.pi) % (2 * math.pi) - math.pi) / w) ** 2) for c, h, w in bumps)
        pts.append((cx + rx * b * math.cos(a), cy + ry * b * math.sin(a)))
    g = Polygon(pts)
    x0, y0, x1, y1 = g.bounds
    g = affinity.scale(g, 2 * rx / (x1 - x0), 2 * ry / (y1 - y0))
    x0, y0, x1, y1 = g.bounds
    return affinity.translate(g, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)


def thyroid(name, x0, x1, y0, y1, detail):
    W, H = (x1 - x0) * 100, (y1 - y0) * 100
    f = Fig(name, round(W), round(H))
    T = lambda pts: [((x - x0) * 100, (y - y0) * 100) for x, y in pts]
    B = lambda pts: blob(T(pts))
    E = lambda cx, cy, rx, ry, r=0: ell((cx - x0) * 100, (cy - y0) * 100, rx * 100, ry * 100, r)
    M = lambda pts: [(-x, y) for x, y in pts]
    box = Polygon([(0, 0), (W, 0), (W, H), (0, H)])
    lw = 1.0 if detail else 2.2
    skin = lambda x: .12 + .012 * x * x
    top = spline(T([(x, skin(x)) for x in np.linspace(x0 - .2, x1 + .2, 12)]), False)
    deep = spline(T([(x, skin(x) + .3) for x in np.linspace(x0 - .2, x1 + .2, 12)]), False)
    body = Polygon(top + [(W + 20, H + 20), (-20, H + 20)]).intersection(box)
    fat = Polygon(top + deep[::-1]).intersection(box)
    if detail:
        f.fill(body, FAT, None)
    trachea = B([(0, 1.36), (.55, 1.47), (.93, 1.85), (1.0, 2.35), (.8, 2.82), (.4, 2.95), (0, 2.92), (-.4, 2.95), (-.8, 2.82), (-1.0, 2.35), (-.93, 1.85), (-.55, 1.47)])
    lobeR = B([(-.45, 1.12), (-1.1, 1.0), (-1.9, 1.06), (-2.6, 1.3), (-3.0, 1.75), (-3.02, 2.3), (-2.72, 2.85), (-2.1, 3.14), (-1.5, 3.08), (-1.1, 2.82), (-.9, 2.5), (-.8, 2.1), (-.6, 1.75), (-.3, 1.5)])
    lobeL = B([(.45, 1.12), (1.1, 1.02), (1.75, 1.1), (2.3, 1.4), (2.55, 1.85), (2.45, 2.4), (2.1, 2.8), (1.62, 2.93), (1.2, 2.72), (.92, 2.45), (.8, 2.1), (.6, 1.75), (.3, 1.5)])
    isth = B([(-.8, 1.08), (0, 1.14), (.8, 1.08), (.7, 1.6), (0, 1.5), (-.7, 1.6)])
    gland = unary_union([lobeR, lobeL, isth]).buffer(12).buffer(-12).difference(trachea.buffer(2.5)).buffer(-1.5).buffer(1.5)
    nod = lobulated((-1.96 - x0) * 100, (2.06 - y0) * 100, 80, 54)
    scmR = B([(-2.35, .72), (-3.0, .62), (-3.9, .74), (-4.7, 1.1), (-5.05, 1.5), (-4.6, 1.52), (-3.9, 1.35), (-3.1, 1.1), (-2.5, .93)])
    shR = B([(-.22, .6), (-.8, .55), (-1.6, .58), (-2.25, .72), (-2.2, .83), (-1.6, .77), (-.9, .75), (-.3, .76)])
    stR = B([(-.35, .84), (-1.0, .81), (-1.8, .86), (-2.5, 1.02), (-2.8, 1.24), (-2.5, 1.2), (-1.85, 1.0), (-1.1, .94), (-.4, 1.0)])
    lcR = B([(-.85, 3.48), (-1.3, 3.32), (-2.0, 3.36), (-2.55, 3.65), (-2.5, 4.0), (-1.9, 4.2), (-1.2, 4.15), (-.9, 3.85)])
    mir = lambda g: affinity.scale(g, -1, 1, origin=((0 - x0) * 100, 0))
    muscles = [(scmR, 14), (mir(scmR), -14), (shR, 2), (mir(shR), -2), (stR, 10), (mir(stR), -10), (lcR, 12), (mir(lcR), -12)]
    vert = B([(-.9, 3.7), (-.5, 3.5), (0, 3.45), (.5, 3.5), (.9, 3.7), (1.15, 4.3), (1.1, 5), (-1.1, 5), (-1.15, 4.3)])
    f.fill(vert.intersection(box), BONE, INK, lw)
    if detail:
        f.stipple(vert.buffer(-7).intersection(box), 7, INK, .7)
        f.line(vert.buffer(-5).exterior.intersection(box), INK, .4)
        f.fill(fat, "#f2f0ea", None)
        f.stipple(fat, 9, "#8d9488", .7)
        rest = body.difference(unary_union([m for m, _ in muscles] + [vert, trachea, gland, fat])).buffer(-3)
        f.stipple(rest, 11, "#8d9488", .6)
    f.line(LineString(top), INK, lw * 1.4)
    f.line(LineString(deep), INK, lw * .5)
    for m, a in muscles:
        m = m.intersection(box)
        f.fill(m, MUSCLE, MUSCLE_L if detail else INK, lw * .9)
        f.fibres(m, a, 3.0 if detail else 9, w=.55 if detail else 1.2)
    f.fill(gland, GLAND, INK, lw * 1.15)
    if detail:
        cx, cy = (-1.96 - x0) * 100, (2.06 - y0) * 100
        f.stipple(gland.difference(nod).buffer(-2), lambda x, y: 4.6 + 1.6 * math.sin(x / 23) * math.sin(y / 17), "#8b6350", .75)
    # trachea: mucosa, open cartilage ring, membranous wall
    f.fill(trachea, "#f3e6df", INK, lw)
    inner = trachea.buffer(-15)
    ring = trachea.buffer(-3.5).difference(trachea.buffer(-10.5)).difference(E(0, 3.25, .62, .55))
    f.fill(inner, AIR, INK, lw * .8)
    f.fill(ring, CART, "#5b7684", lw * .7)
    # oesophagus
    eso = E(1.0, 3.14, .42, .24, 8)
    f.fill(eso, MUSCLE, MUSCLE_L if detail else INK, lw * .9)
    f.line(eso.buffer(-6).exterior, MUSCLE_L, .5 * lw)
    f.curve(T([(.78, 3.12), (.9, 3.17), (1.0, 3.12), (1.1, 3.18), (1.22, 3.15)]), w=lw * .9)
    # carotid sheath
    for sx in (-1, 1):
        k = 0 if sx < 0 else .42
        f.vessel(E(sx * (3.4 - k), 2.42, .35, .35), ARTERY, ARTERY_L, lw, 5 if detail else 6)
        if detail: f.vessel(E(sx * (4.17 - k), 1.98, .46, .31, sx * 16), VEIN, VEIN_L, lw, 2.5)
        f.fill(E(sx * (3.86 - k), 2.58, .075, .075), "#f3e3a8", INK, lw * .7)
    # nodule
    f.fill(nod, LESION, LESION_L, lw * 1.5)
    if detail:
        f.stipple(nod.buffer(-1.5), lambda x, y: 2.75 + .7 * math.sin(x / 9 + y / 14) * math.sin(y / 8), LESION_L, .95)
    else:
        f.stipple(gland.difference(nod).buffer(-4), 13, "#8b6350", 1.4)
        f.stipple(nod.buffer(-3), 7, LESION_L, 1.9)
    f.save()


thyroid("thyroid", -4.8, 4.3, 0, 4.1, True)
thyroid("tirads", -3.75, 1.65, .1, 4.15, False)


# ---------------------------------------------------------------- other organs, 240 x 180
LW = 1.7


def lung():
    """Axial chest at the level of the main pulmonary artery."""
    f = Fig("lungrads", 240, 180, 5)
    chest = blob([(120, 16), (165, 18), (208, 38), (229, 80), (222, 125), (190, 156), (150, 166), (120, 162), (90, 166), (50, 156), (18, 125), (11, 80), (32, 38), (75, 18)])
    f.fill(chest, FAT, INK, LW)
    wall = chest.buffer(-6)
    f.fill(wall, MUSCLE, MUSCLE_L, .8)
    f.fibres(wall.difference(wall.buffer(-9)), 0, 3, w=.6)
    rl = blob([(98, 34), (72, 33), (45, 47), (28, 80), (32, 118), (52, 141), (82, 148), (102, 138), (106, 120), (98, 104), (90, 90), (92, 66), (99, 48)])
    ll = blob([(142, 34), (168, 33), (195, 47), (212, 80), (208, 118), (188, 141), (160, 149), (147, 141), (149, 122), (150, 104), (156, 88), (151, 66), (143, 48)])
    med = blob([(120, 27), (142, 32), (152, 64), (157, 88), (151, 104), (150, 126), (140, 138), (120, 134), (105, 128), (97, 104), (89, 88), (91, 64), (98, 32)])
    f.fill(med, "#f3f2ee", None)
    for g in (rl, ll):
        f.fill(g, AIR, INK, LW * .8)
    # oblique fissures
    f.line(LineString(spline([(29, 92), (52, 84), (74, 88), (91, 96)], False)).intersection(rl), INK, .6, "3 2.4")
    f.line(LineString(spline([(211, 92), (188, 84), (168, 88), (152, 97)], False)).intersection(ll), INK, .6, "3 2.4")
    # pulmonary vessels, thinning outwards from each hilum
    def tree(x, y, a, L, w, g):
        if L < 6: return
        x2, y2 = x + L * math.cos(a), y + L * math.sin(a)
        f.line(LineString([(x, y), ((x + x2) / 2 + f.r.uniform(-1, 1), (y + y2) / 2 + f.r.uniform(-1, 1)), (x2, y2)]).intersection(g.buffer(-4)), "#7b8a93", w)
        for d in (-.42, .38):
            tree(x2, y2, a + d + f.r.uniform(-.15, .15), L * .72, w * .68, g)
    for a in (2.35, 2.95, 3.6, 4.15): tree(91, 90, a, 20, 2.1, rl)
    for a in (.75, .15, -.5, -1.05): tree(156, 90, a, 19, 2.1, ll)
    # ascending aorta, SVC, main and right pulmonary artery, bronchi, descending aorta, oesophagus
    f.fill(blob([(126, 50), (141, 50), (149, 62), (147, 80), (134, 88), (116, 87), (98, 88), (97, 79), (116, 78), (128, 74), (124, 62)]), "#c9cfdd", VEIN_L, 1.1)
    f.fill(ell(113, 61, 12.5, 12.5), ARTERY, ARTERY_L, 1.2)
    f.fill(ell(97, 67, 5.5, 7), VEIN, VEIN_L, 1.1)
    f.fill(ell(107, 98, 7, 4.6, -18), AIR, INK, 1.2)
    f.fill(ell(131, 98, 7, 4.6, 18), AIR, INK, 1.2)
    f.fill(ell(140, 119, 9, 9), ARTERY, ARTERY_L, 1.2)
    f.fill(ell(121, 111, 6, 3.2), MUSCLE, MUSCLE_L, 1)
    # bones: sternum, vertebra with arch, ribs
    f.fill(blob([(104, 21), (120, 19), (136, 21), (135, 28), (120, 29.5), (105, 28)]), BONE, INK, 1.2)
    f.fill(blob([(107, 131), (113, 121), (120, 119), (127, 121), (133, 131), (129, 139), (120, 141), (111, 139)]), BONE, INK, 1.2)
    f.fill(blob([(112, 140), (100, 146), (99, 150), (113, 149), (118, 160), (122, 160), (127, 149), (141, 150), (140, 146), (128, 140), (129, 145), (120, 149), (111, 145)]), BONE, INK, 1)
    f.fill(ell(120, 143.5, 6.5, 4.2), "#fff", INK, .8)
    f.fill(ell(120, 143.5, 3.4, 2.4), "#f3e3a8", INK, .6)
    for x, y, r in ((24, 62, -62), (17.5, 96, 88), (32, 132, 52), (62, 153, 18), (54, 33, -32), (216, 62, 62), (222.5, 96, -88), (208, 132, -52), (178, 153, -18), (186, 33, 32)):
        f.fill(ell(x, y, 9, 2.7, r), BONE, INK, 1)
    n = blob([(53, 112), (60, 108), (67, 111), (70, 118), (65, 125), (57, 125), (51, 119)])
    f.fill(n, LESION, LESION_L, LW)
    f.stipple(n.buffer(-1), 2.7, LESION_L, .9)
    f.save()


def breast():
    """Mediolateral oblique view: pectoral muscle behind, nipple in profile."""
    f = Fig("birads", 240, 180, 8)
    br = blob([(40, 0), (74, 16), (114, 38), (154, 64), (183, 92), (191, 112), (182, 134), (156, 152), (118, 162), (82, 164), (58, 168), (42, 182), (20, 200), (0, 200), (0, -20), (20, -14)])
    box = Polygon([(8, 6), (236, 6), (236, 174), (8, 174)])
    br = br.intersection(box)
    f.fill(br, FAT, INK, LW)
    f.line(br.buffer(-3).exterior.intersection(box.buffer(-4)), INK, .5)
    pec = Polygon(spline([(8, 6), (46, 6), (42, 40), (31, 80), (18, 118), (8, 138)], False)).buffer(0)
    nip = (187, 106)
    f.fill(blob([(185, 98), (195, 100), (198, 106), (196, 112), (186, 114)]), MUSCLE, INK, LW * .8)
    gland = blob([(58, 62), (88, 56), (120, 68), (150, 85), (176, 101), (177, 107), (152, 121), (122, 136), (90, 142), (64, 132), (50, 104)])
    # lobes: ducts from the nipple to clusters of lobules
    f.fill(gland, GLAND, None)
    f.stipple(gland.buffer(-2), 5.5, "#8b6350", .7)
    # Cooper ligaments
    for a, b in (((84, 57), (80, 27)), ((108, 62), (105, 42)), ((134, 76), (133, 55)), ((158, 90), (161, 74)), ((84, 142), (82, 160)), ((110, 139), (113, 155)), ((136, 129), (141, 156)), ((160, 118), (168, 140))):
        f.curve([a, ((a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2), b], stroke="#8d9488", w=.8)
    for k, a in enumerate(np.linspace(-.36, .28, 8)):
        L = 108 + 12 * math.sin(k * 2.1)
        pts = [(nip[0] - t * L * math.cos(a * (.35 + .75 * t)), nip[1] + t * L * math.sin(a * (.35 + .75 * t))) for t in np.linspace(0.05, 1, 6)]
        f.curve(pts, stroke="#a86f5e", w=1.1)
        for t in (3, 4, 5):
            for s in (-1, 1):
                x, y = pts[t]
                x2, y2 = x - 6.5, y + s * 5.5
                f.line(LineString([(x, y), (x2, y2)]), "#a86f5e", .8)
                for dx, dy in ((0, 0), (-3, s * 1.2), (-1, s * 3)):
                    f.fill(ell(x2 + dx, y2 + dy, 1.7, 1.7), "#ecd3c8", "#a86f5e", .6)
    f.fill(pec, MUSCLE, MUSCLE_L, LW * .8)
    f.fibres(pec, 72, 3.4, w=.7)
    for i in range(17):
        a, L = i * 2 * math.pi / 17 + .1 * math.sin(i * 2.7), 19 + 4 * math.sin(i * 1.9)
        f.line(LineString([(108 + 9 * math.cos(a), 84 + 8 * math.sin(a)), (108 + L * math.cos(a + .06), 84 + L * .92 * math.sin(a + .06))]), LESION_L, 1.1)
    m = Polygon([(108 + (11.5 + 1.6 * math.sin(i * 2.4)) * math.cos(i * math.pi / 10), 84 + (10.5 + 1.5 * math.cos(i * 1.8)) * math.sin(i * math.pi / 10)) for i in range(20)])
    f.fill(m, LESION, LESION_L, LW * .9)
    f.stipple(m.buffer(-2), 2.7, LESION_L, .9)
    f.save()


def liver():
    """Axial upper abdomen at the level of the hepatic veins."""
    f = Fig("lirads", 240, 180, 9)
    body = blob([(120, 14), (165, 17), (208, 38), (230, 80), (224, 124), (192, 156), (152, 167), (120, 162), (88, 167), (48, 156), (16, 124), (10, 80), (32, 38), (75, 17)])
    f.fill(body, FAT, INK, LW)
    wall = body.buffer(-5)
    cav = wall.buffer(-8)
    f.fill(wall, MUSCLE, MUSCLE_L, .8)
    f.fibres(wall.difference(cav), 0, 3, w=.6)
    f.fill(cav, "#f4f4f1", INK, .8)
    sp = blob([(214, 92), (211, 120), (194, 141), (172, 149), (168, 143), (182, 130), (192, 112), (200, 92), (208, 86)])
    st = blob([(150, 42), (178, 40), (203, 56), (210, 78), (198, 92), (190, 112), (170, 120), (156, 108), (152, 84), (146, 62)])
    li = blob([(28, 66), (44, 42), (74, 29), (110, 26), (144, 32), (164, 44), (158, 56), (142, 62), (132, 74), (124, 88), (112, 98), (108, 112), (98, 122), (92, 138), (74, 149), (50, 142), (31, 122), (23, 94)])
    f.fill(st, "#f3e6df", INK, LW * .8)
    f.fill(st.buffer(-5), AIR, MUSCLE_L, .8)
    for y in (62, 76, 90, 102):
        f.line(LineString(spline([(154, y), (166, y + 3), (178, y - 1), (190, y + 3), (204, y)], False)).intersection(st.buffer(-6.5)), MUSCLE_L, .7)
    f.fill(sp, "#d9bfc4", INK, LW * .8)
    f.stipple(sp.buffer(-2), 3.6, "#7d4a55", .7)
    f.fill(li, "#eed9cd", INK, LW)
    f.stipple(li.buffer(-2), 4.4, "#8b5a48", .7)
    # falciform ligament
    f.curve([(130, 28), (128, 38), (124, 47)], w=1)
    # hepatic veins to the IVC
    for a, w0 in (([(105, 108), (82, 104), (58, 104), (38, 108)], 5), ([(107, 104), (94, 86), (82, 68), (74, 50)], 5.5), ([(111, 102), (118, 82), (132, 62), (147, 47)], 4.5)):
        c = spline(a, False, 40)
        n = len(c)
        p = unary_union([Point(q).buffer(w0 / 2 + 1 - (w0 / 2 - .2) * i / n) for i, q in enumerate(c)] + [LineString(c).buffer(.9)])
        f.fill(p, VEIN, VEIN_L, .8)
    f.fill(ell(107, 109, 9, 6.8, -20), VEIN, VEIN_L, 1.2)
    f.fill(ell(134, 114, 7.5, 7.5), ARTERY, ARTERY_L, 1.2)
    f.fill(ell(140, 100, 5.5, 3.6, -30), MUSCLE, MUSCLE_L, 1)
    f.fill(blob([(104, 134), (110, 124), (120, 121), (130, 124), (136, 134), (132, 143), (120, 146), (108, 143)]), BONE, INK, 1.2)
    f.fill(blob([(112, 144), (99, 149), (99, 153), (113, 152), (118, 162), (122, 162), (127, 152), (141, 153), (141, 149), (128, 144), (129, 149), (120, 152), (111, 149)]), BONE, INK, 1)
    f.fill(ell(120, 148, 6.5, 4.2), "#fff", INK, .8)
    f.fill(ell(120, 148, 3.4, 2.4), "#f3e3a8", INK, .6)
    for x, y, r in ((22, 62, -62), (16, 96, 88), (32, 134, 52), (62, 154, 18), (218, 62, 62), (224, 96, -88), (208, 134, -52), (178, 154, -18)):
        f.fill(ell(x, y, 9, 2.7, r), BONE, INK, 1)
    c = ell(53, 82, 13, 12)
    f.fill(c, "#fff", LESION_L, LW * .9)
    f.fill(c.buffer(-2.4), LESION, LESION_L, .8)
    f.stipple(c.buffer(-3.5), 2.7, LESION_L, .9)
    f.save()


def prostate():
    """Axial section at mid gland."""
    f = Fig("pirads", 240, 180, 4)
    box = Polygon([(0, 0), (240, 0), (240, 180), (0, 180)])
    for sx in (1, -1):
        m = lambda p: [(120 + sx * (x - 120), y) for x, y in p]
        oi = blob(m([(8, 20), (30, 14), (44, 34), (46, 70), (38, 108), (22, 132), (2, 140), (2, 60)])).intersection(box)
        f.fill(oi, MUSCLE, MUSCLE_L, 1.2)
        f.fibres(oi, sx * 82, 3.4, w=.7)
        la = blob(m([(53, 46), (58, 60), (58, 90), (64, 118), (80, 148), (76, 151), (58, 126), (51, 96), (50, 62)]))
        f.fill(la, MUSCLE, MUSCLE_L, 1.1)
        f.fibres(la, sx * 80, 2.6, w=.6)
    # symphysis and pubic bones
    for sx in (1, -1):
        f.fill(blob([(120 + sx * (x - 120), y) for x, y in ((117, 4), (117, 22), (104, 24), (84, 14), (74, 2), (90, -6))]).intersection(box), BONE, INK, 1.2)
    # dorsal venous complex
    for x, y in ((104, 34), (112, 31), (120, 34), (128, 31), (136, 34)):
        f.fill(ell(x, y, 3.6, 2.4), VEIN, VEIN_L, .8)
    pr = blob([(120, 42), (142, 44), (163, 55), (175, 76), (174, 98), (160, 115), (140, 121), (120, 116), (100, 121), (80, 115), (66, 98), (65, 76), (77, 55), (98, 44)])
    f.fill(pr, "#f8f1ea", INK, LW * 1.1)
    tz = blob([(120, 46), (138, 48), (154, 59), (160, 76), (153, 91), (138, 98), (120, 94), (102, 98), (87, 91), (80, 76), (86, 59), (102, 48)])
    # peripheral zone: ducts running to the urethra
    pz = pr.buffer(-2).difference(tz)
    for a in np.linspace(-.35, math.pi + .35, 44):
        f.line(LineString([(120 + 30 * math.cos(a), 76 + 14 * math.sin(a)), (120 + 60 * math.cos(a), 76 + 50 * math.sin(a))]).intersection(pz.buffer(-1.5)), "#a86f5e", .6)
    f.fill(tz, GLAND, INK, 1.2)
    for x, y, r in ((101, 64, 10), (96, 81, 8.5), (110, 84, 6), (139, 63, 10.5), (145, 81, 8), (130, 84, 6.5)):
        n = ell(x, y, r, r * .92)
        f.fill(n, "#ecd3c8", MUSCLE_L, .9)
        for k in (.68, .38):
            f.line(ell(x, y, r * k, r * .92 * k).exterior, MUSCLE_L, .6)
    afs = blob([(108, 45), (132, 45), (127, 56), (120, 62), (113, 56)])
    f.fill(afs, MUSCLE, MUSCLE_L, .9)
    f.fibres(afs, 90, 2.4, w=.6)
    f.fill(ell(120, 73, 4, 5), AIR, INK, 1.1)
    for sx in (-1, 1):
        # neurovascular bundle
        x, y = 120 + sx * 50, 119
        f.fill(ell(x, y, 2.6, 2.6), ARTERY, ARTERY_L, .8)
        f.fill(ell(x + sx * 5.5, y - 4, 3, 2.3), VEIN, VEIN_L, .8)
        f.fill(ell(x - sx * 3, y + 5, 1.6, 1.6), "#f3e3a8", INK, .7)
    rec = blob([(120, 126), (142, 128), (156, 142), (155, 160), (140, 171), (120, 173), (100, 171), (85, 160), (84, 142), (98, 128)])
    f.fill(rec, MUSCLE, MUSCLE_L, 1.3)
    f.line(rec.buffer(-4).exterior, MUSCLE_L, .7)
    f.fill(rec.buffer(-8.5), AIR, INK, 1.1)
    le = blob([(72, 94), (80, 95), (92, 102), (96, 110), (90, 115), (80, 111), (71, 102)]).intersection(pr.buffer(-1.5))
    f.fill(le, LESION, LESION_L, LW)
    f.stipple(le.buffer(-1), 2.6, LESION_L, .9)
    f.save()


def ovary():
    """Coronal view of the uterus, tubes and ovaries, from the front."""
    f = Fig("orads", 240, 180, 6)
    # broad ligament
    bl = blob([(16, 62), (60, 46), (100, 50), (120, 40), (140, 50), (180, 46), (224, 62), (206, 100), (160, 118), (138, 132), (120, 138), (102, 132), (80, 118), (34, 100)])
    f.fill(bl, "#f4f4f1", "#8d9488", .8)
    for sx in (1, -1):
        X = lambda x: 120 + sx * (x - 120)
        # tube with fimbriae
        c = spline([(X(144), 50), (X(166), 38), (X(190), 32), (X(210), 40), (X(217), 56)], False, 40)
        n = len(c)
        tube = unary_union([Point(q).buffer(2.4 + 4.2 * (i / n) ** 2) for i, q in enumerate(c)])
        for k in range(-3, 4):
            a = math.pi / 2 + k * .3 - sx * .15
            f.fill(LineString([(X(217), 57), (X(217) + 9 * math.cos(a), 58 + 11 * math.sin(a)), (X(217) + 12 * math.cos(a), 58 + 14 * math.sin(a))]).buffer(1.5), "#ecd3c8", MUSCLE_L, .8)
        f.fill(tube, "#ecd3c8", INK, 1.2)
        f.curve([(X(148), 50), (X(168), 39), (X(190), 33.5), (X(208), 41), (X(214), 53)], stroke=MUSCLE_L, w=.8)
        # ovarian ligament
        f.curve([(X(143), 63), (X(156), 68), (X(168), 73)], stroke=MUSCLE_L, w=3.4)
    ut = blob([(120, 34), (138, 38), (149, 50), (147, 66), (138, 86), (132, 104), (133, 122), (131, 136), (120, 139), (109, 136), (107, 122), (108, 104), (102, 86), (93, 66), (91, 50), (102, 38)])
    vag = blob([(105, 128), (102, 146), (103, 176), (137, 176), (138, 146), (135, 128), (128, 142), (120, 144), (112, 142)])
    f.fill(vag, "#f3e6df", INK, LW * .8)
    for y in (152, 159, 166):
        f.curve([(106, y), (120, y + 2.5), (134, y)], stroke=MUSCLE_L, w=.7)
    f.fill(ut, MUSCLE, INK, LW)
    cavity = blob([(120, 53), (135, 50), (130, 62), (124, 80), (122, 96), (123, 112), (121.5, 134), (118.5, 134), (117, 112), (118, 96), (116, 80), (110, 62), (105, 50)])
    for k in (4.5, 8.5, 12.5):
        f.line(ut.buffer(-k).difference(cavity.buffer(4)).boundary, MUSCLE_L, .55, "9 3")
    f.fill(cavity.buffer(3), "#f6ebe3", MUSCLE_L, .9)
    f.fill(cavity, AIR, INK, 1.1)
    # patient's left ovary: follicles and a corpus luteum
    ov = ell(184, 77, 18, 11.5, -8)
    f.fill(ov, GLAND, INK, LW * .8)
    f.stipple(ov.buffer(-1.5), 3.6, "#8b6350", .7)
    for x, y, r in ((174, 73, 3.4), (183, 71, 2.6), (193, 74, 4), (190, 82, 2.6), (178, 83, 2.8)):
        f.fill(ell(x, y, r, r), AIR, "#8b6350", .9)
    # patient's right ovary with a multilocular cyst
    ovr = ell(63, 78, 19, 11.5, 8)
    f.fill(ovr, GLAND, INK, LW * .8)
    f.stipple(ovr.buffer(-1.5), 3.6, "#8b6350", .7)
    cy = blob([(52, 80), (66, 76), (81, 84), (87, 102), (80, 121), (62, 128), (43, 121), (36, 103), (41, 87)])
    f.fill(cy, "#fff", LESION_L, LW)
    f.fill(cy.buffer(-2.6), LESION, LESION_L, .8, .75)
    q = cy.buffer(-2.6)
    for a in ([(36, 108), (54, 102), (66, 106), (90, 98)], [(62, 104), (58, 116), (61, 130)], [(67, 105), (68, 90), (62, 74)]):
        f.line(LineString(spline(a, False)).intersection(q), "#fff", 2.6)
        f.line(LineString(spline(a, False)).intersection(q), LESION_L, .9)
    f.save()


for g in (lung, breast, liver, prostate, ovary):
    g()
