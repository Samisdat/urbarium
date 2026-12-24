import { Certainty } from './Certainty.tsx';
import { OriginNote } from './OriginNote.tsx';

import type { Line, Source } from '@urbarium/data';

const KIND: Record<Line['kind'], string> = {
    fluss: 'Fluss',
    bach: 'Bach',
    strasse: 'Landstraße',
    weg: 'Weg',
};

const lengthOf = ({ points }: Line) =>
    points.reduce((sum, [x, y], index) => {
        const [lastX, lastY] = points[index - 1] ?? [x, y];
        return sum + Math.hypot(x - lastX, y - lastY);
    }, 0) / 1000;

const kilometres = new Intl.NumberFormat('de', { maximumFractionDigits: 1 });

export function LineInfo({ line, sources }: { line: Line; sources: Record<string, Source> }) {
    return (
        <>
            <OriginNote
                entry={line}
                statements={[line.course]}
            />
            <p>
                {KIND[line.kind]}, {kilometres.format(lengthOf(line))} km auf dieser Karte
            </p>
            <dl>
                <dt>Verlauf</dt>
                <dd>
                    {line.reason}
                    <Certainty
                        sources={sources}
                        statement={line.course}
                    />
                </dd>
            </dl>
        </>
    );
}
