import { unknownReceivers } from './obligation.ts';

import type { Lord } from './lord.ts';
import type { Place } from './place.ts';

/** Places that point to a lord, a receiver or other people's homes that do not exist. */
export const misfitsOf = (
    places: readonly Place[],
    lords: Record<string, Lord>,
    placeExists: (id: string) => boolean
): string[] => [
    ...places.flatMap(({ id, residentsAt, mentions }) => {
        const counted = places.find(place => place.id === residentsAt);
        return [
            ...(residentsAt !== undefined && counted?.residents === undefined
                ? [`${id}: „${residentsAt}“ hat keine Einwohnerzahl, zu der etwas zählen kann`]
                : []),
            ...mentions.flatMap(({ lord }) =>
                lord === undefined || Object.hasOwn(lords, lord) ? [] : [`${id}: Grundherr „${lord}“ gibt es nicht`]
            ),
        ];
    }),
    ...unknownReceivers(places, id => Object.hasOwn(lords, id) || placeExists(id)),
];
