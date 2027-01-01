import { ledgerOf } from './ledger.ts';

import type { Barn } from '../scene/barn.ts';
import type { Ledger } from './book.ts';
import type { Hamlet, Records } from './ledger.ts';
import type { Profile } from '@urbarium/data';
import type { Part } from '@urbarium/scene';

/** A village that has an economy, but no pictures yet. */
export interface Outlined {
    id: string;
    ledger: Ledger;
}

/** Every house of a profile with the id it has in the economy. */
const housesOf = ({ id, households }: Profile) =>
    households.flatMap(({ house, houses = [], reason, sources }) =>
        houses.map(({ name, rent, lord }, index) => ({
            id: `${id}-${house}-${index + 1}`,
            house,
            name,
            rent,
            lord,
            reason,
            sources,
        }))
    );

const isSmall = (house: string) => house === 'bauer' || house === 'pfarrhof';
const KINDS = { weiler: 'Weiler', kirchdorf: 'Kirchdorf', fronhof: 'Dorf' } as const;

/** Houses that owe the tithe to the manor, without those of the village. */
function barnFor({ estate, households }: Profile): Barn | undefined {
    if (estate === undefined) return undefined;
    const { houses, tonnes, kept } = estate.tithe;
    const village = households.filter(({ house }) => house !== 'fronhof').reduce((sum, { count }) => sum + count, 0);
    return { around: houses - village, tonnes, kept };
}

/**
 * The houses without a place on the map. In a hamlet the farms lie apart, so everybody keeps his animals at home.
 * Small farmers and the priest plough together, one horse each, as in Düssel (ADR 0044).
 */
function hamletOf(profile: Profile): Hamlet {
    const houses = housesOf(profile);
    const manor = houses.find(({ house }) => house === 'fronhof');
    const barn = barnFor(profile);
    const small = houses.filter(({ house }) => isSmall(house)).map(({ id }) => id);
    return {
        name: profile.name,
        furlongs: [],
        hasCommonHerd: profile.kind !== 'weiler',
        manor: manor && { id: manor.id, lord: profile.lords.map(({ share }) => share).join(', ') },
        ...(barn && { barn }),
        homes: houses
            .filter(({ house }) => house === 'koetter')
            .flatMap(({ id }, index) => {
                const trade = profile.crafts[index]?.trade;
                return trade === undefined ? [] : [{ id, trade }];
            }),
        parts: houses.map(({ id, house, name, reason }): Part => ({
            id,
            name,
            reason,
            by: 'hand',
            things: [],
            kind: house === 'pfarrhof' ? 'pfarrhof' : 'hof',
            ...(house !== 'pfarrhof' && { rank: house }),
            ...(isSmall(house) && small.length > 1 && { team: small.filter(other => other !== id) }),
        })),
    };
}

/** The economy of a village that has only a profile (ADR 0051, stage 2). */
function outlineOf(profile: Profile, records: Records): Outlined {
    const houses = housesOf(profile);
    const nameOf = (lord: string) => records.lords[lord]?.name ?? lord;
    const [first] = profile.lords;
    /** One lord owns everything, unless the profile says it house by house. */
    const lordOf = ({ lord }: { lord: string | undefined }) =>
        lord ?? (houses.some(house => house.lord !== undefined) ? undefined : first?.lord);
    return {
        id: profile.id,
        ledger: ledgerOf(hamletOf(profile), records, undefined, {
            kind: KINDS[profile.kind],
            landlords: Object.fromEntries(
                houses.flatMap(house => {
                    const lord = lordOf(house);
                    return lord === undefined ? [] : [[house.id, nameOf(lord)]];
                })
            ),
            ...(profile.estate && first && { estate: { ...profile.estate, lord: nameOf(first.lord) } }),
            rents: Object.fromEntries(houses.flatMap(({ id, rent }) => (rent === undefined ? [] : [[id, rent]]))),
            reasons: Object.fromEntries(
                houses.map(({ id, reason, sources }) => [id, { title: 'Haus', reason, sources }])
            ),
        }),
    };
}

/** All villages that have come so far. */
export const outlinesOf = (profiles: readonly Profile[], records: Records): Outlined[] =>
    profiles.filter(({ stage }) => stage === 2).map(profile => outlineOf(profile, records));
