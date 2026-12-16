---
'@sb1/indeks-react': minor
---

Button, Spinner, RemovableChip og Card har innebygde tekster på bokmål, nynorsk og engelsk, valgt fra nærmeste `lang`. `loadingLabel`, `removeLabel` og `externalLabel` er valgfrie overstyringer. Spinner tar nå imot `ref`.

**Breaking:** RemovableChip har nå komma i navnet: «Sparing, fjern» i stedet for «Sparing fjern», også når du sender inn `removeLabel`. Tester som finner chipen på navn, må oppdateres.
