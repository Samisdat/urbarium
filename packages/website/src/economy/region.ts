import { helpersOf } from './helpers.ts';
import { ledgerOf } from './ledger.ts';
import { connect } from './neighbours.ts';
import { sketchOf } from './outline.ts';

import type { Ledger } from './book.ts';
import type { Hamlet, Records } from './ledger.ts';
import type { Place, Settlement, Village } from '@urbarium/data';
import type { Position, Scene } from '@urbarium/scene';

/** A village that has an economy, but no pictures yet. */
export interface Outlined {
    id: string;
    ledger: Ledger;
}

interface Known {
    scenes: readonly Scene[];
    villages: readonly Village[];
    settlements: readonly Settlement[];
    places: readonly Pick<Place, 'id' | 'east' | 'north'>[];
    records: Records;
}

/** The economy of all villages at once, because each one depends on its neighbours (ADR 0052). */
export function regionOf({ scenes, villages, settlements, places, records }: Known) {
    // With both, a village would count twice until its houses move out of the scene (ADR 0054).
    const twice = settlements.find(({ id }) => scenes.some(scene => scene.id === id));
    if (twice !== undefined) throw new Error(`settlements/${twice.id}: das Dorf steht schon in scenes`);
    const sketches = settlements
        .filter(({ stage }) => stage === 2)
        .map(settlement => {
            const place = places.find(({ id }) => id === settlement.place);
            if (place === undefined) throw new Error(`settlements/${settlement.id}: der Ort hat keine Lage`);
            const at: Position = [place.east, place.north];
            return { id: settlement.id, at, ...sketchOf(settlement, records.lords) };
        });
    const settled = connect(
        [...scenes.map((scene: Hamlet & Scene) => ({ id: scene.id, at: scene.centre, scene })), ...sketches],
        records
    );
    const found = <T extends { id: string }>(list: readonly T[], id: string) => list.find(entry => entry.id === id);
    const withLedger = (village: (typeof settled)[number]) => {
        const { id, scene, links } = village;
        const outline = found(sketches, id)?.outline;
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
            .flatMap(({ id, ledger }): Outlined[] => (ledger.isOutline ? [{ id, ledger }] : []))
            .toSorted(byName),
    };
}
