import { ageText, fullName } from '../scene/residents.ts';

import type { Book } from '../economy/book.ts';
import type { Resident, Role, Scene, Trade } from '@urbarium/scene';

/** Somebody who can be counted and opened. */
export interface Soul {
    id: string;
    name: string;
    house: string;
    age: number;
    /** „34 Jahre alt“ */
    old: string;
    sex: Resident['sex'];
    /** What somebody does, in one or two words. */
    work: string;
}

/** Things that are drawn in a scene and that no account counts. */
const DRAWN = ['huhn', 'gans', 'bienenstand', 'obstbaum', 'garten'] as const;
type Drawn = (typeof DRAWN)[number];

export interface Census {
    souls: readonly Soul[];
    things: Readonly<Record<Drawn, number>>;
}

/** Nobody works before that, and then a child helps (ADR 0039). */
const HELPS = 7;
const SERVICE: Partial<Record<Role, string>> = {
    knecht: 'Knecht',
    magd: 'Magd',
    pfarrer: 'Pfarrer',
    vikar: 'Vikar',
    gloeckner: 'Glöckner',
    haushaelterin: 'Haushälterin',
};
const COUPLES: Record<string, readonly [man: string, woman: string]> = {
    rittersitz: ['Ritter', 'Frau des Ritters'],
    fronhof: ['Meier', 'Meierin'],
    koetter: ['Kötter', 'Kötterin'],
};

const TRADES: Record<Trade, string> = {
    schmied: 'Schmied',
    mueller: 'Müller',
    hirte: 'Hirte',
    kalkbrenner: 'Kalkbrenner',
};

function workOf({ role, sex }: Resident, age: number, house: string, trade: Trade | undefined): string {
    if (role === 'kind') return age < HELPS ? 'Kleinkind' : 'Kind, hilft mit';
    if (role === 'alt') return 'auf dem Altenteil';
    const service = SERVICE[role];
    if (service !== undefined) return service;
    if (sex === 'mann' && trade !== undefined) return TRADES[trade];
    const [man, woman] = COUPLES[house] ?? ['Bauer', 'Bäuerin'];
    return sex === 'mann' ? man : woman;
}

/** Counts a village with a scene, once while the page is built. */
export function censusOf(scene: Scene, books: readonly Book[]): Census {
    const things = scene.parts.flatMap(part => part.things);
    const count = (kind: Drawn) => things.filter(thing => thing.kind === kind).length;
    return {
        souls: scene.households.flatMap(house => {
            const book = books.find(({ id }) => id === house.id);
            if (book === undefined) throw new Error(`${scene.name}: ${house.id} ohne Hofblatt`);
            return house.residents.map((person): Soul => {
                const age = scene.year - person.born;
                return {
                    id: person.id,
                    name: fullName({ person, house }),
                    house: book.id,
                    age,
                    old: ageText(person, scene.year),
                    sex: person.sex,
                    work: workOf(person, age, book.house, house.trade),
                };
            });
        }),
        things: {
            huhn: count('huhn'),
            gans: count('gans'),
            bienenstand: count('bienenstand'),
            obstbaum: count('obstbaum'),
            garten: count('garten'),
        },
    };
}
