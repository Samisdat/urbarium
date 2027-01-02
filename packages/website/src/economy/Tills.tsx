import { styled } from '@linaria/react';

import { amountOf, count, tonnes } from './amounts.ts';
import { GOODS, COLOURS, Icon } from './Icon.tsx';
import { arrowsOf, placeOf, planOf, WIDTH } from './lanes.ts';
import { useEconomy } from './useEconomy.ts';

import type { Node } from './book.ts';
import type { Arrow, Plan } from './lanes.ts';

/** The boxes are real buttons over the drawing. Their size follows its width. */
const Sheet = styled.div`
    position: relative;
    max-width: 34rem;
    margin: 0.5rem auto 0;
    container-type: inline-size;

    > svg {
        display: block;
        width: 100%;
    }

    text {
        fill: var(--text-default);
        stroke: var(--surface-map);
        stroke-width: 5px;
        stroke-linejoin: round;
        paint-order: stroke;
        font-size: 14.5px;
        font-weight: 700;
        text-anchor: middle;
    }
`;

const Box = styled.div`
    position: absolute;
    display: grid;
    box-sizing: border-box;
    width: 31%;
    min-height: 15cqw;
    place-content: center;
    padding: 0.5cqw 1cqw;
    border: 2px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--surface-card);
    color: var(--text-default);
    font-size: 4cqw;
    line-height: 1.15;
    text-align: center;
    transform: translate(-50%, -50%);

    &[data-open='true'] {
        border-style: dashed;
    }

    small {
        display: block;
        font-size: 3.7cqw;
    }

    button {
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
    }

    /* The whole box takes the tap. */
    button::after {
        content: '';
        position: absolute;
        inset: 0;
    }

    &:has(button) {
        background: var(--yarn-iron-gall);
        color: var(--surface-card);
    }

    &:has(button:hover) {
        border-color: var(--yarn-gilt);
    }

    &:has(button:focus-visible) {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 3px;
    }

    button:focus-visible {
        outline: none;
    }
`;

const Legend = styled.p`
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
`;

const labelOf = ({ good, amount, what }: Arrow): string => {
    if (good === 'korn') return what.length === 1 && what[0] === 'Zehnt' ? `${tonnes(amount)} Zehnt` : tonnes(amount);
    return amountOf(good, amount).replace('Pfennige', 'Pf');
};

const Links = styled.ul`
    margin: 0 0 0.75rem;
    padding: 0;
    list-style: none;

    li {
        padding: 0.35rem 0;
        border-top: 1px solid var(--yarn-gilt);
    }

    small {
        display: block;
        font-size: 1rem;
    }
`;

/** Five minutes are as exact as the guess behind them. */
const walkOf = (minutes: number) => `zu Fuß etwa ${Math.round(minutes / 5) * 5} Minuten`;

/** Who from the village goes where, and who comes here. */
function Neighbours() {
    const { ledger, harvest } = useEconomy();
    const shown = ledger.links.filter(({ amount }) => amount[harvest] >= 0.05);
    if (shown.length === 0) return null;
    return (
        <>
            <h2>Nachbarn</h2>
            <p>
                Gerechnet, nicht überliefert: Jeder geht zur nächsten Mühle und zum nächsten Schmied. Kötter suchen
                Arbeit bis eine Stunde weit und helfen dort aus, wo Hände fehlen. Es fehlen noch viele Höfe dazwischen,
                das Ergebnis ist vorläufig.
            </p>
            <Links>
                {shown.map(({ village, isOut, good, what, amount, minutes }) => (
                    <li key={`${village} ${what} ${isOut}`}>
                        {what} {isOut ? 'nach' : 'aus'} {village}: {amountOf(good, amount[harvest])}
                        <small>{walkOf(minutes)}</small>
                    </li>
                ))}
            </Links>
        </>
    );
}

function Arrows({ arrows, height }: { arrows: readonly Arrow[]; height: number }) {
    return (
        <svg
            aria-hidden="true"
            viewBox={`0 0 ${WIDTH} ${height}`}
        >
            {arrows.map(({ key, good, width, path, head, isOpen }) => (
                <g key={key}>
                    <path
                        d={path}
                        fill="none"
                        stroke={COLOURS[good]}
                        strokeDasharray={isOpen ? '7 5' : undefined}
                        strokeWidth={width}
                    />
                    <path
                        d={head}
                        fill={COLOURS[good]}
                    />
                </g>
            ))}
            {arrows.map(arrow => (
                <text
                    key={arrow.key}
                    x={arrow.label[0]}
                    y={arrow.label[1] + 5}
                >
                    {labelOf(arrow)}
                </text>
            ))}
        </svg>
    );
}

interface NodeBoxProps {
    node: Node;
    plan: Plan;
    onOpen: (() => void) | undefined;
}

function NodeBox({ node: { id, name, note, isOpen }, plan, onOpen }: NodeBoxProps) {
    const [x, y] = placeOf(id, plan);
    return (
        <Box
            data-open={isOpen}
            style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / plan.height) * 100}%` }}
        >
            {onOpen === undefined ? (
                <span>{name}</span>
            ) : (
                <button
                    onClick={onOpen}
                    type="button"
                >
                    {name}
                </button>
            )}
            {note !== '' && <small>{note}</small>}
        </Box>
    );
}

/** The purses of village, manor and knights, with everything that goes from one to another. */
export function Tills({ onOpen }: { onOpen: (id: string) => void }) {
    const { ledger, harvest, setLevel } = useEconomy();
    const { nodes, streams, open, village } = ledger;
    /** Whoever gives and gets nothing this year stays away. */
    const shown = nodes.filter(({ id }) =>
        streams.some(({ from, to, amount }) => [from, to].includes(id) && amount[harvest] >= 0.05)
    );
    const plan = planOf(shown);
    const arrows = arrowsOf(streams, harvest, plan);
    const opens = ({ id, book }: Node) => {
        if (id === 'dorf') return () => setLevel('dorf');
        return book === undefined ? undefined : () => onOpen(book);
    };
    const wanted = Math.round(open[harvest] / 5) * 5;
    return (
        <>
            <h2>Wer wem etwas gibt</h2>
            <Legend>
                {(['korn', 'geld', 'arbeit'] as const).map(good => (
                    <span key={good}>
                        <Icon good={good} /> {GOODS[good]}
                    </span>
                ))}
            </Legend>
            <Sheet>
                <Arrows
                    arrows={arrows}
                    height={plan.height}
                />
                {shown.map(node => (
                    <NodeBox
                        key={node.id}
                        plan={plan}
                        node={node}
                        onOpen={opens(node)}
                    />
                ))}
            </Sheet>
            <p>
                {wanted === 0
                    ? `In diesem Jahr gibt es in ${village} genug Lohnarbeit für die Kötter.`
                    : `Die Kötter von ${village} suchen noch Lohnarbeit für rund ${count(wanted)} Tage im Jahr. Wer sie bezahlt, ist offen.`}{' '}
                Tippe auf einen dunklen Kasten.
            </p>
            <Neighbours />
        </>
    );
}
