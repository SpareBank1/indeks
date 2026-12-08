import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Combobox, formatAccountNumber, formatAmount, type ComboboxProps } from '@sb1/indeks-react';

/**
 * Probe: en kontovelger bygd som mønster på Combobox og formatterne, uten
 * endringer i Combobox. Storyen viser hva som virker i dag, og hva som må til
 * for å gjøre det samme som kontovelgeren i FFE.
 */

type Konto = { nummer: string; navn: string; saldo: number };

const kontoer: Konto[] = [
    { nummer: '12345678901', navn: 'Brukskonto', saldo: 12_345.67 },
    { nummer: '12345678902', navn: 'Regningskonto', saldo: 4_210 },
    { nummer: '12345678903', navn: 'Sparekonto', saldo: 152_000.5 },
    { nummer: '12345678904', navn: 'BSU', saldo: 27_500 },
    { nummer: '12345678905', navn: 'Feriekonto', saldo: -899.9 },
];

const tilOptions = (liste: Konto[]) =>
    liste.map((k) => ({
        value: k.nummer,
        label: k.navn,
        description: `${formatAccountNumber(k.nummer)} · ${formatAmount(k.saldo)}`,
    }));

type KontovelgerProps = Omit<ComboboxProps, 'options' | 'value' | 'onChange'> & { kontoer: Konto[] };

function Kontovelger({ kontoer: liste, ...props }: KontovelgerProps) {
    const [valgt, setValgt] = useState<string | string[]>(props.multiple ? [] : '');
    const konto = typeof valgt === 'string' ? liste.find((k) => k.nummer === valgt) : undefined;
    return (
        <div style={{ maxWidth: '24rem', minHeight: '380px' }}>
            <Combobox {...props} options={tilOptions(liste)} value={valgt} onChange={(e) => setValgt(e.target.value)} />
            {konto && (
                <p className="ix-text" data-size="sm" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                    <span>{formatAccountNumber(konto.nummer)}</span>
                    <span>{formatAmount(konto.saldo)}</span>
                </p>
            )}
        </div>
    );
}

const meta = {
    title: 'Mønstre/Kontovelger (probe)',
    component: Kontovelger,
    args: {
        label: 'Fra konto',
        placeholder: 'Søk på navn eller kontonummer …',
        noHitsText: 'Ingen kontoer passer søket',
        toggleLabel: 'Vis kontoer',
        resultsText: '{n} kontoer',
        kontoer,
    },
} satisfies Meta<typeof Kontovelger>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const IngenKontoer: Story = {
    name: 'Ingen kontoer',
    args: {
        kontoer: [],
        description: 'Du har ingen kontoer du kan overføre fra.',
    },
};

export const MedFeilmelding: Story = {
    args: {
        errorMessage: 'Velg en konto',
        required: true,
    },
};

export const Flervalg: Story = {
    args: {
        label: 'Kontoer i rapporten',
        multiple: true,
        removeChipLabel: 'fjern',
        chipsLabel: 'Valgte kontoer',
        arrowHintText: 'Bruk piltastene for å flytte mellom valgte kontoer',
    },
};
