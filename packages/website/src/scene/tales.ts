import type { Neighbour } from './residents.ts';
import type { HistoricEvent, Resident, Scene, Tale, Topic, TopicText, Trait } from '@urbarium/scene';

const WORDS = {
    mann: {
        er: 'er',
        ihm: 'ihm',
        ihn: 'ihn',
        sein: 'sein',
        seine: 'seine',
        seinen: 'seinen',
        seinem: 'seinem',
        seiner: 'seiner',
    },
    frau: {
        er: 'sie',
        ihm: 'ihr',
        ihn: 'sie',
        sein: 'ihr',
        seine: 'ihre',
        seinen: 'ihren',
        seinem: 'ihrem',
        seiner: 'ihrer',
    },
} as const;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Who {wer} and {gatte} are. */
type Names = Partial<Record<string, string>>;

/** Puts the words for a man or a woman into a text of data/characters, and the names of others. */
const spoken = (text: string, { sex }: Pick<Resident, 'sex'>, names: Names = {}): string =>
    text.replaceAll(/\{(\w+)\}/g, (whole, key: string) => {
        const small = key.toLowerCase();
        const words: Names = { ...WORDS[sex], ...names };
        const word = words[small];
        if (word === undefined) return whole;
        return small === key ? word : capital(word);
    });

/** Something that was rolled for somebody, or for somebody else who tells about them. */
export interface Told {
    topic: Pick<Topic, 'id' | 'title' | 'tone'>;
    sentence: string;
    sources: readonly string[];
    /** The other one, if the sentence names them. */
    other: Resident | undefined;
    /** When it really happened. Missing if the thing itself is invented too. */
    year?: number;
}

type World = Pick<Scene, 'households' | 'characters'>;

const find = ({ characters }: World, tale: Tale): { topic: Topic; text: TopicText } | undefined => {
    const topic = characters.topics.find(({ id }) => id === tale.topic);
    const text = topic?.texts.find(({ id }) => id === tale.text);
    return topic === undefined || text === undefined ? undefined : { topic, text };
};

/** The event of their time that touched somebody. The event is attested, that they met it is not. */
function eventOf({ characters }: World, person: Resident): Told[] {
    const event = characters.events.find(({ id }) => id === person.event?.id);
    const text = event?.texts.find(({ id }) => id === person.event?.text);
    if (event === undefined || text === undefined) return [];
    const { year }: HistoricEvent = event;
    return [{ topic: event, sentence: spoken(text.text, person), sources: text.sources, other: undefined, year }];
}

/** What somebody lived through, also what others noted with them. The bright things come first (ADR 0039). */
export function talesOf(scene: World, { person }: Pick<Neighbour, 'person'>): Told[] {
    const all = scene.households.flatMap(({ residents }) => residents);
    const own = person.tales.flatMap(tale => {
        const found = find(scene, tale);
        if (found === undefined) return [];
        const other = all.find(({ id }) => id === tale.other);
        const { topic, text } = found;
        const names = { wer: other?.name, gatte: all.find(({ id }) => id === person.spouse)?.name };
        return [{ topic, sentence: spoken(text.text, person, names), sources: text.sources, other }];
    });
    const echoes = all.flatMap(other =>
        other.tales
            .filter(tale => tale.other === person.id)
            .flatMap(tale => {
                const found = find(scene, tale);
                const echo = found?.text.echo;
                if (found === undefined || echo === undefined) return [];
                const isNamed = /\{wer\}/i.test(echo);
                return [
                    {
                        topic: found.topic,
                        sentence: spoken(echo, person, { wer: other.name }),
                        sources: [],
                        other: isNamed ? other : undefined,
                    },
                ];
            })
    );
    const isDark = ({ topic }: Told) => Number(topic.tone === 'dunkel');
    return [...own, ...eventOf(scene, person), ...echoes].toSorted((a, b) => isDark(a) - isDark(b));
}

export const traitsOf = ({ characters }: Pick<Scene, 'characters'>, { traits }: Resident): Trait[] =>
    traits.flatMap(key => characters.traits.find(({ id }) => id === key) ?? []);

/** What somebody is like. Two people with the same trait get different words. */
export const manners = (scene: World, { person }: Pick<Neighbour, 'person'>): string[] =>
    traitsOf(scene, person).flatMap(({ id, texts }) => {
        const same = scene.households.flatMap(({ residents }) => residents).filter(({ traits }) => traits.includes(id));
        const text = texts[same.findIndex(other => other.id === person.id) % texts.length];
        return text === undefined ? [] : [spoken(text, person)];
    });
