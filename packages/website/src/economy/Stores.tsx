import { count } from './amounts.ts';
import { loadOf, PEAKS } from './peaks.ts';
import { storesOf } from './stores.ts';

import type { Book } from './book.ts';
import type { Store } from './stores.ts';

/** Large amounts in tonnes, small ones in kilograms. */
const weight = (kilograms: number) =>
    kilograms >= 1000 ? `${count(kilograms / 1000, 1)} t` : `${count(kilograms, kilograms < 10 ? 1 : 0)} kg`;

/** Small pieces of a garden in square metres. */
const area = (hectares: number) =>
    hectares < 0.1 ? `${count(Math.round(hectares * 1000) * 10)} m²` : `${count(hectares, 1)} ha`;

const LAND: Partial<Record<Store['id'], string>> = { heu: 'Wiese', holz: 'Niederwald', flachs: 'Garten' };

function wordsOf({ id, made, used, sold = 0, hectares }: Store, people: number): string {
    if (id === 'fleisch' && made !== undefined) return `${weight(made)}, ${count(made / people)} kg je Mensch`;
    if (hectares !== undefined) return `${weight(used ?? 0)} gebraucht, von ${area(hectares)} ${LAND[id] ?? ''}`;
    if (made === undefined) return `${weight(used ?? 0)} gebraucht`;
    if (used === undefined) return sold > 0 ? `${weight(made)}, davon ${weight(sold)} verkauft` : weight(made);
    const missing = used - made;
    return `${weight(made)} geschoren, ${weight(used)} gebraucht${missing > 0.05 ? `, es fehlen ${weight(missing)}` : ''}`;
}

/** What has no account of its own yet, and whether all hands are enough when the hay and the grain have to come in. */
export function Stores({ book }: { book: Book }) {
    const stores = storesOf(book).filter(({ made = 0, used = 0 }) => made + used > 0);
    return (
        <>
            <details>
                <summary>Fleisch, Milch, Kleidung, Heu und Holz</summary>
                <dl>
                    {stores.map(store => (
                        <div key={store.id}>
                            <dt>{store.name}</dt>
                            <dd>{wordsOf(store, book.people)}</dd>
                        </div>
                    ))}
                </dl>
            </details>
            <details>
                <summary>Reichen die Hände zur Ernte?</summary>
                <dl>
                    {PEAKS.map(peak => {
                        const { needed, hands } = loadOf(book, peak);
                        const rest = Math.round(hands - needed);
                        return (
                            <div key={peak.id}>
                                <dt>
                                    {peak.name}, {peak.weeks} Wochen
                                </dt>
                                <dd>
                                    {count(needed)} Tage Arbeit, {count(hands)} Tage Hände.{' '}
                                    {rest < 0
                                        ? `Für ${count(-rest)} Tage braucht es Helfer.`
                                        : `${count(rest)} Tage frei.`}
                                </dd>
                            </div>
                        );
                    })}
                </dl>
                <p>Angenommen sind in diesen Wochen zwölf Stunden am Tag statt zehn.</p>
            </details>
        </>
    );
}
