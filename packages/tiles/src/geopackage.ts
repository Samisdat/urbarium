/** Reads the polygons of a GeoPackage. Its geometries are well-known binary behind a header of their own. */
export type Point = readonly [east: number, north: number];
export type Ring = readonly Point[];

const POLYGON = 3;
const MULTIPOLYGON = 6;
/** Bytes of the bounding box by its code in the header. */
const ENVELOPE_BYTES = [0, 32, 48, 48, 64] as const;
const HEADER_BYTES = 8;

/** All rings of a polygon or multipolygon. Holes need no mark, filling by the even-odd rule leaves them out. */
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

    const readShape = (): void => {
        const isLittle = view.getUint8(offset) === 1;
        const type = view.getUint32(offset + 1, isLittle);
        offset += 5;
        const count = view.getUint32(offset, isLittle);
        offset += 4;
        const kind = type % 1000;
        // 1000 adds a height, 2000 a measure, 3000 both.
        const numbers = [2, 3, 3, 4][Math.floor(type / 1000)];
        if (numbers === undefined || (kind !== POLYGON && kind !== MULTIPOLYGON)) {
            throw new Error(`Geometrie der Art ${type} wird nicht gelesen, nur Polygone`);
        }
        for (let part = 0; part < count; part += 1) {
            if (kind === MULTIPOLYGON) {
                readShape();
                continue;
            }
            const length = view.getUint32(offset, isLittle);
            offset += 4;
            const ring: Point[] = [];
            for (let index = 0; index < length; index += 1) {
                ring.push([view.getFloat64(offset, isLittle), view.getFloat64(offset + 8, isLittle)]);
                offset += numbers * 8;
            }
            rings.push(ring);
        }
    };

    readShape();
    return rings;
}
