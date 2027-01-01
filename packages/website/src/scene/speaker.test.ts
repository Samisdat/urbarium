import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { expect, it } from 'vitest';

import { isHead, residentOf } from './residents.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const { villages } = loadDataset(DATA);

it.each(settlementIds(DATA))('the speaker of %s is a farmer and neither serves the lord nor is a knight', id => {
    const speaker = villages.find(village => village.id === id)?.speaker;
    if (speaker === undefined) return;
    const scene = loadScene(DATA, id);
    const neighbour = residentOf(scene, speaker.resident);
    expect(neighbour && isHead(neighbour.person)).toBe(true);
    expect(neighbour?.house.id).not.toBe(scene.manor?.id);
    expect(neighbour?.house.estate).toBeUndefined();
});
