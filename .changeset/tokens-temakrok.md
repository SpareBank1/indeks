---
"@sb1/indeks-tokens": minor
---

Fargene kan overstyres for en seksjon. Sett `data-ix-theme` på elementet og nye `--ii-primitive-*` på det samme elementet, så følger alle `--ix-color-*` inne i seksjonen, i både lys og mørk modus. Nye funksjoner i `@sb1/indeks-tokens/generate`: `colorScaleVariablesToStyle` gir en verdi til `style`-attributtet (SSR), og `removeColorScaleVariables` fjerner variablene igjen.
