---
'@sb1/indeks-react': patch
---

README-en anbefaler nå å legge `sync-cdn --check` i `build`, ikke i `prebuild`. Med `ignore-scripts` hopper npm over `prebuild`, og Yarn Berry kjører den ikke, så sjekken stoppet aldri bygget. Har du `prebuild` i dag, flytt sjekken inn i `build`:

```json
"build": "indeks-react sync-cdn --check && vite build"
```
