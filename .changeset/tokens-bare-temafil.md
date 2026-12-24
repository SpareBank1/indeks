---
"@sb1/indeks-tokens": minor
---

`build-colors platform=web theme=…` skriver nå bare temafilen (`themes/<navn>.css`), ikke `colors.css` og `tailwind-colors.css`. Det semantiske laget kommer fra pakken eller CDN, så det følger versjonen siden bruker. Uten `theme=` er outputen som før.
