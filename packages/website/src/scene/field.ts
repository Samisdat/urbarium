import { harvestOf } from '@urbarium/data/economy';
import { areaOf, stripCorners, stripsOf } from '@urbarium/scene';

import type { Field, Position, Scene, Strip, StripState } from '@urbarium/scene';

/** "brache-3/4": the bundle and the strip in it, counted from one like on the card. */
export const idOf = ({ furlong, index }: Strip): string => `${furlong.id}/${index + 1}`;

/** A single farm works its whole block, so there the block counts and not the strip. */
const isShared = ({ furlong }: Strip) => furlong.owners !== undefined;

export function stripOf({ furlongs }: Pick<Scene, 'furlongs'>, id: string): Strip | undefined {
    const [bundle, count] = id.split('/');
    const furlong = furlongs.find(candidate => candidate.id === bundle);
    const index = Number(count) - 1;
    return furlong !== undefined && index >= 0 && index < furlong.strips ? { furlong, index } : undefined;
}

export const cornersOfStrip = (strip: Strip): Position[] =>
    isShared(strip) ? stripCorners(strip.furlong, strip.index) : strip.furlong.corners;

/** All strips of the village, then the blocks around it, so somebody can leaf through them. */
export const allStrips = ({ furlongs }: Pick<Scene, 'furlongs'>): Strip[] =>
    furlongs.flatMap(furlong =>
        Array.from({ length: furlong.owners === undefined ? 1 : furlong.strips }, (_, index) => ({ furlong, index }))
    );

/** The other strips of the same farm. */
export const siblingsOf = (scene: Pick<Scene, 'furlongs'>, strip: Strip): Strip[] => {
    const owner = strip.furlong.owners?.[strip.index];
    if (owner === undefined) return [];
    return allStrips(scene).filter(
        ({ furlong, index }) =>
            furlong.owners?.[index] === owner && !(furlong === strip.furlong && index === strip.index)
    );
};

export function middleOfStrip(strip: Strip): { east: number; north: number } {
    const corners = cornersOfStrip(strip);
    const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
    return {
        east: (Math.min(...xs) + Math.max(...xs)) / 2,
        north: (Math.min(...ys) + Math.max(...ys)) / 2,
    };
}

const NAMES: Record<Field, string> = { winterfeld: 'Roggenfeld', sommerfeld: 'Haferfeld', brache: 'Brachfeld' };
const CROPS: Record<Field, { now: string; before: string; after: string }> = {
    winterfeld: { now: 'Roggen', before: 'Brache', after: 'Hafer' },
    sommerfeld: { now: 'Hafer', before: 'Roggen', after: 'Brache' },
    brache: { now: 'Nichts, das Feld ruht ein Jahr', before: 'Hafer', after: 'Roggen, gesät im Oktober' },
};
const TODAY: Record<StripState, string> = {
    stoppeln: 'Geschnitten und abgeräumt, nur die Stoppeln stehen noch.',
    garben: 'Geschnitten. Die Garben trocknen noch auf dem Feld.',
    reif: 'Reif, aber noch nicht geschnitten. Ein Zaun hält das Vieh fern.',
    unkraut: 'Grün von Unkraut. Hier dürfen die Schafe fressen, und ihr Mist düngt den Boden.',
    gepfluegt: 'Frisch gepflügt, damit das Unkraut nicht aussamt.',
};
/** Hectares that a team ploughs in a day, after Walter of Henley (step 18). */
const A_DAY = 0.35;

const german = (value: number, digits = 0) =>
    value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const kilos = (value: number) => `${german(Math.round(value / 5) * 5)} kg`;

const daysOf = (hectares: number) => {
    const days = Math.max(0.5, Math.round((hectares / A_DAY) * 2) / 2);
    if (days === 0.5) return 'ein halber Tag';
    return days === 1 ? 'ein Tag' : `${german(days, days % 1 === 0 ? 0 : 1)} Tage`;
};

export interface FieldFacts {
    name: string;
    crop: string;
    today: string;
    before: string;
    after: string;
    size: string;
    ploughing: string;
    /** Missing where nothing grows this year. */
    harvest: string | undefined;
}

/** Everything the card says about a strip that follows from the scene. */
export function factsOf(strip: Strip): FieldFacts {
    const { furlong, index } = strip;
    const metres = areaOf(cornersOfStrip(strip));
    const hectares = metres / 10_000;
    const { width } = stripsOf(furlong);
    const { now, before, after } = CROPS[furlong.field];
    const { cut, seed, tithe } = harvestOf(hectares);
    const area = `${german(hectares, 2)} ha`;
    return {
        name: isShared(strip)
            ? `${NAMES[furlong.field]}, Streifen ${index + 1} von ${furlong.strips}`
            : 'Einzelner Acker',
        crop: now,
        today: TODAY[furlong.states[index] ?? 'stoppeln'],
        before,
        after,
        size: isShared(strip)
            ? `${area}, etwa ${german(metres / width)} m lang und ${german(width)} m breit`
            : `${area} in ${furlong.strips} Beeten`,
        ploughing: `Etwa ${daysOf(hectares)} mit zwei Pferden`,
        harvest:
            furlong.field === 'brache'
                ? undefined
                : `Rund ${kilos(cut)} in einem mittleren Jahr. Davon sind ${kilos(seed)} Saat für das nächste Jahr und ${kilos(tithe)} Zehnt.`,
    };
}
