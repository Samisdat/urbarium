import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { openList, openViews } from './phone.ts';

import type { Page } from '@playwright/test';

const VILLAGE = '#364385,5680760,0.50';
async function switchTo(page: Page, name: string) {
    await openViews(page);
    await page.getByRole('radio', { name, exact: true }).check({ force: true });
}
const panelButton = (page: Page) => page.getByRole('button', { name: 'Hof zu Düssel', exact: true });

async function violations(page: Page) {
    const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    return result.violations;
}

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const [id, title] of [
    ['luftbild', 'Luftbild'],
    ['schraeg', 'Schrägsicht'],
    ['plan', 'Plan'],
] as const) {
    test(`${title}: a link opens it, without detectable WCAG A or AA violations`, async ({ page }) => {
        await page.goto(`/karte?ansicht=${id}${VILLAGE}`);
        await openList(page);
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        await expect(panelButton(page)).toBeVisible();
        expect(await violations(page)).toEqual([]);
    });
}

test('the economy leads from the region to a house and back, without detectable WCAG A or AA violations', async ({
    page,
}) => {
    await page.goto(`/karte?ansicht=wirtschaft${VILLAGE}`);
    await expect(page.getByRole('heading', { name: 'Wer wem etwas gibt' })).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Dorf Düssel' }).press('Enter');
    await expect(page.getByRole('heading', { name: 'Wer satt wird' })).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: /^Kotten am Bach.*%$/ }).press('Enter');
    const card = page.getByRole('dialog');
    await expect(card.getByRole('heading', { name: 'Kotten am Bach' })).toBeFocused();
    await card.getByText('Tage selbst verteilen').click();
    await card.getByRole('slider').fill('0');
    await expect(card.getByText(/^\d von 6 satt/)).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('navigation', { name: 'Wo bin ich' }).getByRole('button', { name: 'Region' }).press('Enter');
    await expect(card).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Wer wem etwas gibt' })).toBeVisible();
});

test('the account book follows the harvest and the village', async ({ page }) => {
    await page.goto(`/karte?ansicht=wirtschaft${VILLAGE}`);
    await page.getByRole('button', { name: 'Buch', exact: true }).click();
    const sum = page.getByRole('row', { name: /^Summe/ });
    const middling = await sum.textContent();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'schlecht' }).click();
    expect(await sum.textContent()).not.toBe(middling);
    await page.getByRole('button', { name: 'Schöller', exact: true }).click();
    await expect(page.getByRole('row').getByRole('button', { name: 'Burg Schöller' })).toBeVisible();
    await expect(page).toHaveURL(/#362455,5678900,/);
});

