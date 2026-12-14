import { afterEach, describe, expect, it } from 'vitest';
import { localizedText, resolveLocale, type Translations } from './locale';

const TEXTS: Translations<'close'> = {
    nb: { close: 'Lukk' },
    nn: { close: 'Lukk' },
    en: { close: 'Close' },
};

function element(html: string): Element {
    document.body.innerHTML = html;
    return document.querySelector('[data-test]')!;
}

afterEach(() => {
    document.body.innerHTML = '';
});

describe('resolveLocale', () => {
    it.each([
        ['nb', 'nb'],
        ['nb-NO', 'nb'],
        ['nb_NO', 'nb'],
        ['no', 'nb'],
        ['no-nb', 'nb'],
        ['no-NB', 'nb'],
        ['no-bok', 'nb'],
        ['nn', 'nn'],
        ['nn-NO', 'nn'],
        ['no-nn', 'nn'],
        ['no-NN', 'nn'],
        ['no-nyn', 'nn'],
        ['en', 'en'],
        ['en-GB', 'en'],
        ['sv', 'nb'],
    ])('lang="%s" gir %s', (lang, expected) => {
        expect(resolveLocale(element(`<div lang="${lang}"><span data-test></span></div>`))).toBe(expected);
    });

    it('bruker bokmål uten lang', () => {
        expect(resolveLocale(element('<span data-test></span>'))).toBe('nb');
    });

    it('lang på elementet vinner over lang lenger opp', () => {
        expect(resolveLocale(element('<div lang="en-GB"><span data-test lang="nn-NO"></span></div>'))).toBe('nn');
    });

    it('ignorerer data-locale', () => {
        expect(resolveLocale(element('<div lang="en-GB"><span data-test data-locale="nn"></span></div>'))).toBe('en');
    });
});

describe('localizedText', () => {
    it('bruker attributtet når det er satt', () => {
        expect(localizedText(element('<span data-test data-close-label="Steng"></span>'), 'data-close-label', TEXTS, 'close')).toBe('Steng');
    });

    it('bruker innebygd tekst for språket ellers', () => {
        expect(localizedText(element('<span data-test lang="en-GB"></span>'), 'data-close-label', TEXTS, 'close')).toBe('Close');
    });
});
