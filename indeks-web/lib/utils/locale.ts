import { resolveLocale, type Locale } from '@sb1/indeks-locale';

/**
 * Teksten fra `attribute` hvis konsumenten har satt den, ellers den innebygde
 * teksten for elementets språk. Konsumenten kan altså overstyre én og én tekst.
 * `texts` er funksjonen fra `createTexts`.
 */
export function localizedText<Key extends string>(
    element: Element,
    attribute: string,
    texts: (locale: Locale) => Record<Key, string>,
    key: Key,
): string {
    return element.getAttribute(attribute) || texts(resolveLocale(element))[key];
}
