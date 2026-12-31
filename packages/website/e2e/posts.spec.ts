import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { openList } from './phone.ts';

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
    await page.goto('/karte#363700,5680000,6');
    await openList(page);
    await page.getByRole('button', { name: /^Hof zu Düssel/ }).click();
    const card = page.getByRole('dialog', { name: 'Hof zu Düssel' });
    await expect(card).toContainText('Eigene Annahme');
    await card.getByRole('link', { name: 'So gehe ich vor' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wie ich Einwohner schätze');
    expect(await violations(page)).toEqual([]);
});

test('every post is listed by kind, and its sources are links', async ({ page }) => {
    await page.goto('/posts');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Beiträge');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['So gehe ich vor', 'Blog']);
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

test('the start page says the site is under construction and leads to the map', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('main')).toContainText('Proof of Concept');
    expect(await violations(page)).toEqual([]);
    await page.getByRole('link', { name: 'Zur Karte' }).click();
    await expect(page).toHaveURL(/\/karte(#.*)?$/);
    await expect(page.getByRole('application', { name: /^Karte/ })).toBeVisible();
});

test('a post shows its images, each with a description and a caption', async ({ page }) => {
    await page.goto('/posts/strassen-nachgezeichnet');
    const images = page.getByRole('main').getByRole('img');
    await expect(images).toHaveCount(6);
    await expect(page.locator('figcaption')).toHaveCount(6);
    for (const image of await images.all()) {
        await expect(image).toHaveAttribute('alt', /.{20}/);
        await image.scrollIntoViewIfNeeded();
        await expect(image).not.toHaveJSProperty('naturalWidth', 0);
    }
    expect(await violations(page)).toEqual([]);
});

test('a blog post says its kind and date and leads back to all posts', async ({ page }) => {
    await page.goto('/posts');
    await page.getByRole('link', { name: 'Eine Karte wie eine bestickte Buchseite' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eine Karte wie eine bestickte Buchseite');
    await expect(page.getByRole('main')).toContainText('Blog · 28. Dezember 2026');
    expect(await violations(page)).toEqual([]);
    await page.getByRole('link', { name: 'Beiträge' }).click();
    await expect(page).toHaveURL(/\/posts$/);
});

test('the images of a post load and say what they show', async ({ page }) => {
    await page.goto('/posts/boden');
    const images = page.getByRole('figure').getByRole('img');
    await expect(images).toHaveCount(5);
    for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveAttribute('alt', /\S/);
        await expect(image).toHaveJSProperty('naturalWidth', 1280);
        await expect(image).toHaveJSProperty('naturalHeight', 960);
    }
    // The licence of the soil map asks for this (ADR 0011).
    await expect(page.getByRole('main')).toContainText('© Geologischer Dienst NRW, 2026, Daten bearbeitet');
    expect(await violations(page)).toEqual([]);
});
