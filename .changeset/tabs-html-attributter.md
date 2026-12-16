---
"@sb1/indeks-react": minor
---

Tabs og delene av den tar imot standard HTML-attributter som `id`, `lang`, `data-*` og `aria-*` og setter dem på elementet de rendrer.

**Breaking:** `ariaLabel` er fjernet fra `Tabs.List` og `Tabs.Tab`. Bruk det vanlige attributtet `aria-label`.
