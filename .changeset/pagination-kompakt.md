---
"@sb1/indeks-css": minor
"@sb1/indeks-react": minor
---

Pagination: på flater smalere enn 25rem vises «Side 3 av 10» mellom forrige og neste i stedet for sidetallene, så «Neste» ikke lenger scrolles ut av syne på mobil og i smale kort. Under 32rem skjules teksten på forrige og neste visuelt. Bredden på flaten avgjør, ikke skjermen. Safari 15 viser hele lista som før.

**Brytende i React:** `statusLabel` er påkrevd, for eksempel `statusLabel={(p, c) => \`Side ${p} av ${c}\`}`.

**HTML:** legg til `<li class="ix-pagination__status">Side 1 av 10</li>` rett etter forrige-knappen, og pakk teksten i forrige og neste i `<span class="ix-pagination__button-text">`. `.ix-pagination` har nå `width: 100%`.
