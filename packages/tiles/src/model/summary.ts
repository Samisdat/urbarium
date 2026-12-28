import { DATA_DIR, SOIL_FILE, SQUARE_FILE } from '../fingerprint.ts';
import { loadTerrain, SQUARE } from '../heights.ts';
import { findLandscapes, LANDSCAPES } from './landscapes.ts';
import { estimateProfessions } from './professions.ts';
import { loadSheets, residentsOf } from './square.ts';

export const PEOPLE_FILE = `${DATA_DIR}/estimates/people.json`;
export const LANDSCAPES_FILE = `${DATA_DIR}/estimates/landscapes.json`;

const toJson = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

/** Everything in data/estimates that follows from data/model, as the text of the files. */
export async function summarise(): Promise<{ people: string; landscapes: string }> {
    const sheets = loadSheets();
    const professions = estimateProfessions(sheets);
    const rows = await findLandscapes(await loadTerrain(SQUARE_FILE, SQUARE), SOIL_FILE);
    return {
        people: toJson({
            residents: Math.round(sheets.reduce((sum, sheet) => sum + residentsOf(sheet), 0)),
            sheets: Object.fromEntries(sheets.map(sheet => [sheet.id, Math.round(residentsOf(sheet))])),
            professions: Object.fromEntries(
                professions.map(({ name, total, range, main }) => [
                    name,
                    {
                        total: Math.round(total),
                        from: Math.round(range[0]),
                        to: Math.round(range[1]),
                        main: Math.round(main),
                    },
                ])
            ),
        }),
        landscapes: toJson({ names: LANDSCAPES, rows }),
    };
}
