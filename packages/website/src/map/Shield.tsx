import { Motif } from './Embroidery.tsx';

/** A shield next to its text, which says the same in words. */
export function Shield({ markup, large = false }: { markup: string; large?: boolean }) {
    return (
        <svg
            aria-hidden="true"
            height={large ? 76 : 38}
            style={{ flex: 'none' }}
            viewBox="-17 -19 34 42"
            width={large ? 62 : 31}
        >
            <Motif markup={markup} />
        </svg>
    );
}
