// Figma, Android og iOS. Rene funksjoner: modell inn, { filsti: innhold } ut.

import type { GeneratedTheme } from './colors';

export type Files = Record<string, string>;
type Modes = { light: Record<string, string>; dark: Record<string, string> };

/** Bare temaene som finnes som modus i Figma-fila. */
const FIGMA_THEMES = ['sb1', 'kredittbanken'];

export function figma(builtThemes: GeneratedTheme[]): Files {
    const files: Files = {};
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
    const h = hex.replace('#', '');
    if (![3, 4, 6, 8].includes(h.length)) throw new Error(`Invalid hex color format: ${hex}`);
    return h.length < 6 ? [...h].map((c) => c + c).join('') : h;
}

/** `#RRGGBB` → `0xFFRRGGBB`, `#RRGGBBAA` → `0xAARRGGBB`. */
function androidHex(value: string): string {
    const v = fullHex(value).toUpperCase();
    return v.length === 6 ? `0xFF${v}` : `0x${v.slice(-2)}${v.slice(0, -2)}`;
}

/** Navn som i FFE: små bokstaver, og både `.` og `-` skiller ledd. `fill.main.default-hover` → `fillMainDefaultHover`. */
const camel = (parts: string[]) => parts.map((d, i) => (i === 0 ? d : d.charAt(0).toUpperCase() + d.slice(1))).join('');
const segments = (name: string) => name.toLowerCase().split(/[.-]/);

export function android(modes: Modes, version: string): Files {
    const vals = (s: Record<string, string>) =>
        Object.entries(s)
            .map(([n, v]) => `val ${camel(segments(n))} = Color(${androidHex(v)})`)
            .join('\n        ');
    return {
        'Colors.kt': `
/* Generated from Figma tokens */
/* Fargene er bygget fra Indeks Tokens versjon: ${version} */

object Colors {

    object LightDefault {
        ${vals(modes.light)}
    }

    object DarkDefault {
        ${vals(modes.dark)}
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
function srgb(hex: string): string {
    const [r, g, b, a = 255] = (fullHex(hex).match(/../g) ?? []).map((x) => parseInt(x, 16));
    const k = (x: number) => (x / 255).toFixed(3);
    return `{
        "alpha": "${k(a)}",
        "blue": "${k(b)}",
        "green": "${k(g)}",
        "red": "${k(r)}"
    }`;
}

/** `component.button.fill-hover` → `componentButtonFillHover.colorset`. Leddet `color` utelates, som i FFE. */
const colorset = (name: string) => `${camel(segments(name).filter((d) => d !== 'color'))}.colorset`;

export function ios(modes: Modes, version: string): Files {
    const root = 'SemanticColors.xcassets';
    const files: Files = {
        [`${root}/Contents.json`]: XCODE_INFO,
        [`${root}/README.md`]: `# Semantic Colors

Fargene er bygget fra Indeks Tokens versjon: ${version}

Dokumentasjon på: https://beta.design.sparebank1.no/docs/grunnleggende/tokens/farger-native
`,
        [`${root}/default/Contents.json`]: XCODE_INFO,
    };
    for (const name of Object.keys(modes.light)) {
        files[`${root}/default/${colorset(name)}/Contents.json`] = `{
  "colors" : [
   {
      "color" : {
        "color-space" : "srgb",
        "components" : ${srgb(modes.light[name])}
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
        "components" : ${srgb(modes.dark[name])}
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
