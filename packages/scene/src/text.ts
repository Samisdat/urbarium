/** JSON with pairs and short lists on one line, so that a moved thing is one changed line. */
export const toText = (value: unknown): string =>
    `${JSON.stringify(value, null, 2)
        .replaceAll(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]')
        .replaceAll(/\[\s+("[^[\]{}]+")\s+\]/g, (_, words: string) => `[${words.replaceAll(/,\s+/g, ', ')}]`)}\n`;
