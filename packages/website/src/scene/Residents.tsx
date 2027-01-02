import { Patch } from '../map/LayerSwitches.tsx';
import { List } from './List.ts';
import { PeopleList } from './PeopleList.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { Scene } from '@urbarium/scene';
import type { CSSProperties } from 'react';

interface ResidentsProps {
    scene: Scene;
    attestedOnly: boolean;
    onToggle: () => void;
    onSelect: (selection: Selection) => void;
}

/** Everybody who lives in the village, by house. All of them are invented (ADR 0039). */
export function Residents({ scene, attestedOnly, onToggle, onSelect }: ResidentsProps) {
    const { households, parts, year } = scene;
    const people = households.reduce((sum, { residents }) => sum + residents.length, 0);
    return (
        <>
            <h2>Bewohner</h2>
            <p>
                {people} Menschen, alle erfunden. Ihre Namen folgen den Zinslisten von Gerresheim, ihr Leben unseren
                Annahmen.
            </p>
            <Patch style={{ '--patch-color': 'var(--ink-madder)' } as CSSProperties}>
                <input
                    checked={attestedOnly}
                    onChange={onToggle}
                    type="checkbox"
                />
                <span>Nur Belegtes zeigen</span>
            </Patch>
            {!attestedOnly && (
                <List>
                    {households.map(house => (
                        <li key={house.id}>
                            <details>
                                <summary>
                                    {parts.find(({ id }) => id === house.id)?.name} ({house.residents.length})
                                </summary>
                                <PeopleList
                                    {...{ house, year }}
                                    onOpen={onSelect}
                                />
                            </details>
                        </li>
                    ))}
                </List>
            )}
        </>
    );
}
