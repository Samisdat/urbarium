import { styled } from '@linaria/react';

/** The ground everybody stands on: stitches of wool on linen, again and again for every row. */
const ground = (row: number) => `
    background:
        repeating-linear-gradient(90deg, transparent 0 9px, var(--surface-map) 9px 10.5px),
        repeating-linear-gradient(
            transparent 0 ${row - 6}px,
            var(--yarn-iron-gall) ${row - 6}px ${row - 5}px,
            var(--yarn-verdigris) ${row - 5}px ${row - 2}px,
            var(--yarn-iron-gall) ${row - 2}px ${row - 1}px,
            transparent ${row - 1}px ${row}px
        );
`;

/** Large capitals in dark wool, as above the scenes in Bayeux. */
export const Caption = styled.h3`
    margin: 0.75rem 1rem 0 0;
    color: var(--ink-woad);
    font:
        400 1.05rem/1.2 'Uncial Antiqua',
        Georgia,
        serif;
    letter-spacing: 0.06em;
    text-transform: uppercase;

    /* Three stitches one above the other part the words in the embroidery. */
    span {
        white-space: nowrap;
    }

    span::before {
        content: '⁝' / '';
        margin: 0 0.35em;
        color: var(--ink-madder);
    }
`;

/** Scenes stand side by side and share one ground, as long as there is room. */
export const Cloth = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    margin: 0.5rem 0;
`;

const ROW = 74;
export const Scene = styled.div`
    flex: 1 0 auto;
    max-width: 100%;
`;
export const Row = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    padding-right: 0.75rem;
    ${ground(ROW)}

    > * {
        display: flex;
        flex: none;
        align-items: flex-end;
        justify-content: center;
        box-sizing: border-box;
        height: ${ROW}px;
        padding-bottom: 3px;
    }
`;

const TALL = 132;
/** A lower row for scenes that need more room. */
export const TallRow = styled.div`
    display: flex;
    flex: 1 0 auto;
    align-items: flex-end;
    justify-content: center;
    box-sizing: border-box;
    height: ${TALL}px;
    padding: 0 0.5rem 3px;
    ${ground(TALL)}
`;

export const Lead = styled.p`
    font-size: 1.2rem;

    strong {
        font-size: 1.5rem;
    }
`;

export const Note = styled.p`
    max-width: 40rem;
`;
