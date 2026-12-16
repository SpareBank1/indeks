---
"@sb1/indeks-css": minor
"@sb1/indeks-web": minor
---

Ny `<ix-calendar>`: en månedsvisning der brukeren velger én dato. Den har piltaster og Page Up/Down, måned- og årsliste, `min`/`max` og `data-disabled-dates`, og sender `change` med valgt dato som ISO i `detail.value`.

Knapp- og listenavnene er innebygde på bokmål, nynorsk og engelsk. Språket kommer fra `lang` på kalenderen eller nærmeste forelder, ellers bokmål. `data-prev-label`, `data-next-label`, `data-month-label`, `data-year-label` og `data-today-label` overstyrer dem. Nederst er en «I dag»-knapp som velger dagens dato. Den vises bare når dagens dato kan velges.
