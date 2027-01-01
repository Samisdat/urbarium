import { createContext, useContext, useState } from 'react';

import type { Selection } from '../map/InfoCard.tsx';
import type { ViewId } from '../scene/views.ts';
import type { Harvest, Ledger } from './book.ts';
import type { Outlined } from './outline.ts';

/** From the region to the village. The book of a house opens as a card. */
type Level = 'region' | 'dorf';

export interface Economy {
    ledger: Ledger;
    harvest: Harvest;
    setHarvest: (harvest: Harvest) => void;
    level: Level;
    setLevel: (level: Level) => void;
    /** Pictures, or all numbers in one table. */
    isTable: boolean;
    setTable: (isTable: boolean) => void;
    /** Opens the book of a house, from any view. */
    openBook: (id: string) => void;
    /** Villages that are only computed so far, to turn to them or back. */
    outlines: readonly Outlined[];
    showOutline: (id: string | undefined) => void;
}

const EconomyContext = createContext<Economy | undefined>(undefined);
export const EconomyProvider = EconomyContext.Provider;

export function useEconomy(): Economy {
    const economy = useContext(EconomyContext);
    if (economy === undefined) throw new Error('useEconomy needs an EconomyProvider');
    return economy;
}

/** What somebody has chosen stays while the view changes, so every view speaks about the same year. */
export function useEconomyState(
    { id: site, ledger: drawn }: { id: string; ledger: Ledger },
    outlines: readonly Outlined[],
    changeView: (view: ViewId) => void,
    open: (selection: Selection) => void
): Economy {
    const [harvest, setHarvest] = useState<Harvest>('mittel');
    const [level, setLevel] = useState<Level>('region');
    const [isTable, setTable] = useState(false);
    // It only holds for the village it was chosen in, so somebody who walks on gets the next one.
    const [outline, setOutline] = useState<{ id: string; site: string }>();
    const ledger = outlines.find(({ id }) => outline?.site === site && id === outline.id)?.ledger ?? drawn;
    const showOutline = (id: string | undefined) => setOutline(id === undefined ? undefined : { id, site });
    const openBook = (id: string) => {
        const isDrawn = drawn.books.some(book => book.id === id);
        if (isDrawn) setOutline(undefined);
        const isInVillage = (isDrawn ? drawn : ledger).books.find(book => book.id === id)?.till === 'dorf';
        setLevel(isInVillage ? 'dorf' : 'region');
        changeView('wirtschaft');
        open({ kind: 'book', id });
    };
    return { ledger, harvest, setHarvest, level, setLevel, isTable, setTable, openBook, outlines, showOutline };
}
