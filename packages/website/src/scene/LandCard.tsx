import { InfoCard } from '../map/InfoCard.tsx';
import { AlmanacText, Links, Up } from './cardParts.tsx';
import { middleOfGround, plotFacts, plotsIn, useOf } from './land.ts';
import { Steps } from './Steps.ts';

import type { CardWorld } from './cardParts.tsx';
import type { LandUse } from './land.ts';
import type { Ground } from '@urbarium/scene';

const KINDS: Record<LandUse, { name: string; entry: string; reason: string }> = {
    niederwald: {
        name: 'Niederwald',
        entry: 'niederwald',
        reason: 'Dass hier Wald stand, ist geschätzt: nach Boden, Hang und dem Wald von 1846. Schläge und Alter sind gerechnet.',
    },
    hochwald: {
        name: 'Wald mit alten Bäumen',
        entry: 'wald',
        reason: 'Dass hier Wald stand, ist geschätzt: nach Boden, Hang und dem Wald von 1846.',
    },
    wiese: {
        name: 'Wiese',
        entry: 'wiese',
        reason: 'Die Lage ist geschätzt: feuchter Boden nah am Bach.',
    },
    weide: {
        name: 'Weide',
        entry: 'wiese',
        reason: 'Geschätzt ist nur, was übrig bleibt: kein Acker, keine Wiese, kein Wald. Büsche und Bäume sind frei verteilt.',
    },
};

function Plot({ plot, world: { scene, onOpen, onGo } }: { plot: Ground; world: CardWorld }) {
    const facts = plotFacts(plot, scene.year);
    const plots = plotsIn(scene);
    const here = plots.findIndex(({ id }) => id === plot.id);
    const step = (by: number) => {
        const next = plots.at((here + by) % plots.length);
        if (next === undefined) return;
        onOpen({ kind: 'land', id: next.id });
        onGo(middleOfGround(next, scene));
    };
    return (
        <>
            <dl>
                <dt>So sieht er jetzt aus</dt>
                <dd>{facts.looks}</dd>
                <dt>Geschlagen</dt>
                <dd>{facts.cut}</dd>
                <dt>Größe und Ertrag</dt>
                <dd>{facts.wood}</dd>
                <dt>Dürfen Tiere hinein?</dt>
                <dd>{facts.animals}</dd>
            </dl>
            <Steps>
                <button
                    onClick={() => step(-1)}
                    type="button"
                >
                    Jüngerer Schlag
                </button>
                <button
                    onClick={() => step(1)}
                    type="button"
                >
                    Älterer Schlag
                </button>
            </Steps>
        </>
    );
}

/** A wood, a meadow or a pasture: how it looks, what it was for and how much of that is a guess. */
export function LandCard({ id, world }: { id: string; world: CardWorld }) {
    const { scene, village, almanac, onOpen, onClose } = world;
    const kind = KINDS[useOf(scene, id)];
    const entry = almanac.find(candidate => candidate.id === kind.entry);
    const plot = scene.grounds.find(ground => ground.id === id && ground.use === 'niederwald');
    return (
        <InfoCard
            name={plot === undefined ? kind.name : plotFacts(plot, scene.year).name}
            onClose={onClose}
        >
            <Up
                onOpen={onOpen}
                title="Genutzt vom Dorf"
                to={{ kind: 'village', id: village.id }}
                toName={village.name}
            />
            <p>
                <strong>Angenommen.</strong> {kind.reason} Wem das Land gehörte, ist unbekannt.
            </p>
            {plot !== undefined && <Plot {...{ plot, world }} />}
            {entry !== undefined && (
                <>
                    <AlmanacText {...{ entry, world }} />
                    <Links
                        ids={entry.related}
                        world={world}
                    />
                </>
            )}
        </InfoCard>
    );
}
