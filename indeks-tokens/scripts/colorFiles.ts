// Fargefilene per plattform. Delt av bygget og CLI-en, så begge gir det samme.

import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import dark from '../tokens/colors/from-figma/02 Semantic colors.Dark.json';
import light from '../tokens/colors/from-figma/02 Semantic colors.Light.json';
import { resolveRefs, type GeneratedTheme } from './colors';
import { flattenSemantic, checkLightDarkKeys } from './tokens';
import { android, figma, ios, type OutputFiles } from './platforms';
import { semanticCss, tailwindColors, themeCss } from './web';

// Leses først når de trengs, så Figma-temaene ikke avhenger av de semantiske fargene.
// Sjekken gjelder alle plattformer: en farge som bare finnes i én modus, gir ellers stille feil.
function semanticRefsFromFiles({ light, dark }: SemanticFiles) {
    const lightRefs = flattenSemantic(light);
    const darkRefs = flattenSemantic(dark);
    checkLightDarkKeys(lightRefs, darkRefs);
    return { lightRefs, darkRefs };
}

type SemanticFiles = { light: { color?: unknown }; dark: { color?: unknown } };

export const PLATFORMS = ['figma', 'web', 'android', 'ios'] as const;

/**
 * Native-plattformene får det første temaet med ferdige hex-verdier, web og Figma får alle.
 * `themeOnly` gir bare temafilene på web, til et eget tema: det semantiske laget kommer da fra
 * pakken eller CDN, så det følger versjonen siden bruker. `semanticFiles` er for testene.
 */
export function colorFiles(
    platform: string,
    builtThemes: GeneratedTheme[],
    version: string,
    { themeOnly = false, semanticFiles = { light, dark } as SemanticFiles } = {},
): OutputFiles {
    const native = () => {
        const [theme] = builtThemes;
        const { lightRefs, darkRefs } = semanticRefsFromFiles(semanticFiles);
        return { light: resolveRefs(lightRefs, theme), dark: resolveRefs(darkRefs, theme) };
    };
    switch (platform) {
        case 'figma':
            return figma(builtThemes);
        case 'web': {
            const themeFiles = Object.fromEntries(builtThemes.map((t) => [`themes/${t.name}.css`, themeCss(t)]));
            if (themeOnly) return themeFiles;
            const { lightRefs, darkRefs } = semanticRefsFromFiles(semanticFiles);
            return { ...themeFiles, 'colors.css': semanticCss(lightRefs, darkRefs), 'tailwind-colors.css': tailwindColors(lightRefs) };
        }
        case 'android':
            return android(native(), version);
        case 'ios':
            return ios(native(), version);
        default:
            throw new Error(`Ukjent plattform: ${platform}. Bruk ${PLATFORMS.join(', ')}.`);
    }
}

export function writeFiles(dir: string, files: OutputFiles): void {
    for (const [file, content] of Object.entries(files)) {
        const path = join(dir, file);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
    }
}
