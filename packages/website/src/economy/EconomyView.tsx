import { styled } from '@linaria/react';

import { AccountTable } from './AccountTable.tsx';
import { HARVESTS } from './book.ts';
import { PlacePicker } from './PlacePicker.tsx';
import { Bar, Choice, Option, Page } from './sheet.tsx';
import { Tills } from './Tills.tsx';
import { useEconomy } from './useEconomy.ts';
import { useTurn } from './useTurn.ts';
import { VillageRows } from './VillageRows.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { Sites } from '../scene/views.ts';

const Crumbs = styled.nav`
    ol {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li + li::before {
        content: '›' / '';
        margin: 0 0.4rem;
    }

    button {
        min-height: 44px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--text-link);
        font: inherit;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }

    strong {
        line-height: 44px;
    }
`;

interface EconomyViewProps {
    sites: Sites;
    selected: Selection | undefined;
    onSelect: (selection: Selection) => void;
    onClose: () => void;
    /** Turns to another village. */
    onTurn: (site: string) => void;
}

interface Step {
    name: string;
    onGo: () => void;
}

/** Region, village, house. The last one is where somebody is. */
function Path({ selected, onClose }: Pick<EconomyViewProps, 'selected' | 'onClose'>) {
    const { ledger, level, setLevel } = useEconomy();
    const book = selected?.kind === 'book' ? ledger.books.find(({ id }) => id === selected.id) : undefined;
    const to = (next: 'region' | 'dorf') => () => {
        setLevel(next);
        if (selected !== undefined) onClose();
    };
    const steps: Step[] = [
        { name: 'Region', onGo: to('region') },
        ...(level === 'dorf' ? [{ name: ledger.title, onGo: to('dorf') }] : []),
        ...(book === undefined ? [] : [{ name: book.name, onGo: onClose }]),
    ];
    return (
        <Crumbs aria-label="Wo bin ich">
            <ol>
                {steps.map(({ name, onGo }, index) => (
                    <li key={name}>
                        {index === steps.length - 1 ? (
                            <strong aria-current="page">{name}</strong>
                        ) : (
                            <button
                                onClick={onGo}
                                type="button"
                            >
                                {name}
                            </button>
                        )}
                    </li>
                ))}
            </ol>
        </Crumbs>
    );
}

/** What is earned and used, and who gets a part of it (ADR 0050). */
export function EconomyView({ sites, selected, onSelect, onClose, onTurn }: EconomyViewProps) {
    const { ledger, harvest, setHarvest, level, isTable, setTable } = useEconomy();
    const openBook = (id: string) => onSelect({ kind: 'book', id });
    const turn = useTurn({ sites, selected, onClose, onTurn });
    return (
        <Page>
            <div>
                <Bar>
                    <PlacePicker
                        onTurn={turn}
                        sites={sites}
                    />
                    <Choice aria-label="Darstellung">
                        <Option
                            isOn={!isTable}
                            onClick={() => setTable(false)}
                        >
                            Bild
                        </Option>
                        <Option
                            isOn={isTable}
                            onClick={() => setTable(true)}
                        >
                            Buch
                        </Option>
                    </Choice>
                    <Choice aria-label="Ernte">
                        <span>Ernte</span>
                        {HARVESTS.map(({ id, name }) => (
                            <Option
                                key={id}
                                isOn={id === harvest}
                                onClick={() => setHarvest(id)}
                            >
                                {name}
                            </Option>
                        ))}
                    </Choice>
                </Bar>
                {ledger.isOutline && <p>{ledger.village} ist bisher nur gerechnet. Luftbild und Plan fehlen noch.</p>}
                {isTable ? (
                    <AccountTable onOpen={openBook} />
                ) : (
                    <>
                        <Path {...{ selected, onClose }} />
                        {level === 'region' ? (
                            <Tills onOpen={openBook} />
                        ) : (
                            <VillageRows
                                onOpen={openBook}
                                selected={selected?.kind === 'book' ? selected.id : undefined}
                            />
                        )}
                    </>
                )}
            </div>
        </Page>
    );
}
