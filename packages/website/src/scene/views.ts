import type { Bounds } from '@urbarium/grid';
import type { Position } from '@urbarium/scene';

/** The six views (ADR 0040, 0050 and 0053). The name is part of the address. */
export const VIEWS = [
    { id: 'karte', name: 'Karte' },
    { id: 'luftbild', name: 'Luftbild' },
    { id: 'schraeg', name: 'Schräg' },
    { id: 'plan', name: 'Plan' },
    { id: 'wirtschaft', name: 'Wirtschaft' },
    { id: 'statistik', name: 'Statistik' },
] as const;
export type ViewId = (typeof VIEWS)[number]['id'];

/** Views with a drawn village. The others stand on a sheet of their own. */
export type SceneView = Exclude<ViewId, 'karte' | 'wirtschaft' | 'statistik'>;
export const isSceneView = (view: ViewId): view is SceneView =>
    view === 'luftbild' || view === 'schraeg' || view === 'plan';
/** Views that can be moved like a map. */
export type MapViewId = Exclude<ViewId, 'schraeg' | 'wirtschaft' | 'statistik'>;
export const isMapView = (view: ViewId): view is MapViewId =>
    view === 'karte' || view === 'luftbild' || view === 'plan';

const PARAMETER = 'ansicht';

const isView = (value: string | null): value is ViewId => VIEWS.some(({ id }) => id === value);

export function viewFrom(search: string): ViewId {
    const value = new URLSearchParams(search).get(PARAMETER);
    return isView(value) ? value : 'karte';
}

/** The map is the normal case and keeps its short address. */
export const searchOf = (view: ViewId): string => (view === 'karte' ? '' : `?${PARAMETER}=${view}`);

/** A place with a finished scene. Views other than the map exist only there. */
export interface Site {
    id: string;
    name: string;
    centre: Position;
    bounds: Bounds;
}
/** At least one, because without a scene there would be nothing but the map. */
export type Sites = readonly [Site, ...Site[]];

export const isOnSite = ({ bounds }: Site, east: number, north: number): boolean =>
    east >= bounds.west && east <= bounds.east && north >= bounds.south && north <= bounds.north;

/** The village somebody looks at, or the nearest one. */
export function siteNear<T extends Site>(sites: readonly [T, ...T[]], east: number, north: number): T {
    const away = ({ centre: [x, y] }: T) => Math.hypot(x - east, y - north);
    return (
        sites.find(site => isOnSite(site, east, north)) ??
        sites.reduce((nearest, site) => (away(site) < away(nearest) ? site : nearest))
    );
}
