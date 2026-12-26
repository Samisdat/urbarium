import { css } from '@linaria/core';

/** A drawing that covers the whole map and lets every tap through. */
export const overlay = css`
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
`;
