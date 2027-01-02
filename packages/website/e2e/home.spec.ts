import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { openList } from './phone.ts';

import type { Page } from '@playwright/test';

const map = (page: Page) => page.getByRole('application', { name: /^Karte/ });
const farm = (page: Page) => page.getByRole('button', { name: /^Hof zu Düssel/ });
const marker = (page: Page, name: string) => map(page).locator('button', { hasText: new RegExp(`^${name}$`) });
const card = (page: Page, name: string) => page.getByRole('dialog', { name });
const position = (page: Page) => page.evaluate(() => location.hash.slice(1).split(',').map(Number));

async function violations(page: Page) {
    const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    return result.violations;
}

/** Always a fresh document: a map that is already open may write its own position back into the address. */
async function openAt(page: Page, path: string) {
    await page.goto('about:blank');
    await page.goto(path);
    await expect(map(page).locator('img').first()).toBeVisible();
    await openList(page);
}

test.beforeEach(async ({ page }) => {
    // Without animations every movement is finished at once.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openAt(page, '/karte#363700,5680000,6');
});

test('has no detectable WCAG A or AA violations, closed and open', async ({ page }) => {
    expect(await violations(page)).toEqual([]);
    await farm(page).click();
    expect(await violations(page)).toEqual([]);
});

test('the keyboard opens a place from the list, the map moves, and closing returns the focus', async ({ page }) => {
    await farm(page).focus();
    await page.keyboard.press('Enter');

    const info = card(page, 'Hof zu Düssel');
    await expect(info.getByRole('heading')).toBeFocused();
    await expect(info).toContainText('Stift St. Gereon in Köln, genannt 1182');
    await expect(info).toContainText('10–20 Menschen');
    await expect(info).toContainText('Oberhof, genannt 1182');
    await expect.poll(() => position(page)).toEqual([364427, 5680775, 2]);
    await expect(info.getByRole('heading')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(info).toBeHidden();
    await expect(farm(page)).toBeFocused();
});

test('a tap hits the right place, also after zooming', async ({ page }) => {
    await openAt(page, '/karte#362500,5679000,6');
    await page.getByRole('button', { name: 'Vergrößern' }).click();
    await marker(page, 'Schöller').click();
    await expect(card(page, 'Schöller').getByRole('heading')).toBeFocused();
});

test('every fact says how likely it is and links its sources', async ({ page }) => {
    await farm(page).click();
    const info = card(page, 'Hof zu Düssel');
    for (const fact of ['Grundherr', 'Einwohner', 'Um 1300 schon da', 'Lage', 'Recht', 'Dort saß']) {
        await expect(info.getByText(fact, { exact: true })).toBeVisible();
    }
    await expect(info.getByText(/^Wahrscheinlichkeit \d+\s%/)).toHaveCount(6);
    await expect(info.locator('small', { hasText: 'Quelle' }).getByRole('link').first()).toHaveAttribute(
        'href',
        /^https/
    );
});

test('every mention says how exact it is in time and space', async ({ page }) => {
    await farm(page).click();
    const info = card(page, 'Hof zu Düssel');
    await expect(info).toContainText('Genau auf das Jahr 1182, nennt einen Hof');
    await expect(info).toContainText('Genau auf 25 Jahre, 1276 bis 1300');
    await expect(info).toContainText('Die genaueste alte Quelle nennt einen Hof');
});

test('only what is attested stays when asked, and opening a reconstruction brings it back', async ({ page }) => {
    const only = page.getByRole('checkbox', { name: 'Nur Belegtes zeigen' });
    await expect(marker(page, 'Hahnenfurth')).toBeVisible();

    await only.check();
    await expect(page.getByRole('status')).toContainText(/Belegt sind \d+ von \d+ Orten/);
    await expect(marker(page, 'Hahnenfurth')).toBeHidden();
    await expect(map(page).locator('img')).toHaveCount(0);

    await page.getByRole('button', { name: /^Hahnenfurth/ }).click();
    await expect(card(page, 'Hahnenfurth')).toContainText('Rekonstruiert. Zurückgeschrieben');
    await expect(only).not.toBeChecked();
    await expect(map(page).locator('img').first()).toBeVisible();
});

test('the page says where the ground differs from today', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Anders als heute' })).toBeAttached();
    await expect(page.getByText(/tiefe Gruben und hohe Halden des Kalkabbaus/)).toBeAttached();
});

