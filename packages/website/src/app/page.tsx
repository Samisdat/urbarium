import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';

import { isCovered } from '../map/camera.ts';
import { MapApp } from '../map/MapApp.tsx';

import type { LandShares } from '../map/LandUseNote.tsx';

const DATA = resolve(process.cwd(), '../../daten');

export default function Home() {
    const { places, lines, corrections, lords, sources, errors } = loadDataset(DATA);
    if (errors.length > 0) throw new Error(errors.join('\n'));

    // Written together with the tiles, so text and map always agree (ADR 0015).
    const landUse = JSON.parse(readFileSync(resolve(DATA, 'schaetzung/landnutzung.json'), 'utf8')) as LandShares;
    const sorted = places
        // Places outside the drawn area wait in the data until the map reaches them.
        .filter(({ east, north }) => isCovered(east, north))
        .toSorted((a, b) => a.name.localeCompare(b.name, 'de'));
    return (
        <MapApp
            corrections={corrections}
            landUse={landUse}
            lines={lines}
            lords={lords}
            places={sorted}
            sources={sources}
        />
    );
}
