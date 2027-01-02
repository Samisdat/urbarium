// Building blocks: turns one thing of the scene (kind, place, angle, rank) into boxes, blobs and roofs.
// Metres, x east, y north, z up. Every thing draws its details from its own id only.
import * as T from 'three';

import { random, rgb } from './ground.js';
const m4 = new T.Matrix4(),
    qu = new T.Quaternion(),
    eu = new T.Euler(0, 0, 0, 'YXZ'),
    vp = new T.Vector3(),
    vs = new T.Vector3();

export class Batch {
    constructor() {
        this.box = new Bag();
        this.blob = new Bag();
        this.ball = new Bag();
        this.roof = { pos: [], uv: [], col: [], nor: [] };
    }
}
class Bag {
    constructor() {
        this.m = [];
        this.c = [];
    }
    add(x, y, z, sx, sy, sz, c, ry = 0, rz = 0, rx = 0) {
        m4.compose(vp.set(x, z, -y), qu.setFromEuler(eu.set(rx, ry, rz)), vs.set(sx, sz, sy));
        const e = m4.elements;
        for (let i = 0; i < 16; i++) this.m.push(e[i]);
        this.c.push(c[0], c[1], c[2]);
    }
}

const WOOD = [104, 82, 60],
    CLAY = [186, 164, 130],
    STONE = [168, 160, 144],
    DARK = [58, 44, 34];
const THATCH = [
    [196, 172, 130],
    [212, 184, 134],
    [184, 158, 118],
    [200, 176, 132],
];

