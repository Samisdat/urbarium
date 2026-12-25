import { styled } from '@linaria/react';

import { Certainty } from './Certainty.tsx';
import { distance } from './directory.ts';
import { EntryLink } from './EntryLink.tsx';
import { kinText } from './kin.ts';

import type { Directory } from './directory.ts';
import type { Kin, Person } from '@urbarium/data';

const List = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;

    li + li {
        margin-top: 0.4rem;
    }
`;

const HOMES: Record<NonNullable<Person['home']>['relation'], string> = {
    sitz: 'Sitz',
    besitz: 'Besitz',
    amt: 'Amt in',
    herkunft: 'Name nach',
    stammsitz: 'Stammsitz',
    familienbesitz: 'Besitz der Familie',
};

/** "Sitz: Haus Horst", with the way there. */
export function Home({ person: { home }, from, directory }: { person: Person; from?: Person; directory: Directory }) {
    if (home === undefined) return null;
    const { spots } = directory;
    const away = from?.home && distance(spots[from.home.place], spots[home.place]);
    return (
        <>
            {HOMES[home.relation]}:{' '}
            <EntryLink
                directory={directory}
                to={{ kind: 'place', id: home.place }}
            />
            {away && `, ${away}`}
        </>
    );
}

interface KinListProps {
    person: Person;
    directory: Directory;
    /** On the card of a place the numbers would drown the names. The card of the person has them. */
    brief?: boolean;
}

/** Who somebody is related to and where to find them (ADR 0030). */
export function KinList({ person, directory, brief = false }: KinListProps) {
    const entry = ({ person: id, role, statement, text }: Kin) => {
        const other = directory.people.find(candidate => candidate.id === id);
        return (
            <li key={id}>
                {kinText(role, person.sex)}{' '}
                <EntryLink
                    directory={directory}
                    to={{ kind: 'person', id }}
                />
                {other?.home && other.home.place !== person.home?.place && (
                    <>
                        {'. '}
                        <Home
                            directory={directory}
                            from={person}
                            person={other}
                        />
                    </>
                )}
                {!brief && (
                    <small>
                        {text}
                        <Certainty
                            sources={directory.sources}
                            statement={statement}
                        />
                    </small>
                )}
            </li>
        );
    };
    return <List>{person.kin.map(entry)}</List>;
}
