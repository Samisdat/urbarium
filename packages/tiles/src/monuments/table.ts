import { isInside, isListInside, pointOf } from './area.ts';
import { reasonFor } from './candidate.ts';
import { readRows } from './wikitext.ts';

import type { Point } from './area.ts';
import type { Reason } from './candidate.ts';
import type { LandMonument } from './land.ts';
import type { Row } from './wikitext.ts';

/** Closer than this it is perhaps the place that the map already has. */
const SAME_PLACE = 300;

interface KnownPlace extends Point {
    id: string;
    /** The entry only has the point of the village and still looks for its church. */
    seeksChurch: boolean;
}

export interface Candidate extends Pick<Row, 'name' | 'address' | 'built' | 'number' | 'hint'> {
    list: string;
    reason: Reason;
    point: Point | undefined;
    pointFrom: 'Wikipedia' | 'Land NRW' | '';
}

/** Rows of one list that are worth a look and do not lie outside the square. */
export function candidatesOf(list: string, wikitext: string): Candidate[] {
    const rows = readRows(wikitext).map(row => ({ row, point: pointOf(row) }));
    const isIn = isListInside(
        list,
        rows.flatMap(({ point }) => point ?? [])
    );
    return rows.flatMap(({ row, point }) => {
        const reason = reasonFor(row);
        if (reason === undefined || !(point === undefined ? isIn : isInside(point))) return [];
        const { name, address, built, number, hint } = row;
        return [
            {
                list,
                name,
                address,
                built,
                number,
                hint,
                reason,
                point,
                pointFrom: point === undefined ? '' : 'Wikipedia',
            },
        ];
    });
}

const key = (name: string) => name.toLowerCase().replaceAll(/[^\p{L}\d]/gu, '');

/** Adds a missing point only if exactly one monument of the state has the same name. */
export function withLandPoints(candidates: readonly Candidate[], land: readonly LandMonument[]): Candidate[] {
    const byName = new Map<string, LandMonument[]>();
    for (const monument of land) {
        const name = key(monument.name);
        byName.set(name, [...(byName.get(name) ?? []), monument]);
    }
    return candidates.map(candidate => {
        const [match, ...others] = candidate.point === undefined ? (byName.get(key(candidate.name)) ?? []) : [];
        if (match === undefined || others.length > 0) return candidate;
        return { ...candidate, point: { east: match.east, north: match.north }, pointFrom: 'Land NRW' };
    });
}

const HEAD = [
    [
        'Grund',
        'Name',
        'Bauzeit',
        'Beschreibung nennt',
        'Adresse',
        'Ost',
        'Nord',
        'Lage aus',
        'Nächster Ort',
        'Abstand in m',
        'Hinweis',
    ],
    ['Nummer', 'Liste', 'Link'],
].flat();
const ORDER: readonly Reason[] = ['Bauzeit', 'Beschreibung', 'Stichwort'];

/** Quotes for spreadsheets. A leading = + - @ would be run as a formula there. */
const cell = (value: string | number) => {
    const text = String(value);
    return `"${(typeof value === 'string' && /^[=+\-@]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

function nearest(point: Point | undefined, places: readonly KnownPlace[]) {
    if (point === undefined) return undefined;
    return places
        .map(place => ({ place, metres: Math.round(Math.hypot(place.east - point.east, place.north - point.north)) }))
        .sort((a, b) => a.metres - b.metres)[0];
}

function noteFor(name: string, next: ReturnType<typeof nearest>): string {
    if (next === undefined) return 'Lage fehlt';
    if (next.place.seeksChurch && next.metres < 2000 && /kirch/i.test(name)) return 'Kirchenlage des Orts ist offen';
    return next.metres <= SAME_PLACE ? 'nahe an eingetragenem Ort' : 'neu';
}

export function toCsv(candidates: readonly Candidate[], places: readonly KnownPlace[]): string {
    const lines = candidates
        .toSorted(
            (a, b) =>
                ORDER.indexOf(a.reason) - ORDER.indexOf(b.reason) ||
                a.list.localeCompare(b.list, 'de') ||
                a.name.localeCompare(b.name, 'de')
        )
        .map(({ reason, name, built, hint, address, point, pointFrom, number, list }) => {
            const next = nearest(point, places);
            const link = `https://de.wikipedia.org/wiki/${encodeURIComponent(list.replaceAll(' ', '_'))}`;
            const where = [point?.east ?? '', point?.north ?? '', pointFrom, next?.place.id ?? '', next?.metres ?? ''];
            return [reason, name, built, hint, address, ...where, noteFor(name, next), number, list, link];
        });
    return `\uFEFF${[HEAD, ...lines].map(line => line.map(cell).join(';')).join('\n')}\n`;
}
