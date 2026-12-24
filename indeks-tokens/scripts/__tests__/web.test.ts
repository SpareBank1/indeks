import { describe, expect, it } from 'vitest';
import { buildTheme } from '../colors';
import { sb1 } from '../../themes/sb1';
import { semanticCss, tailwindColors, tailwindTokens, themeCss, tokenCssBlocks } from '../web';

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

describe('tailwindColors', () => {
    const lightRefs = { 'background.default': 'neutral.0', 'component.button.primary.fill': 'brand.600' };
    const css = tailwindColors(lightRefs);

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

describe('semanticCss og color-scheme', () => {
    const css = semanticCss({ 'background.default': 'neutral.0' }, { 'background.default': 'neutral.950' });
    const block = (selector: string) => {
        const start = css.indexOf(selector);
        return css.slice(start, css.indexOf('}', start));
    };

    it('setter light der de lyse fargene gjelder, og dark på .ix-dark-mode', () => {
        expect(block(':root, :host, .ix-light-mode')).toContain('color-scheme: light;');
        expect(block('.ix-dark-mode, ')).toContain('color-scheme: dark;');
    });

    it('setter dark bak prefers-color-scheme bare med .regard-color-scheme-preference', () => {
        const media = block('@media (prefers-color-scheme: dark)');
        expect(media).toContain('.regard-color-scheme-preference');
        expect(media).toContain('color-scheme: dark;');
    });

    it('peker på primitivene med var(), og lar direkte verdier stå', () => {
        const direct = semanticCss({ a: 'brand.600', b: '#123456' }, { a: 'brand.400', b: '#654321' });
        expect(direct).toContain('--ix-color-a: var(--ii-primitive-brand-600);');
        expect(direct).toContain('--ix-color-b: #123456;');
    });
});

describe('tokenCssBlocks', () => {
    it('gir én blokk per token-type på :root og :host, med versjonen øverst', () => {
        const [block] = tokenCssBlocks('1.2.3', { opacity: { _property: 'opacity', weak: { value: 0.5 } } });
        expect(block).toBe('/* Generated by indeks-tokens v1.2.3 */\n\n:root,:host {\n    --ix-opacity-weak: 0.5;\n}');
    });
});

describe('themeCss', () => {
    it('gir primitivene og lar temaet overstyre themeable-verdiene nøkkel for nøkkel', () => {
        const css = themeCss(buildTheme({ ...sb1, themeable: { 'font-family': { heading: 'Egen' }, border: { radius: { button: '2px' } } } }));
        expect(css).toMatch(/^:root, :host \{\n {2}--ii-primitive-brand-0: #/);
        expect(css).toContain('  --ix-font-family-heading: Egen;\n');
        expect(css).toContain('  --ix-border-radius-button: 2px;\n');
        expect(css).toMatch(/--ix-font-family-normal: [^;]+;/);
    });
});

describe('hele resultatet for web', () => {
    it('tailwindColors sorterer på navnet og gir én linje per farge', () => {
        expect(tailwindColors({ 'b.x': 'brand.1', 'a.y': 'brand.2' })).toBe(
            '@custom-variant dark (&:where(.ix-dark-mode, .ix-dark-mode *));\n\n@theme inline {\n' +
                '    --color-a-y: var(--ix-color-a-y);\n    --color-b-x: var(--ix-color-b-x);\n}\n'
        );
    });

    it('semanticCss gir én linje per farge', () => {
        expect(semanticCss({ a: 'brand.1', b: 'brand.2' }, { a: 'brand.3', b: 'brand.4' })).toContain(
            '  --ix-color-a: var(--ii-primitive-brand-1);\n  --ix-color-b: var(--ii-primitive-brand-2);\n}'
        );
    });

    it('tailwindTokens uten tokens gir themeable-verdiene, sortert', () => {
        expect(tailwindTokens('1', {})).toBe(
            '/* Generated by indeks-tokens v1 */\n\n@theme inline {\n' +
                [
                    '--font-heading: var(--ix-font-family-heading)',
                    '--font-sans: var(--ix-font-family-normal)',
                    '--font-weight-button: var(--ix-font-weight-button)',
                    '--font-weight-medium: var(--ix-font-weight-medium)',
                    '--font-weight-regular: var(--ix-font-weight-regular)',
                    '--radius-button: var(--ix-border-radius-button)',
                    '--radius-checkbox: var(--ix-border-radius-checkbox)',
                    '--radius-input: var(--ix-border-radius-input)',
                    '--radius-lg: var(--ix-border-radius-lg)',
                    '--radius-md: var(--ix-border-radius-md)',
                    '--radius-sm: var(--ix-border-radius-sm)',
                    '--radius-xl: var(--ix-border-radius-xl)',
                    '--radius-xs: var(--ix-border-radius-xs)',
                ]
                    .map((l) => `    ${l};`)
                    .join('\n') +
                '\n}\n'
        );
    });

    it('tailwindTokens: font-weight og linjehøyde fra tokens, med flere ledd i nøkkelen, og ingen nøkkel uten navn', () => {
        const css = tailwindTokens('1', {
            font: { weight: { heavy: { value: '900' } } },
            line: { height: { extra: { long: { value: '2' } } } },
            border: { radius: { value: '1px' } },
        });
        expect(css).toContain('    --font-weight-heavy: var(--ix-font-weight-heavy);\n');
        expect(css).toContain('    --leading-extra-long: var(--ix-line-height-extra-long);\n');
        expect(css).not.toContain('undefined');
    });

    it('tokenCssBlocks gir én linje per token', () => {
        expect(tokenCssBlocks('1', { o: { a: { value: 1 }, b: { value: 2 } } })[0]).toContain('    --ix-o-a: 1;\n    --ix-o-b: 2;\n}');
    });

    it('themeCss gir hele fila, lar temaet overstyre font-weight og radius, og hopper over verdier som er undefined', () => {
        const theme = {
            name: 'x',
            scales: { brand: { 0: '#fff', 50: '#eee' } },
            themeable: {
                'font-family': { heading: undefined },
                'font-weight': { button: 700, medium: undefined },
                border: { radius: { md: '3px', lg: undefined } },
            },
        };
        expect(themeCss(theme as never)).toBe(
            ':root, :host {\n' +
                [
                    '--ii-primitive-brand-0: #fff',
                    '--ii-primitive-brand-50: #eee',
                    '--ix-font-family-normal: Roboto, Arial, sans-serif',
                    '--ix-font-weight-regular: 400',
                    '--ix-font-weight-button: 700',
                    '--ix-border-radius-checkbox: 4px',
                    '--ix-border-radius-input: 8px',
                    '--ix-border-radius-button: var(--ix-border-radius-pill)',
                    '--ix-border-radius-xs: 4px',
                    '--ix-border-radius-sm: 8px',
                    '--ix-border-radius-md: 3px',
                    '--ix-border-radius-xl: 40px',
                ]
                    .map((l) => `  ${l};\n`)
                    .join('') +
                '}\n'
        );
    });

    it('themeCss godtar et tema uten border', () => {
        expect(themeCss({ name: 'x', scales: {}, themeable: { 'font-weight': {} } } as never)).toContain('--ix-border-radius-md: 16px');
    });
});
