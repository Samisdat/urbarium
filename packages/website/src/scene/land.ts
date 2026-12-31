import { areaOf, distanceToLine, groundAt, isLine } from '@urbarium/scene';

import type { MapTarget } from '../map/MapView.tsx';
import type { Ground, Position, Scene } from '@urbarium/scene';

/** Metres along a brook that are meadow whatever the estimate says, like in the aerial view. */
const BANK = 14;
/** Tonnes that grow on a hectare in a year, years until the next cut, and winters until animals may come back. */
const GROWTH = 2;
const ROTATION = 20;
const SAFE = 6;

export type LandUse = Ground['use'] | 'weide';

const isWater = ({ kind }: { kind: string }) => kind === 'bach' || kind === 'fluss';

/** The id of the wood or meadow at a spot. What is neither is pasture. Undefined beyond the picture. */
export function landAt({ grounds, parts, bounds }: Scene, spot: Position): string | undefined {
    const [x, y] = spot;
    if (x < bounds.west || x > bounds.east || y < bounds.south || y > bounds.north) return undefined;
    const ground = groundAt(grounds, spot);
    if (ground !== undefined) return ground.id;
    const waters = parts.flatMap(({ things }) => things.filter(isLine).filter(isWater));
    return waters.some(({ line }) => distanceToLine(spot, line) < BANK) ? 'wiese' : 'weide';
}

export const useOf = ({ grounds }: Scene, id: string): LandUse =>
    grounds.find(ground => ground.id === id)?.use ?? (id === 'wiese' ? 'wiese' : 'weide');

/** Metres up to the top of the trees, so an edge around a wood does not vanish below them. Undefined without any. */
export function treesOf({ grounds }: Pick<Scene, 'grounds'>, id: string): number | undefined {
    const ground = grounds.find(candidate => candidate.id === id);
    if (ground === undefined || ground.use === 'wiese') return undefined;
    return ground.use === 'hochwald' ? 21 : Math.min(11, 1.5 + (ground.age ?? 0));
}

/** Metres from the edge of the picture, so the map never goes where nothing is drawn. */
const INSET = 20;
const within = (value: number, from: number, to: number) => Math.min(to - INSET, Math.max(from + INSET, value));

/** The middle of a piece of land, or the spot in the picture nearest to it. */
export function middleOfGround({ rings: [outer = []] }: Ground, { bounds }: Pick<Scene, 'bounds'>): MapTarget {
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
    return {
        east: within(mean(outer.map(([x]) => x)), bounds.west, bounds.east),
        north: within(mean(outer.map(([, y]) => y)), bounds.south, bounds.north),
    };
}

/** The plots of the coppice that the picture shows, the youngest first. */
export const plotsIn = (scene: Pick<Scene, 'grounds' | 'bounds'>): Ground[] =>
    scene.grounds
        .filter(ground => {
            const { east, north } = middleOfGround(ground, scene);
            return ground.use === 'niederwald' && groundAt([ground], [east, north]) !== undefined;
        })
        .toSorted((a, b) => (a.age ?? 0) - (b.age ?? 0));

const looksAt = (age: number): string => {
    if (age === 0) return 'Kahl bis auf einzelne Eichen. Aus den Stümpfen treiben seit dem Frühjahr neue Schösslinge.';
    if (age < 4) return 'Dichtes Gestrüpp aus jungen Trieben. Dazwischen wachsen Gras und Brombeeren.';
    if (age < 10) return 'Dünne Stangen, viele aus demselben Stumpf. Der Boden liegt schon im Schatten.';
    return 'Dichter Stangenwald. Bald lohnt sich der Schlag.';
};

const german = (value: number, digits = 0) =>
    value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const winter = (year: number) => `Winter ${year}/${String((year + 1) % 100).padStart(2, '0')}`;

/** What the card of a plot says that follows from its age and size. */
export function plotFacts({ age = 0, rings: [outer = []] }: Ground, year: number) {
    const hectares = areaOf(outer) / 10_000;
    return {
        name: age === 0 ? 'Niederwald, frisch geschlagen' : `Niederwald, seit ${age} ${age === 1 ? 'Jahr' : 'Jahren'}`,
        looks: looksAt(age),
        cut: `Zuletzt im ${winter(year - 1 - age)}, wieder im ${winter(year - 1 - age + ROTATION)}.`,
        wood: `${german(hectares, 1)} ha. Nach ${ROTATION} Jahren gibt das rund ${german(hectares * GROWTH * ROTATION)} t Holz, etwa so viel, wie das Dorf in einem Jahr verheizt.`,
        animals:
            age < SAFE
                ? 'Noch nicht. Sie würden die Triebe abfressen.'
                : 'Ja. Die Triebe sind ihnen über den Kopf gewachsen.',
    };
}
