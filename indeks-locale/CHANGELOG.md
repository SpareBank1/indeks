# @sb1/indeks-locale

## 0.1.1

### Patch Changes

- 92e90f8: Web componentene virker nå i en shadow root:
  
  - Combobox, DateField, Dropdown og Popover lukker seg ikke lenger når du klikker inne i dem.
  - Fokussjekkene i Combobox, DateField, Dropdown, Calendar og TextField med formatering ser fokus inne i rooten.
  - Tabs og Table finner elementene `aria-controls` og rad-ID-ene peker på.
  - Språket hentes fra `lang` utenfor shadow rooten når det ikke er satt inne i den.

## 0.1.0

### Minor Changes

- 5bd5fef: Ny pakke. Gir språket på siden fra `lang` (`resolveLocale`, `normalizeLocale`, `intlLocale`), tekster på bokmål, nynorsk og engelsk (`createTexts`) og `useLocale` og `LocaleProvider` for React. Uten avhengigheter, og kan brukes uten resten av Indeks.
