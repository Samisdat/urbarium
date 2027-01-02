import ranks from '../../../data/ranks.json' with { type: 'json' };
import { lotOf } from './lot.ts';

import type { Dead, Household, Life, Names, Resident, Role, Trade } from './people.ts';
import type { Part, Rank } from './thing.ts';

/** What decides how many live in a house. Priests and knights have no rank among the farmers. */
export type HouseRank = Rank | 'pfarrhof' | 'rittersitz';

/** People of a household. The same numbers feed the balance of grain (step 20). */
export const PEOPLE: Record<HouseRank, number> = {
    koetter: ranks.koetter.people.count,
    bauer: ranks.bauer.people.count,
    'grosser-bauer': ranks['grosser-bauer'].people.count,
    fronhof: ranks.fronhof.people.count,
    pfarrhof: ranks.pfarrhof.people.count,
    rittersitz: ranks.rittersitz.people.count,
};
/** Servants from other houses, men first. */
const SERVANTS: Record<HouseRank, readonly [men: number, women: number]> = {
    koetter: [0, 0],
    bauer: [1, 0],
    'grosser-bauer': [1, 1],
    fronhof: [6, 4],
    pfarrhof: [1, 1],
    // A groom for the horses. The other servants belong to the farm around it.
    rittersitz: [1, 0],
};
/** The age at which children leave. Cottagers cannot feed them for long. */
const LEAVING: Record<Exclude<HouseRank, 'pfarrhof'>, number> = {
    koetter: 13,
    bauer: 17,
    'grosser-bauer': 17,
    fronhof: 17,
    rittersitz: 17,
};
/** Share of children who die before they are 14. Assumed, sources give 29 to 50 percent. */
const EARLY_DEATH = 0.4;
/** Share of these who die before their first birthday, and before their sixth. */
const [INFANT, SMALL] = [0.5, 0.85];
const LAST_BIRTH = 42;
/** Share of grown children who leave for a town. Nearly half of the daughters who left Warboys around 1400 did, sons are assumed. */
const TO_TOWN: Record<Life['sex'], number> = { mann: 0.25, frau: 0.5 };

type Lot = () => number;
const between = (lot: Lot, from: number, to: number) => from + Math.floor(lot() * (to - from + 1));

function pick<T>(lot: Lot, choices: readonly T[], weightOf: (choice: T) => number = () => 1): T {
    let left = lot() * choices.reduce((sum, choice) => sum + weightOf(choice), 0);
    const found = choices.find(choice => (left -= weightOf(choice)) < 0) ?? choices.at(-1);
    if (found === undefined) throw new Error('nothing to choose from');
    return found;
}

/** The lists name few women, so their counts matter less. Whoever was born before 1250 often has an older name. */
export function drawName(lot: Lot, names: Names, sex: Life['sex'], born: number, used: ReadonlySet<string>): string {
    const taken = new Set(names.taken.map(({ name }) => name));
    const isOld = born < 1250 && lot() < 0.5;
    const list = (sex === 'mann' ? names.men : names.women).filter(({ name }) => !taken.has(name) && !used.has(name));
    return pick(lot, list, ({ late, early }) => {
        const count = isOld ? early : late;
        return sex === 'mann' ? count : Math.sqrt(count);
    }).name;
}

export interface Home {
    id: string;
    rank: HouseRank;
    trade: Trade | undefined;
    byname: string | undefined;
    estate?: { kind: 'ritter'; family: string; wifeFrom: string } | undefined;
}

/** Somebody before character and links are drawn. */
type Draft = Omit<Resident, 'traits' | 'tales'>;
export interface DraftHousehold extends Omit<Household, 'residents'> {
    rank: HouseRank;
    residents: Draft[];
    /** Places for servants that are still free. */
    open: Life['sex'][];
}

interface Family {
    residents: Draft[];
    away: Life[];
    dead: Dead[];
    married: number;
}

