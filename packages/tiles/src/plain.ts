/** The plain is low and level. Both numbers are assumptions that set the lowland at the Rhine apart from the hills. */
const LOW = 70;
const LEVEL = 15;

/** The highest value within `reach` cells of each cell of a line. */
function highest(line: readonly number[], reach: number): number[] {
    return line.map((_, index) => Math.max(...line.slice(Math.max(0, index - reach), index + reach + 1)));
}

function highestAround(values: readonly number[], columns: number, reach: number): number[] {
    const rows = values.length / columns;
    const wide = Array.from({ length: rows }, (_, row) =>
        highest(values.slice(row * columns, (row + 1) * columns), reach)
    );
    const tall = Array.from({ length: columns }, (_, column) =>
        highest(
            wide.map(line => line[column] ?? 0),
            reach
        )
    );
    return values.map((_, index) => tall[index % columns]?.[Math.floor(index / columns)] ?? 0);
}

/** Whether a cell lies in the plain: below 70 m, and with less than 15 m between high and low around it. */
export function plainCells(heights: readonly number[], columns: number, reach: number): boolean[] {
    const high = highestAround(heights, columns, reach);
    const low = highestAround(
        heights.map(height => -height),
        columns,
        reach
    ).map(height => -height);
    return heights.map((height, index) => height < LOW && (high[index] ?? 0) - (low[index] ?? 0) < LEVEL);
}
