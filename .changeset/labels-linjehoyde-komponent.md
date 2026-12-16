---
"@sb1/indeks-css": minor
---

Labels i komponenter har linjehøyde 1.5 (`--ix-line-height-component`), som i Figma. Det gjelder Accordion, Button, Checkbox, Chip, Message-tittelen, Pagination, ReadMore, Row (tittel, undertittel og trailing-tekstene), Tabs og Tag.

Button og Chip blir derfor høyere: 42 px i stedet for 36 på md og 32 i stedet for 26 på sm ved standard tetthet. Tag sm er også 32 px. Tabs, Pagination, Accordion og de andre taggene blir også litt høyere. Sjekk layouter der knappen skal stå på linje med noe med fast høyde.

Linjehøydene i CSS-en bruker nå tokens fra `@sb1/indeks-tokens` i stedet for tall.

Linjehøyden i `data-long` på `.ix-text` går fra `1.4` til `1.5`.
