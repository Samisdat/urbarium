import { EntryLink } from './EntryLink.tsx';
import { yearsOf } from './kin.ts';
import { KinList } from './KinList.tsx';

import type { Directory } from './directory.ts';
import type { Person } from '@urbarium/data';

const isTied = (id: string, { home, mentions }: Pick<Person, 'home' | 'mentions'>) =>
    home?.place === id || mentions.some(({ place }) => place === id);

/** Families and people of a place, and whom they are related to elsewhere (ADR 0030). */
export function PeopleHere({ place, directory }: { place: string; directory: Directory }) {
    const people = directory.people.filter(person => isTied(place, person));
    const families = directory.families.filter(({ mentions }) => isTied(place, { home: undefined, mentions }));
    if (people.length === 0 && families.length === 0) return null;
    return (
        <>
            {families.map(({ id }) => (
                <div key={id}>
                    <dt>Familie</dt>
                    <dd>
                        <EntryLink
                            directory={directory}
                            to={{ kind: 'family', id }}
                        />
                    </dd>
                </div>
            ))}
            {people.map(person => (
                <div key={person.id}>
                    <dt>Person, genannt {yearsOf(person.mentions)}</dt>
                    <dd>
                        <EntryLink
                            directory={directory}
                            to={{ kind: 'person', id: person.id }}
                        />
                        {person.home?.relation === 'herkunft' && <small>Nur der Name verweist auf den Ort.</small>}
                        <KinList
                            brief
                            directory={directory}
                            person={person}
                        />
                    </dd>
                </div>
            ))}
        </>
    );
}
