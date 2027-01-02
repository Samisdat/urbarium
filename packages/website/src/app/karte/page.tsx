import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';

import { regionOf } from '../../economy/region.ts';
import { isCovered } from '../../map/camera.ts';
import { MapApp } from '../../map/MapApp.tsx';
import { worksOf } from '../../scene/labour.ts';
import { moneyOf } from '../../scene/money.ts';
import { fullName } from '../../scene/residents.ts';
import { noteOf } from '../../scene/story.ts';
import { suppliesOf } from '../../scene/supply.ts';
import { censusOf } from '../../statistics/census.ts';

import type { LandShares } from '../../map/LandUseNote.tsx';
import type { Witness } from '../../scene/ScenePanel.tsx';
import type { Place, Source } from '@urbarium/data';

const DATA = resolve(process.cwd(), '../../data');

/** Everybody a source names at these places, with the year. */
const witnessesOf = (ids: readonly string[], places: readonly Place[], sources: Record<string, Source>): Witness[] =>
    places
        .filter(({ id }) => ids.includes(id))
        .flatMap(({ name: place, mentions }) =>
            mentions.flatMap(({ holder, title, source, page, link }) => {
                const book = sources[source];
                if (holder === undefined || book === undefined) return [];
                return [{ name: holder, place, when: title, source: book.title, page, link: link ?? book.link }];
            })
        );

/** Everything that is said about one house, in the order of the lists. */
const joined = (lists: readonly Record<string, string[]>[]): Record<string, string[]> =>
    Object.fromEntries(
        [...new Set(lists.flatMap(list => Object.keys(list)))].map(id => [id, lists.flatMap(list => list[id] ?? [])])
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
        purses,
        crafts,
        means,
        almanac,
        villages,
        settlements,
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
    const scenes = settlementIds(DATA).map(id => loadScene(DATA, id));
    const names = Object.fromEntries([
        ...places.map(place => [place.id, place.name] as const),
        ...Object.entries(lords).map(([lord, { name: title }]) => [lord, title] as const),
    ]);
    const records = { deliveries, crafts, means, purses, lords };
    const { drawn, outlines } = regionOf({ scenes, villages, settlements, places, records });
    const [first, ...others] = scenes.map(scene => {
        const { id, name, centre, bounds, parts } = scene;
        const village = villages.find(candidate => candidate.id === id);
        const settled = drawn.find(candidate => candidate.id === id);
        if (settled === undefined) throw new Error(`${name}: ohne Wirtschaft`);
        // First the farms and the church, then the village as a whole.
        const at = [...parts.flatMap(({ place }) => place ?? []), ...(village === undefined ? [] : [village.place])];
        return {
            ...{ id, name, centre, bounds },
            witnesses: witnessesOf(at, places, sources),
            supplies: joined([
                suppliesOf(scene, deliveries, names),
                worksOf({ ...settled.scene, id }, deliveries, crafts),
                moneyOf(scene, purses, names),
            ]),
            ledger: settled.ledger,
            census: censusOf(scene, settled.ledger.books),
        };
    });
    if (first === undefined) throw new Error('no village has a scene');
    return (
        <MapApp
            sites={[first, ...others]}
            outlines={outlines}
            corrections={corrections}
            projections={projections}
            almanac={almanac}
            villages={villages}
            residents={scenes.flatMap(scene =>
                scene.households.flatMap(house =>
                    house.residents.map(person => ({
                        site: scene.id,
                        id: person.id,
                        name: fullName({ person, house }),
                        note: `erfunden, ${noteOf({ person, house }, scene.year)}`,
                    }))
                )
            )}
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
