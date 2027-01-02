import { ledgerOf } from './ledger.ts';
import { connect } from './neighbours.ts';
import { sketchOf } from './outline.ts';

import type { Ledger } from './book.ts';
import type { Hamlet, Records } from './ledger.ts';
import type { Place, Profile, Village } from '@urbarium/data';
import type { Position, Scene } from '@urbarium/scene';

/** A village that has an economy, but no pictures yet. */
export interface Outlined {
    id: string;
    ledger: Ledger;
}

interface Known {
    scenes: readonly Scene[];
    villages: readonly Village[];
    profiles: readonly Profile[];
    places: readonly Pick<Place, 'id' | 'east' | 'north'>[];
    records: Records;
}

/** The economy of all villages at once, because each one depends on its neighbours (ADR 0052). */
export function regionOf({ scenes, villages, profiles, places, records }: Known) {
    const sketches = profiles
        .filter(({ stage }) => stage === 2)
        .map(profile => {
            const place = places.find(({ id }) => id === profile.place);
            if (place === undefined) throw new Error(`profiles/${profile.id}: der Ort hat keine Lage`);
            const at: Position = [place.east, place.north];
            return { id: profile.id, at, ...sketchOf(profile, records.lords) };
        });
    const settled = connect(
        [...scenes.map((scene: Hamlet & Scene) => ({ id: scene.id, at: scene.centre, scene })), ...sketches],
        records
    );
    const found = <T extends { id: string }>(list: readonly T[], id: string) => list.find(entry => entry.id === id);
    const all = settled.map(({ id, scene, links }) => {
        const outline = found(sketches, id)?.outline;
        const village = found(villages, id);
        return { id, scene, ledger: ledgerOf(scene, records, { village, links, ...(outline && { outline }) }) };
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
