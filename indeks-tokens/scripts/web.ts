// CSS og Tailwind 4-tema. Alle funksjonene er rene: modell inn, filinnhold ut.

import { themeableDefaults } from '../themes/themeables';
import type { ThemeableProperties } from '../themes/types';
import { primitivVariabel, type ByggetTema } from './farger';
import {
    cssNavn,
    erDirekte,
    flatTokens,
    semantiskNavn,
    semantiskVariabel,
    themeableVariabel,
    topptekst,
    type Semantisk,
    type Token,
    type TokenTrær,
} from './tokens';

/** Én CSS-blokk per token-type, i samme rekkefølge som filene ble lest. */
export function tokenCss(versjon: string, trær: TokenTrær): string[] {
    return Object.entries(trær).map(([type, tre]) => {
        const linjer = flatTokens(tre, type).map((t) => `    ${cssNavn(t)}: ${t.value};`);
        return `${topptekst(versjon)}:root,:host {\n${linjer.join('\n')}\n}`;
    });
}

export function temaCss(tema: ByggetTema): string {
    const linjer: string[] = [];
    for (const [navn, skala] of Object.entries(tema.skalaer))
        for (const [steg, hex] of Object.entries(skala)) linjer.push(`${primitivVariabel(`${navn}.${steg}`)}: ${hex}`);

    const t = slåSammen(themeableDefaults, tema.themeable);
    for (const [k, v] of Object.entries(t.fontFamily)) if (v) linjer.push(`${themeableVariabel('font-family', k)}: ${v}`);
    for (const [k, v] of Object.entries(t.fontWeight)) if (v !== undefined) linjer.push(`${themeableVariabel('font-weight', k)}: ${v}`);
    for (const [k, v] of Object.entries(t.radius)) if (v !== undefined) linjer.push(`${themeableVariabel('border-radius', k)}: ${v}`);
    return `:root, :host {\n${linjer.map((l) => `  ${l};\n`).join('')}}\n`;
}

/** Temaet overstyrer standardverdiene nøkkel for nøkkel. */
function slåSammen(standard: ThemeableProperties, tema: ThemeableProperties) {
    return {
        fontFamily: { ...standard['font-family'], ...tema['font-family'] },
        fontWeight: { ...standard['font-weight'], ...tema['font-weight'] },
        radius: { ...standard.border?.radius, ...tema.border?.radius },
    };
}

const primitivVar = (v: string) => (erDirekte(v) ? v : `var(${primitivVariabel(v)})`);

export function semantiskCss(lys: Semantisk, mørk: Semantisk): string {
    const vars = (s: Semantisk) =>
        Object.entries(s)
            .map(([navn, v]) => `  ${semantiskVariabel(navn)}: ${primitivVar(v)};`)
            .join('\n');
    // Kroken regner ut fargene på nytt der den står, så primitiver satt på en seksjon slår gjennom.
    // `:not(.ix-light-mode)` lar en seksjon med egen lys modus slippe den mørke regelen fra siden.
    const mørkKrok = (modus: string) => `${modus} ${TEMA_KROK}:not(.ix-light-mode)`;
    return `
:root, :host, .ix-light-mode, ${TEMA_KROK} {
  color-scheme: light;
${vars(lys)}
}
@media (prefers-color-scheme: dark) {
    .regard-color-scheme-preference, ${mørkKrok('.regard-color-scheme-preference')} {
        color-scheme: dark;
${vars(mørk)}
    }
}
.ix-dark-mode, ${mørkKrok('.ix-dark-mode')} {
  color-scheme: dark;
${vars(mørk)}
}`;
}

/** Seksjoner med eget tema. Her regnes de semantiske fargene ut på nytt. */
export const TEMA_KROK = '[data-ix-theme]';

/*
 * Tailwind-temaet aliaser bare Tailwind-navnerommene til våre variabler. `@theme inline` er påkrevd:
 * uten `inline` regnes verdien ut på :root, og .ix-dark-mode og [data-density] lenger ned i treet
 * slår ikke gjennom.
 */

/** Bygger på lys modus. Lys og mørk har samme nøkler (`sjekkSammeNøkler`). */
export function tailwindFarger(lys: Semantisk): string {
    const linjer = Object.keys(lys)
        .sort((a, b) => semantiskNavn(a).localeCompare(semantiskNavn(b)))
        .map((n) => `    --${semantiskNavn(n)}: var(${semantiskVariabel(n)});`);
    // Tailwinds dark: følger samme klasse som Indeks, ikke prefers-color-scheme.
    return `@custom-variant dark (&:where(.ix-dark-mode, .ix-dark-mode *));

@theme inline {
${linjer.join('\n')}
}
`;
}

/** Breakpoints brukes i media queries, der Tailwind ikke slår opp var(), så de får verdien direkte. */
const REGLER = [
    { match: ['border', 'radius'], navnerom: 'radius' },
    { match: ['breakpoint'], navnerom: 'breakpoint', direkte: true },
    { match: ['font', 'weight'], navnerom: 'font-weight' },
    { match: ['line', 'height'], navnerom: 'leading' },
    { match: ['transition', 'animation'], navnerom: 'ease', nøkkelUtenRest: 'default' },
];

function tailwindNavn(t: Token): [string, string] | undefined {
    for (const r of REGLER) {
        if (!r.match.every((s, i) => t.path[i] === s)) continue;
        const rest = t.path.slice(r.match.length);
        const nøkkel = rest.length ? rest.join('-') : r.nøkkelUtenRest;
        if (nøkkel) return [`--${r.navnerom}-${nøkkel}`, r.direkte ? t.value : `var(${cssNavn(t)})`];
    }
}

export function tailwindTokens(versjon: string, trær: TokenTrær): string {
    const ut = new Map<string, string>();
    for (const [type, tre] of Object.entries(trær))
        for (const t of flatTokens(tre, type)) {
            const par = t.internal ? undefined : tailwindNavn(t);
            if (par) ut.set(...par);
        }

    // Nøklene fra themeables finnes ikke i tokens/*.json. Font-family normal blir sans,
    // fordi .font-normal alt er font-weight i Tailwind.
    for (const k of Object.keys(themeableDefaults['font-family'] ?? {}))
        ut.set(`--font-${k === 'normal' ? 'sans' : k}`, `var(${themeableVariabel('font-family', k)})`);
    for (const k of Object.keys(themeableDefaults['font-weight'] ?? {}))
        ut.set(`--font-weight-${k}`, `var(${themeableVariabel('font-weight', k)})`);
    for (const k of Object.keys(themeableDefaults.border?.radius ?? {}))
        ut.set(`--radius-${k}`, `var(${themeableVariabel('border-radius', k)})`);

    const linjer = [...ut]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([n, v]) => `    ${n}: ${v};`)
        .join('\n');
    return `${topptekst(versjon)}@theme inline {\n${linjer}\n}\n`;
}
