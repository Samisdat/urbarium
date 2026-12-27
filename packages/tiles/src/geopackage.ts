/** Reads the polygons of a GeoPackage. Its geometries are well-known binary behind a header of their own. */
export type Point = readonly [east: number, north: number];
export type Ring = readonly Point[];

/** Kinds of well-known binary, by what they are made of. */
const POLYGON = 3;
/** Lines of points. In the second kind every other point is the middle of an arc. */
const LINES: readonly number[] = [2, 8];
/** Compound curve and curve polygon: one ring from several lines, and several rings. */
const COMPOUND = 9;
const CURVE_POLYGON = 10;
/** Multipolygon and multisurface. */
const COLLECTIONS: readonly number[] = [6, 12];
/** Bytes of the bounding box by its code in the header. */
const ENVELOPE_BYTES = [0, 32, 48, 48, 64] as const;
const HEADER_BYTES = 8;

/**
 * All rings of the polygons. Holes need no mark, filling by the even-odd rule leaves them out. Arcs become straight
 * lines through their three points, which is close enough for cells of 25 m.
 */
export function ringsOf(blob: Uint8Array): Ring[] {
    const view = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
    if (view.getUint16(0) !== 0x47_50) throw new Error('Keine Geometrie eines GeoPackage');
    const flags = view.getUint8(3);
    const envelope = ENVELOPE_BYTES[(flags >> 1) & 7];
    if (envelope === undefined) throw new Error('Unbekannter Kopf einer Geometrie');
    const isEmpty = ((flags >> 4) & 1) === 1;
    if (isEmpty) return [];

    let offset = HEADER_BYTES + envelope;
    const rings: Ring[] = [];

    const readPoints = (isLittle: boolean, numbers: number): Point[] => {
        const length = view.getUint32(offset, isLittle);
        offset += 4;
        return Array.from({ length }, (): Point => {
            const point: Point = [view.getFloat64(offset, isLittle), view.getFloat64(offset + 8, isLittle)];
            offset += numbers * 8;
            return point;
        });
    };

    /** Reads one shape. Lines give their points back, so that the shape around them can join them to a ring. */
    const readShape = (): Point[] => {
        const isLittle = view.getUint8(offset) === 1;
        const type = view.getUint32(offset + 1, isLittle);
        offset += 5;
        const kind = type % 1000;
        // 1000 adds a height, 2000 a measure, 3000 both.
        const numbers = [2, 3, 3, 4][Math.floor(type / 1000)];
        if (numbers === undefined) throw new Error(`Geometrie der Art ${type} wird nicht gelesen`);
        if (LINES.includes(kind)) return readPoints(isLittle, numbers);

        const count = view.getUint32(offset, isLittle);
        offset += 4;
        const parts = Array.from({ length: count });
        if (kind === POLYGON) rings.push(...parts.map(() => readPoints(isLittle, numbers)));
        else if (kind === CURVE_POLYGON) rings.push(...parts.map(readShape));
        else if (kind === COMPOUND) return parts.flatMap(readShape);
        else if (COLLECTIONS.includes(kind)) for (const _ of parts) readShape();
        else throw new Error(`Geometrie der Art ${type} wird nicht gelesen`);
        return [];
    };

    if (readShape().length > 0) throw new Error('Eine Linie statt einer Fläche');
    return rings;
}
