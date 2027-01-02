import { describe, expect, it } from 'vitest';

import { parseFix, sourcesOfFix } from './fix.ts';

const write = (head: string, reason = 'Darum.') =>
    `---\nstep: 04-baeche\nat: [362301, 5677954]\n${head}\n---\n\n${reason}\n`;

describe('parseFix', () => {
    it('reads a name, a course and the sources behind them', () => {
        const fix = parseFix(
            'bach',
            write(
                'name: Mühlbach\nnameSource: urkatasterkarte\ncourse: { ground: tal, sources: [uraufnahme-1846], points: [[362000, 5677000], [362100, 5677000]] }'
            )
        );
        expect(fix).toMatchObject({ id: 'bach', name: 'Mühlbach', reason: 'Darum.' });
        expect(sourcesOfFix(fix)).toEqual(['uraufnahme-1846', 'urkatasterkarte']);
        expect(sourcesOfFix(parseFix('bach', write('drop: true')))).toEqual([]);
    });

    it.each([
        ['no reason', write('drop: true', ''), 'Begründung'],
        ['nothing to change', write(''), 'ändert die Korrektur nichts'],
        ['a source without its name', write('note: Hinweis.\nnameSource: quelle'), 'nameSource'],
        ['a dropped brook with a name', write('drop: true\nname: Bach'), ''],
        ['a place outside of the square', write('drop: true').replace('362301', '1'), ''],
    ])('refuses %s', (_, markdown, message) => {
        expect(() => parseFix('bach', markdown)).toThrow(message);
    });
});
