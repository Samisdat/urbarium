import { defineConfig } from '@terrazzo/cli';
import css from '@terrazzo/plugin-css';

export default defineConfig({
    tokens: ['./tokens/primitives.tokens.json', './tokens/semantic.tokens.json'],
    outDir: './generated/',
    alphabetize: false,
    plugins: [
        // Only meaning reaches the browser. The raw dyes stay out of the CSS, so
        // every alias is written as its literal value (ADR 0003).
        css({
            filename: 'tokens.css',
            exclude: ['dye.**'],
            baseSelector: ':root',
            transform: token =>
                token.$type === 'color'
                    ? `oklch(${token.$value.components.map(part => part ?? 0).join(' ')})`
                    : undefined,
        }),
    ],
    lint: {
        rules: {
            'core/valid-color': 'error',
            'core/colorspace': ['error', { colorSpace: 'oklch' }],
            'core/max-gamut': ['error', { gamut: 'srgb' }],
        },
    },
});
