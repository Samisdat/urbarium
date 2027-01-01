import matter from 'gray-matter';
import { z } from 'zod';

import { FARMS, grainOf, needOf } from './economy.ts';
import { linkSchema } from './projection.ts';
import { id, text } from './words.ts';

import type { ReadAll } from './society.ts';

const householdSchema = linkSchema.extend({
    house: z.enum(['koetter', 'bauer', 'grosser-bauer', 'fronhof', 'pfarrhof']),
    count: z.number().int().positive(),
});
const profileSchema = z.strictObject({
    name: text,
    place: id,
    kind: z.enum(['weiler', 'kirchdorf', 'fronhof']),
    households: z.array(householdSchema).min(1),
    /** Who owns the land, as far as anybody knows. */
    lords: z.array(linkSchema.extend({ lord: id, share: text })),
    /** What somebody in the village does besides farming. */
    crafts: z.array(linkSchema.extend({ trade: z.enum(['schmied', 'mueller', 'kalkbrenner', 'hirte']) })),
    /** What goes in or out every year and is not in the model yet. */
    ties: z.array(linkSchema.extend({ name: text })),
    /** What is open, with the proposal that holds until somebody knows better. */
    open: z.array(z.strictObject({ question: text, proposal: text })),
});

/** A village in one page, before anything is computed or drawn (ADR 0051). */
export type Profile = z.infer<typeof profileSchema> & { id: string };

/** The strips drawn so far cover 69 to 84 percent of the hectares of each rank, those of cottagers all of them. */
const DRAWN = 0.75;

/** Tonnes of grain that a house has left or lacks in a middling year, before dues and wages. Cottagers keep no horse. */
function restOf(house: Profile['households'][number]['house']): number {
    if (house === 'koetter') return grainOf(FARMS.koetter.hectares) - needOf('koetter');
    const rank = house === 'pfarrhof' ? 'bauer' : house;
    // Small farmers share a team, so each keeps one horse (ADR 0044).
    return grainOf(FARMS[rank].hectares * DRAWN) - needOf(rank, rank === 'bauer' ? 1 : undefined);
}

/** Households, and the grain that is left over or lacking, kept apart because nobody gives it away for nothing. */
export function previewOf({ households }: Pick<Profile, 'households'>) {
    const rests = households.map(({ house, count }) => restOf(house) * count);
    const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
    return {
        households: sum(households.map(({ count }) => count)),
        left: sum(rests.filter(rest => rest > 0)),
        lacking: -sum(rests.filter(rest => rest < 0)),
    };
}

function parseProfile(id: string, markdown: string): Profile {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    const profile = { id, ...profileSchema.parse(data) };
    const cottages = profile.households.find(({ house }) => house === 'koetter')?.count ?? 0;
    if (profile.crafts.length > cottages) throw new Error('mehr Gewerke als Kötter');
    return profile;
}

interface Known {
    readAll: ReadAll;
    placeExists: (id: string) => boolean;
    lords: Record<string, unknown>;
}

export function readProfiles({ readAll, placeExists, lords }: Known) {
    const profiles = readAll('profiles', '.md', parseProfile);
    return {
        profiles,
        errors: profiles.flatMap(({ id: profile, place, lords: owners }) => [
            ...(placeExists(place) ? [] : [`profiles/${profile}: Ort „${place}“ gibt es nicht`]),
            ...owners
                .filter(({ lord }) => !Object.hasOwn(lords, lord))
                .map(({ lord }) => `profiles/${profile}: Grundherrn „${lord}“ gibt es nicht`),
        ]),
        references: profiles.flatMap(({ id: profile, households, lords: owners, crafts, ties }) =>
            [...households, ...owners, ...crafts, ...ties].flatMap(({ sources }) =>
                sources.map(source => ({ id: `profiles/${profile}`, source }))
            )
        ),
    };
}
