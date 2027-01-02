import { styled } from '@linaria/react';

import { count, days } from '../economy/amounts.ts';
import { Caption, Lead, Note, TallRow } from './band.ts';
import { Figure } from './Figure.tsx';

import type { Tally } from './tally.ts';

const Strip = styled.svg`
    display: block;
    width: 100%;
    height: 56px;
    margin: 0.5rem 0 1rem;
    border: 2.5px solid var(--yarn-iron-gall);
    box-sizing: border-box;
`;

const Posts = styled.ol`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
    align-items: start;
    margin: 0;
    padding: 0;
    list-style: none;

    p {
        margin: 0.25rem 1rem 1rem 0;
    }

    /* A post with many parts takes the whole width. */
    > li[data-wide='true'] {
        grid-column: 1 / -1;
    }

    ul {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        margin: 0 0 1rem;
        padding: 0;
        list-style: none;
    }

    ul p {
        margin: 0.15rem 0.5rem 0.75rem 0;
        line-height: 1.2;
    }

    i {
        display: inline-block;
        width: 0.9em;
        height: 0.9em;
        margin-right: 0.4rem;
        border: 1.5px solid var(--yarn-iron-gall);
        vertical-align: -0.1em;
    }
`;

const DYES = ['madder', 'verdigris', 'ochre', 'woad', 'gilt', 'weld', 'lapis', 'vermilion', 'iron-gall'] as const;
const WIDTH = 1000;
const SCALE = 0.95;
const percent = (share: number) => `${share < 0.01 ? 'unter 1' : count(share * 100)} %`;

/** What the days of a year go to, as one long cloth. */
export function Labour({ tally: { work, people } }: { tally: Tally }) {
    const all = work.reduce((sum, { amount }) => sum + amount, 0);
    const posts = work.map((post, index) => ({
        ...post,
        dye: `var(--yarn-${DYES[index % DYES.length]})`,
        from: work.slice(0, index).reduce((sum, { amount }) => sum + amount, 0) / all,
        share: post.amount / all,
    }));
    return (
        <>
            <Lead>
                <strong>{count(days(all))}</strong> Arbeitstage im Jahr für {count(people)} Menschen
            </Lead>
            <Strip
                aria-hidden="true"
                preserveAspectRatio="none"
                viewBox={`0 0 ${WIDTH} 56`}
            >
                {posts.map(({ name, dye, from, share }) => (
                    <g key={name}>
                        <path
                            d={`M${from * WIDTH} 0h${share * WIDTH}v56h${-share * WIDTH}Z`}
                            fill={dye}
                            stroke="var(--yarn-iron-gall)"
                            strokeWidth="2"
                        />
                        <path
                            d={Array.from(
                                { length: 9 },
                                (_, row) => `M${from * WIDTH} ${4 + row * 6}h${share * WIDTH}`
                            ).join('')}
                            opacity="0.25"
                            stroke="var(--surface-card)"
                            strokeDasharray="14 3"
                            strokeWidth="2"
                        />
                    </g>
                ))}
            </Strip>
            <Posts>
                {posts.map(({ name, work: scene, amount, share, note, dye, isMixed, parts }) => (
                    <li
                        key={name}
                        data-wide={parts.length > 0}
                    >
                        <Caption>{name}</Caption>
                        {parts.length === 0 && (
                            <TallRow>
                                <Figure
                                    name={scene}
                                    scale={SCALE}
                                />
                            </TallRow>
                        )}
                        <p>
                            <i
                                aria-hidden="true"
                                style={{ background: dye }}
                            />
                            <strong>{percent(share)}</strong>, {count(days(amount))} Tage. {note}
                            {isMixed && ' Diese Zahl ist noch nicht geteilt.'}
                        </p>
                        {parts.length > 0 && (
                            <ul>
                                {parts.map(part => (
                                    <li key={part.name}>
                                        <TallRow>
                                            <Figure
                                                name={part.work}
                                                scale={SCALE}
                                            />
                                        </TallRow>
                                        <p>
                                            <strong>{part.name}</strong>
                                            <br />
                                            {count(days(part.amount))} Tage
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </Posts>
            <Note>
                Ein Arbeitstag hat zehn Stunden. Pflügen, Ernten, Dreschen, Hausarbeit und Kleidung sind aus Angaben für
                andere Gegenden und Zeiten gerechnet, alles andere ist angenommen. Sonntage und Feiertage fehlen: Auch
                dann wurde gekocht, gemolken und Wasser geholt. Spinnen zählt nur zur Hälfte, weil es nebenher ging.
            </Note>
        </>
    );
}
