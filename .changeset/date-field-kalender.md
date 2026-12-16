---
"@sb1/indeks-css": minor
"@sb1/indeks-web": minor
"@sb1/indeks-react": minor
---

DateField åpner `<ix-calendar>` i en popup når brukeren har mus eller styreflate og vinduet er minst 768 px bredt. På touch, i smale vinduer og ved 400 % zoom brukes nettleserens egen velger som før.

- `data-picker` (React: `picker`) velger kalender: `auto` (standard), `calendar` eller `native`. Vil du beholde nettleserens velger overalt, sett `native`.
- `data-disabled-dates` (React: `disabledDates`) sperrer enkeltdatoer i kalenderen. Nettleserens velger kjenner dem ikke, så valider dem også.
- Kalenderknappen og popupen har innebygde navn på bokmål, nynorsk og engelsk. `openLabel` er ikke lenger påkrevd, og `dialogLabel` (HTML: `data-dialog-label`) er ny.
