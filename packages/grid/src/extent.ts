export interface Bounds {
    west: number;
    east: number;
    south: number;
    north: number;
}

/** The mapped square, ETRS89 / UTM 32N (EPSG:25832), in metres. */
export const EXTENT: Bounds = { west: 335_000, east: 395_000, south: 5_643_000, north: 5_703_000 };

/**
 * The cut-out around Düssel, Schöller and Gruiten. Much of it is drawn by hand, so the brooks are measured here
 * (docs/steps). Which areas have fine tiles is a list of its own, see finished.json.
 */
export const COVERAGE: Bounds = { west: 359_576, east: 365_000, south: 5_676_376, north: 5_682_520 };

/**
 * Turn it on as soon as packages/tiles/input/heights-square.png exists, and render again: levels up to
 * OVERVIEW_LEVEL then cover the whole square.
 */
const HAS_OVERVIEW: boolean = true;

/** What the map shows. */
export const SHOWN: Bounds = HAS_OVERVIEW ? EXTENT : COVERAGE;
