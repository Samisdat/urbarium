import {
    apples,
    boy,
    cabbage,
    church,
    cottage,
    girl,
    goose,
    hall,
    hen,
    hive,
    horse,
    lime,
    logs,
    man,
    oldMan,
    oldWoman,
    ox,
    pig,
    priest,
    sheaf,
    sheep,
    tower,
    tree,
    woman,
    WORK,
} from '@urbarium/tiles/embroidery';

import { Motif } from '../map/Embroidery.tsx';

import type { Soul } from './census.ts';

/** In drawing units, with the feet at 0. */
type Box = readonly [left: number, right: number, height: number];

const ADULT: Box = [-20, 30, 112];
const CHILD: Box = [-20, 24, 76];
const BEAST: Box = [-52, 66, 96];
const SMALL: Box = [-38, 46, 62];
const SCENE: Box = [-28, 132, 122];
const GOODS: Box = [-44, 44, 112];

const PEOPLE = {
    mann0: man('madder', 'woad'),
    mann1: man('woad', 'ochre'),
    mann2: man('verdigris', 'madder'),
    mann3: man('ochre', 'verdigris'),
    frau0: woman('woad'),
    frau1: woman('madder'),
    frau2: woman('ochre'),
    frau3: woman('verdigris'),
    altermann: oldMan('ochre', 'woad'),
    altefrau: oldWoman('woad'),
    geistlicher: priest('verdigris'),
    unbekannt: man('cream', 'cream', undefined, ''),
} as const;
const CHILDREN = {
    junge0: boy('weld', 'madder'),
    junge1: boy('madder', 'woad'),
    maedchen0: girl('verdigris'),
    maedchen1: girl('ochre'),
} as const;
const ANIMALS = {
    pferd: horse('woad', 'ochre'),
    rind: ox('madder', 'ochre'),
} as const;
const LITTLE = {
    schwein: pig('buff', 'madder'),
    schaf: sheep('cream', 'woad'),
    huhn: hen('madder', 'ochre'),
    gans: goose('cream', 'woad'),
} as const;
const STORES = {
    korn: sheaf,
    obst: apples,
    gemuese: cabbage,
    bienen: hive,
    holzstoss: logs,
    kalk: lime,
    baum: tree('verdigris', 'madder', 'ochre'),
} as const;
const SCENES = { ...WORK, kirche: priest('woad') } as const;

const boxed = (motifs: Readonly<Record<string, string>>, box: Box) =>
    Object.entries(motifs).map(([name, markup]) => ({ name, markup, box }));
const MOTIFS = [
    ...boxed(PEOPLE, ADULT),
    ...boxed(CHILDREN, CHILD),
    ...boxed(ANIMALS, BEAST),
    ...boxed(LITTLE, SMALL),
    ...boxed(STORES, GOODS),
    ...boxed(SCENES, SCENE),
    { name: 'haus', markup: cottage('cream'), box: [-34, 34, 48] as Box },
    { name: 'halle', markup: hall('solid'), box: [-62, 62, 100] as Box },
    { name: 'kirchlein', markup: church('solid'), box: [-60, 60, 146] as Box },
    { name: 'burg', markup: tower('solid'), box: [-34, 44, 130] as Box },
];
export type Picture =
    | keyof typeof PEOPLE
    | keyof typeof CHILDREN
    | keyof typeof ANIMALS
    | keyof typeof LITTLE
    | keyof typeof STORES
    | keyof typeof SCENES
    | 'haus'
    | 'halle'
    | 'kirchlein'
    | 'burg';

/** Every motif once. The figures only point at them, because there are hundreds. */
export function FigureDefs() {
    return (
        <svg
            aria-hidden="true"
            height="0"
            style={{ position: 'absolute' }}
            width="0"
        >
            <defs>
                {MOTIFS.map(({ name, markup }) => (
                    <Motif
                        key={name}
                        id={`figur-${name}`}
                        markup={markup}
                    />
                ))}
            </defs>
        </svg>
    );
}

/** One embroidered figure. It always stands next to words that say the same. */
export function Figure({ name, scale }: { name: Picture; scale: number }) {
    const [left, right, height] = MOTIFS.find(motif => motif.name === name)?.box ?? ADULT;
    return (
        <svg
            aria-hidden="true"
            height={(height + 6) * scale}
            viewBox={`${left} ${-height} ${right - left} ${height + 6}`}
            width={(right - left) * scale}
        >
            <use href={`#figur-${name}`} />
        </svg>
    );
}

const CHILD_UNTIL = 14;
const OLD_FROM = 55;
const CLERGY = ['Pfarrer', 'Vikar', 'Glöckner'];
const MEN = ['mann0', 'mann1', 'mann2', 'mann3'] as const;
const WOMEN = ['frau0', 'frau1', 'frau2', 'frau3'] as const;
const BOYS = ['junge0', 'junge1'] as const;
const GIRLS = ['maedchen0', 'maedchen1'] as const;

/** The same dye for the same person every time, whatever the order. */
export function pictureOf({ id, age, sex, work }: Soul): Picture {
    const seed = Array.from(id).reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);
    const pick = <T,>(list: readonly [T, ...T[]]): T => list[seed % list.length] ?? list[0];
    if (CLERGY.includes(work)) return 'geistlicher';
    if (age < CHILD_UNTIL) return sex === 'mann' ? pick(BOYS) : pick(GIRLS);
    if (age >= OLD_FROM) return sex === 'mann' ? 'altermann' : 'altefrau';
    return sex === 'mann' ? pick(MEN) : pick(WOMEN);
}
