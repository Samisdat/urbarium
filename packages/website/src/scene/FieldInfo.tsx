import { styled } from '@linaria/react';

import { SourceLink } from '../map/Certainty.tsx';
import { InfoCard } from '../map/InfoCard.tsx';
import { LinkButton, Links } from './cardParts.tsx';
import { allStrips, factsOf, idOf, middleOfStrip, siblingsOf } from './field.ts';

import type { CardWorld } from './cardParts.tsx';
import type { Strip } from '@urbarium/scene';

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

/** Entries of the almanac that explain a strip, by its field. */
const EXPLAINED = {
    winterfeld: ['roggen', 'pflug', 'zehnt', 'brache'],
    sommerfeld: ['hafer', 'pflug', 'zehnt', 'brache'],
    brache: ['brache', 'pflug', 'schafe', 'zehnt'],
} as const;

interface FieldInfoProps {
    strip: Strip;
    world: CardWorld;
}

function Holder({ strip, world: { scene, onOpen } }: FieldInfoProps) {
    const { furlong, index } = strip;
    const owner = scene.parts.find(({ id }) => id === furlong.owners?.[index]);
    if (owner === undefined) {
        return <dd>Ein Einzelhof außerhalb der drei Felder. Welcher, ist noch nicht festgelegt.</dd>;
    }
    const others = siblingsOf(scene, strip).length;
    return (
        <dd>
            <LinkButton
                onClick={() => onOpen({ kind: 'part', id: owner.id })}
                type="button"
            >
                {owner.name}
            </LinkButton>
            {others > 0 && (
                <>
                    <br />
                    {others} weitere Streifen gehören zum selben Hof. Sie sind blasser markiert.
                </>
            )}
        </dd>
    );
}

/** What grows on a strip, who works it and what it brings (step 18). */
export function FieldInfo({ strip, world }: FieldInfoProps) {
    const { scene, sources, onClose, onOpen, onGo } = world;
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
                <Holder {...{ strip, world }} />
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
            <Links
                ids={EXPLAINED[strip.furlong.field]}
                world={world}
            />
        </InfoCard>
    );
}
