import { List } from './List.ts';
import { fullName } from './residents.ts';
import { noteOf } from './story.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { Household } from '@urbarium/scene';

interface PeopleListProps {
    house: Household;
    year: number;
    onOpen: (selection: Selection) => void;
}

/** Everybody of one house, each with standing and age. */
export function PeopleList({ house, year, onOpen }: PeopleListProps) {
    return (
        <List>
            {house.residents.map(person => (
                <li key={person.id}>
                    <button
                        onClick={() => onOpen({ kind: 'resident', id: person.id })}
                        type="button"
                    >
                        {fullName({ person, house })}
                    </button>
                    <small>{noteOf({ person, house }, year)}</small>
                </li>
            ))}
        </List>
    );
}
