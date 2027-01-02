import type { Page } from '@playwright/test';

/** On a phone some controls are folded away. This opens them, elsewhere it does nothing. */
async function unfold(page: Page, name: string) {
    const button = page.getByRole('button', { name, exact: true });
    // The controls are hidden by CSS on a wide screen, so the width decides and not the timing.
    if ((page.viewportSize()?.width ?? 0) >= 800) return;
    if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
    // The list takes room from the map, which centres itself again in the next frames.
    await page.evaluate(
        () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))))
    );
}

export const openList = (page: Page) => unfold(page, 'Liste und Suche');
export const openViews = (page: Page) => unfold(page, 'Ansicht wechseln');
