// CSS og Tailwind 4-tema. Alle funksjonene er rene: modell inn, filinnhold ut.

import { themeableDefaults } from '../themes/themeables';
import type { ThemeableProperties } from '../themes/types';
import { primitiveVariable, type GeneratedTheme } from './colors';
import {
    cssName,
    isDirect,
    flattenTokens,
    semanticName,
    semanticVariable,
    themeableVariable,
    header,
    type SemanticColors,
    type Token,
    type TokenTrees,
} from './tokens';

/** Én CSS-blokk per token-type, i samme rekkefølge som filene ble lest. */
export function tokenCss(version: string, trees: TokenTrees): string[] {
    return Object.entries(trees).map(([type, tree]) => {
        const lines = flattenTokens(tree, type).map((t) => `    ${cssName(t)}: ${t.value};`);
        return `${header(version)}:root,:host {\n${lines.join('\n')}\n}`;
    });
}

export function themeCss(theme: GeneratedTheme): string {
    const lines: string[] = [];
    for (const [name, scale] of Object.entries(theme.scales))
        for (const [step, hex] of Object.entries(scale)) lines.push(`${primitiveVariable(`${name}.${step}`)}: ${hex}`);

    const t = merge(themeableDefaults, theme.themeable);
    for (const [k, v] of Object.entries(t.fontFamily)) if (v) lines.push(`${themeableVariable('font-family', k)}: ${v}`);
    for (const [k, v] of Object.entries(t.fontWeight)) if (v !== undefined) lines.push(`${themeableVariable('font-weight', k)}: ${v}`);
    for (const [k, v] of Object.entries(t.radius)) if (v !== undefined) lines.push(`${themeableVariable('border-radius', k)}: ${v}`);
    return `:root, :host {\n${lines.map((l) => `  ${l};\n`).join('')}}\n`;
}

/** Temaet overstyrer standardverdiene nøkkel for nøkkel. */
function merge(defaults: ThemeableProperties, theme: ThemeableProperties) {
    return {
        fontFamily: { ...defaults['font-family'], ...theme['font-family'] },
        fontWeight: { ...defaults['font-weight'], ...theme['font-weight'] },
        radius: { ...defaults.border?.radius, ...theme.border?.radius },
    };
}

const primitiveVar = (v: string) => (isDirect(v) ? v : `var(${primitiveVariable(v)})`);

export function semanticCss(lightColors: SemanticColors, darkColors: SemanticColors): string {
    const vars = (s: SemanticColors) =>
        Object.entries(s)
            .map(([name, v]) => `  ${semanticVariable(name)}: ${primitiveVar(v)};`)
            .join('\n');
    // Kroken regner ut fargene på nytt der den står, så primitiver satt på en seksjon slår gjennom.
    // `:not(.ix-light-mode)` lar en seksjon med egen lys modus slippe den mørke regelen fra siden.
    const darkHook = (mode: string) => `${mode} ${THEME_HOOK}:not(.ix-light-mode)`;
    return `
:root, :host, .ix-light-mode, ${THEME_HOOK} {
  color-scheme: light;
${vars(lightColors)}
}
@media (prefers-color-scheme: dark) {
    .regard-color-scheme-preference, ${darkHook('.regard-color-scheme-preference')} {
        color-scheme: dark;
${vars(darkColors)}
    }
}
.ix-dark-mode, ${darkHook('.ix-dark-mode')} {
  color-scheme: dark;
${vars(darkColors)}
}`;
}

/** Seksjoner med eget tema. Her regnes de semantiske fargene ut på nytt. */
export const THEME_HOOK = '[data-ix-theme]';

/*
 * Tailwind-temaet aliaser bare Tailwind-navnerommene til våre variabler. `@theme inline` er påkrevd:
 * uten `inline` regnes verdien ut på :root, og .ix-dark-mode og [data-density] lenger ned i treet
 * slår ikke gjennom.
 */

/** Bygger på lys modus. Lys og mørk har samme nøkler (`checkSameKeys`). */
export function tailwindColors(lightColors: SemanticColors): string {
    const lines = Object.keys(lightColors)
        .sort((a, b) => semanticName(a).localeCompare(semanticName(b)))
        .map((n) => `    --${semanticName(n)}: var(${semanticVariable(n)});`);
    // Tailwinds dark: følger samme klasse som Indeks, ikke prefers-color-scheme.
    return `@custom-variant dark (&:where(.ix-dark-mode, .ix-dark-mode *));

@theme inline {
${lines.join('\n')}
}
`;
}

/** Breakpoints brukes i media queries, der Tailwind ikke slår opp var(), så de får verdien direkte. */
const RULES = [
    { match: ['border', 'radius'], namespace: 'radius' },
    { match: ['breakpoint'], namespace: 'breakpoint', direct: true },
    { match: ['font', 'weight'], namespace: 'font-weight' },
    { match: ['line', 'height'], namespace: 'leading' },
    { match: ['transition', 'animation'], namespace: 'ease', keyWithoutRest: 'default' },
];

function tailwindName(t: Token): [string, string] | undefined {
    for (const r of RULES) {
        if (!r.match.every((s, i) => t.path[i] === s)) continue;
        const rest = t.path.slice(r.match.length);
        const key = rest.length ? rest.join('-') : r.keyWithoutRest;
        if (key) return [`--${r.namespace}-${key}`, r.direct ? t.value : `var(${cssName(t)})`];
    }
}

export function tailwindTokens(version: string, trees: TokenTrees): string {
    const out = new Map<string, string>();
    for (const [type, tree] of Object.entries(trees))
        for (const t of flattenTokens(tree, type)) {
            const pair = t.internal ? undefined : tailwindName(t);
            if (pair) out.set(...pair);
        }

    // Nøklene fra themeables finnes ikke i tokens/*.json. Font-family normal blir sans,
    // fordi .font-normal alt er font-weight i Tailwind.
    for (const k of Object.keys(themeableDefaults['font-family'] ?? {}))
        out.set(`--font-${k === 'normal' ? 'sans' : k}`, `var(${themeableVariable('font-family', k)})`);
    for (const k of Object.keys(themeableDefaults['font-weight'] ?? {}))
        out.set(`--font-weight-${k}`, `var(${themeableVariable('font-weight', k)})`);
    for (const k of Object.keys(themeableDefaults.border?.radius ?? {}))
        out.set(`--radius-${k}`, `var(${themeableVariable('border-radius', k)})`);

    const lines = [...out]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([n, v]) => `    ${n}: ${v};`)
        .join('\n');
    return `${header(version)}@theme inline {\n${lines}\n}\n`;
}
