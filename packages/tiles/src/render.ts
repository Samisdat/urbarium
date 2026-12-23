import { TILE_SIZE } from '@urbarium/grid';
import sharp from 'sharp';

import { resolveTokens } from './palette.ts';

import type { Ground } from './ground.ts';

const COLOURS = 160;

function cut(pixels: Buffer, width: number, left: number, top: number): Buffer {
    const rows = Array.from({ length: TILE_SIZE }, (_, row) => {
        const start = ((top + row) * width + left) * 4;
        return pixels.subarray(start, start + TILE_SIZE * 4);
    });
    return Buffer.concat(rows);
}

/** Cuts the drawing into transparent tiles. The linen below is a CSS pattern, so it never scales with the map. */
export async function renderTiles({
    svg,
    size,
    origin,
}: Ground): Promise<{ column: number; row: number; image: Buffer }[]> {
    const pixels = await sharp(Buffer.from(resolveTokens(svg)), { unlimited: true, limitInputPixels: false })
        .ensureAlpha()
        .raw()
        .toBuffer();
    const raw = { width: TILE_SIZE, height: TILE_SIZE, channels: 4 as const };

    const tiles: { column: number; row: number; image: Buffer }[] = [];
    for (let top = 0; top < size.height; top += TILE_SIZE) {
        for (let left = 0; left < size.width; left += TILE_SIZE) {
            // Few colours and lossless WebP: much smaller than lossy WebP, without smeared threads.
            const reduced = await sharp(cut(pixels, size.width, left, top), { raw })
                .png({ palette: true, colours: COLOURS, dither: 0 })
                .toBuffer();
            const image = await sharp(reduced).webp({ lossless: true }).toBuffer();
            tiles.push({ column: origin.column + left / TILE_SIZE, row: origin.row + top / TILE_SIZE, image });
        }
    }
    return tiles;
}
