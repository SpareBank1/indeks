export const themes = [
    { value: 'sb1', label: 'SpareBank 1' },
    { value: 'kredittbanken', label: 'Kredittbanken' },
] as const;

export type ThemeValue = (typeof themes)[number]['value'];

export const DEFAULT_THEME: ThemeValue = 'sb1';

/** Snever allowlist-validering — brukes på verdier fra localStorage/select. */
export function isValidTheme(value: string | null): value is ThemeValue {
    return themes.some((t) => t.value === value);
}

/**
 * Slår et (potensielt untrusted) theme-navn opp mot allowlisten og returnerer
 * stylesheet-URL-en. URL-en bygges fra selve array-konstanten (`match.value`),
 * ikke fra input-strengen — så ingen untrusted DOM/localStorage-tekst kan flyte
 * inn i en `<link href>` (CodeQL js/xss-through-dom).
 */
export function themeStylesheetHref(value: string | null): string {
    const match = themes.find((t) => t.value === value) ?? themes[0];
    return `./themes/${match.value}.css`;
}

// PROBE (ADR-DS-015): høykontrasttema.
export const contrastOptions = [
    { value: 'standard', label: 'Standard' },
    { value: 'system', label: 'Følg system (AAA ved økt kontrast)' },
    { value: 'aaa', label: 'Høykontrast: AAA' },
    { value: 'windows', label: 'Høykontrast: Windows-lik' },
] as const;
export type ContrastValue = (typeof contrastOptions)[number]['value'];
export const isContrast = (v: string | null): v is ContrastValue => contrastOptions.some((o) => o.value === v);

export const colorSchemeOptions = [
    { value: 'system', label: 'Følg system', className: 'regard-color-scheme-preference' },
    { value: 'light', label: 'Lys', className: 'ix-light-mode' },
    { value: 'dark', label: 'Mørk', className: 'ix-dark-mode' },
] as const;
export type ColorSchemeValue = (typeof colorSchemeOptions)[number]['value'];
export const isColorScheme = (v: string | null): v is ColorSchemeValue => colorSchemeOptions.some((o) => o.value === v);
export const colorSchemeClass = (v: ColorSchemeValue) =>
    colorSchemeOptions.find((o) => o.value === v)?.className ?? 'regard-color-scheme-preference';
