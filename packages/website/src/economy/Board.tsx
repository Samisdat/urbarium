import { styled } from '@linaria/react';
import { useState } from 'react';

import { storesOf, tilesOf } from './board.ts';
import { freeDays, grainOfKind, restOf } from './book.ts';
import { GOODS, Icon } from './Icon.tsx';
import { Ground, Picture } from './TilePicture.tsx';
import { useEconomy } from './useEconomy.ts';

import type { Tile } from './board.ts';
import type { Book } from './book.ts';

const Stores = styled.ul`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    margin: 0;
    padding: 0.4rem 0.25rem;
    border: 2px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--surface-map);
    font-size: 1rem;
    line-height: 1.2;
    list-style: none;
    text-align: center;
`;

/** The words on the tiles are real buttons over the drawing. Their size follows its width. */
const Table = styled.fieldset`
    position: relative;
    min-width: 0;
    max-width: 30rem;
    margin: 0 auto;
    padding: 0;
    border: 0;
    container-type: inline-size;

    > svg {
        display: block;
        width: 100%;
    }

    button {
        position: absolute;
        min-width: 15cqw;
        padding: 0 1.5cqw;
        border: 2px solid var(--yarn-iron-gall);
        border-radius: 3cqw;
        background: var(--surface-card);
        color: var(--text-default);
        font: inherit;
        font-size: max(13px, 3.6cqw);
        font-weight: 700;
        line-height: 1.35;
        white-space: nowrap;
        cursor: pointer;
        transform: translate(-50%, 0);
    }

    /* The picture above the word takes the tap too. */
    button::after {
        content: '';
        position: absolute;
        inset: -7cqw 0 0;
    }

    button[aria-pressed='true'] {
        background: var(--yarn-iron-gall);
        color: var(--surface-card);
    }

    button:focus-visible {
        z-index: 1;
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

/** Said, but not shown, because the picture shows it. */
const Hidden = styled.span`
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
`;

const Open = styled.button`
    width: 100%;
    min-height: 44px;
    margin: 0 0 0.75rem;
    border: 2.5px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--ink-madder);
    color: var(--surface-card);
    font: inherit;
    font-weight: 700;
    cursor: pointer;

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

const VIEW = { x: 6, y: 24, width: 368, height: 222 };
const middleOf = ({ column, row }: Tile) => [190 + (column - row) * 58, 62 + (column + row) * 36] as const;

interface TilesProps {
    tiles: readonly Tile[];
    chosen: Tile | undefined;
    isSmall: boolean;
    onChoose: (name: string) => void;
}

function Tiles({ tiles, chosen, isSmall, onChoose }: TilesProps) {
    return (
        <Table aria-label="Was zu diesem Haus gehört">
            <svg
                aria-hidden="true"
                viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
            >
                {tiles.map(tile => (
                    <g
                        key={tile.name}
                        transform={`translate(${middleOf(tile).join(' ')})`}
                    >
                        <Ground
                            isChosen={tile === chosen}
                            isSmall={isSmall}
                            picture={tile.picture}
                        />
                        <Picture picture={tile.picture} />
                    </g>
                ))}
            </svg>
            {tiles.map(tile => {
                const [x, y] = middleOf(tile);
                return (
                    <button
                        key={tile.name}
                        aria-pressed={tile === chosen}
                        onClick={() => onChoose(tile.name)}
                        style={{
                            left: `${((x - VIEW.x) / VIEW.width) * 100}%`,
                            top: `${((y + 7 - VIEW.y) / VIEW.height) * 100}%`,
                        }}
                        type="button"
                    >
                        <Hidden>{tile.name}: </Hidden>
                        {tile.label}
                    </button>
                );
            })}
        </Table>
    );
}

function Board({ book }: { book: Book }) {
    const { harvest, openBook } = useEconomy();
    const [chosen, setChosen] = useState('Haus');
    const tiles = tilesOf(book, harvest);
    const tile = tiles.find(({ name }) => name === chosen) ?? tiles[3];
    const hasFields = grainOfKind(book.grain[harvest], 'ernte') > 0;
    return (
        <>
            <Stores aria-label="Die vier Konten im Jahr">
                {storesOf(book, restOf(book.grain[harvest]), freeDays(book, harvest)).map(({ good, text }) => (
                    <li key={good}>
                        <Icon good={good} /> {GOODS[good]}
                        <br />
                        <strong>{text}</strong>
                    </li>
                ))}
            </Stores>
            {hasFields && (
                <>
                    <Tiles
                        chosen={tile}
                        isSmall={book.isCottage}
                        onChoose={setChosen}
                        tiles={tiles}
                    />
                    {tile && (
                        <p aria-live="polite">
                            <strong>{tile.name}.</strong> {tile.text}
                        </p>
                    )}
                </>
            )}
            <Open
                onClick={() => openBook(book.id)}
                type="button"
            >
                Hofblatt öffnen
            </Open>
        </>
    );
}

/** The house as a small board game, if it has a balance (ADR 0050). */
export function BoardOf({ id }: { id: string }) {
    const book = useEconomy().ledger.books.find(candidate => candidate.id === id);
    return book && <Board book={book} />;
}
