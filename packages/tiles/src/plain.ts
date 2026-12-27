/** The plain is low and level. Both numbers are assumptions that set the lowland at the Rhine apart from the hills. */
const LOW = 70;
const LEVEL = 15;

/** The highest value within `reach` cells of each cell, along the rows or, with a step of a whole row, the columns. */
function highestAlong(values: Float32Array, columns: number, reach: number, isUpright: boolean): Float32Array {
    const rows = values.length / columns;
    const [lines, length] = isUpright ? [columns, rows] : [rows, columns];
    const [nextLine, step] = isUpright ? [1, columns] : [columns, 1];
    const result = new Float32Array(values.length);
    for (let line = 0; line < lines; line++) {
        for (let position = 0; position < length; position++) {
            let highest = -Infinity;
            const last = Math.min(length - 1, position + reach);
            for (let other = Math.max(0, position - reach); other <= last; other++) {
                highest = Math.max(highest, values[line * nextLine + other * step] ?? -Infinity);
            }
            result[line * nextLine + position * step] = highest;
        }
    }
    return result;
}

const highestAround = (values: Float32Array, columns: number, reach: number) =>
    highestAlong(highestAlong(values, columns, reach, false), columns, reach, true);

/** Whether a cell lies in the plain: below 70 m, and with less than 15 m between high and low around it. */
export function plainCells(heights: readonly number[], columns: number, reach: number): boolean[] {
    const up = highestAround(Float32Array.from(heights), columns, reach);
    const down = highestAround(
        Float32Array.from(heights, height => -height),
        columns,
        reach
    );
    return heights.map((height, index) => height < LOW && (up[index] ?? 0) + (down[index] ?? 0) < LEVEL);
}
