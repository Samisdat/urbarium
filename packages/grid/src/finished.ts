import list from './finished.json' with { type: 'json' };

import type { Bounds } from './extent.ts';

/**
 * Areas with fine tiles. One more is an entry in finished.json, not a change in the code. Areas may overlap, for example
 * a sheet and the cut-out it grew from. The entry further up then wins.
 */
export const FINISHED: readonly Bounds[] = list.map(({ west, east, south, north }) => ({ west, east, south, north }));

/** The west and north edge belong to an area, the others to the next one. */
export const contains = ({ west, east, south, north }: Bounds, x: number, y: number): boolean =>
    x >= west && x < east && y > south && y <= north;

/** Which area decides at a position, or -1 outside of all. */
export const areaAt = (areas: readonly Bounds[], x: number, y: number): number =>
    areas.findIndex(area => contains(area, x, y));

const steps = (values: readonly number[]) => [...new Set(values)].sort((a, b) => a - b);

/** The same ground as `areas`, in rectangles that do not overlap. */
export function disjoint(areas: readonly Bounds[]): Bounds[] {
    const columns = steps(areas.flatMap(({ west, east }) => [west, east]));
    const rows = steps(areas.flatMap(({ south, north }) => [south, north]));
    const parts: Bounds[] = [];
    for (const [row, south] of rows.entries()) {
        const north = rows[row + 1];
        if (north === undefined) continue;
        for (const [column, west] of columns.entries()) {
            const east = columns[column + 1];
            if (east === undefined || areaAt(areas, west, north) === -1) continue;
            const last = parts.at(-1);
            if (last?.south === south && last.east === west) last.east = east;
            else parts.push({ west, east, south, north });
        }
    }
    return parts;
}

/** Square metres of ground that `areas` cover together. */
export const surfaceOf = (areas: readonly Bounds[]): number =>
    disjoint(areas).reduce((sum, { west, east, south, north }) => sum + (east - west) * (north - south), 0);

/** The shared part of two areas, or undefined when they do not touch. */
export function intersect(a: Bounds, b: Bounds): Bounds | undefined {
    const bounds = {
        west: Math.max(a.west, b.west),
        east: Math.min(a.east, b.east),
        south: Math.max(a.south, b.south),
        north: Math.min(a.north, b.north),
    };
    return bounds.west < bounds.east && bounds.south < bounds.north ? bounds : undefined;
}
