import { ageText, fullName, standingOf, tiesOf } from './residents.ts';

import type { Neighbour } from './residents.ts';
import type { Custom, Household, Resident, Role, Scene, Trade } from '@urbarium/scene';

const WORDS = {
    mann: { er: 'er', Er: 'Er', sein: 'sein', Sein: 'Sein', seiner: 'seiner', ihm: 'ihm' },
    frau: { er: 'sie', Er: 'Sie', sein: 'ihr', Sein: 'Ihr', seiner: 'ihrer', ihm: 'ihr' },
} as const;

/** Puts the words for a man or a woman into a text of everyday.json. */
const spoken = (text: string, { sex }: Pick<Resident, 'sex'>): string =>
    text.replaceAll(/\{(\w+)\}/g, (whole, key: string) => WORDS[sex][key as keyof (typeof WORDS)['mann']] ?? whole);

const TRADES: Record<Trade, string> = {
    schmied:
        'Er schmiedet Sicheln, Hufeisen und Nägel und schärft die Pflugscharen der Nachbarn. Sein eigener Acker ist klein.',
    mueller: 'Er mahlt an der Düssel das Korn des Dorfs. Als Lohn behält er von jedem Sack einen kleinen Teil.',
    kalkbrenner: 'Er bricht Kalkstein und hütet das Feuer, wenn der Ofen brennt. Sonst arbeitet er für Tagelohn.',
    hirte: 'Er holt morgens das Vieh aller Höfe ab und bringt es abends zurück.',
};
const WORK: Partial<Record<Role, string>> = {
    mann: 'Er pflügt, sät und erntet und entscheidet mit den anderen Bauern, was auf den drei Feldern wächst.',
    frau: 'Sie führt das Haus, melkt, backt, braut und bestellt den Garten. In der Ernte steht sie mit auf dem Feld.',
    knecht: 'Er arbeitet für Essen, Unterkunft und einen kleinen Lohn: pflügen, füttern, ausmisten, Holz holen.',
    magd: 'Sie arbeitet für Essen, Unterkunft und einen kleinen Lohn: melken, kochen, waschen, spinnen.',
    pfarrer: 'Er liest die Messe, tauft, traut und begräbt. Daneben hat er eigenes Land wie ein Bauer.',
    vikar: 'Er hilft dem Pfarrer bei der Messe und vertritt ihn.',
    gloeckner: 'Er läutet die Glocke, schließt die Kirche auf und zu und hält den Kirchhof in Ordnung.',
    haushaelterin: 'Sie kocht und wirtschaftet für die Geistlichen.',
};

/** Where the usual words do not fit, by farm and role. */
const SPECIAL: Record<string, string> = {
    'hof-zu-duessel mann': 'Er leitet den Hof für das Stift St. Gereon, teilt die Arbeit ein und sammelt die Abgaben.',
    'hof-zu-duessel frau': 'Sie leitet das Haus, teilt die Mägde ein und verwahrt die Schlüssel zu den Vorräten.',
    'hof-duesselaue mann':
        'Er bewirtschaftet Land, das für sich liegt, und muss sich nicht nach den drei Feldern des Dorfs richten.',
};

function workOf({ person, house }: Neighbour, year: number): string {
    const { role, sex, born } = person;
    const special = SPECIAL[`${house.id} ${role}`];
    if (special !== undefined) return special;
    if (role === 'mann' && house.trade !== undefined) return TRADES[house.trade];
    if (role === 'alt')
        return sex === 'mann'
            ? 'Den Hof hat er abgegeben. Er flickt Zäune und Geräte und passt auf die Kinder auf.'
            : 'Den Haushalt hat sie abgegeben. Sie spinnt und passt auf die Kinder auf.';
    if (role !== 'kind') return WORK[role] ?? '';
    const age = year - born;
    if (age < 3) return 'Zu arbeiten gibt es noch nichts.';
    if (age < 7) return `${WORDS[sex].Er} spielt viel und sammelt Eier und Reisig.`;
    if (age > 11) return `${WORDS[sex].Er} arbeitet schon im Stall und auf dem Feld mit.`;
    return `${WORDS[sex].Er} hütet Gänse, holt Wasser und verscheucht Vögel von den Feldern.`;
}

