import { createTexts } from '@sb1/indeks-locale';
import { afterEach, describe, expect, it } from 'vitest';
import { localizedText } from './locale';

const texts = createTexts({
    close: { nb: 'Lukk', nn: 'Lukk', en: 'Close' },
});

function element(html: string): Element {
    document.body.innerHTML = html;
    return document.querySelector('[data-test]')!;
}

afterEach(() => {
    document.body.innerHTML = '';
});

describe('localizedText', () => {
    it('bruker attributtet når det er satt', () => {
        expect(
            localizedText(
                element('<span data-test data-close-label="Steng"></span>'),
                'data-close-label',
                texts,
                'close'
            )
        ).toBe('Steng');
    });

    it('bruker innebygd tekst for språket ellers', () => {
        expect(localizedText(element('<span data-test lang="en-GB"></span>'), 'data-close-label', texts, 'close')).toBe(
            'Close'
        );
    });
});
