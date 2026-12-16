import { createRef } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Tabs } from './Tabs';

function renderBasic(props: Partial<React.ComponentProps<typeof Tabs>> = {}) {
    return render(
        <Tabs {...props}>
            <Tabs.List aria-label="Kontoinformasjon">
                <Tabs.Tab value="oversikt">Oversikt</Tabs.Tab>
                <Tabs.Tab value="detaljer">Detaljer</Tabs.Tab>
                <Tabs.Tab value="historikk">Historikk</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="oversikt">Oversikt-innhold</Tabs.Panel>
            <Tabs.Panel value="detaljer">Detaljer-innhold</Tabs.Panel>
            <Tabs.Panel value="historikk">Historikk-innhold</Tabs.Panel>
        </Tabs>,
    );
}

describe('Tabs — rendering', () => {
    it('rendrer tablist, faner og paneler med riktige roller', () => {
        renderBasic();
        expect(screen.getByRole('tablist')).toBeTruthy();
        expect(screen.getAllByRole('tab')).toHaveLength(3);
        // Skjulte paneler er ikke i a11y-treet; kun det valgte er synlig
        expect(screen.getByRole('tabpanel')).toBeTruthy();
    });

    it('setter aria-label på tab-lista', () => {
        renderBasic();
        expect(screen.getByRole('tablist').getAttribute('aria-label')).toBe('Kontoinformasjon');
    });

    it('sender className videre til ix-tabs-roten', () => {
        const { container } = renderBasic({ className: 'egen-klasse' });
        const root = container.querySelector('ix-tabs');
        expect(root?.classList.contains('ix-tabs')).toBe(true);
        expect(root?.classList.contains('egen-klasse')).toBe(true);
    });

    it('setter ingen klasse på delene, CSS-en treffer custom elementene', () => {
        const { container } = renderBasic();
        for (const el of container.querySelectorAll('ix-tab-list, ix-tab, ix-tab-panel')) {
            expect(el.hasAttribute('class')).toBe(false);
        }
    });
});

describe('Tabs — initial valg', () => {
    it('velger første fane som default', () => {
        renderBasic();
        expect(screen.getByRole('tab', { name: 'Oversikt' }).getAttribute('aria-selected')).toBe('true');
        expect(screen.getByRole('tabpanel').textContent).toBe('Oversikt-innhold');
    });

    it('respekterer defaultValue', () => {
        renderBasic({ defaultValue: 'detaljer' });
        expect(screen.getByRole('tab', { name: 'Detaljer' }).getAttribute('aria-selected')).toBe('true');
        expect(screen.getByRole('tabpanel').textContent).toBe('Detaljer-innhold');
    });

    it('respekterer kontrollert value', () => {
        renderBasic({ value: 'detaljer' });
        expect(screen.getByRole('tab', { name: 'Detaljer' }).getAttribute('aria-selected')).toBe('true');
    });
});

describe('Tabs — interaksjon og onChange', () => {
    it('kaller onChange med value når en fane klikkes', () => {
        const onChange = vi.fn();
        renderBasic({ onChange });
        fireEvent.click(screen.getByRole('tab', { name: 'Detaljer' }));
        expect(onChange).toHaveBeenCalledWith('detaljer');
    });

    it('bytter panel ved klikk (ukontrollert)', () => {
        renderBasic();
        fireEvent.click(screen.getByRole('tab', { name: 'Detaljer' }));
        expect(screen.getByRole('tabpanel').textContent).toBe('Detaljer-innhold');
    });
});

