import { COVERAGE } from '@urbarium/grid';

const SQUARE_KILOMETRES = ((COVERAGE.east - COVERAGE.west) * (COVERAGE.north - COVERAGE.south)) / 1e6;

/** How thinly the land was settled, and what the number rests on (ADR 0017). */
export function PeopleNote({ people }: { people: readonly [from: number, to: number] }) {
    const [from, to] = people.map(count => Math.round(count / SQUARE_KILOMETRES));
    return (
        <section>
            <h2>Menschen und Herren</h2>
            <p>
                Hier lebten geschätzt {people[0]} bis {people[1]} Menschen, also {from} bis {to} auf einem
                Quadratkilometer. Jedes kleine Haus steht für einen Hof mit etwa 5 bis 7 Menschen.
            </p>
            <p>
                Jeder Hof konnte einen anderen Grundherrn haben: ein Stift, ein Kloster oder eine Adelsfamilie. Tippe
                auf einen Ort, dann siehst du ihn. Ein leeres Wappen heißt, dass wir den Herrn noch nicht kennen.
            </p>
            <p>
                <small>
                    Die Zahl der Höfe stammt aus der Karte von 1846. Wie viele es um 1300 waren, ist unbekannt.
                </small>
            </p>
        </section>
    );
}
