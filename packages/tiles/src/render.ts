import { Resvg } from '@resvg/resvg-js';
import { TILE_SIZE } from '@urbarium/grid';
import sharp from 'sharp';

import { resolveTokens } from './palette.ts';

import type { Ground } from './ground.ts';

const COLOURS = 160;

interface TileImage {
    column: number;
    row: number;
    image: Buffer;
}

interface Window {
    width: number;
    left: number;
    top: number;
    right: number;
}

/** Copies one tile and clears what lies right of the covered area. */
function cut(pixels: Buffer, { width, left, top, right }: Window): Buffer {
    const visible = Math.min(TILE_SIZE, Math.max(0, right - left)) * 4;
    const rows = Array.from({ length: TILE_SIZE }, (_, row) => {
        const start = ((top + row) * width + left) * 4;
        return Buffer.concat([pixels.subarray(start, start + visible), Buffer.alloc(TILE_SIZE * 4 - visible)]);
    });
    return Buffer.concat(rows);
}

/** Cuts the drawing into transparent tiles. The linen below is a CSS pattern, so it never scales with the map. */
export async function renderTiles({ svg, size, right, origin }: Ground): Promise<TileImage[]> {
    // resvg draws in one pass. sharp repeats the whole drawing for every strip, which takes minutes.
    const drawing = new Resvg(resolveTokens(svg), { font: { loadSystemFonts: false } }).render().asPng();
    const pixels = await sharp(drawing).ensureAlpha().raw().toBuffer();
    const raw = { width: TILE_SIZE, height: TILE_SIZE, channels: 4 as const };

    const tiles: TileImage[] = [];
    for (let top = 0; top < size.height; top += TILE_SIZE) {
        for (let left = 0; left < size.width; left += TILE_SIZE) {
            // Few colours and lossless WebP: much smaller than lossy WebP, without smeared threads.
            const reduced = await sharp(cut(pixels, { width: size.width, left, top, right }), { raw })
                .png({ palette: true, colours: COLOURS, dither: 0 })
                .toBuffer();
            const image = await sharp(reduced).webp({ lossless: true }).toBuffer();
            tiles.push({ column: origin.column + left / TILE_SIZE, row: origin.row + top / TILE_SIZE, image });
        }
    }
    return tiles;
}
