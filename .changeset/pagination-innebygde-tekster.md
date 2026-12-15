---
"@sb1/indeks-react": minor
---

Pagination har innebygde tekster på bokmål, nynorsk og engelsk, valgt ut fra nærmeste `lang`. `previousLabel`, `nextLabel`, `ariaLabel` og `pageLabel` er nå valgfrie og overstyrer de innebygde tekstene.

`createTexts`, `useLocale`, `LocaleProvider`, `resolveLocale`, `normalizeLocale` og `intlLocale` eksporteres nå fra `@sb1/indeks-react`, så appens egne tekster kan følge samme språk uten at du installerer `@sb1/indeks-locale` selv.
