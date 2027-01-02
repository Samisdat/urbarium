import { spentOf } from '@urbarium/data';

import type { Purse } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

const marks = (value: number) => `${value.toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mark`;

/** What the knights of a village get and spend, in words, by the part they live in. */
export function moneyOf(
    { homes }: Pick<Scene, 'homes'>,
    purses: readonly Purse[],
    names: Readonly<Record<string, string>>
): Record<string, string[]> {
    const lines = homes.flatMap(({ id, estate }) => {
        const purse = purses.find(({ family }) => family === estate?.family);
        if (purse === undefined) return [];
        const { income, costs } = purse;
        const dearest = costs.toSorted((a, b) => b.marks - a.marks)[0];
        return [
            [
                id,
                [
                    `Geld: Bekommt als ${income.name} etwa ${marks(income.marks)} Silber im Jahr. Gezahlt von: ${names[income.from] ?? income.from}. Angenommen.`,
                    `Davon gehen im Schnitt ${marks(spentOf(purse))} wieder weg: ${costs.map(({ name }) => name).join(', ')}. Gerechnet.`,
                    ...(dearest === undefined
                        ? []
                        : [
                              `Am teuersten: ${dearest.name}, etwa ${marks(dearest.marks)}. Das ist das Einkommen von ${(dearest.marks / income.marks).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Jahren.`,
                          ]),
                ],
            ] as const,
        ];
    });
    return Object.fromEntries(lines.map(([id, texts]) => [id, [...texts]]));
}
