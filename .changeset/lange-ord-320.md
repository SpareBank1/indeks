---
'@sb1/indeks-css': patch
---

Overskrift og Chip: lange ord gir ikke lenger horisontal scroll ved 320 px (WCAG 1.4.10). `.ix-heading` bryter ord som ikke får plass på linja (`overflow-wrap: anywhere`). `.ix-chip` har ikke lenger `white-space: nowrap`, men `max-width: 100%`, så lang tekst brytes over flere linjer inne i chipen. Korte overskrifter og chips ser ut som før.
