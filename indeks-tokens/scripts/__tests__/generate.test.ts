import Color from 'colorjs.io';
import { describe, expect, it } from 'vitest';
import {
    applyColorScaleVariables,
    buildColorScaleVariables,
    colorScaleVariablesToCss,
    colorScaleVariablesToStyle,
    DEFAULT_STEPS,
    getOriginChroma,
    removeColorScaleVariables,
} from '../generate';

const vars = buildColorScaleVariables('brand', '#7A1FA2');

describe('colorScaleVariablesToStyle', () => {
    it('gir en verdi til style-attributtet med alle trinnene', () => {
        const style = colorScaleVariablesToStyle(vars);
        expect(style.startsWith('--ii-primitive-brand-0: #')).toBe(true);
        expect(style.split('; ')).toHaveLength(20);
        expect(style).not.toMatch(/[;"]$/);
    });
});

describe('apply og remove', () => {
    it('fjerner det apply satte, og ingenting annet', () => {
        const style = new Map<string, string>([['color', 'red']]);
        const element = {
            style: {
                setProperty: (p: string, v: string) => style.set(p, v),
                removeProperty: (p: string) => style.delete(p),
            },
        };
        applyColorScaleVariables(element, vars);
        expect(style.size).toBe(21);
        removeColorScaleVariables(element, vars);
        expect([...style]).toEqual([['color', 'red']]);
    });
});

describe('buildColorScaleVariables', () => {
    const oklch = (hex: string) => {
        const { l, c } = new Color(hex).to('oklch');
        return { l: l ?? NaN, c: c ?? NaN };
    };

    it('gir én variabel per trinn, med navnet på primitiven', () => {
        const brand = buildColorScaleVariables('brand', '#0078D8');
        expect(Object.keys(brand)).toEqual(DEFAULT_STEPS.map((s) => `--ii-primitive-brand-${s}`));
        expect(Object.values(brand).every((v) => /^#[0-9a-fA-F]{6}$/.test(v))).toBe(true);
    });

    it('gjør gray-0 hvit, også med justeringer', () => {
        expect(buildColorScaleVariables('gray', '#6D7888')['--ii-primitive-gray-0']).toBe('#FFFFFF');
        expect(buildColorScaleVariables('gray', '#6D7888', { lightness: { 0: 0.5 }, chroma: 0.2 })['--ii-primitive-gray-0']).toBe(
            '#FFFFFF'
        );
    });

    it('gir samme skala med tomme valg som uten valg', () => {
        expect(buildColorScaleVariables('brand', '#0078D8', {})).toEqual(buildColorScaleVariables('brand', '#0078D8'));
    });

    it('overstyrer lysstyrken og chromaFactor bare på trinnet som er angitt', () => {
        const base = buildColorScaleVariables('brand', '#0078D8');
        const brighterScale = buildColorScaleVariables('brand', '#0078D8', { lightness: { 600: 0.6 } });
        expect(oklch(brighterScale['--ii-primitive-brand-600']).l).toBeCloseTo(0.6, 2);
        expect(brighterScale['--ii-primitive-brand-500']).toBe(base['--ii-primitive-brand-500']);

        const factor = buildColorScaleVariables('brand', '#0078D8', { chromaFactor: { 300: 0 } });
        expect(oklch(factor['--ii-primitive-brand-300']).c).toBeCloseTo(0, 2);
        expect(factor['--ii-primitive-brand-400']).toBe(base['--ii-primitive-brand-400']);
    });

    it('bruker chroma i stedet for basisfargens chroma', () => {
        const low = buildColorScaleVariables('brand-himmel', '#6C97A8', { chroma: 0.02 });
        const high = buildColorScaleVariables('brand-himmel', '#6C97A8', { chroma: 0.1 });
        expect(oklch(high['--ii-primitive-brand-himmel-600']).c).toBeGreaterThan(oklch(low['--ii-primitive-brand-himmel-600']).c);
    });
});

describe('getOriginChroma', () => {
    it('gir OKLCH-chroma for basisfargen, og 0 for grå', () => {
        expect(getOriginChroma('#0078D8')).toBeCloseTo(new Color('#0078D8').to('oklch').c ?? NaN, 6);
        expect(getOriginChroma('#808080')).toBeCloseTo(0, 6);
    });
});

describe('colorScaleVariablesToCss', () => {
    it('pakker variablene i :root, eller i selektoren som er angitt', () => {
        expect(colorScaleVariablesToCss({ a: '1', b: '2' } as never)).toBe(':root {\n  a: 1;\n  b: 2;\n}');
        const css = colorScaleVariablesToCss({ '--ii-primitive-brand-500': '#123456' });
        expect(css).toBe(':root {\n  --ii-primitive-brand-500: #123456;\n}');
        expect(colorScaleVariablesToCss({ '--ii-primitive-brand-500': '#123456' }, { selector: '[data-ix-theme="a"]' })).toMatch(
            /^\[data-ix-theme="a"\] \{/
        );
    });
});
