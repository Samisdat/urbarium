import { styled } from '@linaria/react';

import { SourceLink } from '../map/Certainty.tsx';
import { InfoCard } from '../map/InfoCard.tsx';
import { allStrips, factsOf, idOf, middleOfStrip, siblingsOf, stripOf } from './field.ts';
import { middleOf } from './labels.ts';
import { List } from './List.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { MapTarget } from '../map/MapView.tsx';
import type { Source } from '@urbarium/data';
import type { Scene, Strip } from '@urbarium/scene';

const Steps = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.75rem;

    button {
        min-height: 44px;
        padding: 0 0.9rem;
        border: 2px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--surface-card);
        color: var(--ink-madder);
        font: inherit;
        font-weight: 700;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

/** The manor belonged to the chapter. Whose land the others worked, nobody has found yet. */
const MANOR = 'hof-zu-duessel';
/** Where the tithe of the village is attested for 1324. */
const TITHE_SOURCE = 'denkmalsatzung-duessel';

interface FieldInfoProps {
    scene: Scene;
    strip: Strip;
    sources: Record<string, Source>;
    onClose: () => void;
    onOpen: (selection: Selection) => void;
    onGo: (target: MapTarget) => void;
}

function Holder({ scene, strip, onGo }: Pick<FieldInfoProps, 'scene' | 'strip' | 'onGo'>) {
    const { furlong, index } = strip;
    const owner = scene.parts.find(({ id }) => id === furlong.owners?.[index]);
    if (owner === undefined) {
        return <dd>Ein Einzelhof außerhalb der drei Felder. Welcher, ist noch nicht festgelegt.</dd>;
    }
    const others = siblingsOf(scene, strip).length;
    return (
        <dd>
            <List as="div">
                <button
                    onClick={() => {
                        const [east, north] = middleOf(owner);
                        onGo({ east, north });
                    }}
                    type="button"
                >
                    {owner.name}
                </button>
            </List>
            {others > 0 && `${others} weitere Streifen gehören zum selben Hof. Sie sind blasser markiert.`}
        </dd>
    );
}

/** What grows on a strip, who works it and what it brings (step 18). */
function FieldInfo({ scene, strip, sources, onClose, onOpen, onGo }: FieldInfoProps) {
    const facts = factsOf(strip);
    const strips = allStrips(scene);
    const here = strips.findIndex(({ furlong, index }) => furlong === strip.furlong && index === strip.index);
    const step = (by: number) => {
        const next = strips.at((here + by) % strips.length);
        if (next === undefined) return;
        onOpen({ kind: 'field', id: idOf(next) });
        onGo(middleOfStrip(next));
    };
    const isManor = strip.furlong.owners?.[strip.index] === MANOR;
    const tithe = sources[TITHE_SOURCE];
    return (
        <InfoCard
            name={facts.name}
            onClose={onClose}
        >
            <p>
                <strong>Angenommen.</strong> Für Düssel ist kein einzelnes Feld belegt. Form, Frucht und Verteilung sind
                gerechnet.
            </p>
            <dl>
                <dt>Angebaut in diesem Jahr</dt>
                <dd>{facts.crop}</dd>
                <dt>
                    Am {scene.day} {scene.year}
                </dt>
                <dd>{facts.today}</dd>
                <dt>Bewirtschaftet von</dt>
                <Holder
                    onGo={onGo}
                    scene={scene}
                    strip={strip}
                />
                <dt>Grundherr</dt>
                <dd>
                    {isManor
                        ? 'Stift St. Gereon in Köln. Das ist 1182 für den Hof belegt, nicht für diesen Streifen.'
                        : 'Unbekannt. Den Bauern gehörte das Land meist nicht, sie gaben dafür Zins oder leisteten Dienste.'}
                </dd>
                <dt>Größe</dt>
                <dd>{facts.size}</dd>
                <dt>Einmal pflügen</dt>
                <dd>{facts.ploughing}</dd>
                {facts.harvest !== undefined && (
                    <>
                        <dt>Ernte</dt>
                        <dd>{facts.harvest}</dd>
                    </>
                )}
                <dt>Zehnt</dt>
                <dd>
                    Ein Zehntel der Ernte. 1324 gehört er in Düssel dem Stift St. Gereon.
                    {tithe !== undefined && (
                        <small>
                            <SourceLink href={tithe.link}>{tithe.title}</SourceLink>, S. 8
                        </small>
                    )}
                </dd>
                <dt>Voriges Jahr</dt>
                <dd>{facts.before}</dd>
                <dt>Nächstes Jahr</dt>
                <dd>{facts.after}</dd>
            </dl>
            <Steps>
                <button
                    onClick={() => step(-1)}
                    type="button"
                >
                    Voriges Feldstück
                </button>
                <button
                    onClick={() => step(1)}
                    type="button"
                >
                    Nächstes Feldstück
                </button>
            </Steps>
        </InfoCard>
    );
}

interface FieldCardProps extends Omit<FieldInfoProps, 'scene' | 'strip'> {
    scene: Scene | undefined;
    selected: Selection | undefined;
}

/** The card of a strip, if one is chosen. */
export function FieldCard({ scene, selected, ...rest }: FieldCardProps) {
    const strip = scene && selected?.kind === 'field' ? stripOf(scene, selected.id) : undefined;
    if (scene === undefined || strip === undefined) return null;
    return (
        <FieldInfo
            {...rest}
            key={selected?.id}
            scene={scene}
            strip={strip}
        />
    );
}
