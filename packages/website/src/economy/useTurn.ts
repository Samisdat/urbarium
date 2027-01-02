import { useEconomy } from './useEconomy.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { Sites } from '../scene/views.ts';

interface Turning {
    sites: Sites;
    selected: Selection | undefined;
    onClose: () => void;
    onTurn: (site: string) => void;
}

/** Turns to another village, whether it has a scene or is only computed. */
export function useTurn({ sites, selected, onClose, onTurn }: Turning) {
    const { showOutline } = useEconomy();
    return (id: string) => {
        const isDrawn = sites.some(site => site.id === id);
        // The card of a house says nothing about another village.
        if (selected !== undefined) onClose();
        showOutline(isDrawn ? undefined : id);
        if (isDrawn) onTurn(id);
    };
}
