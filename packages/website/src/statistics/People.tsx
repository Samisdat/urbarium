import { styled } from '@linaria/react';
import { useId, useState } from 'react';

import { count } from '../economy/amounts.ts';
import { Choice, Option } from '../economy/sheet.tsx';
import { Caption, Cloth, Lead, Note, Row, Scene } from './band.ts';
import { Figure, pictureOf } from './Figure.tsx';
import { lineUp, ORDERS } from './tally.ts';

import type { Soul } from './census.ts';
import type { Picture } from './Figure.tsx';
import type { Group, Order, Tally } from './tally.ts';

const SCALE = 0.56;

const Crowd = styled.fieldset`
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;

    label {
        position: relative;
        min-width: 28px;
        cursor: pointer;
    }

    label:hover,
    label:has(:checked) {
        background: var(--surface-card);
    }

    label:has(:checked) {
        box-shadow: inset 0 0 0 2.5px var(--ink-madder);
    }

    label:has(:focus-visible) {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 1px;
    }

    input {
        position: absolute;
        inset: 0;
        margin: 0;
        opacity: 0;
        cursor: pointer;
    }
`;

/** Stays in sight, because the figure may stand far down in the crowd. */
const Plate = styled.div`
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    min-height: 52px;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 1rem;
    margin: 0.5rem 0;
    padding: 0.25rem 0.75rem;
    border: 2px solid var(--yarn-iron-gall);
    background: var(--surface-card);

    button {
        min-height: 44px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--text-link);
        font: inherit;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

const HOMES: Record<string, Picture> = { rittersitz: 'burg', fronhof: 'halle', pfarrhof: 'kirchlein' };
const SIZES: Partial<Record<Picture, number>> = { burg: 0.5, halle: 0.55, kirchlein: 0.46, haus: 0.95 };

interface PeopleProps {
    tally: Tally;
    /** Opens the card of somebody. */
    onOpen: (id: string) => void;
}

function Crew({ group, field, onPick }: { group: Group; field: string; onPick: (soul: Soul) => void }) {
    const { name, house, souls, unknown } = group;
    const home = house === undefined ? undefined : (HOMES[house] ?? 'haus');
    return (
        <Scene>
            <Caption>
                {name}
                <span>{count(souls.length + unknown)}</span>
            </Caption>
            <Row>
                {home && (
                    <div>
                        <Figure
                            name={home}
                            scale={SIZES[home] ?? 1}
                        />
                    </div>
                )}
                {souls.map(soul => (
                    <label key={soul.id}>
                        <input
                            aria-label={`${soul.name}, ${soul.old}, ${soul.work}`}
                            name={field}
                            onChange={() => onPick(soul)}
                            type="radio"
                        />
                        <Figure
                            name={pictureOf(soul)}
                            scale={SCALE}
                        />
                    </label>
                ))}
                {Array.from({ length: unknown }, (_, index) => (
                    <div key={index}>
                        <Figure
                            name="unbekannt"
                            scale={SCALE}
                        />
                    </div>
                ))}
                {home && (
                    <div>
                        <Figure
                            name="baum"
                            scale={0.42}
                        />
                    </div>
                )}
            </Row>
        </Scene>
    );
}

/** The whole village lined up, and everybody has a name. */
export function People({ tally, onOpen }: PeopleProps) {
    const field = useId();
    const [order, setOrder] = useState<Order>('haus');
    const [picked, setPicked] = useState<string>();
    const { people, houses, souls, isPartly } = tally;
    const soul = souls.find(({ id }) => id === picked);
    return (
        <>
            <Lead>
                <strong>{count(people)}</strong> Menschen in {count(houses.length)}{' '}
                {houses.length === 1 ? 'Haushalt' : 'Haushalten'}
            </Lead>
            {isPartly && (
                <Note>
                    {souls.length === 0
                        ? 'Hier ist erst bekannt, wie viele Menschen in jedem Haus leben. Namen, Alter und Geschlecht sind noch nicht ausgewürfelt.'
                        : `Namen, Alter und Geschlecht gibt es erst für ${count(souls.length)} von ${count(people)}. Alle anderen stehen ungefärbt da.`}
                </Note>
            )}
            {souls.length > 0 && (
                <>
                    <Choice aria-label="Aufstellen nach">
                        <span>Nach</span>
                        {ORDERS.map(({ id, name }) => (
                            <Option
                                key={id}
                                isOn={id === order}
                                onClick={() => setOrder(id)}
                            >
                                {name}
                            </Option>
                        ))}
                    </Choice>
                    <Plate>
                        <output>
                            {soul === undefined ? (
                                'Tippe jemanden an.'
                            ) : (
                                <>
                                    <strong>{soul.name}</strong>, {soul.old}, {soul.work}
                                </>
                            )}
                        </output>
                        {soul && (
                            <button
                                onClick={() => onOpen(soul.id)}
                                type="button"
                            >
                                Mehr erfahren
                            </button>
                        )}
                    </Plate>
                </>
            )}
            <Crowd aria-label="Alle Menschen">
                <Cloth key={order}>
                    {lineUp(tally, order).map(group => (
                        <Crew
                            key={`${group.name} ${group.souls[0]?.id}`}
                            field={field}
                            group={group}
                            onPick={({ id }) => setPicked(id)}
                        />
                    ))}
                </Cloth>
            </Crowd>
        </>
    );
}
