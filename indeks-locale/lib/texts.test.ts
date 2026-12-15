import { afterEach, describe, expect, it } from 'vitest';
import { createTexts } from './texts';

const texts = createTexts({
    close: { nb: 'Lukk', nn: 'Lukk', en: 'Close' },
    page: {
        nb: (n: number) => `Side ${n}`,
        nn: (n: number) => `Side ${n}`,
        en: (n: number) => `Page ${n}`,
    },
});

afterEach(() => {
    document.documentElement.removeAttribute('lang');
});

describe('createTexts', () => {
    it('gir tekstene for språket', () => {
        expect(texts('en').close).toBe('Close');
        expect(texts('en').page(2)).toBe('Page 2');
    });

    it('bruker <html lang> uten argument', () => {
        document.documentElement.lang = 'en-GB';
        expect(texts().close).toBe('Close');
    });

    it('bruker bokmål uten lang', () => {
        expect(texts().page(3)).toBe('Side 3');
    });

    it('gir bokmål for ukjente verdier fra JS', () => {
        expect(texts('sv' as never).close).toBe('Lukk');
    });

    it('lager tekstene for et språk bare én gang', () => {
        expect(texts('nn')).toBe(texts('nn'));
    });
});
