import { EXTENT } from '@urbarium/grid';
import proj4 from 'proj4';

import type { Row } from './wikitext.ts';

const UTM32 = '+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs';

export interface Point {
    east: number;
    north: number;
}

export function pointOf({ latitude, longitude }: Pick<Row, 'latitude' | 'longitude'>): Point | undefined {
    if (latitude === undefined || longitude === undefined) return undefined;
    const [east, north] = proj4(UTM32, [longitude, latitude]);
    return { east: Math.round(east), north: Math.round(north) };
}

export const isInside = ({ east, north }: Point): boolean =>
    east >= EXTENT.west && east <= EXTENT.east && north >= EXTENT.south && north <= EXTENT.north;

/** Municipalities that lie in the square at least in part. Only asked for lists without any coordinate. */
const TOWNS = [
    ['Bergheim', 'Bergisch Gladbach', 'Bochum', 'Breckerfeld', 'Burscheid', 'Dormagen', 'Dortmund', 'Düsseldorf'],
    ['Duisburg', 'Engelskirchen', 'Ennepetal', 'Erkrath', 'Essen', 'Frechen', 'Gevelsberg', 'Haan', 'Hagen', 'Halver'],
    ['Hattingen', 'Heiligenhaus', 'Herdecke', 'Hilden', 'Hückeswagen', 'Köln', 'Kölner', 'Kürten', 'Langenfeld'],
    ['Leichlingen', 'Leverkusen', 'Lindlar', 'Meerbusch', 'Mettmann', 'Monheim', 'Mülheim', 'Neuss', 'Odenthal'],
    ['Overath', 'Pulheim', 'Radevormwald', 'Ratingen', 'Remscheid', 'Rommerskirchen', 'Schwelm', 'Solingen'],
    ['Sprockhövel', 'Velbert', 'Wermelskirchen', 'Wetter', 'Wipperfürth', 'Witten', 'Wuppertal', 'Wuppertaler'],
    ['Wülfrath'],
].flat();

/** Decides for the rows without a coordinate: most of the others lie inside, or the title names a town of the square. */
export function isListInside(title: string, points: readonly Point[]): boolean {
    if (points.length > 0) return points.filter(isInside).length * 2 >= points.length;
    const words = new Set(title.split(/[^\p{L}]+/u));
    return TOWNS.some(town => (town.includes(' ') ? title.includes(town) : words.has(town)));
}
