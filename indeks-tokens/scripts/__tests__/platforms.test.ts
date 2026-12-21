import { describe, expect, it } from 'vitest';
import { sb1 } from '../../themes/sb1';
import { buildScale, buildTheme, resolveSemantic } from '../colors';
import { colorFiles } from '../colorFiles';
import { android, figma, ios } from '../platforms';
import { semanticCss } from '../web';

const modes = {
    light: { 'fill.main.default-hover': '#320', 'background.default': '#ffffff80' },
    dark: { 'fill.main.default-hover': '#332200', 'background.default': '#000000' },
};

describe('android', () => {
    const kt = android(modes, '0.0.0')['Colors.kt'];

    it('lager navn som FFE: både . og - skiller ledd', () => {
        expect(kt).toContain('val fillMainDefaultHover = Color(0xFF332200)');
        expect(kt).not.toMatch(/val [^ ]*-/);
    });

    it('utvider kort hex og flytter alfa først', () => {
        expect(kt).toContain('val backgroundDefault = Color(0x80FFFFFF)');
    });
});

describe('ios', () => {
    const files = Object.keys(ios(modes, '0.0.0'));

    it('lager colorset-navn som FFE', () => {
        expect(files).toContain('SemanticColors.xcassets/default/fillMainDefaultHover.colorset/Contents.json');
    });

    it('lenker til docs, ikke den gamle Storybook-en', () => {
        expect(ios(modes, '0.0.0')['SemanticColors.xcassets/README.md']).not.toContain('github.io');
    });
});

describe('resolveSemantic', () => {
    const theme = buildTheme(sb1);

    it('slår opp referanser og lar direkte verdier stå', () => {
        const out = resolveSemantic({ a: 'gray.0', b: '#123456', c: 'rgb(1 2 3)' }, theme);
        expect(out).toEqual({ a: '#FFFFFF', b: '#123456', c: 'rgb(1 2 3)' });
    });

    it('feiler når en referanse ikke finnes i temaet', () => {
        expect(() => resolveSemantic({ 'background.x': 'lilla.300' }, theme)).toThrow('«background.x» peker på «lilla.300»');
    });
});

describe('colorFiles', () => {
    it('feiler for ukjent plattform', () => {
        expect(() => colorFiles('windows', [buildTheme(sb1)], '0.0.0')).toThrow('Ukjent plattform: windows');
    });

    it.each(['android', 'ios', 'web'])('%s stopper på en farge som bare finnes i Light', (platform) => {
        const colorValue = { $value: '{color.gray.0}' };
        const semanticFiles = {
            light: { color: { background: { default: colorValue, extra: colorValue } } },
            dark: { color: { background: { default: colorValue } } },
        };
        expect(() => colorFiles(platform, [buildTheme(sb1)], '0.0.0', { semanticFiles })).toThrow('Bare i Light');
    });
});

describe('valg til skalaen', () => {
    it.each([
        [{ lightness: { 500: 1.2 } }, 'lightness[500]'],
        [{ lightness: { 333: 0.5 } }, '«333»'],
        [{ chroma: -1 }, 'chroma'],
        [{ chroma: NaN }, 'chroma'],
        [{ chromaFactor: { 100: Infinity } }, 'chromaFactor[100]'],
    ])('%j gir feil', (options, message) => {
        expect(() => buildScale('brand', '#0078D8', options as never)).toThrow(message);
    });

    it('sier hva som er gyldig', () => {
        expect(() => buildScale('brand', '#0078D8', { lightness: { 500: 1.2 } })).toThrow('lightness[500] må være et tall fra 0 til 1, fikk 1.2.');
        expect(() => buildScale('brand', '#0078D8', { chroma: -1 })).toThrow('chroma må være et tall fra 0 og oppover, fikk -1.');
        expect(() => buildScale('brand', '#0078D8', { lightness: { 333: 0.5 } } as never)).toThrow(
            'lightness har trinnet «333», som ikke finnes. Trinnene er 0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950.'
        );
    });

    it('godtar gyldige valg', () => {
        expect(() => buildScale('brand', '#0078D8', { lightness: { 0: 1, 950: 0 }, chroma: 0, chromaFactor: { 500: 2 } })).not.toThrow();
    });
});

