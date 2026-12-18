---
"@sb1/indeks-tokens": minor
---

Fargenavnene for Android og iOS følger nå samme regel som FFE: små bokstaver, og både `.` og `-` skiller ledd. `Colors.kt` kompilerer derfor, og temaer som gir korte hex-verdier (som `#320`) virker på Android. **iOS:** colorsets med bindestrek har fått nytt navn, for eksempel `borderMainDefault-active` → `borderMainDefaultActive`. Alle fargene i `Colors.kt` er nå rykket likt inn, og README-en for iOS lenker til docs på beta.design.sparebank1.no.
