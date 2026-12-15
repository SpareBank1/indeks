import { act, cleanup, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useLocale } from './react';

function Probe() {
    const ref = useRef<HTMLSpanElement>(null);
    return <span ref={ref} data-testid="probe">{useLocale(ref)}</span>;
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
            </div>,
        );
        expect(screen.getByTestId('probe').textContent).toBe('en');
    });

    it('rendrer på nytt når lang endres', async () => {
        render(
            <div lang="nb-NO" data-testid="section">
                <Probe />
            </div>,
        );
        await act(async () => {
            screen.getByTestId('section').setAttribute('lang', 'en-GB');
        });
        expect(screen.getByTestId('probe').textContent).toBe('en');
    });
});
