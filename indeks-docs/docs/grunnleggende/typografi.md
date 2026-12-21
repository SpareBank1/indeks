# Typografi

## Våre fonter

Skrifttypene våre er egenutviklet og bygget på det samme sirkulære formspråket som resten av merkevaren. Det er derfor de er gjenkjennelige som SpareBank 1, og en av de tydeligste forskjellene mellom våre flater og konkurrentenes.

Vi bruker SpareBank 1-fonten til all tekst, både overskrifter og brødtekst. Den er optimalisert for lesbarhet i mengdetekst.

Fonten er tilgjengelig i Figma og kan brukes direkte, uten behov for lokal installasjon.

## Store bokstaver og kursiv

Unngå å bruke tekst med kun store bokstaver, da dette gir dårligere lesbarhet. Det samme gjelder kursiv, som ikke bør brukes i overskrifter eller i større tekstmengder, ettersom det kan gjøre teksten vanskeligere å lese.

## Fontstørrelse

Basestørrelsen er alltid 16px (`1rem`) og skalerer ikke med skjermstørrelsen. Overskriftsstørrelsene er faste og beregnes ut fra basestørrelsen, slik at proporsjonene er konsistente på tvers av enheter og kontekster.

## Størrelse på overskrifter og semantikk

Du står fritt til å velge størrelse på overskrifter basert på behov og kontekst. Semantikk og visuell utforming er bevisst holdt adskilt, slik at riktig HTML-struktur kan brukes uavhengig av ønsket uttrykk.

## Linjelengde

Begrens linjelengden. WCAG anbefaler det, og både for lange og for korte linjer bryter leseflyten: er linjen for lang, mister øyet starten på den neste, og er den for kort, blir teksten hakkete.

På større skjermer er 50 til 75 tegn per linje målet, mellomrom inkludert. På mobil ligger det lavere, typisk 35 til 50 tegn. Under 20 tegn blir det for mange linjeskift.

## Linjehøyde

Standard linjehøyde i Indeks er 1.2. Brødtekst som er lengre enn noen få linjer trenger større linjehøyde for bedre lesbarhet, og kan overstyres til 1.5 med henholdsvis `Text/Body long/md - regular` i Figma, `long`-propen i `Text`-komponenten, eller attributtet `data-long` på `.ix-text`.

Labels i komponenter, som faner og titler i rader, har også 1.5. Knapper, chips, tekstfelt og nedtrekkslister har en fast linjehøyde på 22 px i alle størrelser. Ved standard tetthet blir knapper da 32, 40 og 48 px høye, chips 32 og 40 px, og tekstfelt og nedtrekkslister 48 px, like høye som en stor knapp.

Linjehøydene finnes som tokens, så du kan bruke dem i egne komponenter:

| Token                        | Verdi | Brukes til                              |
| ---------------------------- | ----- | --------------------------------------- |
| `--ix-line-height-short`     | 1.2   | Standard: overskrifter og korte tekster |
| `--ix-line-height-long`      | 1.5   | Brødtekst over noen få linjer           |
| `--ix-line-height-component` | 1.5   | Labels i komponenter                    |

I Tailwind heter de `leading-short`, `leading-long` og `leading-component`.

## Venstrestilt tekst er standard

Venstrestilt tekst gir best lesbarhet. Midtstilt tekst kan på lengre tekster gjør det vanskeligere å lese, men kan brukes varsomt på korte tekstmengder, for eksempel i overskrifter med enkel støttetekst.

## Farge på tekst

| Token                                 | Brukes til                                     |
| ------------------------------------- | ---------------------------------------------- |
| `--ix-color-foreground-main-emphasis` | Overskrifter, der hierarkiet skal være tydelig |
| `--ix-color-foreground-main-default`  | Brødtekst og vanlig tekst                      |
| `--ix-color-foreground-main-subtle`   | Støttetekst og sekundær informasjon            |

## Stiler

I Indeks bruker vi fire typografiske stiler: Heading, BodyLong, BodyShort og Label. Beskrivelse av når og hvordan de ulike stilene brukes, finner du under typografikomponentene.
