import { styled } from '@linaria/react';
import { cornersOf, furrowAt, GROUNDS, isBox, isLine, isRound, stripsOf, TRIFLES, turner } from '@urbarium/scene';

import { toWorld } from '../map/camera.ts';
import { overlay } from '../map/overlay.ts';
import { labelsOf, namesWithRoom } from './labels.ts';

import type { Camera } from '../map/camera.ts';
import type { Box, Furlong, Position, Scene, Thing, ThingKind } from '@urbarium/scene';

/** The kind of line says how certain a thing is. Colour only helps (step 19). */
export const PlanDrawing = styled.svg`
    .belegt {
        stroke: var(--text-default);
        stroke-width: 4;
    }

    .erschlossen {
        stroke: var(--ink-madder);
        stroke-width: 2.5;
        stroke-dasharray: 14 6;
    }

    .ergaenzt {
        stroke: var(--ink-lapis);
        stroke-width: 1.8;
        stroke-dasharray: 5 4;
    }

    .building {
        fill: color-mix(in oklab, var(--yarn-gilt) 34%, transparent);
    }

    .water {
        fill: color-mix(in oklab, var(--yarn-lapis) 22%, transparent);
        stroke: color-mix(in oklab, var(--yarn-lapis) 22%, transparent);
    }

    text {
        fill: var(--text-default);
        stroke: var(--surface-card);
        stroke-width: 5px;
        paint-order: stroke;
        font:
            700 15px Almendra,
            Georgia,
            serif;
        text-anchor: middle;
    }

    .post {
        fill: var(--ink-lapis);
    }

    .balk {
        fill: none;
        stroke: var(--ink-lapis);
        stroke-width: 0.6;
    }

    .grid {
        stroke: var(--text-default);
        stroke-width: 1;
    }

    text.small {
        font-weight: 400;
        font-size: 13px;
    }
`;

const HIDDEN = new Set<ThingKind>([...TRIFLES, ...GROUNDS, 'baum', 'obstbaum', 'strauch', 'grab']);
const HOMES = new Set<ThingKind>(['wohnstallhaus', 'pfarrhaus', 'herrenhaus']);
const WATER = new Set<ThingKind>(['bach', 'fluss', 'graben', 'muehlgraben']);
const FLAT = new Set<ThingKind>(['garten', 'furt', 'bruecke', 'wehr', 'steinbruch']);
/** Metres between two posts. */
const BAY = 3.4;
const GRID = 50;

