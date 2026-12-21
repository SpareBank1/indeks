// Figma, Android og iOS. Rene funksjoner: modell inn, { filsti: innhold } ut.

import type { GeneratedTheme, ResolvedColors } from './colors';

/**
 * Filene en plattform lager: sti → innhold.
 *
 * @example
 * { 'themes/sb1.css': ':root, :host { … }', 'colors.css': '…' }
 */
export type OutputFiles = Record<string, string>;
type ResolvedModes = { light: ResolvedColors; dark: ResolvedColors };

/** Bare temaene som finnes som modus i Figma-fila. */
const FIGMA_THEMES = ['sb1', 'kredittbanken'];

export function figma(builtThemes: GeneratedTheme[]): OutputFiles {
    const files: OutputFiles = {};
    for (const theme of builtThemes.filter((t) => FIGMA_THEMES.includes(t.name))) {
        const color: Record<string, Record<string, { $type: 'color'; $value: string }>> = {};
        for (const [name, scale] of Object.entries(theme.scales)) {
            color[name] = {};
            for (const [step, hex] of Object.entries(scale)) color[name][step] = { $type: 'color', $value: hex };
        }
        if (!theme.figmaName) throw new Error(`Temaet «${theme.name}» mangler figmaName, som er navnet på Figma-fila.`);
        files[`01 Theme.${theme.figmaName}.json`] = JSON.stringify({ color }, null, 2);
    }
    return files;
}

/** Hex med 3, 4, 6 eller 8 sifre, alltid utvidet til 6 eller 8. Skalaene kan gi kort hex som `#320`. */
function fullHex(hex: string): string {
    const digits = hex.replace('#', '');
    if (![3, 4, 6, 8].includes(digits.length)) throw new Error(`Invalid hex color format: ${hex}`);
    return digits.length < 6 ? [...digits].map((c) => c + c).join('') : digits;
}

/** `#RRGGBB` → `0xFFRRGGBB`, `#RRGGBBAA` → `0xAARRGGBB`. */
function androidHex(value: string): string {
    const v = fullHex(value).toUpperCase();
    return v.length === 6 ? `0xFF${v}` : `0x${v.slice(-2)}${v.slice(0, -2)}`;
}

/** Navn som i FFE: små bokstaver, og både `.` og `-` skiller ledd. `fill.main.default-hover` → `fillMainDefaultHover`. */
const camelCase = (parts: string[]) => parts.map((d, i) => (i === 0 ? d : d.charAt(0).toUpperCase() + d.slice(1))).join('');
const segments = (name: string) => name.toLowerCase().split(/[.-]/);

export function android(colors: ResolvedModes, version: string): OutputFiles {
    const kotlinVals = (colorsByName: Record<string, string>) =>
        Object.entries(colorsByName)
            .map(([name, hex]) => `val ${camelCase(segments(name))} = Color(${androidHex(hex)})`)
            .join('\n        ');
    return {
        'Colors.kt': `
/* Generated from Figma tokens */
/* Fargene er bygget fra Indeks Tokens versjon: ${version} */

object Colors {

    object LightDefault {
        ${kotlinVals(colors.light)}
    }

    object DarkDefault {
        ${kotlinVals(colors.dark)}
    }
}


`,
    };
}

const XCODE_INFO = `{
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}`;

/** Hex med 3, 4, 6 eller 8 sifre → sRGB-komponenter 0–1 med tre desimaler. */
function srgbComponents(hex: string): string {
    const [r, g, b, a = 255] = (fullHex(hex).match(/../g) ?? []).map((x) => parseInt(x, 16));
    const channel = (x: number) => (x / 255).toFixed(3);
    return `{
        "alpha": "${channel(a)}",
        "blue": "${channel(b)}",
        "green": "${channel(g)}",
        "red": "${channel(r)}"
    }`;
}

/** `component.button.fill-hover` → `componentButtonFillHover.colorset`. Leddet `color` utelates, som i FFE. */
const colorset = (name: string) => `${camelCase(segments(name).filter((d) => d !== 'color'))}.colorset`;

export function ios(colors: ResolvedModes, version: string): OutputFiles {
    const root = 'SemanticColors.xcassets';
    const files: OutputFiles = {
        [`${root}/Contents.json`]: XCODE_INFO,
        [`${root}/README.md`]: `# Semantic Colors

Fargene er bygget fra Indeks Tokens versjon: ${version}

Dokumentasjon på: https://beta.design.sparebank1.no/docs/grunnleggende/tokens/farger-native
`,
        [`${root}/default/Contents.json`]: XCODE_INFO,
    };
    for (const name of Object.keys(colors.light)) {
        files[`${root}/default/${colorset(name)}/Contents.json`] = `{
  "colors" : [
   {
      "color" : {
        "color-space" : "srgb",
        "components" : ${srgbComponents(colors.light[name])}
      },
      "idiom" : "universal"
    },
    {
      "appearances" : [
        {
          "appearance" : "luminosity",
          "value" : "dark"
        }
      ],
      "color" : {
        "color-space" : "srgb",
        "components" : ${srgbComponents(colors.dark[name])}
      },
      "idiom" : "universal"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
`;
    }
    return files;
}
