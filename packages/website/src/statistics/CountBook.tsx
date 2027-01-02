import { styled } from '@linaria/react';
import { useState } from 'react';

import { count, days } from '../economy/amounts.ts';
import { Choice, Option } from '../economy/sheet.tsx';
import { Lead, Note } from './band.ts';
import { goodsOf, quantity } from './goods.ts';

import type { Stamp } from './goods.ts';
import type { Tally } from './tally.ts';

const Table = styled.table`
    width: 100%;
    margin: 1rem 0;
    border-collapse: collapse;

    caption {
        margin-top: 1rem;
        color: var(--ink-woad);
        font:
            400 1.15rem/1.2 'Uncial Antiqua',
            Georgia,
            serif;
        text-align: left;
    }

    th,
    td {
        padding: 0.4rem 0.75rem 0.4rem 0;
        border-bottom: 1px solid var(--yarn-ochre);
        font-weight: 400;
        text-align: left;
        vertical-align: top;
    }

    td:nth-child(2) {
        text-align: right;
        white-space: nowrap;
    }

    td:last-child {
        width: 7.5rem;
    }

    mark {
        padding: 0 0.4rem;
        border: 1.5px solid var(--yarn-iron-gall);
        background: var(--surface-card);
        color: var(--text-default);
        white-space: nowrap;
    }

    mark[data-gap='true'] {
        border-style: dashed;
        background: none;
    }
`;

interface Line {
    name: string;
    value: string;
    stamp: Stamp;
}

const GAPS: readonly Stamp[] = ['fehlt', 'Sammelzahl'];
const MISSING = ['Köhlern'];

function linesOf(tally: Tally): { title: string; lines: readonly Line[] }[] {
    const { people, houses, souls, work } = tally;
    const known = (stamp: Stamp): Pick<Line, 'value' | 'stamp'> => ({
        value: `${count(souls.length)} von ${count(people)}`,
        stamp: souls.length === 0 ? 'fehlt' : stamp,
    });
    return [
        {
            title: 'Menschen',
            lines: [
                { name: 'Haushalte', value: count(houses.length), stamp: 'angenommen' },
                { name: 'Menschen', value: count(people), stamp: 'angenommen' },
                { name: 'mit Alter und Geschlecht', ...known('erfunden') },
                { name: 'mit Beruf', ...known('erfunden') },
            ],
        },
        {
            title: 'Güter',
            lines: goodsOf(tally).map(good => ({
                name: good.name,
                value: good.amount === undefined ? '–' : quantity(good),
                stamp: good.stamp,
            })),
        },
        {
            title: 'Arbeit',
            lines: [
                ...work.flatMap(({ name, amount, isMixed, parts }): Line[] =>
                    parts.length > 0
                        ? parts.map(part => ({
                              name: part.name,
                              value: `${count(days(part.amount))} Tage`,
                              stamp: part.isComputed ? 'gerechnet' : 'angenommen',
                          }))
                        : [
                              {
                                  name,
                                  value: `${count(days(amount))} Tage`,
                                  stamp: isMixed === true ? 'Sammelzahl' : 'angenommen',
                              },
                          ]
                ),
                ...MISSING.map((name): Line => ({ name, value: '–', stamp: 'fehlt' })),
            ],
        },
    ];
}

/** Every number with where it comes from. Gaps are part of it (ADR 0053). */
export function CountBook({ tally }: { tally: Tally }) {
    const [isGaps, setGaps] = useState(false);
    const tables = linesOf(tally);
    const gaps = tables.flatMap(({ lines }) => lines.filter(({ stamp }) => GAPS.includes(stamp)));
    return (
        <>
            <Lead>
                <strong>{gaps.length}</strong> Zahlen fehlen oder sind noch nicht geteilt
            </Lead>
            <Choice aria-label="Zeilen">
                <Option
                    isOn={!isGaps}
                    onClick={() => setGaps(false)}
                >
                    Alles
                </Option>
                <Option
                    isOn={isGaps}
                    onClick={() => setGaps(true)}
                >
                    Nur Lücken
                </Option>
            </Choice>
            {tables.map(({ title, lines }) => {
                const shown = isGaps ? lines.filter(({ stamp }) => GAPS.includes(stamp)) : lines;
                if (shown.length === 0) return undefined;
                return (
                    <Table key={title}>
                        <caption>{title}</caption>
                        <thead>
                            <tr>
                                <th scope="col">Was</th>
                                <td>Wie viel</td>
                                <td>Woher</td>
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map(({ name, value, stamp }) => (
                                <tr key={name}>
                                    <th scope="row">{name}</th>
                                    <td>{value}</td>
                                    <td>
                                        <mark data-gap={GAPS.includes(stamp)}>{stamp}</mark>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                );
            })}
            <Note>
                Keine dieser Zahlen ist überliefert. „Gezeichnet“ heißt: im Luftbild gezählt. „Sammelzahl“ heißt:
                mehrere Arbeiten in einer Zahl.
            </Note>
        </>
    );
}
