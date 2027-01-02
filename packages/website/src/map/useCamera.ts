import 'd3-transition';

import { select } from 'd3-selection';
import { zoom, zoomIdentity, zoomTransform } from 'd3-zoom';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { cameraAt, fromHash, middleOf, SCALE, toHash, WORLD } from './camera.ts';

import type { Camera, Size } from './camera.ts';
import type { ZoomBehavior } from 'd3-zoom';

const START = { east: 364_200, north: 5_680_480, scale: 0.24 } as const;
const MOVE_MS = 450;

const duration = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : MOVE_MS);
const sizeOf = (element: HTMLElement): Size => ({ width: element.clientWidth, height: element.clientHeight });
const toTransform = ({ x, y, scale }: Camera) => zoomIdentity.translate(x, y).scale(scale);

/** Keeps the size of the element and whether it is measured yet. */
function useSize(element: HTMLElement | null): Size | undefined {
    const [size, setSize] = useState<Size>();
    useEffect(() => {
        if (element === null) return undefined;
        const observer = new ResizeObserver(() => {
            setSize(sizeOf(element));
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [element]);
    return size;
}

export interface CameraOptions {
    /** Pixels per metre at the closest zoom. */
    most?: number;
    /** Changes where the map begins, for example because a view exists only in one village. */
    start?: (camera: Camera, size: Size) => Camera;
}
interface Aim {
    east: number;
    north: number;
    scale: number;
}
const NO_OPTIONS: CameraOptions = {};

/** Pan and zoom with d3-zoom. The camera is React state and is mirrored into the URL when the map comes to rest. */
export function useCamera(element: HTMLElement | null, { most = SCALE.max, start }: CameraOptions = NO_OPTIONS) {
    const size = useSize(element);
    const [camera, setCamera] = useState<Camera>();
    const behavior = useRef<ZoomBehavior<HTMLElement, unknown>>(null);
    const measured = size !== undefined;
    /** Where a movement under way will end. */
    const aim = useRef<Aim>(undefined);
    const oldSize = useRef<Size>(undefined);

    useEffect(() => {
        if (element === null || !measured) return undefined;

        const zoomer = zoom<HTMLElement, unknown>()
            .scaleExtent([SCALE.min, most])
            .translateExtent([
                [-WORLD.width / 4, -WORLD.height / 4],
                [WORLD.width * 1.25, WORLD.height * 1.25],
            ])
            .extent(() => [
                [0, 0],
                [element.clientWidth, element.clientHeight],
            ])
            .clickDistance(6)
            .on('zoom', ({ transform }) => setCamera({ x: transform.x, y: transform.y, scale: transform.k }))
            .on('end', ({ transform }) => {
                aim.current = undefined;
                const hash = toHash({ x: transform.x, y: transform.y, scale: transform.k }, sizeOf(element));
                history.replaceState(null, '', hash);
            });
        behavior.current = zoomer;

        const selection = select(element);
        selection.call(zoomer);
        const asked =
            fromHash(location.hash, sizeOf(element), most) ??
            cameraAt(START.east, START.north, START.scale, sizeOf(element));
        zoomer.transform(selection, toTransform(start?.(asked, sizeOf(element)) ?? asked));
        return () => {
            selection.interrupt().on('.zoom', null);
        };
    }, [element, measured, most, start]);

    const animate = useCallback(
        (move: (zoomer: ZoomBehavior<HTMLElement, unknown>, target: ReturnType<typeof transitionOf>) => void) => {
            if (element !== null && behavior.current !== null) move(behavior.current, transitionOf(element));
        },
        [element]
    );

    // The card takes room from the map, but what was in the middle stays there.
    useEffect(() => {
        const before = oldSize.current;
        oldSize.current = size;
        const isSame = before?.width === size?.width && before?.height === size?.height;
        if (element === null || size === undefined || before === undefined || isSame) return;
        const goal = aim.current;
        const { x, y, k } = zoomTransform(element);
        const { east, north, scale } = goal ?? { ...middleOf({ x, y, scale: k }, before), scale: k };
        const next = toTransform(cameraAt(east, north, scale, size));
        if (goal === undefined) behavior.current?.transform(select(element), next);
        else behavior.current?.transform(transitionOf(element), next);
        aim.current = goal;
    }, [element, size]);

    const actions = useMemo(
        () => ({
            zoomBy: (factor: number) => animate((zoomer, target) => zoomer.scaleBy(target, factor)),
            panBy: (x: number, y: number) =>
                animate((zoomer, target) => {
                    const { x: left, y: top, k } = zoomTransformOf(element);
                    if (element !== null) {
                        const camera = { x: left - x, y: top - y, scale: k };
                        aim.current = { ...middleOf(camera, sizeOf(element)), scale: k };
                    }
                    zoomer.translateBy(target, -x / k, -y / k);
                }),
            showPoint: (east: number, north: number) =>
                animate((zoomer, target) => {
                    if (element === null) return;
                    const scale = Math.max(SCALE.place, zoomTransformOf(element).k);
                    aim.current = { east, north, scale };
                    zoomer.transform(target, toTransform(cameraAt(east, north, scale, sizeOf(element))));
                }),
        }),
        [animate, element]
    );

    return { camera, size, actions };
}

const transitionOf = (element: HTMLElement) => select(element).transition().duration(duration());
const zoomTransformOf = (element: HTMLElement | null) => (element === null ? zoomIdentity : zoomTransform(element));
