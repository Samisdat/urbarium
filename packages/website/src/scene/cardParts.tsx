import { styled } from '@linaria/react';

import { SourceLink } from '../map/Certainty.tsx';
import { List } from './List.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { MapTarget } from '../map/MapView.tsx';
import type { AlmanacEntry, Projection, Source, Village } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

/** What every card of a scene needs to explain itself and to lead on. */
export interface CardWorld {
    scene: Scene;
    village: Village;
    almanac: readonly AlmanacEntry[];
    projections: readonly Projection[];
    /** What every farm grows, gets and gives, in words. */
    supplies: Record<string, readonly string[]>;
    sources: Record<string, Source>;
    /** Hides everybody invented. */
    attestedOnly: boolean;
    onOpen: (selection: Selection) => void;
    onGo: (target: MapTarget) => void;
    onClose: () => void;
}

export const LinkButton = styled.button`
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--text-link);
    font: inherit;
    text-align: left;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

const Path = styled.p`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 0.4rem;
`;

interface UpProps {
    title: string;
    to: Selection;
    toName: string;
    onOpen: (selection: Selection) => void;
}

/** One step up: from the hen to its farm, from the farm to the village. */
export function Up({ title, to, toName, onOpen }: UpProps) {
    return (
        <Path>
            {title}:{' '}
            <LinkButton
                onClick={() => onOpen(to)}
                type="button"
            >
                {toName}
            </LinkButton>
        </Path>
    );
}

/** Titles with their links, or nothing. */
export function SourceList({ ids, sources }: { ids: readonly string[]; sources: Record<string, Source> }) {
    const known = ids.flatMap(id => (sources[id] === undefined ? [] : [{ id, ...sources[id] }]));
    if (known.length === 0) return null;
    return (
        <small>
            {known.map(({ id, link, title }, index) => (
                <span key={id}>
                    {index > 0 && ', '}
                    <SourceLink href={link}>{title}</SourceLink>
                </span>
            ))}
        </small>
    );
}

interface AlmanacProps {
    entry: AlmanacEntry;
    world: CardWorld;
}

/** The explanation, with its sources, or the word that it has none. */
export function AlmanacText({ entry: { summary, sections }, world }: AlmanacProps) {
    return (
        <>
            <p>
                <strong>{summary}</strong>
            </p>
            <dl>
                {sections.map(({ title, text, sources }) => (
                    <div key={title}>
                        <dt>{title}</dt>
                        <dd>
                            {text}
                            {sources.length === 0 ? (
                                <small>Eigene Erklärung, noch ohne Quelle.</small>
                            ) : (
                                <SourceList
                                    ids={sources}
                                    sources={world.sources}
                                />
                            )}
                        </dd>
                    </div>
                ))}
            </dl>
        </>
    );
}

/** Other entries of the almanac that go with this one. */
export function Links({ ids, world: { almanac, onOpen } }: { ids: readonly string[]; world: CardWorld }) {
    const related = ids.flatMap(id => almanac.find(entry => entry.id === id) ?? []);
    if (related.length === 0) return null;
    return (
        <>
            <h3>Mehr im Almanach</h3>
            <List>
                {related.map(({ id, name }) => (
                    <li key={id}>
                        <button
                            onClick={() => onOpen({ kind: 'entry', id })}
                            type="button"
                        >
                            {name}
                        </button>
                    </li>
                ))}
            </List>
        </>
    );
}
