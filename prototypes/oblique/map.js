// Oblique map that loads while you move. Data tiles of 1024 m, drawn pieces of 256 m.
const $ = id => document.getElementById(id);
const main = async () => {
    const T = await import('three');
    const { MapControls } =
        await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/MapControls.js');
    const { Batch, build } = await import('./blocks.js');
    const { random, rgb, RGB, makeGround, height: fine } = await import('./ground.js');
    const json = async f => {
        const r = await fetch(f);
        if (!r.ok) throw new Error(f + ' ' + r.status);
        return r.json();
    };
    const world = await json('data/world.json');

    const TILE = 1024,
        SIZE = 256,
        X0 = world.x0,
        Y0 = world.y0;
    const LAND = { x0: -4608, y0: -4352, x1: 768, y1: 1792 }; // known land
    const MOVE = { x0: -4300, y0: -4050, x1: 420, y1: 1480 }; // where the middle of the view may go
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    // ---------- Scene
    const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, alpha: true });
    const FULL = Math.min(devicePixelRatio, 2);
    let ratio = FULL,
        moving = FULL; // sharpness now, and while moving
    renderer.setPixelRatio(FULL);
    const sharp = q => {
        if (q !== ratio) {
            ratio = q;
            renderer.setPixelRatio(q);
        }
    };
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = matchMedia('(pointer:coarse)').matches ? T.PCFShadowMap : T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(35, 1, 2, 4000);
    scene.add(new T.HemisphereLight(0xdfe8f5, 0x6f6a4a, 1.5));
    const sun = new T.DirectionalLight(0xfff0d8, 3.1),
        SUN = new T.Vector3(0.3, 0.725, 0.62);
    sun.castShadow = true;
    const touch = matchMedia('(pointer:coarse)').matches;
    sun.shadow.mapSize.setScalar(touch ? 2048 : 4096);
    scene.add(sun, sun.target);

    const canvas = (w, h = w) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
    };
    const texture = (c, color = true) => {
        const t = new T.CanvasTexture(c);
        if (color) t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
    };
    const thatch = (() => {
        const c = canvas(512),
            h = c.getContext('2d'),
            r = random(5);
        h.fillStyle = '#d8d8d8';
        h.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 5200; i++) {
            h.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(40,30,20,.13)';
            h.fillRect(r() * 512, r() * 540 - 28, 2, 16 + 44 * r());
        }
        for (let i = 0; i < 4; i++) {
            h.fillStyle = 'rgba(40,30,20,.16)';
            h.fillRect(0, i * 128, 512, 7);
        }
        const t = texture(c);
        t.wrapS = t.wrapT = T.RepeatWrapping;
        return t;
    })();
    const grain = (() => {
        const c = canvas(256),
            g = c.getContext('2d'),
            r = random(9);
        g.fillStyle = 'rgb(128,128,128)';
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 2600; i++) {
            g.fillStyle = i % 2 ? 'rgba(60,60,60,.22)' : 'rgba(205,205,190,.22)';
            const q = 1 + r() * 5;
            g.fillRect(r() * 250, r() * 250, q, q);
        }
        const t = texture(c, false);
        t.wrapS = t.wrapT = T.RepeatWrapping;
        return t;
    })();
    const MAT = {
        box: new T.MeshLambertMaterial(),
        ball: new T.MeshLambertMaterial(),
        blob: new T.MeshLambertMaterial({ flatShading: true }),
        roof: new T.MeshLambertMaterial({ map: thatch, vertexColors: true }),
        coarse: new T.MeshLambertMaterial({ vertexColors: true }),
    };
    const ico = d => {
        const g = new T.IcosahedronGeometry(1, d),
            p = g.attributes.position,
            v = new T.Vector3();
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i);
            v.multiplyScalar(1 + 0.1 * Math.sin(v.x * 7 + 1) * Math.cos(v.y * 6) + 0.08 * Math.sin(v.z * 9));
            p.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
        return g;
    };
    const GEO = {
        box: new T.BoxGeometry(1, 1, 1),
        ball: new T.SphereGeometry(1, 10, 7),
        blob: ico(2),
        wood: ico(1),
        woodFar: ico(0),
        dot: new T.OctahedronGeometry(1.08, 0),
    };

    // ---------- Heights: rough everywhere, fine where a tile is loaded
    const tiles = new Map();
    const tileKey = (x, y) => `${Math.floor((x - X0) / TILE)}-${Math.floor((y - Y0) / TILE)}`;
    const bilinear = (a, cols, u, v) => {
        const i = Math.floor(u),
            j = Math.floor(v),
            p = u - i,
            q = v - j,
            k = j * cols + i;
        return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + cols] * (1 - p) + a[k + cols + 1] * p) * q;
    };
    let up = 2,
        relief = true; // terrain twice as high, with lines and stronger slopes
    const rough = (x, y) =>
        (up *
            bilinear(
                world.h,
                world.cols,
                clamp((x - world.cx) / 64, 0, world.cols - 1.001),
                clamp((y - world.cy) / 64, 0, world.rows - 1.001)
            )) /
        10;
    const height = (x, y) => {
        const t = tiles.get(tileKey(x, y));
        return t?.h ? fine(t, x, y) : rough(x, y);
    };

    function needTile(key) {
        let t = tiles.get(key);
        if (!t) {
            const [i, j] = key.split('-').map(Number);
            t = { x: X0 + i * TILE, y: Y0 + j * TILE, up };
            t.ready = json(`data/${key}.json`)
                .then(d => {
                    Object.assign(t, d);
                    send(key, t);
                    wake();
                })
                .catch(e => {
                    console.error(e);
                    setTimeout(() => tiles.delete(key), 3000);
                });
            tiles.set(key, t);
        }
        return t;
    }

    // Rough ground, hidden piece by piece once the fine one stands
    const coarse = (() => {
        const { cols, rows, cx, cy } = world,
            pos = [],
            col = [];
        for (let j = 0; j < rows; j++)
            for (let i = 0; i < cols; i++) {
                pos.push(cx + i * 64, (up * world.h[j * cols + i]) / 10, -(cy + j * 64));
                col.push(...rgb(RGB[world.u[j * cols + i]]));
            }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        const fill = () => {
            const ix = [];
            for (let j = 0; j < rows - 1; j++)
                for (let i = 0; i < cols - 1; i++) {
                    if (
                        chunks.get(`${Math.floor((cx + i * 64 - X0) / SIZE)}|${Math.floor((cy + j * 64 - Y0) / SIZE)}`)
                            ?.ground
                    )
                        continue;
                    const a = j * cols + i;
                    ix.push(a, a + 1, a + cols + 1, a, a + cols + 1, a + cols);
                }
            g.setIndex(ix);
        };
        const all = [];
        for (let j = 0; j < rows - 1; j++)
            for (let i = 0; i < cols - 1; i++) {
                const a = j * cols + i;
                all.push(a, a + 1, a + cols + 1, a, a + cols + 1, a + cols);
            }
        g.setIndex(all);
        g.computeVertexNormals();
        const m = new T.Mesh(g, MAT.coarse);
        m.frustumCulled = false;
        scene.add(m);
        const raise = () => {
            const p = g.attributes.position;
            for (let i = 0; i < p.count; i++) p.setY(i, (up * world.h[i]) / 10);
            p.needsUpdate = true;
            g.setIndex(all);
            g.computeVertexNormals();
        };
        return { fill, raise };
    })();

    // ---------- One piece of 256 m. A worker paints it, so moving never waits for it
    const chunks = new Map(),
        SHARP = 1024,
        SOFT = 512,
        times = {};
    const timed = (k, fn) => {
        const a = performance.now();
        fn();
        (times[k] ??= []).push(performance.now() - a);
    };
    const open = new Map();
    let worker = null,
        nextId = 1;
    if (typeof OffscreenCanvas !== 'undefined')
        try {
            const w = new Worker('worker.js', { type: 'module' });
            w.onerror = e => {
                console.warn('worker', e.message);
                worker = null;
                for (const f of open.values()) f({ error: 'worker' });
                open.clear();
            };
            w.onmessage = ({ data: d }) => {
                if (d.ready) {
                    worker = w;
                    for (const [k, t] of tiles) if (t.h) send(k, t);
                    wake();
                    return;
                }
                const f = open.get(d.id);
                open.delete(d.id);
                f?.(d);
            };
            setTimeout(() => {
                late = true;
                wake();
            }, 2500);
        } catch (e) {
            console.warn(e);
        }
    let late = !worker && typeof OffscreenCanvas === 'undefined';
    const send = (key, t) =>
        worker?.postMessage({
            key,
            tile: { lo: t.lo, h: t.h, u: t.u, w: t.w, r: t.r, t: t.t, x: t.x, y: t.y, up: t.up },
        });

    /** Asks for the ground. The answer waits in c.fresh until a frame has time for it. */
    function askGround(c, px) {
        if (c.asked) return;
        const trees = !c.ground;
        if (worker) {
            c.asked = true;
            const id = nextId++;
            open.set(id, d => {
                c.asked = false;
                if (d.error) {
                    console.warn(d.error);
                    if (d.error !== 'worker') c.broken = true;
                } else c.fresh = { px, ...d };
                wake();
            });
            worker.postMessage({ id, key: c.key, x: c.x, y: c.y, px, trees });
        } else if (late) {
            const { cv, m, c: col } = makeGround(c.tile, c.x, c.y, px, trees);
            c.fresh = { px, image: cv, m, c: col };
        }
    }
    const MESH = (() => {
        const N = 33,
            uv = [],
            ix = [];
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) uv.push(i / 32, 1 - j / 32);
        for (let j = 0; j < 32; j++)
            for (let i = 0; i < 32; i++) {
                const a = j * N + i;
                ix.push(a, a + 1, a + N + 1, a, a + N + 1, a + N);
            }
        return { uv, ix };
    })();
    function layGround(c) {
        const { x, y, tile: t, fresh: f } = c;
        c.fresh = null;
        c.px = f.px;
        const map = texture(f.image);
        map.flipY = false;
        map.onUpdate = () => {
            f.image.close?.();
            map.onUpdate = null;
        };
        if (c.ground) {
            c.ground.material.map.dispose();
            c.ground.material.map = map;
            return;
        }
        c.trees = { m: f.m, c: f.c };
        // Mesh with a skirt against gaps
        const N = 33,
            pos = [],
            nor = [],
            uv = [...MESH.uv],
            ix = [...MESH.ix],
            st = SIZE / 32;
        const vert = (i, j, d) => {
            const X = x + i * st,
                Y = y + j * st,
                z = fine(t, X, Y),
                a = fine(t, X - 8, Y) - fine(t, X + 8, Y),
                b = fine(t, X, Y - 8) - fine(t, X, Y + 8),
                n = relief ? 1.5 : 1,
                l = Math.hypot(n * a, 16, n * b);
            pos.push(X, z - d, -Y);
            nor.push((n * a) / l, 16 / l, (-n * b) / l);
        };
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) vert(i, j, 0);
        for (const e of [i => [i, 0], i => [32, i], i => [32 - i, 32], i => [0, 32 - i]])
            for (let i = 0; i < 32; i++) {
                const n = pos.length / 3;
                for (const [q, d] of [
                    [i, 0],
                    [i + 1, 0],
                    [i, 25],
                    [i + 1, 25],
                ]) {
                    const [a, b] = e(q);
                    vert(a, b, d);
                    uv.push(a / 32, 1 - b / 32);
                }
                ix.push(n, n + 2, n + 3, n, n + 3, n + 1);
            }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(ix);
        const mat = new T.MeshLambertMaterial({ map });
        mat.onBeforeCompile = s => {
            s.uniforms.grain = { value: grain };
            reliefShader(s);
            s.fragmentShader =
                'uniform sampler2D grain;\n' +
                s.fragmentShader.replace('GRAIN', 'diffuseColor.rgb *= .25 + 1.5 * texture2D(grain, vMapUv * 24.).r;');
        };
        mat.customProgramCacheKey = () => 'ground';
        c.ground = new T.Mesh(geo, mat);
        c.ground.receiveShadow = true;
        c.group.add(c.ground);
        coarse.fill();
    }

    // Height lines every 5 m, a strong one every 25 m. They count real metres, also when the terrain is raised
    const UP = { value: 2 },
        LINES = { value: 1 },
        FAR = { value: 1 },
        SHADE = { value: 1 };
    const SHADE_TOP = 0.4,
        SHADE_OBLIQUE = 1; // how strongly slopes are shaded, seen from above and obliquely
    function reliefShader(s) {
        Object.assign(s.uniforms, { up: UP, lines: LINES, farAway: FAR, shade: SHADE });
        s.vertexShader =
            'varying float vH; varying vec3 vN; uniform float up;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\nvH = position.y / up; vN = normal;'
            );
        s.fragmentShader =
            `varying float vH; varying vec3 vN; uniform float lines, farAway, shade;
float mark(float step, float px) { float q = vH / step, d = abs(fract(q - .5) - .5) / max(fwidth(q), 1e-5); return 1. - smoothstep(px - .5, px + .7, d); }
` +
            s.fragmentShader.replace(
                '#include <map_fragment>',
                `#include <map_fragment>
GRAIN
float slope = dot(normalize(vN).xz, vec2(.44, .9));
diffuseColor.rgb *= mix(1., clamp(1. + .04 * shade + shade * slope, .5, 1.4), lines);
float strong = mark(25., .9) * .75, thin = mark(5., .45) * .5 * farAway * (1. - smoothstep(.3, .8, fwidth(vH / 5.)));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02, .035, .09), lines * max(strong, thin));`
            );
    }
    const instanced = (geo, mat, bag, shadow = true) => {
        const n = bag.m.length / 16;
        if (!n) return null;
        const mesh = new T.InstancedMesh(geo, mat, n);
        mesh.instanceMatrix.array.set(bag.m);
        mesh.instanceColor = new T.InstancedBufferAttribute(Float32Array.from(bag.c), 3);
        mesh.castShadow = shadow;
        mesh.receiveShadow = true;
        return mesh;
    };
    function group(b, shadow) {
        const g = new T.Group();
        for (const k of ['box', 'blob', 'ball']) {
            const m = instanced(GEO[k], MAT[k], b[k], shadow);
            if (m) g.add(m);
        }
        if (b.roof.pos.length) {
            const q = new T.BufferGeometry();
            for (const [n, a, s] of [
                ['position', 'pos', 3],
                ['normal', 'nor', 3],
                ['uv', 'uv', 2],
                ['color', 'col', 3],
            ])
                q.setAttribute(n, new T.Float32BufferAttribute(b.roof[a], s));
            const m = new T.Mesh(q, MAT.roof);
            m.castShadow = m.receiveShadow = true;
            g.add(m);
        }
        return g;
    }
    const mine = c => c.tile.t.filter(q => q.x >= c.x && q.x < c.x + SIZE && q.y >= c.y && q.y < c.y + SIZE);

    function makeThings(c) {
        const base = new Batch(),
            far = new Batch(),
            none = new Batch();
        const list = mine(c);
        for (const t of list) build(t, height, base, far, none);
        c.base = group(base, true);
        c.far = group(far, true);
        c.woods = c.trees.m.length ? instanced(GEO.woodFar, MAT.blob, c.trees) : null;
        c.trees = null;
        c.group.add(c.base, c.far);
        if (c.woods) c.group.add(c.woods);
        c.hasDetail = list.length > 0;
        c.done = true;
    }
    function makeDetail(c) {
        const none = new Batch(),
            detail = new Batch();
        for (const t of mine(c)) build(t, height, none, none, detail);
        c.detail = group(detail, true);
        c.group.add(c.detail);
    }
    function drop(key, c) {
        scene.remove(c.group);
        chunks.delete(key);
        c.group.traverse(o => {
            if (o.isInstancedMesh) o.dispose();
            else if (o.isMesh) {
                o.geometry.dispose();
                if (o === c.ground) {
                    o.material.map.dispose();
                    o.material.dispose();
                }
            }
        });
    }

    // ---------- Camera
    const ctl = new MapControls(camera, renderer.domElement);
    ctl.enableDamping = !calm;
    ctl.dampingFactor = 0.09;
    ctl.minDistance = 45;
    ctl.maxDistance = 1100;
    ctl.zoomToCursor = true;
    ctl.screenSpacePanning = false;
    const OBLIQUE = 0.9,
        LOWEST = 1.02,
        dist = () => camera.position.distanceTo(ctl.target);
    const setView = (x, y, d, polar, turn) => {
        const z = height(x, y);
        ctl.target.set(x, z, -y);
        camera.position.setFromSphericalCoords(d, polar, turn).add(ctl.target);
        ctl.update();
    };
    let W = 1,
        H = 1,
        names = true,
        dirty = true,
        shadowDue = true,
        flight = null;

    function fly(to) {
        // to: x, y, d, polar, turn
        const from = {
            x: ctl.target.x,
            y: -ctl.target.z,
            d: dist(),
            polar: ctl.getPolarAngle(),
            turn: ctl.getAzimuthalAngle(),
        };
        to = { ...from, ...to };
        if (calm) {
            setView(to.x, to.y, to.d, to.polar, to.turn);
            dirty = true;
            return;
        }
        const way = Math.hypot(to.x - from.x, to.y - from.y);
        flight = {
            from,
            to,
            t0: performance.now(),
            ms: clamp(500 + way * 0.5, 500, 2200),
            lift: clamp(way * 0.35, 0, 500),
        };
        dirty = true;
    }
    ctl.addEventListener('start', () => {
        flight = null;
    });
    const goTo = p =>
        fly({ x: clamp(p.x, MOVE.x0, MOVE.x1), y: clamp(p.y, MOVE.y0, MOVE.y1), d: p.kind === 'dorf' ? 330 : 150 });

    // ---------- What is needed now
    const jobs = new Map(),
        frustum = new T.Frustum(),
        pm = new T.Matrix4(),
        ball = new T.Sphere(new T.Vector3(), 0);
    let waiting = 0;
    function plan() {
        frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        const d = dist(),
            tx = ctl.target.x,
            ty = -ctl.target.z,
            reach = d * 2.6 + 300;
        jobs.clear();
        waiting = 0;
        const ask = [];
        const want = (key, name, far, fn) => jobs.set(key + name, { far, fn });
        for (
            let i = Math.floor((Math.max(LAND.x0, tx - reach) - X0) / SIZE);
            X0 + i * SIZE < Math.min(LAND.x1, tx + reach);
            i++
        )
            for (
                let j = Math.floor((Math.max(LAND.y0, ty - reach) - Y0) / SIZE);
                Y0 + j * SIZE < Math.min(LAND.y1, ty + reach);
                j++
            ) {
                const x = X0 + i * SIZE,
                    y = Y0 + j * SIZE,
                    key = `${i}|${j}`,
                    far = Math.hypot(x + 128 - tx, y + 128 - ty);
                ball.center.set(x + 128, height(x + 128, y + 128) + 10, -(y + 128));
                ball.radius = 215 + 150; // 150 m ahead of the edge
                let c = chunks.get(key);
                if (!frustum.intersectsSphere(ball)) continue;
                ball.radius = 215;
                const seen = frustum.intersectsSphere(ball),
                    prio = far + (seen ? 0 : 2000);
                const tile = needTile(tileKey(x + 1, y + 1));
                if (!c) {
                    c = { x, y, key: tileKey(x + 1, y + 1), group: new T.Group(), tile };
                    chunks.set(key, c);
                    scene.add(c.group);
                }
                c.used = performance.now();
                if (!tile.h) {
                    if (seen) waiting++;
                    continue;
                }
                if (c.fresh) {
                    want(key, 'g', prio - 100, () => layGround(c));
                    if (seen && !c.ground) waiting++;
                } else if (!c.ground) {
                    ask.push([prio, c, d < 420 && far < 420 ? SHARP : SOFT]);
                    if (seen) waiting++;
                } else if (!c.done) {
                    want(key, 't', prio + 60, () => makeThings(c));
                    if (seen) waiting++;
                } else if (c.px < SHARP && d < 420 && far < 330) ask.push([prio + 90, c, SHARP]);
                else if (c.hasDetail && !c.detail && d < 420 && far < 330)
                    want(key, 'd', prio + 120, () => makeDetail(c));
            }
        // Only a few at a time, so the queue follows the view
        ask.sort((a, b) => a[0] - b[0]);
        for (const [, c, px] of ask) {
            if (open.size >= 3) break;
            if (!c.broken) askGround(c, px);
            if (!worker) break;
        }
        for (const c of chunks.values()) {
            if (!c.done) continue;
            const far = Math.hypot(c.x + 128 - tx, c.y + 128 - ty),
                close = d < 440 && far < 380;
            if (c.detail) c.detail.visible = close;
            c.far.visible = !(c.detail && close);
            if (c.woods) {
                c.woods.geometry = d < 220 && far < 200 ? GEO.wood : d < 520 && far < 700 ? GEO.woodFar : GEO.dot;
                c.woods.castShadow = d < 700;
            }
        }
        if (chunks.size > 72)
            for (const [key, c] of [...chunks].sort((a, b) => a[1].used - b[1].used)) {
                if (chunks.size <= 60 || performance.now() - c.used < 500) break;
                drop(key, c);
            }
    }
    function work() {
        const t0 = performance.now();
        let any = false;
        while (jobs.size && performance.now() - t0 < 3) {
            let best = null;
            for (const [k, j] of jobs) if (!best || j.far < best[1].far) best = [k, j];
            jobs.delete(best[0]);
            timed(best[0].slice(-1), best[1].fn);
            any = true;
        }
        return any;
    }
    let light = '';
    function moveSun() {
        const d = dist(),
            E = 90 * 1.35 ** Math.ceil(Math.log(clamp(d * 0.95, 90, 1100) / 90) / Math.log(1.35)),
            step = E / 5,
            a = ctl.getAzimuthalAngle(),
            f = d * 0.25 * Math.sin(ctl.getPolarAngle());
        const x = Math.round((ctl.target.x - Math.sin(a) * f) / step) * step,
            z = Math.round((ctl.target.z - Math.cos(a) * f) / step) * step,
            key = `${E}|${x}|${z}`;
        if (key !== light) {
            light = key;
            const y = height(x, -z);
            sun.target.position.set(x, y, z);
            sun.position
                .copy(SUN)
                .multiplyScalar(E * 1.6 + 120)
                .add(sun.target.position);
            Object.assign(sun.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: E * 3.4 + 260 });
            sun.shadow.camera.updateProjectionMatrix();
            sun.shadow.normalBias = Math.max(0.06, E / 2400);
            shadowDue = true;
        }
    }

    // ---------- Names
    const NAMES = world.names.map(([n, kind, x, y]) => {
        const p = { n, kind, x, y },
            el = document.createElement('button');
        el.type = 'button';
        el.textContent = n;
        el.className = kind;
        el.tabIndex = -1;
        el.addEventListener('click', () => goTo(p));
        $('names').append(el);
        const o = document.createElement('option');
        o.textContent = n;
        o.value = n;
        $('ort').append(o);
        return Object.assign(p, { el, w: 0 });
    });
    $('names').setAttribute('aria-hidden', 'true'); // the list "Gehe zu" holds the same places
    let headBottom = 90;
    new ResizeObserver(() => {
        headBottom = document.querySelector('header').getBoundingClientRect().bottom;
    }).observe(document.querySelector('header'));
    function placeNames() {
        const used = [],
            v = new T.Vector3(),
            top = headBottom,
            d = dist();
        for (const n of NAMES) {
            const big = n.kind === 'dorf';
            v.set(n.x, height(n.x, n.y) + (big ? 26 : 12), -n.y).project(camera);
            n.w ||= n.el.offsetWidth;
            const x = ((v.x + 1) / 2) * W - n.w / 2,
                y = ((1 - v.y) / 2) * H - 28;
            const ok =
                names &&
                v.z < 1 &&
                (big ? d > 190 : d < 1400) &&
                x > 4 &&
                x + n.w < W - 4 &&
                y > top + 4 &&
                y < H - 100 &&
                !used.some(u => x < u[0] + u[2] + 6 && x + n.w + 6 > u[0] && Math.abs(y - u[1]) < 34);
            n.el.style.visibility = ok ? 'visible' : 'hidden';
            if (ok) {
                used.push([x, y, n.w]);
                n.el.style.transform = `translate(${x}px,${y}px)`;
            }
        }
    }

    // ---------- Controls
    $('b-schraeg').addEventListener('click', () => fly({ polar: OBLIQUE }));
    $('b-oben').addEventListener('click', () => fly({ polar: 0.002, turn: 0 }));
    $('b-relief').addEventListener('click', e => {
        const x = ctl.target.x,
            y = -ctl.target.z,
            v = [dist(), ctl.getPolarAngle(), ctl.getAzimuthalAngle()];
        relief = !relief;
        up = relief ? 2 : 1;
        UP.value = up;
        LINES.value = +relief;
        flight = null;
        e.currentTarget.setAttribute('aria-pressed', relief);
        for (const [k, t] of tiles) {
            t.up = up;
            if (t.h) send(k, t);
        }
        for (const [k, c] of [...chunks]) drop(k, c);
        jobs.clear();
        coarse.raise();
        light = '';
        setView(x, y, ...v);
        dirty = shadowDue = true;
    });
    $('b-namen').addEventListener('click', e => {
        names = !names;
        e.currentTarget.setAttribute('aria-pressed', names);
        dirty = true;
    });
    $('ort').addEventListener('change', e => {
        const p = NAMES.find(n => n.n === e.target.value);
        if (p) goTo(p);
        e.target.value = '';
    });
    $('view').addEventListener('keydown', e => {
        const d = dist(),
            a = ctl.getAzimuthalAngle(),
            v = { x: ctl.target.x, y: -ctl.target.z, d, polar: ctl.getPolarAngle(), turn: a },
            k = e.key,
            move = (u, w) => {
                v.x += (u * Math.cos(a) - w * Math.sin(a)) * d * 0.12;
                v.y += (u * -Math.sin(a) + w * Math.cos(a)) * d * 0.12;
            };
        if (e.shiftKey && k.startsWith('Arrow')) {
            if (k === 'ArrowLeft') v.turn -= 0.15;
            if (k === 'ArrowRight') v.turn += 0.15;
            if (k === 'ArrowUp') v.polar -= 0.1;
            if (k === 'ArrowDown') v.polar += 0.1;
        } else if (k === 'ArrowLeft') move(-1, 0);
        else if (k === 'ArrowRight') move(1, 0);
        else if (k === 'ArrowUp') move(0, 1);
        else if (k === 'ArrowDown') move(0, -1);
        else if (k === '+') v.d *= 0.85;
        else if (k === '-') v.d *= 1.18;
        else return;
        e.preventDefault();
        flight = null;
        setView(
            clamp(v.x, MOVE.x0, MOVE.x1),
            clamp(v.y, MOVE.y0, MOVE.y1),
            clamp(v.d, 45, 1100),
            clamp(v.polar, 0.002, LOWEST),
            v.turn
        );
        dirty = true;
    });
    new ResizeObserver(() => {
        W = innerWidth;
        H = innerHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        dirty = true;
    }).observe(document.documentElement);

    // ---------- Loop: draws only when something changes
    let lastPlan = 0,
        lastShadow = 0,
        frames = 0,
        t0 = 0,
        prev = 0,
        worst = 0,
        info = '',
        still = 0,
        lastText = 0,
        good = 0;
    const last = [];
    const seen = new T.Matrix4();
    function wake() {
        dirty = true;
    }
    function loop(t) {
        requestAnimationFrame(loop);
        if (flight) {
            const { from: a, to: b, lift } = flight,
                q = clamp((performance.now() - flight.t0) / flight.ms, 0, 1),
                s = q * q * (3 - 2 * q),
                mix = k => a[k] + (b[k] - a[k]) * s;
            setView(mix('x'), mix('y'), mix('d') + lift * Math.sin(Math.PI * q), mix('polar'), mix('turn'));
            if (q === 1) flight = null;
            dirty = true;
        }
        ctl.maxPolarAngle = LOWEST - 0.22 * clamp((dist() - 500) / 600, 0, 1);
        ctl.update();
        // Stay on the land and on the ground
        const sx = clamp(ctl.target.x, MOVE.x0, MOVE.x1) - ctl.target.x,
            sz = clamp(ctl.target.z, -MOVE.y1, -MOVE.y0) - ctl.target.z,
            sy = (height(ctl.target.x, -ctl.target.z) - ctl.target.y) * 0.25;
        if (Math.abs(sx) + Math.abs(sz) + Math.abs(sy) > 0.002) {
            ctl.target.x += sx;
            camera.position.x += sx;
            ctl.target.z += sz;
            camera.position.z += sz;
            ctl.target.y += sy;
            camera.position.y += sy;
        }
        const floor = height(camera.position.x, -camera.position.z) + 25;
        if (camera.position.y < floor) camera.position.y = floor;
        camera.updateMatrixWorld();
        FAR.value = dist() < 900 ? 1 : 0;
        SHADE.value = SHADE_TOP + (SHADE_OBLIQUE - SHADE_TOP) * clamp(ctl.getPolarAngle() / OBLIQUE, 0, 1);
        const moved = !seen.equals(camera.matrixWorld);
        if (moved) {
            seen.copy(camera.matrixWorld);
            dirty = true;
        }
        if ((dirty || waiting || jobs.size) && t - lastPlan > 120) {
            lastPlan = t;
            plan();
        }
        if (work()) {
            dirty = shadowDue = true;
            lastPlan = Math.min(lastPlan, t - 60);
        }
        if (!dirty) {
            if (still++ === 8 && (shadowDue || ratio < FULL)) {
                sharp(FULL);
                renderer.shadowMap.needsUpdate ||= shadowDue;
                shadowDue = false;
                renderer.render(scene, camera);
            }
            frames = 0;
            prev = 0;
            return;
        }
        dirty = false;
        still = 0;
        if (moved) sharp(moving);
        moveSun();
        if (shadowDue && t - lastShadow > 450) {
            renderer.shadowMap.needsUpdate = true;
            shadowDue = false;
            lastShadow = t;
        }
        renderer.render(scene, camera);
        placeNames();
        if (prev) worst = Math.max(worst, t - prev);
        prev = t;
        if (!frames++) {
            t0 = t;
            worst = 0;
        } else if (t - t0 > 700) {
            const fps = Math.round(((frames - 1) * 1000) / (t - t0));
            frames = 0;
            last.push([t, fps, Math.round(worst)]);
            while (t - last[0][0] > 12000) last.shift();
            info = `${fps} Bilder/s, zuletzt mindestens ${Math.min(...last.map(q => q[1]))}, längstes ${Math.max(...last.map(q => q[2]))} ms`;
            if (fps < 42 && moving > 1) moving = Math.max(1, moving - 0.25);
            else if (fps > 56 && moving < FULL && ++good > 6) {
                moving = Math.min(FULL, moving + 0.25);
                good = 0;
            }
        }
        if (t - lastText > 300) {
            lastText = t;
            $('stat').textContent =
                `${waiting ? 'lädt … ' : ''}Bildmitte ${Math.round(height(ctl.target.x, -ctl.target.z) / up)} m ü. NHN. ${info}`;
        }
        const top = ctl.getPolarAngle() < 0.1;
        $('b-oben').setAttribute('aria-pressed', top);
        $('b-schraeg').setAttribute('aria-pressed', !top);
    }
    await needTile(tileKey(0, 0)).ready;
    W = innerWidth;
    H = innerHeight;
    setView(-80, -40, W < H ? 760 : 620, OBLIQUE, 0.5);
    window.map = {
        goTo,
        NAMES,
        setView,
        chunks,
        jobs,
        times,
        state: () => ({
            waiting,
            jobs: jobs.size,
            chunks: chunks.size,
            tri: renderer.info.render.triangles,
            calls: renderer.info.render.calls,
        }),
    };
    requestAnimationFrame(loop);
};
main().catch(e => {
    console.error(e);
    $('stat').textContent =
        'Die 3D-Karte lässt sich hier nicht anzeigen. Der Browser braucht WebGL und Zugriff auf cdn.jsdelivr.net.';
});
