import { expect, test } from '@playwright/test';

import { violations } from './axe.ts';
import { openViews } from './phone.ts';

const VILLAGE = '#364385,5680760,0.50';

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('everybody lines up, and a figure leads to its card, without detectable WCAG A or AA violations', async ({
    page,
}) => {
    await page.goto(`/karte${VILLAGE}`);
    await openViews(page);
    await page.getByRole('radio', { name: 'Statistik', exact: true }).check({ force: true });
    await expect(page).toHaveURL(/ansicht=statistik/);
    await expect(page.getByText('75 Menschen in 11 Haushalten')).toBeVisible();
    await expect(page.getByRole('group', { name: 'Alle Menschen' }).getByRole('radio')).toHaveCount(75);
    expect(await violations(page)).toEqual([]);
    for (const order of ['Alter', 'Beruf', 'Geschlecht']) {
        await page.getByRole('button', { name: order, exact: true }).click();
        await expect(page.getByRole('group', { name: 'Alle Menschen' }).getByRole('radio')).toHaveCount(75);
    }
    await page.getByRole('radio', { name: /^Heidenreich der Schmied, \d+ Jahre alt, Schmied$/ }).check({ force: true });
    await page.getByRole('button', { name: 'Mehr erfahren' }).click();
    const card = page.getByRole('dialog');
    await expect(card.getByRole('heading', { name: 'Heidenreich der Schmied' })).toBeVisible();
    expect(await violations(page)).toEqual([]);
});

test('every sheet opens without detectable WCAG A or AA violations', async ({ page }) => {
    await page.goto(`/karte?ansicht=statistik${VILLAGE}`);
    for (const [sheet, words] of [
        ['Vorrat', 'große Tiere auf 75 Menschen'],
        ['Arbeit', 'Arbeitstage im Jahr für 75 Menschen'],
        ['Jahr', 'Dazu wie in jedem Monat'],
        ['Zählbuch', 'fehlen oder sind noch nicht geteilt'],
    ] as const) {
        await page.getByRole('button', { name: sheet, exact: true }).click();
        await expect(page.getByText(words)).toBeVisible();
        expect(await violations(page)).toEqual([]);
    }
});

test('the calendar turns with the arrow keys', async ({ page }) => {
    await page.goto(`/karte?ansicht=statistik${VILLAGE}`);
    await page.getByRole('button', { name: 'Jahr', exact: true }).click();
    await page.getByRole('radio', { name: 'August', exact: true }).focus();
    for (const month of ['September', 'Oktober', 'November']) {
        await page.keyboard.press('ArrowRight');
        await expect(page.getByRole('radio', { name: month, exact: true })).toBeChecked();
    }
    await expect(page.getByRole('heading', { name: 'Schlachten' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ernten', exact: true })).toBeHidden();
});

test('villages without people of their own show the gap, and all of them stand together', async ({ page }) => {
    await page.goto(`/karte?ansicht=statistik${VILLAGE}`);
    const place = page.getByLabel('Ort', { exact: true });
    await place.selectOption('Wülfrath');
    await expect(page.getByText('sind noch nicht ausgewürfelt')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await place.selectOption('Alle 14 Orte');
    await expect(page.getByText(/gibt es erst für 120 von \d+/)).toBeVisible();
    await page.getByRole('radio', { name: /^Nikolaus von Schöller, / }).check({ force: true });
    await page.getByRole('button', { name: 'Mehr erfahren' }).click();
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Nikolaus von Schöller' })).toBeVisible();
    await expect(page).toHaveURL(/#362455,5678900,/);
    expect(await violations(page)).toEqual([]);
});
