import sharp from 'sharp';

/** Area of input/heights.png, see input/README.md. */
const AREA = { west: 359_320, north: 5_682_776, cell: 16 } as const;

export interface Terrain {
    /** Metres above sea level, row by row from the north-west corner. */
    heights: number[];
    width: number;
    height: number;
    /** Position of a grid point, counted from the outer corner of the first cell. */
    positionOf: (column: number, row: number) => [east: number, north: number];
}

export async function loadTerrain(file: string): Promise<Terrain> {
    const { data, info } = await sharp(file)
        .toColourspace('grey16')
        .raw({ depth: 'ushort' })
        .toBuffer({ resolveWithObject: true });
    const decimetres = new Uint16Array(data.buffer, data.byteOffset, data.byteLength / 2);
    const { width, height, channels } = info;

    return {
        heights: Array.from({ length: width * height }, (_, index) => (decimetres[index * channels] ?? 0) / 10),
        width,
        height,
        positionOf: (column, row) => [AREA.west + column * AREA.cell, AREA.north - row * AREA.cell],
    };
}
