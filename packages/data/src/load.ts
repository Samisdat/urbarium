import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

import matter from 'gray-matter';

import { parsePlace } from './place.ts';
import { lineSchema, sourceSchema } from './schema.ts';

import type { Level } from './level.ts';
import type { Place } from './place.ts';

export interface Line {
    id: string;
    name: string;
    kind: 'strasse' | 'bach';
    level: Level;
    sources: string[];
    reason: string;
    /** East and north in metres. */
    points: [number, number][];
}

export interface Dataset {
    places: Place[];
    lines: Line[];
    /** Titles by source id. */
    sources: Record<string, string>;
    errors: string[];
}

function parseLine(id: string, json: string): Line {
    const { properties, geometry } = lineSchema.parse(JSON.parse(json));
    return {
        id,
        name: properties.name,
        kind: properties.art,
        level: properties.stufe,
        sources: properties.quellen,
        reason: properties.begruendung,
        points: geometry.coordinates,
    };
}

/** Reads every source, place and line below `root` and collects all problems instead of stopping at the first. */
export function loadDataset(root: string): Dataset {
    const errors: string[] = [];
    const readAll = <T>(folder: string, extension: string, parse: (id: string, text: string) => T): T[] =>
        readdirSync(join(root, folder))
            .sort()
            .flatMap(file => {
                try {
                    if (extname(file) !== extension) throw new Error(`nur ${extension}-Dateien sind erlaubt`);
                    return [parse(file.slice(0, -extension.length), readFileSync(join(root, folder, file), 'utf8'))];
                } catch (error) {
                    errors.push(`${folder}/${file}: ${error instanceof Error ? error.message : String(error)}`);
                    return [];
                }
            });

    const sources = Object.fromEntries(
        readAll('quellen', '.md', (id, text) => [id, sourceSchema.parse(matter(text).data).titel] as const)
    );
    const places = readAll('orte', '.md', parsePlace);
    const lines = readAll('linien', '.geojson', parseLine);

    const references = [
        ...places.flatMap(({ id, mentions }) => mentions.map(({ source }) => ({ id, source }))),
        ...lines.flatMap(line => line.sources.map(source => ({ id: line.id, source }))),
    ];
    for (const { id, source } of references) {
        if (!Object.hasOwn(sources, source)) errors.push(`${id}: Quelle „${source}“ gibt es nicht`);
    }
    return { places, lines, sources, errors };
}
