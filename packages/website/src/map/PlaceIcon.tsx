import type { Level, PlaceKind } from '@urbarium/data';

const CHURCH = {
    walls: 'M6 34V20h12v14ZM18 34V22h16v12Z',
    roof: 'M4 20 12 6l8 14ZM18 22l3-6h12l3 6Z',
    detail: 'M12 6V1M9.5 3h5M12 34v-6M24 28v2M30 28v2',
};
const HALL = { walls: 'M6 34V20h28v14Z', roof: 'M3 20 9 8h22l6 12Z', detail: 'M17 34v-8h6v8M11 25v3M29 25v3' };
const VILLAGE = {
    walls: 'M4 34V23h13v11ZM22 34V20h14v14Z',
    roof: 'M2 23l4-8h9l4 8ZM20 20l4-9h10l4 9Z',
    detail: 'M10 34v-6M29 34v-7',
};

const SHAPES: Partial<Record<PlaceKind, typeof HALL>> = {
    kirche: CHURCH,
    kloster: CHURCH,
    dorf: VILLAGE,
    stadt: VILLAGE,
};

/** Dotted for "vermutet", outlined for "erschlossen", fully embroidered for "belegt" (ADR 0008). */
export function PlaceIcon({ kind, level }: { kind: PlaceKind; level: Level }) {
    const { walls, roof, detail } = SHAPES[kind] ?? HALL;
    const filled = level === 'belegt';
    return (
        <svg
            aria-hidden="true"
            fill="var(--surface-card)"
            height="40"
            stroke="var(--text-default)"
            strokeDasharray={level === 'vermutet' ? '0.1 3.8' : 'none'}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
            viewBox="0 -1 40 37"
            width="42"
        >
            {/* A plain patch keeps the terrain stitches away from the house. */}
            <path
                d={walls + roof}
                stroke="var(--surface-card)"
                strokeDasharray="none"
                strokeWidth="9"
            />
            <path
                d={walls}
                fill={filled ? 'var(--yarn-gilt)' : undefined}
            />
            <path
                d={roof}
                fill={filled ? 'var(--yarn-madder)' : undefined}
                stroke="var(--ink-madder)"
            />
            <path
                d={detail}
                fill="none"
            />
        </svg>
    );
}
