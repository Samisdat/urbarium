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
/** What a source says: the place and its mention, as in "ruetzkausen#um 1150". */
const proven = {
    basis: z.literal('aussage'),
    mention: z.string().regex(/^[a-z0-9-]+#(?:um )?\d+$/, 'Ort und Jahr der Nennung, etwa „ruetzkausen#um 1150“'),
    reason: text.optional(),
};

const houseSchema = z.strictObject({
    /** Begins with the settlement and never changes, because the people of the house are drawn from it. */
    id,
    name: text,
    /** No source knows our ranks, so this is never a statement. */
    rank: assumption.extend({ value: z.enum(['koetter', 'bauer', 'grosser-bauer', 'fronhof', 'pfarrhof']) }),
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
    place: id,
    kind: z.enum(['weiler', 'kirchdorf', 'fronhof', 'burg']),
    /** The family of knights that lives in a castle, a file in data/families. */
    family: id.optional(),
    /** How far the village is: 1 is this page, 2 has an economy (ADR 0051). */
    stage: z.union([z.literal(1), z.literal(2)]),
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
    ...houses.flatMap(({ id: house, rank, rent, lord, craft }) =>
        Object.entries({ rank, rent, lord, craft }).flatMap(([field, claim]) =>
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

function parseSettlement(id: string, markdown: string): Settlement {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    const settlement = { id, ...settlementSchema.parse(data) };
    if (settlement.stage === 2 && settlement.kind === 'fronhof' && settlement.estate === undefined) {
        throw new Error('ein Fronhof braucht ab Stufe 2 „estate“');
    }
    if ((settlement.kind === 'burg') !== (settlement.family !== undefined)) {
        throw new Error('„family“ gehört zu einer Burg');
    }
    const seen = new Set<string>();
    for (const { id: house, rank, craft } of settlement.houses) {
        if (!house.startsWith(`${id}-`)) throw new Error(`„${house}“ muss mit „${id}-“ beginnen`);
        if (seen.has(house)) throw new Error(`„${house}“ gibt es zweimal`);
        seen.add(house);
        if (craft !== undefined && rank.value !== 'koetter')
            throw new Error(`„${house}“: ein Gewerk hat nur ein Kötter`);
    }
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
    places: readonly KnownPlace[];
    lords: Record<string, unknown>;
    period: Period;
}

export function readSettlements({ readAll, placeExists, places, lords, period }: Known) {
    // The houses are assumed for 1303, so they say nothing about another year (ADR 0041).
    const settlements = holds(undefined, period) ? readAll('settlements', '.md', parseSettlement) : [];
    return {
        settlements,
        errors: settlements.flatMap(settlement => [
            ...(placeExists(settlement.place)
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
