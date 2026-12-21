---
'@sb1/indeks-utils': patch
'@sb1/indeks-css': patch
---

Indeks virker nå i en shadow root. Variablene for font-størrelse, border, spacing, overganger og fokusring i høykontrast settes på `:host` i tillegg til `:root`, slik tokens allerede gjør. Last CSS-en inne i shadow rooten og legg `ix-body` på en wrapper. Sett også `data-density` på wrapperen, siden den ikke arves fra host-elementet eller elementer utenfor rooten.
