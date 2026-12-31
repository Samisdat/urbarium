import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const VILLAGE = '#364385,5680760,0.50';
const switchTo = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check({ force: true });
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
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        await expect(panelButton(page)).toBeVisible();
        expect(await violations(page)).toEqual([]);
    });
}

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
    await page.getByRole('radio', { name: 'Karte', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Luftbild', exact: true })).toBeChecked();
});

test('from far away the aerial view begins in the village', async ({ page }) => {
    await page.goto('/karte#351000,5660000,48');
    await switchTo(page, 'Luftbild');
    await expect(page).toHaveURL(/#364385,5680760,/);
});

test('the plan says in words what is attested', async ({ page }) => {
    await page.goto(`/karte?ansicht=plan${VILLAGE}`);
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
    await page.goto('/karte?ansicht=luftbild#364442,5680985,0.50');
    const map = page.getByRole('application');
    await expect(page.getByRole('heading', { name: 'Felder' })).toBeVisible();
    await map.click();
    await expect(page.getByRole('heading', { name: /^Brachfeld, Streifen \d+ von 10$/ })).toBeVisible();
    await expect(page.getByText('Grün von Unkraut')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Schließen' }).click();
    await page.getByRole('button', { name: 'Haferfeld' }).press('Enter');
    await expect(page.getByRole('heading', { name: /^Haferfeld, Streifen 1 von/ })).toBeVisible();
    await page.getByRole('button', { name: 'Nächstes Feldstück' }).press('Enter');
    await expect(page.getByRole('heading', { name: /^Haferfeld, Streifen 2 von/ })).toBeVisible();
});
