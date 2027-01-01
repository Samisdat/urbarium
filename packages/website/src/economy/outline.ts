import { ledgerOf } from './ledger.ts';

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
        houses.map(({ name, rent }, index) => ({
            id: `${id}-${house}-${index + 1}`,
            house,
            name,
            rent,
            reason,
            sources,
        }))
    );

/**
 * The houses without a place on the map. Nobody has strips in common fields, so everybody keeps his animals at home.
 * Small farmers plough together, one horse each, as in Düssel (ADR 0044).
 */
function hamletOf(profile: Profile): Hamlet {
    if (profile.kind !== 'weiler') {
        throw new Error(`profiles/${profile.id}: Stufe 2 kann bisher nur Weiler aus Einzelhöfen`);
    }
    const houses = housesOf(profile);
    const small = houses.filter(({ house }) => house === 'bauer').map(({ id }) => id);
    return {
        name: profile.name,
        furlongs: [],
        manor: undefined,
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
            ...(house === 'bauer' && small.length > 1 && { team: small.filter(other => other !== id) }),
        })),
    };
}

/** The economy of a village that has only a profile (ADR 0051, stage 2). */
function outlineOf(profile: Profile, records: Records): Outlined {
    const houses = housesOf(profile);
    const [lord, ...others] = profile.lords;
    return {
        id: profile.id,
        ledger: ledgerOf(hamletOf(profile), records, undefined, {
            kind: 'Weiler',
            // With more than one of them the page would have to say who gets what.
            landlord: lord && others.length === 0 ? records.lords[lord.lord]?.name : undefined,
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
