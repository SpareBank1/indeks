---
"@sb1/indeks-web": minor
"@sb1/indeks-react": minor
---

**Breaking:** PhoneNumberField viser én feilmelding om gangen, under begge feltene. Har både `countryErrorMessage` og `errorMessage` innhold, vises bare feilen for landkoden, og bare landvelgeren markeres som ugyldig. Meldingene sto før under hvert sitt felt, og den for landkoden fikk bare plass til et par ord per linje i den smale kolonnen. Propene er de samme, men meldingen ligger nå i gruppens `[data-field="error"]`, ikke i de indre feltene. Bruker du HTML, flytter du feilmeldingen dit.

I HTML angir `data-error-field="country"` eller `"number"` på `<ix-phone-number-field>` hvilket felt gruppefeilen gjelder. Det feltet får `aria-invalid="true"` og meldingen i `aria-describedby`.
