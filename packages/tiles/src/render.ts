import { Resvg } from '@resvg/resvg-js';
import { TILE_SIZE } from '@urbarium/grid';
import sharp from 'sharp';

import { resolveTokens } from './palette.ts';

import type { Ground } from './ground.ts';

const COLOURS = 160;
const CHANNELS = 4;

/** A tile without compression. Outside of the covered area it is transparent. */
export interface RawTile {
    column: number;
    row: number;
    pixels: Buffer;
    /** The part inside of the covered area, in pixels of the tile. */
    covered: { left: number; top: number; right: number; bottom: number };
}

const inTile = (value: number) => Math.min(TILE_SIZE, Math.max(0, value));

/** Cuts the drawing into transparent tiles. The linen below is a CSS pattern, so it never scales with the map. */
export async function cutTiles({ svg, size, frame, origin }: Ground): Promise<RawTile[]> {
    // resvg draws in one pass. sharp repeats the whole drawing for every strip, which takes minutes.
    const drawing = new Resvg(resolveTokens(svg), { font: { loadSystemFonts: false } }).render().asPng();
    const pixels = await sharp(drawing).ensureAlpha().raw().toBuffer();

    const tiles: RawTile[] = [];
    for (let top = 0; top < size.height; top += TILE_SIZE) {
        for (let left = 0; left < size.width; left += TILE_SIZE) {
            const covered = {
                left: inTile(frame.left - left),
                top: inTile(frame.top - top),
                right: inTile(frame.right - left),
                bottom: inTile(frame.bottom - top),
            };
            const tile = Buffer.alloc(TILE_SIZE * TILE_SIZE * CHANNELS);
            for (let row = covered.top; row < covered.bottom; row++) {
                const start = (top + row) * size.width + left;
                pixels.copy(
                    tile,
                    (row * TILE_SIZE + covered.left) * CHANNELS,
                    (start + covered.left) * CHANNELS,
                    (start + covered.right) * CHANNELS
                );
            }
            tiles.push({
                column: origin.column + left / TILE_SIZE,
                row: origin.row + top / TILE_SIZE,
                pixels: tile,
                covered,
            });
        }
    }
    return tiles;
}

/** Puts one area over another on a tile that both share. Nothing of the lower one shines through. */
export function lay(upper: RawTile, lower: RawTile): RawTile {
    const pixels = Buffer.from(lower.pixels);
    const { left, top, right, bottom } = upper.covered;
    for (let row = top; row < bottom; row++) {
        const start = row * TILE_SIZE;
        upper.pixels.copy(pixels, (start + left) * CHANNELS, (start + left) * CHANNELS, (start + right) * CHANNELS);
    }
    return { ...lower, pixels };
}

/** Few colours and lossless WebP: much smaller than lossy WebP, without smeared threads. */
export async function toImage({ pixels }: RawTile): Promise<Buffer> {
    const raw = { width: TILE_SIZE, height: TILE_SIZE, channels: 4 as const };
    const reduced = await sharp(pixels, { raw }).png({ palette: true, colours: COLOURS, dither: 0 }).toBuffer();
    return await sharp(reduced).webp({ lossless: true }).toBuffer();
}
