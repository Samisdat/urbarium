import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { openViews } from './phone.ts';

import type { Page } from '@playwright/test';

const FIELD = '/karte?ansicht=luftbild#364473,5681029,0.50';
const title = (page: Page) => page.getByRole('heading', { name: 'urbarium', exact: true });
const application = (page: Page) => page.getByRole('application');
const height = async (page: Page) => (await application(page).boundingBox())?.height ?? 0;
const violations = async (page: Page) =>
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze())
        .violations;

/** The width decides, so the wide browser checks the narrow layout as well. */
test.use({ viewport: { width: 390, height: 760 } });

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const view of ['', '?ansicht=luftbild', '?ansicht=plan']) {
    test(`the map has the screen for itself at first ${view}`, async ({ page }) => {
        await page.goto(`/karte${view}#364385,5680760,0.50`);
        await expect(application(page)).toBeVisible();
        await expect(title(page)).toBeHidden();
        // The styles may arrive after the map.
        await expect.poll(() => height(page)).toBeGreaterThan((page.viewportSize()?.height ?? 0) - 60);
        expect(await violations(page)).toEqual([]);
    });
}

test('a tap shows only the card, the spot stays in view, and closing gives the map back', async ({ page }) => {
    await page.goto(FIELD);
    await expect(application(page).locator('img').first()).toBeVisible();
    const full = await height(page);
    await application(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Brachfeld/ })).toBeFocused();
    await expect.poll(() => page.evaluate(() => location.hash)).toMatch(/^#36447\d,568102\d|^#36447\d,568103\d/);
    expect(await height(page)).toBeLessThan(full);
    await page.getByRole('button', { name: 'Schließen', exact: true }).click();
    await expect(title(page)).toBeHidden();
    await expect.poll(() => height(page)).toBe(full);
});

test('the list opens on request, and closing returns the focus', async ({ page }) => {
    await page.goto(FIELD);
    const button = page.getByRole('button', { name: 'Liste und Suche' });
    await button.press('Enter');
    await expect(title(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(title(page)).toBeHidden();
    await expect(button).toBeFocused();
});

test('the views unfold, a tap chooses one and folds them again', async ({ page }) => {
    await page.goto(FIELD);
    await openViews(page);
    expect(await violations(page)).toEqual([]);
    await page.getByText('Plan', { exact: true }).click();
    await expect(page).toHaveURL(/ansicht=plan/);
    await expect(page.getByRole('radio', { name: 'Plan' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Ansicht wechseln' })).toBeFocused();
});

test('the legend of the plan folds, but always says that it is a reconstruction', async ({ page }) => {
    await page.goto('/karte?ansicht=plan#364385,5680760,0.50');
    const legend = page.getByRole('complementary', { name: 'Legende' });
    await expect(legend).toContainText('kein Grabungsplan');
    await expect(legend.getByRole('list')).toBeHidden();
    await legend.getByRole('button').click();
    await expect(legend.getByRole('list')).toBeVisible();
    expect(await violations(page)).toEqual([]);
});
