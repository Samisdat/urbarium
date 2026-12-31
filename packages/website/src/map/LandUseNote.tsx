/** Rounded percentages of the drawn area. */
export interface LandShares {
    wood: number;
    arable: number;
    meadow: number;
    pasture: number;
    farms: number;
    residents: [from: number, to: number];
}

/** Tells what the drawn woods and fields rest on, because they are an estimate (ADR 0015). */
export function LandUseNote({ shares }: { shares: LandShares }) {
    return (
        <section>
            <h2>Wald und Feld</h2>
            <p>
                Geschätzt für 1303: etwa {shares.wood} % Wald, {shares.arable} % Acker, {shares.meadow} % Wiese und{' '}
                {shares.pasture} % Weide und Heide. Beim Wald sind 15 bis 30 % plausibel.
            </p>
            <p>
                <small>
                    Die Lage folgt den Wäldern von 1846, dem Boden, dem Gefälle, den Bächen und der Nähe zu{' '}
                    {shares.farms} Hofstellen. Die Menge folgt Forschungswerten für Mitteleuropa. Wo genau um 1300 ein
                    Feld lag, ist nicht bekannt. Form und Farbe der Äcker sind Zierde.
                </small>
            </p>
        </section>
    );
}
