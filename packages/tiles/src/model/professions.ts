import { readModel, SETTLEMENTS } from './square.ts';

import type { Settlement, Sheet } from './square.ts';

/** Rates are given per this many people. */
const PER = 10_000;
/** Rates of houses of an order do not grow with the people around them, so they are set against this many. */
const AROUND_HOUSE = 1000;

interface Profession {
    name: string;
    group: string;
    rates: Record<Settlement, number>;
    /** Share of those who lived mainly from it. */
    main: { country: number; small: number; large: number };
    /** Factors for the lower and the upper end of the estimate. */
    low: number;
    high: number;
    spread?: string;
    visibility: string;
}

interface Spread {
    name: string;
    per: 'Einwohner' | 'Kloster';
    other: number;
    landscapes: Record<string, number>;
    tiles: Record<string, number>;
}

export interface Estimate {
    name: string;
    group: string;
    /** People in the whole square, with the lower and the upper end. */
    total: number;
    range: [from: number, to: number];
    main: number;
    /** People on each sheet, in the order of the sheets. */
    sheets: { all: number; main: number }[];
}

function weightOf(spread: Spread | undefined, sheet: Sheet, settlement: Settlement): number {
    if (spread === undefined) return 1;
    const weight = spread.tiles[sheet.id] ?? spread.landscapes[sheet.landscape] ?? spread.other;
    if (spread.per === 'Einwohner') return weight;
    return settlement === 'country' ? (weight * AROUND_HOUSE) / sheet.residents.country : 1;
}

const mainShare = ({ main }: Profession, settlement: Settlement) =>
    settlement === 'medium' || settlement === 'cologne' ? main.large : main[settlement];

function estimate(profession: Profession, spread: Spread | undefined, sheets: readonly Sheet[]): Estimate {
    const result = sheets.map(() => ({ all: 0, main: 0 }));
    for (const settlement of SETTLEMENTS) {
        const people = sheets.reduce((sum, sheet) => sum + sheet.residents[settlement], 0);
        const weighted = sheets.map(sheet => sheet.residents[settlement] * weightOf(spread, sheet, settlement));
        const sum = weighted.reduce((total, value) => total + value, 0);
        if (sum === 0) continue;
        // The spread only moves people around, the rate for the whole square stays.
        const count = (people * profession.rates[settlement]) / PER;
        for (const [index, value] of weighted.entries()) {
            const entry = result[index];
            if (entry === undefined) continue;
            entry.all += (count * value) / sum;
            entry.main += ((count * value) / sum) * mainShare(profession, settlement);
        }
    }
    const total = result.reduce((sum, { all }) => sum + all, 0);
    return {
        name: profession.name,
        group: profession.group,
        total,
        range: [total * profession.low, total * profession.high],
        main: result.reduce((sum, { main }) => sum + main, 0),
        sheets: result,
    };
}

/** How many people followed each profession in the target square and on each of its sheets. */
export function estimateProfessions(sheets: readonly Sheet[]): Estimate[] {
    const spreads = new Map(
        readModel<{ spreads: Spread[] }>('verteilung').spreads.map(spread => [spread.name, spread])
    );
    return readModel<{ professions: Profession[] }>('berufe').professions.map(profession => {
        const spread = profession.spread === undefined ? undefined : spreads.get(profession.spread);
        if (profession.spread !== undefined && spread === undefined) {
            throw new Error(`Unbekannte Verteilung ${profession.spread}`);
        }
        return estimate(profession, spread, sheets);
    });
}
