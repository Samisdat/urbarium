import { styled } from '@linaria/react';
import { useEffect, useRef } from 'react';

import { Motif } from './Embroidery.tsx';
import { Initial } from './Initial.tsx';
import { people, shieldOf } from './motifs.ts';

import type { Lord, Place } from '@urbarium/data';

const List = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;
`;

const Item = styled.li`
    border-top: 1px solid var(--yarn-ochre);

    h3 {
        margin: 0;
        font:
            400 1.15rem/1.3 'Uncial Antiqua',
            Georgia,
            serif;
    }

    h3 button {
        display: flex;
        align-items: center;
        gap: 1rem;
        width: 100%;
        min-height: 48px;
        padding: 0.5rem 0.25rem;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
    }

    h3 button[aria-expanded='true'] {
        color: var(--ink-vermilion);
        font-size: 1.6rem;
    }

    h3 span {
        margin-left: auto;
        font:
            400 1.05rem/1.2 Almendra,
            Georgia,
            serif;
    }

    > p {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        margin: -0.5rem 0.25rem 0.6rem;
        line-height: 1.2;
    }

    > p svg {
        flex: none;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: -2px;
    }
`;

const Details = styled.div`
    padding: 0 0.25rem 1rem;

    p,
    dl {
        margin: 0 0 0.75rem;
    }

    dt {
        color: var(--ink-madder);
        font-weight: 700;
    }

    dd {
        margin: 0 0 0.5rem;
    }

    small {
        display: block;
        font-size: 1rem;
    }
`;

const when = ({ year, approximate }: { year: number; approximate: boolean }) => `${approximate ? 'um ' : ''}${year}`;

/** Who owned the place and how many lived there: the short answer below every name. */
function Summary({ place, lords }: { place: Place; lords: Record<string, Lord> }) {
    const lord = place.lord && lords[place.lord.name];
    return (
        <p>
            <svg
                aria-hidden="true"
                height="30"
                viewBox="-17 -19 34 42"
                width="24"
            >
                <Motif markup={shieldOf(place, lords)} />
            </svg>
            <span>
                {lord?.name ?? 'Grundherr unbekannt'}
                {place.residents !== undefined && `, ${people(place.residents)}`}
            </span>
        </p>
    );
}

function PlaceDetails({
    place,
    sources,
    lords,
}: {
    place: Place;
    sources: Record<string, string>;
    lords: Record<string, Lord>;
}) {
    const lord = place.lord && lords[place.lord.name];
    const unverified = place.mentions.some(({ verified }) => !verified);
    return (
        <Details>
            <p>
                Existenz: {place.existence}. Lage: {place.position}.
                {unverified && ' Die Nennungen sind noch nicht geprüft, deshalb zählt der Ort höchstens als vermutet.'}
            </p>
            {place.lord && lord && (
                <p>
                    Grundherr: {lord.name}, genannt {when(place.lord)}.
                    {place.holder && ` Dort saß ${when(place.holder)}: ${place.holder.name}.`}
                </p>
            )}
            <dl>
                {place.mentions.map(mention => (
                    <div key={`${mention.year}${mention.source}`}>
                        <dt>{when(mention)}</dt>
                        <dd>
                            {mention.statement}
                            <small>
                                {sources[mention.source]}, {mention.page}
                            </small>
                        </dd>
                    </div>
                ))}
            </dl>
        </Details>
    );
}

interface PlaceListProps {
    lords: Record<string, Lord>;
    places: readonly Place[];
    sources: Record<string, string>;
    selected: string | undefined;
    /** Set when the selection came from the map: the list then takes the focus. */
    focus: { id: string } | undefined;
    onToggle: (id: string) => void;
}

export function PlaceList({ lords, places, sources, selected, focus, onToggle }: PlaceListProps) {
    const buttons = useRef(new Map<string, HTMLButtonElement>());

    useEffect(() => {
        const button = focus && buttons.current.get(focus.id);
        button?.focus({ preventScroll: true });
        button?.scrollIntoView({ block: 'start' });
    }, [focus]);

    return (
        <List>
            {places.map(place => {
                const open = place.id === selected;
                return (
                    <Item key={place.id}>
                        <h3>
                            <button
                                ref={button => {
                                    if (button !== null) buttons.current.set(place.id, button);
                                }}
                                aria-expanded={open}
                                onClick={() => onToggle(place.id)}
                                type="button"
                            >
                                {open && <Initial name={place.name} />}
                                {place.name}
                                <span>{place.level}</span>
                            </button>
                        </h3>
                        <Summary
                            lords={lords}
                            place={place}
                        />
                        {open && (
                            <PlaceDetails
                                lords={lords}
                                place={place}
                                sources={sources}
                            />
                        )}
                    </Item>
                );
            })}
        </List>
    );
}
