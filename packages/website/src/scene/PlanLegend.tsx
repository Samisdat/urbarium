import { styled } from '@linaria/react';

import { PlanDrawing } from './PlanLayer.tsx';

const Box = styled.aside`
    position: absolute;
    bottom: 12px;
    left: 12px;
    z-index: 1;
    box-sizing: border-box;
    max-width: calc(100% - 84px);
    padding: 0.5rem 0.75rem;
    border: 2px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--surface-card);
    font-size: 0.95rem;
    line-height: 1.3;

    p {
        margin: 0 0 0.25rem;
    }

    ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    @media (width < 40rem) {
        font-size: 0.85rem;

        ul {
            display: flex;
            flex-wrap: wrap;
            column-gap: 0.75rem;
        }

        li {
            gap: 0.3rem;
        }

        svg {
            width: 34px;
        }
    }

    .scale {
        margin-top: 0.35rem;
        border: solid var(--text-default);
        border-width: 0 2px 2px;
        text-align: center;
    }
`;

const LINES = [
    { id: 'belegt', text: 'belegt' },
    { id: 'erschlossen', text: 'erschlossen' },
    { id: 'ergaenzt', text: 'frei ergänzt' },
] as const;

/** Round lengths that fit under the legend. */
const barOf = (scale: number) => [100, 50, 20, 10, 5].find(metres => metres * scale <= 130) ?? 5;

/** The plan never shows without it (step 19). North is always up. */
export function PlanLegend({ scale }: { scale: number }) {
    const metres = barOf(scale);
    return (
        <Box aria-label="Legende">
            <p>
                <strong>Rekonstruktion, kein Grabungsplan.</strong> Norden ist oben.
            </p>
            <ul>
                {LINES.map(({ id, text }) => (
                    <li key={id}>
                        <PlanDrawing
                            aria-hidden="true"
                            height="8"
                            width="52"
                        >
                            <path
                                className={id}
                                d="M0 4H52"
                            />
                        </PlanDrawing>
                        {text}
                    </li>
                ))}
            </ul>
            <div
                className="scale"
                style={{ width: metres * scale }}
            >
                {metres} m
            </div>
        </Box>
    );
}
