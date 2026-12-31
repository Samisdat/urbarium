import type { Bounds } from '@urbarium/grid';
import type { Position } from '@urbarium/scene';

/** The four views (ADR 0040). The name is part of the address. */
export const VIEWS = [
    { id: 'karte', name: 'Karte' },
    { id: 'luftbild', name: 'Luftbild' },
    { id: 'schraeg', name: 'Schräg' },
    { id: 'plan', name: 'Plan' },
] as const;
export type ViewId = (typeof VIEWS)[number]['id'];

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

export const isOnSite = ({ bounds }: Site, east: number, north: number): boolean =>
    east >= bounds.west && east <= bounds.east && north >= bounds.south && north <= bounds.north;
