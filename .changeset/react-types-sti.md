---
"@sb1/indeks-react": patch
---

`types` i `package.json` peker nå på `dist/main.d.ts`, der typefila faktisk ligger. Før pekte den på `dist/lib/main.d.ts`, som ikke finnes, og TypeScript fant typene bare fordi den falt tilbake til fila ved siden av `dist/main.js`.
