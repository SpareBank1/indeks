---
"@sb1/indeks-css": patch
"@sb1/indeks-web": patch
---

Combobox viser «Ingen treff» i et panel under feltet, der lista ellers står. Før ble den tomme lista liggende som en smal ramme oppå meldingen. Ved 0 treff setter `<ix-combobox>` nå `data-empty` på `.ix-combobox__listbox`, og plasserer `.ix-combobox__no-hits` med `position: fixed` på samme måte som lista.

Skjermlesere får nå med seg «Ingen treff». Teksten annonseres fra den samme skjulte statusregionen som antall treff, og den synlige meldingen har `aria-hidden="true"`. Ved 0 treff blir `aria-expanded` `false`, som i APG-eksempelet. Annonseringen venter 1400 ms i stedet for 250 ms, fordi VoiceOver ellers avbryter meldingen med ekkoet av ordet brukeren skrev, og «Ingen treff» gjentas ikke for hvert tegn. Søkefeltet har fått `spellcheck="false"`.

Treffer søket bare deaktiverte alternativer, vises de som deaktiverte, uten «Ingen treff». Antall treff som annonseres, teller også deaktiverte alternativer, så det stemmer med det som vises.

Åpnes lista igjen med et søk som ikke gir treff, for eksempel etter Escape, vises «Ingen treff» i stedet for en tom ramme. Når lista åpnes, annonseres også antall treff, eller «Ingen treff».
