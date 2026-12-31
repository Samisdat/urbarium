import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { AERIAL_LEVELS, COVERAGE, resolutionOf, TILE_SIZE, tileBounds, tilePath, tilesIn } from '@urbarium/grid';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { blur2 } from 'd3-array';
import sharp from 'sharp';

import { AERIAL_DIR, AERIAL_FINGERPRINT, aerialFingerprint, RENDERER } from '../src/aerial/files.ts';
import { numbersFor } from '../src/aerial/numbers.ts';
import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from '../src/fingerprint.ts';
import { loadTerrain } from '../src/heights.ts';
import { estimateLandUse, sampler } from '../src/landuse.ts';
import { loadSoil } from '../src/soil-hints.ts';

import type { Bounds } from '@urbarium/grid';
import type { Scene } from '@urbarium/scene';

/** The credit that the licence of the soil map asks for travels inside every picture (ADR 0011). */
const CREDIT =
    'Rekonstruktion, gerechnet, kein Foto. Daten: Urbarium; Geobasis NRW; Geologischer Dienst NRW, Bodenkarte 1:50 000, dl-de/by-2-0, verändert';
const USES = ['wood', 'arable', 'meadow', 'pasture'] as const;
/** Pixels are calculated twice as fine as they are shown. */
const FINER = 2;
/** Shadows and crowns reach in from outside. */
const MARGIN = 36;
/** Metres per pixel of the ground in the oblique view. */
const GROUND = 0.5;
/** Land around the scene, so the oblique view has no edge: metres to every side of the middle, and per pixel. */
const FAR = { reach: 1280, metres: 2, heights: 16 } as const;

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const raw = await loadTerrain(HEIGHTS_FILE);
const smooth = { data: [...raw.heights], width: raw.width, height: raw.height };
blur2(smooth, 1);
const terrain = { ...raw, heights: smooth.data };
const land = estimateLandUse(raw, await loadSoil(SOIL_FILE), data, COVERAGE);
const uses = new Float32Array(land.columns * land.rows * USES.length);
for (const [layer, use] of USES.entries()) {
    const mask = { data: land.uses.map(other => Number(other === use)), width: land.columns, height: land.rows };
    blur2(mask, 0.55);
    uses.set(mask.data, layer * land.columns * land.rows);
}

const work = mkdtempSync(join(tmpdir(), 'urbarium-'));
const renderer = join(work, 'renderer');
execFileSync(process.env.CXX ?? 'c++', ['-O3', '-ffast-math', '-std=c++17', RENDERER, '-o', renderer], {
    stdio: 'inherit',
});

const finest = resolutionOf(AERIAL_LEVELS.max);
const grow = ({ west, east, south, north }: Bounds): Bounds => ({
    west: west - MARGIN,
    east: east + MARGIN,
    south: south - MARGIN,
    north: north + MARGIN,
});

/** One block of the finest level: the picture, the bare ground and the trees in it. */
async function renderBlock(scene: Scene, area: Bounds, metres = finest / FINER) {
    const bounds = grow(area);
    const [input, output] = [join(work, 'numbers'), join(work, 'block')];
    writeFileSync(input, numbersFor(scene, bounds, metres, { terrain, land, uses }));
    execFileSync(renderer, [input, output], { stdio: 'inherit' });
    const size = {
        width: Math.round((bounds.east - bounds.west) / metres),
        height: Math.round((bounds.north - bounds.south) / metres),
        channels: 3 as const,
    };
    const edge = Math.round(MARGIN / metres);
    const inner = { left: edge, top: edge, width: size.width - 2 * edge, height: size.height - 2 * edge };
    const cut = async (name: string, pixels: number) =>
        await sharp(
            await sharp(readFileSync(`${output}.${name}`), { raw: size })
                .extract(inner)
                .png()
                .toBuffer()
        )
            .resize(pixels)
            .png()
            .toBuffer();
    const list = new Float64Array(new Uint8Array(readFileSync(`${output}.trees`)).buffer);
    const trees = Array.from({ length: list.length / 5 }, (_, index) => [...list.subarray(index * 5, index * 5 + 5)])
        .filter(([x = 0, y = 0]) => x >= area.west && x < area.east && y > area.south && y <= area.north)
        .map(([x = 0, y = 0, radius = 0, height = 0, kind = 0]) =>
            [x - scene.bounds.west, y - scene.bounds.south, radius, height, kind].map(
                value => Math.round(value * 10) / 10
            )
        );
    return {
        view: await cut('view', Math.round((area.east - area.west) / (metres * FINER))),
        ground: await cut('ground', (area.east - area.west) / GROUND),
        trees,
    };
}

