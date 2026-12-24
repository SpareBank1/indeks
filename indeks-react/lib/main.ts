export * from './ui/components/card/index';
export * from './ui/components/form/index';
export * from './ui/components/index';
export * from './ui/icons/index';
export * from './ui/layout/index';
export * from './ui/typography/index';
export { cn } from './cn';
export { observeRoot } from './roots';
export type { ClassValue, ClassDictionary } from './cn';
export type { IndeksIntrinsicElements } from './jsx-elements';

// Språk: samme kopi som komponentene bruker, så appen trenger ikke installere indeks-locale selv.
export { createTexts, intlLocale, normalizeLocale, resolveLocale } from '@sb1/indeks-locale';
export type { Locale, PerLocale } from '@sb1/indeks-locale';
export { LocaleProvider, useLocale } from '@sb1/indeks-locale/react';
