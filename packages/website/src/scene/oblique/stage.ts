import { roofsOf } from '@urbarium/scene';
import {
    Color,
    DirectionalLight,
    Fog,
    HemisphereLight,
    InstancedMesh,
    Mesh,
    PCFSoftShadowMap,
    PerspectiveCamera,
    Scene as World,
    Vector3,
    WebGLRenderer,
} from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';

import { emptyBatch } from './bag.ts';
import { build } from './build.ts';
import { heightsAt, loadPicture, makeLand } from './land.ts';
import { groundAt, marker } from './mark.ts';
import { meshesOf, plant } from './meshes.ts';

import type { Area, Heights } from './land.ts';
import type { TreeRow } from './meshes.ts';
import type { Position, Scene } from '@urbarium/scene';
import type { Material, Object3D } from 'three';

/** The land is twice as high as it is, so slopes show. Houses keep their size. Bastian approved it on 2026-12-29. */
const RAISE = 2;
const FIELD_OF_VIEW = 35;
export const TILT = { top: 0.002, oblique: 0.9, most: 1.02 } as const;
const DISTANCE = { min: 45, max: 780 } as const;
const HAZE = 0xc9d3d6;
/** Metres around the middle in which things throw shadows. */
const SHADOWS = 420;

export interface Look {
    /** Metres from the middle of the scene. */
    x: number;
    y: number;
    distance: number;
    tilt: number;
    turn: number;
}

export interface Stage {
    look: () => Look;
    lookAt: (look: Partial<Look>) => void;
    /** Pixels on the screen, or undefined if the spot lies behind the camera. */
    project: (x: number, y: number, lift: number) => { left: number; top: number } | undefined;
    /** What lies under a pixel, on the ground of the scene, and the metres that a pixel covers there. Undefined in the sky. */
    pick: (left: number, top: number) => [spot: Position, metresPerPixel: number] | undefined;
    /** Draws an edge around pieces of ground, the first one strongest, `lift` metres above the ground. */
    mark: (rings: readonly Position[][], lift?: number) => void;
    resize: (width: number, height: number) => void;
    dispose: () => void;
}

const json = async <T>(address: string): Promise<T> => {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`${address}: ${response.status}`);
    return (await response.json()) as T;
};

const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value));

function addLight(world: World, isTouch: boolean) {
    world.add(new HemisphereLight(0xdfe8f5, 0x8a8462, 1.7));
    const sun = new DirectionalLight(0xfff0d8, 2.7);
    // A morning in August, like in the aerial view: from the south-east.
    sun.position.set(0.36, 0.76, 0.53).multiplyScalar(900);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(isTouch ? 2048 : 4096);
    const { camera } = sun.shadow;
    camera.left = camera.bottom = -SHADOWS;
    camera.right = camera.top = SHADOWS;
    camera.near = 100;
    camera.far = 1800;
    sun.shadow.normalBias = 0.25;
    world.add(sun);
}

function makeWorld(objects: readonly Object3D[]): World {
    const world = new World();
    world.background = new Color(HAZE);
    world.fog = new Fog(HAZE, 700, 1500);
    world.add(...objects);
    return world;
}

function makeRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
    const renderer = new WebGLRenderer({ canvas, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    // Nothing moves here except the viewer, so the shadows are drawn once.
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    return renderer;
}

function makeControls(camera: PerspectiveCamera, canvas: HTMLCanvasElement): MapControls {
    const controls = new MapControls(camera, canvas);
    controls.minDistance = DISTANCE.min;
    controls.maxDistance = DISTANCE.max;
    controls.maxPolarAngle = TILT.most;
    controls.zoomToCursor = true;
    controls.enableDamping = false;
    return controls;
}

function free(world: World) {
    world.traverse((object: Object3D) => {
        if (!(object instanceof Mesh)) return;
        if (object instanceof InstancedMesh) object.dispose();
        object.geometry.dispose();
        const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
            if ('map' in material) (material.map as { dispose: () => void } | null)?.dispose();
            material.dispose();
        }
    });
}

