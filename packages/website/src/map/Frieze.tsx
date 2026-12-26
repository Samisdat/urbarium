import { styled } from '@linaria/react';
import { FRIEZE, frieze } from '@urbarium/tiles/embroidery';

import { Motif } from './Embroidery.tsx';

const REPEATS = 12;
const HEIGHT = 46;

const Strip = styled.svg`
    display: block;
    width: 100%;
    height: ${HEIGHT}px;
    background: var(--surface-map);
`;

/** Lions and birds between slanted bars, as along the edges of the Bayeux embroidery. */
export function Frieze({ id }: { id: string }) {
    return (
        <Strip
            aria-hidden="true"
            preserveAspectRatio="xMidYMid slice"
        >
            <g transform={`scale(${HEIGHT / FRIEZE.height})`}>
                <Motif
                    id={id}
                    markup={frieze}
                />
                {Array.from({ length: REPEATS - 1 }, (_, index) => (index + 1) * FRIEZE.width).map(x => (
                    <use
                        key={x}
                        href={`#${id}`}
                        x={x}
                    />
                ))}
            </g>
        </Strip>
    );
}
