import { test, expect, type Locator, type Page } from '@playwright/test';

const STORY_URL = 'http://localhost:9009/iframe.html?id=oppsett-shadowrootkomponenter--standard&viewMode=story';

// Storyen rendres i lys og mørk modus, så hver test bruker den første kopien.
async function rot(page: Page): Promise<Locator> {
    await page.goto(STORY_URL);
    const host = page.getByTestId('shadow-host').first();
    await host.getByRole('button', { name: 'Handlinger' }).waitFor();
    return host;
}

test.describe('Web components i en shadow root', () => {
    // eslint-disable-next-line no-empty-pattern -- Playwright krever objekt-destrukturering
    test.beforeEach(async ({ }, testInfo) => {
        test.skip(testInfo.project.name.startsWith('mobile'), 'Klikk utenfor og kalenderpopup gjelder desktop');
    });

    test('Combobox: klikk i feltet lar lista stå åpen, klikk utenfor lukker', async ({ page }) => {
        const r = await rot(page);
        const input = r.getByRole('combobox', { name: 'Land' });
        await input.click();
        await input.press('ArrowDown');
        const listbox = r.getByRole('listbox');
        await expect(listbox).toBeVisible();

        await input.click();
        await expect(listbox).toBeVisible();

        await r.getByTestId('utenfor').click();
        await expect(listbox).toBeHidden();
    });

    test('Combobox: valg med mus setter verdien', async ({ page }) => {
        const r = await rot(page);
        const input = r.getByRole('combobox', { name: 'Land' });
        await input.click();
        await input.press('ArrowDown');
        await r.getByRole('option', { name: /Sverige/ }).click();
        await expect(input).toHaveValue('Sverige');
    });

    test('DateField: fokus flyttes inn i kalenderen, og den lukkes ved klikk utenfor', async ({ page }) => {
        const r = await rot(page);
        await r.getByRole('button', { name: 'Åpne kalender' }).click();
        const dialog = r.getByRole('dialog', { name: 'Velg dato' });
        await expect(dialog).toBeVisible();
        await expect(r.getByRole('button', { name: /14\. mars 2025/ })).toBeFocused();

        await r.getByRole('button', { name: /15\. mars 2025/ }).focus();
        await expect(dialog).toBeVisible();

        await r.getByTestId('utenfor').click();
        await expect(dialog).toBeHidden();
    });

    // Dropdown og Popover lukker seg også ved focusout, og et klikk på tekst inni flytter
    // fokus til body. Det gjør de i vanlig DOM også, så her sendes bare pointerdown.
    test('Dropdown: pointerdown i menyen lar den stå åpen, klikk utenfor lukker', async ({ page }) => {
        const r = await rot(page);
        await r.getByRole('button', { name: 'Handlinger' }).click();
        const meny = r.locator('.ix-dropdown__menu');
        await expect(meny).toBeVisible();

        await r.locator('.ix-dropdown__divider').dispatchEvent('pointerdown');
        await expect(meny).toBeVisible();

        await r.getByTestId('utenfor').click();
        await expect(meny).toBeHidden();
    });

    test('Popover: pointerdown i innholdet lar den stå åpen, klikk utenfor lukker', async ({ page }) => {
        const r = await rot(page);
        await r.getByRole('button', { name: 'Åpne popover' }).click();
        const innhold = r.locator('.ix-popover__content');
        await expect(innhold).toBeVisible();

        await r.getByText('Forklarende tekst.').dispatchEvent('pointerdown');
        await expect(innhold).toBeVisible();

        await r.getByTestId('utenfor').click();
        await expect(innhold).toBeHidden();
    });

    test('Tabs: aria-controls finner panelet i rooten', async ({ page }) => {
        const r = await rot(page);
        await r.getByRole('tab', { name: 'Detaljer' }).click();
        await expect(r.getByRole('tabpanel')).toHaveText('Detaljer-innhold');
        await r.getByRole('tab', { name: 'Oversikt' }).click();
        await expect(r.getByRole('tabpanel')).toHaveText('Oversikt-innhold');
    });
});
