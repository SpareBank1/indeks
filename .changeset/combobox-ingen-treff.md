---
"@sb1/indeks-css": patch
"@sb1/indeks-web": patch
---

Combobox viser «Ingen treff» i et panel under feltet, der lista ellers står. Før ble den tomme lista liggende som en smal ramme oppå meldingen. Ved 0 treff setter `<ix-combobox>` nå `data-empty` på `.ix-combobox__listbox`, og plasserer `.ix-combobox__no-hits` med `position: fixed` på samme måte som lista.
