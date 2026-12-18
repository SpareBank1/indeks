// Figma, Android og iOS. Rene funksjoner: modell inn, { filsti: innhold } ut.

import type { ByggetTema } from './farger';

export type Filer = Record<string, string>;
type Moduser = { light: Record<string, string>; dark: Record<string, string> };

/** Bare temaene som finnes som modus i Figma-fila. */
const FIGMA_TEMAER = ['sb1', 'kredittbanken'];

export function figma(temaer: ByggetTema[]): Filer {
    const filer: Filer = {};
    for (const tema of temaer.filter((t) => FIGMA_TEMAER.includes(t.name))) {
        const color: Record<string, Record<string, { $type: 'color'; $value: string }>> = {};
        for (const [navn, skala] of Object.entries(tema.skalaer)) {
            color[navn] = {};
            for (const [steg, hex] of Object.entries(skala)) color[navn][steg] = { $type: 'color', $value: hex };
        }
        if (!tema.figmaName) throw new Error(`Temaet «${tema.name}» mangler figmaName, som er navnet på Figma-fila.`);
        filer[`01 Theme.${tema.figmaName}.json`] = JSON.stringify({ color }, null, 2);
    }
    return filer;
}

/** Hex med 3, 4, 6 eller 8 sifre, alltid utvidet til 6 eller 8. Skalaene kan gi kort hex som `#320`. */
function fullHex(hex: string): string {
    const h = hex.replace('#', '').toLowerCase();
    if (![3, 4, 6, 8].includes(h.length)) throw new Error(`Invalid hex color format: ${hex}`);
    return h.length < 6 ? [...h].map((c) => c + c).join('') : h;
}

/** `#RRGGBB` → `0xFFRRGGBB`, `#RRGGBBAA` → `0xAARRGGBB`. */
function androidHex(verdi: string): string {
    const v = fullHex(verdi).toUpperCase();
    return v.length === 6 ? `0xFF${v}` : `0x${v.slice(-2)}${v.slice(0, -2)}`;
}

/** Navn som i FFE: små bokstaver, og både `.` og `-` skiller ledd. `fill.main.default-hover` → `fillMainDefaultHover`. */
const camel = (deler: string[]) => deler.map((d, i) => (i === 0 ? d : d.charAt(0).toUpperCase() + d.slice(1))).join('');
const ledd = (navn: string) => navn.toLowerCase().split(/[.-]/);

export function android(farger: Moduser, versjon: string): Filer {
    const vals = (s: Record<string, string>) =>
        Object.entries(s)
            .map(([n, v]) => `val ${camel(ledd(n))} = Color(${androidHex(v)})`)
            .join('\n');
    return {
        'Colors.kt': `
/* Generated from Figma tokens */
/* Fargene er bygget fra Indeks Tokens versjon: ${versjon} */

object Colors {

    object LightDefault {
        ${vals(farger.light)}
    }

    object DarkDefault {
        ${vals(farger.dark)}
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
const colorset = (navn: string) => `${camel(ledd(navn).filter((d) => d !== 'color'))}.colorset`;

export function ios(farger: Moduser, versjon: string): Filer {
    const rot = 'SemanticColors.xcassets';
    const filer: Filer = {
        [`${rot}/Contents.json`]: XCODE_INFO,
        [`${rot}/README.md`]: `# Semantic Colors

Fargene er bygget fra Indeks Tokens versjon: ${versjon}

Dokumentasjon på: https://design.sparebank1.no/docs/grunnleggende/tokens/farger-native
`,
        [`${rot}/default/Contents.json`]: XCODE_INFO,
    };
    for (const navn of Object.keys(farger.light)) {
        filer[`${rot}/default/${colorset(navn)}/Contents.json`] = `{
  "colors" : [
   {
      "color" : {
        "color-space" : "srgb",
        "components" : ${srgb(farger.light[navn])}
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
        "components" : ${srgb(farger.dark[navn])}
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
    return filer;
}
