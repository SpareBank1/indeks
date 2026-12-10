import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * `<ix-calendar>` har ingen React-wrapper ennå. Den brukes inne i DateField, så
 * storyene viser web componenten direkte.
 *
 * Alle storyene viser mai 2026, en måned som har vært. Uten `value` viser
 * kalenderen måneden med dagens dato, og da ville skjermbildene endret seg
 * fra måned til måned.
 */
const meta = {
    title: 'Form/Calendar',
    tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {
    render: () => <ix-calendar value="2026-05-15"></ix-calendar>,
};

export const MedMinMaks: Story = {
    render: () => <ix-calendar value="2026-05-15" min="2026-05-05" max="2026-05-28"></ix-calendar>,
};

/** Helligdagene i mai 2026, slik en forfallsdato kunne vært sperret. */
export const MedSperredeDatoer: Story = {
    render: () => (
        <ix-calendar value="2026-05-15" data-disabled-dates="2026-05-01, 2026-05-14, 2026-05-17, 2026-05-25"></ix-calendar>
    ),
};

export const Nynorsk: Story = {
    render: () => (
        <div lang="nn-NO">
            <ix-calendar value="2026-05-15"></ix-calendar>
        </div>
    ),
};

export const Engelsk: Story = {
    render: () => <ix-calendar value="2026-05-15" lang="en-GB"></ix-calendar>,
};

export const MedEgneTekster: Story = {
    render: () => (
        <ix-calendar
            value="2026-05-15"
            data-prev-label="Gå til forrige måned"
            data-next-label="Gå til neste måned"
            data-month-label="Velg måned"
            data-year-label="Velg år"
            data-today-label="Velg dagens dato"
        ></ix-calendar>
    ),
};
