import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

// Allowlist: bare story-titler som er oppført her blir testet.
// Legg til nye titler etter hvert som komponenter er klare for skjermbilde- og UU-testing.
const ALLOWED_STORY_TITLES: string[] = [
    'Form/TextField',
    'Form/TextArea',
    'Form/Label',
    'Form/Select',
    'Form/ValidationMessage',
    'Form/RadioGroup',
    'Form/Checkbox',
    'Form/CheckboxGroup',
    'Form/Combobox',
    'Form/Calendar',
    'Form/DateField',
    'Form/PhoneNumberField',
    'Form/ToggleSwitch',
    'Icons/Icon',
    'Components/Accordion',
    'Components/Button',
    'Components/Card',
    'Components/Chip',
    'Components/DropdownMenu',
    'Components/InteractiveIcon',
    'Components/Message',
    'Components/Modal',
    'Components/Pagination',
    'Components/Popover',
    'Components/ReadMore',
    'Components/ListCard',
    'Components/Row',
    'Components/ProgressBar',
    'Components/Spinner',
    'Components/Table',
    'Components/Tabs',
    'Components/Tag',
    'Layout/Divider',
    'Layout/Grid',
    'Layout/HStack',
    'Layout/VStack',
    'Layout/Surface',
    'Typography/Overskrift',
    'Typography/Text',
];

// Profilrotasjon — mobil prioritert. Hver story testes mot 1 profil (stabil via hash).
// Legg til profilnavn som tag på en story for å overstyre, f.eks. tags: ['mobile-webkit'].
const PROFILE_ROTATION = ['mobile-chromium', 'mobile-webkit', 'desktop-chromium', 'desktop-webkit', 'desktop-firefox'];

function stableProfileIndex(storyId: string): number {
    let hash = 0;
    for (const ch of storyId) {
        hash = ((hash << 5) - hash + ch.charCodeAt(0)) | 0;
    }
    return Math.abs(hash) % PROFILE_ROTATION.length;
}

// Språkrotasjon. Storyene får språk etter plassen sin i komponenten, ikke etter hash,
// så hver komponent med minst tre stories blir testet på alle språkene.
// Tag `lang-nb-NO`, `lang-nn-NO` eller `lang-en-GB` overstyrer.
const LANG_ROTATION = ['nb-NO', 'nn-NO', 'en-GB'];

function getAssignedLang(story: StoryEntry, index: number): string {
    const tagOverride = LANG_ROTATION.find((lang) => story.tags?.includes(`lang-${lang}`));
    return tagOverride ?? LANG_ROTATION[index % LANG_ROTATION.length];
}

console.log('Fetching stories');

let stories;
try {
    const response = await fetch('http://localhost:9009/index.json');
    stories = await response.json();
} catch (error) {
    throw new Error('Failed to fetch stories: ' + (error instanceof Error ? error.message : String(error)), {
        cause: error,
    });
}

type StoryEntry = {
    id: string;
    name: string;
    title: string;
    type: string;
    tags?: string[];
    [key: string]: unknown;
};

const allStories = Object.values(stories.entries)
    .filter(
        (value): value is StoryEntry =>
            typeof value === 'object' && value !== null && 'type' in value && value['type'] === 'story'
    )
    .reduce((acc: Record<string, StoryEntry[]>, value: StoryEntry) => {
        if (!acc[value.title]) {
            acc[value.title] = [];
        }
        acc[value.title].push(value);
        return acc;
    }, {});

// Filtrer ned til bare de komponentene som er i allowlisten
const componentStories =
    ALLOWED_STORY_TITLES.length > 0
        ? Object.fromEntries(Object.entries(allStories).filter(([title]) => ALLOWED_STORY_TITLES.includes(title)))
        : allStories;

function getAssignedProfiles(story: StoryEntry): string[] {
    const tagOverrides = (story.tags ?? []).filter((t) => PROFILE_ROTATION.includes(t));
    if (tagOverrides.length > 0) return tagOverrides;
    return [PROFILE_ROTATION[stableProfileIndex(story.id)]];
}

test.describe('Test all components', () => {
    Object.entries(componentStories).forEach(([title, stories]) => {
        test.describe(title, () => {
            stories.forEach((story, index) => {
                test(story.name, async ({ page }, testInfo) => {
                    const assignedProfiles = getAssignedProfiles(story);
                    if (!assignedProfiles.includes(testInfo.project.name)) {
                        test.skip();
                        return;
                    }

                    const isMobile = testInfo.project.name.startsWith('mobile-');
                    const device = isMobile ? 'mobile' : 'desktop';
                    const tags = story.tags ?? [];
                    const scheme = tags.includes('scheme-light')
                        ? 'light'
                        : tags.includes('scheme-dark')
                          ? 'dark'
                          : 'both';
                    const lang = getAssignedLang(story, index);
                    console.log(`Testing story: ${story.name} (${device}, ${scheme}, ${lang})`);
                    // Fast klokke, så stories som regner fra «i dag» (Calendar) gir samme skjermbilde hver dag.
                    await page.clock.setFixedTime(new Date('2025-03-10T12:00:00'));
                    await page.goto(
                        `http://localhost:9009/iframe.html?globals=scheme%3A${scheme}%3Bdevice%3A${device}%3Blang%3A${lang}&args=&id=${story.id}&viewMode=story`,
                        {
                            timeout: 10000,
                        }
                    );
                    await page.locator('#storybook-root').isVisible();
                    await page.waitForFunction(() => customElements.get('ix-icon') !== undefined);
                    await page.waitForLoadState('networkidle');

                    const storiesContainer = page.locator('#stories-container');
                    await storiesContainer.waitFor({ state: 'visible' });

                    // `top-layer`-stories (f.eks. Modal åpnet med showModal()) males i
                    // browserens top layer, sentrert i viewporten og utenfor
                    // #stories-container. Et container-skjermbilde ville ikke fange dem, så
                    // vi venter på den åpne dialogen og tar skjermbilde av hele siden.
                    if ((story.tags ?? []).includes('top-layer')) {
                        await page.locator('dialog.ix-modal[open]').waitFor({ state: 'visible' });
                        await expect(page).toHaveScreenshot();
                    } else {
                        await expect(storiesContainer).toHaveScreenshot();
                    }

                    const accessibilityScanResults = await new AxeBuilder({
                        page,
                    })
                        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                        .disableRules(['heading-order', 'page-has-heading-one', 'landmark-one-main', 'region'])
                        // Disabled-elementer er unntatt fra WCAG 1.4.3 kontrastkrav.
                        // TODO: Vurder om vi likevel ønsker tilstrekkelig kontrast på disabled-felter.
                        .exclude('[disabled]')
                        .exclude('[aria-disabled="true"]')
                        .exclude('ix-field:has(:disabled)')
                        .analyze();

                    expect(accessibilityScanResults.violations).toEqual([]);
                });
            });
        });
    });
});
