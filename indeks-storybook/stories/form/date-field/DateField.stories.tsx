import type { Meta, StoryObj } from '@storybook/react-vite';

import { DateField } from '@sb1/indeks-react';

const meta = {
    title: 'Form/DateField',
    component: DateField,
    tags: ['autodocs'],
    args: {
        label: 'Fødselsdato',
        placeholder: 'dd.mm.åååå',
        description: 'dd.mm.åååå',
    },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const MedForhåndsvalgtVerdi: Story = {
    args: {
        defaultValue: '1990-05-17',
    },
};

export const MedMinMaks: Story = {
    args: {
        min: '2020-01-01',
        max: '2030-12-31',
        description: 'Velg en dato i 2020-tallet',
    },
};

export const MedFeilmelding: Story = {
    args: {
        errorMessage: 'Du må oppgi en gyldig dato',
    },
};

export const Påkrevd: Story = {
    args: {
        required: true,
    },
};

/**
 * Disabled-elementer er unntatt fra WCAG 1.4.3 kontrastkrav.
 */
export const Deaktivert: Story = {
    args: {
        disabled: true,
        defaultValue: '1990-05-17',
    },
};

/**
 * Med `nativePickerOnMobile` åpner et tapp hvor som helst i feltet enhetens
 * innebygde datovelger. Flagget er kun aktivt på touch-enheter — på desktop har
 * det ingen effekt. Test med mobil-emulering.
 */
export const MobilVelger: Story = {
    args: {
        nativePickerOnMobile: true,
    },
};

/**
 * Kalenderknappen åpner Indeks-kalenderen på alle enheter. Standard er `auto`:
 * kalenderen ved presis peker og minst 768 px bred skjerm, ellers nettleserens.
 * Datoen er fast, så skjermbildetestene blir like hver dag.
 */
export const Kalender: Story = {
    args: {
        label: 'Avreisedato',
        description: 'dd.mm.åååå',
        picker: 'calendar',
        defaultValue: '2025-03-14',
        min: '2025-03-03',
        max: '2025-06-30',
        disabledDates: ['2025-03-17', '2025-03-18', '2025-03-19'],
    },
};

/** Alltid nettleserens egen velger, også på desktop. */
export const NettleserensVelger: Story = {
    args: {
        picker: 'native',
    },
};

export const MedTooltip: Story = {
    args: {
        tooltip: 'Vi bruker fødselsdato for å bekrefte identiteten din',
        tooltipLabel: 'Mer informasjon om Fødselsdato',
    },
};

/**
 * Ren HTML uten React-wrapper. Forfatteren skriver kun `.ix-text-field` med den
 * synlige inputen (`data-format="date"`) — web componenten `<ix-date-field>`
 * genererer selv kalenderknappen og den overlagte native date-inputen.
 */
export const HTML: Story = {
    render: () => (
        <ix-field>
            <label htmlFor="fodt-html">Fødselsdato</label>
            <span data-field="description">dd.mm.åååå</span>
            <ix-date-field class="ix-date-field" name="fodt">
                <div className="ix-text-field">
                    <input id="fodt-html" inputMode="numeric" data-format="date" placeholder="dd.mm.åååå" />
                </div>
            </ix-date-field>
            <span data-field="error" aria-live="polite" />
        </ix-field>
    ),
};
