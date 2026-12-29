import { makeGround } from './ground.js';
const tiles = new Map();
self.onmessage = ({ data: d }) => {
    if (d.tile) {
        tiles.set(d.key, d.tile);
        return;
    }
    try {
        const { cv, m, c } = makeGround(tiles.get(d.key), d.x, d.y, d.px, d.trees),
            image = cv.transferToImageBitmap();
        self.postMessage({ id: d.id, image, m, c }, [image, ...(m ? [m.buffer, c.buffer] : [])]);
    } catch (e) {
        self.postMessage({ id: d.id, error: String(e) });
    }
};
self.postMessage({ ready: true });
