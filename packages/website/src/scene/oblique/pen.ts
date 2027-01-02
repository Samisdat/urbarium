import type { Bag, Batch, Colour } from './bag.ts';

export type Height = (x: number, y: number) => number;

/** The same number for the same name, so a detail looks alike on every visit. */
function numbersOf(name: string): () => number {
    let state = 7;
    for (const letter of name) state = Math.imul(state ^ (letter.codePointAt(0) ?? 0), 16_777_619);
    return () => {
        state = (state + 0x6d_2b_79_f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
    };
}

export interface Detail {
    /** Metres from the middle of the thing, along it and across. */
    u: number;
    v: number;
    /** Metres above the ground. */
    lift?: number;
    size: readonly [number, number, number];
    colour: Colour;
    turn?: number;
    tilt?: number;
    /** Lighter or darker only. Pale stone would turn pink and green otherwise. */
    isGrey?: boolean;
}

/** Draws parts of one thing, counted from its middle and turned with it. */
export class Pen {
    readonly random: () => number;
    private readonly cos: number;
    private readonly sin: number;
    readonly batch: Batch;
    readonly x: number;
    readonly y: number;
    readonly turn: number;
    readonly height: Height;

    constructor(batch: Batch, height: Height, name: string, [x, y]: readonly [number, number], turn: number) {
        this.batch = batch;
        this.height = height;
        this.x = x;
        this.y = y;
        this.turn = turn;
        this.random = numbersOf(name);
        this.cos = Math.cos(turn);
        this.sin = Math.sin(turn);
    }

    between(from: number, to: number): number {
        return from + (to - from) * this.random();
    }

    vary([red, green, blue]: Colour, amount = 0.08): Colour {
        const by = () => 1 + this.between(-amount, amount);
        return [red * by(), green * by(), blue * by()];
    }

    private shade([red, green, blue]: Colour): Colour {
        const by = this.between(0.88, 1.04);
        return [red * by, green * by, blue * by];
    }

    place(u: number, v: number): [number, number] {
        return [this.x + u * this.cos - v * this.sin, this.y + u * this.sin + v * this.cos];
    }

    private put(
        bag: Bag,
        { u, v, lift = 0, size, colour, turn = 0, tilt = 0, isGrey = false }: Detail,
        middle: number
    ) {
        const [x, y] = this.place(u, v);
        const tone = isGrey ? this.shade(colour) : this.vary(colour);
        const at = [x, y, this.height(x, y) + lift + middle] as const;
        bag.add({ at, size, colour: tone, turn: this.turn + turn, tilt });
    }

    /** `lift` is the lower edge of a box and a cone, but the middle of balls and lumps. */
    box(detail: Detail) {
        this.put(this.batch.box, detail, detail.size[2] / 2);
    }

    cone(detail: Detail) {
        this.put(this.batch.cone, detail, detail.size[2] / 2);
    }

    ball(detail: Detail) {
        this.put(this.batch.ball, detail, 0);
    }

    lump(detail: Detail) {
        this.put(this.batch.lump, detail, 0);
    }

    twig(detail: Detail) {
        this.put(this.batch.twig, detail, 0);
    }
}
