// Aerial view renderer. Everything is anchored in world coordinates, so that all scales fit together.
// Compiled and called by scripts/render.ts. Reads one file of numbers, writes pictures and a list of trees.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <string>
#include <vector>
using namespace std;
typedef float F;
typedef double D;
static inline uint32_t hs(int32_t a, int32_t b, uint32_t s) {
    uint32_t h = s * 0x9E3779B1u ^ (uint32_t)a * 0x85EBCA77u ^ (uint32_t)b * 0xC2B2AE3Du;
    h ^= h >> 15;
    h *= 0x2C1B3C6Du;
    h ^= h >> 12;
    h *= 0x297A2D39u;
    h ^= h >> 15;
    return h;
}
static inline F rnd(int a, int b, uint32_t s) { return (hs(a, b, s) >> 8) * (1.f / 16777216.f); }
static inline F sm(F a, F b, F x) {
    F t = (x - a) / (b - a);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
}
static inline F mix(F a, F b, F t) { return a + (b - a) * t; }
static inline F cl(F x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
static inline F vn(D x, D y, uint32_t s) {
    D fx = floor(x), fy = floor(y);
    int i = (int)fx, j = (int)fy;
    F u = x - fx, v = y - fy;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    return mix(mix(rnd(i, j, s), rnd(i + 1, j, s), u), mix(rnd(i, j + 1, s), rnd(i + 1, j + 1, s), u), v);
}
static F fbm(D x, D y, uint32_t s, int o = 4) {
    F a = .5f, r = 0, n = 0;
    for (int i = 0; i < o; i++) {
        r += a * vn(x, y, s + i * 17);
        n += a;
        a *= .5f;
        D t = x * 1.62 - y * 1.18;
        y = x * 1.18 + y * 1.62;
        x = t;
    }
    return r / n;
}
struct C {
    F r, g, b;
};
static inline F lin(F c) {
    c /= 255;
    return c <= .04045f ? c / 12.92f : powf((c + .055f) / 1.055f, 2.4f);
}
static C rgb(F r, F g, F b) { return {lin(r), lin(g), lin(b)}; }
static inline C mx(C a, C b, F t) { return {mix(a.r, b.r, t), mix(a.g, b.g, t), mix(a.b, b.b, t)}; }
static inline C mu(C a, F t) { return {a.r * t, a.g * t, a.b * t}; }
struct Env {
    int W, H;
    D x0, y0, res;
    F *ter, *surf, *alb;
    const F *dem;
    int dw, dh;
    D dx0, dy0, dc;
    vector<F> dr, rs, ro, rw, ds, sw, blk;
    vector<int> rid;
    /** Which bundle of strips lies here, how far its edge is, and the strip in it. */
    vector<int> fu, st;
    vector<F> fe, fq, fend;
    /** Which wood or meadow lies here, or -1 on pasture, and metres to its edge. */
    vector<int> gr;
    vector<F> ge;
};
static F dem(const Env &e, D x, D y) {
    D u = (x - e.dx0) / e.dc - .5, v = (e.dy0 - y) / e.dc - .5;
    u = min(max(u, 1.), (D)e.dw - 3);
    v = min(max(v, 1.), (D)e.dh - 3);
    int i = u, j = v;
    F a = u - i, b = v - j;
    auto cu = [](F t, F *w) {
        w[0] = (1 - t) * (1 - t) * (1 - t) / 6;
        w[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
        w[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
        w[3] = t * t * t / 6;
    };
    F p[4], q[4];
    cu(a, p);
    cu(b, q);
    F r = 0;
    for (int m = 0; m < 4; m++)
        for (int n = 0; n < 4; n++)
            r += q[m] * p[n] * e.dem[(j + m - 1) * e.dw + i + n - 1];
    return r;
}
static vector<D> TL;
static void tree(Env &e, D x, D y, F R, F h, int kind, uint32_t id) {
    TL.insert(TL.end(), {x, y, R, h, (D)kind});
    int x0 = max(0, (int)((x - R * 1.25 - e.x0) / e.res)), x1 = min(e.W - 1, (int)((x + R * 1.25 - e.x0) / e.res) + 1),
        y0 = max(0, (int)((e.y0 - y - R * 1.25) / e.res)), y1 = min(e.H - 1, (int)((e.y0 - y + R * 1.25) / e.res) + 1);
    F t = rnd(id, 1, 5), t2 = rnd(id, 2, 5);
    C c;
    if (kind == 0)
        c = mx(rgb(66, 74, 44), rgb(92, 95, 58), t); // oak
    else if (kind == 1)
        c = mx(rgb(60, 73, 43), rgb(80, 90, 53), t); // beech
    else if (kind == 2)
        c = mx(rgb(82, 94, 62), rgb(108, 113, 78), t); // birch, willow
    else if (kind == 3)
        c = mx(rgb(84, 94, 56), rgb(104, 108, 68), t); // fruit
    else if (kind == 5)
        c = h < 4 ? mx(rgb(104, 118, 62), rgb(126, 134, 76), t) : mx(rgb(78, 92, 50), rgb(100, 112, 62), t); // shoots
    else
        c = mx(rgb(64, 74, 42), rgb(96, 96, 54), t); // shrub
    c = mu(c, .86 + .28 * t2);
    D ox = x * 3.1, oy = y * 2.7;
    F det = min(1., .35 / e.res + .25);
    for (int j = y0; j <= y1; j++)
        for (int i = x0; i <= x1; i++) {
            D X = e.x0 + (i + .5) * e.res, Y = e.y0 - (j + .5) * e.res;
            F dx = X - x, dy = Y - y;
            F d = sqrtf(dx * dx + dy * dy) / R;
            if (d > 1.25)
                continue;
            F n = fbm(X / (R * .5) + ox, Y / (R * .5) + oy, 77 + id % 64, 4);
            F ca = cosf(t * 6.28f), sa = sinf(t * 6.28f);
            F el = dx * ca + dy * sa;
            d *= 1 + .16f * (el * el / (R * R) * 2 - 1);
            d += (n - .5f) * 1.05f;
            if (d >= 1)
                continue;
            F z = h * (.42f + .58f * sqrtf(1 - max(0.f, d) * max(0.f, d)));
            z += (n - .5f) * h * .22f + (vn(X / .55, Y / .55, 31) - .5f) * 1.1f * det;
            int k = j * e.W + i;
            if (z <= e.surf[k])
                continue;
            e.surf[k] = z;
            F l = (.74f + .52f * vn(X / .7, Y / .7, 33)) * (.62f + .55f * n);
            l = mix(.95f, l, det * .8f + .2f);
            C q = mu(c, l);
            if (vn(X / .35, Y / .35, 35) > .8f)
                q = mx(q, rgb(128, 136, 78), .22f * det);
            e.alb[3 * k] = q.r;
            e.alb[3 * k + 1] = q.g;
            e.alb[3 * k + 2] = q.b;
        }
}
/** A bundle of strips ploughed in one direction. */
struct Furlong {
    F ca, sa;
    D from, width;
    int seed;
    vector<int> looks;
    vector<D> px, py;
};
static vector<Furlong> FU;
enum { STUBBLE, SHEAVES, OATS, FALLOW, WEEDS };
/** What a strip looks like on the day of the scene. The data say it, so the card of the strip says the same. */
static int lookOf(const Furlong &f, int strip) { return f.looks[max(0, min((int)f.looks.size() - 1, strip))]; }
/** Writes the bundles into the picture, once for all that ask later. */
static void layFurlongs(Env &e) {
    size_t N = (size_t)e.W * e.H;
    e.fu.assign(N, -1);
    e.st.assign(N, 0);
    e.fe.assign(N, 0);
    e.fq.assign(N, 0);
    e.fend.assign(N, 0);
    for (size_t q = 0; q < FU.size(); q++) {
        const Furlong &f = FU[q];
        size_t n = f.px.size();
        D xa = *min_element(f.px.begin(), f.px.end()), xb = *max_element(f.px.begin(), f.px.end()),
          ya = *min_element(f.py.begin(), f.py.end()), yb = *max_element(f.py.begin(), f.py.end());
        int a = max(0, (int)((xa - e.x0) / e.res)), b = min(e.W - 1, (int)((xb - e.x0) / e.res)),
            c = max(0, (int)((e.y0 - yb) / e.res)), d = min(e.H - 1, (int)((e.y0 - ya) / e.res));
        for (int j = c; j <= d; j++)
            for (int i = a; i <= b; i++) {
                D X = e.x0 + (i + .5) * e.res, Y = e.y0 - (j + .5) * e.res;
                // Nobody ploughs along a ruler
                D wx = X + (fbm(X / 24, Y / 24, 921, 3) - .5) * 3.4, wy = Y + (fbm(X / 24, Y / 24, 922, 3) - .5) * 3.4;
                bool in = false;
                D edge = 1e9, u = wx * f.ca + wy * f.sa, v = wy * f.ca - wx * f.sa, lo = 1e9, hi = 1e9;
                for (size_t m = 0, l = n - 1; m < n; l = m++) {
                    D ax = f.px[l], ay = f.py[l], bx = f.px[m], by = f.py[m];
                    if ((ay > wy) != (by > wy) && wx < ax + (wy - ay) / (by - ay) * (bx - ax))
                        in = !in;
                    D dx = bx - ax, dy = by - ay,
                      t = min(1., max(0., ((wx - ax) * dx + (wy - ay) * dy) / (dx * dx + dy * dy + 1e-9)));
                    edge = min(edge, hypot(wx - ax - t * dx, wy - ay - t * dy));
                    // Where the furrow through this spot meets the edge of the field
                    D av = ay * f.ca - ax * f.sa, bv = by * f.ca - bx * f.sa;
                    if ((av > v) != (bv > v)) {
                        D au = ax * f.ca + ay * f.sa, bu = bx * f.ca + by * f.sa;
                        D cut = au + (v - av) / (bv - av) * (bu - au);
                        if (cut <= u)
                            lo = min(lo, u - cut);
                        else
                            hi = min(hi, cut - u);
                    }
                }
                if (!in)
                    continue;
                size_t k = (size_t)j * e.W + i;
                D s = (v - f.from) / f.width;
                e.fu[k] = q;
                e.st[k] = (int)floor(s);
                e.fq[k] = s - floor(s);
                e.fe[k] = edge;
                e.fend[k] = min(lo, hi);
            }
    }
}
enum { COPPICE, HIGH, MEADOW, PASTURE };
/** A wood or meadow: rings one after another, each closed for itself. */
struct Ground {
    int use, age;
    vector<vector<D>> px, py;
};
static vector<Ground> GR;
/** Writes woods and meadows into the picture, once for all that ask later. */
static void layGrounds(Env &e) {
    size_t N = (size_t)e.W * e.H;
    e.gr.assign(N, -1);
    e.ge.assign(N, 99);
    for (size_t q = 0; q < GR.size(); q++) {
        const Ground &g = GR[q];
        const auto &ox = g.px[0], &oy = g.py[0];
        const D reach = 8;
        int a = max(0, (int)((*min_element(ox.begin(), ox.end()) - reach - e.x0) / e.res)),
            b = min(e.W - 1, (int)((*max_element(ox.begin(), ox.end()) + reach - e.x0) / e.res)),
            c = max(0, (int)((e.y0 - *max_element(oy.begin(), oy.end()) - reach) / e.res)),
            d = min(e.H - 1, (int)((e.y0 - *min_element(oy.begin(), oy.end()) + reach) / e.res));
        for (int j = c; j <= d; j++)
            for (int i = a; i <= b; i++) {
                size_t k = (size_t)j * e.W + i;
                if (e.gr[k] >= 0)
                    continue;
                D X = e.x0 + (i + .5) * e.res, Y = e.y0 - (j + .5) * e.res;
                D x = X + (fbm(X / 26, Y / 26, 931, 3) - .5) * 14, y = Y + (fbm(X / 26, Y / 26, 932, 3) - .5) * 14;
                bool in = false;
                D edge = 1e9;
                for (size_t r = 0; r < g.px.size(); r++)
                    for (size_t m = 0, n = g.px[r].size(), l = n - 1; m < n; l = m++) {
                        D ax = g.px[r][l], ay = g.py[r][l], bx = g.px[r][m], by = g.py[r][m];
                        if ((ay > y) != (by > y) && x < ax + (y - ay) / (by - ay) * (bx - ax))
                            in = !in;
                        D dx = bx - ax, dy = by - ay,
                          t = min(1., max(0., ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy + 1e-9)));
                        edge = min(edge, hypot(x - ax - t * dx, y - ay - t * dy));
                    }
                if (!in)
                    continue;
                e.gr[k] = q;
                e.ge[k] = edge;
            }
    }
}
static int useAt(const Env &e, size_t k) { return e.gr[k] < 0 ? PASTURE : GR[e.gr[k]].use; }
static void stook(Env &e, D x, D y, F R, uint32_t id) {
    TL.insert(TL.end(), {x, y, R, 1.4, 9});
    int x0 = max(0, (int)((x - R - e.x0) / e.res)), x1 = min(e.W - 1, (int)((x + R - e.x0) / e.res) + 1),
        y0 = max(0, (int)((e.y0 - y - R) / e.res)), y1 = min(e.H - 1, (int)((e.y0 - y + R) / e.res) + 1);
    for (int j = y0; j <= y1; j++)
        for (int i = x0; i <= x1; i++) {
            D X = e.x0 + (i + .5) * e.res, Y = e.y0 - (j + .5) * e.res;
            F d = sqrtf((X - x) * (X - x) + (Y - y) * (Y - y)) / R;
            if (d >= 1)
                continue;
            int k = j * e.W + i;
            e.surf[k] = max(e.surf[k], 1.4f * (1 - d));
            C q = mu(mx(rgb(204, 176, 112), rgb(176, 148, 92), vn(X / .3, Y / .3, 37)), .8f + .3f * rnd(id, 1, 38));
            e.alb[3 * k] = q.r;
            e.alb[3 * k + 1] = q.g;
            e.alb[3 * k + 2] = q.b;
        }
}
static void build(int W, int H, D x0, D y0, D res, const F *dm, int dw, int dh, D dx0, D dy0, D dc, const D *seg, int ns, const D *pat, int np, const D *bld, int nb,
                  const D *tr, int nt, const D *wal, int nw, F *ter, F *surf, F *alb, F *bare) {
    TL.clear();
    Env e;
    e.W = W;
    e.H = H;
    e.x0 = x0;
    e.y0 = y0;
    e.res = res;
    e.ter = ter;
    e.surf = surf;
    e.alb = alb;
    e.dem = dm;
    e.dw = dw;
    e.dh = dh;
    e.dx0 = dx0;
    e.dy0 = dy0;
    e.dc = dc;
    size_t N = (size_t)W * H;
    e.dr.assign(N, 99);
    e.rs.assign(N, 0);
    e.ro.assign(N, 0);
    e.rw.assign(N, 0);
    e.ds.assign(N, 220);
    e.sw.assign(N, 0);
    e.blk.assign(N, 0);
    // Lines: x1,y1,x2,y2,type(0 path,1 water),width,s0
    for (int q = 0; q < ns; q++) {
        const D *s = seg + 7 * q;
        bool wa = s[4] > .5;
        F md = wa ? 200 : 30;
        int a = max(0, (int)((min(s[0], s[2]) - md - x0) / res)),
            b = min(W - 1, (int)((max(s[0], s[2]) + md - x0) / res)),
            c = max(0, (int)((y0 - max(s[1], s[3]) - md) / res)),
            d = min(H - 1, (int)((y0 - min(s[1], s[3]) + md) / res));
        D vx = s[2] - s[0], vy = s[3] - s[1], L = sqrt(vx * vx + vy * vy);
        if (L < 1e-6)
            continue;
        vx /= L;
        vy /= L;
        for (int j = c; j <= d; j++)
            for (int i = a; i <= b; i++) {
                D X = x0 + (i + .5) * res - s[0], Y = y0 - (j + .5) * res - s[1];
                D t = X * vx + Y * vy;
                D tc = min(max(t, 0.), L);
                D px = X - tc * vx, py = Y - tc * vy;
                F di = sqrt(px * px + py * py);
                size_t k = (size_t)j * W + i;
                if (wa) {
                    F m = di - s[5] / 2;
                    if (m < e.ds[k]) {
                        e.ds[k] = m;
                        e.sw[k] = s[5];
                    }
                } else {
                    F m = di - s[5] / 2;
                    if (m < e.dr[k] - e.rw[k] / 2 || e.dr[k] > 98) {
                        if (di < 30) {
                            e.dr[k] = di;
                            e.rw[k] = s[5];
                            e.rs[k] = s[6] + tc;
                            {
                                F ro = X * vy - Y * vx;
                                e.ro[k] = fabs(t - tc) > .01 ? copysignf(di, ro) : ro;
                            }
                        }
                    }
                }
            }
    }
    layFurlongs(e);
    layGrounds(e);
    // Ground
    for (int j = 0; j < H; j++)
        for (int i = 0; i < W; i++) {
            size_t k = (size_t)j * W + i;
            D X = x0 + (i + .5) * res, Y = y0 - (j + .5) * res;
            ter[k] = dem(e, X, Y);
            F z = 0;
            C c;
            int use = useAt(e, k);
            int m = use == PASTURE ? 3 : use == MEADOW ? 2 : 0;
            F ds = e.ds[k];
            if (ds < 14 + 10 * vn(X / 40, Y / 40, 8) && m != 0)
                m = 2;
            int fi = e.fu[k];
            if (fi >= 0)
                m = 1;
            F n1 = fbm(X / 60, Y / 60, 11), n2 = fbm(X / 9, Y / 9, 12), n3 = fbm(X / 1.3, Y / 1.3, 13, 3);
            F fine = (n3 - .5f) * min(1., .5 / res + .3);
            // Pasture and heath as the base
            F he = sm(.4, .68, fbm(X / 130, Y / 130, 21, 5) + .3f * (n2 - .5f));
            C gr = mx(rgb(122, 122, 80), rgb(148, 141, 98), n1);
            gr = mx(gr, rgb(100, 107, 66), sm(.5, .78, n2) * .6f);
            C hd = mx(rgb(112, 100, 76), rgb(100, 100, 68), sm(.35, .65, n2));
            C pa = mx(gr, hd, he * .75f);
            pa = mx(pa, rgb(160, 144, 112), sm(.66, .84, n2) * .5f);
            if (m == 3)
                c = pa;
            else if (m == 0) {
                c = mx(rgb(82, 80, 48), rgb(104, 102, 58), n2);
                c = mx(c, rgb(92, 76, 52), sm(.5, .7, n1) * .5f);
                if (use == COPPICE) {
                    // Light reaches the ground for a few years: brushwood first, then grass and brambles
                    F open = sm(5, 0, GR[e.gr[k]].age);
                    C cut = mx(rgb(142, 124, 90), rgb(118, 122, 72), sm(0, 3, GR[e.gr[k]].age) * .7f + .3f * n2);
                    c = mx(c, mx(cut, rgb(96, 78, 56), sm(.55, .8, n2) * .6f), open);
                    c = mx(c, rgb(134, 118, 84), sm(1.7f, .7f, e.ge[k]) * .8f);
                }
            } else if (m == 2) { // meadow, partly mown
                D sx = X / 85, sy = Y / 85;
                F b1 = 9, b2 = 9;
                int bi = 0, bj = 0;
                D wx = sx + (n1 - .5) * .7 + (n2 - .5) * .06, wy = sy + (fbm(X / 70, Y / 70, 48) - .5) * .7;
                for (int a = -1; a <= 1; a++)
                    for (int b = -1; b <= 1; b++) {
                        int ii = (int)floor(wx) + a, jj = (int)floor(wy) + b;
                        D px = ii + .15 + .7 * rnd(ii, jj, 41) - wx, py = jj + .15 + .7 * rnd(ii, jj, 42) - wy;
                        F d = sqrt(px * px + py * py);
                        if (d < b1) {
                            b2 = b1;
                            b1 = d;
                            bi = ii;
                            bj = jj;
                        } else if (d < b2)
                            b2 = d;
                    }
                F t = rnd(bi, bj, 43);
                c = mx(rgb(100, 113, 66), rgb(124, 130, 82), t * .5f + .5f * n2);
                if (t > .52f) {
                    F an = rnd(bi, bj, 44) * 3.14f;
                    F v = (X - 364000) * sinf(an) - (Y - 5680000) * cosf(an);
                    F st = .5f + .5f * sinf(v * 6.283f / 3.2f + n2 * 2);
                    C mo = mx(rgb(146, 144, 96), rgb(134, 137, 88), st * min(1., .8 / res) * .8f + .2f * n2);
                    c = mx(c, mo, sm(.0, .07, b2 - b1) * .85f);
                    if (false && t > .86f && ds > 10) { // haycocks belong to June (ADR 0043)
                        D hx = (X + (n1 - .5) * 30) / 12.5, hy = Y / 12.5;
                        int a = floor(hx), b = floor(hy);
                        F dx = hx - a - .5f - .75f * (rnd(a, b, 45) - .5f),
                          dy = hy - b - .5f - .75f * (rnd(a, b, 46) - .5f);
                        F d = sqrtf(dx * dx + dy * dy) * 12.5;
                        if (rnd(a, b, 47) < .72f && d < 1.05f && b2 - b1 > .08f) {
                            z = 1.35f * sqrtf(max(0.f, 1 - d * d / 1.15f));
                            c = mx(rgb(172, 158, 98), rgb(150, 140, 84), n3);
                        }
                    }
                } else
                    c = mx(c, rgb(150, 140, 84), sm(.62, .75, n2) * .3f);
                c = mx(c, rgb(80, 95, 57), sm(34, 3, ds) * .55f * (.5f + n2));
            } else { // strips in furlongs
                const Furlong &fl = FU[fi];
                int si = e.st[k], look = lookOf(fl, si);
                F fr = e.fq[k], w = fl.width, t = rnd(si, fl.seed, 60);
                D U = X * fl.ca + Y * fl.sa, V = Y * fl.ca - X * fl.sa;
                // The headland is ploughed last, across the others
                bool turn = e.fend[k] < 6;
                if (turn)
                    swap(U, V);
                F along = fbm(U / 9., V / .55 + si * 7, 61, 3), big = fbm(X / 28, Y / 28, 62, 3);
                C f;
                if (look == STUBBLE || look == SHEAVES) {
                    f = mx(rgb(190, 172, 122), rgb(174, 158, 108), t);
                    f = mx(f, rgb(149, 142, 96), sm(.45, .85, big) * .6f);
                } else if (look == OATS) {
                    f = mx(rgb(186, 166, 108), rgb(172, 157, 104), t);
                    f = mx(f, rgb(160, 152, 88), sm(.4, .75, big) * .55f);
                } else if (look == WEEDS) {
                    // Not touched since the early summer: thistles, grass, bare spots where the sheep were
                    f = mx(rgb(112, 118, 68), rgb(134, 130, 80), t);
                    f = mx(f, rgb(92, 106, 56), sm(.5, .72, n2) * .6f);
                    f = mx(f, rgb(140, 120, 92), sm(.6, .8, fbm(X / 6, Y / 6, 63, 4)) * .55f);
                } else {
                    f = mx(rgb(134, 112, 86), rgb(148, 128, 100), t);
                    f = mx(f, rgb(120, 119, 82), sm(.4, .72, big) * (.3f + .5f * rnd(si, fl.seed, 66)));
                }
                c = mu(f, .86f + .28f * mix(.5f, along, min(1., .6 / res + .3)));
                F ed = min(fr, 1 - fr) * w;
                C ba = mx(rgb(112, 122, 64), rgb(136, 132, 78), n2);
                // The furrow between two strips, a little weedy
                if (!turn)
                    c = mx(c, mx(ba, mu(f, .62f), .55f), sm(.75, .2, ed + (n3 - .5f) * .5f) * .75f);
                z = turn ? .1f : .32f * sinf(fr * 3.14159f);
                if (look == WEEDS)
                    z += .22f * n3;
                if (look == OATS)
                    z += .85f * sm(.3, .8, turn ? 2.f : ed);
                // Grass around the bundle, where people walk and carts turn
                F g = sm(2.4, 1.2, e.fe[k] + (n2 - .5f) * 1.2f);
                c = mx(c, mx(ba, rgb(150, 142, 96), sm(.5, .7, n2) * .5f), g * .95f);
                z *= 1 - g;
            }
            {
                F g1 = fbm(X / 3.4, Y / 3.4, 15, 4), g2 = fbm(X / 21, Y / 21, 16, 4);
                F am = m == 1 ? .35f : 1;
                c = mu(c, 1 + fine * .8f + am * ((g1 - .5f) * .5f * min(1., 1.2 / res) + (g2 - .5f) * .34f));
                if (m != 1) {
                    c = mx(c, mu(rgb(84, 94, 56), 1), sm(.6, .8, g1) * .35f);
                }
                c = mu(c, .9f);
            }
            z += n3 * .16f;
            // Paths
            if (e.dr[k] < 30 && e.rw[k] > 0) {
                F w = e.rw[k], s = e.rs[k], o = e.ro[k] + (fbm(X / 22, Y / 22, 71, 2) - .5f) * w * .7f;
                F wo = sm(w * .75f, w * .32f, fabsf(o) + (n2 - .5f) * w * 1.1f + (n3 - .5f) * w * .35f);
                wo *= .55f + .45f * sm(.3, .55, fbm(X / 14, Y / 14, 74, 3));
                F tr = 0;
                int nl = w > 6 ? 3 : 1;
                for (int q = 0; q < nl; q++) {
                    F oo = o - (nl > 1 ? (q - 1) * w * .33f + (vn(s / 45, q * 9.7, 72) - .5f) * w * .55f : 0);
                    F l = fabsf(fabsf(oo) - .72f);
                    tr = max(tr, sm(.55, .12, l) * sm(.3, .75, fbm(s / 11, q * 3.7 + o * .25, 73, 3)));
                }
                C ro = mx(rgb(166, 149, 120), rgb(144, 128, 102), n2);
                ro = mu(ro, .74f + .42f * n3);
                c = mx(c, ro, wo * .86f);
                c = mx(c, rgb(186, 170, 141), tr * wo * .6f * min(1., .7 / res));
                z *= 1 - wo;
                z -= wo * .10f + tr * wo * .08f;
                e.blk[k] = max(e.blk[k], sm(w * .6f + 2.5f, w * .5f, fabsf(o)));
            }
            surf[k] = z;
            alb[3 * k] = c.r;
            alb[3 * k + 1] = c.g;
            alb[3 * k + 2] = c.b;
        }
    // Areas: type,cx,cy,hw,hh,angle,seed
    for (int q = 0; q < np; q++) {
        const D *p = pat + 7 * q;
        int ty = p[0];
        F R = sqrt(p[3] * p[3] + p[4] * p[4]) + 6;
        F ca = cos(p[5]), sa = sin(p[5]);
        int a = max(0, (int)((p[1] - R - x0) / res)), b = min(W - 1, (int)((p[1] + R - x0) / res)),
            c0 = max(0, (int)((y0 - p[2] - R) / res)), d = min(H - 1, (int)((y0 - p[2] + R) / res));
        int sd = p[6];
        for (int j = c0; j <= d; j++)
            for (int i = a; i <= b; i++) {
                D X = x0 + (i + .5) * res, Y = y0 - (j + .5) * res;
                F dx = X - p[1], dy = Y - p[2], u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
                size_t k = (size_t)j * W + i;
                F n2 = fbm(X / 7, Y / 7, 81 + sd % 9, 3), n3 = fbm(X / 1.1, Y / 1.1, 82, 3);
                // Distance to the edge, positive inside; round or square
                F di;
                if (ty == 1)
                    di = min(p[3] - fabsf(u), p[4] - fabsf(v));
                else {
                    F uu = fabsf(u) / p[3], vv = fabsf(v) / p[4];
                    F ex = sd >= 5000 ? 9.f : 3.f;
                    F r = powf(powf(uu, ex) + powf(vv, ex), 1 / ex);
                    di = (1 - r) * min(p[3], p[4]);
                }
                F ed = di + (ty == 4 ? (fbm(X / 17, Y / 17, 87, 3) - .5f) * (sd >= 5000 ? 2 : 7) : 0) +
                       (n2 - .5f) * (ty == 0                          ? 9
                                     : ty == 2                        ? 8
                                     : ty == 8                        ? 34
                                     : ty == 6                        ? 2.2
                                     : ty == 4 || ty == 5 || ty == 13 ? 1.6
                                     : ty == 10 || ty == 11           ? 1.8
                                     : ty == 14                       ? 7.
                                                                      : .6);
                F mm = sm(0, ty == 8 ? 9 : ty == 0 ? 2.5 : .7, ed);
                if (mm <= 0)
                    continue;
                C o = {alb[3 * k], alb[3 * k + 1], alb[3 * k + 2]}, c;
                F z = surf[k];
                if (ty == 0) {
                    c = mx(rgb(148, 132, 107), rgb(120, 105, 84), n2);
                    c = mx(c, rgb(174, 160, 130), sm(.5, .85, n3) * .35f);
                    c = mu(c, .85f + .3f * n3);
                    z = mix(z, .05f * n3, mm);
                    e.blk[k] = max(e.blk[k], mm);
                } else if (ty == 1) {
                    F vv = v / 1.25f;
                    int bed = floorf(vv);
                    F f = vv - bed;
                    F t = rnd(bed, sd, 83);
                    int seg = floorf((u + 40) / (3.5f + 2 * rnd(bed, sd, 84)));
                    F t2 = rnd(bed * 7 + seg, sd, 85);
                    c = t2 < .3f ? rgb(112, 90, 66) : mx(rgb(88, 116, 56), rgb(128, 140, 78), t2);
                    c = mx(rgb(140, 118, 88), c, sm(.08, .2, min(f, 1 - f)));
                    c = mu(c, .75f + .5f * n3);
                    z = .35f * t * sm(.1, .3, min(f, 1 - f)) + .2f * n3;
                    e.blk[k] = 1;
                } else if (ty == 2) {
                    c = mx(rgb(104, 115, 68), rgb(132, 131, 85), n2);
                    c = mu(c, .70f + .44f * n3);
                    z = .16f * n3;
                    e.blk[k] = max(e.blk[k], mm);
                } else if (ty == 3) {
                    c = mx(rgb(112, 120, 72), rgb(138, 134, 88), n2);
                    c = mx(c, rgb(98, 110, 62), sm(.45, .7, fbm(X / 6, Y / 6, 186, 4)) * .5f);
                    c = mu(c, .74f + .42f * n3);
                    z = .12f * n3;
                    F rr = sqrtf(u * u / (p[3] * p[3]) + v * v / (p[4] * p[4]));
                    const F G = 2.3f;
                    int gi = floorf(u / G), gj = floorf(v / G);
                    for (int a_ = -1; a_ <= 1; a_++)
                        for (int b_ = -1; b_ <= 1; b_++) {
                            int ii = gi + a_, jj = gj + b_;
                            if (rnd(ii, jj, 187) > mix(.86f, .34f, sm(.35, .95, rr)))
                                continue;
                            F mx_ = (ii + .5f + .95f * (rnd(ii, jj, 188) - .5f)) * G,
                              my_ = (jj + .5f + .95f * (rnd(ii, jj, 189) - .5f)) * G;
                            F an = (rnd(ii, jj, 190) - .5f) * .5f, ca2 = cosf(an), sa2 = sinf(an);
                            F du = (u - mx_) * ca2 + (v - my_) * sa2, dv = -(u - mx_) * sa2 + (v - my_) * ca2;
                            F L = .75f + .35f * rnd(ii, jj, 191), Wd = .36f + .12f * rnd(ii, jj, 192);
                            F q = du * du / L / L + dv * dv / Wd / Wd + (n3 - .5f) * .7f;
                            if (q >= 1)
                                continue;
                            F t = rnd(ii, jj, 193);
                            F hgt = t < .055f ? .5f : .12f + .26f * t;
                            z = max(z, hgt * sqrtf(1 - max(0.f, q)) + .08f * n3);
                            if (t < .055f)
                                c = mx(c, mu(rgb(132, 114, 88), .72f + .45f * n3), sm(1, .6, q));
                            else if (t < .25f)
                                c = mx(c, rgb(140, 130, 88), .45f * sm(1, .5, q));
                            else
                                c = mx(c, rgb(100, 114, 62), .35f * sm(1, .5, q));
                        }
                    F pa = sm(1.5, .5, fabsf(u - .8f + 1.2f * sinf(v * .25f) + (n2 - .5f) * 1.6f)) * (v < -5 ? 1 : 0);
                    c = mx(c, mu(rgb(156, 140, 110), .8f + .35f * n3), pa * .75f);
                    z *= 1 - pa * .8f;
                    e.blk[k] = 1;
                } else if (ty == 4 || ty == 5) {
                    if (ty == 4) {
                        F dd = ed;
                        if (dd > 6)
                            continue;
                        mm *= sm(5.9, 4.9, dd);
                    }
                    c = mx(rgb(60, 63, 49), rgb(82, 86, 58), sm(.4, .75, n2));
                    z = -1.1f;
                    e.blk[k] = 2;
                } else if (ty == 10 || ty == 11) {
                    c = ty == 10 ? mx(rgb(104, 115, 68), rgb(134, 131, 88), n2)
                                 : mx(rgb(146, 130, 105), rgb(120, 108, 82), n2);
                    c = mx(c, rgb(108, 112, 70), ty == 11 ? sm(.5, .8, fbm(X / 9, Y / 9, 84, 4)) * .7f : 0);
                    c = mu(c, .72f + .42f * n3);
                    z = .5f + .14f * n3;
                    e.blk[k] = 1;
                } else if (ty == 12) {
                    c = mx(rgb(128, 106, 78), rgb(150, 130, 100), n2);
                    c = mu(c, .7f + .5f * n3);
                    z = 1.7f * cl(di / 3.f) + .4f * n3;
                    e.blk[k] = 1;
                } else if (ty == 13) {
                    c = mx(rgb(86, 96, 56), rgb(116, 108, 74), n2);
                    c = mu(c, .68f + .4f * n3);
                    z = -.7f * sm(0, 2, di);
                    e.blk[k] = 2;
                } else if (ty == 14) {
                    // Pale layers of limestone, cut into the slope step by step
                    F step = floorf(di / 1.6f + (n2 - .5f) * 1.2f);
                    c = mx(rgb(158, 150, 130), rgb(124, 115, 96), rnd((int)step, sd, 86));
                    c = mx(c, rgb(128, 118, 96), sm(.45, .7, n2) * .7f);
                    c = mu(c, .62f + .6f * n3);
                    z = -.6f * sm(0, 3, di) + .35f * sm(.62, .8, n3);
                    e.blk[k] = 1;
                } else if (ty == 6) {
                    c = mu(rgb(78, 60, 44), .7f + .6f * n3);
                    z = 1.1f * cl(di / 1.2f) + .3f * n3;
                    e.blk[k] = 1;
                } else {
                    c = mx(rgb(114, 118, 74), rgb(148, 139, 98), n2);
                    {
                        F big = fbm(X / 26, Y / 26, 88, 5),
                          nr = e.rw[k] > 0 ? sm(16, 2, fabsf(e.ro[k]) + (n2 - .5f) * 9) : 0;
                        c = mx(c, rgb(100, 110, 64), sm(.45, .7, fbm(X / 15, Y / 15, 89, 4)) * .6f);
                        c = mx(c, rgb(154, 138, 108), cl(sm(.52, .74, big + .22f * nr) * .75f + nr * .3f * n3));
                    }
                    c = mu(c, .72f + .42f * n3);
                    z = .14f * n3;
                    e.blk[k] = max(e.blk[k], mm * .9f);
                    if (e.rw[k] > 0 && fabsf(e.ro[k]) < e.rw[k] * .6f)
                        mm *= .12f;
                }
                if (ty == 0 && e.rw[k] > 0 && fabsf(e.ro[k]) < e.rw[k] * .4f)
                    mm *= .3f;
                if ((ty != 4 && ty != 5 && ty != 13) && e.blk[k] >= 2 && ty != 6 && ty != 10 && ty != 11 && ty != 12)
                    continue;
                o = mx(o, c, mm);
                alb[3 * k] = o.r;
                alb[3 * k + 1] = o.g;
                alb[3 * k + 2] = o.b;
                surf[k] = mix(surf[k], z, mm);
            }
    }
    // Brooks
    for (size_t k = 0; k < N; k++)
        if (e.ds[k] < 3) {
            int i = k % W, j = k / W;
            D X = x0 + (i + .5) * res, Y = y0 - (j + .5) * res;
            F n = fbm(X / 5, Y / 5, 91, 3);
            F d = e.ds[k] + (n - .5f) * 1.8f + (vn(X / 19, Y / 19, 93) - .45f) * e.sw[k] * .55f;
            C o = {alb[3 * k], alb[3 * k + 1], alb[3 * k + 2]};
            F bk = sm(1.8, .2, d);
            if (e.blk[k] > .5f && e.rw[k] > 0 && fabsf(e.ro[k]) < e.rw[k] * .6f) {
                C f = mx(rgb(128, 120, 92), rgb(104, 102, 76), n);
                o = mx(o, f, sm(.6, -.2, d) * .75f);
            } else {
                o = mx(o, mx(rgb(84, 98, 52), rgb(140, 124, 90), sm(.55, .7, n)), bk * .7f);
                C w = mx(rgb(72, 78, 58), rgb(98, 98, 72), vn(X / 3, Y / 3, 92));
                o = mx(o, w, sm(.15, -.35, d));
                surf[k] = mix(surf[k], -.9f, sm(.4, -.3, d));
            }
            alb[3 * k] = o.r;
            alb[3 * k + 1] = o.g;
            alb[3 * k + 2] = o.b;
        }
    memcpy(bare, alb, N * 3 * sizeof(F)); // the ground of the oblique view: nothing stands on it yet
    // Walls, hedges, fences: x1,y1,x2,y2,type,width,height
    for (int q = 0; q < nw; q++) {
        const D *s = wal + 7 * q;
        F md = s[5] + 1.5;
        int a = max(0, (int)((min(s[0], s[2]) - md - x0) / res)),
            b = min(W - 1, (int)((max(s[0], s[2]) + md - x0) / res)),
            c = max(0, (int)((y0 - max(s[1], s[3]) - md) / res)),
            d = min(H - 1, (int)((y0 - min(s[1], s[3]) + md) / res));
        D vx = s[2] - s[0], vy = s[3] - s[1], L = sqrt(vx * vx + vy * vy) + 1e-6;
        for (int j = c; j <= d; j++)
            for (int i = a; i <= b; i++) {
                D X = x0 + (i + .5) * res, Y = y0 - (j + .5) * res;
                D px = X - s[0], py = Y - s[1];
                D t = min(max((px * vx + py * vy) / L / L, 0.), 1.);
                px -= t * vx;
                py -= t * vy;
                F di = sqrt(px * px + py * py);
                size_t k = (size_t)j * W + i;
                F n = fbm(X / 1.2, Y / 1.2, 95, 3);
                int ty = s[4];
                if (ty == 1)
                    di += (n - .5f) * 1.6f;
                F hw = max((D)s[5] / 2, res * .35);
                F cv = sm(hw + res * .4, hw - res * .3, di) * (s[5] < res ? s[5] / res : 1);
                if (cv <= 0)
                    continue;
                if (ty != 2 && ty != 5 && e.rw[k] > 0 && fabsf(e.ro[k]) < e.rw[k] * .6f)
                    continue;
                C w = ty == 5   ? mx(rgb(140, 122, 96), rgb(112, 96, 76), n)
                      : ty == 4 ? mx(rgb(108, 112, 66), rgb(134, 122, 84), n)
                      : ty == 2 ? mx(rgb(172, 164, 146), rgb(138, 132, 116), n)
                      : ty == 1 ? mx(rgb(62, 80, 40), rgb(96, 108, 56), n)
                                : rgb(118, 100, 78);
                C o = {alb[3 * k], alb[3 * k + 1], alb[3 * k + 2]};
                o = mx(o, w, cv);
                alb[3 * k] = o.r;
                alb[3 * k + 1] = o.g;
                alb[3 * k + 2] = o.b;
                surf[k] = max(surf[k], (F)s[6] * cv * (ty == 1 ? .7f + .6f * n : 1));
            }
    }
    // Stooks: sheaves set up to dry on strips that are cut but not carted yet
    {
        D sp = 7.5;
        int a = floor((x0 - 2) / sp), b = floor((x0 + W * res + 2) / sp), c = floor((y0 - H * res - 2) / sp),
            d = floor((y0 + 2) / sp);
        for (int j = c; j <= d; j++)
            for (int i = a; i <= b; i++) {
                D X = (i + .25 + .5 * rnd(i, j, 501)) * sp, Y = (j + .25 + .5 * rnd(i, j, 502)) * sp;
                int pi = (X - x0) / res, pj = (y0 - Y) / res;
                if (pi < 0 || pj < 0 || pi >= W || pj >= H)
                    continue;
                size_t k = (size_t)pj * W + pi;
                if (e.blk[k] > .2f || e.ds[k] < 16)
                    continue;
                int fi = e.fu[k];
                if (fi < 0 || lookOf(FU[fi], e.st[k]) != SHEAVES || e.fe[k] < 5 || fabsf(e.fq[k] - .5f) > .3f)
                    continue;
                stook(e, X, Y, .62f + .14f * rnd(i, j, 503), hs(i, j, 504) >> 4);
            }
    }
    // Trees in woods, on pasture, along brooks. The grid is fixed in the world.
    auto dens = [&](D sp, uint32_t sd, int mode) {
        int a = floor((x0 - 9) / sp), b = floor((x0 + W * res + 9) / sp), c = floor((y0 - H * res - 9) / sp),
            d = floor((y0 + 9) / sp);
        for (int j = d; j >= c; j--)
            for (int i = a; i <= b; i++) {
                D X = (i + .1 + .8 * rnd(i, j, sd)) * sp, Y = (j + .1 + .8 * rnd(i, j, sd + 1)) * sp;
                int pi = (X - x0) / res, pj = (y0 - Y) / res;
                pi = min(max(pi, 0), W - 1);
                pj = min(max(pj, 0), H - 1);
                size_t k = (size_t)pj * W + pi;
                if (e.blk[k] > .25f)
                    continue;
                F ds = e.ds[k];
                if (ds < .8f)
                    continue;
                int use = useAt(e, k);
                bool wood = use == COPPICE || use == HIGH;
                int fi = e.fu[k];
                if (fi >= 0) {
                    // Single trees stay on the edge or between two strips, never in the way of the plough
                    F gap = min(e.fe[k], min(e.fq[k], 1 - e.fq[k]) * (F)FU[fi].width);
                    if (mode == 0 && gap < 1.6f && rnd(i, j, sd + 2) < (e.fe[k] < 1.6f ? .045f : .012f))
                        tree(e, X, Y, 3.f + 2.6f * rnd(i, j, sd + 3), 8 + 7 * rnd(i, j, sd + 4), 0,
                             hs(i, j, sd + 5) >> 4);
                    continue;
                }
                F r = rnd(i, j, sd + 2), r2 = rnd(i, j, sd + 3), r3 = rnd(i, j, sd + 4);
                uint32_t id = hs(i, j, sd + 5) >> 4;
                F gl = fbm(X / 55, Y / 55, 101, 3);
                F stand = vn(X / 150, Y / 150, 102);
                if (use == COPPICE) {
                    // The way around a plot stays open
                    if (e.ge[k] < 1.5f)
                        continue;
                    int age = GR[e.gr[k]].age;
                    if (mode == 0 && r < .035f)
                        tree(e, X, Y, 3.2f + 1.6f * r2, 14 + 6 * r3, 0, id);
                    else if (mode == 1 && r < .93f)
                        tree(e, X, Y, min(2.f, .6f + .11f * age) * (.8f + .4f * r2),
                             min(9.f, .9f + .8f * age) * (.8f + .35f * r3), 5, id);
                    continue;
                }
                if (mode == 0) {
                    F p = wood ? mix(.35f, .97f, sm(.3, .46, gl)) : 0;
                    if (r < p) {
                        F R = 3.1f + 2.9f * r2;
                        tree(e, X, Y, R, mix(12.f, 23.f, r3),
                             stand > .5f ? (r2 > .2f ? 1 : 0)
                             : r3 > .9f  ? 2
                                         : 0,
                             id);
                    } else if (!wood) {
                        F pp = use == MEADOW ? .004f + .05f * sm(.6, .7, gl) : .008f + .42f * sm(.56, .7, gl);
                        if (ds < 7 && ds > .8f)
                            pp = .62f * sm(.36, .56, vn(X / 45, Y / 45, 107));
                        else if (ds < 14)
                            pp += .10f * sm(.5, .7, vn(X / 45, Y / 45, 107));
                        if (r < pp) {
                            bool al = ds < 9;
                            tree(e, X, Y, al ? 2.f + 1.8f * r2 : 3.4f + 3.6f * r2, al ? 7 + 6 * r3 : 9 + 8 * r3,
                                 al         ? 2
                                 : r3 > .8f ? 1
                                            : 0,
                                 id);
                        }
                    }
                } else {
                    F p = wood ? .55f : 0;
                    if (!wood) {
                        F s = fbm(X / 42, Y / 42, 103, 4);
                        p = use == PASTURE ? .55f * sm(.56, .72, s) + .35f * sm(.6, .7, gl) : 0.f;
                        if (ds < 6)
                            p = max(p, .5f * sm(.3, .55, vn(X / 45, Y / 45, 107)));
                    }
                    if (r < p)
                        tree(e, X, Y, .7f + 1.2f * r2 * r2 + .3f, 1.2f + 3.2f * r2, 4, id);
                }
            }
    };
    dens(3.4, 200, 1);
    dens(6.3, 300, 0);
    for (int q = 0; q < nt; q++) {
        const D *t = tr + 5 * q;
        tree(e, t[0], t[1], t[2], t[3], t[4], hs((int)(t[0] * 7), (int)(t[1] * 7), 9) >> 4);
    }
    // Buildings: cx,cy,length,width,angle,eaves,ridge,roof,hip,seed
    for (int q = 0; q < nb; q++) {
        const D *p = bld + 10 * q;
        F hl = p[2] / 2, hw = p[3] / 2;
        F R = sqrt(hl * hl + hw * hw) + 1;
        F ca = cos(p[4]), sa = sin(p[4]);
        int a = max(0, (int)((p[0] - R - x0) / res)), b = min(W - 1, (int)((p[0] + R - x0) / res)),
            c0 = max(0, (int)((y0 - p[1] - R) / res)), d = min(H - 1, (int)((y0 - p[1] + R) / res));
        int ty = p[7], sd = p[9];
        F t = rnd(sd, 3, 111), t2 = rnd(sd, 4, 111);
        for (int j = c0; j <= d; j++)
            for (int i = a; i <= b; i++) {
                D X = x0 + (i + .5) * res, Y = y0 - (j + .5) * res;
                F dx = X - p[0], dy = Y - p[1], u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
                F wob = ty == 0 ? (vn(u * .45 + sd, v * .45, 112) - .5f) * .55f : 0;
                F eu, ev;
                if (ty >= 11 && ty <= 14) { // the back of an animal
                    eu = ev = (1 - sqrtf(u * u / (hl * hl) + v * v / (hw * hw))) * hw;
                } else if (ty == 3 || ty == 5 || ty == 6 || ty >= 8) {
                    F r = sqrtf(u * u + v * v);
                    eu = ev = hw - r;
                } else {
                    eu = hl - fabsf(u) + wob;
                    ev = hw - fabsf(v) + wob;
                }
                F di = min(eu, ev);
                if (di < -res * .5f)
                    continue;
                F cv = cl(di / res + .5f);
                F sl = (p[6] - p[5]) / hw;
                F z = p[5] + sl * max(0.f, ev);
                if (p[8] > 0)
                    z = min(z, (F)(p[5] + sl / p[8] * max(0.f, eu)));
                if (ty == 4)
                    z = di < 1.3f ? p[5] * (.8f + .35f * vn(X / 1.4, Y / 1.4, 117)) : .1f;
                if (ty == 8)
                    z = di < 1.1f ? p[5] * (.85f + .3f * vn(X / 1.1, Y / 1.1, 118)) : p[5] * .7f;
                bool hipf = p[8] > 0 && eu / p[8] < ev;
                F al = hipf ? v : u, dn = hipf ? eu : ev;
                size_t k = (size_t)j * W + i;
                C c;
                F n = fbm(X / 2.2, Y / 2.2, 113, 3);
                if (ty == 0) {
                    F st = fbm(al * 3.2 + sd * 3, dn * .55, 114, 3);
                    c = mx(rgb(128, 114, 92), rgb(158, 138, 100), t);
                    if (t2 > .86f)
                        c = rgb(174, 156, 116);
                    c = mu(c, .72f + .56f * st);
                    F north = (hipf ? 0 : (v * ca - u * 0) > 0 ? 1 : 0);
                    c = mx(c, rgb(100, 101, 70), sm(.5, .72, n) * (.25f + .4f * north));
                    F ri = min(hw - ev, 99.f);
                    c = mx(c, rgb(108, 92, 70), sm(.6, .25, hipf ? 9 : ri) * .6f);
                    z += (st - .5f) * .18f - .35f * sm(.5, 0, di);
                } else if (ty == 1) {
                    F ro = dn / .42f;
                    int rr = floorf(ro);
                    F t3 = rnd(floorf(al / .24f + .5f * (rr & 1)), rr * 13 + sd, 115);
                    c = mx(rgb(122, 112, 98), rgb(152, 140, 122), mix(.5f, t3, min(1., .25 / res)));
                    c = mu(c, .9f + .15f * (ro - rr));
                    c = mx(c, rgb(104, 106, 76), sm(.6, .8, n) * .4f);
                } else if (ty == 8) { // lime kiln: a ring of stones, filled with burnt lime
                    c = di < 1.1f ? mx(rgb(150, 138, 118), rgb(112, 98, 82), n) : mx(rgb(188, 182, 166), rgb(142, 134, 116), n);
                } else if (ty == 16) { // charcoal kiln: earth over smouldering wood, pale ash around the vent
                    c = mx(rgb(74, 62, 52), rgb(104, 88, 70), n);
                    c = mx(c, rgb(168, 160, 150), sm(hw - .9f, hw - .2f, di) * .8f);
                } else if (ty == 17) { // hut of poles and turf
                    c = mx(rgb(98, 92, 62), rgb(124, 108, 80), n);
                } else if (ty >= 11) {
                    c = ty == 12   ? mx(rgb(214, 206, 186), rgb(180, 170, 150), t)
                        : ty == 13 ? mx(rgb(150, 112, 92), rgb(104, 82, 70), t)
                        : ty == 15 ? rgb(112, 98, 84)
                        : t < .5f  ? rgb(112, 70, 44)
                        : t < .8f  ? rgb(66, 50, 40)
                                   : rgb(176, 146, 112);
                } else if (ty >= 5) {
                    C pa = ty == 9 ? rgb(190, 185, 170) : ty == 10 ? rgb(62, 56, 52) : ty == 5 ? rgb(176, 142, 108) : ty == 6 ? rgb(202, 174, 112) : rgb(134, 110, 82);
                    c = mu(pa, .75f + .5f * n);
                } else if (ty == 4) {
                    c = di < 1.3f ? mx(rgb(168, 160, 142), rgb(136, 130, 114), n)
                                  : mx(rgb(140, 122, 96), rgb(110, 96, 76), n);
                } else {
                    F ro = dn / .3f;
                    int rr = floorf(ro);
                    F t3 = rnd(floorf(al / .3f), rr * 13 + sd, 116);
                    c = mx(rgb(94, 94, 95), rgb(122, 120, 118), mix(.5f, t3, min(1., .25 / res)) * .7f + .3f * n);
                }
                C o = {alb[3 * k], alb[3 * k + 1], alb[3 * k + 2]};
                if (z * cv < surf[k] && surf[k] < p[6] * .0 + 3 && cv < .5f)
                    continue;
                if (surf[k] > z && surf[k] > 3)
                    continue;
                o = mx(o, c, cv);
                alb[3 * k] = o.r;
                alb[3 * k + 1] = o.g;
                alb[3 * k + 2] = o.b;
                surf[k] = mix(max(surf[k], 0.f), z, cv);
            }
    }
}
static void shade(int W, int H, D res, D x0, D y0, const F *ter, const F *surf, const F *alb, const F *b1, const F *b2,
                  F az, F el, F haze, uint8_t *out) {
    vector<F> h((size_t)W * H);
    F mxh = 0;
    for (size_t k = 0; k < h.size(); k++) {
        h[k] = ter[k] + surf[k];
        mxh = max(mxh, surf[k]);
    }
    F sx = sinf(az), sy = cosf(az), ce = cosf(el), se = sinf(el), te = se / ce;
    F step = max(1.f, .0f + (F)(.25 / res));
    for (int j = 0; j < H; j++)
        for (int i = 0; i < W; i++) {
            size_t k = (size_t)j * W + i;
            int il = max(i - 1, 0), ir = min(i + 1, W - 1), ju = max(j - 1, 0), jd = min(j + 1, H - 1);
            const F TX = 1.5f;
            F tx = (ter[j * (size_t)W + ir] - ter[j * (size_t)W + il]) / ((ir - il) * res) * TX,
              ty = (ter[ju * (size_t)W + i] - ter[jd * (size_t)W + i]) / ((jd - ju) * res) * TX;
            F zx = tx + (h[j * (size_t)W + ir] - h[j * (size_t)W + il]) / ((ir - il) * res),
              zy = ty + (h[ju * (size_t)W + i] - h[jd * (size_t)W + i]) / ((jd - ju) * res);
            F lim = 1.6f;
            zx = max(-lim, min(lim, zx));
            zy = max(-lim, min(lim, zy));
            F nl = (-zx * sx * ce - zy * sy * ce + se) / sqrtf(1 + zx * zx + zy * zy);
            if (nl < 0)
                nl = 0;
            F lit = 1;
            F hh = h[k] + .05f;
            F X = i + .5f, Y = j + .5f;
            F lm = ter[k] + min(mxh, 26.f) + 4;
            for (F s = step;; s += step) {
                F z = hh + s * res * te;
                if (z > lm)
                    break;
                int a = X + sx * s, b = Y - sy * s;
                if (a < 0 || b < 0 || a >= W || b >= H)
                    break;
                F dd = h[b * (size_t)W + a] - z;
                if (dd > -.25f) {
                    lit = min(lit, cl(1 - (dd + .25f) / (.5f + .05f * s * res)));
                    if (lit <= 0)
                        break;
                }
                if (s * res > 6)
                    s += step * .5f;
            }
            F ao = cl(1 - .17f * max(0.f, b1[k] - h[k]) - .055f * max(0.f, b2[k] - h[k]));
            ao = .45f + .55f * ao;
            F sun = 1.18f * nl * lit;
            F sk = .43f * ao;
            const F *a = alb + 3 * k;
            F r = a[0] * (sun * 1.06f + sk * .86f), g = a[1] * (sun * 1.0f + sk * .98f),
              b = a[2] * (sun * .90f + sk * 1.24f);
            if (surf[k] < -.75f) {
                F gl = .012f * ao;
                r += gl;
                g += gl * 1.15f;
                b += gl * 1.4f;
            }
            r = r * (1 - haze) + haze * .20f;
            g = g * (1 - haze) + haze * .235f;
            b = b * (1 - haze) + haze * .29f;
            F ex = 1.2f;
            F v[3] = {r * ex, g * ex, b * ex};
            for (int q = 0; q < 3; q++) {
                F x = v[q];
                x = x <= 0 ? 0 : x / (1 + x * .16f);
                x = x <= .0031308f ? 12.92f * x : 1.055f * powf(x, 1 / 2.4f) - .055f;
                x += (rnd(i, j, 700 + q) - .5f) * .014f;
                x = cl(x);
                x = x + .10f * (x - .42f) * (1 - fabsf(2 * x - 1));
                out[3 * k + q] = (uint8_t)(cl(x) * 255 + .5f);
            }
        }
}

/** Colour without light, for a view that brings its own sun. */
static void flat(int W, int H, const F *alb, uint8_t *out) {
    for (size_t k = 0; k < (size_t)W * H * 3; k++) {
        F x = alb[k] * 1.12f;
        x = x <= .0031308f ? 12.92f * x : 1.055f * powf(x, 1 / 2.4f) - .055f;
        out[k] = (uint8_t)(cl(x) * 255 + .5f);
    }
}

static void write(const string &file, const void *data, size_t bytes) {
    ofstream f(file, ios::binary);
    f.write((const char *)data, bytes);
    if (!f)
        exit(1);
}

/** renderer <numbers> <output>: a head of 19 numbers, then the arrays in the order of build(). */
int main(int argc, char **argv) {
    if (argc != 3) {
        fprintf(stderr, "renderer <numbers> <output>\n");
        return 1;
    }
    ifstream f(argv[1], ios::binary | ios::ate);
    if (!f)
        return 1;
    size_t bytes = f.tellg();
    vector<D> d(bytes / 8);
    f.seekg(0);
    f.read((char *)d.data(), bytes);
    int W = d[0], H = d[1], dw = d[5], dh = d[6], ns = d[10], np = d[11], nb = d[12], nt = d[13], nw = d[14],
        nf = d[15], ng = d[16];
    const D *p = d.data() + 17;
    vector<F> dm(p, p + dw * dh);
    p += dw * dh;
    const D *seg = p;
    p += 7 * ns;
    const D *pat = p;
    p += 7 * np;
    const D *bld = p;
    p += 10 * nb;
    const D *tr = p;
    p += 5 * nt;
    const D *wal = p;
    p += 7 * nw;
    for (const D *end = p + nf; p < end;) {
        Furlong f{(F)cos(p[0]), (F)sin(p[0]), p[1], p[2], (int)p[3], {}, {}, {}};
        int n = p[4], strips = p[5];
        p += 6;
        for (int i = 0; i < n; i++, p += 2) {
            f.px.push_back(p[0]);
            f.py.push_back(p[1]);
        }
        f.looks.assign(p, p + strips);
        p += strips;
        FU.push_back(f);
    }
    for (const D *end = p + ng; p < end;) {
        Ground g{(int)p[0], (int)p[1], {}, {}};
        int rings = p[2];
        p += 3;
        for (int r = 0; r < rings; r++) {
            int n = *p++;
            g.px.emplace_back();
            g.py.emplace_back();
            for (int i = 0; i < n; i++, p += 2) {
                g.px.back().push_back(p[0]);
                g.py.back().push_back(p[1]);
            }
        }
        GR.push_back(g);
    }
    if (p != d.data() + d.size()) {
        fprintf(stderr, "wrong number of numbers\n");
        return 1;
    }
    size_t N = (size_t)W * H;
    vector<F> ter(N), surf(N), alb(3 * N), bare(3 * N);
    build(W, H, d[2], d[3], d[4], dm.data(), dw, dh, d[7], d[8], d[9], seg, ns, pat,
          np, bld, nb, tr, nt, wal, nw, ter.data(), surf.data(), alb.data(), bare.data());
    // Soft shade in corners needs the height blurred twice, with a small and a large box
    auto blur = [&](D metres) {
        int r = max(1, (int)(metres / d[4]) / 2);
        vector<F> t(N), a(N), b(N);
        for (size_t k = 0; k < N; k++)
            t[k] = ter[k] + surf[k];
        for (int j = 0; j < H; j++) {
            D sum = 0;
            for (int i = -r; i < W + r; i++) {
                if (i + r < W)
                    sum += t[(size_t)j * W + i + r];
                if (i - r - 1 >= 0)
                    sum -= t[(size_t)j * W + i - r - 1];
                if (i >= 0 && i < W)
                    a[(size_t)j * W + i] = sum / (min(i + r, W - 1) - max(i - r, 0) + 1);
            }
        }
        for (int i = 0; i < W; i++) {
            D sum = 0;
            for (int j = -r; j < H + r; j++) {
                if (j + r < H)
                    sum += a[(size_t)(j + r) * W + i];
                if (j - r - 1 >= 0)
                    sum -= a[(size_t)(j - r - 1) * W + i];
                if (j >= 0 && j < H)
                    b[(size_t)j * W + i] = sum / (min(j + r, H - 1) - max(j - r, 0) + 1);
            }
        }
        return b;
    };
    vector<F> b1 = blur(3), b2 = blur(11);
    vector<uint8_t> out(3 * N);
    string o = argv[2];
    const F D2R = 3.14159265f / 180;
    // The sun of a morning in August
    shade(W, H, d[4], d[2], d[3], ter.data(), surf.data(), alb.data(), b1.data(), b2.data(), 146 * D2R, 50 * D2R, .05f,
          out.data());
    write(o + ".view", out.data(), out.size());
    flat(W, H, bare.data(), out.data());
    write(o + ".ground", out.data(), out.size());
    write(o + ".trees", TL.data(), TL.size() * 8);
    return 0;
}
