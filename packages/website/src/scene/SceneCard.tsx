import { BookCard } from '../economy/BookCard.tsx';
import { InfoCard } from '../map/InfoCard.tsx';
import { AlmanacText, Links } from './cardParts.tsx';
import { stripOf } from './field.ts';
import { FieldInfo } from './FieldInfo.tsx';
import { LandCard } from './LandCard.tsx';
import { PartCard } from './PartCard.tsx';
import { ResidentCard } from './ResidentCard.tsx';
import { residentOf } from './residents.ts';
import { ThingCard } from './ThingCard.tsx';
import { hitOf } from './things.ts';
import { VillageCard } from './VillageCard.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { CardWorld } from './cardParts.tsx';
import type { Village } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

function EntryCard({ id, world }: { id: string; world: CardWorld }) {
    const entry = world.almanac.find(candidate => candidate.id === id);
    if (entry === undefined) return null;
    return (
        <InfoCard
            name={entry.name}
            onClose={world.onClose}
        >
            <p>Almanach, {entry.group}</p>
            <AlmanacText {...{ entry, world }} />
            <Links
                ids={entry.related}
                world={world}
            />
        </InfoCard>
    );
}

function Neighbour({ id, world }: { id: string; world: CardWorld }) {
    const neighbour = world.attestedOnly ? undefined : residentOf(world.scene, id);
    return neighbour && <ResidentCard {...{ neighbour, world }} />;
}

interface SceneCardProps extends Omit<CardWorld, 'scene' | 'village'> {
    selected: Selection | undefined;
    /** Undefined on the map, which has no scene. */
    scene: Scene | undefined;
    villages: readonly Village[];
}

/** The card of whatever is chosen in a view of the village. */
export function SceneCard({ selected, scene, villages, ...rest }: SceneCardProps) {
    const village = villages.find(({ id }) => id === scene?.id);
    if (scene === undefined || village === undefined || selected === undefined) return null;
    const world: CardWorld = { ...rest, scene, village };
    const { kind, id } = selected;
    const key = `${kind} ${id}`;
    if (kind === 'entry') return <EntryCard {...{ key, id, world }} />;
    if (kind === 'book') return <BookCard {...{ key, id, world }} />;
    if (kind === 'land') return <LandCard {...{ key, id, world }} />;
    if (kind === 'village') return <VillageCard {...{ key, world }} />;
    if (kind === 'resident') return <Neighbour {...{ key, id, world }} />;
    if (kind === 'field') {
        const strip = stripOf(world.scene, id);
        return strip && <FieldInfo {...{ key, strip, world }} />;
    }
    if (kind === 'part') {
        const part = world.scene.parts.find(candidate => candidate.id === id);
        return part && <PartCard {...{ key, part, world }} />;
    }
    const hit = kind === 'thing' ? hitOf(world.scene, id) : undefined;
    return hit && <ThingCard {...{ key, hit, world }} />;
}
