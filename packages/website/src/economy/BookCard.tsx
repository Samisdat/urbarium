import { styled } from '@linaria/react';
import { PENCE } from '@urbarium/data/economy';

import { InfoCard } from '../map/InfoCard.tsx';
import { LinkButton, SourceList } from '../scene/cardParts.tsx';
import { fullName, isHead } from '../scene/residents.ts';
import { count, signed } from './amounts.ts';
import { freeDays, paidDays, restOf } from './book.ts';
import { DaysOfWork } from './DaysOfWork.tsx';
import { COLOURS, GOODS, Icon } from './Icon.tsx';
import { useEconomy } from './useEconomy.ts';

import type { CardWorld } from '../scene/cardParts.tsx';
import type { Book, Entry, Flow, Good } from './book.ts';

const Account = styled.section`
    padding: 0.6rem 0;
    border-top: 2px solid var(--yarn-iron-gall);

    > div {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 0.5rem;
    }

    h3 {
        margin: 0;
    }

    dl {
        margin: 0;
    }

    dd {
        margin: 0 0 0.35rem;
    }

    [data-short='true'] {
        color: var(--ink-vermilion);
    }
`;

const Bar = styled.span`
    display: flex;
    height: 14px;
    margin: 0.15rem 0;
    border-radius: 3px;
    overflow: hidden;

    i {
        border-right: 1.5px solid var(--surface-card);
    }
`;

/** Lighter from part to part, the words below are in the same order. */
const SHADES = [100, 78, 60, 46, 36, 28, 22, 18];

interface SideProps {
    title: string;
    good: Good;
    entries: readonly Entry[];
    /** The longer side fills the width. */
    most: number;
    unit: string;
    digits: number;
}

function Side({ title, good, entries, most, unit, digits }: SideProps) {
    return (
        <>
            <dt>{title}</dt>
            <dd>
                <Bar aria-hidden="true">
                    {entries.map(({ name, amount }, index) => (
                        <i
                            key={name}
                            style={{
                                width: `${(amount / most) * 100}%`,
                                background: `color-mix(in oklab, ${COLOURS[good]} ${SHADES[index] ?? 15}%, var(--surface-card))`,
                            }}
                        />
                    ))}
                </Bar>
                {entries.map(({ name, amount }) => `${name} ${count(amount, digits)}`).join(', ')} {unit}
            </dd>
        </>
    );
}

interface AccountOfProps {
    good: Good;
    flow: Flow;
    unit: string;
    digits?: number;
    /** What is left, in words, if it is not simply the difference. */
    rest?: string;
}

function AccountOf({ good, flow, unit, digits = 0, rest }: AccountOfProps) {
    const sums = [flow.in, flow.out].map(side => side.reduce((total, { amount }) => total + amount, 0));
    const shared = { good, unit, digits, most: Math.max(...sums, 0.01) };
    return (
        <Account>
            <div>
                <h3>
                    <Icon good={good} /> {GOODS[good]}
                </h3>
                <strong data-short={restOf(flow) < -0.05}>{rest ?? `${signed(restOf(flow), digits)} ${unit}`}</strong>
            </div>
            <dl>
                <Side
                    {...shared}
                    entries={flow.in}
                    title="Zugang"
                />
                <Side
                    {...shared}
                    entries={flow.out}
                    title="Abgang"
                />
            </dl>
        </Account>
    );
}

const inMarks = ({ in: got, out }: Flow): Flow => {
    const convert = (entries: readonly Entry[]) =>
        entries.map(({ name, amount }) => ({ name, amount: amount / PENCE }));
    return { in: convert(got), out: convert(out) };
};

function animalsOf({ animals: { pferd, rind, schwein, schaf } }: Book): string {
    const named = (number: number, one: string, many: string) =>
        number === 0 ? [] : [`${count(number)} ${number === 1 ? one : many}`];
    const list = [
        ...named(pferd, 'Pferd', 'Pferde'),
        // Half a cow means that one house in two has one.
        ...(rind > 0 && rind < 1 ? ['manchmal eine Kuh'] : named(rind, 'Rind', 'Rinder')),
        ...named(schwein, 'Schwein', 'Schweine'),
        ...named(schaf, 'Schaf', 'Schafe'),
    ];
    return list.length === 0 ? 'keine Tiere' : list.join(', ');
}

