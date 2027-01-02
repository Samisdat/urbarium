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

const Scenes = styled.ol`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
    margin: 0;
    padding: 0;
    list-style: none;

    p {
        margin: 0.25rem 1rem 1rem 0;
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
            <Scenes>
                {posts.map(({ name, work: scene, amount, share, note, dye, isMixed }) => (
                    <li key={name}>
                        <Caption>{name}</Caption>
                        <TallRow>
                            <Figure
                                name={scene}
                                scale={0.98}
                            />
                        </TallRow>
                        <p>
                            <i
                                aria-hidden="true"
                                style={{ background: dye }}
                            />
                            <strong>{share < 0.01 ? 'unter 1' : count(share * 100)} %</strong>, {count(days(amount))}{' '}
                            Tage. {note}
                            {isMixed && ' Diese Zahl ist noch nicht geteilt.'}
                        </p>
                    </li>
                ))}
            </Scenes>
            <Note>
                Alle Tage sind angenommen oder aus den Mengen gerechnet. Kinder zählen nur zum Teil. Wo etwas „noch
                nicht geteilt“ ist, lässt sich nicht sagen, wie viel davon etwa aufs Spinnen entfällt.
            </Note>
        </>
    );
}
