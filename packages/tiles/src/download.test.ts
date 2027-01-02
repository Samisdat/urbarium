import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    allJobs,
    blocksOf,
    checksums,
    fetchJob,
    heightJob,
    mapJob,
    mapLayer,
    sheetArea,
    sheetBlocks,
} from './download.ts';

const TIFF = new Uint8Array([0x49, 0x49, 0x2a, 0, 1]);
const BLOCK = { west: 364_000, east: 366_000, south: 5_680_000, north: 5_682_000 };
const answer = (content: Uint8Array<ArrayBuffer> | string, status = 200) => new Response(content, { status });

let folder = '';
beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'urbarium-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

const netOf = (...answers: Response[]) => {
    const fetch = vi.fn<(url: string) => Promise<Response>>();
    for (const response of answers) fetch.mockResolvedValueOnce(response);
    return { fetch, wait: async () => {} };
};

describe('jobs', () => {
    it('cover the whole square without gaps, Düssel first', () => {
        const { heights, maps } = allJobs('karte');
        expect([heights.length, maps.length]).toEqual([900, 144]);
        expect(new Set(heights.map(({ file }) => file)).size).toBe(900);
        const [first] = blocksOf({ west: 335_000, east: 395_000, south: 5_643_000, north: 5_703_000 }, 2000);
        expect(first).toEqual({ west: 363_000, east: 365_000, south: 5_679_000, north: 5_681_000 });
    });

    it('ask like the manual of the service', () => {
        expect(heightJob(BLOCK).url).toContain('&SUBSET=x(364000,366000)&SUBSET=y(5680000,5682000)&SCALEFACTOR=0.1');
        expect(mapJob(BLOCK, 'karte').url).toContain('&LAYERS=karte&');
        expect(mapJob(BLOCK, 'karte').url).toContain('&BBOX=364000,5680000,366000,5682000&WIDTH=2000&HEIGHT=2000');
    });

    it('take the map and not the outlines of its sheets, which come first', () => {
        const service =
            '<Layer><Name>gruppe</Name><Layer><Name>blattschnitt</Name></Layer><Layer><Name>nw_uraufnahme_rw</Name></Layer></Layer>';
        expect(mapLayer(service)).toBe('nw_uraufnahme_rw');
        expect(() => mapLayer('<Layer><Name>blattschnitt</Name></Layer>')).toThrow('sondern: blattschnitt');
    });
});

describe('sheets', () => {
    it('come with 3 km around them, but not beyond the square', () => {
        const area = sheetArea('360-5680');
        expect(area).toEqual({ west: 357_000, east: 373_000, south: 5_677_000, north: 5_693_000 });
        expect(sheetArea('390-5700')).toEqual({ west: 387_000, east: 395_000, south: 5_697_000, north: 5_703_000 });
        for (const name of ['364-5680', '500-5680', 'duessel', '']) expect(() => sheetArea(name)).toThrow('kein Blatt');
    });

    it('need only the blocks that reach into them', () => {
        const { heights, maps } = sheetBlocks(sheetArea('360-5680'));
        expect([heights.length, maps.length]).toEqual([64, 16]);
    });
});

describe('fetchJob', () => {
    const job = heightJob(BLOCK);

    it('tries again after a failure and keeps the file', async () => {
        const net = netOf(answer('', 503), answer(TIFF));
        await fetchJob(job, folder, net);
        expect(net.fetch).toHaveBeenCalledTimes(2);
        expect(readFileSync(join(folder, job.file))).toHaveLength(TIFF.length);
        expect(checksums([job], folder)).toMatch(/^[0-9a-f]{64} {2}hoehen\/364000_5680000\.tif\n$/);
    });

    it('does not fetch a file twice', async () => {
        const net = netOf(answer(TIFF));
        await fetchJob(job, folder, net);
        await fetchJob(job, folder, net);
        expect(net.fetch).toHaveBeenCalledTimes(1);
    });

    it('refuses a white map and fetches it again if one is there already', async () => {
        const map = mapJob(BLOCK, 'karte');
        const jpeg = (bytes: number) => new Uint8Array(bytes).fill(1).map((byte, at) => [0xff, 0xd8, 0xff][at] ?? byte);
        await expect(fetchJob(map, folder, netOf(answer(jpeg(23_721))))).rejects.toThrow('leer');
        mkdirSync(join(folder, 'uraufnahme'), { recursive: true });
        writeFileSync(join(folder, map.file), jpeg(23_721));
        await fetchJob(map, folder, netOf(answer(jpeg(2_000_000))));
        expect(readFileSync(join(folder, map.file))).toHaveLength(2_000_000);
    });

    it('shows what the service says instead of an image', async () => {
        const net = netOf(answer('<ServiceException>LayerNotDefined</ServiceException>'));
        await expect(fetchJob(job, folder, net)).rejects.toThrow('LayerNotDefined');
        expect(existsSync(join(folder, job.file))).toBe(false);
        expect(readdirSync(folder)).toEqual([]);
    });

    it('gives up after five attempts', async () => {
        const net = netOf(...Array.from({ length: 5 }, () => answer('', 500)));
        await expect(fetchJob(job, folder, net)).rejects.toThrow('Antwort 500');
        expect(net.fetch).toHaveBeenCalledTimes(5);
    });
});
