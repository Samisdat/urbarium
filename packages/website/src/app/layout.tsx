import '@urbarium/color-scheme/tokens.css';

import { css } from '@linaria/core';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
    title: 'urbarium',
    description: 'Eine Karte des Jahres 1300 zwischen Köln, Düssel und Essen',
};

const body = css`
    margin: 0;
    padding: 2rem 1rem;
    background: var(--surface-map);
    color: var(--text-default);
    font-family: Georgia, serif;
    line-height: 1.6;
`;

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="de">
            <body className={body}>{children}</body>
        </html>
    );
}
