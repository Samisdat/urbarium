import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { topicsSchema, traitsSchema } from './character.ts';
import { furlongSchema } from './furlong.ts';
import { groundSchema } from './ground.ts';
import { householdSchema } from './people.ts';
import { partSchema, settlementSchema } from './thing.ts';

import type { Characters } from './character.ts';
import type { Furlong } from './furlong.ts';
import type { Ground } from './ground.ts';
import type { Household } from './people.ts';
import type { Part, Scene, Settlement } from './thing.ts';

const read = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

export const settlementIds = (root: string): string[] =>
    readdirSync(join(root, 'scenes'))
        .filter(file => file.endsWith('.json'))
        .map(file => file.slice(0, -5))
        .toSorted();

export const loadSettlement = (root: string, id: string): Settlement =>
    settlementSchema.parse(read(join(root, `scenes/${id}.json`)));

export function loadParts(root: string, id: string): Part[] {
    const folder = join(root, 'scenes', id);
    if (!existsSync(folder)) return [];
    return readdirSync(folder)
        .toSorted()
        .map(file => {
            const part = partSchema.parse(read(join(folder, file)));
            if (`${part.id}.json` !== file) throw new Error(`scenes/${id}/${file}: „id“ ist ${part.id}`);
            return part;
        });
}

/** The strips around a village. The script furlongs.ts draws them once from its zones. */
export function loadFurlongs(root: string, id: string): Furlong[] {
    const file = join(root, 'furlongs', `${id}.json`);
    return existsSync(file) ? furlongSchema.array().parse(read(file)) : [];
}

/** Woods and meadows around a village, drawn once by the script grounds.ts. */
function loadGrounds(root: string, id: string): Ground[] {
    const file = join(root, 'grounds', `${id}.json`);
    return existsSync(file) ? groundSchema.array().parse(read(file)) : [];
}

/** Invented people by the farm they live on, drawn once by the script people.ts. */
export function loadHouseholds(root: string, id: string): Household[] {
    const folder = join(root, 'residents', id);
    if (!existsSync(folder)) return [];
    return readdirSync(folder)
        .toSorted()
        .map(file => householdSchema.parse(read(join(folder, file))));
}

export const loadCharacters = (root: string): Characters => ({
    topics: topicsSchema.parse(read(join(root, 'characters/themen.json'))),
    traits: traitsSchema.parse(read(join(root, 'characters/eigenschaften.json'))),
});

/** Everything that stands in a village. Nothing is drawn by lot here, that happened once (ADR 0038). */
export function loadScene(root: string, id: string): Scene {
    const { farms: _, herds: _h, zones: _z, ...settlement } = loadSettlement(root, id);
    return {
        ...settlement,
        parts: loadParts(root, id),
        furlongs: loadFurlongs(root, id),
        grounds: loadGrounds(root, id),
        households: loadHouseholds(root, id),
        characters: loadCharacters(root),
    };
}
