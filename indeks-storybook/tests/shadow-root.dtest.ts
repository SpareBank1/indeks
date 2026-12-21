import { test, expect, type Page } from '@playwright/test';

const STORY_URL = 'http://localhost:9009/iframe.html?id=oppsett-shadowroot--standard&viewMode=story';

const VARIABLER = [
    '--ix-color-foreground-main-default',
    '--ix-font-size-xl',
    '--ix-border-default',
    '--ix-transition-all',
    '--ix-spacing-md',
] as const;

// Leser variablene på et element inne i shadow rooten. Tom streng betyr udefinert.
async function variabler(page: Page, navn: readonly string[]): Promise<Record<string, string>> {
    await page.goto(STORY_URL);
    const innhold = page.getByTestId('shadow-host').first().getByTestId('innhold');
    await expect(innhold).toBeVisible();
    // Storybook laster Indeks i dokumentet, og variablene derfra arves inn i shadow rooten.
    // Siden rundt en app i en shadow root har ofte ikke Indeks, så CSS-en i dokumentet fjernes.
    await page.evaluate(() => document.querySelectorAll('style, link[rel="stylesheet"]').forEach((el) => el.remove()));
    return innhold.evaluate((el, navn) => {
        const stil = getComputedStyle(el);
        return Object.fromEntries(navn.map((n) => [n, stil.getPropertyValue(n).trim()]));
    }, navn);
}

test.describe('Shadow root', () => {
    test('variablene fra tokens og utils er definert', async ({ page }) => {
        const verdier = await variabler(page, VARIABLER);
        for (const navn of VARIABLER) expect(verdier[navn], navn).not.toBe('');
    });

    test('redusert bevegelse slår av overganger', async ({ page }) => {
        // Playwright-configen setter reducedMotion: 'reduce'.
        const verdier = await variabler(page, ['--ix-transition-all']);
        expect(verdier['--ix-transition-all']).toBe('none');
    });

    test('fokusringen får systemfarge i tvungne farger', async ({ page }, testInfo) => {
        test.skip(!testInfo.project.name.includes('chromium'), 'forcedColors emuleres bare i Chromium');
        await page.emulateMedia({ forcedColors: 'active' });
        const verdier = await variabler(page, ['--ix-outline-color-focus']);
        expect(verdier['--ix-outline-color-focus']).toBe('Highlight');
    });
});
