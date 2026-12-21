/// <reference types="vite/client" />
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import css from '@sb1/indeks-css?inline';

// Web componentene i en shadow root, slik apper som legger seg i en, bruker dem.
// Scriptet er lastet på siden, så elementene er definert.
const html = `
<style>${css}</style>
<div class="ix-body" style="display: grid; gap: 24px; padding: 24px; min-height: 900px; align-content: start">
    <ix-field>
        <label>Land</label>
        <ix-combobox data-no-hits-text="Ingen treff">
            <div class="ix-text-field">
                <input placeholder="Søk …" />
                <button class="ix-combobox__toggle"></button>
            </div>
            <div class="ix-combobox__listbox">
                <div class="ix-combobox__option" data-value="47">
                    <span class="ix-combobox__option-check" aria-hidden="true"></span>
                    <span class="ix-combobox__option-label">Norge</span>
                </div>
                <div class="ix-combobox__option" data-value="46">
                    <span class="ix-combobox__option-check" aria-hidden="true"></span>
                    <span class="ix-combobox__option-label">Sverige</span>
                </div>
            </div>
            <div class="ix-combobox__no-hits" role="status" hidden>Ingen treff</div>
            <select data-field="native" hidden></select>
        </ix-combobox>
    </ix-field>

    <ix-field>
        <label>Avreisedato</label>
        <ix-date-field data-picker="calendar" value="2025-03-14">
            <div class="ix-text-field">
                <input inputmode="numeric" data-format="date" />
            </div>
        </ix-date-field>
    </ix-field>

    <ix-dropdown>
        <button class="ix-button" data-variant="secondary">Handlinger</button>
        <div class="ix-dropdown__menu">
            <button class="ix-dropdown__item">Rediger</button>
            <hr class="ix-dropdown__divider" />
            <button class="ix-dropdown__item" data-danger>Slett</button>
        </div>
    </ix-dropdown>

    <ix-popover placement="bottom">
        <button class="ix-button">Åpne popover</button>
        <div class="ix-popover__content">
            <div class="ix-popover__heading">Overskrift</div>
            <div class="ix-popover__body">Forklarende tekst.</div>
        </div>
    </ix-popover>

    <ix-tabs class="ix-tabs">
        <ix-tab-list>
            <ix-tab aria-controls="panel-oversikt">Oversikt</ix-tab>
            <ix-tab aria-controls="panel-detaljer">Detaljer</ix-tab>
        </ix-tab-list>
        <ix-tab-panel id="panel-detaljer">Detaljer-innhold</ix-tab-panel>
        <ix-tab-panel id="panel-oversikt">Oversikt-innhold</ix-tab-panel>
    </ix-tabs>

    <p data-testid="utenfor">Tekst utenfor komponentene.</p>
</div>`;

function ShadowRootKomponenter() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const host = ref.current;
        if (!host || host.shadowRoot) return;
        host.attachShadow({ mode: 'open' }).innerHTML = html;
    }, []);
    return <div ref={ref} data-testid="shadow-host" />;
}

const meta = {
    title: 'Oppsett/ShadowRootKomponenter',
    component: ShadowRootKomponenter,
} satisfies Meta<typeof ShadowRootKomponenter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};
