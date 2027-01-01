import { cornersOf, isBox, isLine, stripAt, thingAt, yardAt } from '@urbarium/scene';

import { cornersOfStrip, idOf, siblingsOf, stripOf } from './field.ts';
import { landAt } from './land.ts';

import type { Selection } from '../map/InfoCard.tsx';
import type { AlmanacEntry } from '@urbarium/data';
import type { Hit, Line, Part, Position, Scene, Thing, ThingKind } from '@urbarium/scene';

/** One of it, and many of it. */
const NAMES: Record<ThingKind, readonly [one: string, many: string]> = {
    langhaus: ['Langhaus', 'Langhäuser'],
    turm: ['Kirchturm', 'Kirchtürme'],
    apsis: ['Apsis', 'Apsiden'],
    wohnstallhaus: ['Wohnstallhaus', 'Wohnstallhäuser'],
    pfarrhaus: ['Pfarrhaus', 'Pfarrhäuser'],
    herrenhaus: ['Herrenhaus', 'Herrenhäuser'],
    scheune: ['Scheune', 'Scheunen'],
    stall: ['Stall', 'Ställe'],
    speicher: ['Speicher', 'Speicher'],
    steinspeicher: ['Steinspeicher', 'Steinspeicher'],
    schuppen: ['Schuppen', 'Schuppen'],
    muehle: ['Mühle', 'Mühlen'],
    schmiede: ['Schmiede', 'Schmieden'],
    hofplatz: ['Hofplatz', 'Hofplätze'],
    kirchhof: ['Kirchhof', 'Kirchhöfe'],
    brunnen: ['Brunnen', 'Brunnen'],
    misthaufen: ['Misthaufen', 'Misthaufen'],
    backofen: ['Backofen', 'Backöfen'],
    bienenstand: ['Bienenstand', 'Bienenstände'],
    karren: ['Karren', 'Karren'],
    holzstapel: ['Holzstapel', 'Holzstapel'],
    garbenhaufen: ['Garbenhaufen', 'Garbenhaufen'],
    huhn: ['Huhn', 'Hühner'],
    gans: ['Gans', 'Gänse'],
    rind: ['Rind', 'Rinder'],
    pferd: ['Pferd', 'Pferde'],
    schwein: ['Schwein', 'Schweine'],
    ferkel: ['Ferkel', 'Ferkel'],
    schaf: ['Schaf', 'Schafe'],
    kalkhaufen: ['Kalkhaufen', 'Kalkhaufen'],
    schlackenhaufen: ['Schlackenhaufen', 'Schlackenhaufen'],
    hirte: ['Hirte', 'Hirten'],
    garten: ['Garten', 'Gärten'],
    graben: ['Graben', 'Gräben'],
    bruecke: ['Brücke', 'Brücken'],
    furt: ['Furt', 'Furten'],
    wehr: ['Wehr', 'Wehre'],
    zaun: ['Zaun', 'Zäune'],
    mauer: ['Mauer', 'Mauern'],
    weg: ['Weg', 'Wege'],
    zugang: ['Zugang', 'Zugänge'],
    bach: ['Bach', 'Bäche'],
    fluss: ['Fluss', 'Flüsse'],
    muehlgraben: ['Mühlgraben', 'Mühlgräben'],
    muehlrad: ['Mühlrad', 'Mühlräder'],
    steinbruch: ['Steinbruch', 'Steinbrüche'],
    kalkofen: ['Kalkofen', 'Kalköfen'],
    meiler: ['Kohlenmeiler', 'Kohlenmeiler'],
    koehlerhuette: ['Hütte des Köhlers', 'Hütten der Köhler'],
    holzkohle: ['Holzkohle', 'Haufen Holzkohle'],
    koehler: ['Köhler', 'Köhler'],
    baum: ['Baum', 'Bäume'],
    obstbaum: ['Obstbaum', 'Obstbäume'],
    strauch: ['Strauch', 'Sträucher'],
    grab: ['Grab', 'Gräber'],
};

/** "6 Hühner", "Scheune", or its own name. */
export const nameOfThings = ({ kind, name }: Thing, count = 1): string =>
    count > 1 ? `${count} ${NAMES[kind][1]}` : (name ?? NAMES[kind][0]);

/** Animals, trees and fences are told as one, a house stands for itself. */
const ALONE = new Set<ThingKind>([
    'bach',
    'fluss',
    'weg',
    'furt',
    'bruecke',
    'wehr',
    'muehlgraben',
    'hirte',
    'koehler',
]);
export const sameAs = ({ things }: Part, thing: Thing): Thing[] =>
    ALONE.has(thing.kind) || isBig(thing) ? [thing] : things.filter(({ kind }) => kind === thing.kind);
const isBig = (thing: Thing) => isBox(thing) && thing.ridge !== undefined;

export const idOfThing = ({ part, thing }: Hit): string => `${part.id}/${thing.id}`;

export function hitOf({ parts }: Pick<Scene, 'parts'>, id: string): Hit | undefined {
    const [partId, thingId] = id.split('/');
    const part = parts.find(candidate => candidate.id === partId);
    const thing = part?.things.find(candidate => candidate.id === thingId);
    return part && thing && { part, thing };
}

export const entryFor = (almanac: readonly AlmanacEntry[], { kind }: Thing): AlmanacEntry | undefined =>
    almanac.find(({ kinds }) => kinds.includes(kind));

