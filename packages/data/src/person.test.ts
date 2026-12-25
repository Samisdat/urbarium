import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';

const SOURCE =
    '---\ntitle: Test\nyear: 1893\nlicence: gemeinfrei\nkind: zeitquelle\nlink: https://example.org\ndied: 1900\n---\n';
const mention = (year: number, more = '') =>
    `## Nennung ${year}\n\n- source: test\n- page: 1\n${more}\nEr wird ${year} genannt.\n`;
const kin = (id: string, relation: string, ground = 'genannt') =>
    `\n## Verwandt mit ${id}\n\n- person: ${id}\n- relation: ${relation}\n- ground: ${ground}\n- source: test\n- page: 2\n\nEs steht da.\n`;
const head = (sex: string, year = 1300, statements = '') =>
    `---\nname: Test\nsex: ${sex}\n${statements}precision:\n  '${year}': { resolution: ort }\n---\n\n`;
const OF_FAMILY = 'statements:\n  family: { id: von-test, ground: genannt, sources: [test] }\n';
const FAMILY = `---\nname: Von Test\nprecision:\n  '1290': { resolution: anlage }\n---\n\n${mention(1290, '- place: burg\n- relation: sitz\n')}`;
const PLACE = `---
name: Burg
kind: burg
statements:
  position: { ground: bau, sources: [test] }
precision:
  '1300': { resolution: anlage }
---

## Lage

- east: 364429
- north: 5680777
- level: belegt
- reason: Test

${mention(1300)}`;

let root = '';
beforeEach(() => {
    root = join(mkdtempSync(join(tmpdir(), 'urbarium-')), 'data');
    for (const folder of ['sources', 'people', 'families', 'places', 'lords'])
        mkdirSync(join(root, folder), { recursive: true });
    cpSync(new URL('../../../data/periods', import.meta.url), join(root, 'periods'), { recursive: true });
    mkdirSync(join(root, 'methods'));
    writeFileSync(
        join(root, 'methods/wald.md'),
        '---\ntitle: Wald\nsummary: Test\nsources: []\nadrs: []\n---\n\n# Wald\n'
    );
    for (const id of ['bork-1998', 'test']) writeFileSync(join(root, `sources/${id}.md`), SOURCE);
    writeFileSync(join(root, 'families/von-test.md'), FAMILY);
    writeFileSync(join(root, 'places/burg.md'), PLACE);
});
afterEach(() => rmSync(dirname(root), { recursive: true }));

function load(people: Record<string, string>) {
    for (const [id, text] of Object.entries(people)) writeFileSync(join(root, `people/${id}.md`), text);
    return loadDataset(root);
}
/** "tochter: kind" for everybody a person is related to. */
const rolesOf = (id: string, { people }: ReturnType<typeof loadDataset>) =>
    Object.fromEntries(people.find(person => person.id === id)?.kin.map(({ person, role }) => [person, role]) ?? []);

const HOUSE = {
    vater: head('mann', 1300, OF_FAMILY) + mention(1300),
    tochter: head('frau') + mention(1300) + kin('vater', 'elternteil'),
    sohn: head('mann') + mention(1300) + kin('vater', 'elternteil'),
    nachbar: head('mann') + mention(1300) + kin('tochter', 'ehe', 'erschlossen'),
};

