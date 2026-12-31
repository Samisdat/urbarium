import { resolve } from 'node:path';

import { loadScene } from '@urbarium/scene/load';

export const dynamic = 'force-static';

/** Written once at build time. The page fetches it when somebody opens a view that needs it. */
export const GET = () => Response.json(loadScene(resolve(process.cwd(), '../../data'), 'duessel'));
