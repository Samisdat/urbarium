import type { Tile } from './board.ts';

const INK = 'var(--yarn-iron-gall)';
const mix = (yarn: string, share: number) => `color-mix(in oklab, var(--yarn-${yarn}) ${share}%, var(--surface-card))`;

const GROUNDS: Record<Tile['picture'], string> = {
    feld: mix('ochre', 62),
    brache: mix('ochre', 30),
    haus: mix('weld', 32),
    stall: mix('weld', 32),
    garten: mix('verdigris', 48),
    wald: mix('verdigris', 72),
    wiese: mix('weld', 62),
    truhe: mix('weld', 32),
};

const diamond = (scale: number) => `M0 ${-34 * scale}L${56 * scale} 0L0 ${34 * scale}L${-56 * scale} 0Z`;

interface GroundProps {
    picture: Tile['picture'];
    isChosen: boolean;
    /** A cottager has only a corner of the field. */
    isSmall: boolean;
}

export function Ground({ picture, isChosen, isSmall }: GroundProps) {
    const isField = picture === 'feld' || picture === 'brache';
    const size = isField && isSmall ? 0.58 : 1;
    return (
        <>
            <path
                d={diamond(1)}
                fill={size < 1 ? GROUNDS.haus : GROUNDS[picture]}
                stroke={INK}
                strokeWidth={isChosen ? 4 : 1.2}
            />
            {size < 1 && (
                <path
                    d={diamond(size)}
                    fill={GROUNDS[picture]}
                />
            )}
            {isField && (
                <path
                    d={[-0.5, -0.17, 0.17, 0.5]
                        .map(
                            at =>
                                `M${(56 * (at - 0.5) + 6) * size} ${(34 * (at + 0.5) - 3) * size}l${44 * size} ${-27 * size}`
                        )
                        .join('')}
                    fill="none"
                    opacity="0.35"
                    stroke={INK}
                />
            )}
        </>
    );
}

function House({ width, roof }: { width: number; roof: string }) {
    return (
        <g
            stroke={INK}
            transform="translate(0 -4)"
        >
            <path
                d={`M${-width} 0v-15l${width} 13v15z`}
                fill={mix('ochre', 25)}
            />
            <path
                d={`M${width} 0v-15l${-width} 13v15z`}
                fill={mix('ochre', 45)}
            />
            <path
                d={`M${-width - 4} -14L0 1L${width + 4} -14L0 -42z`}
                fill={roof}
            />
            <path d="M0 -42V1" />
        </g>
    );
}

/** What stands on the tile. Fields and meadows need nothing more. */
export function Picture({ picture }: { picture: Tile['picture'] }) {
    if (picture === 'haus') {
        return (
            <House
                roof={mix('gilt', 75)}
                width={26}
            />
        );
    }
    if (picture === 'stall') {
        return (
            <House
                roof={mix('madder', 55)}
                width={22}
            />
        );
    }
    if (picture === 'truhe') {
        return (
            <path
                d="M-15 -6h30v13h-30zM-15 -6q15-16 30 0"
                fill={mix('madder', 70)}
                stroke={INK}
                strokeWidth="1.5"
            />
        );
    }
    if (picture === 'wald') {
        return (
            <path
                d="M-32 0h20l-10 -24zM-10 -10h20l-10 -24zM10 2h20l-10 -24z"
                fill="var(--ink-verdigris)"
                stroke={INK}
            />
        );
    }
    if (picture === 'garten') {
        return (
            <path
                d="M-26 -2l22 -13M-14 5l22 -13M0 -20h.1M12 -12h.1M22 -4h.1"
                fill="none"
                stroke="var(--ink-verdigris)"
                strokeLinecap="round"
                strokeWidth="5"
            />
        );
    }
    return null;
}
