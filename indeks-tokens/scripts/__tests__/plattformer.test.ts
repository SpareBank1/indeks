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

    it('sier hva som er gyldig', () => {
        expect(() => byggSkala('brand', '#0078D8', { lightness: { 500: 1.2 } })).toThrow('lightness[500] må være et tall fra 0 til 1, fikk 1.2.');
        expect(() => byggSkala('brand', '#0078D8', { chroma: -1 })).toThrow('chroma må være et tall fra 0 og oppover, fikk -1.');
        expect(() => byggSkala('brand', '#0078D8', { lightness: { 333: 0.5 } } as never)).toThrow(
            'lightness har trinnet «333», som ikke finnes. Trinnene er 0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950.'
        );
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

// Små eksempler med hele resultatet, så formatet er låst og ikke bare at noe finnes et sted.
const ulike = {
    light: { 'fill.main.default-hover': '#320', 'color.background': '#ffffff80' },
    dark: { 'fill.main.default-hover': '#445566', 'color.background': '#000000' },
};

describe('hele resultatet per plattform', () => {
    it('android: lys og mørk i hvert sitt objekt, med versjonen', () => {
        expect(android(ulike, '1.2.3')).toEqual({
            'Colors.kt': `
/* Generated from Figma tokens */
/* Fargene er bygget fra Indeks Tokens versjon: 1.2.3 */

object Colors {

    object LightDefault {
        val fillMainDefaultHover = Color(0xFF332200)
        val colorBackground = Color(0x80FFFFFF)
    }

    object DarkDefault {
        val fillMainDefaultHover = Color(0xFF445566)
        val colorBackground = Color(0xFF000000)
    }
}


`,
        });
    });

    it('ios: ett colorset per farge uten leddet color, med lys og mørk som sRGB 0–1', () => {
        const filer = ios(ulike, '1.2.3');
        const rot = 'SemanticColors.xcassets';
        const info = '{\n  "info" : {\n    "author" : "xcode",\n    "version" : 1\n  }\n}';
        expect(Object.keys(filer)).toEqual([
            `${rot}/Contents.json`,
            `${rot}/README.md`,
            `${rot}/default/Contents.json`,
            `${rot}/default/fillMainDefaultHover.colorset/Contents.json`,
            `${rot}/default/background.colorset/Contents.json`,
        ]);
        expect(filer[`${rot}/Contents.json`]).toBe(info);
        expect(filer[`${rot}/default/Contents.json`]).toBe(info);
        expect(filer[`${rot}/README.md`]).toContain('Fargene er bygget fra Indeks Tokens versjon: 1.2.3');
        const komponenter = (r: string, g: string, b: string, a: string) =>
            `{\n        "alpha": "${a}",\n        "blue": "${b}",\n        "green": "${g}",\n        "red": "${r}"\n    }`;
        const bakgrunn = filer[`${rot}/default/background.colorset/Contents.json`];
        expect(bakgrunn).toContain(`"components" : ${komponenter('1.000', '1.000', '1.000', '0.502')}`);
        expect(bakgrunn).toContain(`"components" : ${komponenter('0.000', '0.000', '0.000', '1.000')}`);
        expect(filer[`${rot}/default/fillMainDefaultHover.colorset/Contents.json`]).toContain(
            `"components" : ${komponenter('0.200', '0.133', '0.000', '1.000')}`
        );
    });

    it.each(['#12345', '#1234567', ''])('feiler for hex med feil lengde: «%s»', (hex) => {
        expect(() => android({ light: { a: hex }, dark: { a: hex } }, '0')).toThrow(`Invalid hex color format: ${hex}`);
    });

    it('figma: én fil per Figma-tema med $type og $value, og bare temaene som finnes i Figma', () => {
        const tema = (name: string, figmaName?: string) =>
            ({ name, figmaName, skalaer: { brand: { 0: '#ffffff', 50: '#eeeeee' } }, themeable: {} }) as never;
        const filer = figma([tema('sb1', 'SpareBank 1'), tema('kredittbanken', 'Kredittbanken'), tema('egen')]);
        expect(Object.keys(filer)).toEqual(['01 Theme.SpareBank 1.json', '01 Theme.Kredittbanken.json']);
        expect(JSON.parse(filer['01 Theme.SpareBank 1.json'])).toEqual({
            color: { brand: { 0: { $type: 'color', $value: '#ffffff' }, 50: { $type: 'color', $value: '#eeeeee' } } },
        });
        expect(filer['01 Theme.SpareBank 1.json']).toContain('\n  "color": {');
    });

    it('fargefiler gir figma-filene, og lister plattformene ved ukjent plattform', () => {
        expect(Object.keys(fargefiler('figma', [byggTema(sb1)], '0'))).toEqual([`01 Theme.${sb1.figmaName}.json`]);
        expect(() => fargefiler('windows', [], '0')).toThrow('Ukjent plattform: windows. Bruk figma, web, android, ios.');
    });
});
