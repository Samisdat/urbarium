import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';

import { MapApp } from '../map/MapApp.tsx';

export default function Home() {
    const { places, lines, sources, errors } = loadDataset(resolve(process.cwd(), '../../daten'));
    if (errors.length > 0) throw new Error(errors.join('\n'));

    const sorted = places.toSorted((a, b) => a.name.localeCompare(b.name, 'de'));
    return (
        <MapApp
            lines={lines}
            places={sorted}
            sources={sources}
        />
    );
}
