import sharp from 'sharp';

/** Area of input/heights.png, see input/README.md. */
const AREA = { west: 359_320, north: 5_682_776, cell: 16 } as const;

export interface Terrain {
    /** Uphill direction and steepness (metres per metre) at a point, east and north positive. */
    gradient: (east: number, north: number, radius: number) => { east: number; north: number };
}

export async function loadTerrain(file: string): Promise<Terrain> {
    const { data, info } = await sharp(file)
        .toColourspace('grey16')
        .raw({ depth: 'ushort' })
        .toBuffer({ resolveWithObject: true });
    const decimetres = new Uint16Array(data.buffer, data.byteOffset, data.byteLength / 2);
    const { width, height, channels } = info;

    const at = (column: number, row: number): number => {
        const x = Math.min(width - 1, Math.max(0, column));
        const y = Math.min(height - 1, Math.max(0, row));
        return (decimetres[(y * width + x) * channels] ?? 0) / 10;
    };

    const heightAt = (east: number, north: number): number => {
        const x = (east - AREA.west) / AREA.cell - 0.5;
        const y = (AREA.north - north) / AREA.cell - 0.5;
        const column = Math.floor(x);
        const row = Math.floor(y);
        const top = at(column, row) + (at(column + 1, row) - at(column, row)) * (x - column);
        const bottom = at(column, row + 1) + (at(column + 1, row + 1) - at(column, row + 1)) * (x - column);
        return top + (bottom - top) * (y - row);
    };

    return {
        gradient: (east, north, radius) => ({
            east: (heightAt(east + radius, north) - heightAt(east - radius, north)) / (2 * radius),
            north: (heightAt(east, north + radius) - heightAt(east, north - radius)) / (2 * radius),
        }),
    };
}