test('a house shows its board in the aerial view and opens its book', async ({ page }) => {
    await page.goto('/karte?ansicht=luftbild#364345,5680716,0.12');
    await openList(page);
    await page.getByRole('button', { name: 'Hof an der Straße', exact: true }).press('Enter');
    const card = page.getByRole('dialog');
    await card.getByRole('button', { name: /^Zinstruhe/ }).press('Enter');
    await expect(card.getByText(/gehen an den Grundherrn/)).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Hofblatt öffnen' }).press('Enter');
    await expect(page).toHaveURL(/ansicht=wirtschaft/);
    await expect(card.getByText('Woher die Zahlen kommen')).toBeVisible();
    await card.getByRole('button', { name: 'Zum Haus und den Menschen' }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Wer wohnte hier?' })).toBeVisible();
});

test('the switch keeps the place and writes the view into the address', async ({ page }) => {
    await page.goto(`/karte${VILLAGE}`);
    await switchTo(page, 'Luftbild');
    await expect(page).toHaveURL(/\?ansicht=luftbild#3643\d\d,56807\d\d,/);
    await expect(page.locator('img[src^="/aerial/"]').first()).toBeVisible();
    await switchTo(page, 'Plan');
    await expect(page.getByRole('complementary', { name: 'Legende' })).toContainText('kein Grabungsplan');
    await switchTo(page, 'Karte');
    await expect(page).toHaveURL(/\/karte#/);
});

test('the arrow keys change the view', async ({ page }) => {
    await page.goto(`/karte${VILLAGE}`);
    await openViews(page);
    await page.getByRole('radio', { name: 'Karte', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Luftbild', exact: true })).toBeChecked();
});

test('from far away the aerial view begins in the nearest village', async ({ page }) => {
    await page.goto('/karte#380000,5695000,48');
    await switchTo(page, 'Luftbild');
    await expect(page).toHaveURL(/#364385,5680760,/);
    await page.goto('about:blank');
    await page.goto('/karte#351000,5660000,48');
    await switchTo(page, 'Luftbild');
    await expect(page).toHaveURL(/#362455,5678900,/);
});

test('the plan says in words what is attested', async ({ page }) => {
    await page.goto(`/karte?ansicht=plan${VILLAGE}`);
    await openList(page);
    const church = page
        .getByRole('listitem')
        .filter({ has: page.getByRole('button', { name: 'St. Maximin', exact: true }) });
    await expect(church).toContainText(/\d belegt \(.*Langhaus/);
    await expect(page.getByRole('heading', { name: 'Belegte Personen' })).toBeVisible();
});

test('the oblique view turns and comes closer with buttons', async ({ page }) => {
    test.slow();
    await page.goto(`/karte?ansicht=schraeg${VILLAGE}`);
    await expect(page.getByText('Die Szene wird geladen.')).toBeHidden({ timeout: 40_000 });
    const metres = () => page.evaluate(() => Number(location.hash.split(',')[2]));
    await expect.poll(metres).toBeLessThanOrEqual(0.5);
    const before = await metres();
    await page.getByRole('button', { name: 'Vergrößern' }).click();
    await expect.poll(metres, { timeout: 20_000 }).toBeLessThan(before);
    await page.getByRole('button', { name: 'Kippen' }).click();
    await page.getByRole('button', { name: 'Nach links drehen' }).click();
});

test('a tap on a field opens its card, and the keyboard reaches the fields too', async ({ page }) => {
    await page.goto('/karte?ansicht=luftbild#364473,5681029,0.50');
    await openList(page);
    const map = page.getByRole('application');
    await expect(page.getByRole('heading', { name: 'Felder' })).toBeVisible();
    await map.click();
    await expect(page.getByRole('heading', { name: /^Brachfeld, Streifen \d+ von 10$/ })).toBeVisible();
    await expect(page.getByText('Grün von Unkraut')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Schließen', exact: true }).click();
    await page.getByRole('button', { name: 'Haferfeld' }).press('Enter');
    await expect(page.getByRole('heading', { name: /^Haferfeld, Streifen 1 von/ })).toBeVisible();
    await page.getByRole('button', { name: 'Nächstes Feldstück' }).press('Enter');
    await expect(page.getByRole('heading', { name: /^Haferfeld, Streifen 2 von/ })).toBeVisible();
});

test('a hen leads to its farm, the farm to the village and the village to its lord', async ({ page }) => {
    await page.goto('/karte?ansicht=luftbild#364345,5680716,0.12');
    await openList(page);
    await expect(page.getByRole('heading', { name: 'Almanach' })).toBeVisible();
    await page.getByRole('application').click();
    const card = page.getByRole('dialog');
    await expect(card.getByRole('heading', { name: '6 Hühner' })).toBeVisible();
    await expect(card.getByText('Fleisch und Eier')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Hof an der Straße' }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Was hier steht' })).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Düssel', exact: true }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Wer hatte hier etwas zu sagen?' })).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Graf Wilhelm I. von Berg' }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Wilhelm I. von Berg' })).toBeVisible();
    await expect(page).toHaveURL(/ansicht=luftbild#3643\d\d,56807\d\d/);
    await card.getByRole('button', { name: 'Zurück' }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Düssel', exact: true })).toBeVisible();
});

test('the village leads to its speaker and to the question who plans it', async ({ page }) => {
    await page.goto(`/karte?ansicht=luftbild${VILLAGE}`);
    await openList(page);
    await page.getByRole('button', { name: 'Das ganze Dorf' }).press('Enter');
    const card = page.getByRole('dialog');
    await card.getByRole('button', { name: 'Arnold von der Westgasse, erfunden' }).press('Enter');
    await expect(card.getByText(/ist er auch Honne/)).toBeVisible();
    await card.getByRole('button', { name: 'Wer plant das Dorf?' }).press('Enter');
    await expect(card.getByText('Zwei Bauermeister in Qualburg')).toBeVisible();
    expect(await violations(page)).toEqual([]);
});

test('the almanac opens from the list and leads from one entry to the next', async ({ page }) => {
    await page.goto(`/karte?ansicht=plan${VILLAGE}`);
    await openList(page);
    await page.getByText(/^Wald \(\d+\)$/).click();
    await page.getByRole('button', { name: 'Niederwald', exact: true }).press('Enter');
    const card = page.getByRole('dialog');
    await expect(card.getByText('Was ist das?')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Kalk', exact: true }).press('Enter');
    await expect(card.getByText('Wofür braucht man Kalk?')).toBeVisible();
});

test('the coppice opens from the list and leafs from plot to plot', async ({ page }) => {
    await page.goto(`/karte?ansicht=luftbild${VILLAGE}`);
    await openList(page);
    await page.getByRole('button', { name: 'Niederwald am Dorf' }).press('Enter');
    const card = page.getByRole('dialog');
    await expect(card.getByRole('heading', { name: 'Niederwald, frisch geschlagen' })).toBeVisible();
    await expect(card.getByText('Zuletzt im Winter 1302/03')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Älterer Schlag' }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Niederwald, seit 1 Jahr' })).toBeVisible();
});

test('a farm leads to its people, one person to the next, and the switch hides them all', async ({ page }) => {
    await page.goto(`/karte?ansicht=luftbild${VILLAGE}`);
    await openList(page);
    await page.getByRole('button', { name: 'Hof an der Straße' }).first().press('Enter');
    const card = page.getByRole('dialog');
    await card.getByRole('button', { name: 'Friedrich von der Straße' }).press('Enter');
    await expect(card.getByText('Erfunden.', { exact: true }).first()).toBeVisible();
    await expect(card.getByText(/Seit \d+ ist er mit Gertrud verheiratet/)).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await card.getByRole('button', { name: 'Gertrud', exact: true }).press('Enter');
    await expect(card.getByRole('heading', { name: 'Gertrud' })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('checkbox', { name: 'Nur Belegtes zeigen' }).check();
    await expect(page.getByText('Hof an der Straße (6)')).toBeHidden();
    await page.getByRole('button', { name: 'Hof an der Straße' }).first().press('Enter');
    await expect(card.getByText('Die erfundenen Bewohner sind ausgeblendet.')).toBeVisible();
    expect(await violations(page)).toEqual([]);
});

test('the search finds invented people, says so and opens them in the village', async ({ page }) => {
    await page.goto('/karte');
    await openList(page);
    await page.getByRole('searchbox').fill('Heidenreich');
    await expect(page.getByRole('heading', { name: 'Bewohner von Düssel, erfunden' })).toBeVisible();
    await page.getByRole('button', { name: 'Heidenreich der Schmied' }).press('Enter');
    await expect(page).toHaveURL(/ansicht=luftbild/);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Heidenreich der Schmied' })).toBeVisible();
});

test('whoever moves from one village to the next sees its scene and its people', async ({ page }) => {
    await page.goto('/karte');
    await openList(page);
    await page.getByRole('searchbox').fill('Nikolaus von Sch');
    await expect(page.getByRole('heading', { name: 'Bewohner von Schöller, erfunden' })).toBeVisible();
    await page.getByRole('button', { name: 'Nikolaus von Schöller' }).press('Enter');
    const card = page.getByRole('dialog');
    await expect(card.getByText('Die Familie ist belegt, diese Menschen sind es nicht.')).toBeVisible();
    await expect(page).toHaveURL(/#362455,5678900/);
    expect(await violations(page)).toEqual([]);

    // Back in Düssel the card about Schöller is gone.
    await page.goto('/karte?ansicht=plan#364385,5680760,0.6');
    await expect(page.getByText('St. Maximin').first()).toBeVisible();
    // A new page, because the open one keeps its own place in the address.
    await page.goto('about:blank');
    await page.goto('/karte?ansicht=plan#362455,5678900,0.6');
    await expect(page.getByText('Kirche St. Vitus').first()).toBeVisible();
    await expect(page.getByText('St. Maximin')).toHaveCount(0);
});
