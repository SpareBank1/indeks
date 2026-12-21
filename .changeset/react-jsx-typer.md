---
'@sb1/indeks-react': patch
---

Typene for `ix-*`-elementene følger nå med pakka. Før lå de i en fil som ikke kom med i bygget, så `tsc` feilet med React 19 uten `skipLibCheck` (`Type '"ix-icon"' does not satisfy the constraint 'ElementType'`). Typen `IndeksIntrinsicElements` er eksportert, og `ix-calendar` er med. Typesjekken virker med både React 18 og 19.
