import { areaAt } from '@urbarium/grid';

import type { Dataset } from '@urbarium/data';
import type { Bounds } from '@urbarium/grid';

/** Farmsteads closer than this belong to a place that has its own number. */
const SAME_PLACE = 250;
/** People on one farm (ADR 0017). */
const PER_FARM = [5, 7] as const;

type PeopleData = Pick<Dataset, 'places' | 'farms'>;

export const loneFarms = ({ places, farms }: PeopleData) =>
    farms.filter(([x, y]) => places.every(({ east, north }) => Math.hypot(east - x, north - y) > SAME_PLACE));

/** Estimated number of people in the finished areas, rounded to tens. */
export function countPeople(data: PeopleData, areas: readonly Bounds[]): [from: number, to: number] {
    const isCovered = (east: number, north: number) => areaAt(areas, east, north) !== -1;
    const farms = loneFarms(data).filter(([east, north]) => isCovered(east, north)).length;
    const total = (side: 0 | 1) =>
        data.places
            .filter(({ east, north }) => isCovered(east, north))
            .reduce((sum, { residents }) => sum + (residents?.range[side] ?? 0), farms * PER_FARM[side]);
    return [Math.round(total(0) / 10) * 10, Math.round(total(1) / 10) * 10];
}
