import { createContext, useContext, useState } from 'react';

import type { Selection } from '../map/InfoCard.tsx';
import type { ViewId } from '../scene/views.ts';
import type { Harvest, Ledger } from './book.ts';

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
    ledger: Ledger,
    changeView: (view: ViewId) => void,
    open: (selection: Selection) => void
): Economy {
    const [harvest, setHarvest] = useState<Harvest>('mittel');
    const [level, setLevel] = useState<Level>('region');
    const [isTable, setTable] = useState(false);
    const openBook = (id: string) => {
        const isInVillage = ledger.books.find(book => book.id === id)?.till === 'dorf';
        setLevel(isInVillage ? 'dorf' : 'region');
        changeView('wirtschaft');
        open({ kind: 'book', id });
    };
    return { ledger, harvest, setHarvest, level, setLevel, isTable, setTable, openBook };
}
