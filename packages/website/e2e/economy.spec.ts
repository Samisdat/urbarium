import { expect, test } from '@playwright/test';

import { violations } from './axe.ts';
import { openList } from './phone.ts';

const VILLAGE = '#364385,5680760,0.50';

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
});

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

test('a village without a scene has an economy, without detectable WCAG A or AA violations', async ({ page }) => {
    await page.goto(`/karte?ansicht=wirtschaft${VILLAGE}`);
    for (const [village, node] of [
        ['Wülfrath', 'Andere Grundherren'],
        ['Sonnborn', 'Fronhof Sonnborn'],
    ] as const) {
        await page.getByRole('button', { name: village, exact: true }).click();
        await expect(page.getByText(node, { exact: true }).first()).toBeVisible();
        expect(await violations(page)).toEqual([]);
    }
    await page.getByRole('button', { name: 'Rützkausen', exact: true }).click();
    await expect(page.getByText('ist bisher nur gerechnet')).toBeVisible();
    await expect(page.getByText(/^Mahllohn nach Düssel/)).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Weiler Rützkausen' }).press('Enter');
    await page.getByRole('button', { name: /^Adalberts Hof.*%$/ }).press('Enter');
    const card = page.getByRole('dialog');
    await expect(card.getByRole('heading', { name: 'Adalberts Hof' })).toBeFocused();
    await expect(card.getByRole('button', { name: 'Zum Haus und den Menschen' })).toHaveCount(0);
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Schöller', exact: true }).click();
    await expect(card).toBeHidden();
    await expect(page.getByText('ist bisher nur gerechnet')).toBeHidden();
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
