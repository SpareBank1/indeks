import { act, cleanup, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { LocaleProvider, useLocale } from './react';

function Probe() {
    const ref = useRef<HTMLSpanElement>(null);
    return (
        <span ref={ref} data-testid="probe">
            {useLocale(ref)}
        </span>
    );
}

function HtmlProbe() {
    return <span data-testid="probe">{useLocale()}</span>;
}

afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute('lang');
});

describe('useLocale', () => {
    it('bruker <html lang> uten ref', () => {
        document.documentElement.lang = 'nn-NO';
        render(<HtmlProbe />);
        expect(screen.getByTestId('probe').textContent).toBe('nn');
    });

    it('bruker nærmeste lang når elementet finnes', () => {
        render(
            <div lang="en-GB">
                <Probe />
            </div>
        );
        expect(screen.getByTestId('probe').textContent).toBe('en');
    });

    it('rendrer på nytt når lang endres', async () => {
        render(
            <div lang="nb-NO" data-testid="section">
                <Probe />
            </div>
        );
        await act(async () => {
            screen.getByTestId('section').setAttribute('lang', 'en-GB');
        });
        expect(screen.getByTestId('probe').textContent).toBe('en');
    });

    it('oppdaterer alle komponentene når lang endres', async () => {
        render(
            <div lang="nb-NO" data-testid="section">
                <Probe />
                <Probe />
            </div>
        );
        await act(async () => {
            screen.getByTestId('section').setAttribute('lang', 'nn-NO');
        });
        expect(screen.getAllByTestId('probe').map((el) => el.textContent)).toEqual(['nn', 'nn']);
    });

    it('bruker bokmål på serveren uten LocaleProvider', () => {
        expect(renderToString(<HtmlProbe />)).toContain('>nb<');
    });

    it('bruker LocaleProvider på serveren', () => {
        expect(
            renderToString(
                <LocaleProvider lang="nn-NO">
                    <HtmlProbe />
                </LocaleProvider>
            )
        ).toContain('>nn<');
    });

    it('lang i dokumentet vinner over LocaleProvider i nettleseren', () => {
        render(
            <LocaleProvider lang="nn-NO">
                <div lang="en-GB">
                    <Probe />
                </div>
            </LocaleProvider>
        );
        expect(screen.getByTestId('probe').textContent).toBe('en');
    });

    it('bruker LocaleProvider når dokumentet ikke har lang', () => {
        render(
            <LocaleProvider lang="en-GB">
                <Probe />
            </LocaleProvider>
        );
        expect(screen.getByTestId('probe').textContent).toBe('en');
    });
});