/** base: always drawn. far: only without detail. detail: only close up. */
export function build(t, ground, base, far, detail) {
    const r = random(t.id * 7919 + 13),
        between = (a, b) => a + (b - a) * r();
    const vary = (c, s = 0.08) => rgb(c).map(v => v * (1 + between(-s, s)));
    const m = t.m ?? 1,
        cos = Math.cos(t.a),
        sin = Math.sin(t.a);
    let k = 1;
    const P = (u, v) => {
        u *= m * k;
        v *= k;
        return [t.x + u * cos - v * sin, t.y + u * sin + v * cos];
    };
    const ang = f => t.a + m * f;
    const box = (b, x, y, z, w, d, h, a, c, tilt = 0) => b.box.add(x, y, z + h / 2, w, d, h, vary(c), a, tilt);
    const onGround = (b, u, v, w, d, h, f, c, z0 = 0) => {
        const [x, y] = P(u, v);
        box(b, x, y, ground(x, y) + z0, w, d, h, ang(f), c);
    };

    function house(u, v, l, w, f, eave, ridge, hip, o = {}) {
        const [x, y] = P(u, v),
            a = ang(f),
            ca = Math.cos(a),
            sa = Math.sin(a),
            z = ground(x, y);
        const at = (p, q) => [x + p * ca - q * sa, y + p * sa + q * ca];
        const hl = (hip * w) / 2,
            L = l / 2,
            W = w / 2,
            R = L - hl,
            lo = eave - 0.32;
        const tone = o.roof ?? THATCH[Math.floor(r() * 4)],
            col = vary(tone, 0.06),
            B = base.roof;
        const face = (...p) => {
            const w3 = p.map(q => {
                const [X, Y] = at(q[0], q[2]);
                return [X, z + q[1], -Y, q[3] ?? 0, q[4] ?? 0];
            });
            for (let i = 1; i < w3.length - 1; i++) {
                const [A, C, D] = [w3[0], w3[i], w3[i + 1]],
                    e = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
                    g = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
                const n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]],
                    q = Math.hypot(...n);
                if (q < 1e-6) continue;
                for (const s of [A, C, D]) {
                    B.pos.push(s[0], s[1], s[2]);
                    B.uv.push(s[3] / 4, s[4] / 4);
                    B.nor.push(n[0] / q, n[1] / q, n[2] / q);
                    B.col.push(...col);
                }
            }
        };
        const s = Math.hypot(W, ridge - eave),
            g = Math.hypot(hl, ridge - eave),
            e = eave;
        face([-L, e, -W, -L, 0], [L, e, -W, L, 0], [R, ridge, 0, R, s], [-R, ridge, 0, -R, s]);
        face([L, e, W, -L, 0], [-L, e, W, L, 0], [-R, ridge, 0, R, s], [R, ridge, 0, -R, s]);
        face([L, e, -W, -W, 0], [L, e, W, W, 0], [R, ridge, 0, 0, g]);
        face([-L, e, W, -W, 0], [-L, e, -W, W, 0], [-R, ridge, 0, 0, g]);
        const ring = [
            [-L, -W],
            [L, -W],
            [L, W],
            [-L, W],
        ];
        ring.forEach((p, i) => {
            const q = ring[(i + 1) % 4];
            face([p[0], lo, p[1]], [q[0], lo, q[1]], [q[0], e, q[1]], [p[0], e, p[1]]);
        });
        if (R > 0.4)
            box(
                base,
                x,
                y,
                z + ridge - 0.16,
                2 * R + 0.5,
                0.7,
                0.3,
                a,
                tone.map(c => c * 0.72)
            );
        const over = o.stone ? 0.4 : 1.1,
            bl = l - over,
            bw = w - over,
            wall = o.stone ? STONE : o.plain ? WOOD : CLAY;
        box(base, x, y, z - 2, bl, bw, eave + 2.3, a, wall);
        const part = (p, q, z0, pw, pd, ph, c) => {
            const [X, Y] = at(p, q);
            box(detail, X, Y, z + z0, pw, pd, ph, a, c);
        };
        for (const [p, side, dw, dh] of o.doors ?? []) part(p * m, (side * bw) / 2, 0, dw, 0.3, dh, DARK);
        if (o.stone) {
            for (let i = 0; i < 3; i++)
                for (const q of [-1, 1]) part(-bl / 3 + (i * bl) / 3, (q * bw) / 2, eave * 0.55, 0.5, 0.12, 1, DARK);
            return;
        }
        if (o.plain) return;
        const n = Math.round(bl / 2.3),
            c = Math.max(2, Math.round(bw / 2.3));
        for (const q of [-1, 1]) {
            for (let i = 0; i <= n; i++) part(-bl / 2 + (bl * i) / n, (q * bw) / 2, -0.8, 0.2, 0.14, eave + 1.1, WOOD);
            for (let i = 0; i <= c; i++) part((q * bl) / 2, -bw / 2 + (bw * i) / c, -0.8, 0.14, 0.2, eave + 1.1, WOOD);
            part(0, (q * bw) / 2, 0.95, bl, 0.12, 0.16, WOOD);
            part((q * bl) / 2, 0, 0.95, 0.12, bw, 0.16, WOOD);
        }
    }

    // Wattle fence along world points
    function fence(pts) {
        for (let i = 1; i < pts.length; i++) {
            const [a, b] = [pts[i - 1], pts[i]],
                len = Math.hypot(b[0] - a[0], b[1] - a[1]),
                n = Math.max(1, Math.round(len / 2.2)),
                dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
            for (let j = 0; j < n; j++) {
                const p = [0, 0.5, 1].map(q => {
                    const f = (j + q) / n,
                        x = a[0] + (b[0] - a[0]) * f,
                        y = a[1] + (b[1] - a[1]) * f;
                    return [x, y, ground(x, y)];
                });
                const d = len / n,
                    tilt = Math.atan2(p[2][2] - p[0][2], d),
                    z = (p[0][2] + p[2][2]) / 2;
                box(far, p[1][0], p[1][1], z + 0.05, d + 0.05, 0.12, 1.1, dir, [134, 110, 80], tilt);
                box(detail, p[0][0], p[0][1], p[0][2] - 0.2, 0.11, 0.11, between(1.35, 1.6), r(), [112, 92, 68]);
                box(detail, p[1][0], p[1][1], p[1][2] - 0.2, 0.11, 0.11, between(1.35, 1.6), r(), [112, 92, 68]);
                for (let q = 0; q < 5; q++) {
                    const s = ((j + q) % 2 ? 1 : -1) * 0.05;
                    box(
                        detail,
                        p[1][0] - Math.sin(dir) * s,
                        p[1][1] + Math.cos(dir) * s,
                        z + 0.1 + q * 0.21,
                        d + 0.1,
                        0.07,
                        0.17,
                        dir,
                        [138, 114, 84],
                        tilt
                    );
                }
            }
        }
    }
    const plot = q => fence(q.map(([u, v]) => P(u, v)));

    function tree(u, v, R, ht, c, fruit) {
        const [x, y] = P(u, v),
            z0 = ground(x, y),
            n = R > 3 ? 12 : 6,
            mid = ht * 0.64,
            up = ht * 0.36;
        box(base, x, y, z0 - 0.3, R * 0.16 + 0.08, R * 0.16 + 0.08, mid + 0.3, r(), [92, 76, 58]);
        for (let i = 0; i < n; i++) {
            const f = i * 2.4 + r(),
                q = i ? R * between(0.35, 0.62) : 0,
                z = i ? mid + up * between(-0.5, 0.45) : mid + up * 0.45,
                s = R * between(0.42, 0.58);
            const px = x + q * Math.cos(f),
                py = y + q * Math.sin(f);
            base.blob.add(px, py, z0 + z, s, s, s * 0.85, vary(c, 0.13), r() * 6, 0, r() * 3);
            if (fruit)
                for (let j = 0; j < 4; j++) {
                    const b = r() * 6.283,
                        e = between(-0.2, 0.9);
                    detail.ball.add(
                        px + s * 0.95 * Math.cos(b) * Math.cos(e),
                        py + s * 0.95 * Math.sin(b) * Math.cos(e),
                        z0 + z + s * 0.8 * Math.sin(e),
                        0.09,
                        0.09,
                        0.09,
                        vary(fruit)
                    );
                }
        }
    }
    const orchard = (u, v, i) =>
        tree(
            u,
            v,
            between(1.7, 2.2),
            between(4.2, 5),
            i % 2 ? [98, 116, 54] : [110, 122, 60],
            i % 3 ? [190, 62, 40] : [206, 172, 66]
        );
    const shrub = (u, v) => {
        const [x, y] = P(u, v),
            s = between(0.55, 1);
        base.blob.add(x, y, ground(x, y) + s * 0.7, s, s, s * 0.9, vary([92, 110, 56], 0.12), r() * 6);
    };
    const lump = (b, u, v, s, h, c, z = 0) => {
        const [x, y] = P(u, v);
        b.add(x, y, ground(x, y) + z, s, s, h, vary(c), r() * 6);
    };

    const greens = [
        [112, 146, 98],
        [92, 126, 56],
        [142, 150, 78],
        [112, 138, 70],
        [100, 132, 86],
        [82, 112, 52],
    ];
    function garden(u, v, w, h, f) {
        const n = Math.floor(w / 1.5),
            c = Math.cos(f),
            s = Math.sin(f),
            L = (p, q) => [u + p * c - q * s, v + p * s + q * c];
        for (let i = 0; i < n; i++) {
            const p = (i - (n - 1) / 2) * 1.5;
            for (let q = -h / 2 + 0.6; q < h / 2 - 0.4; q += 0.5)
                if (r() > 0.1) {
                    const [x, y] = P(...L(p, q)),
                        e = between(0.18, 0.3);
                    detail.blob.add(x, y, ground(x, y) + 0.18, e, e, e * 0.8, vary(greens[i % 6], 0.1), r() * 6);
                }
        }
        const a = w / 2 + 0.7,
            b = h / 2 + 0.7;
        plot(
            [
                [-a, b],
                [a, b],
                [a, -b],
                [-a, -b],
                [-a, b],
            ].map(q => L(...q))
        );
    }
    function beast(u, v, f, l, c, leg = 0.3) {
        const [x, y] = P(u, v),
            a = ang(f),
            z0 = ground(x, y),
            z = z0 + l * (leg + 0.16),
            col = rgb(c),
            ca = Math.cos(a),
            sa = Math.sin(a);
        const e = (p, q, rx, ry, rz) => detail.ball.add(x + p * ca, y + p * sa, q, rx, ry, rz, col, a);
        e(0, z, l * 0.48, l * 0.18, l * 0.19);
        e(l * 0.38, z + l * 0.1, l * 0.16, l * 0.1, l * 0.13);
        e(l * 0.56, z + l * 0.14, l * 0.15, l * 0.08, l * 0.09);
        for (const p of [-0.32, 0.3])
            for (const q of [-0.1, 0.1])
                box(
                    detail,
                    x + p * l * ca - q * l * sa,
                    y + p * l * sa + q * l * ca,
                    z0,
                    l * 0.06,
                    l * 0.06,
                    z - z0,
                    a,
                    c
                );
    }
    function bird(u, v, f, l, c, neck) {
        const [x, y] = P(u, v),
            a = ang(f),
            z = ground(x, y),
            ca = Math.cos(a),
            sa = Math.sin(a);
        detail.ball.add(x, y, z + l * 0.62, l * 0.5, l * 0.26, l * 0.27, rgb(c), a, 0.12);
        box(detail, x + l * 0.42 * ca, y + l * 0.42 * sa, z + l * 0.7, l * 0.12, l * 0.12, neck, a, c);
        detail.ball.add(x + l * 0.5 * ca, y + l * 0.5 * sa, z + l * 0.72 + neck, l * 0.16, l * 0.1, l * 0.1, rgb(c), a);
        box(detail, x, y, z, l * 0.1, l * 0.22, l * 0.5, a, [206, 140, 60]);
    }
    const hens = (u, v, n) => {
        for (let i = 0; i < n; i++)
            bird(
                u + between(-3, 3),
                v + between(-2.2, 2.2),
                r() * 6,
                0.36,
                [
                    [164, 104, 60],
                    [212, 200, 176],
                    [88, 66, 52],
                ][i % 3],
                0.1
            );
    };
    const geese = (u, v, n) => {
        for (let i = 0; i < n; i++) bird(u + i * 0.9, v + between(-1, 1), between(-0.6, 1), 0.62, [232, 226, 212], 0.3);
    };
    const dung = (u, v, s = 1) => {
        for (let i = 0; i < 9; i++) {
            const q = i ? s : 0;
            lump(
                base.blob,
                u + q * Math.cos(i * 2.4),
                v + q * Math.sin(i * 2.4),
                0.95 * s,
                (i ? 0.55 : 0.85) * s,
                [96, 70, 48],
                0.1
            );
        }
    };
    const oven = (u, v) => {
        lump(base.ball, u, v, 1.1, 1.05, [180, 140, 106]);
        onGround(detail, u + 1.05, v, 0.3, 0.6, 0.55, 0, [40, 32, 28], 0.1);
    };
    const hives = (u, v, n) => {
        for (let i = 0; i < n; i++) lump(detail.ball, u + i * 0.85, v, 0.3, 0.48, [204, 172, 112], 0.4);
        onGround(detail, u + (n - 1) * 0.425, v, n * 0.95, 0.7, 0.09, 0, WOOD, 0.28);
    };
    function well(u, v) {
        for (let i = 0; i < 14; i++) {
            const f = (i / 14) * 6.283;
            onGround(
                detail,
                u + 0.75 * Math.cos(f),
                v + 0.75 * Math.sin(f),
                0.27,
                0.37,
                between(0.68, 0.78),
                f,
                [158, 152, 138]
            );
        }
        lump(detail.ball, u, v, 0.62, 0.03, [26, 32, 32], 0.25);
        for (const p of [-1.05, 1.05]) onGround(detail, u + p * 0.76, v + p * 0.64, 0.13, 0.13, 1.7, 0.7, WOOD);
        onGround(detail, u, v, 2.5, 0.13, 0.13, 0.7, WOOD, 1.62);
    }
    function cart(u, v, f) {
        const c = Math.cos(f),
            s = Math.sin(f),
            L = (p, q) => [u + p * c - q * s, v + p * s + q * c];
        for (let i = 0; i < 6; i++)
            onGround(detail, ...L(0, -0.62 + i * 0.25), 2.9, 0.22, 0.05, f, [156, 128, 94], 0.85);
        for (const q of [-1, 1]) {
            onGround(detail, ...L(0, q * 0.78), 2.9, 0.06, 0.4, f, [130, 104, 76], 0.9);
            onGround(detail, ...L(2.6, q * 0.45), 2.6, 0.09, 0.09, f, [130, 104, 76], 0.75);
            const [x, y] = P(...L(-0.1, q * 0.98)),
                z = ground(x, y) + 0.6;
            for (let i = 0; i < 4; i++) detail.box.add(x, y, z, 1.16, 0.07, 0.2, rgb(WOOD), ang(f), (i * Math.PI) / 4);
        }
    }

    const farms = {
        G() {
            k = 0.92;
            house(-3, 9.5, 23, 8.2, 0.12, 2.2, 7.6, 0.55, {
                doors: [
                    [2, -1, 2.4, 2.1],
                    [-6.5, -1, 1.1, 1.8],
                ],
            });
            house(12.5, 0.5, 12, 7, 1.74, 2.1, 6, 0.55, { doors: [[0, 1, 2.8, 2]] });
            house(-14.5, 3.6, 4.6, 3.8, 0.02, 2, 4.2, 0.55, { doors: [[0, -1, 0.9, 1.7]] });
            house(3.5, -6.5, 4.2, 2.6, 0.27, 1, 2.1, 0.7, { plain: true, roof: [168, 142, 106] });
            if (t.f) {
                plot([
                    [0.6, -21],
                    [-12, -21.4],
                    [-25.5, -19],
                    [-27.2, -2],
                    [-26, 17.5],
                ]);
                plot([
                    [6.4, -20.8],
                    [21, -20],
                    [24.5, -6],
                    [22.5, 20],
                ]);
                plot([
                    [-26, 17.5],
                    [-8, 18.8],
                    [9, 20.4],
                    [22.5, 20],
                ]);
            }
            garden(-17, -7, 9, 10.4, 0.12);
            [
                [12, -9.5],
                [17, -9],
                [12.6, -14.3],
                [17.6, -13.6],
                [21, -11.5],
                [13.5, -18],
                [18.5, -17.6],
            ].forEach(([u, v], i) => orchard(u + between(-0.6, 0.6), v + between(-0.6, 0.6), i));
            tree(-21.5, 11, between(4, 5), between(11, 13.5), [82, 104, 46]);
            for (let i = 0; i < 14; i++) shrub(-28.4 + between(-0.4, 0.4), -16 + i * 2.3);
            well(-7, -3.4);
            dung(6, 4.6);
            lump(base.blob, -9.2, -1.6, 1.15, 0.95, [202, 172, 108], 0.25);
            oven(7.6, -12.5);
            hives(-21, -15.2, 4);
            cart(2.2, -1.4, 0.5);
            for (let i = 0; i < 30; i++)
                onGround(
                    detail,
                    9.2 + (i % 15) * 0.17,
                    12.2,
                    0.15,
                    1,
                    0.15,
                    0.12,
                    [168, 138, 100],
                    Math.floor(i / 15) * 0.17
                );
            beast(18.9, -3, 2.1, 1.9, [140, 86, 54]);
            beast(20, 1.6, 0.6, 1.8, [82, 62, 50]);
            beast(19.6, 5, 3.6, 1.15, [156, 100, 66]);
            beast(7, -5.6, 0.3, 1.2, [198, 152, 126], 0.16);
            beast(7.4, -7.6, 2.3, 0.5, [204, 160, 132], 0.16);
            beast(6, -8.8, 4, 0.5, [196, 150, 122], 0.16);
            hens(-2, -5.5, 9);
            geese(-3.5, -17.3, 5);
        },
        B() {
            house(-3, 7, 17, 7.4, 0.04, 2, 6.9, 0.6, {
                doors: [
                    [1.5, -1, 2.2, 2],
                    [-5, -1, 1, 1.8],
                ],
            });
            house(9.8, -2.5, 9, 6.2, 1.62, 1.9, 5.4, 0.6, { doors: [[0, 1, 2.4, 1.9]] });
            if (t.f)
                plot([
                    [0.6, -13.5],
                    [-15, -13.5],
                    [-15.4, 13],
                    [15, 13.4],
                    [15, -13.5],
                    [5.4, -13.5],
                ]);
            garden(-9.4, -6.6, 7.4, 7.6, 0);
            orchard(11.5, 9.6, 1);
            orchard(11.8, -10.6, 2);
            if (r() < 0.6) tree(-12.8, 4, between(2.8, 3.6), between(8, 10), [92, 110, 52]);
            dung(4.4, 0.6, 0.8);
            if (r() < 0.5) well(-2.4, -2.2);
            if (r() < 0.6) oven(-1.8, -10.5);
            if (r() < 0.5) hives(-12, 12, 3);
            if (r() < 0.5) cart(2.6, -5, 1.2);
            if (r() < 0.7) beast(7.4, 11, r() * 6, 1.8, [120, 78, 52]);
            beast(4, -9.5, r() * 6, 1.1, [198, 152, 126], 0.16);
            hens(0, -5.5, 6);
        },
        K() {
            house(1, 3.4, 10.5, 5.8, 0, 1.8, 5.6, 0.6, { doors: [[1, -1, 1.1, 1.8]] });
            if (t.f)
                plot([
                    [0, -8.5],
                    [-10, -8.5],
                    [-10, 8.4],
                    [10, 8.4],
                    [10, -8.5],
                    [4, -8.5],
                ]);
            garden(-5.2, -4, 6, 5.4, 0);
            orchard(7.6, -4.6, Math.floor(r() * 6));
            if (r() < 0.5) shrub(-8.6, 6.8);
            dung(8, 3.2, 0.5);
            hens(2.5, -3.6, 4);
            if (r() < 0.5) beast(5, -7, r() * 6, 0.8, [226, 220, 204]);
        },
    };
    const kinds = {
        farm: () => farms[t.r](),
        fence: () => fence(t.p.map(([u, v]) => [t.x + u, t.y + v])),
        priest() {
            house(-4, 0, 12, 6.4, 0, 2.2, 6.4, 0.5, { doors: [[1, -1, 1.1, 1.9]] });
            garden(9.5, -0.5, 7, 6.6, 0);
            orchard(4.6, 5, 1);
        },
        church() {
            const slate = [112, 112, 116],
                lead = { stone: true, roof: slate };
            house(0, 0, 12, 13.6, 0, 3.8, 6.9, 0, lead);
            house(0, 0, 12, 6.4, 0, 7.4, 10.6, 0, lead);
            house(-8.8, 0, 5.8, 5.8, 0, 15.5, 20.5, 1, lead);
            const [cx, cy] = P(0, 0),
                z = ground(cx, cy);
            for (const [v, R, h, q] of [
                [0, 2.9, 5.2, 7.4],
                [5.2, 1.6, 3.2, 4.6],
                [-5.2, 1.6, 3.2, 4.6],
            ]) {
                const [x, y] = P(6, v);
                for (let i = 0; i < 5; i++)
                    box(base, x, y, z - 2, 2 * R * 0.97, 0.66 * R, h + 2, t.a + (i * Math.PI) / 5, STONE);
                base.ball.add(x, y, z + h, R * 1.05, R * 1.05, q - h, rgb(slate));
            }
            for (let i = 0; i < 74; i++) {
                const f = (i / 74) * 6.283;
                if (Math.abs(f - 4.5) < 0.09) continue;
                const R = 22.5 * (1 + 0.03 * Math.sin(3 * f)),
                    x = t.x + R * Math.cos(f),
                    y = t.y + R * Math.sin(f);
                box(base, x, y, ground(x, y) - 0.5, 0.6, 2.05, between(1.5, 1.8), f, STONE);
            }
            for (let i = 0; i < 60; i++) {
                const f = r() * 6.283,
                    R = between(11, 20);
                if (Math.abs(f - 4.5) < 0.25) continue;
                const x = t.x + R * Math.cos(f),
                    y = t.y + R * Math.sin(f);
                detail.ball.add(
                    x,
                    y,
                    ground(x, y),
                    0.95,
                    0.42,
                    between(0.12, 0.3),
                    vary([118, 124, 72], 0.12),
                    t.a + between(-0.2, 0.2)
                );
            }
            k = 1;
            tree(-9, 15, 4.2, 12, [80, 102, 46]);
            tree(13, 13.5, 3.8, 11, [88, 108, 50]);
        },
        chapel() {
            const lead = { stone: true, roof: [122, 118, 112] };
            house(0, 0, 13, 7, 0, 5.4, 9.4, 0, lead);
            house(8.4, 0, 5, 5.2, 0, 4.4, 7.2, 0, lead);
            if (t.t === 'S') house(-8.8, 0, 5.4, 5.4, 0, 12, 17, 1, lead);
            for (let i = 0; i < 60; i++) {
                const f = (i / 60) * 6.283;
                if (Math.abs(f - 4.6) < 0.1) continue;
                const x = t.x + 18 * Math.cos(f),
                    y = t.y + 16 * Math.sin(f);
                box(base, x, y, ground(x, y) - 0.5, 0.6, 1.9, 1.7, f, STONE);
            }
            tree(-6, 11.5, 3.6, 10, [86, 106, 48]);
        },
        keep() {
            house(-4, 3, 9.6, 9.6, 0, 14, 19, 1, { stone: true, roof: [122, 112, 104] });
            house(6.5, -4, 10, 6, 0.1, 2.4, 6.4, 0.5, {});
            plot([
                [-3, -16],
                [-13, -12],
                [-16, 0],
                [-12, 13],
                [0, 16],
                [12, 13],
                [16, 0],
                [12, -13],
                [1, -16],
            ]);
        },
        manor() {
            house(8, 15, 22, 9, 0, 2.6, 8.4, 0.5, {
                doors: [
                    [-2, -1, 2.4, 2.2],
                    [5, -1, 1.1, 1.9],
                ],
            });
            house(17.5, -5, 22, 8, Math.PI / 2, 2.4, 7.2, 0.5, { doors: [[0, 1, 3, 2.3]] });
            house(2, -17.5, 13, 6.5, 0, 2.2, 6, 0.5, { doors: [[0, 1, 2, 2]] });
            house(-17, -15.5, 7.8, 7.8, 0, 7, 11, 1, { stone: true, roof: [150, 128, 104] });
            plot([
                [-11.5, 23],
                [-24, 23],
                [-24, -23],
                [24, -23],
                [24, 23],
                [-6.5, 23],
            ]);
            onGround(base, -9, 26, 3.6, 9, 0.35, 0, [126, 102, 74], 0.1);
            garden(-17, 4, 8, 12, 0);
            dung(9, -2);
            well(-3, 2);
            cart(1, -9, 0.9);
            cart(6, -10.5, 0.4);
            oven(-9, -18);
            [
                [-21, 17],
                [-16, 18],
                [-21, 13.5],
            ].forEach(([u, v], i) => orchard(u, v, i));
            tree(-6, 14, 4.4, 13, [82, 104, 46]);
            hens(2, 4, 9);
            geese(-9, 6, 5);
            beast(-4, -6, 2, 1.9, [140, 86, 54]);
            beast(9, 5, 4, 1.9, [82, 62, 50]);
        },
    };
    kinds[t.k]();
}
