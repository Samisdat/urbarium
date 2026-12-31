import { InfoCard } from '../map/InfoCard.tsx';
import { AlmanacText, Links, SourceList, Up } from './cardParts.tsx';
import { nameOf } from './labels.ts';
import { buildOf, entryFor, nameOfThings, sameAs } from './things.ts';

import type { CardWorld } from './cardParts.tsx';
import type { Hit, Origin } from '@urbarium/scene';

const ORIGINS: Record<Origin, string> = {
    belegt: 'Belegt.',
    erschlossen: 'Erschlossen.',
    ergaenzt: 'Frei ergänzt. Keine Quelle nennt es an dieser Stelle.',
};

/** A hen, a barn or a brook: what it is, what it was for, and whose it is. */
export function ThingCard({ hit: { part, thing }, world }: { hit: Hit; world: CardWorld }) {
    const count = sameAs(part, thing).length;
    const entry = entryFor(world.almanac, thing);
    const build = buildOf(thing);
    return (
        <InfoCard
            name={nameOfThings(thing, count)}
            onClose={world.onClose}
        >
            {part.kind === 'umgebung' ? (
                <Up
                    onOpen={world.onOpen}
                    title="Gehört zum Dorf"
                    to={{ kind: 'village', id: world.village.id }}
                    toName={world.village.name}
                />
            ) : (
                <Up
                    onOpen={world.onOpen}
                    title="Gehört zu"
                    to={{ kind: 'part', id: part.id }}
                    toName={nameOf(part)}
                />
            )}
            {build !== undefined && <p>{build}.</p>}
            {entry !== undefined && <AlmanacText {...{ entry, world }} />}
            <dl>
                <dt>Woher wissen wir das?</dt>
                <dd>
                    {ORIGINS[thing.origin]} {thing.reason}
                    <SourceList
                        ids={thing.sources ?? []}
                        sources={world.sources}
                    />
                </dd>
            </dl>
            {entry !== undefined && (
                <Links
                    ids={entry.related}
                    world={world}
                />
            )}
        </InfoCard>
    );
}