type Project = (position: Position) => { x: number; y: number };
const pathOf = (points: readonly Position[], project: Project, isClosed: boolean) =>
    `M${points
        .map(project)
        .map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`)
        .join('L')}${isClosed ? 'Z' : ''}`;

/** Two rows of posts carry the roof of a house. */
function postsOf({ at, angle, size: [length, width] }: Box): Position[] {
    const count = Math.max(2, Math.round(length / BAY));
    const turn = (angle * Math.PI) / 180;
    return Array.from({ length: (count + 1) * 2 }, (_, index) => {
        const u = -length / 2 + (length * Math.floor(index / 2)) / count;
        const v = (index % 2 === 0 ? -1 : 1) * width * 0.24;
        return [at[0] + u * Math.cos(turn) - v * Math.sin(turn), at[1] + u * Math.sin(turn) + v * Math.cos(turn)];
    });
}

function Shape({ thing, project, scale }: { thing: Thing; project: Project; scale: number }) {
    const { kind, origin } = thing;
    if (isLine(thing)) {
        const d = pathOf(thing.line, project, false);
        const isWater = WATER.has(kind);
        return (
            <>
                {isWater && (
                    <path
                        className="water"
                        d={d}
                        fill="none"
                        strokeWidth={thing.width * scale}
                        style={{ fill: 'none' }}
                    />
                )}
                <path
                    className={origin}
                    d={d}
                    fill="none"
                />
            </>
        );
    }
    if (isRound(thing)) {
        const { x, y } = project(thing.at);
        return (
            <circle
                className={`${origin} building`}
                cx={x}
                cy={y}
                r={thing.radius * scale}
            />
        );
    }
    if (!isBox(thing)) return null;
    return (
        <>
            <path
                className={FLAT.has(kind) ? origin : `${origin} building`}
                d={pathOf(cornersOf(thing), project, true)}
                fill="none"
            />
            {HOMES.has(kind) &&
                scale > 1.2 &&
                postsOf(thing).map(post => {
                    const { x, y } = project(post);
                    return (
                        <circle
                            key={post.join()}
                            className="post"
                            cx={x}
                            cy={y}
                            r={Math.min(3, 0.4 * scale)}
                        />
                    );
                })}
        </>
    );
}

/** Crosses every 50 m, so a spot can be read off. */
function Crosses({ scene: { bounds }, project }: { scene: Scene; project: Project }) {
    const steps = (from: number, to: number) =>
        Array.from(
            { length: Math.floor((to - from) / GRID) + 1 },
            (_, index) => Math.ceil(from / GRID) * GRID + index * GRID
        );
    const d = steps(bounds.west, bounds.east)
        .flatMap(east =>
            steps(bounds.south, bounds.north).map(north => {
                const { x, y } = project([east, north]);
                return `M${x - 5} ${y}h10M${x} ${y - 5}v10`;
            })
        )
        .join('');
    return (
        <path
            className="grid"
            d={d}
        />
    );
}

/** The boundaries between the strips of a bundle. */
function balksOf(furlong: Furlong): [Position, Position][] {
    const { from, width } = stripsOf(furlong);
    const back = turner(-furlong.angle);
    return Array.from({ length: furlong.strips - 1 }, (_, index) => from + (index + 1) * width).flatMap(v => {
        const furrow = furrowAt(furlong, v);
        return furrow === undefined ? [] : [[back([furrow[0], v]), back([furrow[1], v])]];
    });
}

/** The three fields of the village, strip by strip. All of it is assumed. */
function Fields({ furlongs, project }: { furlongs: readonly Furlong[]; project: Project }) {
    return furlongs
        .filter(({ owners }) => owners !== undefined)
        .map(furlong => (
            <g key={furlong.id}>
                <path
                    className="balk"
                    d={balksOf(furlong)
                        .map(line => pathOf(line, project, false))
                        .join('')}
                />
                <path
                    className="ergaenzt"
                    d={pathOf(furlong.corners, project, true)}
                    fill="none"
                />
            </g>
        ));
}

const CERTAINTY = { ergaenzt: 0, erschlossen: 1, belegt: 2 } as const;

/** A plan like in the report of an excavation, drawn from the same things as the aerial view. */
export function PlanLayer({ camera, scene }: { camera: Camera; scene: Scene }) {
    const project: Project = ([east, north]) => {
        const { x, y } = toWorld(east, north);
        return { x: x * camera.scale + camera.x, y: y * camera.scale + camera.y };
    };
    // What is certain lies on top.
    const things = scene.parts
        .flatMap(({ id, things: all }) => all.map(thing => ({ key: `${id}/${thing.id}`, thing })))
        .filter(({ thing }) => !HIDDEN.has(thing.kind))
        .toSorted((a, b) => CERTAINTY[a.thing.origin] - CERTAINTY[b.thing.origin]);
    // Herds are no more in the plan than other trifles.
    const standing = { ...scene, parts: scene.parts.filter(({ kind }) => kind !== 'herde') };
    const labels = labelsOf(standing).map(({ id, name, at: [east, north], reach }) => {
        const { x, y } = project([east, north - reach]);
        return { id, name, spot: { left: x, top: y + 17 } };
    });
    const hasRoom = namesWithRoom(labels, camera.scale < 1.4);
    return (
        <PlanDrawing
            aria-hidden="true"
            className={overlay}
        >
            {camera.scale > 0.6 && (
                <Crosses
                    project={project}
                    scene={scene}
                />
            )}
            <Fields
                furlongs={scene.furlongs}
                project={project}
            />
            {things.map(({ key, thing }) => (
                <Shape
                    key={key}
                    project={project}
                    scale={camera.scale}
                    thing={thing}
                />
            ))}
            {labels
                .filter((_, index) => hasRoom[index])
                .map(({ id, name, spot: { left, top } }) => (
                    <text
                        key={id}
                        data-part={id}
                        x={left}
                        y={top}
                    >
                        {name}
                    </text>
                ))}
        </PlanDrawing>
    );
}