/** What the large posts consist of, for whoever wants to know. */
function PartsOf({ entries }: { entries: readonly Entry[] }) {
    return (
        <details>
            <summary>Arbeiten im Einzelnen, in Tagen</summary>
            <dl>
                {entries.map(
                    ({ name, parts }) =>
                        parts && (
                            <div key={name}>
                                <dt>{name}</dt>
                                <dd>{parts.map(part => `${part.name} ${count(part.amount)}`).join(', ')}</dd>
                            </div>
                        )
                )}
            </dl>
        </details>
    );
}

function Reasons({ book, sources }: { book: Book; sources: CardWorld['sources'] }) {
    const { ledger } = useEconomy();
    return (
        <details>
            <summary>Woher die Zahlen kommen</summary>
            <dl>
                <dt>Korn</dt>
                <dd>
                    Ernte, Saat, Zehnt und Verbrauch sind aus Acker, Menschen und Pferden gerechnet. Lieferungen und
                    Löhne sind angenommen.
                </dd>
                {[...(book.why ? [book.why] : []), ...(ledger.reasons[book.house] ?? [])].map(
                    ({ title, reason, sources: ids }) => (
                        <div key={title}>
                            <dt>{title}</dt>
                            <dd>
                                {reason}
                                <SourceList {...{ ids, sources }} />
                            </dd>
                        </div>
                    )
                )}
            </dl>
        </details>
    );
}

/** All hands and whoever is hired on one side, what they do on the other. */
function LabourOf({ book }: { book: Book }) {
    const { harvest } = useEconomy();
    const { work } = book;
    const hired = work.hired[harvest];
    const paid = paidDays(book, harvest);
    const free = freeDays(book, harvest);
    return (
        <AccountOf
            flow={{
                in: [
                    { name: 'Alle Hände zusammen', amount: work.all },
                    ...(work.service < 1 ? [] : [{ name: 'Dienste der Hufen', amount: work.service }]),
                    ...(hired < 1 ? [] : [{ name: 'Tagelöhner', amount: hired }]),
                ],
                out: [...work.days, ...(paid < 1 ? [] : [{ name: 'Lohnarbeit', amount: paid }])],
            }}
            good="arbeit"
            rest={free < 0 ? `${count(-free)} Tage fehlen` : `${count(free)} Tage frei`}
            unit="Tage"
        />
    );
}

/** Everything about one household: who lives there, and what comes and goes in its four accounts. */
export function BookCard({ id, world }: { id: string; world: CardWorld }) {
    const { ledger, harvest } = useEconomy();
    const { scene, attestedOnly, onOpen, onClose, sources } = world;
    const book = ledger.books.find(candidate => candidate.id === id);
    if (book === undefined) return null;
    const house = scene.households.find(candidate => candidate.id === id);
    const head = attestedOnly ? undefined : house?.residents.find(isHead);
    const { grain, herd, money } = book;
    const isSilver = money.in.some(({ amount }) => amount >= PENCE);
    return (
        <InfoCard
            name={book.name}
            onClose={onClose}
        >
            <p>
                {book.craft ? `${book.rank}, ${book.craft}. ` : `${book.rank}. `}
                {house !== undefined && head !== undefined && `${fullName({ person: head, house })}, erfunden. `}
                {book.people} Menschen, {animalsOf(book)}.
            </p>
            {!ledger.isOutline && (
                <p>
                    <LinkButton
                        onClick={() => onOpen({ kind: 'part', id })}
                        type="button"
                    >
                        Zum Haus und den Menschen
                    </LinkButton>
                </p>
            )}
            <AccountOf
                digits={2}
                flow={grain[harvest]}
                good="korn"
                unit="t"
            />
            {herd.in.length > 0 && (
                <AccountOf
                    flow={herd}
                    good="vieh"
                    unit="Tiere"
                />
            )}
            {money.in.length > 0 && (
                <AccountOf
                    digits={isSilver ? 1 : 0}
                    flow={isSilver ? inMarks(money) : money}
                    good="geld"
                    unit={isSilver ? 'Mark' : 'Pfennige'}
                />
            )}
            <LabourOf book={book} />
            <PartsOf entries={book.work.days} />
            {book.isCottage && (
                <DaysOfWork
                    key={harvest}
                    book={book}
                />
            )}
            <Reasons {...{ book, sources }} />
        </InfoCard>
    );
}