/** What a part consists of, each kind once. */
export function contentsOf(part: Part): { thing: Thing; label: string }[] {
    const seen = new Set<Thing>();
    return part.things.flatMap(thing => {
        if (seen.has(thing) || thing.kind === 'hofplatz' || thing.kind === 'zugang') return [];
        const same = sameAs(part, thing);
        for (const other of same) seen.add(other);
        return [{ thing, label: nameOfThings(thing, same.length) }];
    });
}

const metres = (value: number) => value.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const ROOFS = { stroh: 'Stroh', schindel: 'Schindeln', schiefer: 'Schiefer' } as const;
const WALLS = { lehm: 'Fachwerk mit Lehm', holz: 'Holz', stein: 'Stein' } as const;

/** Size and material in words, for everything with a roof. */
export function buildOf(thing: Thing): string | undefined {
    if (!isBox(thing) || thing.ridge === undefined) return undefined;
    const [length, width] = thing.size;
    const wall = thing.wall && `Wände aus ${WALLS[thing.wall]}`;
    const roof = thing.roof && `Dach aus ${ROOFS[thing.roof]}`;
    return [`${metres(length)} × ${metres(width)} m, First ${metres(thing.ridge)} m hoch`, wall, roof]
        .filter(Boolean)
        .join('. ');
}

/** Pixels that a finger needs, and metres beyond which it surely means something else. */
const FINGER = 14;
const FARTHEST = 5;

/** What somebody chose who taps a spot in a view of the village. */
export function selectionAt(scene: Scene, spot: Position, metresPerPixel: number): Selection | undefined {
    const hit = thingAt(scene.parts, spot, Math.min(FARTHEST, FINGER * metresPerPixel));
    if (hit !== undefined && hit.thing.kind !== 'hofplatz') return { kind: 'thing', id: idOfThing(hit) };
    const yard = hit?.part ?? yardAt(scene.parts, spot);
    if (yard !== undefined) return { kind: 'part', id: yard.id };
    const strip = stripAt(scene.furlongs, spot);
    if (strip !== undefined) return { kind: 'field', id: idOf(strip) };
    const land = landAt(scene, spot);
    return land === undefined ? undefined : { kind: 'land', id: land };
}

/** Left side there, right side back. */
function bandOf({ line, width }: Line): Position[] {
    const sides = line.map(([x, y], index): [Position, Position] => {
        const [ax, ay] = line[index - 1] ?? [x, y];
        const [bx, by] = line[index + 1] ?? [x, y];
        const length = Math.hypot(bx - ax, by - ay) || 1;
        const reach = width / 2 + 0.6;
        const [nx, ny] = [((ay - by) / length) * reach, ((bx - ax) / length) * reach];
        return [
            [x + nx, y + ny],
            [x - nx, y - ny],
        ];
    });
    return [...sides.map(([left]) => left), ...sides.map(([, right]) => right).toReversed()];
}

const CIRCLE = 16;
function ringOf(thing: Thing): Position[] {
    if (isLine(thing)) return bandOf(thing);
    if (isBox(thing)) return cornersOf({ ...thing, size: [thing.size[0] + 0.6, thing.size[1] + 0.6] });
    return Array.from({ length: CIRCLE }, (_, index) => {
        const turn = (index / CIRCLE) * 2 * Math.PI;
        const reach = thing.radius + 0.5;
        return [thing.at[0] + reach * Math.cos(turn), thing.at[1] + reach * Math.sin(turn)];
    });
}

/** The tightest edge around everything that belongs to a farm, without the ways to it. */
function yardOf({ things }: Part): Position[] {
    const spots = things
        .filter(({ kind }) => kind !== 'zugang' && kind !== 'muehlgraben')
        .flatMap(ringOf)
        .toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
    return [...halfAround(spots), ...halfAround(spots.toReversed())];
}

/** One side of the edge, always turning left. */
function halfAround(spots: readonly Position[]): Position[] {
    const edge: Position[] = [];
    for (const spot of spots) {
        while (edge.length > 1 && !turnsLeft(edge.at(-2), edge.at(-1), spot)) edge.pop();
        edge.push(spot);
    }
    return edge.slice(0, -1);
}

const turnsLeft = ([ax, ay]: Position = [0, 0], [bx, by]: Position = [0, 0], [cx, cy]: Position) =>
    (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) > 0;

/** The edges to draw around what is chosen. The first is the thing itself, the others belong to it. */
export function ringsOf(scene: Scene, selected: Selection | undefined): Position[][] {
    if (selected?.kind === 'field') {
        const strip = stripOf(scene, selected.id);
        return strip === undefined ? [] : [strip, ...siblingsOf(scene, strip)].map(cornersOfStrip);
    }
    if (selected?.kind === 'land') return scene.grounds.find(({ id }) => id === selected.id)?.rings ?? [];
    if (selected?.kind === 'part') {
        const part = scene.parts.find(({ id }) => id === selected.id);
        return part === undefined ? [] : [yardOf(part)];
    }
    const hit = selected?.kind === 'thing' ? hitOf(scene, selected.id) : undefined;
    if (hit === undefined) return [];
    return [hit.thing, ...sameAs(hit.part, hit.thing).filter(other => other !== hit.thing)].map(ringOf);
}