describe('Tabs — kontrollert', () => {
    it('speiler ny value inn i aria-selected når den endres', async () => {
        const { rerender } = renderBasic({ value: 'oversikt' });
        expect(screen.getByRole('tab', { name: 'Oversikt' }).getAttribute('aria-selected')).toBe('true');

        rerender(
            <Tabs value="detaljer">
                <Tabs.List aria-label="Kontoinformasjon">
                    <Tabs.Tab value="oversikt">Oversikt</Tabs.Tab>
                    <Tabs.Tab value="detaljer">Detaljer</Tabs.Tab>
                    <Tabs.Tab value="historikk">Historikk</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="oversikt">Oversikt-innhold</Tabs.Panel>
                <Tabs.Panel value="detaljer">Detaljer-innhold</Tabs.Panel>
                <Tabs.Panel value="historikk">Historikk-innhold</Tabs.Panel>
            </Tabs>,
        );

        expect(screen.getByRole('tab', { name: 'Detaljer' }).getAttribute('aria-selected')).toBe('true');
        expect(screen.getByRole('tab', { name: 'Oversikt' }).getAttribute('aria-selected')).toBe('false');
        // Panelvisning reconcile-s av WC-ens MutationObserver (mikrotask).
        await waitFor(() => expect(screen.getByRole('tabpanel').textContent).toBe('Detaljer-innhold'));
    });
});

describe('Tabs — HTML-attributter', () => {
    it('sender HTML-attributter videre til alle delene', () => {
        render(
            <Tabs data-testid="tabs" id="konto" lang="nb">
                <Tabs.List data-testid="liste" id="liste-id">
                    <Tabs.Tab value="a" data-testid="tab" id="tab-a" aria-describedby="hint">
                        A
                    </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="a" data-testid="panel" id="panel-a" style={{ color: 'red' }}>
                    Innhold
                </Tabs.Panel>
            </Tabs>,
        );
        expect(screen.getByTestId('tabs').id).toBe('konto');
        expect(screen.getByTestId('tabs').getAttribute('lang')).toBe('nb');
        expect(screen.getByTestId('liste').id).toBe('liste-id');
        expect(screen.getByTestId('tab').id).toBe('tab-a');
        expect(screen.getByTestId('tab').getAttribute('aria-describedby')).toBe('hint');
        expect(screen.getByTestId('panel').id).toBe('panel-a');
        expect(screen.getByTestId('panel').style.color).toBe('red');
    });

    it('lar ref peke på elementet i alle delene', () => {
        const refs = {
            tabs: createRef<HTMLElement>(),
            liste: createRef<HTMLElement>(),
            tab: createRef<HTMLElement>(),
            panel: createRef<HTMLElement>(),
        };
        const { container } = render(
            <Tabs ref={refs.tabs}>
                <Tabs.List ref={refs.liste}>
                    <Tabs.Tab value="a" ref={refs.tab}>
                        A
                    </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="a" ref={refs.panel}>
                    Innhold
                </Tabs.Panel>
            </Tabs>,
        );
        expect(refs.tabs.current).toBe(container.querySelector('ix-tabs'));
        expect(refs.liste.current).toBe(container.querySelector('ix-tab-list'));
        expect(refs.tab.current).toBe(container.querySelector('ix-tab'));
        expect(refs.panel.current).toBe(container.querySelector('ix-tab-panel'));
    });

    it('beholder klassene når className sendes inn', () => {
        const { container } = render(
            <Tabs className="egen">
                <Tabs.List className="egen">
                    <Tabs.Tab value="a" className="egen">
                        A
                    </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="a" className="egen">
                    Innhold
                </Tabs.Panel>
            </Tabs>,
        );
        expect(container.querySelector('ix-tabs')?.getAttribute('class')).toBe('ix-tabs egen');
        expect(container.querySelector('ix-tab')?.getAttribute('class')).toBe('egen');
    });

    it('overskriver ikke native aria-label', () => {
        render(
            <Tabs>
                <Tabs.List aria-label="Liste">
                    <Tabs.Tab value="a" aria-label="Ikonfane">
                        A
                    </Tabs.Tab>
                </Tabs.List>
            </Tabs>,
        );
        expect(screen.getByRole('tablist').getAttribute('aria-label')).toBe('Liste');
        expect(screen.getByRole('tab').getAttribute('aria-label')).toBe('Ikonfane');
    });
});