test('nobody lives in the church', async ({ page }) => {
    await page.getByRole('button', { name: /^St. Maximin/ }).click();
    await expect(card(page, 'St. Maximin in Düssel')).toContainText('Der Pfarrer zählt zu Düssel');
});

test('a brook opens with a tap and from the list', async ({ page }) => {
    // The middle of the map lies on a bend of the Düssel, away from every place.
    await openAt(page, '/karte#363331,5679594,3');
    const box = await map(page).boundingBox();
    if (box === null) throw new Error('the map has no size');
    await page.mouse.click(box.x + box.width / 2 + 6, box.y + box.height / 2);
    const river = card(page, 'Düssel (Fluss)');
    await expect(river).toContainText('Fluss, ');
    await river.getByRole('button', { name: 'Schließen' }).click();

    await page.getByRole('button', { name: /^Kölnische Landstraße Rekonstruiert/ }).click();
    await expect(card(page, 'Kölnische Landstraße')).toContainText('1065');
});

test('pans with arrow keys and zooms with plus', async ({ page }) => {
    await map(page).focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(async () => (await position(page))[0]).toBe(363_160);
    await page.keyboard.press('+');
    await expect.poll(async () => (await position(page))[2]).toBe(3.75);
});

test('a single tap centres the map, a drag moves it', async ({ page }) => {
    const box = await map(page).boundingBox();
    if (box === null) throw new Error('the map has no size');
    const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

    await page.mouse.click(centre.x - 100, centre.y);
    await expect.poll(async () => (await position(page))[0]).toBeCloseTo(363_100, -1);

    await page.mouse.move(centre.x, centre.y);
    await page.mouse.down();
    await page.mouse.move(centre.x - 100, centre.y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(async () => (await position(page))[0]).toBeCloseTo(363_700, -1);
});

test('a layer can be switched off and on', async ({ page }) => {
    const paths = map(page).locator('svg path[style]');
    const before = await paths.count();
    const road = page.getByRole('checkbox', { name: /^Straßen/ });

    await road.uncheck();
    expect(await paths.count()).toBeLessThan(before);
    await road.check();
    expect(await paths.count()).toBe(before);
});

const search = (page: Page) => page.getByRole('searchbox', { name: 'Ort, Person oder Familie suchen' });

test('the search finds people and families, also by another spelling', async ({ page }) => {
    await search(page).fill('duessel');
    await expect(farm(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Herren von Düssel' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Hahnenfurth/ })).toBeHidden();

    await search(page).fill('zobbo');
    await expect(page.getByText('1 Treffer')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: /^Albert Sobbe/ }).click();
    await expect(card(page, 'Albert Sobbe von Heltorf')).toContainText('in der Quelle „Zobbo“');
    expect(await violations(page)).toEqual([]);

    await page.keyboard.press('Escape');
    await search(page).fill('gibtesnicht');
    await expect(page.getByText('Keine Treffer')).toBeVisible();
});

test('a son-in-law links to his father-in-law, whose card names the seat', async ({ page }) => {
    await search(page).fill('gottschalk bottlenberg');
    await page.getByRole('button', { name: /^Gottschalk von dem/ }).click();
    const son = card(page, 'Gottschalk von dem Bottlenberg');
    await expect(son).toContainText('Schwiegersohn von Ludwig von Eller. Stammsitz: Eller');
    await expect(son).toContainText('Steht so in keiner Quelle, folgt aber über Katharina von Eller.');

    await son.getByRole('button', { name: 'Ludwig von Eller' }).click();
    const father = card(page, 'Ludwig von Eller');
    await expect(father.getByRole('heading')).toBeFocused();
    await expect(father).toContainText('Schwiegervater von Gottschalk von dem Bottlenberg');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: /^Gottschalk von dem/ })).toBeFocused();
});

