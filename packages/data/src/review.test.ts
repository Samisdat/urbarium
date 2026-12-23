import { describe, expect, it } from 'vitest';

import { acceptedChunks, chunkId } from './review.ts';

const BASTIAN = { Human: { name: 'Bastian' } };
const verdict = (at: number, extra = {}) =>
    JSON.stringify({
        Verdict: { chunk: 'a', verdict: 'hold', actor: BASTIAN, at, wall_at: 100, via: 'session', ...extra },
    });
const undo = (at: number) => JSON.stringify({ Undo: { chunk: 'a', at, wall_at: 100 } });
const accepted = (...lines: string[]) => acceptedChunks(lines.join('\n')).has('a');

describe('chunkId', () => {
    // Both ids were printed by `solarsteinnd chunk --chunk heading:2` for a file with these sections.
    it('matches solarsteinn, whatever the blank space at the ends', () => {
        const position = '## Lage\n\n- Ost: 364429\n- Nord: 5680777\n- Stufe: belegt\n- Begründung: Test  \n\n\n';
        const mention = '## Nennung 1300\n\n- Quelle: test\n- Seite: 12\n\nDer Hof zahlt.\n';
        expect(chunkId('daten/orte/testhof.md', position)).toBe(
            '3804dd154b42e40476cf913f0c8cca98e37441466f81280dbba1a5ffbfd7ca77'
        );
        expect(chunkId('daten/orte/testhof.md', mention)).toBe(
            '48ffdbd6bc1024ec92e0f3292163a457b3334ef30d6f9547f6cff45d64560a1b'
        );
    });
});

describe('acceptedChunks', () => {
    it('accepts a hold by a human', () => {
        expect(accepted('{"Schema":{"version":"0.2.0"}}', verdict(1))).toBe(true);
        expect(accepted(verdict(1, { actor: 'Human', via: undefined }))).toBe(true);
    });

    it('refuses agents, the command line and every other verdict', () => {
        expect(accepted(verdict(1, { actor: { Agent: 'claude' } }))).toBe(false);
        expect(accepted(verdict(1, { via: 'cli' }))).toBe(false);
        expect(accepted(verdict(1, { via: 'cli_as' }))).toBe(false);
        expect(accepted(verdict(1, { verdict: 'sight' }))).toBe(false);
        expect(accepted(JSON.stringify({ Proposal: { chunk: 'a', verdict: 'hold', actor: BASTIAN, at: 1 } }))).toBe(
            false
        );
    });

    it('lets the latest verdict win, whatever the order of the lines', () => {
        expect(accepted(verdict(2, { verdict: 'turn' }), verdict(1))).toBe(false);
        expect(accepted(verdict(1, { wall_at: 200 }), verdict(9, { verdict: 'turn' }))).toBe(true);
    });

    it('takes back a verdict with undo, also when a merge doubled the lines', () => {
        expect(accepted(verdict(1), undo(2))).toBe(false);
        expect(accepted(verdict(1), verdict(2, { verdict: 'turn' }), undo(3))).toBe(true);
        expect(accepted(verdict(1), verdict(1), undo(2))).toBe(false);
    });
});
