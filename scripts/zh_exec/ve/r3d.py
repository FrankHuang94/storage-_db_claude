"""Tiny solid renderer: builds parts from faces in 3D, projects them, paints back to front as flat vector shapes.
Needs: shapely, numpy."""
import math
import numpy as np
from svgkit import *

X, Y, Z = np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.])
LIGHT = np.array([-.45, -.55, .9]); LIGHT = LIGHT/np.linalg.norm(LIGHT)


class Cam:
    def __init__(self, az, el, scale, ox, oy):
        a, e = math.radians(az), math.radians(el)
        # y (along the hand) runs mostly to the right on the page; z is up
        self.right = np.array([math.sin(a), math.cos(a), 0])
        self.view = np.array([math.cos(a)*math.cos(e), -math.sin(a)*math.cos(e), math.sin(e)])   # toward the viewer
        self.up = np.cross(self.view, self.right) * 1.0
        if self.up[2] < 0:
            self.up = -self.up
        self.s, self.ox, self.oy = scale, ox, oy

    def p(self, v):
        v = np.asarray(v, float)
        return (self.ox + self.s*float(v @ self.right), self.oy - self.s*float(v @ self.up))

    def d(self, v):
        return float(np.asarray(v, float) @ self.view)


class Part:
    """faces: list of (pts Nx3, holes, normal, smooth, colour)"""
    def __init__(self, cat, base=None):
        self.cat, self.base, self.faces, self.lines = cat, base, [], []
        self.bias = 0

    def face(self, pts, holes=(), n=None, base=None, edge=True):
        pts = np.asarray(pts, float)
        if n is None:
            n = np.cross(pts[1]-pts[0], pts[2]-pts[1])
        l = np.linalg.norm(n)
        self.faces.append((pts, [np.asarray(h, float) for h in holes], n/l if l else np.array([0, 0, 1.]), base or self.base, edge))
        return self


def tone(cat, base, k):
    L, M, D, _ = C[cat]
    M = base or M
    if base:
        L, D = mix(base, "#ffffff", .62), mix(base, "#1b2430", .42)
    if k > .5:
        return mix(M, L, min(1, (k-.5)/.42))
    return mix(D, M, max(0, min(1, (k+.05)/.55)))


def basis(ax):
    ax = np.asarray(ax, float); ax = ax/np.linalg.norm(ax)
    t = np.array([0, 0, 1.]) if abs(ax[2]) < .9 else np.array([1., 0, 0])
    u = np.cross(ax, t); u /= np.linalg.norm(u)
    return ax, u, np.cross(ax, u)


def lathe(cat, o, ax, prof, base=None, n=36, cols=None, part=None):
    """Turned part: prof = [(distance along axis, radius), ...]."""
    P = part or Part(cat, base)
    o = np.asarray(o, float)
    ax, u, v = basis(ax)
    ang = [2*math.pi*i/n for i in range(n)]
    ring = lambda t, r: [o+ax*t+(u*math.cos(a)+v*math.sin(a))*r for a in ang]
    for k in range(len(prof)-1):
        (t0, r0), (t1, r1) = prof[k], prof[k+1]
        col = cols[k] if cols else None
        if abs(t0-t1) < 1e-9:                      # flat ring or disc
            s = 1 if r1 < r0 else -1
            big, small = max(r0, r1), min(r0, r1)
            pts = ring(t0, big)
            P.face(pts if s > 0 else pts[::-1], [ring(t0, small)] if small > 1e-6 else [], ax*s, col)
            continue
        A, B_ = ring(t0, r0), ring(t1, r1)
        for i in range(n):
            j = (i+1) % n
            am = (ang[i]+ang[i]+2*math.pi/n)/2
            rad = u*math.cos(am)+v*math.sin(am)
            nn = rad*(t1-t0) - ax*(r1-r0)
            if t1 < t0:
                nn = -nn
            P.face([A[i], A[j], B_[j], B_[i]], (), nn, col, edge=False)
        P.lines.append(("rim", A, r0)); P.lines.append(("rim", B_, r1))
    # end caps
    (t0, r0), (t1, r1) = prof[0], prof[-1]
    if r0 > 1e-6:
        P.face(ring(t0, r0)[::-1], [], -ax, cols[0] if cols else None)
    if r1 > 1e-6:
        P.face(ring(t1, r1), [], ax, cols[-1] if cols else None)
    P.axis = (o, ax)
    return P


