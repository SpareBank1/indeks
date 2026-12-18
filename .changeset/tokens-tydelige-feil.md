---
"@sb1/indeks-tokens": minor
---

Tydelige feil i stedet for stille feil farger:

- Farger må være hex, `rgb()` eller `hsl()`. Andre formater gir feil.
- Ugyldige valg til `buildColorScaleVariables` (`lightness` utenfor 0–1, negativ `chroma`, ukjent trinn) gir feil.
- `build-colors` med ukjent plattform avslutter med exit 1.
- En semantisk farge som peker på en skala temaet ikke har, gir feil med navnet på fargen.
