import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { fargeklasser, TAILWINDSKALAER, tailwindTema, tokenKlasser } from '../klasser';

describe('tokenKlasser', () => {
    const klasser = tokenKlasser({
        'z-index': { _key: 'z', _property: 'z-index', background: { value: '-1' } },
        border: {
            _property: 'outline',
            width: { _property: 'border-width', default: { value: '1px' }, bold: { value: '2px', internal: true } },
            radius: { _key: 'rounded', _property: 'border-radius', button: { value: '4px' } },
        },
        font: { family: { normal: { value: 'Arial' } } },
    });

    it('lager én klasse per offentlig token med egenskap, med _key i klassenavnet og nærmeste _property', () => {
        expect(klasser).toEqual([
            '.ix-z-background {\n\tz-index: var(--ix-z-index-background);\n}',
            '.ix-border-width-default {\n\tborder-width: var(--ix-border-width-default);\n}',
            '.ix-border-rounded-button {\n\tborder-radius: var(--ix-border-radius-button);\n}',
        ]);
    });
});

describe('fargeklasser', () => {
    it('filtrerer bort hover, active, component og border, men beholder interactive', () => {
        const klasser = fargeklasser({
            'background.default': 'neutral.0',
            'background.hover': 'neutral.50',
            'component.knapp': 'brand.500',
            'border.default': 'neutral.200',
            'foreground.main.default': 'neutral.900',
            'fill.main.default-active': 'brand.600',
            'surface.main.active': 'brand.100',
            'fill.interactive.default': 'neutral.0',
        });
        expect(klasser).toEqual([
            '.ix-color-background-default {\n\tbackground-color: var(--ix-color-background-default);\n}',
            '.ix-color-foreground-main-default {\n\tcolor: var(--ix-color-foreground-main-default);\n}',
            '.ix-color-fill-interactive-default {\n\tbackground-color: var(--ix-color-fill-interactive-default);\n}',
        ]);
    });
});

describe('tailwindTema', () => {
    const pakke = join(import.meta.dirname, '../..');
    const css = tailwindTema(
        '0.0.0-test',
        TAILWINDSKALAER.map((s) => ({ ...s, css: readFileSync(join(pakke, s.fil), 'utf-8') }))
    );

    it('aliaser spacing og fontstørrelse på Tailwinds navnerom', () => {
        expect(css).toContain('--spacing-md: var(--ix-spacing-md);');
        expect(css).toContain('--text-lg: var(--ix-font-size-lg);');
    });

    it('nullstiller Tailwinds parrede linjehøyde, men ikke for spacing, som ikke har en', () => {
        expect(css).toContain('--text-lg--line-height: initial;');
        expect(css).not.toContain('--spacing-md--line-height');
    });

    it('bruker @theme inline og bare var(), så density og breakpoint fortsatt styrer verdien', () => {
        expect(css).toContain('@theme inline {');
        expect(css).not.toMatch(/:\s*\d+px/);
    });

    it('beholder rekkefølgen fra kildefilen og tar hver nøkkel én gang', () => {
        const spacing = [...css.matchAll(/--spacing-([\w-]+):/g)].map((m) => m[1]);
        expect(spacing.indexOf('2xs')).toBeLessThan(spacing.indexOf('2xl'));
        expect(new Set(spacing).size).toBe(spacing.length);
    });

    it('feiler når en skala er tom', () => {
        expect(() => tailwindTema('0', [{ fil: 'tom.css', css: '', varPrefix: '--x-', navnerom: 'x' }])).toThrow('tom.css');
    });
});
