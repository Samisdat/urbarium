import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { EXTENT } from '@urbarium/grid';
import sharp from 'sharp';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { loadSoil } from './soil-hints.ts';
import { packSoil } from './soil.ts';

let folder = '';
beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'urbarium-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

it('turns the areas of the soil map into hints', async () => {
    // Good soil, poor and waterlogged soil, wet ground, and a quarry without a rating.
    const areas = [
        { BWZ_M: 75, GW_STUFE: 0, SW_STUFE: 0, TYP_TEXT: 'Parabraunerde' },
        { BWZ_M: 35, GW_STUFE: 0, SW_STUFE: 3, TYP_TEXT: 'Pseudogley' },
        { BWZ_M: 55, GW_STUFE: 2, SW_STUFE: 2, TYP_TEXT: 'Pseudogley-Gley' },
        { BWZ_M: 0, GW_STUFE: 0, SW_STUFE: 0 },
    ];
    writeFileSync(join(folder, 'BK50.json.gz'), gzipSync(JSON.stringify(areas)));
    await sharp(Uint16Array.from([1, 2, 3, 4]), { raw: { width: 2, height: 2, channels: 1 } })
        .toColourspace('grey16')
        .png()
        .toFile(join(folder, 'BK50.png'));
    const file = join(folder, 'soil.png');
    const { soil: picture, valleys } = await packSoil(folder);
    writeFileSync(file, picture);
    const floors = await sharp(valleys).toColourspace('b-w').raw().toBuffer();
    expect([...floors]).toEqual([0, 0, 255, 0]);

    const soil = await loadSoil(file);
    const hintsAt = (column: number, row: number) =>
        soil(EXTENT.west + (column + 0.5) * 25, EXTENT.north - (row + 0.5) * 25, 25);
    expect(hintsAt(0, 0)).toEqual({ poor: 0, wet: 0, waterlogged: 0 });
    expect(hintsAt(1, 0)).toEqual({ poor: 1, wet: 0, waterlogged: 1 });
    expect(hintsAt(0, 1)).toEqual({ poor: 0.5, wet: 1, waterlogged: 0 });
    // The quarry takes the mean of its surroundings, and a larger cell the mean of its parts.
    expect(hintsAt(1, 1).poor).toBeCloseTo(0.5);
    expect(soil(EXTENT.west + 25, EXTENT.north - 25, 50)).toMatchObject({ wet: 0.25, waterlogged: 0.25 });
});
