import { describe, expect, it } from 'vitest';
import {
    cssName,
    isColorValue,
    flattenSemantic,
    flattenTokens,
    semanticName,
    semanticVariable,
    checkLightDarkKeys,
    themeableVariable,
} from '../tokens';

describe('flattenTokens', () => {
    const tokens = flattenTokens(
        {
            _prefix: 'a',
            _key: 'k',
            _property: 'width',
            sm: { value: '1px' },
            group: { _prefix: ['b'], _key: 'g', _property: 'height', top: { value: 2, internal: true } },
            ignored: 'tekst',
        },
        'type'
    );

    it('gir path til variabelnavnet og klasse med _key til utility-klassen', () => {
        expect(tokens.map((t) => [t.path, t.classPath])).toEqual([
            [['type', 'sm'], ['k', 'sm']],
            [['type', 'group', 'top'], ['k', 'g', 'top']],
        ]);
    });

    it('arver _prefix og nærmeste _property nedover, og gjør verdien til tekst', () => {
        expect(tokens[1]).toMatchObject({ prefixes: ['a', 'b'], property: 'height', value: '2', internal: true });
        expect(tokens[0]).toMatchObject({ prefixes: ['a'], property: 'width', internal: false });
    });

    it('godtar en rot som selv er en token, og hopper over alt som ikke er objekter', () => {
        expect(flattenTokens({ value: '1' }, 'opacity')).toEqual([
            { path: ['opacity'], classPath: ['opacity'], value: '1', internal: false, prefixes: [] },
        ]);
        expect(flattenTokens(undefined, 'x')).toEqual([]);
    });
});

describe('cssName', () => {
    it('gir --ix- for offentlige og --ii- for interne, med prefiks foran typen', () => {
        const t = { path: ['font', 'size', 'lg'], classPath: [], value: '', internal: false, prefixes: [] };
        expect(cssName(t)).toBe('--ix-font-size-lg');
        expect(cssName({ ...t, internal: true, prefixes: ['p', 'q'] })).toBe('--ii-p-q-font-size-lg');
    });
});

describe('navn på semantiske og themeable variabler', () => {
    it('lager samme navn for variabel, klasse og Tailwind', () => {
        expect(semanticName('fill.main.default-hover')).toBe('color-fill-main-default-hover');
        expect(semanticVariable('fill.main.default')).toBe('--ix-color-fill-main-default');
        expect(themeableVariable('border-radius', 'md')).toBe('--ix-border-radius-md');
    });
});

describe('isColorValue', () => {
    it.each([
        ['#fff', true],
        ['rgb(1 2 3)', true],
        ['oklch(0.5 0.1 200)', true],
        ['brand.300', false],
        ['gray.0', false],
    ])('%s → %s', (value, answer) => {
        expect(isColorValue(value)).toBe(answer);
    });
});

describe('flattenSemantic', () => {
    it('stripper {color.…} fra referanser og lar direkte verdier stå', () => {
        const file = { color: { background: { $type: 'color', $value: '{color.brand.200}' }, white: { $value: '#ffffff' } } };
        expect(flattenSemantic(file)).toEqual({ background: 'brand.200', white: '#ffffff' });
    });

    it('feiler for en referanse som ikke peker på color, og for en verdi som ikke er tekst', () => {
        expect(() => flattenSemantic({ color: { a: { $value: '{size.sm}' } } })).toThrow('«a» har referansen «{size.sm}»');
        expect(() => flattenSemantic({ color: { background: { next: 42 } } })).toThrow('«background.next»');
    });
});

describe('checkLightDarkKeys', () => {
    it('feiler med navnene som bare finnes i én modus', () => {
        expect(() => checkLightDarkKeys({ a: 'x', b: 'y' }, { a: 'x' })).toThrow(/Bare i Light: b/);
        expect(() => checkLightDarkKeys({ a: 'x' }, { a: 'x', c: 'z' })).toThrow(/Bare i Dark: c/);
        expect(() => checkLightDarkKeys({ a: 'x' }, { a: 'y' })).not.toThrow();
    });
});

describe('kanttilfeller i modellen', () => {
    it('tar bare prefikser som er tekst, og ingen tomme', () => {
        const tree = { _prefix: ['a', 1, 'b'], x: { _prefix: '  ', value: '1' } };
        expect(flattenTokens(tree, 't')[0].prefixes).toEqual(['a', 'b']);
    });

    it('gir ingen tokens for en rot som ikke er et objekt', () => {
        expect(flattenTokens('tekst', 'x')).toEqual([]);
    });

    it('fjerner mellomrom rundt verdien før referansen leses', () => {
        expect(flattenSemantic({ color: { a: { $value: '  {color.brand.200} ' } } })).toEqual({ a: 'brand.200' });
    });

    it('godtar ikke tekst før eller etter referansen', () => {
        expect(() => flattenSemantic({ color: { a: { $value: '{color.brand.200}x' } } })).toThrow('«a» har referansen');
        expect(() => flattenSemantic({ color: { a: { $value: 'x{color.brand.200}' } } })).toThrow('«a» har referansen');
    });

    it('sier hvilken farge som mangler tekst i $value, også når hele color mangler', () => {
        expect(() => flattenSemantic({ color: { a: { $value: 5 } } })).toThrow(
            'Den semantiske fargen «a.$value» mangler en $value som er tekst.'
        );
        expect(() => flattenSemantic({})).toThrow('Den semantiske fargen «(rot)» mangler en $value som er tekst.');
    });

    it('lister alle avvikene i én melding', () => {
        expect(() => checkLightDarkKeys({ a: '', b: '', c: '' }, { a: '', d: '', e: '' })).toThrow(
            'Semantiske farger har ulike nøkler i Light og Dark:\n  Bare i Light: b, c\n  Bare i Dark: d, e'
        );
        expect(() => checkLightDarkKeys({ a: '' }, { a: '', d: '' })).toThrow(/Light og Dark:\n {2}Bare i Dark: d$/);
        expect(() => checkLightDarkKeys({ a: '', b: '' }, { a: '' })).toThrow(/Light og Dark:\n {2}Bare i Light: b$/);
    });
});
