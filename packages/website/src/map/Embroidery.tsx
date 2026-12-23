import { DEFS } from '@urbarium/tiles/embroidery';
import { memo } from 'react';

import type { SVGProps } from 'react';

/** The yarns and gold that every motif refers to. Not display: none, or the fills disappear. */
export function EmbroideryDefs() {
    return (
        <svg
            aria-hidden="true"
            height="0"
            style={{ position: 'absolute' }}
            width="0"
        >
            <defs dangerouslySetInnerHTML={{ __html: DEFS }} />
        </svg>
    );
}

interface MotifProps extends Omit<SVGProps<SVGGElement>, 'children'> {
    /** Static markup from @urbarium/tiles/embroidery, never user input. */
    markup: string;
}

export const Motif = memo(function Motif({ markup, ...props }: MotifProps) {
    return (
        <g
            {...props}
            dangerouslySetInnerHTML={{ __html: markup }}
        />
    );
});