describe('semanticCss med temakroken', () => {
    const css = semanticCss({ 'fill.main.default': 'brand.600' }, { 'fill.main.default': 'brand.400' });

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
        expect(() => figma([{ ...buildTheme(sb1), figmaName: undefined }])).toThrow('mangler figmaName');
    });
});

// Små eksempler med hele resultatet, så formatet er låst og ikke bare at noe finnes et sted.
const distinctModes = {
    light: { 'fill.main.default-hover': '#320', 'color.background': '#ffffff80' },
    dark: { 'fill.main.default-hover': '#445566', 'color.background': '#000000' },
};

describe('hele resultatet per plattform', () => {
    it('android: lys og mørk i hvert sitt objekt, med versjonen', () => {
        expect(android(distinctModes, '1.2.3')).toEqual({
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
        const files = ios(distinctModes, '1.2.3');
        const root = 'SemanticColors.xcassets';
        const info = '{\n  "info" : {\n    "author" : "xcode",\n    "version" : 1\n  }\n}';
        expect(Object.keys(files)).toEqual([
            `${root}/Contents.json`,
            `${root}/README.md`,
            `${root}/default/Contents.json`,
            `${root}/default/fillMainDefaultHover.colorset/Contents.json`,
            `${root}/default/background.colorset/Contents.json`,
        ]);
        expect(files[`${root}/Contents.json`]).toBe(info);
        expect(files[`${root}/default/Contents.json`]).toBe(info);
        expect(files[`${root}/README.md`]).toContain('Fargene er bygget fra Indeks Tokens versjon: 1.2.3');
        const components = (r: string, g: string, b: string, a: string) =>
            `{\n        "alpha": "${a}",\n        "blue": "${b}",\n        "green": "${g}",\n        "red": "${r}"\n    }`;
        const background = files[`${root}/default/background.colorset/Contents.json`];
        expect(background).toContain(`"components" : ${components('1.000', '1.000', '1.000', '0.502')}`);
        expect(background).toContain(`"components" : ${components('0.000', '0.000', '0.000', '1.000')}`);
        expect(files[`${root}/default/fillMainDefaultHover.colorset/Contents.json`]).toContain(
            `"components" : ${components('0.200', '0.133', '0.000', '1.000')}`
        );
    });

    it.each(['#12345', '#1234567', ''])('feiler for hex med feil lengde: «%s»', (hex) => {
        expect(() => android({ light: { a: hex }, dark: { a: hex } }, '0')).toThrow(`Invalid hex color format: ${hex}`);
    });

    it('figma: én fil per Figma-tema med $type og $value, og bare temaene som finnes i Figma', () => {
        const theme = (name: string, figmaName?: string) =>
            ({ name, figmaName, scales: { brand: { 0: '#ffffff', 50: '#eeeeee' } }, themeable: {} }) as never;
        const files = figma([theme('sb1', 'SpareBank 1'), theme('kredittbanken', 'Kredittbanken'), theme('egen')]);
        expect(Object.keys(files)).toEqual(['01 Theme.SpareBank 1.json', '01 Theme.Kredittbanken.json']);
        expect(JSON.parse(files['01 Theme.SpareBank 1.json'])).toEqual({
            color: { brand: { 0: { $type: 'color', $value: '#ffffff' }, 50: { $type: 'color', $value: '#eeeeee' } } },
        });
        expect(files['01 Theme.SpareBank 1.json']).toContain('\n  "color": {');
    });

    it('colorFiles gir figma-filene, og lister plattformene ved ukjent plattform', () => {
        expect(Object.keys(colorFiles('figma', [buildTheme(sb1)], '0'))).toEqual([`01 Theme.${sb1.figmaName}.json`]);
        expect(() => colorFiles('windows', [], '0')).toThrow('Ukjent plattform: windows. Bruk figma, web, android, ios.');
    });
});
