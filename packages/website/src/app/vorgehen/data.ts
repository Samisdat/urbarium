import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';

const DATA = resolve(process.cwd(), '../../data');

/** The articles and the sources they name, read once at build time. */
export function readMethods() {
    const { methods, sources, errors } = loadDataset(DATA);
    if (errors.length > 0) throw new Error(errors.join('\n'));
    return { methods, sources };
}
