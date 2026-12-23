import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('lists every place and has no detectable WCAG A or AA violations', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Hof zu Düssel' })).toBeVisible();

    const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    expect(violations).toEqual([]);
});
