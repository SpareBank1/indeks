---
"@sb1/indeks-css": patch
"@sb1/indeks-utils": patch
---

Fokusringen er skjult i hvile med Windows høykontrast (tvungne farger). Før ble den gjennomsiktige ringen en synlig ramme på knapper, chips, faner og skjemafelt hele tiden, så fokus så nesten likt ut som hvile. Ved fokus er ringen nå i systemets `Highlight` i alle komponenter, ikke bare i noen av dem. Uten tvungne farger er ingenting endret.

Har du egne komponenter med `outline: … solid transparent` i hvile, bytt `solid` med `var(--ix-outline-style-default, solid)`, og sett `outline-style: solid` og `outline-color: var(--ix-outline-color-focus, var(--ix-color-border-focus-default))` ved fokus. `.ix-outline-default` gjør dette for deg.
