import { styled } from '@linaria/react';
import { FRIEZE, frieze } from '@urbarium/tiles/embroidery';

import { Motif } from './Embroidery.tsx';

const REPEATS = 12;
const HEIGHT = 46;
/** Half as high on a phone, where the map needs the room. */
const NARROW = HEIGHT / 2;

const Strip = styled.svg`
    display: block;
    width: 100%;
    height: ${HEIGHT}px;
    background: var(--surface-map);

    > g {
        transform: scale(${HEIGHT / FRIEZE.height});
    }

    @media (width < 800px) {
        height: ${NARROW}px;

        > g {
            transform: scale(${NARROW / FRIEZE.height});
        }
    }
`;

/** Lions and birds between slanted bars, as along the edges of the Bayeux embroidery. */
export function Frieze({ id }: { id: string }) {
    return (
        <Strip
            aria-hidden="true"
            preserveAspectRatio="xMidYMid slice"
        >
            <g>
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
