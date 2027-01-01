import type { Household, Life, Resident, Scene } from '@urbarium/scene';

/** Somebody with the house they live in. */
export interface Neighbour {
    person: Resident;
    house: Household;
}

export interface Tie {
    /** What the other one is, for example "Mutter". */
    role: string;
    other: Neighbour;
}

type People = Pick<Scene, 'households'>;

const everybody = ({ households }: People): Neighbour[] =>
    households.flatMap(house => house.residents.map(person => ({ person, house })));

export const residentOf = (scene: People, id: string): Neighbour | undefined =>
    everybody(scene).find(({ person }) => person.id === id);

export const isHead = ({ role }: Resident) => role === 'mann' || role === 'pfarrer';

/** The head carries the name of the farm or the work, like in the lists of Gerresheim. */
export const fullName = ({ person, house }: Neighbour): string =>
    person.role === 'mann' && house.byname !== undefined ? `${person.name} ${house.byname}` : person.name;

const SOLE = { knecht: 'Knecht', magd: 'Magd', pfarrer: 'Pfarrer', vikar: 'Vikar', gloeckner: 'Glöckner' } as const;

const KNIGHTS = { mann: 'Ritter', frau: 'Frau des Ritters' } as const;

/** What somebody is in the house, in one or two words. */
export function standingOf({ person: { role, sex }, house: { estate } }: Neighbour): string {
    if (estate === 'ritter' && role in KNIGHTS) return KNIGHTS[role as keyof typeof KNIGHTS];
    if (role in SOLE) return SOLE[role as keyof typeof SOLE];
    if (role === 'haushaelterin') return 'Haushälterin';
    if (role === 'kind') return sex === 'mann' ? 'Sohn' : 'Tochter';
    if (role === 'alt') return sex === 'mann' ? 'Großvater' : 'Großmutter';
    return role === 'mann' ? 'Hausherr' : 'Hausfrau';
}

export const ageText = ({ born }: Life, year: number): string => {
    const age = year - born;
    if (age === 0) return 'noch kein Jahr alt';
    return age === 1 ? '1 Jahr alt' : `${age} Jahre alt`;
};

const word = ({ sex }: Life, man: string, woman: string) => (sex === 'mann' ? man : woman);
const share = (a: readonly string[], b: readonly string[]) => a.some(id => b.includes(id));

/** The parents of the parents. */
const elders = (all: readonly Neighbour[], { parents }: Resident) =>
    all.flatMap(({ person }) => (parents.includes(person.id) ? person.parents : []));

/** What `other` is to `person`. Every tie is noted once and read from both sides (ADR 0030). */
function tieBetween(all: readonly Neighbour[], person: Resident, other: Resident) {
    if (person.spouse === other.id) return word(other, 'Ehemann', 'Ehefrau');
    if (person.parents.includes(other.id)) return word(other, 'Vater', 'Mutter');
    if (other.parents.includes(person.id)) return word(other, 'Sohn', 'Tochter');
    if (person.sibling === other.id || other.sibling === person.id || share(person.parents, other.parents))
        return word(other, 'Bruder', 'Schwester');
    if (elders(all, person).includes(other.id)) return word(other, 'Großvater', 'Großmutter');
    if (elders(all, other).includes(person.id)) return word(other, 'Enkel', 'Enkelin');
    if (person.godparent === other.id) return word(other, 'Pate', 'Patin');
    return other.godparent === person.id ? word(other, 'Patenkind', 'Patenkind') : undefined;
}

/** Family and godparents, whoever is closest first. */
export function tiesOf(scene: People, { person }: Neighbour): Tie[] {
    const all = everybody(scene);
    // The mother of a brother is the mother of the sister too.
    const brother = all.find(other => person.sibling === other.person.id || other.person.sibling === person.id)?.person;
    const inLaw = (other: Resident) =>
        brother?.parents.includes(other.id) === true || person.id === elderOf(all, other);
    const ORDER = ['Ehe', 'Vater', 'Mutter', 'Sohn', 'Tochter', 'Bruder', 'Schwester', 'Groß', 'Enkel', 'Pat'];
    const rank = (role: string) => ORDER.findIndex(start => role.startsWith(start));
    return all
        .flatMap(other => {
            if (other.person.id === person.id) return [];
            const role = tieBetween(all, person, other.person);
            if (role !== undefined) return [{ role, other }];
            if (!inLaw(other.person)) return [];
            const isElder = other.person.role === 'alt';
            return [{ role: isElder ? word(other.person, 'Vater', 'Mutter') : 'Tochter', other }];
        })
        .toSorted((a, b) => rank(a.role) - rank(b.role) || a.other.person.born - b.other.person.born);
}

/** The parent that somebody has through a brother or sister. */
function elderOf(all: readonly Neighbour[], { sibling }: Resident): string | undefined {
    return all.find(({ person }) => person.id === sibling)?.person.parents[0];
}
