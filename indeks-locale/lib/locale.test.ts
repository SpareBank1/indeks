import { afterEach, describe, expect, it } from 'vitest';
import { intlLocale, normalizeLocale, resolveLocale } from './locale';

function element(html: string): Element {
    document.body.innerHTML = html;
    return document.querySelector('[data-test]')!;
}

afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('lang');
});

describe('normalizeLocale', () => {
    it.each([
        ['nb', 'nb'],
        ['nb-NO', 'nb'],
        ['nb_NO', 'nb'],
        ['no', 'nb'],
        ['no_NO', 'nb'],
        ['no-nb', 'nb'],
        ['no-NB', 'nb'],
        ['no-bok', 'nb'],
        ['nn', 'nn'],
        ['nn-NO', 'nn'],
        ['no-nn', 'nn'],
        ['no-NN', 'nn'],
        ['no-nyn', 'nn'],
        ['no_NO_NY', 'nn'],
        ['en', 'en'],
        ['en-GB', 'en'],
        ['en-US', 'en'],
        [' EN ', 'en'],
    ])('%s gir %s', (value, expected) => {
        expect(normalizeLocale(value)).toBe(expected);
    });

    it.each([['sv'], [''], [null], [undefined]])('%s gir null', (value) => {
        expect(normalizeLocale(value)).toBeNull();
    });
});

describe('resolveLocale', () => {
    it('bruker nærmeste lang', () => {
        expect(resolveLocale(element('<div lang="en-GB"><span data-test></span></div>'))).toBe('en');
    });

    it('lang på elementet vinner over lang lenger opp', () => {
        expect(resolveLocale(element('<div lang="en-GB"><span data-test lang="nn-NO"></span></div>'))).toBe('nn');
    });

    it('bruker <html lang> uten element', () => {
        document.documentElement.lang = 'nn-NO';
        expect(resolveLocale()).toBe('nn');
    });

    it('bruker bokmål uten lang og for andre språk', () => {
        expect(resolveLocale(element('<span data-test></span>'))).toBe('nb');
        expect(resolveLocale(element('<div lang="sv"><span data-test></span></div>'))).toBe('nb');
    });

    it('bruker <html lang> for elementer utenfor dokumentet', () => {
        document.documentElement.lang = 'en-GB';
        expect(resolveLocale(document.createElement('span'))).toBe('en');
    });

    it('finner lang utenfor en shadow root', () => {
        const host = element('<div lang="nn-NO"><div data-test></div></div>');
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = '<span></span>';
        expect(resolveLocale(root.querySelector('span'))).toBe('nn');
    });

    it('lang inne i en shadow root vinner over lang utenfor', () => {
        const host = element('<div lang="nn-NO"><div data-test></div></div>');
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = '<div lang="en-GB"><span></span></div>';
        expect(resolveLocale(root.querySelector('span'))).toBe('en');
    });

    it('ignorerer data-locale', () => {
        expect(resolveLocale(element('<div lang="en-GB"><span data-test data-locale="nn"></span></div>'))).toBe('en');
    });
});

describe('intlLocale', () => {
    it.each([
        ['nb', 'nb-NO'],
        ['nn', 'nn-NO'],
        ['en', 'en-GB'],
    ] as const)('%s gir %s', (locale, expected) => {
        expect(intlLocale(locale)).toBe(expected);
    });

    it('beholder regionen fra lang for engelsk', () => {
        expect(intlLocale(element('<div lang="en-US"><span data-test></span></div>'))).toBe('en-US');
        expect(intlLocale(element('<div lang="en_us"><span data-test></span></div>'))).toBe('en-US');
    });

    it('gir britisk engelsk når lang ikke har region', () => {
        expect(intlLocale(element('<div lang="en"><span data-test></span></div>'))).toBe('en-GB');
        document.documentElement.lang = 'en';
        expect(intlLocale()).toBe('en-GB');
    });

    it('tåler mellomrom i lang', () => {
        expect(intlLocale(element('<div lang=" en-US "><span data-test></span></div>'))).toBe('en-US');
    });

    it('gir bokmål for ukjente verdier fra JS', () => {
        expect(intlLocale('sv' as never)).toBe('nb-NO');
    });

    it('gir norsk for bokmål og nynorsk uansett region', () => {
        expect(intlLocale(element('<div lang="no"><span data-test></span></div>'))).toBe('nb-NO');
        expect(intlLocale(element('<div lang="sv"><span data-test></span></div>'))).toBe('nb-NO');
    });
});
