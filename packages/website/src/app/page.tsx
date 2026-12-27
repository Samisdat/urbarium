import { Page } from '../article/Article.tsx';
import { SourceLink } from '../map/Certainty.tsx';

/** The start page says what the site is before it leads on to the map. */
export default function Home() {
    return (
        <Page>
            <h1>urbarium</h1>
            <p>
                Diese Seite ist ein Proof of Concept und befindet sich noch im Aufbau. Inhalte und Funktionen können
                unvollständig sein und sich jederzeit ändern.
            </p>
            <p>
                <SourceLink href="/karte">Zur Karte</SourceLink>
            </p>
        </Page>
    );
}
