import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const STORY_URL = 'http://localhost:9009/iframe.html?id=form-datefield--kalender&viewMode=story';

// Fast klokke, så «i dag» og «I dag»-knappen ser like ut hver dag.
test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('mobile'), 'Mobil bruker nettleserens velger');
    await page.clock.setFixedTime(new Date('2025-03-10T12:00:00'));
    await page.goto(STORY_URL);
    await page.getByRole('button', { name: 'Åpne kalender' }).waitFor();
});

test.describe('DateField med kalender', () => {
    test('åpen popup', async ({ page }) => {
        await page.getByRole('button', { name: 'Åpne kalender' }).click();
        const dialog = page.getByRole('dialog', { name: 'Velg dato' });
        await expect(dialog).toBeVisible();
        await expect(page.getByRole('button', { name: /14\. mars 2025/ })).toBeFocused();
        await expect(page).toHaveScreenshot();

        const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
        expect(results.violations).toEqual([]);
    });

    test('tastatur velger dato og lukker popupen', async ({ page }) => {
        const toggle = page.getByRole('button', { name: 'Åpne kalender' });
        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('dialog', { name: 'Velg dato' })).toBeVisible();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('dialog')).toBeHidden();
        await expect(page.getByRole('textbox', { name: 'Avreisedato' })).toHaveValue('15.03.2025');
        await expect(toggle).toBeFocused();
    });

    test('Escape lukker uten å endre verdien', async ({ page }) => {
        const toggle = page.getByRole('button', { name: 'Åpne kalender' });
        await toggle.click();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toBeHidden();
        await expect(page.getByRole('textbox', { name: 'Avreisedato' })).toHaveValue('14.03.2025');
        await expect(toggle).toBeFocused();
    });
});
