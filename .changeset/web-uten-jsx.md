---
'@sb1/indeks-web': minor
---

Pakka utvider ikke lenger den globale `JSX.IntrinsicElements`. Typene for `<ix-*>` i JSX følger med `@sb1/indeks-react`, og med React 18 krasjet de to deklarasjonene. `HTMLElementTagNameMap` er uendret. Bruker du React 18 og `ix-*` i JSX uten indeks-react, må du deklarere elementene selv.
