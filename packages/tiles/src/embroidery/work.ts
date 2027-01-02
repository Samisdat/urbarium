import { CRAFTS } from './crafts.ts';
import { FIELDWORK } from './fieldwork.ts';
import { HOUSEWORK } from './housework.ts';

/** About 130 × 120 each. */
export const WORK = { ...FIELDWORK, ...HOUSEWORK, ...CRAFTS } as const;
export type Work = keyof typeof WORK;
