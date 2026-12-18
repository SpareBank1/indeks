import { describe, expect, it } from 'vitest';
import { sb1 } from '../../themes/sb1';
import { byggSkala, byggTema, løsOpp } from '../farger';
import { fargefiler } from '../fargefiler';
import { android, figma, ios } from '../plattformer';
import { semantiskCss } from '../web';

const farger = {
    light: { 'fill.main.default-hover': '#320', 'background.default': '#ffffff80' },
    dark: { 'fill.main.default-hover': '#332200', 'background.default': '#000000' },
};

describe('android', () => {
    const kt = android(farger, '0.0.0')['Colors.kt'];

    it('lager navn som FFE: både . og - skiller ledd', () => {
        expect(kt).toContain('val fillMainDefaultHover = Color(0xFF332200)');
        expect(kt).not.toMatch(/val [^ ]*-/);
    });

    it('utvider kort hex og flytter alfa først', () => {
        expect(kt).toContain('val backgroundDefault = Color(0x80FFFFFF)');
    });
});

describe('ios', () => {
    const filer = Object.keys(ios(farger, '0.0.0'));

    it('lager colorset-navn som FFE', () => {
        expect(filer).toContain('SemanticColors.xcassets/default/fillMainDefaultHover.colorset/Contents.json');
    });

    it('lenker til docs, ikke den gamle Storybook-en', () => {
        expect(ios(farger, '0.0.0')['SemanticColors.xcassets/README.md']).not.toContain('github.io');
    });
});

describe('løsOpp', () => {
    const tema = byggTema(sb1);

    it('slår opp referanser og lar direkte verdier stå', () => {
        const ut = løsOpp({ a: 'gray.0', b: '#123456', c: 'rgb(1 2 3)' }, tema);
        expect(ut).toEqual({ a: '#FFFFFF', b: '#123456', c: 'rgb(1 2 3)' });
    });

    it('feiler når en referanse ikke finnes i temaet', () => {
        expect(() => løsOpp({ 'background.x': 'lilla.300' }, tema)).toThrow('«background.x» peker på «lilla.300»');
    });
});

describe('fargefiler', () => {
    it('feiler for ukjent plattform', () => {
        expect(() => fargefiler('windows', [byggTema(sb1)], '0.0.0')).toThrow('Ukjent plattform: windows');
    });

    it.each(['android', 'ios', 'web'])('%s stopper på en farge som bare finnes i Light', (plattform) => {
        const farge = { $value: '{color.gray.0}' };
        const semantiske = {
            light: { color: { background: { default: farge, ekstra: farge } } },
            dark: { color: { background: { default: farge } } },
        };
        expect(() => fargefiler(plattform, [byggTema(sb1)], '0.0.0', { semantiske })).toThrow('Bare i Light');
    });
});

describe('valg til skalaen', () => {
    it.each([
        [{ lightness: { 500: 1.2 } }, 'lightness[500]'],
        [{ lightness: { 333: 0.5 } }, '«333»'],
        [{ chroma: -1 }, 'chroma'],
        [{ chroma: NaN }, 'chroma'],
        [{ chromaFactor: { 100: Infinity } }, 'chromaFactor[100]'],
    ])('%j gir feil', (valg, melding) => {
        expect(() => byggSkala('brand', '#0078D8', valg as never)).toThrow(melding);
    });

    it('godtar gyldige valg', () => {
        expect(() => byggSkala('brand', '#0078D8', { lightness: { 0: 1, 950: 0 }, chroma: 0, chromaFactor: { 500: 2 } })).not.toThrow();
    });
});

describe('semantiskCss med temakroken', () => {
    const css = semantiskCss({ 'fill.main.default': 'brand.600' }, { 'fill.main.default': 'brand.400' });

    it('regner ut fargene på nytt der kroken står, i lys modus', () => {
        expect(css).toMatch(/:root, :host, \.ix-light-mode, \[data-ix-theme\] \{/);
    });

    it('lar mørk modus vinne i kroken, unntatt når seksjonen selv er lys', () => {
        expect(css).toContain('.ix-dark-mode, .ix-dark-mode [data-ix-theme]:not(.ix-light-mode) {');
        expect(css).toContain(
            '.regard-color-scheme-preference, .regard-color-scheme-preference [data-ix-theme]:not(.ix-light-mode) {'
        );
    });
});

describe('figma', () => {
    it('feiler for et Figma-tema uten figmaName, i stedet for å lage «01 Theme.undefined.json»', () => {
        expect(() => figma([{ ...byggTema(sb1), figmaName: undefined }])).toThrow('mangler figmaName');
    });
});
