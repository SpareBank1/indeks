import { resolveLocale, type Locale } from './locale.js';

/** Én tekst på alle tre språkene. */
export type PerLocale<Value> = Record<Locale, Value>;

// Hindrer at TypeScript utleder typen fra nynorsk og engelsk. Innebygd NoInfer krever TS 5.4.
type SameAs<T> = [T][T extends unknown ? 0 : never];

/**
 * Lager en funksjon som gir tekstene på ett språk. Hver tekst har alle tre
 * språkene samlet, så nynorsken ikke blir glemt, og typen krever alle tre.
 * En tekst kan være en funksjon når den trenger en verdi. Typen kommer fra
 * bokmål, og nynorsk og engelsk må passe til den, også en funksjons signatur.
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
export function createTexts<Texts extends Record<string, unknown>>(entries: {
    [Key in keyof Texts]: { nb: Texts[Key]; nn: SameAs<Texts[Key]>; en: SameAs<Texts[Key]> };
}): (locale?: Locale) => Texts {
    const cache = new Map<Locale, Texts>();
    return (locale = resolveLocale()) => {
        // Fra JS kan hva som helst komme inn; da blir det bokmål, som ellers.
        if (locale !== 'nn' && locale !== 'en') locale = 'nb';
        let texts = cache.get(locale);
        if (!texts) {
            texts = Object.fromEntries(
                Object.entries(entries).map(([key, perLocale]) => [key, (perLocale as PerLocale<unknown>)[locale]]),
            ) as Texts;
            cache.set(locale, texts);
        }
        return texts;
    };
}
