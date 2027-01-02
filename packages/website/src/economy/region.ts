import { helpersOf } from './helpers.ts';
import { ledgerOf } from './ledger.ts';
import { connect } from './neighbours.ts';
import { sketchOf } from './outline.ts';

import type { Ledger } from './book.ts';
import type { Hamlet, Records } from './ledger.ts';
import type { Settled } from './neighbours.ts';
import type { Place, Settlement, Village } from '@urbarium/data';
import type { Position, Scene } from '@urbarium/scene';

/** A village that has an economy, but no pictures yet. */
export interface Outlined {
    id: string;
    at: Position;
    ledger: Ledger;
}

interface Known {
    scenes: readonly Scene[];
    villages: readonly Village[];
    settlements: readonly Settlement[];
    places: readonly Pick<Place, 'id' | 'east' | 'north'>[];
    records: Records;
}

/** Its place on the map, or the middle of its houses. */
function positionOf({ id, place: name, houses }: Settlement, places: Known['places']): Position {
    const place = places.find(known => known.id === name);
    if (place !== undefined) return [place.east, place.north];
    const spots = houses.flatMap(({ at }) => (at === undefined ? [] : [at]));
    if (spots.length === 0) throw new Error(`settlements/${id}: der Ort hat keine Lage`);
    const mean = (axis: 0 | 1) => spots.reduce((sum, spot) => sum + spot[axis], 0) / spots.length;
    return [mean(0), mean(1)];
}

/** Metres that somebody leads a horse to plough with a neighbour, about a quarter of an hour. Assumed (ADR 0052). */
const TO_PLOUGH = 1000;

/**
 * A small farm without another one in its hamlet ploughs with the nearest one around, so it also keeps one horse and not
 * two. Large farms have a team of their own. In a drawn village only the farm outside of its three fields is free to do so,
 * the others plough together already.
 */
function withTeams<T extends Settled>(villages: readonly T[]): T[] {
    const isSmall = ({ kind, rank }: Hamlet['parts'][number]) => kind === 'pfarrhof' || rank === 'bauer';
    const partnerIn = ({ scene }: T) =>
        scene.parts.find(part => isSmall(part) && part.team === undefined) ??
        ('centre' in scene ? undefined : scene.parts.find(isSmall));
    return villages.map(village => {
        const [partner] = villages
            .filter(other => other !== village)
            .map(other => ({
                id: partnerIn(other)?.id,
                away: Math.hypot(other.at[0] - village.at[0], other.at[1] - village.at[1]),
            }))
            .toSorted((a, b) => a.away - b.away)
            .flatMap(({ id, away }) => (id === undefined || away > TO_PLOUGH ? [] : [{ id }]));
        if (partner === undefined) return village;
        const parts = village.scene.parts.map(part =>
            isSmall(part) && part.team === undefined ? { ...part, team: [partner.id] } : part
        );
        return { ...village, scene: { ...village.scene, parts } };
    });
}

/** The economy of all villages at once, because each one depends on its neighbours (ADR 0052). */
export function regionOf({ scenes, villages, settlements, places, records }: Known) {
    const alone = settlements
        // Where a scene exists, its drawn fields count.
        .filter(({ id, stage }) => stage >= 2 && !scenes.some(scene => scene.id === id))
        .map(settlement => ({
            id: settlement.id,
            at: positionOf(settlement, places),
            ...sketchOf(settlement, records.lords),
        }));
    const drawn = scenes.map((scene: Hamlet & Scene) => ({ id: scene.id, at: scene.centre, scene }));
    const settled = connect(withTeams([...drawn, ...alone]), records);
    const found = <T extends { id: string }>(list: readonly T[], id: string) => list.find(entry => entry.id === id);
    const withLedger = (village: (typeof settled)[number]) => {
        const { id, scene, links } = village;
        const outline = found(alone, id)?.outline;
        const about = { village: found(villages, id), links, ...(outline && { outline }) };
        return { ...village, ledger: ledgerOf(scene, records, about) };
    };
    // Only the finished books say who still lacks hands, so they are written twice.
    const first = settled.map(withLedger);
    const helpers = helpersOf(first);
    const all = settled.map(village => {
        const { help, links } = found(helpers, village.id) ?? {};
        return withLedger({
            ...village,
            scene: { ...village.scene, ...(help && { help }) },
            links: [...village.links, ...(links ?? [])],
        });
    });
    const byName = (a: Outlined, b: Outlined) => a.ledger.village.localeCompare(b.ledger.village, 'de');
    return {
        /** Villages with a scene, in the order of the scenes. */
        drawn: all.filter(({ id }) => found(scenes, id) !== undefined),
        outlines: all
            .flatMap(({ id, at, ledger }): Outlined[] => (ledger.isOutline ? [{ id, at, ledger }] : []))
            .toSorted(byName),
    };
}