let bytes = 0;
function save(file: string, content: Buffer | string) {
    const target = join(AERIAL_DIR, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
    bytes += content.length;
}

interface Piece {
    input: Buffer;
    left: number;
    top: number;
}
const canvas = (width: number, height: number, background: { r: number; g: number; b: number; alpha: number }) =>
    sharp({ create: { width, height, channels: 4, background } });
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

/** Coarser levels are the finest one made smaller, so all of them show the same. */
async function saveLevel(level: number, area: Bounds, whole: Buffer) {
    const metres = resolutionOf(level);
    const small = await sharp(whole)
        .resize(Math.round((area.east - area.west) / metres))
        .sharpen({ sigma: 0.8 })
        .png()
        .toBuffer();
    const { width, height } = await sharp(small).metadata();
    for (const tile of tilesIn(area, level)) {
        const { west, north } = tileBounds(tile);
        const [left, top] = [(west - area.west) / metres, (area.north - north) / metres].map(Math.round);
        const [x, y] = [Math.max(0, left ?? 0), Math.max(0, top ?? 0)];
        const part = await sharp(small)
            .extract({
                left: x,
                top: y,
                width: Math.min(width, (left ?? 0) + TILE_SIZE) - x,
                height: Math.min(height, (top ?? 0) + TILE_SIZE) - y,
            })
            .toBuffer();
        const image = await canvas(TILE_SIZE, TILE_SIZE, CLEAR)
            .composite([{ input: part, left: x - (left ?? 0), top: y - (top ?? 0) }])
            .webp({ quality: 82 })
            .withExif({ IFD0: { ImageDescription: CREDIT } })
            .toBuffer();
        save(tilePath(tile), image);
    }
}

const { at: heightAt } = sampler(terrain);

/** Coarse land and the heights around a scene. */
async function saveSurroundings(scene: Scene) {
    const [x, y] = [(scene.bounds.west + scene.bounds.east) / 2, (scene.bounds.south + scene.bounds.north) / 2];
    const area = { west: x - FAR.reach, east: x + FAR.reach, south: y - FAR.reach, north: y + FAR.reach };
    const { view } = await renderBlock(scene, area, 1);
    const picture = await sharp(view)
        .resize((2 * FAR.reach) / FAR.metres)
        .webp({ quality: 74 })
        .withExif({ IFD0: { ImageDescription: CREDIT } })
        .toBuffer();
    save(`${scene.id}/far.webp`, picture);
    const count = (2 * FAR.reach) / FAR.heights + 1;
    // From the south-west corner, row by row to the north, in decimetres
    const heights = Array.from({ length: count * count }, (_, index) =>
        Math.round(
            10 *
                heightAt(
                    area.west + (index % count) * FAR.heights,
                    area.south + Math.floor(index / count) * FAR.heights
                )
        )
    );
    save(`${scene.id}/heights.json`, JSON.stringify({ ...area, metres: FAR.heights, count, heights }));
}

rmSync(AERIAL_DIR, { recursive: true, force: true });
for (const id of settlementIds(DATA_DIR)) {
    const scene = loadScene(DATA_DIR, id);
    const { bounds } = scene;
    const views: Piece[] = [];
    const grounds: Piece[] = [];
    const trees: number[][] = [];
    for (const tile of tilesIn(bounds, AERIAL_LEVELS.max)) {
        const area = tileBounds(tile);
        const block = await renderBlock(scene, area);
        const place = (metres: number) => ({
            left: Math.round((area.west - bounds.west) / metres),
            top: Math.round((bounds.north - area.north) / metres),
        });
        views.push({ input: block.view, ...place(finest) });
        grounds.push({ input: block.ground, ...place(GROUND) });
        trees.push(...block.trees);
    }
    const join2 = async (pieces: Piece[], metres: number) =>
        await canvas((bounds.east - bounds.west) / metres, (bounds.north - bounds.south) / metres, CLEAR)
            .composite(pieces)
            .png()
            .toBuffer();
    const whole = await join2(views, finest);
    for (let level: number = AERIAL_LEVELS.min; level <= AERIAL_LEVELS.max; level++)
        await saveLevel(level, bounds, whole);
    const ground = await sharp(await join2(grounds, GROUND))
        .flatten()
        .webp({ quality: 80 })
        .withExif({ IFD0: { ImageDescription: CREDIT } })
        .toBuffer();
    save(`${id}/ground.webp`, ground);
    await saveSurroundings(scene);
    save(`${id}/trees.json`, JSON.stringify(trees));
    process.stdout.write(`${id}: ${trees.length} Bäume und Garben\n`);
}
rmSync(work, { recursive: true });
writeFileSync(AERIAL_FINGERPRINT, `${aerialFingerprint()}\n`);
process.stdout.write(`${(bytes / 1e6).toFixed(1)} MB\n`);
