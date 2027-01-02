import { resolve } from 'node:path';

import { loadScene, settlementIds } from '@urbarium/scene/load';

const DATA = resolve(process.cwd(), '../../data');

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => settlementIds(DATA).map(id => ({ file: `${id}.json` }));

/** Written once at build time. The page fetches a village when somebody opens a view that needs it. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
    const { file } = await params;
    return Response.json(loadScene(DATA, file.replace(/\.json$/, '')));
}
