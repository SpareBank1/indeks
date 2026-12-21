/**
 * `@sb1/indeks-tokens/generate`: fargeskalaer i runtime, i Node eller nettleseren.
 *
 * De semantiske tokenene (`--ix-color-*`) peker på primitivene med `var(--ii-primitive-*)`. Sett nye
 * `--ii-primitive-<navn>-<steg>` på `:root` for hele siden, eller på et element med `data-ix-theme`
 * for en seksjon. Andre steder slår de ikke gjennom, fordi `--ix-color-*` bare regnes ut der og
 * arves ferdig utregnet. Har seksjonen en annen modus enn området rundt, settes modusklassen
 * (`ix-light-mode`, `ix-dark-mode`) på seksjonen selv.
 *
 * Det er den eneste tillatte bruken av `--ii-` utenfor Indeks, og derfor eies navnene her.
 */

import { DEFAULT_STEPS } from '../themes/types';
import type { OriginColor, OriginScaleNames } from '../themes/types';
import { buildScale, primitiveVariable, type ColorScaleOptions } from './colors';

export type { OriginColor, OriginScaleNames } from '../themes/types';
export type { ColorScaleOptions } from './colors';
export { DEFAULT_CHROMA, DEFAULT_LIGHTNESS, getOriginChroma } from './colors';
export { DEFAULT_STEPS } from '../themes/types';

/** CSS-variabelnavn (`--ii-primitive-<navn>-<steg>`) → hex. */
export type ColorScaleVariables = Record<string, OriginColor>;

/**
 * En skala på 20 trinn fra én basisfarge, som CSS-variabler. Navnekonvensjonen og regelen om at
 * gray-0 alltid er hvit følger med, så du slipper å hardkode dem.
 *
 * `options` justerer lysstyrke og chroma, for å prøve ut nye skalaer. Fargen må være hex, `rgb()`
 * eller `hsl()`, ellers kastes en feil.
 *
 * @example
 * buildColorScaleVariables('brand', '#0078D8')
 * // → { '--ii-primitive-brand-0': '#...', ..., '--ii-primitive-brand-950': '#...' }
 */
export function buildColorScaleVariables(
    name: OriginScaleNames,
    color: OriginColor,
    options?: ColorScaleOptions
): ColorScaleVariables {
    const scale = buildScale(name, color, options);
    const variables: ColorScaleVariables = {};
    for (const step of DEFAULT_STEPS) variables[primitiveVariable(`${name}.${step}`)] = scale[step];
    return variables;
}

/** Bare det som trengs av et element, så typen virker uten DOM. */
type StyleTarget = { style: { setProperty(property: string, value: string): void } };
type StyleRemoveTarget = { style: { removeProperty(property: string): unknown } };

/**
 * Setter variablene som inline-stil på et element (nettleser).
 *
 * @example
 * const vars = buildColorScaleVariables('brand', '#0078D8');
 * applyColorScaleVariables(document.documentElement, vars);
 */
export function applyColorScaleVariables(element: StyleTarget, variables: ColorScaleVariables): void {
    for (const [p, v] of Object.entries(variables)) element.style.setProperty(p, v);
}

/**
 * Fjerner variablene igjen, for eksempel når brukeren forlater en visning i en SPA.
 *
 * @example
 * removeColorScaleVariables(seksjon, vars);
 */
export function removeColorScaleVariables(element: StyleRemoveTarget, variables: ColorScaleVariables): void {
    for (const p of Object.keys(variables)) element.style.removeProperty(p);
}

/**
 * Variablene som verdi til et `style`-attributt, til SSR. Inline-stil vinner uansett hvor
 * Indeks-CSS-en lastes, så dette er tryggere enn en `<style>`-blokk.
 *
 * @example
 * const vars = buildColorScaleVariables('brand', bedrift.farge);
 * `<section data-ix-theme style="${colorScaleVariablesToStyle(vars)}">`
 */
export function colorScaleVariablesToStyle(variables: ColorScaleVariables): string {
    return Object.entries(variables)
        .map(([p, v]) => `${p}: ${v}`)
        .join('; ');
}

export type ColorScaleVariablesToCssOptions = {
    /** Selektor deklarasjonene pakkes i. Standard `:root`. For en seksjon: `[data-ix-theme="…"]`. */
    selector?: string;
};

/**
 * Variablene som en CSS-blokk, til et `<style>`-element eller et svar fra en Node-backend.
 *
 * @example
 * const vars = buildColorScaleVariables('brand', '#0078D8');
 * colorScaleVariablesToCss(vars);
 * // → ':root {\n  --ii-primitive-brand-0: #...;\n  ...\n}'
 */
export function colorScaleVariablesToCss(
    variables: ColorScaleVariables,
    { selector = ':root' }: ColorScaleVariablesToCssOptions = {}
): string {
    const lines = Object.entries(variables).map(([p, v]) => `  ${p}: ${v};`);
    return `${selector} {\n${lines.join('\n')}\n}`;
}
