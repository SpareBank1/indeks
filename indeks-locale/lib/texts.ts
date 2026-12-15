import { resolveLocale, type Locale } from './locale.js';

/** Én tekst på alle tre språkene. */
export type PerLocale<Value> = Record<Locale, Value>;

/** Tekstene for ett språk, slik `createTexts` gir dem. */
export type TextsFor<Entries extends Record<string, PerLocale<unknown>>> = {
    [Key in keyof Entries]: Entries[Key]['nb'];
};

/**
 * Lager en funksjon som gir tekstene på ett språk. Hver tekst har alle tre
 * språkene samlet, så nynorsken ikke blir glemt, og typen krever alle tre.
 * En tekst kan være en funksjon når den trenger en verdi.
 *
 * Uten argument brukes `<html lang>`, eller bokmål på serveren. Tekstene for
 * hvert språk lages bare én gang.
 *
 * @example
 * const texts = createTexts({
 *     close: { nb: 'Lukk', nn: 'Lukk', en: 'Close' },
 *     page: { nb: (n: number) => `Side ${n}`, nn: (n: number) => `Side ${n}`, en: (n: number) => `Page ${n}` },
 * });
 * texts('en').page(2); // 'Page 2'
 */
export function createTexts<Entries extends Record<string, PerLocale<unknown>>>(
    entries: Entries,
): (locale?: Locale) => TextsFor<Entries> {
    const cache = new Map<Locale, TextsFor<Entries>>();
    return (locale = resolveLocale()) => {
        let texts = cache.get(locale);
        if (!texts) {
            texts = Object.fromEntries(
                Object.entries(entries).map(([key, perLocale]) => [key, perLocale[locale]]),
            ) as TextsFor<Entries>;
            cache.set(locale, texts);
        }
        return texts;
    };
}
