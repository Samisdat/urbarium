import { styled } from '@linaria/react';

import { AccountTable } from './AccountTable.tsx';
import { HARVESTS } from './book.ts';
import { Tills } from './Tills.tsx';
import { useEconomy } from './useEconomy.ts';
import { VillageRows } from './VillageRows.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { Sites } from '../scene/views.ts';
import type { ReactNode } from 'react';

const Page = styled.div`
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    overflow: auto;
    padding: 0.75rem 1rem 13rem;
    background: var(--surface-map);
    line-height: 1.3;

    /* The switch of the views lies above. */
    @media (width >= 800px) {
        top: 4.75rem;
        padding: 0.25rem 2rem 3rem;
    }

    > div {
        max-width: 46rem;
        margin: 0 auto;
    }

    h2 {
        margin: 0.75rem 0 0.25rem;
        color: var(--ink-vermilion);
        font:
            400 1.5rem/1.15 'Uncial Antiqua',
            Georgia,
            serif;
    }

    p {
        margin: 0.25rem 0 0.75rem;
    }
`;

const Bar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 1.25rem;
`;

const Choice = styled.fieldset`
    display: flex;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;

    button {
        min-height: 44px;
        padding: 0 0.75rem;
        border: 2px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--surface-card);
        color: var(--text-default);
        font: inherit;
        cursor: pointer;
    }

    button[aria-pressed='true'] {
        background: var(--yarn-iron-gall);
        color: var(--surface-card);
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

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

interface OptionProps {
    isOn: boolean;
    onClick: () => void;
    children: ReactNode;
}

const Option = ({ isOn, onClick, children }: OptionProps) => (
    <button
        aria-pressed={isOn}
        onClick={onClick}
        type="button"
    >
        {children}
    </button>
);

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
    const { ledger, harvest, setHarvest, level, isTable, setTable, outlines, showOutline } = useEconomy();
    const openBook = (id: string) => onSelect({ kind: 'book', id });
    const turn = (outline: string | undefined) => {
        // The card of a house says nothing about another village.
        if (selected !== undefined) onClose();
        showOutline(outline);
    };
    return (
        <Page>
            <div>
                <Bar>
                    <Choice aria-label="Dorf">
                        {sites.map(({ id, name }) => (
                            <Option
                                key={id}
                                isOn={name === ledger.village}
                                onClick={() => {
                                    turn(undefined);
                                    onTurn(id);
                                }}
                            >
                                {name}
                            </Option>
                        ))}
                        {outlines.map(({ id, ledger: { village } }) => (
                            <Option
                                key={id}
                                isOn={village === ledger.village}
                                onClick={() => turn(id)}
                            >
                                {village}
                            </Option>
                        ))}
                    </Choice>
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
