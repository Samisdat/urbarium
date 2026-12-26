/** Umlauts and accents do not matter, "Duessel" finds "Düssel" as well as "Dussel" does. */
const fold = (text: string) =>
    text
        .toLowerCase()
        .replaceAll('ß', 'ss')
        .normalize('NFD')
        .replaceAll(/\p{Diacritic}/gu, '');
const spellOut = (text: string) =>
    fold(text.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue'));

/** Every word has to begin a word of one of the names, in any order: "horst hein" finds Heinrich von der Horst. */
export function matches(query: string, names: readonly string[]): boolean {
    const wanted = fold(query)
        .split(/\s+/)
        .filter(word => word !== '');
    const words = names.flatMap(name => [fold(name), spellOut(name)]).flatMap(name => name.split(/[^\p{L}\d]+/u));
    return wanted.every(word => words.some(candidate => candidate.startsWith(word)));
}
