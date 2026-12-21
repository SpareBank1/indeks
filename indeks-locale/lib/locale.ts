/** Språkene Indeks har innebygde tekster for. */
export type Locale = 'nb' | 'nn' | 'en';

/**
 * Gjør en språkkode om til `nb`, `nn` eller `en`, eller `null` hvis koden ikke
 * er et av dem. Tåler både HTML-verdier (`nb-NO`, `nn-NO`, `en-GB`) og eldre
 * koder (`no_NO`, `no_NO_NY`), så appen kan bruke den på verdien den alt har.
 *
 * Har koden `nn` eller `nyn` som en av delene, er det nynorsk, og `no` med `ny`
 * likeså. Begynner den med `en`, er det engelsk, og med `nb` eller `no` bokmål.
 */
export function normalizeLocale(value: string | null | undefined): Locale | null {
    const subtags = (value ?? '').trim().toLowerCase().split(/[-_]/);
    const [first] = subtags;
    if (subtags.includes('nn') || subtags.includes('nyn') || (first === 'no' && subtags.includes('ny'))) return 'nn';
    if (first === 'en') return 'en';
    if (first === 'nb' || first === 'no') return 'nb';
    return null;
}

/**
 * Språket et element skal bruke: `lang` på elementet eller nærmeste forelder.
 * Uten element brukes `<html lang>`. Står det et annet språk, ingen `lang`
 * eller er det ingen `document` (på serveren), blir det bokmål.
 */
export function resolveLocale(element?: Element | null): Locale {
    if (typeof document === 'undefined') return 'nb';
    return normalizeLocale(langOf(element)) ?? 'nb';
}

/**
 * `lang` fra nærmeste element med `lang`, ellers fra `<html>`, også for elementer utenfor dokumentet.
 * `closest()` stopper ved en shadow root, så letingen fortsetter fra host-elementet.
 */
export function langOf(element?: Element | null): string | null {
    let node = element;
    while (node) {
        const hit = node.closest('[lang]');
        if (hit) return hit.getAttribute('lang');
        const root = node.getRootNode();
        node = root instanceof ShadowRoot ? root.host : null;
    }
    return document.documentElement.getAttribute('lang');
}

const INTL_LOCALES: Record<Locale, string> = { nb: 'nb-NO', nn: 'nn-NO', en: 'en-GB' };

/**
 * Språkkoden `Intl` skal ha, så tall og datoer følger tekstene. Bokmål og
 * nynorsk er alltid norske. Engelsk beholder regionen fra `lang`, så `en-US`
 * gir amerikansk format. Uten region er engelsk britisk, ikke amerikansk som
 * `Intl` ellers ville valgt for `en`.
 */
export function intlLocale(source?: Element | Locale | null): string {
    if (typeof source === 'string') return INTL_LOCALES[normalizeLocale(source) ?? 'nb'];
    const locale = resolveLocale(source);
    if (locale !== 'en') return INTL_LOCALES[locale];
    try {
        const lang = new Intl.Locale(langOf(source)?.trim().replaceAll('_', '-') ?? '');
        return lang.region ? lang.baseName : 'en-GB';
    } catch {
        return 'en-GB';
    }
}
