import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { joinHeights } from './mosaic.ts';

let folder = '';
beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'urbarium-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

/** The smallest TIFF with one channel of 32 bit floating point numbers, as the height service sends it. */
function tiff(size: number, heightOf: (column: number, row: number) => number): Buffer {
    const tags: [tag: number, type: number, value: number][] = [
        [256, 4, size],
        [257, 4, size],
        [258, 3, 32],
        [259, 3, 1],
        [262, 3, 1],
        [273, 4, 8],
        [277, 3, 1],
        [278, 4, size],
        [279, 4, size * size * 4],
        [339, 3, 3],
    ];
    const pixels = Buffer.alloc(size * size * 4);
    for (let index = 0; index < size * size; index++) {
        pixels.writeFloatLE(heightOf(index % size, Math.floor(index / size)), index * 4);
    }
    const header = Buffer.alloc(8);
    header.write('II', 'latin1');
    header.writeUInt16LE(42, 2);
    header.writeUInt32LE(8 + pixels.length, 4);
    const directory = Buffer.alloc(2 + tags.length * 12 + 4);
    directory.writeUInt16LE(tags.length, 0);
    for (const [index, [tag, type, value]] of tags.entries()) {
        directory.writeUInt16LE(tag, 2 + index * 12);
        directory.writeUInt16LE(type, 4 + index * 12);
        directory.writeUInt32LE(1, 6 + index * 12);
        directory.writeUInt32LE(value, 10 + index * 12);
    }
    return Buffer.concat([header, pixels, directory]);
}

const AREA = { west: 0, east: 160, south: 0, north: 80 };
const WEST = { west: 0, east: 80, south: 0, north: 80 };

async function joined(west: Buffer): Promise<number[]> {
    const file = join(folder, 'west.tif');
    writeFileSync(file, west);
    const picture = await joinHeights([{ bounds: WEST, file }], AREA);
    const { data } = await sharp(picture)
        .toColourspace('grey16')
        .raw({ depth: 'ushort' })
        .toBuffer({ resolveWithObject: true });
    return [...new Uint16Array(data.buffer, data.byteOffset, data.byteLength / 2)];
}

describe('joinHeights', () => {
    it('puts north on top, averages the cells and leaves missing blocks at zero', async () => {
        // Eight cells of 10 m on each side: 312.5 m high in the north, 40.2 m in the south.
        const heights = await joined(tiff(8, (_, row) => (row < 4 ? 312.5 : 40.2)));
        expect(heights).toEqual([3125, 3125, 0, 0, 402, 402, 0, 0]);
    });

    it('keeps every cell of the service when asked for its own size', async () => {
        const file = join(folder, 'west.tif');
        writeFileSync(
            file,
            tiff(8, (column, row) => 100 + row * 8 + column)
        );
        const { width, height } = await sharp(await joinHeights([{ bounds: WEST, file }], WEST, 10)).metadata();
        expect([width, height]).toEqual([8, 8]);
    });

    it('ignores the marks for missing cells', async () => {
        const heights = await joined(tiff(8, column => (column % 2 === 0 ? -9999 : 100)));
        expect(heights.slice(0, 2)).toEqual([1000, 1000]);
    });
});
