import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';

import { MapApp } from '../map/MapApp.tsx';

import type { LandShares } from '../map/LandUseNote.tsx';

const DATA = resolve(process.cwd(), '../../daten');

export default function Home() {
    const { places, lines, sources, errors } = loadDataset(DATA);
    if (errors.length > 0) throw new Error(errors.join('\n'));

    // Written together with the tiles, so text and map always agree (ADR 0015).
    const landUse = JSON.parse(readFileSync(resolve(DATA, 'schaetzung/landnutzung.json'), 'utf8')) as LandShares;
    const sorted = places.toSorted((a, b) => a.name.localeCompare(b.name, 'de'));
    return (
        <MapApp
            landUse={landUse}
            lines={lines}
            places={sorted}
            sources={sources}
        />
    );
}
