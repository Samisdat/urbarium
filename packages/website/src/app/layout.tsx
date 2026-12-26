import '@fontsource/almendra/latin-400.css';
import '@fontsource/almendra/latin-700.css';
import '@fontsource/uncial-antiqua/latin-400.css';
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
    background: var(--surface-map);
    color: var(--text-default);
    font-family: Almendra, Georgia, serif;
    font-size: 1.1875rem;
    line-height: 1.45;
    font-variant-ligatures: none;
`;

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="de">
            <body className={body}>{children}</body>
        </html>
    );
}
