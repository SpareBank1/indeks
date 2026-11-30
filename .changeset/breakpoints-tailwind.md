---
"@sb1/indeks-tokens": minor
"@sb1/indeks-utils": minor
---

**Brudd:** breakpointene følger Tailwind-skalaen: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 og `2xl` 1536 (ADR-DS-012). Klassene beholder bredden og får nytt navn:

| Før | Etter | Bredde |
|---|---|---|
| – | `ix-sm-*`, `ix-max-w-sm` | 640 px (ny) |
| `ix-sm-*`, `ix-max-w-sm` | `ix-md-*`, `ix-max-w-md` | 768 px |
| `ix-md-*`, `ix-max-w-md` | `ix-lg-*`, `ix-max-w-lg` | 1024 px |
| `ix-lg-*`, `ix-max-w-lg` | `ix-xl-*`, `ix-max-w-xl` | 1280 px |
| `ix-xl-*`, `ix-max-w-xl` | `ix-2xl-*`, `ix-max-w-2xl` | 1600 → 1536 px |

Bytt navn ovenfra: `xl` → `2xl` først, så `lg` → `xl`, `md` → `lg` og `sm` → `md`. `--ix-breakpoint-*` er flyttet på samme måte. I Tailwind-temaet betyr `sm:` til `2xl:` nå det samme som i Tailwind uten temaet, så `md:` er 768 og ikke 1024.

**Brudd:** bare display, flex-retning og grid-kolonner har responsive klasser:

- `ix-{bp}-block`, `-flex`, `-grid` og `-hidden`. `-block` og `-hidden` er nye, og alle fire ligger etter `ix-flex` og `ix-grid` i CSS-en, så de vinner på samme element.
- `ix-{bp}-flex-row` og `-flex-col`.
- `ix-{bp}-grid-cols-*` og `-col-span-*`.

De andre responsive klassene er fjernet. Slik løser du det uten dem:

| Fjernet | Bruk i stedet |
|---|---|
| `ix-{bp}-p-*`, `-m-*`, `-gap-*` | Spacing fra `xl` og oppover, som vokser selv fra `md` og `lg` |
| `ix-{bp}-w-*`, `-h-*`, `-size-*` | `ix-w-full` med `ix-max-w-*` |
| `ix-{bp}-inline-flex`, `-flex-wrap`, `-flex-grow*`, `-flex-shrink*`, `-justify-*`, `-items-*`, `-self-*` | `ix-flex-wrap` og gap, eller egen CSS |
| `ix-{bp}-grid-auto-fit-*`, `-grid-auto-fill-*`, `-grid-rows-*`, `-row-span-*`, `-col-start-*`, `-col-end-*`, `-grid-stretch-middle`, `-inline-grid` | `ix-grid-auto-fit-*` uten prefiks, eller egen CSS |
