import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';

import { isCovered } from '../../map/camera.ts';
import { MapApp } from '../../map/MapApp.tsx';

import type { LandShares } from '../../map/LandUseNote.tsx';

const DATA = resolve(process.cwd(), '../../data');

export default function MapPage() {
    const { places, lines, trade, people, families, corrections, lords, sources, methods, errors } = loadDataset(DATA);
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
    return (
        <MapApp
            corrections={corrections}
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
