import AxeBuilder from '@axe-core/playwright';

import type { Page } from '@playwright/test';

/** Everything axe finds against WCAG 2.2 A and AA (ADR 0013). */
export async function violations(page: Page) {
    const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    return result.violations;
}
