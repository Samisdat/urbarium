import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const map = (page: Page) => page.getByRole('application', { name: /^Karte/ });
const farm = (page: Page) => page.getByRole('button', { name: /^Hof zu Düssel/ });
/** The text of a marker is the sign on its shield, its name and its number of people. */
const marker = (page: Page, name: string) =>
    map(page).locator('button', { hasText: new RegExp(`^.?${name}(?:\\d|$)`) });
const position = (page: Page) => page.evaluate(() => location.hash.slice(1).split(',').map(Number));

async function violations(page: Page) {
    const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    return result.violations;
}

test.beforeEach(async ({ page }) => {
    // Without animations every movement is finished at once.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#363700,5680000,6');
    await expect(map(page).locator('img').first()).toBeVisible();
});

test('has no detectable WCAG A or AA violations, closed and open', async ({ page }) => {
    expect(await violations(page)).toEqual([]);
    await farm(page).click();
    expect(await violations(page)).toEqual([]);
});

test('the keyboard reaches a place through the list and keeps the focus while the map moves', async ({ page }) => {
    await farm(page).focus();
    await page.keyboard.press('Enter');

    await expect(farm(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(farm(page)).toBeFocused();
    await expect(page.getByText('St. Gereon als Unterpächter')).toBeVisible();
    await expect.poll(() => position(page)).toEqual([364429, 5680777, 2]);
    await expect(marker(page, 'Hof zu Düssel')).toBeVisible();
});

test('a tap hits the right place, also after zooming', async ({ page }) => {
    await page.goto('/#362500,5679000,6');
    await page.reload();
    await page.getByRole('button', { name: 'Vergrößern' }).click();
    await marker(page, 'Schöller').click();
    const entry = page.getByRole('button', { name: /^Schöller ?vermutet/ });
    await expect(entry).toHaveAttribute('aria-expanded', 'true');
    await expect(entry).toBeFocused();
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

test('every place names its lord and its people, on the map only while the layer is on', async ({ page }) => {
    await expect(page.getByText('Stift St. Gereon in Köln, 10–20 Menschen')).toBeVisible();
    await expect(page.getByText('Grundherr unbekannt, 40–85 Menschen')).toBeVisible();
    await expect(map(page).getByText('40–85 Menschen')).toBeVisible();
    await page.getByRole('checkbox', { name: /^Menschen/ }).uncheck();
    await expect(map(page).getByText('40–85 Menschen')).toBeHidden();
});

test('a layer can be switched off and on', async ({ page }) => {
    const paths = map(page).locator('svg path[style]');
    const before = await paths.count();
    const road = page.getByRole('checkbox', { name: /Kölnische Landstraße/ });

    await road.uncheck();
    expect(await paths.count()).toBeLessThan(before);
    await road.check();
    expect(await paths.count()).toBe(before);
});
