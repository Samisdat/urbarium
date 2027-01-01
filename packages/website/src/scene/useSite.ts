import { useCallback, useMemo, useState } from 'react';

import { isOnSite, siteNear } from './views.ts';

import type { Site, ViewId } from './views.ts';

/** Metres per pixel, close enough to see the whole village. */
const WHOLE = 0.6;

const middleIn = (hash: string): readonly [east: number, north: number] => {
    const [east = NaN, north = NaN] = hash.replace('#', '').split(',').map(Number);
    return [east, north];
};

/** Turns the address to a village before its views open, unless somebody already looks at it. */
export function turnTo(sites: readonly Site[], id: string | undefined) {
    const wanted = sites.find(candidate => candidate.id === id);
    if (wanted === undefined || isOnSite(wanted, ...middleIn(location.hash))) return;
    const hash = `#${wanted.centre.map(Math.round).join(',')},${WHOLE}`;
    history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
}

/** Which village the views show. The address says where somebody looks, and from then on the map reports it. */
export function useSite<T extends Site>(sites: readonly [T, ...T[]], view: ViewId, onLeave: () => void) {
    const [moved, setMoved] = useState<{ view: ViewId; id: string }>();
    const first = useMemo(() => {
        // The page is written before anybody opens it, and it begins with the map.
        if (view === 'karte') return sites[0];
        const [east, north] = middleIn(location.hash);
        return Number.isNaN(east + north) ? sites[0] : siteNear(sites, east, north);
    }, [sites, view]);
    const site = (moved?.view === view && sites.find(({ id }) => id === moved.id)) || first;
    const onSite = useCallback(
        (id: string) => {
            if (id === site.id) return;
            // A card about the last village says nothing here.
            onLeave();
            setMoved({ view, id });
        },
        [onLeave, site.id, view]
    );
    /** For a view without a map to move. */
    const onTurn = (id: string) => {
        turnTo(sites, id);
        onSite(id);
    };
    return { site, onSite, onTurn };
}
