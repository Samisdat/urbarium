import { AlmanacList } from '../scene/AlmanacList.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { AlmanacEntry } from '@urbarium/data';

interface StatisticsPanelProps {
    almanac: readonly AlmanacEntry[];
    onSelect: (selection: Selection) => void;
}

/** What the sheets show and how far they can be trusted. They say all their numbers in words themselves. */
export function StatisticsPanel({ almanac, onSelect }: StatisticsPanelProps) {
    return (
        <>
            <h2>Statistik</h2>
            <p>
                Wie viele Menschen hier lebten, wie alt sie waren, was sie besaßen und womit ihre Tage vergingen. Jede
                Figur steht für einen Menschen. Tippe sie an, dann sagt sie, wer sie ist.
            </p>
            <p>
                Das ist ein Modell, keine Überlieferung. Die Menschen sind erfunden, die Mengen gerechnet oder
                angenommen. Was fehlt, bleibt als Lücke sichtbar. Das Zählbuch sagt zu jeder Zahl, woher sie kommt.
            </p>
            <h2>Die Figuren</h2>
            <p>
                Sie sind dem Teppich von Bayeux nachempfunden, einer Stickerei aus dem 11. Jahrhundert: Wolle auf
                Leinen, wenige Farben, alle im Profil. Die Szenen sind neu gezeichnet. Die Farbe der Kleider bedeutet
                nichts.
            </p>
            <p>Kinder unter 14 sind kleiner, ab 55 geht man am Stock, Geistliche tragen eine Tonsur.</p>
            <AlmanacList
                almanac={almanac}
                onSelect={onSelect}
            />
        </>
    );
}
