---
'@sb1/indeks-web': patch
'@sb1/indeks-locale': patch
---

Web componentene virker nå i en shadow root:

- Combobox, DateField, Dropdown og Popover lukker seg ikke lenger når du klikker inne i dem.
- Fokussjekkene i Combobox, DateField, Dropdown, Calendar og TextField med formatering ser fokus inne i rooten.
- Tabs og Table finner elementene `aria-controls` og rad-ID-ene peker på.
- Språket hentes fra `lang` utenfor shadow rooten når det ikke er satt inne i den.