const list = (words: readonly string[]) =>
    words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} und ${words.at(-1)}`;

const COUNT = ['kein', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'];
const count = (number: number) => COUNT[number] ?? String(number);

function childhood({ person, house }: Neighbour): string {
    const { sex, origin, role } = person;
    const child = house.residents.find(({ parents }) => parents.includes(person.id));
    const { Er } = WORDS[sex];
    if (role === 'alt' && child !== undefined) return `${Er} lebt bei ${WORDS[sex].sein}em Sohn ${child.name}.`;
    if (origin !== undefined) return `${Er} stammt aus ${origin}.`;
    return role === 'kind' ? `${Er} ist in diesem Haus geboren.` : servantFrom(person, house);
}

/** The children of the village who serve on another farm keep the id of their first home. */
const servantFrom = ({ id, sex, parents }: Resident, house: Household) =>
    parents.length > 0 && !id.startsWith(`${house.id}-`) ? `${WORDS[sex].Er} ist im Dorf aufgewachsen.` : '';

function marriage(scene: Pick<Scene, 'households'>, { person, house }: Neighbour): string {
    const spouse = house.residents.find(({ id }) => id === person.spouse);
    if (spouse === undefined || house.married === undefined) return '';
    const born = house.residents
        .concat(residentsAway(scene, house))
        .filter(({ parents }) => parents.includes(person.id));
    const living = born.length + house.away.filter(({ id }) => !born.some(child => child.id === id)).length;
    const children = living === 0 ? '' : ` Sie haben ${count(living)} ${living === 1 ? 'Kind' : 'Kinder'}.`;
    return `Seit ${house.married} ist ${WORDS[person.sex].er} mit ${spouse.name} verheiratet.${children}`;
}

/** Grown children who live on another farm of the village. */
const residentsAway = ({ households }: Pick<Scene, 'households'>, { id, away }: Household): Resident[] =>
    households
        .filter(house => house.id !== id)
        .flatMap(({ residents }) => residents)
        .filter(person => away.some(child => child.id === person.id));

const ageAt = (years: number) => (years === 1 ? '1 Jahr' : `${years} Jahren`);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function losses({ person, house: { dead } }: Neighbour): string {
    const own = dead.filter(({ parents }) => parents.includes(person.id));
    if (own.length === 0) return '';
    const names = own.map(({ name, born, died }) =>
        died === born ? `${name} (${died}, im ersten Lebensjahr)` : `${name} (${died}, mit ${ageAt(died - born)})`
    );
    const start = own.length === 1 ? 'Ein Kind ist' : `${capital(count(own.length))} Kinder sind`;
    return `${start} früh gestorben: ${list(names)}.`;
}

/** Brothers and sisters on other farms. */
function siblingsNear(scene: Pick<Scene, 'households'>, neighbour: Neighbour): string {
    const { person, house } = neighbour;
    const found = tiesOf(scene, neighbour).filter(
        ({ role, other }) => (role === 'Bruder' || role === 'Schwester') && other.house.id !== house.id
    );
    if (found.length === 0) return '';
    const { sein } = WORDS[person.sex];
    const names = found.map(
        ({ role, other }) => `${sein}${role === 'Schwester' ? 'e' : ''} ${role} ${other.person.name}`
    );
    return `Im Dorf ${found.length === 1 ? 'wohnt' : 'wohnen'} auch ${list(names)}.`;
}

const FEASTS = [
    'trifft {er} Leute aus dem ganzen Kirchspiel',
    'bleibt {er} bis zuletzt',
    'holt {er} die besten Kleider aus der Truhe',
    'hebt {er} das ganze Frühjahr ein paar Pfennige auf',
] as const;

/** Everybody keeps the feast of the parish church, each in their own way. */
function feast(person: Resident, year: number): string {
    const { born, role } = person;
    const age = year - born;
    if (age === 0) return '';
    if (role === 'pfarrer') return 'Zur Kirchweih Ende Mai liest er die Messe für das ganze Kirchspiel.';
    if (age < 4) return spoken('Bei der Kirchweih Ende Mai saß {er} auf den Schultern der Großen.', person);
    if (age < 14) return spoken('Auf die Kirchweih Ende Mai freut {er} sich das ganze Jahr.', person);
    return spoken(`${born % 4 === 3 ? 'Für die' : 'Zur'} Kirchweih Ende Mai ${FEASTS[born % 4]}.`, person);
}

const customOf = (customs: readonly Custom[], key: string) => customs.find(({ id }) => id === key);

export interface Story {
    /** Paragraphs, never the sorrow first (ADR 0039). */
    life: string[];
    treasure: Custom | undefined;
    joy: Custom | undefined;
}

/** The life of somebody in words, put together only when the card opens. The life behind it is fixed (ADR 0039). */
export function storyOf(scene: Scene, neighbour: Neighbour): Story {
    const { person } = neighbour;
    const { everyday, year } = scene;
    const [treasure, joy, worry] = [
        customOf(everyday.treasures, person.treasure),
        customOf(everyday.joys, person.joy),
        customOf(everyday.worries, person.worry),
    ];
    const near = siblingsNear(scene, neighbour);
    return {
        life: [
            [
                `${fullName(neighbour)} ist ${ageText(person, year)}.`,
                childhood(neighbour),
                marriage(scene, neighbour),
                near,
            ],
            [workOf(neighbour, year)],
            [
                joy && spoken(joy.text, person),
                treasure &&
                    `${WORDS[person.sex].Sein} liebster Besitz ${/^(?:zwei|drei) /.test(treasure.text) ? 'sind' : 'ist'} ${treasure.text}.`,
                feast(person, year),
            ],
            [losses(neighbour), worry && spoken(worry.text, person)],
        ]
            .map(sentences => sentences.filter(Boolean).join(' '))
            .filter(text => text !== ''),
        treasure,
        joy,
    };
}

/** What a list says next to the name. */
export const noteOf = (neighbour: Neighbour, year: number): string =>
    `${standingOf(neighbour)}, ${ageText(neighbour.person, year)}`;
