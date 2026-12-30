// Ground of one piece: use of the land, fields, ways, water, yards, and where trees stand.
// Knows nothing of three.js, so it runs in a worker while the map moves.
export const random = seed => {
    let s = (seed * 2654435761) >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};
const lin = v => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
export const rgb = c => [lin(c[0]), lin(c[1]), lin(c[2])];

const hash = (x, y, s) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, y, s) => {
    const i = Math.floor(x),
        j = Math.floor(y);
    let a = x - i,
        b = y - j;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    return (
        (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) +
        (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b
    );
};

export const RGB = [
    [86, 98, 48],
    [160, 146, 92],
    [104, 120, 62],
    [122, 126, 72],
]; // wood, arable, meadow, pasture
/** The same thing as paint on the ground, in metres. */
export function paint(g, t, blobs) {
    const m = t.m ?? 1;
    const r = random(t.id * 31 + 5),
        spot = (u, v, R, c, o) => blobs(u, v, R, c, o);
    g.save();
    g.translate(t.x, t.y);
    g.rotate(t.a);
    g.scale(m, 1);
    const earth = (u, v, a, b, n) => {
        for (let i = 0; i < n; i++) {
            const q = Math.sqrt(r()),
                f = r() * 6.283;
            spot(
                u + a * q * Math.cos(f),
                v + b * q * Math.sin(f),
                1.2 + r() * 1.8,
                i % 3 ? '156,134,106' : '134,112,86',
                0.42
            );
        }
    };
    const way = (u, v, p, q) => {
        const n = Math.ceil(Math.hypot(p - u, q - v) / 0.6);
        for (let i = 0; i <= n; i++)
            spot(u + ((p - u) * i) / n + (r() - 0.5) * 0.5, v + ((q - v) * i) / n, 0.9 + r() * 0.6, '156,134,104', 0.5);
    };
    const grass = (w, h) => {
        for (let i = 0; i < 46; i++) {
            const f = (i / 46) * 6.283,
                c = Math.cos(f),
                s = Math.sin(f),
                q = 1 / Math.max(Math.abs(c) / w, Math.abs(s) / h);
            for (const e of [0.45, 0.85]) spot(c * q * e, s * q * e, Math.min(w, h) * 0.42, '113,124,66', 0.75);
        }
    };
    const beds = (u, v, w, h, f = 0) => {
        g.save();
        g.translate(u, v);
        g.rotate(f);
        g.fillStyle = 'rgb(104,82,62)';
        g.fillRect(-w / 2, -h / 2, w, h);
        const n = Math.floor(w / 1.5);
        g.fillStyle = 'rgb(126,100,76)';
        for (let i = 0; i < n; i++) g.fillRect((i - (n - 1) / 2) * 1.5 - 0.5, -h / 2 + 0.2, 1, h - 0.4);
        g.restore();
    };
    const kinds = {
        farm: () =>
            ({
                G() {
                    g.scale(0.92, 0.92);
                    grass(30, 25);
                    earth(-1, 1.6, 10, 6.4, 170);
                    way(4, -22, 4, -4);
                    beds(-17, -7, 9, 10.8, 0.12);
                },
                B() {
                    grass(18, 16);
                    earth(1, -0.4, 7, 5, 90);
                    way(3, -14.5, 2, -3);
                    beds(-9.4, -6.6, 7.4, 7.8);
                },
                K() {
                    grass(12.5, 11);
                    earth(2, -2.4, 4.6, 2.8, 40);
                    way(2, -9.5, 2, -2);
                    beds(-5.2, -4, 6, 5.6);
                },
            })[t.r](),
        fence() {},
        priest() {
            grass(14, 9);
            earth(-3, -5, 5, 1.8, 26);
            beds(9.5, -0.5, 7, 6.8);
        },
        church() {
            grass(23, 23);
            g.rotate(-t.a);
            way(-4.8, -23.5, -7, -9);
        },
        chapel() {
            grass(18, 17);
            way(0, -17, 0, -5);
        },
        keep() {
            g.fillStyle = 'rgb(74,90,88)';
            g.beginPath();
            g.ellipse(0, 0, 24, 23, 0, 0, 7);
            g.fill();
            g.fillStyle = 'rgb(113,124,66)';
            g.beginPath();
            g.ellipse(0, 0, 18, 18, 0, 0, 7);
            g.fill();
            earth(0, 0, 9, 9, 90);
            g.fillStyle = 'rgb(140,116,84)';
            g.fillRect(-2.4, -25, 3.4, 9);
        },
        manor() {
            g.fillStyle = 'rgb(94,108,58)';
            g.fillRect(-32, -31, 64, 62);
            g.fillStyle = 'rgb(74,92,92)';
            g.fillRect(-30, -29, 60, 58);
            g.fillStyle = 'rgb(113,124,66)';
            g.fillRect(-25, -24, 50, 48);
            earth(2, -1, 13, 11, 240);
            way(-9, 30, -4, 6);
            beds(-17, 4, 8, 12.2);
        },
    };
    kinds[t.k]();
    g.restore();
}
export const RADIUS = { G: 29, B: 20, K: 14, church: 25, chapel: 20, keep: 26, manor: 42, priest: 14 };

export const SIZE = 256;
const M = 128,
    SHARP = 1024;
const canvas = (w, h = w) =>
    typeof OffscreenCanvas === 'undefined'
        ? Object.assign(document.createElement('canvas'), { width: w, height: h })
        : new OffscreenCanvas(w, h);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const line = (g, p) => {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
};
const bilinear = (a, cols, u, v) => {
    const i = Math.floor(u),
        j = Math.floor(v),
        p = u - i,
        q = v - j,
        k = j * cols + i;
    return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + cols] * (1 - p) + a[k + cols + 1] * p) * q;
};
/** t.up: how much the terrain is raised */
/** Height inside a tile with 16 m between points and two points of margin */
export const height = (t, x, y) =>
    (t.lo / 10 + bilinear(t.h, 69, clamp((x - t.x) / 16 + 2, 0, 67.99), clamp((y - t.y) / 16 + 2, 0, 67.99)) / 10) *
    (t.up ?? 1);
