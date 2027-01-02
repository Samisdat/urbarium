import { useEffect, useState } from 'react';

import type { Scene } from '@urbarium/scene';

const loaded = new Map<string, Promise<Scene>>();

async function fetchScene(id: string): Promise<Scene> {
    const response = await fetch(`/scenes/${id}.json`);
    if (!response.ok) throw new Error(`${response.status}`);
    // Written and checked by our own build.
    return (await response.json()) as Scene;
}

const sceneOf = (id: string) => {
    const scene = loaded.get(id) ?? fetchScene(id);
    loaded.set(id, scene);
    return scene;
};

/** Loads the scene of a village as soon as a view needs it, and only once. */
export function useScene(id: string | undefined): { scene: Scene | undefined; hasFailed: boolean } {
    const [scene, setScene] = useState<Scene>();
    const [hasFailed, setFailed] = useState(false);
    useEffect(() => {
        if (id === undefined) return undefined;
        let isGone = false;
        sceneOf(id)
            .then(value => {
                if (!isGone) setScene(value);
            })
            .catch(() => {
                loaded.delete(id);
                if (!isGone) setFailed(true);
            });
        return () => {
            isGone = true;
        };
    }, [id]);
    // While the next village loads, the last one is not shown in its place.
    return { scene: id === undefined || scene?.id === id ? scene : undefined, hasFailed };
}
