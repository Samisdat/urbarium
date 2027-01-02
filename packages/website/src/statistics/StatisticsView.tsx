import { useState } from 'react';

import { PlacePicker } from '../economy/PlacePicker.tsx';
import { Bar, Choice, Option, Page } from '../economy/sheet.tsx';
import { useEconomy } from '../economy/useEconomy.ts';
import { useTurn } from '../economy/useTurn.ts';
import { CountBook } from './CountBook.tsx';
import { FigureDefs } from './Figure.tsx';
import { Labour } from './Labour.tsx';
import { People } from './People.tsx';
import { Store } from './Store.tsx';
import { tallyOf } from './tally.ts';
import { Year } from './Year.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { VillageSite } from '../map/MapApp.tsx';
import type { Counted } from './tally.ts';

const SHEETS = {
    menschen: 'Menschen',
    vorrat: 'Vorrat',
    arbeit: 'Arbeit',
    jahr: 'Jahr',
    zaehlbuch: 'Zählbuch',
} as const;
type Sheet = keyof typeof SHEETS;
const ORDER: readonly Sheet[] = ['menschen', 'vorrat', 'arbeit', 'jahr', 'zaehlbuch'];

interface StatisticsViewProps {
    sites: readonly [VillageSite, ...VillageSite[]];
    selected: Selection | undefined;
    onSelect: (selection: Selection) => void;
    onClose: () => void;
    /** Turns to another village. */
    onTurn: (site: string) => void;
}

/** How many, how old and what for, embroidered like the cloth of Bayeux (ADR 0053). */
export function StatisticsView({ sites, selected, onSelect, onClose, onTurn }: StatisticsViewProps) {
    const { ledger, outlines } = useEconomy();
    const [sheet, setSheet] = useState<Sheet>('menschen');
    const [isWhole, setWhole] = useState(false);
    const turn = useTurn({ sites, selected, onClose, onTurn });
    const all: readonly Counted[] = [...sites, ...outlines];
    const villages = isWhole ? all : all.filter(({ ledger: { village } }) => village === ledger.village);
    const open = (id: string) => {
        const home = sites.find(({ census }) => census.souls.some(soul => soul.id === id));
        if (home !== undefined && home.ledger.village !== ledger.village) turn(home.id);
        onSelect({ kind: 'resident', id });
    };
    const tally = tallyOf(villages);
    return (
        <Page>
            <FigureDefs />
            <div>
                <Bar>
                    <PlacePicker
                        onTurn={id => {
                            setWhole(false);
                            turn(id);
                        }}
                        sites={sites}
                        whole={{ name: `Alle ${all.length} Orte`, isOn: isWhole, onPick: () => setWhole(true) }}
                    />
                    <Choice aria-label="Blatt">
                        {ORDER.map(id => (
                            <Option
                                key={id}
                                isOn={id === sheet}
                                onClick={() => setSheet(id)}
                            >
                                {SHEETS[id]}
                            </Option>
                        ))}
                    </Choice>
                </Bar>
                <h2>{isWhole ? 'Das Urblatt' : ledger.village}</h2>
                {sheet === 'menschen' && (
                    <People
                        onOpen={open}
                        tally={tally}
                    />
                )}
                {sheet === 'vorrat' && <Store tally={tally} />}
                {sheet === 'arbeit' && <Labour tally={tally} />}
                {sheet === 'jahr' && <Year />}
                {sheet === 'zaehlbuch' && <CountBook tally={tally} />}
            </div>
        </Page>
    );
}
