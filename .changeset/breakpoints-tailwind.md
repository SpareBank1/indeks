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

Nye responsive klasser: `ix-{bp}-block`, `-inline`, `-inline-block`, `-hidden`, `ix-{bp}-text-left/-center/-right` og `ix-{bp}-max-w-*`.
