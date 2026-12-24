# @sb1/indeks-locale

Språket på siden fra `lang`, og tekster på bokmål, nynorsk og engelsk. Indeks-komponentene bruker pakka selv, og appen kan bruke den til sine egne tekster, så komponentene og appen alltid viser samme språk.

Pakka har ingen avhengigheter og ingen global språkinnstilling, og virker uten resten av Indeks. Den er ESM-only.

```bash
npm install @sb1/indeks-locale
```

Bruker du `@sb1/indeks-react`, trenger du ikke installere pakka. Alt under eksporteres også derfra.

## Bruk

```ts
import { createTexts, resolveLocale } from '@sb1/indeks-locale';

const texts = createTexts({
    close: { nb: 'Lukk', nn: 'Lukk', en: 'Close' },
    page: { nb: (n: number) => `Side ${n}`, nn: (n: number) => `Side ${n}`, en: (n: number) => `Page ${n}` },
});

texts().page(2); // språket i <html lang>
texts(resolveLocale(section)).page(2); // nærmeste lang fra et element, når en del av siden har et annet språk
```

```tsx
import { useLocale } from '@sb1/indeks-locale/react';

const t = texts(useLocale()); // <html lang>, eller useLocale(ref) for nærmeste lang fra et element
```

| Funksjon                       | Gir                                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `resolveLocale(element?)`      | `nb`, `nn` eller `en` fra nærmeste `lang`, eller `<html lang>` uten element. Ellers bokmål           |
| `normalizeLocale(value)`       | `nb`, `nn`, `en` eller `null` for en språkkode, også eldre koder som `no_NO_NY`                      |
| `createTexts(entries)`         | En funksjon som gir tekstene på ett språk. Uten språk brukes `<html lang>`                           |
| `intlLocale(elementOrLocale?)` | Koden `Intl` skal ha: `nb-NO`, `nn-NO`, og for engelsk regionen fra `lang` (`en-US`), ellers `en-GB` |
| `useLocale(ref?)`              | Språket komponenten står i (`@sb1/indeks-locale/react`)                                              |
| `LocaleProvider`               | Språket på serveren, der det ikke finnes noen `lang` å lese (`@sb1/indeks-locale/react`)             |

Dokumentasjon: [indeks-locale](https://design.sparebank1.no/docs/verktoy/indeks-locale).
