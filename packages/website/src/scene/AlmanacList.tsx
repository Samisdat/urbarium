import { List } from './List.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { AlmanacEntry } from '@urbarium/data';

interface AlmanacListProps {
    almanac: readonly AlmanacEntry[];
    onSelect: (selection: Selection) => void;
}

/** Every entry by its group, also those that nothing in the scene leads to. */
export function AlmanacList({ almanac, onSelect }: AlmanacListProps) {
    const groups = [...new Set(almanac.map(({ group }) => group))];
    return (
        <>
            <h2>Almanach</h2>
            <p>Wozu etwas gut war, wie viel Arbeit es machte und was heute anders ist.</p>
            <List>
                {groups.map(name => {
                    const entries = almanac.filter(({ group }) => group === name);
                    return (
                        <li key={name}>
                            <details>
                                <summary>
                                    {name} ({entries.length})
                                </summary>
                                {entries.map(entry => (
                                    <div key={entry.id}>
                                        <button
                                            onClick={() => onSelect({ kind: 'entry', id: entry.id })}
                                            type="button"
                                        >
                                            {entry.name}
                                        </button>
                                    </div>
                                ))}
                            </details>
                        </li>
                    );
                })}
            </List>
        </>
    );
}
