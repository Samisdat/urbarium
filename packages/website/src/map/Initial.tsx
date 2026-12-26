import { styled } from '@linaria/react';

const Square = styled.svg`
    flex: none;
    width: 64px;
    height: 64px;

    text {
        fill: var(--ink-lapis);
        stroke: var(--surface-card);
        stroke-width: 7px;
        paint-order: stroke fill;
        font:
            400 72px 'Uncial Antiqua',
            Georgia,
            serif;
    }
`;

/** The illuminated first letter of a place on a golden ground. */
export function Initial({ name }: { name: string }) {
    return (
        <Square
            aria-hidden="true"
            viewBox="0 0 100 100"
        >
            <rect
                fill="url(#diaper)"
                height="94"
                stroke="var(--yarn-iron-gall)"
                strokeWidth="5"
                width="94"
                x="3"
                y="3"
            />
            <text
                textAnchor="middle"
                x="50"
                y="75"
            >
                {name.charAt(0)}
            </text>
        </Square>
    );
}
