import { useCallback, useSyncExternalStore } from 'react';

import { searchOf, viewFrom } from './views.ts';

import type { ViewId } from './views.ts';

const CHANGED = 'urbarium:ansicht';

function subscribe(onChange: () => void) {
    addEventListener('popstate', onChange);
    addEventListener(CHANGED, onChange);
    return () => {
        removeEventListener('popstate', onChange);
        removeEventListener(CHANGED, onChange);
    };
}

/** Which view is open. It lives in the address, so a link leads to the same picture. */
export function useView() {
    // The page is written before anybody opens it, so it always starts with the map.
    const view = useSyncExternalStore<ViewId>(
        subscribe,
        () => viewFrom(location.search),
        () => 'karte'
    );
    const changeView = useCallback((next: ViewId) => {
        history.replaceState(null, '', `${location.pathname}${searchOf(next)}${location.hash}`);
        dispatchEvent(new Event(CHANGED));
    }, []);
    return { view, changeView };
}
