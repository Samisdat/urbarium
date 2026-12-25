import type { Person, PersonMention, Role } from '@urbarium/data';

const WORDS: Record<Role, Record<Person['sex'], string>> = {
    elternteil: { mann: 'Vater', frau: 'Mutter' },
    kind: { mann: 'Sohn', frau: 'Tochter' },
    geschwister: { mann: 'Bruder', frau: 'Schwester' },
    ehe: { mann: 'Ehemann', frau: 'Ehefrau' },
    schwiegerelternteil: { mann: 'Schwiegervater', frau: 'Schwiegermutter' },
    schwiegerkind: { mann: 'Schwiegersohn', frau: 'Schwiegertochter' },
    schwager: { mann: 'Schwager', frau: 'Schwägerin' },
    grosselternteil: { mann: 'Großvater', frau: 'Großmutter' },
    enkel: { mann: 'Enkel', frau: 'Enkelin' },
    'onkel-tante': { mann: 'Onkel', frau: 'Tante' },
    'neffe-nichte': { mann: 'Neffe', frau: 'Nichte' },
};

/** "Schwiegersohn von", to be followed by the name of the other. */
export const kinText = (role: Role, sex: Person['sex']) => `${WORDS[role][sex]} von`;

const RANKS: Record<NonNullable<PersonMention['rank']>, string> = {
    ritter: 'Ritter',
    knappe: 'Knappe',
    edelherr: 'Edelherr',
    graf: 'Graf',
    buerger: 'Bürger',
};
export const rankText = (rank: NonNullable<PersonMention['rank']>) => RANKS[rank];

/** "1274" or "1288 bis 1303" */
export function yearsOf(mentions: readonly PersonMention[]): string {
    const years = mentions.map(({ year }) => year);
    const [first, last] = [Math.min(...years), Math.max(...years)];
    return first === last ? `${first}` : `${first} bis ${last}`;
}
