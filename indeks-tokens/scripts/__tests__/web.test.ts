import { describe, expect, it } from 'vitest';
import { byggTema } from '../farger';
import { sb1 } from '../../themes/sb1';
import { semantiskCss, tailwindFarger, tailwindTokens, temaCss, tokenCss } from '../web';

const tokens = {
    border: {
        width: { _property: 'border-width', default: { value: '1px', description: '' } },
        radius: {
            _property: 'border-radius',
            md: { value: '16px', description: '' },
            pill: { value: '9999px', description: '' },
        },
    },
    breakpoint: { _property: 'width', md: { value: '1024px', description: '' } },
    'z-index': { _property: 'z-index', _key: 'z', dialog: { value: 60, description: '' } },
    font: {
        base: { size: { value: '1rem', description: '', internal: true } },
        weight: {
            _property: 'font-weight',
            regular: { value: '400', description: '' },
            bold: { value: '700', description: '', internal: true },
        },
    },
    line: { height: { _property: 'line-height', long: { value: '1.5', description: '' } } },
    transition: {
        animation: { _property: 'transition-timing-function', value: 'cubic-bezier(.25, .1, .25, 1)', description: '' },
        duration: { _property: 'transition-duration', value: '0.2s', description: '' },
    },
};

describe('tailwindTokens', () => {
    const css = tailwindTokens('0.0.0-test', tokens);

    it('aliaser border-radius på Tailwinds radius-navnerom', () => {
        expect(css).toContain('--radius-md: var(--ix-border-radius-md);');
        expect(css).toContain('--radius-pill: var(--ix-border-radius-pill);');
    });

    it('gir breakpoints som verdi, fordi Tailwind ikke slår opp var() i media queries', () => {
        expect(css).toContain('--breakpoint-md: 1024px;');
        expect(css).not.toContain('--breakpoint-md: var(');
    });

    it('hopper over interne tokens, som ikke er offentlig API', () => {
        expect(css).not.toContain('--ii-');
        expect(css).not.toContain('--font-weight-bold');
    });

    it('mapper font-weight, linjehøyde og timing-funksjon til Tailwinds navnerom', () => {
        expect(css).toContain('--font-weight-regular: var(--ix-font-weight-regular);');
        expect(css).toContain('--leading-long: var(--ix-line-height-long);');
        expect(css).toContain('--ease-default: var(--ix-transition-animation);');
    });

    it('hopper over tokens uten Tailwind-navnerom', () => {
        expect(css).not.toContain('z-index');
        expect(css).not.toContain('--border-width');
        expect(css).not.toContain('duration');
    });

    it('mapper font-family normal til --font-sans, fordi .font-normal er font-weight i Tailwind', () => {
        expect(css).toContain('--font-sans: var(--ix-font-family-normal);');
        expect(css).not.toContain('--font-normal:');
    });

    it('gir hver Tailwind-nøkkel én gang, selv om radius står både i tokens og themeables', () => {
        expect(css.match(/--radius-md:/g)).toHaveLength(1);
    });

    it('bruker @theme inline, så density og fargemodus virker lenger ned i treet', () => {
        expect(css).toContain('@theme inline {');
    });
});

describe('tailwindFarger', () => {
    const lys = { 'background.default': 'neutral.0', 'component.button.primary.fill': 'brand.600' };
    const css = tailwindFarger(lys);

    it('aliaser på --ix-variabelen i stedet for å kopiere verdien, også for komponent-tokens', () => {
        expect(css).toContain('--color-background-default: var(--ix-color-background-default);');
        expect(css).toContain('--color-component-button-primary-fill: var(--ix-color-component-button-primary-fill);');
        expect(css).not.toContain('neutral.0');
        expect(css).not.toContain('--ii-primitive');
    });

    it('bruker @theme inline og lar dark: følge .ix-dark-mode, ikke prefers-color-scheme', () => {
        expect(css).toContain('@theme inline {');
        expect(css).toContain('@custom-variant dark (&:where(.ix-dark-mode, .ix-dark-mode *));');
    });

});

describe('semantiskCss og color-scheme', () => {
    const css = semantiskCss({ 'background.default': 'neutral.0' }, { 'background.default': 'neutral.950' });
    const blokk = (selektor: string) => {
        const start = css.indexOf(selektor);
        return css.slice(start, css.indexOf('}', start));
    };

    it('setter light der de lyse fargene gjelder, og dark på .ix-dark-mode', () => {
        expect(blokk(':root, :host, .ix-light-mode')).toContain('color-scheme: light;');
        expect(blokk('.ix-dark-mode, ')).toContain('color-scheme: dark;');
    });

    it('setter dark bak prefers-color-scheme bare med .regard-color-scheme-preference', () => {
        const media = blokk('@media (prefers-color-scheme: dark)');
        expect(media).toContain('.regard-color-scheme-preference');
        expect(media).toContain('color-scheme: dark;');
    });

    it('peker på primitivene med var(), og lar direkte verdier stå', () => {
        const direkte = semantiskCss({ a: 'brand.600', b: '#123456' }, { a: 'brand.400', b: '#654321' });
        expect(direkte).toContain('--ix-color-a: var(--ii-primitive-brand-600);');
        expect(direkte).toContain('--ix-color-b: #123456;');
    });
});

describe('tokenCss', () => {
    it('gir én blokk per token-type på :root og :host, med versjonen øverst', () => {
        const [blokk] = tokenCss('1.2.3', { opacity: { _property: 'opacity', svak: { value: 0.5 } } });
        expect(blokk).toBe('/* Generated by indeks-tokens v1.2.3 */\n\n:root,:host {\n    --ix-opacity-svak: 0.5;\n}');
    });
});

describe('temaCss', () => {
    it('gir primitivene og lar temaet overstyre themeable-verdiene nøkkel for nøkkel', () => {
        const css = temaCss(byggTema({ ...sb1, themeable: { 'font-family': { heading: 'Egen' }, border: { radius: { button: '2px' } } } }));
        expect(css).toMatch(/^:root, :host \{\n {2}--ii-primitive-brand-0: #/);
        expect(css).toContain('  --ix-font-family-heading: Egen;\n');
        expect(css).toContain('  --ix-border-radius-button: 2px;\n');
        expect(css).toMatch(/--ix-font-family-normal: [^;]+;/);
    });
});
