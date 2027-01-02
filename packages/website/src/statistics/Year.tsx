import { styled } from '@linaria/react';
import { useId, useState } from 'react';

import { Caption, Cloth, Lead, Note, TallRow } from './band.ts';
import { Figure } from './Figure.tsx';
import { isAlways, isDueIn, MONTHS, monthsOf, TASKS } from './year.ts';

const Months = styled.fieldset`
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    margin: 0;
    padding: 0;
    border: 1.5px solid var(--yarn-iron-gall);

    label {
        position: relative;
        display: grid;
        place-items: center;
        min-height: 44px;
        outline: 1px solid var(--yarn-iron-gall);
        background: var(--surface-card);
        cursor: pointer;
    }

    label:has(:checked) {
        background: var(--ink-madder);
        color: var(--surface-card);
        text-decoration: underline;
        text-underline-offset: 4px;
    }

    label:has(:focus-visible) {
        z-index: 1;
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }

    input {
        position: absolute;
        inset: 0;
        margin: 0;
        opacity: 0;
        cursor: pointer;
    }

    @media (width < 800px) {
        grid-template-columns: repeat(6, 1fr);
    }
`;

const Spans = styled.table`
    width: 100%;
    margin-top: 1rem;
    border-collapse: collapse;

    th {
        padding: 0.3rem 0.75rem 0.3rem 0;
        font-weight: 400;
        text-align: left;
        white-space: nowrap;
    }

    td {
        padding: 0.3rem 0;
    }

    tr + tr {
        border-top: 1px solid var(--yarn-ochre);
    }

    tr[data-now='true'] th {
        font-weight: 700;
    }

    svg {
        display: block;
        width: 100%;
        height: 14px;
    }

    small {
        display: block;
    }
`;

/** The day of the scene is in August (ADR 0043). */
const AUGUST = 8;
const DYES = ['madder', 'woad', 'verdigris', 'ochre'] as const;

/** The labours of the months, as they stand along the lower border of the embroidery and in calendars. */
export function Year() {
    const field = useId();
    const [month, setMonth] = useState(AUGUST);
    const due = TASKS.filter(task => isDueIn(task, month));
    const season = due.filter(task => !isAlways(task));
    const always = due.filter(isAlways).map(({ name }) => name);
    return (
        <>
            <Lead>
                <strong>{MONTHS[month - 1]}</strong>
            </Lead>
            <Months aria-label="Monat">
                {MONTHS.map((name, index) => (
                    <label key={name}>
                        <input
                            aria-label={name}
                            checked={index + 1 === month}
                            name={field}
                            onChange={() => setMonth(index + 1)}
                            type="radio"
                        />
                        {name.slice(0, 3)}
                    </label>
                ))}
            </Months>
            <Cloth>
                {season.map(({ name, work }) => (
                    <div
                        key={name}
                        style={{ flex: '1 0 auto' }}
                    >
                        <Caption>{name}</Caption>
                        <TallRow>
                            <Figure
                                name={work}
                                scale={0.98}
                            />
                        </TallRow>
                    </div>
                ))}
            </Cloth>
            <p>Dazu wie in jedem Monat: {always.join(', ')}.</p>
            <Spans>
                <thead>
                    <tr>
                        <th scope="col">Arbeit</th>
                        <th scope="col">Wann</th>
                    </tr>
                </thead>
                <tbody>
                    {TASKS.map((task, index) => (
                        <tr
                            key={task.name}
                            data-now={due.includes(task)}
                        >
                            <th scope="row">{task.name}</th>
                            <td>
                                <svg
                                    aria-hidden="true"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 120 14"
                                >
                                    {MONTHS.map((name, at) => (
                                        <path
                                            key={name}
                                            d={`M${at * 10 + 0.4} 2h9.200v10h-9.200Z`}
                                            fill={
                                                isDueIn(task, at + 1)
                                                    ? `var(--yarn-${DYES[index % DYES.length]})`
                                                    : 'var(--surface-card)'
                                            }
                                        />
                                    ))}
                                    <path
                                        d={`M${(month - 1) * 10 + 0.2} 0.800h9.600v12.400h-9.600Z`}
                                        fill="none"
                                        stroke="var(--yarn-iron-gall)"
                                        strokeWidth="1.5"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                </svg>
                                <small>
                                    {monthsOf(task)}
                                    {task.isAttested !== true && ', angenommen'}
                                </small>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Spans>
            <Note>
                Der Kalender gilt für alle Orte. Nur für die Schweinemast und die Honigernte steht eine Quelle im
                Almanach, alle anderen Monate sind angenommen. Wie viel in welchem Monat zu tun war, ist noch nicht
                gerechnet.
            </Note>
        </>
    );
}
