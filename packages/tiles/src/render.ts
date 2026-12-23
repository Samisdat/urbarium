import { createCanvas } from '@napi-rs/canvas';
import { TILE_SIZE } from '@urbarium/grid';
import sharp from 'sharp';

import type { Thread } from './palette.ts';
import type { Stitch, Yarn } from './stitches.ts';
import type { SKRSContext2D } from '@napi-rs/canvas';

function line(context: SKRSContext2D, stitch: Stitch, color: string, width: number, offset: number): void {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(stitch.x + offset, stitch.y + offset);
    context.lineTo(stitch.x + stitch.dx + offset, stitch.y + stitch.dy + offset);
    context.stroke();
}

/** Draws a transparent tile. The linen below is a CSS pattern, so it never scales with the map. */
export async function renderTile(stitches: readonly Stitch[], palette: Record<Yarn, Thread>): Promise<Buffer> {
    const canvas = createCanvas(TILE_SIZE, TILE_SIZE);
    const context = canvas.getContext('2d');
    context.lineCap = 'round';
    for (const stitch of stitches) {
        const { base, shadow, shine } = palette[stitch.yarn];
        line(context, stitch, shadow, stitch.width, 0.7);
        line(context, stitch, base, stitch.width, 0);
        line(context, stitch, shine, stitch.width * 0.35, -0.3);
    }
    // Few colours and lossless WebP: a third of the size of lossy WebP, without smeared threads.
    const reduced = await sharp(await canvas.encode('png'))
        .png({ palette: true, colours: 32, dither: 0 })
        .toBuffer();
    return sharp(reduced).webp({ lossless: true }).toBuffer();
}
