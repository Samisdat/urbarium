import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

async function violations(page: Page) {
    const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    return result.violations;
}

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('an own assumption links to the article that explains it', async ({ page }) => {
    await page.goto('/#363700,5680000,6');
    await page.getByRole('button', { name: /^Hof zu Düssel/ }).click();
    const card = page.getByRole('dialog', { name: 'Hof zu Düssel' });
    await expect(card).toContainText('Eigene Annahme');
    await card.getByRole('link', { name: 'So gehe ich vor' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wie ich Einwohner schätze');
    expect(await violations(page)).toEqual([]);
});

test('every article is listed, and its sources are links', async ({ page }) => {
    await page.goto('/vorgehen');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('So gehe ich vor');
    expect(await violations(page)).toEqual([]);
    await page.getByRole('link', { name: 'Wie ich den Wald von 1300 schätze' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wie ich den Wald von 1300 schätze');
    await expect(page.getByRole('link', { name: /Waldgeschichte des Burgholz/ }).first()).toHaveAttribute(
        'href',
        /^https/
    );
    // The licence of the soil map asks for this (ADR 0011).
    await expect(page.getByRole('main')).toContainText('© Geologischer Dienst NRW, 2026, Daten bearbeitet');
    await expect(page.getByRole('link', { name: /^Datenlizenz Deutschland/ })).toBeVisible();
    expect(await violations(page)).toEqual([]);
});
