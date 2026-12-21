/// <reference types="vite/client" />
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import css from '@sb1/indeks-css?inline';

// Apper i en shadow root laster Indeks-CSS-en inne i rooten. Der treffer :root ingenting,
// så variablene må også settes på :host.
function ShadowRootDemo() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const host = ref.current;
        if (!host || host.shadowRoot) return;
        host.attachShadow({ mode: 'open' }).innerHTML = `
            <style>${css}</style>
            <div class="ix-body">
                <p class="ix-text-xl ix-border-default ix-p-md" data-testid="innhold">Tekst i en shadow root</p>
            </div>`;
    }, []);
    return <div ref={ref} data-testid="shadow-host" />;
}

const meta = {
    title: 'Oppsett/ShadowRoot',
    component: ShadowRootDemo,
} satisfies Meta<typeof ShadowRootDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};