def extrude(cat, poly, o, ex, ey, h, base=None, bevel=0, part=None, side=None):
    """Plate: 2D shapely polygon in the ex/ey plane at o, thickness h along ex x ey."""
    P = part or Part(cat, base)
    o, ex, ey = (np.asarray(k, float) for k in (o, ex, ey))
    ez = np.cross(ex, ey)
    m = lambda q, z: o+ex*q[0]+ey*q[1]+ez*z
    from shapely.geometry.polygon import orient
    for g in (poly.geoms if hasattr(poly, "geoms") else [poly]):
        g = orient(g, 1)
        if g.length > 0:
            g = orient(g.simplify(.02), 1)
        hh_ = h-bevel
        if not bevel:
            P.face([m(q, h) for q in g.exterior.coords[:-1]], [[m(q, h) for q in r.coords[:-1]] for r in g.interiors], ez)
        P.face([m(q, 0) for q in g.exterior.coords[:-1]][::-1], [[m(q, 0) for q in r.coords[:-1]] for r in g.interiors], -ez)
        rings = [g.exterior, *g.interiors]
        for r in rings:
            c = list(r.coords)
            hh = h-bevel if bevel and r is g.exterior else h
            for a, b in zip(c, c[1:]):
                d = (b[0]-a[0], b[1]-a[1])
                l = math.hypot(*d)
                if l < 1e-6:
                    continue
                nn = (ex*d[1]-ey*d[0])/l
                P.face([m(a, 0), m(b, 0), m(b, hh), m(a, hh)], (), nn, side, edge=False)
            P.lines.append(("loop", [m(q, hh) for q in c[:-1]], [m(q, 0) for q in c[:-1]]))
        if bevel:
            c = list(g.exterior.coords)[:-1]
            m_ = len(c)
            inn = []
            for i in range(m_):
                a_, q_, b_ = np.array(c[i-1]), np.array(c[i]), np.array(c[(i+1) % m_])
                e1, e2 = (q_-a_), (b_-q_)
                e1, e2 = e1/np.linalg.norm(e1), e2/np.linalg.norm(e2)
                k_ = np.array([-(e1[1]+e2[1]), e1[0]+e2[0]])
                k_ = k_/max(np.linalg.norm(k_), 1e-6)
                cosv = max(.5, float(k_ @ np.array([-e1[1], e1[0]])))
                inn.append(tuple(q_+k_*bevel/cosv))
            for i in range(m_):
                j = (i+1) % m_
                d = (c[j][0]-c[i][0], c[j][1]-c[i][1])
                nn = (ex*d[1]-ey*d[0])/math.hypot(*d)
                P.face([m(c[i], hh_), m(c[j], hh_), m(inn[j], h), m(inn[i], h)], (), nn*.7+ez*.7, side, edge=False)
            P.face([m(q, h) for q in inn], [[m(q, h) for q in r_.coords[:-1]] for r_ in g.interiors], ez)
    return P


def dome(cat, fn, nu, nv, base=None):
    """Smooth surface patch: fn(u,v)->xyz for u,v in 0..1."""
    P = Part(cat, base)
    G_ = [[np.asarray(fn(i/nu, j/nv), float) for j in range(nv+1)] for i in range(nu+1)]
    for i in range(nu):
        for j in range(nv):
            q = [G_[i][j], G_[i+1][j], G_[i+1][j+1], G_[i][j+1]]
            n = np.cross(q[2]-q[0], q[3]-q[1])
            if np.linalg.norm(n) < 1e-9:
                continue
            P.face(q, (), n, edge=False)
    return P


