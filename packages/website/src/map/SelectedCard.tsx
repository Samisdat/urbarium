import { FieldCard } from '../scene/FieldInfo.tsx';
import { FamilyInfo } from './FamilyInfo.tsx';
import { InfoCard } from './InfoCard.tsx';
import { LineInfo } from './LineInfo.tsx';
import { PersonInfo } from './PersonInfo.tsx';
import { PlaceInfo } from './PlaceInfo.tsx';

import type { Directory } from './directory.ts';
import type { Selection } from './InfoCard.tsx';
import type { MapTarget } from './MapView.tsx';
import type { Line, Lord, Place, Trade } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

interface SelectedCardProps {
    selected: Selection | undefined;
    onClose: () => void;
    directory: Directory;
    places: readonly Place[];
    lines: readonly Line[];
    lords: Record<string, Lord>;
    trade: readonly Trade[];
    scene: Scene | undefined;
    onGo: (target: MapTarget) => void;
}

/** The card of whatever is open, be it a place, a line, a person or a family. */
export function SelectedCard(props: SelectedCardProps) {
    const { selected, onClose, directory, places, lines, lords, trade, scene, onGo } = props;
    const { people, families } = directory;
    const place = selected?.kind === 'place' ? places.find(({ id }) => id === selected.id) : undefined;
    const person = selected?.kind === 'person' ? people.find(({ id }) => id === selected.id) : undefined;
    const family = selected?.kind === 'family' ? families.find(({ id }) => id === selected.id) : undefined;
    const line = selected?.kind === 'line' ? lines.find(({ id }) => id === selected.id) : undefined;
    return (
        <>
            <FieldCard
                onClose={onClose}
                onGo={onGo}
                onOpen={directory.open}
                scene={scene}
                selected={selected}
                sources={directory.sources}
            />
            {place && (
                <InfoCard
                    key={place.id}
                    name={place.name}
                    onClose={onClose}
                >
                    <PlaceInfo
                        directory={directory}
                        lords={lords}
                        place={place}
                        places={places}
                        trade={trade.filter(entry => entry.places.includes(place.id))}
                    />
                </InfoCard>
            )}
            {person && (
                <InfoCard
                    key={`person ${person.id}`}
                    name={person.name}
                    onClose={onClose}
                >
                    <PersonInfo
                        directory={directory}
                        person={person}
                    />
                </InfoCard>
            )}
            {family && (
                <InfoCard
                    key={`family ${family.id}`}
                    name={family.name}
                    onClose={onClose}
                >
                    <FamilyInfo
                        directory={directory}
                        family={family}
                        lords={lords}
                        places={places}
                    />
                </InfoCard>
            )}
            {line && (
                <InfoCard
                    key={line.id}
                    name={line.name}
                    onClose={onClose}
                >
                    <LineInfo
                        line={line}
                        sources={directory.sources}
                    />
                </InfoCard>
            )}
        </>
    );
}
