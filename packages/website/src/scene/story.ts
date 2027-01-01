import { ageText, fullName, standingOf, tiesOf } from './residents.ts';
import { manners, talesOf } from './tales.ts';

import type { Neighbour } from './residents.ts';
import type { Told } from './tales.ts';
import type { Household, Resident, Role, Scene, Trade } from '@urbarium/scene';

const WORDS = {
    mann: { er: 'er', Er: 'Er', sein: 'sein' },
    frau: { er: 'sie', Er: 'Sie', sein: 'ihr' },
} as const;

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

/** The family of a knight, as far as the village does not say it in its own words. */
function nobleWork({ role, sex }: Resident, age: number): string {
    if (role === 'alt')
        return sex === 'mann'
            ? 'Haus und Waffen hat er abgegeben. Er redet trotzdem bei allem mit und sitzt am liebsten am Kamin.'
            : 'Die Schlüssel hat sie abgegeben. Sie stickt, betet und weiß, wer mit wem verwandt ist.';
    if (age < 3) return 'Zu lernen gibt es noch nichts.';
    if (age < 7) return `${WORDS[sex].Er} spielt den ganzen Tag im Hof.`;
    return sex === 'mann'
        ? 'Er lernt reiten, fechten und bei Tisch bedienen.'
        : 'Sie lernt spinnen, sticken und einen großen Haushalt führen.';
}

/** Whoever is too old or too young for the work of the farm, but helps with it. */
function familyWork({ role, sex }: Resident, age: number): string {
    if (role === 'alt')
        return sex === 'mann'
            ? 'Den Hof hat er abgegeben. Er flickt Zäune und Geräte und passt auf die Kinder auf.'
            : 'Den Haushalt hat sie abgegeben. Sie spinnt und passt auf die Kinder auf.';
    if (age < 3) return 'Zu arbeiten gibt es noch nichts.';
    if (age < 7) return `${WORDS[sex].Er} spielt viel und sammelt Eier und Reisig.`;
    if (age > 11) return `${WORDS[sex].Er} arbeitet schon im Stall und auf dem Feld mit.`;
    return `${WORDS[sex].Er} hütet Gänse, holt Wasser und verscheucht Vögel von den Feldern.`;
}

function workOf({ year, homes }: Pick<Scene, 'year' | 'homes'>, { person, house }: Neighbour): string {
    const { role, born } = person;
    const work: { [role in Role]?: string | undefined } = homes.find(({ id }) => id === house.id)?.work ?? {};
    const special = work[role];
    if (special !== undefined) return special;
    if (role === 'mann' && house.trade !== undefined) return TRADES[house.trade];
    if (role !== 'kind' && role !== 'alt') return WORK[role] ?? '';
    return house.estate === 'ritter' ? nobleWork(person, year - born) : familyWork(person, year - born);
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

/** The life of somebody in paragraphs, put together only when the card opens. Never the sorrow first (ADR 0039). */
export function lifeOf(scene: Scene, neighbour: Neighbour): string[] {
    const { person } = neighbour;
    const { year } = scene;
    const tales = talesOf(scene, neighbour);
    const told = (tone: Told['topic']['tone']) =>
        tales.filter(({ topic }) => topic.tone === tone).map(({ sentence }) => sentence);
    return [
        [
            `${fullName(neighbour)} ist ${ageText(person, year)}.`,
            childhood(neighbour),
            marriage(scene, neighbour),
            siblingsNear(scene, neighbour),
        ],
        [workOf(scene, neighbour)],
        manners(scene, neighbour),
        told('hell'),
        [losses(neighbour)],
        told('dunkel'),
    ]
        .map(sentences => sentences.filter(Boolean).join(' '))
        .filter(text => text !== '');
}

/** What a list says next to the name. */
export const noteOf = (neighbour: Neighbour, year: number): string =>
    `${standingOf(neighbour)}, ${ageText(neighbour.person, year)}`;