describe('kinship', () => {
    it('sees every tie from both sides and works out the rest', () => {
        const data = load(HOUSE);
        expect(data.errors).toEqual([]);
        expect(rolesOf('nachbar', data)).toEqual({ tochter: 'ehe', vater: 'schwiegerkind', sohn: 'schwager' });
        expect(rolesOf('vater', data)).toEqual({
            tochter: 'elternteil',
            sohn: 'elternteil',
            nachbar: 'schwiegerelternteil',
        });
        expect(rolesOf('sohn', data)).toMatchObject({ tochter: 'geschwister' });
    });

    it('trusts a chain as much as its weakest link and says so', () => {
        const tie = load(HOUSE)
            .people.find(({ id }) => id === 'nachbar')
            ?.kin.find(({ person }) => person === 'vater');
        expect(tie).toMatchObject({ text: undefined, statement: { probability: 30, whenChecked: 60 } });
        expect(tie?.statement.reason).toContain('Steht so in keiner Quelle');
    });

    it('prefers what a source says over what follows', () => {
        const data = load({ ...HOUSE, nachbar: HOUSE.nachbar + kin('vater', 'schwiegerelternteil') });
        const tie = data.people.find(({ id }) => id === 'nachbar')?.kin.find(({ person }) => person === 'vater');
        expect(tie).toMatchObject({ role: 'schwiegerkind', text: 'Es steht da.', statement: { whenChecked: 90 } });
    });

    it('leaves out whoever is only named in another time', () => {
        const data = load({ ...HOUSE, sohn: HOUSE.sohn.replaceAll('1300', '1182') });
        expect(data.people.map(({ id }) => id)).not.toContain('sohn');
        expect(rolesOf('vater', data)).not.toHaveProperty('sohn');
    });
});

describe('people', () => {
    it('finds the seat of the family, but never takes a name for a seat', () => {
        const { people } = load({ vater: HOUSE.vater });
        expect(people[0]?.home).toEqual({ place: 'burg', relation: 'stammsitz' });
        const named = load({
            vater: head('mann') + mention(1300, '- place: burg\n- relation: herkunft\n'),
        });
        expect(named.people[0]?.home).toEqual({ place: 'burg', relation: 'herkunft' });
    });

    it('counts a mention half when only research says who is meant', () => {
        const statements = "statements:\n  identity: { indirect: ['1300'] }\n";
        const { people } = load({
            vater: head('mann', 1300, statements) + mention(1300, '- place: burg\n- relation: amt\n'),
        });
        expect(people[0]?.mentions[0]?.certainty.whenChecked).toBe(45);
    });

    it('rejects somebody without place, family and relatives', () => {
        expect(load({ fremder: head('mann') + mention(1300) }).errors).toHaveLength(1);
    });

    it.each([
        ['a place without a relation', head('mann') + mention(1300, '- place: burg\n')],
        ['an unknown place', head('mann') + mention(1300, '- place: fehlt\n- relation: sitz\n')],
        ['an unknown family', head('mann', 1300, OF_FAMILY.replace('von-test', 'fehlt')) + mention(1300)],
        ['an unknown relative', HOUSE.vater + kin('fehlt', 'ehe')],
        ['a relative of himself', HOUSE.vater + kin('vater', 'geschwister')],
        ['the same tie twice', HOUSE.vater + kin('tochter', 'ehe')],
        ['an unknown rank', HOUSE.vater.replace('- page: 1', '- page: 1\n- rank: held')],
    ])('rejects %s', (_, vater) => {
        expect(load({ ...HOUSE, vater }).errors.length).toBeGreaterThan(0);
    });
});

describe('arms', () => {
    const LORD = '---\nname: Von Test\nkind: adel\ndye: madder\nsign: T\nfamily: von-test\n---\n';

    it('gives a lord the arms of the family', () => {
        const arms = 'arms:\n  text: Kreuz\n  charge: kreuz\n  sources: [test]\n';
        writeFileSync(join(root, 'families/von-test.md'), FAMILY.replace('precision:', `${arms}precision:`));
        writeFileSync(join(root, 'lords/von-test.md'), LORD);
        const { lords, errors } = load({});
        expect(errors).toEqual([]);
        expect(lords['von-test']?.arms).toMatchObject({ text: 'Kreuz', charge: 'kreuz' });
    });

    it('rejects arms without a source', () => {
        writeFileSync(
            join(root, 'lords/von-test.md'),
            LORD.replace('family', 'arms: { text: Kreuz, sources: [] }\nfamily')
        );
        expect(load({}).errors.length).toBeGreaterThan(0);
    });
});
