import { FARMS, grainOf, MOUNTS, needOf, needOfKnights, OATS_IN_STORE } from '@urbarium/data';
import { PEOPLE, stripArea } from '@urbarium/scene';

import type { Delivery } from '@urbarium/data';
import type { Furlong, Part, Scene } from '@urbarium/scene';

interface Balance {
    hectares: number;
    /** The part of them that no field in the scene shows. */
    beyond: number;
    /** Tonnes of grain a year, in a middling year. */
    grown: number;
    needed: number;
    received: number;
    given: number;
}

const hectaresOf = (furlongs: readonly Furlong[], farm: string) =>
    furlongs
        .flatMap(furlong =>
            (furlong.owners ?? []).map((owner, index) => (owner === farm ? stripArea(furlong, index) : 0))
        )
        .reduce((sum, metres) => sum + metres, 0) / 10_000;

const sum = (deliveries: readonly Delivery[]) => deliveries.reduce((total, { tonnes }) => total + tonnes, 0);
const isFrom = ({ from }: Delivery, place: string | undefined) => 'place' in from && from.place === place;

type World = Pick<Scene, 'parts' | 'furlongs' | 'homes'>;

const landRank = ({ kind, rank }: Part) => rank ?? (kind === 'pfarrhof' ? 'bauer' : 'koetter');

/** What a farm has by its rank. The fields that are drawn show a part of it, the rest lies further out (ADR 0044). */
function landOf(part: Part, drawn: number): number {
    if (part.kind !== 'hof' && part.kind !== 'pfarrhof') return 0;
    return Math.max(drawn, FARMS[landRank(part)].hectares);
}

function needIn(part: Part, isNoble: boolean): number {
    const { kind, team } = part;
    if (kind === 'rittersitz') return needOfKnights(PEOPLE.rittersitz);
    // The priest farms like everybody else.
    const need = needOf(landRank(part), team && 1);
    return isNoble ? need + OATS_IN_STORE : need;
}

/** Grain of every farm and of the knights (step 20). A seed brings so many grains. */
export function balancesOf({ parts, furlongs, homes }: World, deliveries: readonly Delivery[], grains?: number) {
    return parts.flatMap(part => {
        const { id, place } = part;
        const family = homes.find(home => home.id === id)?.estate?.family;
        const drawn = hectaresOf(furlongs, id);
        const hectares = landOf(part, drawn);
        if (hectares === 0 && family === undefined) return [];
        const balance: Balance = {
            hectares,
            beyond: hectares - drawn,
            grown: grainOf(hectares, grains),
            needed: needIn(part, family !== undefined),
            received: sum(deliveries.filter(({ to }) => to === place || to === family)),
            given: sum(deliveries.filter(delivery => isFrom(delivery, place))),
        };
        return [{ id, place, family, ...balance }];
    });
}

const tonnes = (value: number) => value.toLocaleString('de-DE', { maximumFractionDigits: 1 });

/** The same in words, for the list of the panel. The names say who else gives or takes. */
export function suppliesOf(
    scene: World,
    deliveries: readonly Delivery[],
    names: Readonly<Record<string, string>>
): Record<string, string[]> {
    const nameOf = (id: string) => names[id] ?? scene.parts.find(part => part.id === id)?.name ?? id;
    const teamOf = (id: string) => scene.parts.find(part => part.id === id)?.team ?? [];
    return Object.fromEntries(
        balancesOf(scene, deliveries).map(({ id, place, family, beyond, grown, needed }) => [
            id,
            [
                grown === 0
                    ? `Korn: Eigenen Acker im Dorf hat die Familie nicht. Sie braucht etwa ${tonnes(needed)} t im Jahr. Gerechnet.`
                    : `Korn: Der eigene Acker deckt etwa ${Math.round((grown / needed) * 100)} % des Bedarfs. Gerechnet.`,
                ...(beyond < 0.5
                    ? []
                    : [
                          `Dazu gehören etwa ${tonnes(beyond)} ha Acker, die nicht gezeichnet sind. Wo sie lagen, ist offen. Angenommen.`,
                      ]),
                ...(family === undefined
                    ? []
                    : [
                          `Im Bedarf stecken ${tonnes(MOUNTS.oats)} t Hafer für ${MOUNTS.horses} Pferde: Streitross, Reitpferd und Packpferd. Angenommen.`,
                      ]),
                ...(teamOf(id).length === 0
                    ? []
                    : [`Hält ein Pferd und pflügt gemeinsam: ${teamOf(id).map(nameOf).join(' und ')}. Angenommen.`]),
                ...deliveries
                    .filter(({ to }) => to === place || to === family)
                    .map(
                        ({ tonnes: amount, from }) =>
                            `Bekommt im Jahr etwa ${tonnes(amount)} t Korn aus ${'place' in from ? nameOf(from.place) : from.settlement}. Angenommen.`
                    ),
                ...deliveries
                    .filter(delivery => isFrom(delivery, place))
                    .map(
                        ({ tonnes: amount, to }) =>
                            `Gibt im Jahr etwa ${tonnes(amount)} t Korn weiter: ${nameOf(to)}. Angenommen.`
                    ),
            ],
        ])
    );
}
