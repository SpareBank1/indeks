import { describe, expect, it } from 'vitest';
import {
    cssNavn,
    erDirekte,
    flatSemantisk,
    flatTokens,
    semantiskNavn,
    semantiskVariabel,
    sjekkSammeNøkler,
    themeableVariabel,
} from '../tokens';

describe('flatTokens', () => {
    const tokens = flatTokens(
        {
            _prefix: 'a',
            _key: 'k',
            _property: 'width',
            sm: { value: '1px' },
            gruppe: { _prefix: ['b'], _key: 'g', _property: 'height', topp: { value: 2, internal: true } },
            ignorert: 'tekst',
        },
        'type'
    );

    it('gir path til variabelnavnet og klasse med _key til utility-klassen', () => {
        expect(tokens.map((t) => [t.path, t.klasse])).toEqual([
            [['type', 'sm'], ['k', 'sm']],
            [['type', 'gruppe', 'topp'], ['k', 'g', 'topp']],
        ]);
    });

    it('arver _prefix og nærmeste _property nedover, og gjør verdien til tekst', () => {
        expect(tokens[1]).toMatchObject({ prefixes: ['a', 'b'], egenskap: 'height', value: '2', internal: true });
        expect(tokens[0]).toMatchObject({ prefixes: ['a'], egenskap: 'width', internal: false });
    });

    it('godtar en rot som selv er en token, og hopper over alt som ikke er objekter', () => {
        expect(flatTokens({ value: '1' }, 'opacity')).toEqual([
            { path: ['opacity'], klasse: ['opacity'], value: '1', internal: false, prefixes: [] },
        ]);
        expect(flatTokens(undefined, 'x')).toEqual([]);
    });
});

describe('cssNavn', () => {
    it('gir --ix- for offentlige og --ii- for interne, med prefiks foran typen', () => {
        const t = { path: ['font', 'size', 'lg'], klasse: [], value: '', internal: false, prefixes: [] };
        expect(cssNavn(t)).toBe('--ix-font-size-lg');
        expect(cssNavn({ ...t, internal: true, prefixes: ['p', 'q'] })).toBe('--ii-p-q-font-size-lg');
    });
});

describe('navn på semantiske og themeable variabler', () => {
    it('lager samme navn for variabel, klasse og Tailwind', () => {
        expect(semantiskNavn('fill.main.default-hover')).toBe('color-fill-main-default-hover');
        expect(semantiskVariabel('fill.main.default')).toBe('--ix-color-fill-main-default');
        expect(themeableVariabel('border-radius', 'md')).toBe('--ix-border-radius-md');
    });
});

describe('erDirekte', () => {
    it.each([
        ['#fff', true],
        ['rgb(1 2 3)', true],
        ['oklch(0.5 0.1 200)', true],
        ['brand.300', false],
        ['gray.0', false],
    ])('%s → %s', (verdi, svar) => {
        expect(erDirekte(verdi)).toBe(svar);
    });
});

describe('flatSemantisk', () => {
    it('stripper {color.…} fra referanser og lar direkte verdier stå', () => {
        const fil = { color: { bakgrunn: { $type: 'color', $value: '{color.brand.200}' }, hvit: { $value: '#ffffff' } } };
        expect(flatSemantisk(fil)).toEqual({ bakgrunn: 'brand.200', hvit: '#ffffff' });
    });

    it('feiler for en referanse som ikke peker på color, og for en verdi som ikke er tekst', () => {
        expect(() => flatSemantisk({ color: { a: { $value: '{size.sm}' } } })).toThrow('«a» har referansen «{size.sm}»');
        expect(() => flatSemantisk({ color: { bakgrunn: { ny: 42 } } })).toThrow('«bakgrunn.ny»');
    });
});

describe('sjekkSammeNøkler', () => {
    it('feiler med navnene som bare finnes i én modus', () => {
        expect(() => sjekkSammeNøkler({ a: 'x', b: 'y' }, { a: 'x' })).toThrow(/Bare i Light: b/);
        expect(() => sjekkSammeNøkler({ a: 'x' }, { a: 'x', c: 'z' })).toThrow(/Bare i Dark: c/);
        expect(() => sjekkSammeNøkler({ a: 'x' }, { a: 'y' })).not.toThrow();
    });
});

describe('kanttilfeller i modellen', () => {
    it('tar bare prefikser som er tekst, og ingen tomme', () => {
        const tre = { _prefix: ['a', 1, 'b'], x: { _prefix: '  ', value: '1' } };
        expect(flatTokens(tre, 't')[0].prefixes).toEqual(['a', 'b']);
    });

    it('gir ingen tokens for en rot som ikke er et objekt', () => {
        expect(flatTokens('tekst', 'x')).toEqual([]);
    });

    it('fjerner mellomrom rundt verdien før referansen leses', () => {
        expect(flatSemantisk({ color: { a: { $value: '  {color.brand.200} ' } } })).toEqual({ a: 'brand.200' });
    });

    it('godtar ikke tekst før eller etter referansen', () => {
        expect(() => flatSemantisk({ color: { a: { $value: '{color.brand.200}x' } } })).toThrow('«a» har referansen');
        expect(() => flatSemantisk({ color: { a: { $value: 'x{color.brand.200}' } } })).toThrow('«a» har referansen');
    });

    it('sier hvilken farge som mangler tekst i $value, også når hele color mangler', () => {
        expect(() => flatSemantisk({ color: { a: { $value: 5 } } })).toThrow(
            'Den semantiske fargen «a.$value» mangler en $value som er tekst.'
        );
        expect(() => flatSemantisk({})).toThrow('Den semantiske fargen «(rot)» mangler en $value som er tekst.');
    });

    it('lister alle avvikene i én melding', () => {
        expect(() => sjekkSammeNøkler({ a: '', b: '', c: '' }, { a: '', d: '', e: '' })).toThrow(
            'Semantiske farger har ulike nøkler i Light og Dark:\n  Bare i Light: b, c\n  Bare i Dark: d, e'
        );
        expect(() => sjekkSammeNøkler({ a: '' }, { a: '', d: '' })).toThrow(/Light og Dark:\n {2}Bare i Dark: d$/);
        expect(() => sjekkSammeNøkler({ a: '', b: '' }, { a: '' })).toThrow(/Light og Dark:\n {2}Bare i Light: b$/);
    });
});
