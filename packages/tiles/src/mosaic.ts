import sharp from 'sharp';

import type { Bounds } from '@urbarium/grid';

/** Metres per cell of the finished picture. Fine enough for the overview at 4 and 8 metres per pixel (ADR 0007). */
const MOSAIC_CELL = 40;
/** Lower than any ground in the square, even in the open-cast mines. Services mark missing cells with such values. */
const LOWEST = -400;

export interface HeightBlock {
    bounds: Bounds;
    file: string;
}

async function readBlock(file: string): Promise<{ heights: Float32Array; size: number }> {
    const { data, info } = await sharp(file)
        .extractChannel(0)
        .raw({ depth: 'float' })
        .toBuffer({ resolveWithObject: true });
    if (info.width !== info.height)
        throw new Error(`${file}: ${info.width} × ${info.height} Zellen statt eines Quadrats`);
    return {
        heights: new Float32Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)),
        size: info.width,
    };
}

/** Joins the blocks to one picture: 16 bit, metres above sea level in decimetres, 0 where nothing is known. */
export async function joinHeights(
    blocks: readonly HeightBlock[],
    area: Bounds,
    metres: number = MOSAIC_CELL
): Promise<Buffer> {
    const columns = Math.round((area.east - area.west) / metres);
    const rows = Math.round((area.north - area.south) / metres);
    const sums = new Float64Array(columns * rows);
    const counts = new Uint32Array(columns * rows);

    for (const { bounds, file } of blocks) {
        const { heights, size } = await readBlock(file);
        const step = (bounds.east - bounds.west) / size;
        for (const [index, height] of heights.entries()) {
            if (!Number.isFinite(height) || height < LOWEST) continue;
            const east = bounds.west + ((index % size) + 0.5) * step;
            const north = bounds.north - (Math.floor(index / size) + 0.5) * step;
            const column = Math.floor((east - area.west) / metres);
            const row = Math.floor((area.north - north) / metres);
            if (column < 0 || column >= columns || row < 0 || row >= rows) continue;
            const cell = row * columns + column;
            sums[cell] = (sums[cell] ?? 0) + height;
            counts[cell] = (counts[cell] ?? 0) + 1;
        }
    }

    const decimetres = Uint16Array.from(sums, (sum, cell) => {
        const count = counts[cell] ?? 0;
        // Ground at or below sea level only exists in mines. 0 is kept for unknown cells.
        return count === 0 ? 0 : Math.max(1, Math.round((sum / count) * 10));
    });
    return sharp(decimetres, { raw: { width: columns, height: rows, channels: 1 } })
        .toColourspace('grey16')
        .png({ compressionLevel: 9 })
        .toBuffer();
}
