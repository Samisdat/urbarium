import { Color, Euler, Matrix4, Quaternion, Vector3 } from 'three';

export type Colour = readonly [red: number, green: number, blue: number];

export interface Placement {
    /** East, north and height in metres. */
    at: readonly [number, number, number];
    size: readonly [number, number, number];
    colour: Colour;
    /** Turned around the vertical, against the clock, in radians. */
    turn?: number;
    /** Tilted along its length. */
    tilt?: number;
}

/** Many copies of one shape, kept as plain numbers until they become one mesh. */
export class Bag {
    readonly matrices: number[] = [];
    readonly colours: number[] = [];
    private readonly matrix = new Matrix4();
    private readonly turn = new Quaternion();
    private readonly angles = new Euler(0, 0, 0, 'YXZ');

    add({ at: [x, y, z], size: [length, width, height], colour, turn = 0, tilt = 0 }: Placement) {
        this.turn.setFromEuler(this.angles.set(0, turn, tilt));
        this.matrix.compose(new Vector3(x, z, -y), this.turn, new Vector3(length, height, width));
        this.matrices.push(...this.matrix.elements);
        const { r, g, b } = new Color().setRGB(colour[0] / 255, colour[1] / 255, colour[2] / 255, 'srgb');
        this.colours.push(r, g, b);
    }
}

/** Triangles of roofs. They have their own shape each time, so they cannot be copies. */
export interface Roofs {
    positions: number[];
    normals: number[];
    uvs: number[];
    colours: number[];
}

export interface Batch {
    box: Bag;
    ball: Bag;
    /** Uneven balls for crowns, dung and bushes. */
    lump: Bag;
    /** The same with fewer corners, for the thousands of bushes and young stems. */
    twig: Bag;
    cone: Bag;
    roofs: Roofs;
}

export const emptyBatch = (): Batch => ({
    box: new Bag(),
    ball: new Bag(),
    lump: new Bag(),
    twig: new Bag(),
    cone: new Bag(),
    roofs: { positions: [], normals: [], uvs: [], colours: [] },
});
