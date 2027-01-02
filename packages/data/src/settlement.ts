import matter from 'gray-matter';
import { z } from 'zod';

import { FARMS, grainOf, needOf } from './economy.ts';
import { holds } from './period.ts';
import { linkSchema } from './projection.ts';
import { id, text } from './words.ts';

import type { Due } from './obligation.ts';
import type { Period } from './period.ts';
import type { Place } from './place.ts';
import type { ReadAll } from './society.ts';

/** What we assume for 1303, with the day Bastian agreed to it, if he did (ADR 0054). */
const assumed = { basis: z.literal('annahme'), ...linkSchema.shape, accepted: z.iso.date().optional() };
const assumption = z.strictObject(assumed);
/** What a script worked out, with the file in data/projections that says how (ADR 0020). */
const projected = { basis: z.literal('regel'), rule: id, ...linkSchema.shape };
/** What a source says: the place and its mention, as in "ruetzkausen#um 1150". */
const proven = {
    basis: z.literal('aussage'),
    mention: z.string().regex(/^[a-z0-9-]+#(?:um )?\d+$/, 'Ort und Jahr der Nennung, etwa „ruetzkausen#um 1150“'),
    reason: text.optional(),
};

/** What the lot decided, with the name it was drawn from, so the same draw can be made again. */
const drawn = { basis: z.literal('wurf'), lot: text, ...linkSchema.shape };

const point = z.tuple([z.number(), z.number()]);
const siteSchema = z.strictObject({
    /** East and north in metres. */
    at: point,
    angle: z.number(),
    /** Mirrored, so neighbours do not look the same. */
    mirror: z.boolean().default(false),
    /** Neighbours share one fence, which then belongs to the surroundings. */
    fenced: z.boolean().default(true),
    /** Works its own land and has no strips in the fields of the village. */
    alone: z.boolean().default(false),
    /** From the yard to the next way. */
    access: z.array(point).min(2),
});

const rankSchema = z.enum(['koetter', 'bauer', 'grosser-bauer', 'fronhof', 'pfarrhof', 'rittersitz']);
const houseSchema = z.strictObject({
    /** Never changes, because the people of the house are drawn from it. Begins with the settlement, but for OLD_IDS. */
    id,
    name: text,
    /** No source knows our ranks, so this is never a statement. */
    rank: z.discriminatedUnion('basis', [
        z.strictObject({ ...assumed, value: rankSchema }),
        z.strictObject({ ...projected, value: rankSchema }),
    ]),
    /** East and north in metres, if the settlement has no place on the map. About 50 m exact. */
    at: point.optional(),
    /** Why it stands at `at`, if it does not stand where a farm stood in 1846. */
    placed: z.strictObject(drawn).optional(),
    /** In pence. */
    rent: z
        .discriminatedUnion('basis', [
            z.strictObject({ ...assumed, value: z.number().positive() }),
            /** Who pays it in the dues of the place. */
            z.strictObject({ ...proven, value: z.number().positive(), payer: text }),
        ])
        .optional(),
    /** Only there if the lords of the settlement do not own every house. */
    lord: z
        .discriminatedUnion('basis', [
            z.strictObject({ ...assumed, value: id }),
            z.strictObject({ ...proven, value: id }),
        ])
        .optional(),
    /** What somebody in the house does besides farming. */
    craft: assumption.extend({ value: z.enum(['schmied', 'mueller', 'kalkbrenner', 'hirte']) }).optional(),
    /** Knights live there, a file in data/families. The wife comes from the seat of another family. */
    knights: z.strictObject({ family: id, wifeFrom: text }).optional(),
    /** Named after farm or work, like in the lists of Gerresheim. */
    byname: text.optional(),
    /** What the people do, where the usual words do not fit. */
    work: z.strictObject({ mann: text.optional(), frau: text.optional(), knecht: text.optional() }).optional(),
    /** Houses that plough with it, one horse each, because none of them can feed two (ADR 0044). */
    team: z.array(id).min(1).optional(),
    /** Where a script draws the farm, from stage 4 on. What is built by hand has none. */
    site: siteSchema.optional(),
});
const estateSchema = z.strictObject({
    /** Who lives around and owes the manor something, in words. */
    farms: text,
    /** Houses around that owe the tithe, tonnes of one of them in a middling year and the share that stays. */
    tithe: assumption.extend({
        around: z.number().positive(),
        tonnes: z.number().positive(),
        kept: z.number().min(0).max(1),
    }),
    /** Pence of those around. */
    rent: assumption.extend({ pence: z.number().positive() }),
    /** Days a year of one farm in the village, and of all around together. */
    service: assumption.extend({ days: z.number().positive(), around: z.number().min(0) }),
});
export type Estate = z.infer<typeof estateSchema>;

const settlementSchema = z.strictObject({
    name: text,
    /** Missing for farms that no source names. Then each house says where it stands. */
    place: id.optional(),
    kind: z.enum(['weiler', 'kirchdorf', 'fronhof', 'burg']),
    /** How far it is: 1 is this file, 2 has an economy, 4 a plan, 5 people and 6 pictures (ADR 0051). */
    stage: z.number().int().min(1).max(6),
    houses: z.array(houseSchema).min(1),
    /** Who owns the land, as far as anybody knows. */
    lords: z.array(
        z.discriminatedUnion('basis', [
            z.strictObject({ ...assumed, lord: id, share: text }),
            z.strictObject({ ...proven, lord: id, share: text }),
        ])
    ),
    /** What a manor gets from the village and from farms around it, and what of it goes on to its lord. */
    estate: estateSchema.optional(),
    /** What goes in or out every year and is not in the model yet. */
    ties: z.array(linkSchema.extend({ name: text })),
    /** What is open, with the proposal that holds until somebody knows better, and the day Bastian agreed to it. */
    open: z.array(z.strictObject({ question: text, proposal: text, accepted: z.iso.date().optional() })),
});

/** A village, hamlet or farm in one file. Every stage adds to it, none begins a new format (ADR 0054). */
export type Settlement = z.infer<typeof settlementSchema> & { id: string };
type House = Settlement['houses'][number];

/** Tonnes of grain that a house has left or lacks in a middling year, before dues and wages. */
function restOf({ rank: { value } }: Pick<House, 'rank'>): number {
    // Knights live on money and on what their fief delivers (step 20).
    if (value === 'rittersitz') return 0;
    const rank = value === 'pfarrhof' ? 'bauer' : value;
    // Small farmers share a team, so each keeps one horse (ADR 0044).
    return grainOf(FARMS[rank].hectares) - needOf(rank, rank === 'bauer' ? 1 : undefined);
}

/** The grain that is left over or lacking, kept apart because nobody gives it away for nothing. */
export function previewOf({ houses }: { houses: readonly Pick<House, 'rank'>[] }) {
    const rests = houses.map(restOf);
    const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
    return {
        left: sum(rests.filter(rest => rest > 0)),
        lacking: sum(rests.filter(rest => rest < 0).map(rest => -rest)),
    };
}

/** Everything that rests on a statement or an assumption, with a name for messages. */
const claimsOf = ({ houses, lords, estate }: Settlement) => [
    ...houses.flatMap(({ id: house, rank, placed, rent, lord, craft }) =>
        Object.entries({ rank, placed, rent, lord, craft }).flatMap(([field, claim]) =>
            claim === undefined ? [] : [{ about: `${house}, ${field}`, claim }]
        )
    ),
    ...lords.map(claim => ({ about: `Grundherr „${claim.lord}“`, claim })),
    ...(estate === undefined
        ? []
        : [estate.tithe, estate.rent, estate.service].map(claim => ({ about: 'estate', claim }))),
];

/** How many assumptions there are, and how many of them Bastian has agreed to. */
export function assumptionsOf(settlement: Settlement) {
    // Houses share an assumption in the file, so it counts once.
    const unique = new Map(
        claimsOf(settlement).flatMap(({ claim }) =>
            claim.basis === 'annahme' ? [[`${claim.reason} ${claim.sources.join(' ')}`, claim]] : []
        )
    );
    return {
        all: unique.size,
        accepted: [...unique.values()].filter(({ accepted }) => accepted !== undefined).length,
    };
}

/** Their people were drawn before ids began with the settlement (ADR 0054). */
const OLD_IDS = new Set(['duessel', 'schoeller']);

function checkHouses({ id, place, houses }: Settlement): void {
    if (place === undefined && houses.some(({ at }) => at === undefined)) {
        throw new Error('ohne „place“ braucht jedes Haus „at“');
    }
    const lost = houses.find(({ at, placed }) => placed !== undefined && at === undefined);
    if (lost !== undefined) throw new Error(`„${lost.id}“: „placed“ braucht „at“`);
    const seen = new Set<string>();
    for (const { id: house, rank, craft, site, team = [] } of houses) {
        if (!OLD_IDS.has(id) && !house.startsWith(`${id}-`)) throw new Error(`„${house}“ muss mit „${id}-“ beginnen`);
        if (seen.has(house)) throw new Error(`„${house}“ gibt es zweimal`);
        seen.add(house);
        if (craft !== undefined && rank.value !== 'koetter')
            throw new Error(`„${house}“: ein Gewerk hat nur ein Kötter`);
        if (site !== undefined && (rank.value === 'pfarrhof' || rank.value === 'rittersitz')) {
            throw new Error(`„${house}“: ${rank.value} wird von Hand gebaut und hat keine „site“`);
        }
        const stranger = team.find(other => other === house || !houses.some(known => known.id === other));
        if (stranger !== undefined) throw new Error(`„${house}“: „${stranger}“ kann nicht mitpflügen`);
    }
}

export function parseSettlement(id: string, markdown: string): Settlement {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    const settlement = { id, ...settlementSchema.parse(data) };
    if (settlement.stage >= 2 && settlement.kind === 'fronhof' && settlement.estate === undefined) {
        throw new Error('ein Fronhof braucht ab Stufe 2 „estate“');
    }
    if (settlement.kind === 'burg' && settlement.houses.every(({ knights }) => knights === undefined)) {
        throw new Error('in einer Burg wohnen Ritter, „knights“ fehlt');
    }
    checkHouses(settlement);
    return settlement;
}

const PENCE = { pfennig: 1, schilling: 12 } as const;
/** Pence a year that somebody owes according to one mention. What he may give instead of an animal is not counted. */
const penceOf = (dues: readonly Due[], title: string, payer: string) =>
    dues
        .filter(({ good, mention, from }) => good === 'geld' && mention.title === title && from?.includes(payer))
        .reduce((sum, { amount = 0, unit, every = 1 }) => {
            const worth = unit === 'pfennig' || unit === 'schilling' ? PENCE[unit] : 0;
            return sum + (amount * worth) / every;
        }, 0);

type KnownPlace = Pick<Place, 'id' | 'mentions' | 'dues'>;

/** What a settlement takes from a source has to stand there (ADR 0054). */
function misquotes(settlement: Settlement, places: readonly KnownPlace[]): string[] {
    return claimsOf(settlement).flatMap(({ about, claim }) => {
        if (claim.basis !== 'aussage') return [];
        const [name, title = ''] = claim.mention.split('#');
        const place = places.find(({ id: known }) => known === name);
        const mention = place?.mentions.find(known => known.title === title);
        const at = `settlements/${settlement.id}: ${about}`;
        if (place === undefined || mention === undefined) return [`${at}: Nennung „${claim.mention}“ gibt es nicht`];
        if ('payer' in claim) {
            const pence = penceOf(place.dues, title, claim.payer);
            return pence === claim.value
                ? []
                : [
                      `${at}: „${claim.payer}“ zahlt nach „${claim.mention}“ ${pence} Pfennige, hier stehen ${claim.value}`,
                  ];
        }
        const lord = 'lord' in claim ? claim.lord : claim.value;
        return mention.lord === lord ? [] : [`${at}: „${claim.mention}“ nennt „${mention.lord ?? 'keinen'}“ als Herrn`];
    });
}

interface Known {
    readAll: ReadAll;
    placeExists: (id: string) => boolean;
    projectionExists: (id: string) => boolean;
    places: readonly KnownPlace[];
    lords: Record<string, unknown>;
    families: readonly { id: string }[];
    period: Period;
}

export function readSettlements({ readAll, placeExists, projectionExists, places, lords, families, period }: Known) {
    // The houses are assumed for 1303, so they say nothing about another year (ADR 0041).
    const settlements = holds(undefined, period) ? readAll('settlements', '.md', parseSettlement) : [];
    const ids = settlements.flatMap(({ houses }) => houses.map(({ id: house }) => house));
    const twice = new Set(ids.filter((house, index) => ids.indexOf(house) !== index));
    return {
        settlements,
        errors: settlements.flatMap(settlement => [
            ...settlement.houses.flatMap(({ id: house, knights }) => [
                ...(twice.has(house)
                    ? [`settlements/${settlement.id}: „${house}“ gibt es auch in einer anderen Siedlung`]
                    : []),
                ...(knights === undefined || families.some(({ id: family }) => family === knights.family)
                    ? []
                    : [`settlements/${settlement.id}: Familie „${knights.family}“ gibt es nicht`]),
            ]),
            ...settlement.houses.flatMap(({ id: house, rank }) =>
                rank.basis === 'annahme' || projectionExists(rank.rule)
                    ? []
                    : [`settlements/${settlement.id}: ${house}, Regel „${rank.rule}“ gibt es nicht`]
            ),
            ...(settlement.place === undefined || placeExists(settlement.place)
                ? []
                : [`settlements/${settlement.id}: Ort „${settlement.place}“ gibt es nicht`]),
            ...[
                ...settlement.lords.map(({ lord }) => lord),
                ...settlement.houses.flatMap(({ lord }) => (lord ? [lord.value] : [])),
            ]
                .filter(lord => !Object.hasOwn(lords, lord))
                .map(lord => `settlements/${settlement.id}: Grundherrn „${lord}“ gibt es nicht`),
            ...misquotes(settlement, places),
        ]),
        references: settlements.flatMap(settlement =>
            [...claimsOf(settlement).map(({ claim }) => claim), ...settlement.ties]
                .flatMap(link => ('sources' in link ? link.sources : []))
                .map(source => ({ id: `settlements/${settlement.id}`, source }))
        ),
    };
}
