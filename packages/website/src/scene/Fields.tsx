import { allStrips, idOf, middleOfStrip } from './field.ts';
import { middleOfGround, plotsIn } from './land.ts';
import { List } from './List.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { MapTarget } from '../map/MapView.tsx';
import type { Scene, Strip } from '@urbarium/scene';

const ENTRIES: readonly { name: string; text: string; isHere: (strip: Strip) => boolean }[] = [
    {
        name: 'Roggenfeld',
        text: 'Im Herbst gesät, im Juli geschnitten.',
        isHere: ({ furlong }) => furlong.field === 'winterfeld' && furlong.owners !== undefined,
    },
    {
        name: 'Haferfeld',
        text: 'Im Frühjahr gesät, jetzt reif und eingezäunt.',
        isHere: ({ furlong }) => furlong.field === 'sommerfeld' && furlong.owners !== undefined,
    },
    {
        name: 'Brachfeld',
        text: 'Ruht ein Jahr. Die Schafe fressen das Unkraut.',
        isHere: ({ furlong }) => furlong.field === 'brache' && furlong.owners !== undefined,
    },
    {
        name: 'Äcker der Einzelhöfe',
        text: 'Liegen außerhalb der drei Felder.',
        isHere: ({ furlong }) => furlong.owners === undefined,
    },
];

interface FieldsProps {
    scene: Scene;
    onGo: (target: MapTarget) => void;
    onSelect: (selection: Selection) => void;
}

/** The way to every strip without pointing at it: the first one opens, and from its card you leaf on (ADR 0013). */
export function Fields({ scene, onGo, onSelect }: FieldsProps) {
    const strips = allStrips(scene);
    const [plot] = plotsIn(scene);
    return (
        <>
            <h2>Felder</h2>
            <List>
                {ENTRIES.map(({ name, text, isHere }) => {
                    const first = strips.find(isHere);
                    return (
                        first !== undefined && (
                            <li key={name}>
                                <button
                                    onClick={() => {
                                        onSelect({ kind: 'field', id: idOf(first) });
                                        onGo(middleOfStrip(first));
                                    }}
                                    type="button"
                                >
                                    {name}
                                </button>
                                <small>{text}</small>
                            </li>
                        )
                    );
                })}
            </List>
            <h2>Wald, Wiese und Weide</h2>
            <List>
                {plot !== undefined && (
                    <li>
                        <button
                            onClick={() => {
                                onSelect({ kind: 'land', id: plot.id });
                                onGo(middleOfGround(plot, scene));
                            }}
                            type="button"
                        >
                            Niederwald am Dorf
                        </button>
                        <small>Jedes Jahr wird ein anderes Stück geschlagen, deshalb ist jedes verschieden hoch.</small>
                    </li>
                )}
                <li>
                    <button
                        onClick={() => onSelect({ kind: 'land', id: 'wiese' })}
                        type="button"
                    >
                        Wiesen am Bach
                    </button>
                    <small>Hier wächst das Heu für den Winter.</small>
                </li>
                <li>
                    <button
                        onClick={() => onSelect({ kind: 'land', id: 'weide' })}
                        type="button"
                    >
                        Weide
                    </button>
                    <small>Alles, was weder Acker noch Wiese noch Wald ist.</small>
                </li>
            </List>
        </>
    );
}
