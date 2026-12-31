import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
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

    it('take the innermost layer', () => {
        const nested = '<Layer><Name>gruppe</Name><Layer queryable="1"><Name>karte</Name></Layer></Layer>';
        expect(mapLayer(nested)).toBe('karte');
        expect(() => mapLayer('<xml/>')).toThrow('keine Ebene');
    });
});

describe('sheets', () => {
    it('come with 2 km around them, but not beyond the square', () => {
        const area = sheetArea('360-5680');
        expect(area).toEqual({ west: 358_000, east: 372_000, south: 5_678_000, north: 5_692_000 });
        expect(sheetArea('390-5700')).toEqual({ west: 388_000, east: 395_000, south: 5_698_000, north: 5_703_000 });
        for (const name of ['364-5680', '500-5680', 'duessel', '']) expect(() => sheetArea(name)).toThrow('kein Blatt');
    });

    it('need only the blocks that reach into them', () => {
        const { heights, maps } = sheetBlocks(sheetArea('360-5680'));
        expect([heights.length, maps.length]).toEqual([64, 12]);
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
