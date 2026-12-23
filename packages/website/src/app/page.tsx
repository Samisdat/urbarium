import { resolve } from 'node:path';

import { styled } from '@linaria/react';
import { loadDataset } from '@urbarium/data';

const Card = styled.li`
    padding: 1rem;
    border: 2px solid var(--border-default);
    background: var(--surface-card);
`;

const List = styled.ul`
    display: grid;
    gap: 1rem;
    max-width: 40rem;
    padding: 0;
    list-style: none;
`;

export default function Home() {
    const { places, errors } = loadDataset(resolve(process.cwd(), '../../daten'));
    if (errors.length > 0) throw new Error(errors.join('\n'));

    return (
        <main>
            <h1>urbarium</h1>
            <p>Eine Karte des Jahres 1300. Bisher gibt es nur die Liste der Orte.</p>
            <List>
                {places.map(place => (
                    <Card key={place.id}>
                        <h2>{place.name}</h2>
                        <p>
                            Existenz: {place.existence}, Lage: {place.position}
                        </p>
                    </Card>
                ))}
            </List>
        </main>
    );
}
