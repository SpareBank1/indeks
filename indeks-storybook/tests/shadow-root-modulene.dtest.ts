import { test, expect, type Locator, type Page } from '@playwright/test';

const STORY_URL = 'http://localhost:9009/iframe.html?id=oppsett-shadowrootmodulene--standard&viewMode=story';

// Storyen rendres i lys og mørk modus, så hver test bruker den første kopien.
async function rot(page: Page): Promise<Locator> {
    await page.goto(STORY_URL);
    const host = page.getByTestId('shadow-host').first();
    await host.getByRole('button', { name: 'Åpne modal' }).waitFor();
    return host;
}

test.describe('Modal og Tooltip i en shadow root', () => {
    test('Modal åpnes med data-modal-open, låser scroll og lukkes med Escape', async ({ page }) => {
        const r = await rot(page);
        await r.getByRole('button', { name: 'Åpne modal' }).click();
        const dialog = r.getByRole('dialog', { name: 'Tittel' });
        await expect(dialog).toBeVisible();
        await expect(dialog).toBeFocused();
        expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    });

    test('Modal lukkes med data-modal-close', async ({ page }) => {
        const r = await rot(page);
        await r.getByRole('button', { name: 'Åpne modal' }).click();
        await r.getByRole('button', { name: 'Lukk' }).click();
        await expect(r.getByRole('dialog')).toBeHidden();
    });

    test('Tooltip vises i rooten ved fokus og beskriver triggeren', async ({ page }) => {
        const r = await rot(page);
        const trigger = r.getByRole('button', { name: 'Info' });
        await trigger.focus();
        const tip = r.getByRole('tooltip');
        await expect(tip).toBeVisible();
        await expect(tip).toHaveText('Hjelpetekst');
        await expect(trigger).toHaveAccessibleDescription('Hjelpetekst');
        // Tipsboksen har Indeks-CSS-en, som bare finnes i rooten.
        expect(await tip.evaluate((el) => getComputedStyle(el).position)).toBe('fixed');

        await page.keyboard.press('Escape');
        await expect(tip).toBeHidden();
    });
});
