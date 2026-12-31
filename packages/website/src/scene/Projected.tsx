import { SourceLink } from '../map/Certainty.tsx';
import { middleOf, nameOf, placesOf } from './labels.ts';
import { List } from './List.ts';

import type { MapTarget } from '../map/MapView.tsx';
import type { Projection, Source } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

const CHAIN = [
    { key: 'occurrence', title: 'Gab es das hier?' },
    { key: 'density', title: 'Wie viele?' },
    { key: 'placement', title: 'Warum gerade hier?' },
    { key: 'appearance', title: 'Warum sieht es so aus?' },
] as const;

interface ProjectedProps {
    scene: Scene;
    projections: readonly Projection[];
    sources: Record<string, Source>;
    onGo: (target: MapTarget) => void;
}

/** What stands in the scene for many that no source names, each with its chain of reasons (ADR 0020). */
export function Projected({ scene, projections, sources, onGo }: ProjectedProps) {
    const entries = placesOf(scene).flatMap(part => {
        const projection = projections.find(({ id }) => id === part.projection);
        return projection === undefined ? [] : [{ part, projection }];
    });
    if (entries.length === 0) return null;
    return (
        <>
            <h2>Stellvertretend eingezeichnet</h2>
            <p>
                Hochgerechnet: Keine Quelle nennt sie hier, aber in der Gegend muss es sie gegeben haben. Die Stelle ist
                plausibel, nicht belegt.
            </p>
            <List>
                {entries.map(({ part, projection }) => (
                    <li key={part.id}>
                        <button
                            onClick={() => {
                                const [east, north] = middleOf(part);
                                onGo({ east, north });
                            }}
                            type="button"
                        >
                            {nameOf(part)}
                        </button>
                        <small>{part.reason}</small>
                        <details>
                            <summary>Worauf das beruht</summary>
                            {CHAIN.map(({ key, title }) => (
                                <small key={key}>
                                    <strong>{title}</strong> {projection[key].reason}{' '}
                                    {projection[key].sources.flatMap((id, index) => {
                                        const source = sources[id];
                                        if (source === undefined) return [];
                                        return [
                                            <span key={id}>
                                                {index > 0 && ', '}
                                                <SourceLink href={source.link}>{source.title}</SourceLink>
                                            </span>,
                                        ];
                                    })}
                                </small>
                            ))}
                        </details>
                    </li>
                ))}
            </List>
        </>
    );
}