function drawFamily(lot: Lot, { id, rank }: Home & { rank: keyof typeof LEAVING }, names: Names, year: number): Family {
    let count = 0;
    const next = () => `${id}-${++count}`;
    const used = new Set<string>();
    const nameFor = (sex: Life['sex'], born: number) => {
        const name = drawName(lot, names, sex, born, used);
        used.add(name);
        return name;
    };
    const married = year - between(lot, 6, 24);
    const [manBorn, womanBorn] = [married - between(lot, 23, 29), married - between(lot, 17, 23)];
    const [man, woman] = [next(), next()];
    const residents: Draft[] = [
        {
            id: man,
            name: nameFor('mann', manBorn),
            sex: 'mann',
            born: manBorn,
            parents: [],
            role: 'mann',
            spouse: woman,
        },
        {
            id: woman,
            name: nameFor('frau', womanBorn),
            sex: 'frau',
            born: womanBorn,
            parents: [],
            role: 'frau',
            spouse: man,
        },
    ];
    const away: Life[] = [];
    const dead: Dead[] = [];
    if (lot() < 0.35) {
        const old = next();
        const sex = lot() < 0.6 ? 'frau' : 'mann';
        const born = manBorn - between(lot, 19, 28);
        residents.push({ id: old, name: nameFor(sex, born), sex, born, parents: [], role: 'alt' });
        residents[0]?.parents.push(old);
    }
    for (let born = married + 1; born <= year && born - womanBorn <= LAST_BIRTH; born += between(lot, 2, 4)) {
        const sex = lot() < 0.51 ? 'mann' : 'frau';
        const child: Life = { id: next(), name: '', sex, born, parents: [man, woman] };
        const [fate, when] = [lot(), lot()];
        const last = when < INFANT ? 0 : when < SMALL ? between(lot, 1, 5) : between(lot, 6, 13);
        const died = born + last;
        if (fate < EARLY_DEATH && died < year) {
            // A later child may get the same name again.
            dead.push({ ...child, name: drawName(lot, names, sex, born, used), died });
            continue;
        }
        child.name = nameFor(sex, born);
        if (year - born >= LEAVING[rank]) {
            // A lot of its own, so the rest of the family stays the same.
            const isInTown = lotOf(`${child.id} town`)() < TO_TOWN[sex];
            away.push({ ...child, ...(isInTown && { inTown: true }) });
        } else residents.push({ ...child, role: 'kind' });
    }
    return { residents, away, dead, married };
}

function drawPriests(lot: Lot, { id }: Home, names: Names, year: number): Draft[] {
    const people: [Role, Life['sex'], from: number, to: number][] = [
        ['pfarrer', 'mann', 42, 60],
        ['vikar', 'mann', 26, 38],
        ['gloeckner', 'mann', 30, 55],
        ['haushaelterin', 'frau', 44, 60],
    ];
    const used = new Set<string>();
    return people.map(([role, sex, from, to], index) => {
        const born = year - between(lot, from, to);
        const name = drawName(lot, names, sex, born, used);
        used.add(name);
        return { id: `${id}-${index + 1}`, name, sex, born, parents: [], role };
    });
}

/** One household by itself, with chance from its id only. Draws again until it has the size of its rank. */
export function drawHousehold(home: Home, names: Names, year: number): DraftHousehold {
    const { id, rank, byname, trade, estate } = home;
    const [men, women] = SERVANTS[rank];
    const open = [...Array<'mann'>(men).fill('mann'), ...Array<'frau'>(women).fill('frau')];
    const frame = {
        id,
        rank,
        open,
        ...(byname && { byname }),
        ...(trade && { trade }),
        ...(estate && { estate: estate.kind }),
    };
    if (rank === 'pfarrhof') {
        return { ...frame, residents: drawPriests(lotOf(`${id} people`), home, names, year), away: [], dead: [] };
    }
    for (let attempt = 0; attempt < 5000; attempt++) {
        const family = drawFamily(lotOf(`${id} people ${attempt}`), { ...home, rank }, names, year);
        if (family.residents.length + open.length !== PEOPLE[rank]) continue;
        const wife = family.residents.find(({ role }) => role === 'frau');
        if (estate !== undefined && wife !== undefined) wife.origin = estate.wifeFrom;
        return { ...frame, ...family };
    }
    throw new Error(`${id}: no family of that size`);
}

/** The kinds of parts where people live, and how many that means. */
export function houseRankOf({ kind, rank }: Pick<Part, 'kind' | 'rank'>): HouseRank | undefined {
    if (kind === 'pfarrhof' || kind === 'rittersitz') return kind;
    return kind === 'hof' ? rank : undefined;
}