/** Finds what lies under a pixel, houses included. */
function picker(scene: Scene, height: (x: number, y: number) => number, camera: PerspectiveCamera): Picker {
    const { centre, parts } = scene;
    const toScene = ([x, y]: Position): Position => [x + centre[0], y + centre[1]];
    const roofs = roofsOf(parts);
    const surface = (x: number, y: number) => height(x, y) + roofs(toScene([x, y]));
    return (left, top, { width, height: tall }) => {
        const spot = groundAt(camera, (left / width) * 2 - 1, 1 - (top / tall) * 2, surface);
        if (spot === undefined) return undefined;
        const away = camera.position.distanceTo(new Vector3(spot[0], height(...spot), -spot[1]));
        return [toScene(spot), (2 * away * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) / tall];
    };
}
type Picker = (left: number, top: number, size: { width: number; height: number }) => ReturnType<Stage['pick']>;

/** Loads everything and shows it. `onDraw` runs after every picture, so names can follow. */
export async function openStage(canvas: HTMLCanvasElement, scene: Scene, onDraw: () => void): Promise<Stage> {
    const folder = `/aerial/${scene.id}`;
    const renderer = makeRenderer(canvas);
    const isTouch = matchMedia('(pointer: coarse)').matches;
    const [heights, trees, ground, far] = await Promise.all([
        json<Heights>(`${folder}/heights.json`),
        json<TreeRow[]>(`${folder}/trees.json`),
        loadPicture(`${folder}/ground.webp`, renderer.capabilities.getMaxAnisotropy()),
        loadPicture(`${folder}/far.webp`, renderer.capabilities.getMaxAnisotropy()),
    ]);

    const { bounds, centre } = scene;
    const toPage = ([east, north]: Position): Position => [east - centre[0], north - centre[1]];
    const areaOf = ({ west, east, south, north }: typeof bounds): Area => ({
        left: west - centre[0],
        right: east - centre[0],
        bottom: south - centre[1],
        top: north - centre[1],
    });
    const height = heightsAt(heights, centre, RAISE);
    const lowest = heights.heights.reduce((least, value) => Math.min(least, value), Infinity) / 10;
    const near = areaOf(bounds);
    const land = { height, raise: RAISE, lowest };
    const batch = emptyBatch();
    build(scene, batch, height, toPage);
    plant(trees, batch, height, [near.left, near.bottom]);

    const world = makeWorld([
        makeLand({ ...land, area: near, step: 8, picture: ground }),
        makeLand({ ...land, area: areaOf(heights), step: 32, picture: far, hole: near }),
        meshesOf(batch),
    ]);
    addLight(world, isTouch);
    const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 2, 2600);
    const controls = makeControls(camera, canvas);

    const size = { width: 1, height: 1 };
    let request = 0;
    const draw = () => {
        request = 0;
        const { target } = controls;
        const [x, y] = [clamp(target.x, near.left, near.right), clamp(-target.z, near.bottom, near.top)];
        const step = new Vector3(x, height(x, y), -y).sub(target);
        target.add(step);
        camera.position.add(step);
        camera.lookAt(target);
        renderer.render(world, camera);
        onDraw();
    };
    const wake = () => {
        if (request === 0) request = requestAnimationFrame(draw);
    };
    controls.addEventListener('change', wake);

    const look = (): Look => ({
        x: controls.target.x,
        y: -controls.target.z,
        distance: camera.position.distanceTo(controls.target),
        tilt: controls.getPolarAngle(),
        turn: controls.getAzimuthalAngle(),
    });
    const markOn = marker(world, height);
    const pickOn = picker(scene, height, camera);
    return {
        look,
        pick: (left, top) => pickOn(left, top, size),
        mark: (rings, lift) => {
            markOn(rings, lift);
            wake();
        },
        lookAt: change => {
            const { x, y, distance, tilt, turn } = { ...look(), ...change };
            controls.target.set(x, height(x, y), -y);
            camera.position
                .setFromSphericalCoords(
                    clamp(distance, DISTANCE.min, DISTANCE.max),
                    clamp(tilt, TILT.top, TILT.most),
                    turn
                )
                .add(controls.target);
            controls.update();
            wake();
        },
        project: (x, y, lift) => {
            const point = new Vector3(x, height(x, y) + lift, -y).project(camera);
            if (point.z > 1) return undefined;
            return { left: ((point.x + 1) / 2) * size.width, top: ((1 - point.y) / 2) * size.height };
        },
        resize: (width, tall) => {
            size.width = width;
            size.height = tall;
            renderer.setSize(width, tall, false);
            camera.aspect = width / tall;
            camera.updateProjectionMatrix();
            wake();
        },
        dispose: () => {
            cancelAnimationFrame(request);
            controls.dispose();
            free(world);
            renderer.dispose();
        },
    };
}
