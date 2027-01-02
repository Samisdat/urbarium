import { List } from '../scene/List.ts';
import { amountOf } from './amounts.ts';
import { useEconomy } from './useEconomy.ts';

import type { NodeId } from './book.ts';

/** Says in words what the arrows say, for everybody who cannot see them (ADR 0013). */
export function EconomyPanel() {
    const { ledger, harvest, openBook } = useEconomy();
    const { nodes, streams, village, books } = ledger;
    const nameOf = (id: NodeId) => nodes.find(node => node.id === id)?.name ?? id;
    const shown = streams.filter(({ amount }) => amount[harvest] > 0.005);
    return (
        <>
            <h2>Wirtschaft</h2>
            <p>
                Was ein Jahr lang erarbeitet und verbraucht wird, und wer davon etwas bekommt. Der Weg führt von der
                Region über das Dorf zum einzelnen Haus. Unter „Buch“ stehen alle Zahlen in einer Tabelle.
            </p>
            <p>
                Das ist ein Modell, keine Überlieferung. Ernte, Saat, Zehnt und Verbrauch sind gerechnet, Vieh, Geld,
                Arbeitstage und Löhne angenommen. Die Gründe stehen in jedem Hofblatt.
            </p>
            <h2>Haushalte</h2>
            <List>
                {books.map(({ id, name, rank, craft }) => (
                    <li key={id}>
                        <button
                            onClick={() => openBook(id)}
                            type="button"
                        >
                            {name}
                        </button>
                        <small>{craft ? `${rank}, ${craft}` : rank}</small>
                    </li>
                ))}
            </List>
            <h2>Was in {village} fließt</h2>
            <List>
                {shown.map(({ from, to, good, what, amount }) => (
                    <li key={`${from} ${to} ${what}`}>
                        {nameOf(from)} → {nameOf(to)}: {amountOf(good, amount[harvest])}
                        <small>{what}</small>
                    </li>
                ))}
            </List>
            <p>
                Abgaben mussten die Bauern meist selbst abliefern, der Zehnt wurde auf dem Feld geholt. Diese Wege sind
                noch nicht gerechnet.
            </p>
        </>
    );
}
