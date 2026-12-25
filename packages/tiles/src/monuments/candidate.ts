import type { Row } from './wikitext.ts';

/** Old enough to be on the map (ADR 0008). */
const LATEST = 1350;
/** Older numbers are Roman or prehistoric. */
const FIRST_CENTURY = 7;

const CENTURIES = /(?:\d{1,2}\.\s*(?:[-–/,]|und|bis|oder|u\.)?\s*)+(?:J(?:h|ahrh|\.|\b))/gi;
const YEARS = /(?<!\d)[1-2]\d{3}(?!\d)/g;

/** The first year of every date in the text. A century counts from its first year. */
export function yearsOf(text: string): number[] {
    const centuries = [...text.matchAll(CENTURIES)].flatMap(([match]) =>
        [...match.matchAll(/\d{1,2}/g)].map(([century]) => (Number(century) - 1) * 100)
    );
    return [...centuries, ...[...text.matchAll(YEARS)].map(([year]) => Number(year))];
}

const EARTHWORK =
    /motte|wüstung|landwehr|hohlweg|ringwall|wallanlage|turmhügel|wehrturm|grabenanlage|gräfte|strata|landstraße|rittersitz|(?<!\p{L})(?:furt|burg)(?!\p{L})|(?:wasser|wall|höhen|ring|niederungs)burg|burg(?:anlage|bezirk|haus|hügel|platz|ruine|stelle)/iu;
const CHURCH = /kirch(?:e|turm|hof)\b|kapelle|kloster|abtei|stift\b/i;
const MODERN = /industrie|bergbau|zeche|schacht|hammerwerk|hütte|kalkofen|eisenbahn|bunker|westwall|friedhof/i;

export type Reason = 'Bauzeit' | 'Stichwort' | 'Beschreibung';

/** Why a row is worth a look, or undefined. A date in the list always beats a keyword. */
export function reasonFor({ name, built, hint }: Pick<Row, 'name' | 'built' | 'hint'>): Reason | undefined {
    const years = yearsOf(built);
    if (years.some(year => year >= (FIRST_CENTURY - 1) * 100 && year <= LATEST)) return 'Bauzeit';
    if (MODERN.test(name)) return undefined;
    if (hint !== '') return 'Beschreibung';
    if (years.length > 0) return undefined;
    return EARTHWORK.test(name) || CHURCH.test(name) ? 'Stichwort' : undefined;
}