def tube3(cat, pts, r, base=None, n=10):
    """Round bar along a polyline."""
    P = Part(cat, base)
    pts = [np.asarray(p, float) for p in pts]
    rings, up = [], None
    for i, p in enumerate(pts):
        t = pts[min(i+1, len(pts)-1)]-pts[max(i-1, 0)]
        t = t/np.linalg.norm(t)
        if up is None:
            _, up, _ = basis(t)
        up = up-t*(up @ t); up /= np.linalg.norm(up)
        w = np.cross(t, up)
        rings.append([(p+(up*math.cos(2*math.pi*k/n)+w*math.sin(2*math.pi*k/n))*r, up*math.cos(2*math.pi*(k+.5)/n)+w*math.sin(2*math.pi*(k+.5)/n)) for k in range(n)])
    for A, B_ in zip(rings, rings[1:]):
        for k in range(n):
            j = (k+1) % n
            P.face([A[k][0], A[j][0], B_[j][0], B_[k][0]], (), A[k][1], edge=False)
    P.face([q[0] for q in rings[-1]], (), pts[-1]-pts[-2]); P.face([q[0] for q in rings[0]][::-1], (), pts[0]-pts[1])
    return P


def draw(S, cam, parts, ink=INK, sw=1.1):
    """Paint parts in the order given (back first). Inside a part, faces are sorted by depth; same-tone neighbours are merged."""
    from shapely.validation import make_valid
    for P in parts:
        vis = [f_ for f_ in P.faces if f_[2] @ cam.view > 1e-4]
        vis.sort(key=lambda f_: cam.d(f_[0].mean(axis=0)))
        run, cur, polys = [], None, []

        def flush():
            if polys:
                g = unary_union([q.buffer(.12, join_style=2) for q in polys])
                emit(g, cur)
        def emit(g, col):
            d = ""
            for p in (g.geoms if hasattr(g, "geoms") else [g]):
                if p.geom_type != "Polygon" or p.area < .3:
                    continue
                p = p.simplify(.22)
                for r in [p.exterior, *p.interiors]:
                    d += "M" + "L".join(f"{f(x)} {f(y)}" for x, y in list(r.coords)[:-1]) + "Z"
            if d:
                S.raw(f'<path d="{d}" fill="{col}" fill-rule="evenodd"/>')
        sil = []
        tones = {}
        order = []
        for pts, holes, n, base, edge in vis:
            k = max(0, float(n @ LIGHT))
            k = round((.12+.88*k)*11)/11
            col = tone(P.cat, base, k)
            q = Polygon([cam.p(v) for v in pts], [[cam.p(v) for v in h] for h in holes])
            if not q.is_valid:
                q = q.buffer(0)
            if q.is_empty or q.area < .02:
                continue
            sil.append(q)
            if col != cur:
                flush(); polys = []; cur = col
            polys.append(q)
            if edge:
                flush(); polys = []; cur = None
                d = ""
                for r in [q.exterior, *q.interiors] if q.geom_type == "Polygon" else []:
                    d += "M" + "L".join(f"{f(x)} {f(y)}" for x, y in list(r.simplify(.1).coords)[:-1]) + "Z"
                if d:
                    S.raw(f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{sw*.62:.2f}" stroke-linejoin="round"/>')
        flush()
        if sil:
            o = unary_union([q.buffer(.2, join_style=2) for q in sil])
            d = ""
            for p in (o.geoms if hasattr(o, "geoms") else [o]):
                if p.area < .5:
                    continue
                p = p.simplify(.15)
                for r in [p.exterior, *[h for h in p.interiors if Polygon(h).area > 1.5]]:
                    d += "M" + "L".join(f"{f(x)} {f(y)}" for x, y in list(r.coords)[:-1]) + "Z"
            S.raw(f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{sw}" stroke-linejoin="round"/>')
            P.outline = o
