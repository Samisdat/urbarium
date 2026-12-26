import type { Origin } from '@urbarium/data';

/** The six kinds of the data in words for visitors, who only have to tell two apart (ADR 0022). */
export const ORIGINS: Record<Origin, { name: string; text: string }> = {
    belegt: { name: 'Belegt', text: 'Quellen aus der Zeit nennen es, oder es steht heute noch.' },
    erschlossen: { name: 'Erschlossen', text: 'Alte Quellen nennen es, aber nicht alles ist sicher.' },
    zurueckgeschrieben: {
        name: 'Zurückgeschrieben',
        text: 'Bekannt ist es aus viel späterer Zeit, meist von der Karte von 1846.',
    },
    hochgerechnet: { name: 'Hochgerechnet', text: 'Es gab so etwas hier sicher, die genaue Stelle ist unbekannt.' },
    ergaenzt: { name: 'Typisch ergänzt', text: 'So sah es damals üblicherweise aus.' },
    weggelassen: { name: 'Weggelassen', text: 'Heute ist es da, um 1300 war es das nicht.' },
};

export const isAttested = ({ origin }: { origin: Origin }) => origin === 'belegt';

/** The one word on the map and in the lists. */
export const verdictOf = (entry: { origin: Origin }) => (isAttested(entry) ? 'Belegt' : 'Rekonstruiert');
