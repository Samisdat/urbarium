import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { EXTENT, intersect } from '@urbarium/grid';

import type { Bounds } from '@urbarium/grid';

const WCS = 'https://www.wcs.nrw.de/geobasis/wcs_nw_dgm';
const WMS = 'https://www.wms.nrw.de/geobasis/wms_nw_uraufnahme';
export const CAPABILITIES = `${WMS}?SERVICE=WMS&REQUEST=GetCapabilities`;

/** The service hands out at most 2000 × 2000 cells of one metre, so a block of heights is 2 km wide. */
const HEIGHT_BLOCK = 2000;
export const HEIGHT_CELL = 10;
const MAP_BLOCK = 5000;
const MAP_PIXEL = 2.5;
/** Hof zu Düssel. The blocks around it come first, so a mistake shows at once. */
const HOME = { east: 364_427, north: 5_680_775 } as const;

const ATTEMPTS = 5;
const TIMEOUT_MS = 60_000;

export interface Job {
    file: string;
    url: string;
}

export function blocksOf({ west, east, south, north }: Bounds, size: number): Bounds[] {
    const columns = Array.from({ length: Math.ceil((east - west) / size) }, (_, index) => west + index * size);
    const rows = Array.from({ length: Math.ceil((north - south) / size) }, (_, index) => south + index * size);
    const distance = (block: Bounds) =>
        Math.hypot(block.west + size / 2 - HOME.east, block.south + size / 2 - HOME.north);
    return rows
        .flatMap(y => columns.map(x => ({ west: x, east: x + size, south: y, north: y + size })))
        .sort((a, b) => distance(a) - distance(b));
}

/** Address as in the manual of Geobasis NRW for its coverage services, section 2.3. */
export const heightJob = ({ west, east, south, north }: Bounds): Job => ({
    file: `hoehen/${west}_${south}.tif`,
    url:
        `${WCS}?VERSION=2.0.1&SERVICE=WCS&REQUEST=GetCoverage&COVERAGEID=nw_dgm&FORMAT=image/tiff` +
        `&SUBSET=x(${west},${east})&SUBSET=y(${south},${north})&SCALEFACTOR=${1 / HEIGHT_CELL}`,
});

export const mapJob = ({ west, east, south, north }: Bounds, layer: string): Job => ({
    file: `uraufnahme/${west}_${south}.jpg`,
    url:
        `${WMS}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${layer}&STYLES=&CRS=EPSG:25832` +
        `&BBOX=${west},${south},${east},${north}&WIDTH=${MAP_BLOCK / MAP_PIXEL}&HEIGHT=${MAP_BLOCK / MAP_PIXEL}` +
        '&FORMAT=image/jpeg',
});

/** The map itself. The first layer of the service only holds the outlines of its sheets, and looks empty. */
const MAP_LAYER = 'nw_uraufnahme_rw';

/** Makes sure that the service still has the layer, because it answers a wrong one with a white picture. */
export function mapLayer(capabilities: string): string {
    const names = [...capabilities.matchAll(/<Name>([^<]+)<\/Name>/g)].map(([, name]) => name);
    if (names.includes(MAP_LAYER)) return MAP_LAYER;
    throw new Error(`Der Kartendienst hat keine Ebene „${MAP_LAYER}“, sondern: ${names.join(', ')}`);
}

export const heightBlocks = (): { bounds: Bounds; job: Job }[] =>
    blocksOf(EXTENT, HEIGHT_BLOCK).map(bounds => ({ bounds, job: heightJob(bounds) }));

export const allJobs = (layer: string): { heights: Job[]; maps: Job[] } => ({
    heights: heightBlocks().map(({ job }) => job),
    maps: blocksOf(EXTENT, MAP_BLOCK).map(block => mapJob(block, layer)),
});

const SHEET = 10_000;
/** Brooks and contour lines need the land around a sheet. Düssel also lies only 750 m from the edge of its own. */
const SHEET_MARGIN = 3000;

/** "360-5680" with a margin on every side, as far as the square reaches. */
export function sheetArea(name: string): Bounds {
    const [, column, row] = /^(\d{2}0)-(\d{3}0)$/.exec(name) ?? [];
    const [west, south] = [Number(column) * 1000, Number(row) * 1000];
    const area = intersect(EXTENT, {
        west: west - SHEET_MARGIN,
        east: west + SHEET + SHEET_MARGIN,
        south: south - SHEET_MARGIN,
        north: south + SHEET + SHEET_MARGIN,
    });
    if (area === undefined) throw new Error(`„${name}“ ist kein Blatt im Quadrat, richtig wäre zum Beispiel 360-5680`);
    return area;
}

/** The blocks of the whole square that a sheet needs. What is already on the disk is not fetched again. */
export const sheetBlocks = (area: Bounds) => ({
    heights: heightBlocks().filter(({ bounds }) => intersect(bounds, area) !== undefined),
    maps: blocksOf(EXTENT, MAP_BLOCK).filter(block => intersect(block, area) !== undefined),
});

const SIGNATURES: Record<string, readonly string[]> = { tif: ['49492a00', '4d4d002a'], jpg: ['ffd8ff'] };

/** A map of 2000 × 2000 pixels has megabytes. What is white or nearly so stays far below this. */
const EMPTY_MAP = 100_000;
const isEmptyMap = (file: string, bytes: number) => file.endsWith('.jpg') && bytes < EMPTY_MAP;

/** The services answer mistakes with status 200 and an XML text, so the first bytes have to be checked. */
function checkContent(file: string, content: Uint8Array): void {
    const start = Buffer.from(content.subarray(0, 4)).toString('hex');
    if ((SIGNATURES[file.slice(-3)] ?? []).some(signature => start.startsWith(signature))) {
        if (isEmptyMap(file, content.length)) throw new Error('das Kartenbild ist leer');
        return;
    }
    const answer = Buffer.from(content.subarray(0, 600)).toString('utf8').replaceAll(/\s+/g, ' ');
    throw new Error(`kein Bild, sondern: ${answer}`);
}

export interface Net {
    fetch: (url: string, init: { signal: AbortSignal }) => Promise<Response>;
    wait: (milliseconds: number) => Promise<void>;
}

export async function request(url: string, net: Net): Promise<Uint8Array> {
    for (let attempt = 1; ; attempt += 1) {
        try {
            const response = await net.fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
            if (!response.ok) throw new Error(`Antwort ${response.status}`);
            return new Uint8Array(await response.arrayBuffer());
        } catch (error) {
            if (attempt === ATTEMPTS) throw error;
            await net.wait(1000 * 2 ** attempt);
        }
    }
}

/** Fetches one file unless it is already there and no empty map. It gets its name last, so a broken download never looks finished. */
export async function fetchJob({ file, url }: Job, folder: string, net: Net): Promise<void> {
    const target = join(folder, file);
    if (existsSync(target) && !isEmptyMap(file, statSync(target).size)) return;
    const content = await request(url, net);
    checkContent(file, content);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(`${target}.teil`, content);
    renameSync(`${target}.teil`, target);
}

/** Lines that `shasum -c` can check. */
export const checksums = (jobs: readonly Job[], folder: string): string =>
    jobs
        .map(({ file }) => file)
        .sort()
        .map(
            file =>
                `${createHash('sha256')
                    .update(readFileSync(join(folder, file)))
                    .digest('hex')}  ${file}\n`
        )
        .join('');
