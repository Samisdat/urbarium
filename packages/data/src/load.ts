import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import matter from 'gray-matter';

import { parsePlace } from './place.ts';
import { sourceSchema } from './schema.ts';

import type { Place } from './place.ts';

export interface Dataset {
    places: Place[];
    errors: string[];
}

function readAll<T>(dir: string, parse: (id: string, text: string) => T, errors: string[]): Map<string, T> {
    const entries = new Map<string, T>();
    for (const file of readdirSync(dir).sort()) {
        try {
            if (!file.endsWith('.md')) throw new Error('nur Markdown-Dateien sind erlaubt');
            const id = basename(file, '.md');
            entries.set(id, parse(id, readFileSync(join(dir, file), 'utf8')));
        } catch (error) {
            errors.push(`${join(dir, file)}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    return entries;
}

/** Reads every source and place below `root` and collects all problems instead of stopping at the first. */
export function loadDataset(root: string): Dataset {
    const errors: string[] = [];
    const sources = readAll(join(root, 'quellen'), (_, text) => sourceSchema.parse(matter(text).data), errors);
    const places = [...readAll(join(root, 'orte'), parsePlace, errors).values()];

    for (const place of places) {
        for (const mention of place.mentions) {
            if (!sources.has(mention.source)) errors.push(`${place.id}: Quelle „${mention.source}“ gibt es nicht`);
        }
    }
    return { places, errors };
}
