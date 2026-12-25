import { EXTENT } from '@urbarium/grid';

import { blocksOf, request } from '../download.ts';

import type { Net } from '../download.ts';
import type { Point } from './area.ts';
import type { Bounds } from '@urbarium/grid';

const WFS = 'https://www.wfs.nrw.de/wfs/wfs_nw_inspire-denkmal';
const TYPES = ['Archaeological_Point', 'Archaeological_Surface', 'Cultural_Point', 'Cultural_Surface'] as const;
const BLOCK = 10_000;
/** Below this the service is broken, not the block too full. */
const SMALLEST = 500;

export interface LandMonument extends Point {
    /** Municipality and number in its list, for example DE_5954036_b2. Point and outline share it. */
    id: string;
    name: string;
}

const urlFor = (type: string, { west, south, east, north }: Bounds) =>
    `${WFS}?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=ps:ProtectedSites_${type}` +
    `&SRSNAME=urn:ogc:def:crs:EPSG::25832&BBOX=${west},${south},${east},${north},urn:ogc:def:crs:EPSG::25832`;

const NUMBER = /<ps:nummer>([^<]+)</;

const decode = (text: string) =>
    text
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&apos;', "'")
        .replaceAll('&amp;', '&')
        .trim();

/** Middle of the corners of the first outline, or the point itself. */
function middleOf(member: string): Point | undefined {
    const numbers = /<gml:pos(?:List)?\b[^>]*>([^<]+)</.exec(member)?.[1]?.trim().split(/\s+/).map(Number) ?? [];
    const easts = numbers.filter((_, index) => index % 2 === 0);
    const norths = numbers.filter((_, index) => index % 2 === 1);
    if (norths.length === 0 || numbers.some(Number.isNaN)) return undefined;
    const middle = (values: number[]) => Math.round((Math.min(...values) + Math.max(...values)) / 2);
    return { east: middle(easts), north: middle(norths) };
}

export function readMonuments(xml: string): LandMonument[] {
    return xml
        .split(/<(?:wfs|gml):(?:member|featureMember)\b[^>]*>/)
        .slice(1)
        .flatMap(member => {
            const id = NUMBER.exec(member)?.[1];
            const name = /<ps:sitename>([^<]+)</.exec(member)?.[1];
            const point = middleOf(member);
            return id === undefined || name === undefined || point === undefined
                ? []
                : [{ id, name: decode(name), ...point }];
        });
}

async function fetchBlock(type: string, block: Bounds, net: Net): Promise<LandMonument[]> {
    const xml = Buffer.from(await request(urlFor(type, block), net)).toString('utf8');
    if (!xml.includes('FeatureCollection')) throw new Error(`Der Landesdienst meldet: ${xml.slice(0, 600)}`);
    const count = (name: string) => Number(new RegExp(`\\b${name}="(\\d+)"`).exec(xml)?.[1] ?? 0);
    const returned = count('numberReturned');
    if (count('numberMatched') > returned) {
        const half = (block.east - block.west) / 2;
        if (half < SMALLEST) throw new Error(`Der Landesdienst gibt nur ${returned} Denkmäler je Anfrage heraus`);
        const parts: LandMonument[] = [];
        for (const part of blocksOf(block, half)) parts.push(...(await fetchBlock(type, part, net)));
        return parts;
    }
    // Single monuments have no name. Without any number the format has changed.
    if (returned > 0 && !NUMBER.test(xml)) {
        throw new Error(`Die Antwort des Landesdienstes sieht anders aus als erwartet: ${xml.slice(0, 1500)}`);
    }
    return readMonuments(xml);
}

export async function fetchLand(net: Net, onProgress: (done: number, all: number) => void): Promise<LandMonument[]> {
    const found = new Map<string, LandMonument>();
    const jobs = TYPES.flatMap(type => blocksOf(EXTENT, BLOCK).map(block => ({ type, block })));
    for (const [index, { type, block }] of jobs.entries()) {
        for (const monument of await fetchBlock(type, block, net)) {
            if (!found.has(monument.id)) found.set(monument.id, monument);
        }
        onProgress(index + 1, jobs.length);
    }
    return [...found.values()];
}
