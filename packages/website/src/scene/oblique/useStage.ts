import { useEffect, useRef, useState } from 'react';

import { namesWithRoom } from '../labels.ts';
import { hashOf, lookFrom } from './address.ts';
import { openStage } from './stage.ts';

import type { Label } from '../labels.ts';
import type { Stage } from './stage.ts';
import type { Scene } from '@urbarium/scene';

/** Metres above the ground at which a name floats. */
const LIFT = 13;
/** From here on only church and manor keep their names. */
const FAR = 520;
const REST_MS = 250;
const AROUND = Array.from({ length: 8 }, (_, index) => (index * Math.PI) / 4);

/** Opens the village in a canvas, keeps the names in place and writes the position into the address. */
export function useStage(scene: Scene, labels: readonly Label[]) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const names = useRef<HTMLDivElement>(null);
    const stage = useRef<Stage>(null);
    const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

    useEffect(() => {
        const element = canvas.current;
        if (element === null) return undefined;
        let isGone = false;
        let opened: Stage | undefined;
        let writing = 0;
        const [east, north] = scene.centre;

        const spotOf = ({ at, reach, isWide }: Label, { project }: Stage) => {
            const [x, y] = [at[0] - east, at[1] - north];
            if (!isWide) return project(x, y, LIFT);
            const middle = project(x, y, 0);
            const edge = AROUND.map(turn => project(x + reach * Math.cos(turn), y + reach * Math.sin(turn), 0)?.top);
            return middle && { left: middle.left, top: Math.max(middle.top, ...edge.map(top => top ?? 0)) };
        };
        const placeNames = () => {
            if (opened === undefined) return;
            const spots = labels.map(label => ({ name: label.name, spot: opened && spotOf(label, opened) }));
            const hasRoom = namesWithRoom(spots, opened.look().distance > FAR);
            for (const [index, { spot }] of spots.entries()) {
                const tag = names.current?.children[index];
                if (!(tag instanceof HTMLElement)) continue;
                tag.hidden = !hasRoom[index];
                if (spot) tag.style.transform = `translate(${spot.left}px, ${spot.top}px) translateX(-50%)`;
            }
        };
        const onDraw = () => {
            placeNames();
            clearTimeout(writing);
            writing = window.setTimeout(() => {
                if (opened !== undefined && !isGone) {
                    history.replaceState(null, '', hashOf(opened.look(), scene.centre, element.clientHeight));
                }
            }, REST_MS);
        };
        const observer = new ResizeObserver(() => opened?.resize(element.clientWidth, element.clientHeight));

        openStage(element, scene, onDraw)
            .then(result => {
                if (isGone) {
                    result.dispose();
                    return;
                }
                opened = result;
                stage.current = result;
                result.resize(element.clientWidth, element.clientHeight);
                result.lookAt(lookFrom(location.hash, scene, element.clientHeight));
                observer.observe(element);
                setState('ready');
            })
            .catch((error: unknown) => {
                console.error(error);
                if (!isGone) setState('failed');
            });
        return () => {
            isGone = true;
            clearTimeout(writing);
            observer.disconnect();
            opened?.dispose();
            stage.current = null;
        };
    }, [labels, scene]);

    return { canvas, names, stage, state };
}
