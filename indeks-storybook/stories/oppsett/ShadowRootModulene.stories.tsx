/// <reference types="vite/client" />
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import css from '@sb1/indeks-css?inline';
import { observeRoot } from '@sb1/indeks-react';

// Modal og Tooltip i en shadow root. Appen registrerer rooten med observeRoot.
const html = `
<style>${css}</style>
<div class="ix-body" style="display: grid; gap: 24px; padding: 48px 24px; justify-items: start">
    <button class="ix-button" data-modal-open="shadow-modal">Åpne modal</button>
    <dialog class="ix-modal" id="shadow-modal" aria-labelledby="shadow-modal-tittel">
        <div class="ix-modal__body">
            <h2 id="shadow-modal-tittel">Tittel</h2>
            <p>Innhold i modalen.</p>
            <button class="ix-button" data-modal-close>Lukk</button>
        </div>
    </dialog>
    <button class="ix-button" data-variant="secondary" data-tooltip="Hjelpetekst">Info</button>
</div>`;

function ShadowRootModulene() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const host = ref.current;
        if (!host || host.shadowRoot) return;
        const root = host.attachShadow({ mode: 'open' });
        observeRoot(root);
        root.innerHTML = html;
    }, []);
    return <div ref={ref} data-testid="shadow-host" />;
}

const meta = {
    title: 'Oppsett/ShadowRootModulene',
    component: ShadowRootModulene,
} satisfies Meta<typeof ShadowRootModulene>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};
