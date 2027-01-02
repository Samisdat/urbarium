import { toLines } from '../geometry.ts';
import { directionOf, numbered, slug } from './name.ts';

import type { Landmark } from './name.ts';
import type { Farmstead, Rank } from './place.ts';
import type { Dataset } from '@urbarium/data';
import type { Point } from '@urbarium/grid';

/** A hamlet is no wider than this, so its farms can share a plough and its cottagers reach their work in minutes. */
const WIDEST = 600;
/** Nobody builds closer to a way or a brook. */
const CLEAR = 25;
/** A brook or a road this close gives the name. */
const BESIDE = 150;

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Joins the nearest farms again and again, as long as everybody in a hamlet stays close to everybody else. */
export function hamletsOf<T extends Point>(farms: readonly T[]): T[][] {
    let hamlets = farms.map(farm => [farm]);
    const width = (a: readonly T[], b: readonly T[]) =>
        Math.max(...a.flatMap(farm => b.map(other => distance(farm, other))));
    for (;;) {
        const [nearest] = hamlets
            .flatMap((a, index) => hamlets.slice(index + 1).map(b => ({ a, b, wide: width(a, b) })))
            .filter(({ wide }) => wide <= WIDEST)
            .toSorted((one, two) => one.wide - two.wide);
        if (nearest === undefined) return hamlets;
        const { a, b } = nearest;
        hamlets = hamlets.flatMap(hamlet => (hamlet === a ? [[...a, ...b]] : hamlet === b ? [] : [hamlet]));
    }
}

/** The nearest spot with room between the house and every line, searched in growing circles. */
export function clearOf(farm: Point, lines: readonly (readonly Point[])[]): Point {
    for (let reach = 0; reach <= 100; reach += 5) {
        const ring = Array.from({ length: reach === 0 ? 1 : 16 }, (_, step) => ({
            x: Math.round(farm.x + reach * Math.cos((step * Math.PI) / 8)),
            y: Math.round(farm.y + reach * Math.sin((step * Math.PI) / 8)),
        }));
        const spot = ring.find(candidate => toLines(candidate, lines) >= CLEAR);
        if (spot !== undefined) return spot;
    }
    throw new Error(`no room near ${farm.x}, ${farm.y}`);
}

export function wordFor(farms: readonly Pick<Farmstead, 'rank'>[]): string {
    const isCottage = farms.every(({ rank }) => rank === 'koetter');
    if (farms.length === 1) return isCottage ? 'Kotten' : 'Hof';
    return isCottage ? 'Kotten' : 'Höfe';
}

/** Kinds of places that give a direction. A name that begins with „Hof“ would not fit behind „von“. */
const NAMED = new Set<string>(['dorf', 'weiler', 'hof', 'stadt']);

/** Names that people can know without our map: no brook that we only computed. */
const KNOWN_LINES: Record<string, string> = {
    'Mettmanner Bach': 'am Mettmanner Bach',
    'Düssel (Fluss)': 'an der Düssel',
    'Kölnische Landstraße': 'an der Landstraße',
};

export function landmarksOf(farms: readonly Point[], { lines, places }: Pick<Dataset, 'lines' | 'places'>): Landmark[] {
    const middle = {
        x: farms.reduce((sum, { x }) => sum + x, 0) / farms.length,
        y: farms.reduce((sum, { y }) => sum + y, 0) / farms.length,
    };
    return [
        ...lines.flatMap(({ name, points }) => {
            const words =
                KNOWN_LINES[name] ?? (name.startsWith('Kölnische Landstraße') ? 'an der Landstraße' : undefined);
            const line = points.map(([x, y]) => ({ x, y }));
            const away = Math.min(...farms.map(farm => toLines(farm, [line])));
            return words === undefined || away > BESIDE ? [] : [{ words, distance: away }];
        }),
        ...places
            .filter(({ kind, name }) => NAMED.has(kind) && !/^(?:Hof|Fronhof) /.test(name))
            .map(({ name, east, north }) => {
                const place = { x: east, y: north };
                return { words: `${directionOf(place, middle)} von ${name}`, distance: distance(place, middle) };
            }),
    ];
}

const HOUSE: Record<Rank, string> = { 'grosser-bauer': 'Großer Hof', bauer: 'Hof', koetter: 'Kotten' };
const REASON: Record<Rank, string> = {
    'grosser-bauer': 'Hochgerechnet. Hier liegt viel guter Boden beieinander, und 1846 stand an dieser Stelle ein Hof.',
    bauer: 'Hochgerechnet. Der Boden reicht für einen ganzen Hof, und 1846 stand an dieser Stelle einer.',
    koetter: 'Hochgerechnet. Nah an einem Hof, der Arbeit gibt, und 1846 stand an dieser Stelle ein Haus.',
};

/** For places that were given up later. The lot chose them, so nothing of 1846 speaks for them. */
const DRAWN: Record<Rank, string> = {
    'grosser-bauer': 'Hochgerechnet. Hier liegt Land für einen großen Hof.',
    bauer: 'Hochgerechnet. Hier liegt Land für einen ganzen Hof.',
    koetter: 'Hochgerechnet. Höchstens 600 m von einem Hof, der Arbeit gibt.',
};
const PLACED =
    'Gewürfelt. 1846 stand hier nichts, der Hof wurde später aufgegeben. Nähe zum Bach und Mulden erhöhten nur die Chance.';

/** The file for data/settlements. With `lot` the farms stand where the lot put them. */
export function settlementText(
    name: string,
    farms: readonly Pick<Farmstead, 'x' | 'y' | 'rank'>[],
    lot?: string
): string {
    const reasons = lot === undefined ? REASON : DRAWN;
    const houses = farms.map((farm, index) => {
        const same = farms.filter(({ rank }) => rank === farm.rank);
        const house = numbered(HOUSE[farm.rank], same.indexOf(farm), same.length);
        const isFirst = farms.findIndex(({ rank }) => rank === farm.rank) === index;
        const rank = isFirst
            ? [
                  `    rank:${same.length > 1 ? ` &${farm.rank}` : ''}`,
                  `      value: ${farm.rank}`,
                  '      basis: regel',
                  '      rule: einzelhof',
                  `      reason: ${JSON.stringify(reasons[farm.rank])}`,
                  `      sources: [${lot === undefined ? 'uraufnahme-1846, ' : ''}bodenkarte-bk50]`,
              ]
            : [`    rank: *${farm.rank}`];
        return [
            `  - id: ${slug(`${name} ${house}`)}`,
            `    name: ${house}`,
            `    at: [${farm.x}, ${farm.y}]`,
            ...(lot === undefined
                ? []
                : index === 0
                  ? [
                        `    placed:${farms.length > 1 ? ' &placed' : ''}`,
                        '      basis: wurf',
                        `      lot: ${lot}`,
                        `      reason: ${JSON.stringify(PLACED)}`,
                        '      sources: [uraufnahme-1846, geobasis-dgm]',
                    ]
                  : ['    placed: *placed']),
            ...rank,
        ].join('\n');
    });
    return [
        '---',
        `name: ${name}`,
        'kind: weiler',
        'stage: 2',
        'houses:',
        ...houses,
        'lords: []',
        'ties: []',
        'open: []',
        '---',
        '',
    ].join('\n');
}
