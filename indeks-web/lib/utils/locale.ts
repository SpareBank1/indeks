/** Språkene Indeks har innebygde tekster for. */
export type IndeksLocale = 'nb' | 'nn' | 'en';

/** Innebygde tekster for én komponent, per språk. */
export type Translations<Key extends string> = Record<IndeksLocale, Record<Key, string>>;

/**
 * Språket et element skal bruke: `data-locale` på elementet, ellers nærmeste
 * `lang` i dokumentet, ellers bokmål. Da får en app med `<html lang="nn">`
 * nynorsk uten å sette noe på hver komponent.
 *
 * `lang` tolkes grovt. Har koden `nn` eller `nyn` som en av delene, er det
 * nynorsk (`nn`, `nn-NO`, `no-nn`, `no-nyn`). Begynner den med `en`, er det
 * engelsk. Alt annet er bokmål, også `no`, `nb-NO`, `no-nb` og `no-bok`.
 */
export function resolveLocale(element: Element): IndeksLocale {
    const explicit = element.getAttribute('data-locale');
    if (explicit === 'nb' || explicit === 'nn' || explicit === 'en') return explicit;

    const subtags = (element.closest('[lang]')?.getAttribute('lang') ?? '').toLowerCase().split(/[-_]/);
    if (subtags.includes('nn') || subtags.includes('nyn')) return 'nn';
    if (subtags[0] === 'en') return 'en';
    return 'nb';
}

/**
 * Teksten fra `attribute` hvis konsumenten har satt den, ellers den innebygde
 * teksten for elementets språk. Konsumenten kan altså overstyre én og én tekst.
 */
export function localizedText<Key extends string>(
    element: Element,
    attribute: string,
    translations: Translations<Key>,
    key: Key,
): string {
    return element.getAttribute(attribute) || translations[resolveLocale(element)][key];
}
