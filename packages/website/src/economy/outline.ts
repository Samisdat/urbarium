import type { Hamlet, Outline, Records } from './ledger.ts';
import type { Settlement } from '@urbarium/data';
import type { Part } from '@urbarium/scene';

const isSmall = (house: string) => house === 'bauer' || house === 'pfarrhof';
const KINDS = { weiler: 'Weiler', kirchdorf: 'Kirchdorf', fronhof: 'Dorf', burg: 'Kotten bei' } as const;

/** A family of knights with its horses lives in a castle, as in Schöller. */
const knightsOf = ({ family }: Settlement, castle: string | undefined): Hamlet['homes'] =>
    family === undefined || castle === undefined
        ? []
        : [{ id: castle, estate: { kind: 'ritter', family, wifeFrom: 'offen' } }];

/**
 * The houses without a place on the map. In a hamlet the farms lie apart, so everybody keeps his animals at home.
 * Small farmers and the priest plough together, one horse each, as in Düssel (ADR 0044).
 */
function hamletOf(settlement: Settlement): Hamlet {
    const { houses } = settlement;
    const manor = houses.find(({ rank }) => rank.value === 'fronhof');
    const small = houses.filter(({ rank }) => isSmall(rank.value)).map(({ id }) => id);
    return {
        name: settlement.name,
        furlongs: [],
        hasCommonHerd: settlement.kind !== 'weiler',
        manor: manor && { id: manor.id, lord: settlement.lords.map(({ share }) => share).join(', ') },
        ...(settlement.estate && { barn: settlement.estate.tithe }),
        homes: [
            ...knightsOf(settlement, manor?.id),
            ...houses.flatMap(({ id, craft }) => (craft === undefined ? [] : [{ id, trade: craft.value }])),
        ],
        parts: houses.map(({ id, name, rank: { value: house, reason } }): Part => ({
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

/** What a village that has only its houses brings into the economy (ADR 0051, stage 2). */
export function sketchOf(settlement: Settlement, lords: Records['lords']): { scene: Hamlet; outline: Outline } {
    const { houses } = settlement;
    const nameOf = (lord: string) => lords[lord]?.name ?? lord;
    const [first] = settlement.lords;
    /** One lord owns everything, unless the file says it house by house. */
    const lordOf = ({ lord }: Settlement['houses'][number]) =>
        lord?.value ?? (houses.some(house => house.lord !== undefined) ? undefined : first?.lord);
    return {
        scene: hamletOf(settlement),
        outline: {
            kind: houses.length === 1 ? 'Einzelhof' : KINDS[settlement.kind],
            landlords: Object.fromEntries(
                houses.flatMap(house => {
                    const lord = lordOf(house);
                    return lord === undefined ? [] : [[house.id, nameOf(lord)]];
                })
            ),
            ...(settlement.estate && first && { estate: { ...settlement.estate, lord: nameOf(first.lord) } }),
            rents: Object.fromEntries(houses.flatMap(({ id, rent }) => (rent === undefined ? [] : [[id, rent.value]]))),
            reasons: Object.fromEntries(
                houses.map(({ id, rank: { reason, sources } }) => [id, { title: 'Haus', reason, sources }])
            ),
        },
    };
}