test('the seat of a relative leads to the place on the map, outside the fine coverage too', async ({ page }) => {
    await search(page).fill('gottschalk bott');
    await page.getByRole('button', { name: /^Gottschalk von dem/ }).click();
    const son = card(page, 'Gottschalk von dem Bottlenberg');
    for (const relative of ['Ludwig von Eller', 'Heinrich von Eller', 'Katharina von Eller']) {
        await expect(son.getByRole('button', { name: relative })).toBeVisible();
    }

    await son
        .getByRole('listitem')
        .filter({ hasText: 'Schwiegersohn von Ludwig von Eller' })
        .getByRole('button', { name: 'Eller', exact: true })
        .click();
    await expect(card(page, 'Eller').getByRole('heading')).toBeFocused();
    await expect.poll(() => position(page)).toEqual([349731, 5673724, 2]);
});

test('a family links to its seat on the map, and the place links back', async ({ page }) => {
    await farm(page).click();
    await card(page, 'Hof zu Düssel').getByRole('button', { name: 'Herren von Düssel' }).click();
    const family = card(page, 'Herren von Düssel');
    await expect(family).toContainText('Noch niemand mit Namen gefunden');
    await family.getByRole('button', { name: 'Hof zu Düssel' }).click();
    await expect(card(page, 'Hof zu Düssel').getByRole('heading')).toBeFocused();
});

test('selecting a place only adds its glow and name, every other motif and name stays', async ({ page }) => {
    const others = map(page).locator('button[data-place]:not([data-place="hof-duessel"])');
    const shown = async () => ({
        places: await others.evaluateAll(buttons => buttons.map(button => button.getAttribute('data-place'))),
        names: await others.allInnerTexts(),
    });
    await farm(page).click();
    await expect(card(page, 'Hof zu Düssel')).toBeVisible();
    // The map glides to the place first, and what lies at the edge comes and goes until it rests.
    await expect(page).toHaveURL(/#/);
    let selected = await shown();
    await expect(async () => {
        const before = selected;
        selected = await shown();
        expect(selected).toEqual(before);
    }).toPass({ intervals: [600] });
    await page.keyboard.press('Escape');
    await expect(card(page, 'Hof zu Düssel')).toBeHidden();
    await expect.poll(shown).toEqual(selected);
});

test('the name of the selected place lies above the motifs of its neighbours', async ({ page }) => {
    // At this zoom the name reaches over the motifs of St. Caecilien and St. Maria im Kapitol.
    await page.getByRole('button', { name: /^Kloster der Augustinereremiten in Köln/ }).click();
    await expect(card(page, 'Kloster der Augustinereremiten in Köln')).toBeVisible();
    const name = map(page).locator('[data-place="kloster-augustinereremiten"] span');
    const box = await name.boundingBox();
    if (box === null) throw new Error('the selected place has no name');
    const hits = await page.evaluate(
        ({ x, y, width, height }) =>
            [0.1, 0.3, 0.5, 0.7, 0.9].map(
                share =>
                    document
                        .elementFromPoint(x + width * share, y + height / 2)
                        ?.closest('[data-place]')
                        ?.getAttribute('data-place') ?? null
            ),
        box
    );
    expect(hits).toEqual(Array(5).fill('kloster-augustinereremiten'));
});

test('every motif stands on its own place at every zoom', async ({ page }) => {
    // Köln, the most important place, is shown at every zoom.
    for (const metresPerPixel of [2, 20, 120]) {
        await page.goto('about:blank');
        await page.goto(`/karte#356670,5644986,${metresPerPixel}`);
        await expect(map(page).locator('[data-place="koeln"]')).toBeAttached();
        const middle = await map(page).boundingBox();
        const marker = await map(page).locator('[data-place="koeln"]').boundingBox();
        if (middle === null || marker === null) throw new Error('Köln is not on the map');
        expect(marker.x + marker.width / 2).toBeCloseTo(middle.x + middle.width / 2, 0);
        expect(marker.y + marker.height).toBeCloseTo(middle.y + middle.height / 2, 0);
    }
});
