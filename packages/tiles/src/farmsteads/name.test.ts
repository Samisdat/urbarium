import { describe, expect, it } from 'vitest';

import { directionOf, nameFor, numbered, slug } from './name.ts';

const brook = { words: 'am Mettmanner Bach', distance: 40 };
const village = { words: 'westlich von Düssel', distance: 900 };

describe('names of farms', () => {
    it('follow what lies closest, and nobody gets a name twice', () => {
        expect(nameFor('Höfe', [village, brook], new Set())).toBe('Höfe am Mettmanner Bach');
        expect(nameFor('Höfe', [village, brook], new Set(['Kotten am Mettmanner Bach']))).toBe(
            'Höfe westlich von Düssel'
        );
        expect(() => nameFor('Hof', [brook], new Set(['Hof am Mettmanner Bach']))).toThrow('no name is left');
    });

    it('know where the sun rises', () => {
        const village = { x: 0, y: 0 };
        expect(directionOf(village, { x: 10, y: 1 })).toBe('östlich');
        expect(directionOf(village, { x: -5, y: 5 })).toBe('nordwestlich');
        expect(directionOf(village, { x: 0, y: -5 })).toBe('südlich');
        expect(directionOf(village, { x: -9, y: -1 })).toBe('westlich');
    });

    it('become ids without umlauts', () => {
        expect(slug('Höfe südlich von Hänschesheide')).toBe('hoefe-suedlich-von-haenschesheide');
    });

    it('count only where there is more than one', () => {
        expect(numbered('Kotten', 0, 1)).toBe('Kotten');
        expect(numbered('Kotten', 1, 2)).toBe('Zweiter Kotten');
        expect(() => numbered('Kotten', 8, 9)).toThrow('too many');
    });
});
