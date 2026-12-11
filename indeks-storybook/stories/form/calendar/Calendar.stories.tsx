import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * `<ix-calendar>` har ingen React-wrapper ennå. Den brukes inne i DateField, så
 * storyene viser web componenten direkte.
 *
 * Storyene tar utgangspunkt i dagens dato, så du ser rammen rundt i dag.
 * Datoene regnes ut i `render`, så de stemmer også når Storybook står åpen
 * over midnatt etter en ny innlasting.
 */
const meta = {
    title: 'Form/Calendar',
    tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function iso(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function fromToday(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return iso(date);
}

/** En dato noen dager unna i samme måned, så både i dag og valgt dato synes. */
function selectedNearToday(): string {
    return fromToday(new Date().getDate() <= 20 ? 4 : -4);
}

/** Lørdager og søndager i måneden til dagens dato. */
function weekendsThisMonth(): string {
    const now = new Date();
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Array.from({ length: days }, (_, index) => new Date(now.getFullYear(), now.getMonth(), index + 1))
        .filter((date) => date.getDay() === 0 || date.getDay() === 6)
        .map(iso)
        .join(', ');
}

export const Standard: Story = {
    render: () => <ix-calendar></ix-calendar>,
};

export const MedValgtDato: Story = {
    render: () => <ix-calendar value={selectedNearToday()}></ix-calendar>,
};

/** En uke bakover og to uker fram fra i dag. */
export const MedMinMaks: Story = {
    render: () => <ix-calendar min={fromToday(-7)} max={fromToday(14)}></ix-calendar>,
};

/** Helgene i måneden, slik en forfallsdato kunne vært sperret. */
export const MedSperredeDatoer: Story = {
    render: () => <ix-calendar data-disabled-dates={weekendsThisMonth()}></ix-calendar>,
};

export const Nynorsk: Story = {
    render: () => (
        <div lang="nn-NO">
            <ix-calendar></ix-calendar>
        </div>
    ),
};

export const Engelsk: Story = {
    render: () => <ix-calendar lang="en-GB"></ix-calendar>,
};

export const MedEgneTekster: Story = {
    render: () => (
        <ix-calendar
            data-prev-label="Gå til forrige måned"
            data-next-label="Gå til neste måned"
            data-month-label="Velg måned"
            data-year-label="Velg år"
            data-today-label="Velg dagens dato"
        ></ix-calendar>
    ),
};
