import type { Mention, Resolution } from '@urbarium/data';

/** How closely a source says where something was, as an order of magnitude (ADR 0025). */
const RESOLUTIONS: Record<Resolution, { name: string; size: string }> = {
    bau: { name: 'einen Bau', size: '25 m' },
    anlage: { name: 'einen Hof, eine Burg oder ein Stift', size: '100 m' },
    ort: { name: 'einen Ort', size: '500 m' },
    kirchspiel: { name: 'ein Kirchspiel', size: '3 km' },
    gebiet: { name: 'ein größeres Gebiet', size: '10 km oder mehr' },
};

export const timeOf = ({ from, to, year }: Pick<Mention, 'from' | 'to' | 'year'>) =>
    from === to ? `auf das Jahr ${year}` : `auf ${to - from + 1} Jahre, ${from} bis ${to}`;

export const spaceOf = (resolution: Resolution) =>
    `nennt ${RESOLUTIONS[resolution].name}, rund ${RESOLUTIONS[resolution].size}`;
