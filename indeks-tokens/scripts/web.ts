// CSS og Tailwind 4-tema. Alle funksjonene er rene: modell inn, filinnhold ut.

import { themeableDefaults } from '../themes/themeables';
import type { ThemeableProperties } from '../themes/types';
import { primitiveVariable, type GeneratedTheme } from './colors';
import {
    cssName,
    isColorValue,
    flattenTokens,
    semanticName,
    semanticVariable,
    themeableVariable,
    generatedHeader,
    type SemanticRefs,
    type Token,
    type TokensByType,
} from './tokens';

/** Én CSS-blokk per token-type, i samme rekkefølge som filene ble lest. */
export function tokenCssBlocks(version: string, tokensByType: TokensByType): string[] {
    return Object.entries(tokensByType).map(([type, tokenGroup]) => {
        const lines = flattenTokens(tokenGroup, type).map((t) => `    ${cssName(t)}: ${t.value};`);
        return `${generatedHeader(version)}:root,:host {\n${lines.join('\n')}\n}`;
    });
}

export function themeCss(theme: GeneratedTheme): string {
    const lines: string[] = [];
    for (const [name, scale] of Object.entries(theme.scales))
        for (const [step, hex] of Object.entries(scale)) lines.push(`${primitiveVariable(`${name}.${step}`)}: ${hex}`);

    const themeable = merge(themeableDefaults, theme.themeable);
    for (const [name, value] of Object.entries(themeable.fontFamily)) if (value) lines.push(`${themeableVariable('font-family', name)}: ${value}`);
    for (const [name, value] of Object.entries(themeable.fontWeight)) if (value !== undefined) lines.push(`${themeableVariable('font-weight', name)}: ${value}`);
    for (const [name, value] of Object.entries(themeable.radius)) if (value !== undefined) lines.push(`${themeableVariable('border-radius', name)}: ${value}`);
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

const cssColor = (refOrColor: string) => (isColorValue(refOrColor) ? refOrColor : `var(${primitiveVariable(refOrColor)})`);

export function semanticCss(lightRefs: SemanticRefs, darkRefs: SemanticRefs): string {
    const declarations = (refs: SemanticRefs) =>
        Object.entries(refs)
            .map(([name, ref]) => `  ${semanticVariable(name)}: ${cssColor(ref)};`)
            .join('\n');
    // Kroken regner ut fargene på nytt der den står, så primitiver satt på en seksjon slår gjennom.
    // `:not(.ix-light-mode)` lar en seksjon med egen lys modus slippe den mørke regelen fra siden.
    const darkHook = (mode: string) => `${mode} ${THEME_HOOK}:not(.ix-light-mode)`;
    return `
:root, :host, .ix-light-mode, ${THEME_HOOK} {
  color-scheme: light;
${declarations(lightRefs)}
}
@media (prefers-color-scheme: dark) {
    .regard-color-scheme-preference, ${darkHook('.regard-color-scheme-preference')} {
        color-scheme: dark;
${declarations(darkRefs)}
    }
}
.ix-dark-mode, ${darkHook('.ix-dark-mode')} {
  color-scheme: dark;
${declarations(darkRefs)}
}`;
}

/** Seksjoner med eget tema. Her regnes de semantiske fargene ut på nytt. */
export const THEME_HOOK = '[data-ix-theme]';

/*
 * Tailwind-temaet aliaser bare Tailwind-navnerommene til våre variabler. `@theme inline` er påkrevd:
 * uten `inline` regnes verdien ut på :root, og .ix-dark-mode og [data-density] lenger ned i treet
 * slår ikke gjennom.
 */

/** Bygger på lys modus. Lys og mørk har samme nøkler (`checkLightDarkKeys`). */
export function tailwindColors(lightRefs: SemanticRefs): string {
    const lines = Object.keys(lightRefs)
        .sort((a, b) => semanticName(a).localeCompare(semanticName(b)))
        .map((name) => `    --${semanticName(name)}: var(${semanticVariable(name)});`);
    // Tailwinds dark: følger samme klasse som Indeks, ikke prefers-color-scheme.
    return `@custom-variant dark (&:where(.ix-dark-mode, .ix-dark-mode *));

@theme inline {
${lines.join('\n')}
}
`;
}

/** Breakpoints brukes i media queries, der Tailwind ikke slår opp var(), så de får verdien direkte. */
const TAILWIND_NAMESPACES = [
    { match: ['border', 'radius'], namespace: 'radius' },
    { match: ['breakpoint'], namespace: 'breakpoint', direct: true },
    { match: ['font', 'weight'], namespace: 'font-weight' },
    { match: ['line', 'height'], namespace: 'leading' },
    { match: ['transition', 'animation'], namespace: 'ease', keyWithoutRest: 'default' },
];

function tailwindAlias(t: Token): [string, string] | undefined {
    for (const rule of TAILWIND_NAMESPACES) {
        if (!rule.match.every((s, i) => t.path[i] === s)) continue;
        const rest = t.path.slice(rule.match.length);
        const key = rest.length ? rest.join('-') : rule.keyWithoutRest;
        if (key) return [`--${rule.namespace}-${key}`, rule.direct ? t.value : `var(${cssName(t)})`];
    }
}

export function tailwindTokens(version: string, tokensByType: TokensByType): string {
    const tailwindVars = new Map<string, string>();
    for (const [type, tokenGroup] of Object.entries(tokensByType))
        for (const t of flattenTokens(tokenGroup, type)) {
            const alias = t.internal ? undefined : tailwindAlias(t);
            if (alias) tailwindVars.set(...alias);
        }

    // Nøklene fra themeables finnes ikke i tokens/*.json. Font-family normal blir sans,
    // fordi .font-normal alt er font-weight i Tailwind.
    for (const name of Object.keys(themeableDefaults['font-family'] ?? {}))
        tailwindVars.set(`--font-${name === 'normal' ? 'sans' : name}`, `var(${themeableVariable('font-family', name)})`);
    for (const name of Object.keys(themeableDefaults['font-weight'] ?? {}))
        tailwindVars.set(`--font-weight-${name}`, `var(${themeableVariable('font-weight', name)})`);
    for (const name of Object.keys(themeableDefaults.border?.radius ?? {}))
        tailwindVars.set(`--radius-${name}`, `var(${themeableVariable('border-radius', name)})`);

    const lines = [...tailwindVars]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, value]) => `    ${name}: ${value};`)
        .join('\n');
    return `${generatedHeader(version)}@theme inline {\n${lines}\n}\n`;
}
