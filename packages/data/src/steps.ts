import type { Dataset } from './load.ts';
import type { PlaceKind } from './schema.ts';

/** Something a person can judge, for example a place or a brook. */
export interface Entry {
    id: string;
    name: string;
    /** Where it counts. A line belongs to the sheet of its middle, so it is never drawn twice. */
    at: readonly [east: number, north: number] | undefined;
    /** The file in the repository. */
    file: string;
    /** solarsteinn reads Markdown. Other files are written out as a list, with this text. */
    note?: string | undefined;
}

export interface Step {
    /** Like the file in docs/steps, without its ending. */
    id: string;
    /** Whether it runs sheet by sheet or once for the whole area. */
    area: 'sheet' | 'whole';
    entries: (data: Dataset) => Entry[];
}

const placesWith =
    (...kinds: PlaceKind[]) =>
    (data: Dataset): Entry[] =>
        data.places.filter(({ kind }) => kinds.includes(kind)).map(toEntry);

const toEntry = ({ id, name, east, north }: Dataset['places'][number]): Entry => ({
    id,
    name,
    at: [east, north],
    file: `data/places/${id}.md`,
});

const linesWith =
    (isMeant: (line: Dataset['lines'][number]) => boolean) =>
    ({ lines }: Dataset): Entry[] =>
        lines.filter(isMeant).map(({ id, name, points, reason }) => ({
            id,
            name,
            at: points[Math.floor(points.length / 2)],
            file: `data/lines/${id}.geojson`,
            note: reason,
        }));

const findings = ({ findings: { usages, activities } }: Dataset): Entry[] =>
    [...usages, ...activities].map(({ id, name, east, north }) => ({
        id,
        name,
        at: [east, north],
        file: `data/findings/${id}.md`,
    }));

/** Woods have no name. The first corner tells them apart. */
const woods = ({ areas }: Dataset): Entry[] =>
    areas.flatMap(({ id, rings }) =>
        rings.flatMap(([corner]) =>
            corner === undefined
                ? []
                : [
                      {
                          id: `${id}-${corner.join('-')}`,
                          name: `Waldfläche bei ${corner.join(', ')}`,
                          at: corner,
                          file: `data/areas/${id}.geojson`,
                          note: 'Umriss der Waldfläche mit der Uraufnahme vergleichen.',
                      },
                  ]
        )
    );

/** Farmsteads without a name of their own, read from the map of 1846. */
const farmsteads = ({ farms }: Dataset): Entry[] =>
    farms.map(spot => ({
        id: `hofstelle-${spot.join('-')}`,
        name: `Hofstelle bei ${spot.join(', ')}`,
        at: spot,
        file: 'data/farms',
        note: 'Mit der Uraufnahme vergleichen: Steht dort eine Hofstelle?',
    }));

const namedFarms = placesWith('hof');

/** The steps that already leave entries behind. The others follow with their data (docs/steps). */
export const STEPS: readonly Step[] = [
    { id: '03-fluesse', area: 'whole', entries: linesWith(({ kind }) => kind === 'fluss') },
    { id: '04-baeche', area: 'sheet', entries: linesWith(({ kind }) => kind === 'bach') },
    { id: '05-waldhinweise', area: 'sheet', entries: data => [...findings(data), ...woods(data)] },
    {
        id: '06-fernstrassen',
        area: 'whole',
        entries: ({ roads }) => roads.map(({ id, name }) => ({ id, name, at: undefined, file: `data/roads/${id}.md` })),
    },
    { id: '07-burgen', area: 'whole', entries: placesWith('burg', 'ruine') },
    { id: '08-staedte', area: 'whole', entries: placesWith('stadt') },
    { id: '09-kirchen-und-kloester', area: 'whole', entries: placesWith('pfarrkirche', 'kloster', 'stift') },
    { id: '10-doerfer', area: 'sheet', entries: placesWith('dorf', 'weiler') },
    { id: '11-hoefe', area: 'sheet', entries: data => [...namedFarms(data), ...farmsteads(data)] },
    { id: '12-bergwerke', area: 'whole', entries: placesWith('bergwerk') },
    { id: '13-muehlen', area: 'sheet', entries: placesWith('muehle') },
    { id: '14-zollstellen', area: 'whole', entries: placesWith('rheinzoll', 'landzoll') },
    {
        id: '15-grundherren-und-gerichte',
        area: 'whole',
        entries: ({ places }) =>
            places.filter(({ kind, lord }) => kind === 'gericht' || lord !== undefined).map(toEntry),
    },
    { id: '17-kleine-wege', area: 'sheet', entries: linesWith(({ kind }) => kind === 'weg') },
];
