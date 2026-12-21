---
"@sb1/indeks-web": minor
"@sb1/indeks-react": minor
---

Modal og Tooltip virker i en shadow root. Kall `observeRoot(root)` én gang, fra `@sb1/indeks-web` eller `@sb1/indeks-react`. Da åpnes og lukkes modaler med `data-modal-open` og `data-modal-close`, scroll-låsen og fokuset virker, og tipsboksen legges inne i rooten.
