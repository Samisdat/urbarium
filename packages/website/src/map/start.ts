import { intersect } from '@urbarium/grid';

import { cameraAt, visibleBounds } from './camera.ts';

import type { Site } from '../scene/views.ts';
import type { Camera, Size } from './camera.ts';

/** Pixels per metre. The views of a village go closer than the embroidery. */
export const CLOSEST = 8;
/** Metres that should fit on the screen when somebody comes from far away. */
const VILLAGE = 380;

/** Where a view of a village begins: here, if there is something to see, otherwise in the middle of the village. */
export const startOn =
    ({ bounds, centre: [east, north] }: Site) =>
    (camera: Camera, size: Size): Camera => {
        const whole = Math.min(size.width, size.height) / VILLAGE;
        const isHere = intersect(visibleBounds(camera, size), bounds) !== undefined;
        return isHere && camera.scale >= whole / 2 ? camera : cameraAt(east, north, whole, size);
    };