let sg, bg, tg, small, stripC;

export function makeGround(t, x, y, PX, trees) {
    if (!sg) {
        small = canvas(M);
        sg = small.getContext('2d', { willReadFrequently: true });
        bg = canvas(M).getContext('2d', { willReadFrequently: true });
        stripC = canvas(SHARP);
        tg = stripC.getContext('2d');
    }
    const W = [0, 0, 0, 0];
    // Use of the land, with ragged edges
    const wood = new Uint8Array(M * M),
        base = sg.createImageData(M, M),
        arable = sg.createImageData(M, M);
    for (let j = 0; j < M; j++)
        for (let i = 0; i < M; i++) {
            const X = x + (i + 0.5) * 2,
                Y = y + SIZE - (j + 0.5) * 2,
                n = noise(X / 21, Y / 21, 1),
                n2 = noise(X / 6, Y / 6, 2),
                n3 = noise(X / 70, Y / 70, 3);
            const u = (X + (n - 0.5) * 26 - t.x) / 32 + 1.5,
                v = (Y + (n2 - 0.5) * 9 + (n3 - 0.5) * 20 - t.y) / 32 + 1.5,
                a = Math.floor(u),
                b = Math.floor(v),
                p = u - a,
                q = v - b;
            W.fill(0);
            for (const [e, f, w] of [
                [0, 0, (1 - p) * (1 - q)],
                [1, 0, p * (1 - q)],
                [0, 1, (1 - p) * q],
                [1, 1, p * q],
            ])
                W[t.u.charCodeAt(clamp(b + f, 0, 35) * 36 + clamp(a + e, 0, 35)) - 48] += w;
            const k = W.indexOf(Math.max(...W)),
                o = (j * M + i) * 4,
                C = RGB[k],
                f = 0.86 + 0.2 * n + 0.16 * n2,
                dry = k === 0 ? 0 : Math.max(0, n3 - 0.45) * 40;
            wood[j * M + i] = k === 0 ? 1 : k === 3 ? 2 : k === 2 ? 3 : 0;
            base.data[o] = C[0] * f + dry;
            base.data[o + 1] = C[1] * f + dry * 0.7;
            base.data[o + 2] = C[2] * f + dry * 0.4;
            base.data[o + 3] = 255;
            arable.data[o + 3] = k === 1 ? 255 : 0;
        }
    const cv = canvas(PX),
        g = cv.getContext('2d'),
        k = PX / SIZE;
    sg.putImageData(base, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(small, 0, 0, PX, PX);
    const world2 = q => q.setTransform(k, 0, 0, -k, -x * k, (y + SIZE) * k);
    // Strips: blocks of long narrow fields, three crops
    tg.setTransform(1, 0, 0, 1, 0, 0);
    tg.globalCompositeOperation = 'source-over';
    tg.clearRect(0, 0, SHARP, SHARP);
    world2(tg);
    const B = 150,
        ca = Math.cos(0.42),
        sa = Math.sin(0.42),
        mx = x + 128,
        my = y + 128,
        cu = mx * ca + my * sa,
        cv2 = -mx * sa + my * ca,
        R = 185;
    tg.rotate(0.42);
    for (let i = Math.floor((cu - R) / B); i <= (cu + R) / B; i++)
        for (let j = Math.floor((cv2 - R) / B); j <= (cv2 + R) / B; j++) {
            const turn = hash(i, j, 21) < 0.5,
                crop = Math.floor(hash(Math.floor(i / 3), Math.floor(j / 3), 22) * 3);
            let q = 0,
                s = 0;
            while (q < B) {
                const w = Math.min(B - q, 7 + 5 * hash(i * 97 + s, j, 23)),
                    v = hash(i * 89 + s, j, 24),
                    kind = hash(i * 83 + s, j, 25) < 0.1 ? (crop + 1) % 3 : crop;
                const C = [
                        [196, 176, 118],
                        [170, 156, 100],
                        [128, 124, 74],
                    ][kind],
                    f = 0.88 + 0.2 * v;
                tg.fillStyle = `rgb(${C.map(e => (e * f) | 0)})`;
                const p = turn ? [i * B, j * B + q, B, w] : [i * B + q, j * B, w, B];
                tg.fillRect(...p);
                tg.fillStyle = 'rgba(92,98,50,.55)';
                turn ? tg.fillRect(i * B, j * B + q, B, 0.7) : tg.fillRect(i * B + q, j * B, 0.7, B);
                q += w;
                s++;
            }
            tg.strokeStyle = 'rgba(108,116,62,.8)';
            tg.lineWidth = 2.4;
            tg.strokeRect(i * B, j * B, B, B);
        }
    sg.putImageData(arable, 0, 0);
    tg.setTransform(1, 0, 0, 1, 0, 0);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(small, 0, 0, PX, PX);
    if (PX < SHARP) tg.clearRect(PX, 0, SHARP, SHARP);
    g.globalAlpha = 0.9;
    g.drawImage(stripC, 0, 0);
    g.globalAlpha = 1;
    world2(g);
    g.lineCap = g.lineJoin = 'round';
    const spot = (u, v, r, col, o) => {
        const f = g.createRadialGradient(u, v, 0, u, v, r);
        f.addColorStop(0, `rgba(${col},${o})`);
        f.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = f;
        g.fillRect(u - r, v - r, 2 * r, 2 * r);
    };
    for (const [w, p] of t.w) {
        for (const [a, col] of [
            [9, 'rgba(82,98,48,.28)'],
            [5, 'rgba(82,98,48,.45)'],
            [1.4, 'rgba(116,104,74,.8)'],
            [0, 'rgb(84,112,122)'],
            [-w * 0.5, 'rgba(120,150,156,.5)'],
        ]) {
            g.lineWidth = Math.max(0.6, w + a);
            g.strokeStyle = col;
            line(g, p);
        }
    }
    const near = t.t.filter(q => q.x > x - 48 && q.x < x + SIZE + 48 && q.y > y - 48 && q.y < y + SIZE + 48);
    for (const [w, p] of t.r) {
        for (const [f, o] of [
            [1.7, 0.16],
            [1.35, 0.28],
            [1, 0.5],
            [0.7, 0.5],
        ]) {
            g.lineWidth = w * f;
            g.strokeStyle = `rgba(160,138,108,${o})`;
            line(g, p);
        }
    }
    for (const q of near) paint(g, q, spot);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!trees) return { cv };
    // What no tree may stand on
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.fillStyle = '#000';
    bg.fillRect(0, 0, M, M);
    bg.setTransform(0.5, 0, 0, -0.5, -x / 2, (y + SIZE) / 2);
    bg.lineCap = 'round';
    bg.strokeStyle = bg.fillStyle = '#fff';
    for (const [w, p] of t.w) {
        bg.lineWidth = w + 5;
        line(bg, p);
    }
    for (const [w, p] of t.r) {
        bg.lineWidth = w + 7;
        line(bg, p);
    }
    for (const q of near) {
        const r = RADIUS[q.r ?? q.k];
        if (r) {
            bg.beginPath();
            bg.arc(q.x, q.y, r + 3, 0, 7);
            bg.fill();
        }
    }
    if (Math.hypot(x + 128, y + 128) < 420) {
        bg.beginPath();
        bg.arc(-10, -10, 150, 0, 7);
        bg.fill();
    }
    const block = bg.getImageData(0, 0, M, M).data;

    const rows = [],
        colors = [];
    // Trees stand on a grid fixed in the world, so every visit shows the same ones
    const S = 6.6;
    for (let j = Math.ceil(y / S); j * S < y + SIZE; j++)
        for (let i = Math.ceil(x / S); i * S < x + SIZE; i++) {
            const X = i * S + (hash(i, j, 31) - 0.5) * 4.4,
                Y = j * S + (hash(i, j, 32) - 0.5) * 4.4,
                a = Math.floor((X - x) / 2),
                b = Math.floor((y + SIZE - Y) / 2);
            if (a < 0 || b < 0 || a >= M || b >= M || block[(b * M + a) * 4] > 90) continue;
            const k = wood[b * M + a],
                r = hash(i, j, 33),
                p = hash(i, j, 34),
                g = noise(X / 60, Y / 60, 35);
            if (
                k === 1
                    ? r > 0.93
                    : r > (k === 2 ? (g > 0.62 ? 0.22 : 0.012) : k === 3 ? (g > 0.7 ? 0.12 : 0.006) : 0.0015)
            )
                continue;
            const R = k === 1 ? 3.3 + 2.2 * p : 1.6 + 2.8 * p,
                H = k === 1 ? 11 + 8 * p + 5 * g : R * 2.1;
            rows.push([
                X,
                Y,
                height(t, X, Y) + H - R * 1.05,
                R,
                R * (k === 1 ? 1.25 : 1),
                hash(i, j, 36) * 0.5,
                hash(i, j, 37) * 6.28,
            ]);
            const f = 0.8 + 0.4 * hash(i, j, 38),
                C = g > 0.55 ? [92, 110, 48] : g > 0.4 ? [80, 102, 46] : [104, 114, 54];
            colors.push(...rgb(C).map(v => v * f));
        }
    // One 4 x 4 matrix per tree: turned by b, tilted by a, scaled
    const m = new Float32Array(rows.length * 16);
    rows.forEach(([X, Y, z, R, Rz, a, b], i) => {
        const ca = Math.cos(a),
            sa = Math.sin(a),
            cb = Math.cos(b),
            sb = Math.sin(b);
        m.set(
            [
                cb * R,
                sa * sb * R,
                -ca * sb * R,
                0,
                0,
                ca * Rz,
                sa * Rz,
                0,
                sb * R,
                -sa * cb * R,
                ca * cb * R,
                0,
                X,
                z,
                -Y,
                1,
            ],
            i * 16
        );
    });
    return { cv, m, c: new Float32Array(colors) };
}
