import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene } from '@urbarium/scene/load';

import { isCovered } from '../../map/camera.ts';
import { MapApp } from '../../map/MapApp.tsx';
import { fullName } from '../../scene/residents.ts';
import { noteOf } from '../../scene/story.ts';
import { suppliesOf } from '../../scene/supply.ts';

import type { LandShares } from '../../map/LandUseNote.tsx';
import type { Witness } from '../../scene/ScenePanel.tsx';
import type { Place, Source } from '@urbarium/data';

const DATA = resolve(process.cwd(), '../../data');

/** Everybody a source names at the places of the village, with the year. */
const VILLAGE = ['hof-duessel', 'kirche-duessel', 'duessel'];
const witnessesOf = (places: readonly Place[], sources: Record<string, Source>): Witness[] =>
    places
        .filter(({ id }) => VILLAGE.includes(id))
        .flatMap(({ name: place, mentions }) =>
            mentions.flatMap(({ holder, title, source, page, link }) => {
                const book = sources[source];
                if (holder === undefined || book === undefined) return [];
                return [{ name: holder, place, when: title, source: book.title, page, link: link ?? book.link }];
            })
        );

export default function MapPage() {
    const {
        places,
        lines,
        trade,
        people,
        families,
        corrections,
        lords,
        sources,
        methods,
        projections,
        deliveries,
        almanac,
        villages,
        errors,
    } = loadDataset(DATA);
    if (errors.length > 0) throw new Error(errors.join('\n'));

    // Written together with the tiles, so text and map always agree (ADR 0015).
    const landUse = JSON.parse(readFileSync(resolve(DATA, 'estimates/land-use.json'), 'utf8')) as LandShares;
    const sorted = places
        // Places and lines outside the drawn area wait in the data until the map reaches them.
        .filter(({ east, north }) => isCovered(east, north))
        .toSorted((a, b) => a.name.localeCompare(b.name, 'de'));
    const byName = <T extends { name: string }>(entries: readonly T[]) =>
        entries.toSorted((a, b) => a.name.localeCompare(b.name, 'de'));
    const spots = Object.fromEntries(places.map(({ id, name, east, north }) => [id, { name, east, north }]));
    const nearby = lines.filter(({ points }) => points.some(([east, north]) => isCovered(east, north)));
    const scene = loadScene(DATA, 'duessel');
    const names = Object.fromEntries([
        ...places.map(place => [place.id, place.name] as const),
        ...Object.entries(lords).map(([lord, { name: title }]) => [lord, title] as const),
    ]);
    const { id, name, centre, bounds } = scene;
    return (
        <MapApp
            site={{ id, name, centre, bounds }}
            witnesses={witnessesOf(places, sources)}
            corrections={corrections}
            projections={projections}
            almanac={almanac}
            villages={villages}
            residents={scene.households.flatMap(house =>
                house.residents.map(person => ({
                    id: person.id,
                    name: fullName({ person, house }),
                    note: `erfunden, ${noteOf({ person, house }, scene.year)}`,
                }))
            )}
            supplies={suppliesOf(scene, deliveries, names)}
            families={byName(families)}
            landUse={landUse}
            lines={nearby}
            lords={lords}
            methods={methods.map(({ id, title }) => ({ id, title }))}
            people={byName(people)}
            places={sorted}
            sources={sources}
            spots={spots}
            trade={trade.filter(entry => entry.places.some(id => sorted.some(place => place.id === id)))}
        />
    );
}
