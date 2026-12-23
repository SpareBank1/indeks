# @sb1/indeks-css

## 0.30.0

### Patch Changes

- e146fc1: Button, Chip, TextField og Select har nå høydene fra design-spec ved standard tetthet. Linjeboksen er 22 px i alle.
  
  | | Før | Nå |
  |---|---|---|
  | Button sm, md, lg | 32, 42, 53 px | 32, 40, 48 px |
  | Button med bare ikon, sm, md, lg | 30, 38, 46 px | 32, 40, 48 px |
  | Chip sm, md | 32, 42 px | 32, 40 px |
  | TextField og Select | 45,2 px i `.ix-body`, 50 px utenfor | 48 px |
  
  TextField og Select arvet før linjehøyden fra siden de sto på. Nå har de sin egen, og det gjelder også Combobox, DateField og PhoneNumberField. Select har ikke lenger `min-height: 44px`, så i compact er den 40 px, som TextField.
- 4b407c1: Indeks virker nå i en shadow root. Variablene for font-størrelse, border, spacing, overganger og fokusring i høykontrast settes på `:host` i tillegg til `:root`, slik tokens allerede gjør. Last CSS-en inne i shadow rooten og legg `ix-body` på en wrapper. Sett også `data-density` på wrapperen, siden den ikke arves fra host-elementet eller elementer utenfor rooten.

## 0.29.0

### Minor Changes

- 7605c42: Ny `<ix-calendar>`: en månedsvisning der brukeren velger én dato. Den har piltaster og Page Up/Down, måned- og årsliste, `min`/`max` og `data-disabled-dates`, og sender `change` med valgt dato som ISO i `detail.value`.
  
  Knapp- og listenavnene er innebygde på bokmål, nynorsk og engelsk. Språket kommer fra `lang` på kalenderen eller nærmeste forelder, ellers bokmål. `data-prev-label`, `data-next-label`, `data-month-label`, `data-year-label` og `data-today-label` overstyrer dem. Nederst er en «I dag»-knapp som velger dagens dato. Den vises bare når dagens dato kan velges.
- 41ff312: DateField åpner `<ix-calendar>` i en popup når brukeren har mus eller styreflate og vinduet er minst 768 px bredt. På touch, i smale vinduer og ved 400 % zoom brukes nettleserens egen velger som før.
  
  - `data-picker` (React: `picker`) velger kalender: `auto` (standard), `calendar` eller `native`. Vil du beholde nettleserens velger overalt, sett `native`.
  - `data-disabled-dates` (React: `disabledDates`) sperrer enkeltdatoer i kalenderen. Nettleserens velger kjenner dem ikke, så valider dem også.
  - Kalenderknappen og popupen har innebygde navn på bokmål, nynorsk og engelsk. `openLabel` er ikke lenger påkrevd, og `dialogLabel` (HTML: `data-dialog-label`) er ny.
- 6009fc9: Labels i komponenter har linjehøyde 1.5 (`--ix-line-height-component`), som i Figma. Det gjelder Accordion, Button, Checkbox, Chip, Message-tittelen, Pagination, ReadMore, Row (tittel, undertittel og trailing-tekstene), Tabs og Tag.
  
  Button og Chip blir derfor høyere: 42 px i stedet for 36 på md og 32 i stedet for 26 på sm ved standard tetthet. Tag sm er også 32 px. Tabs, Pagination, Accordion og de andre taggene blir også litt høyere. Sjekk layouter der knappen skal stå på linje med noe med fast høyde.
  
  Linjehøydene i CSS-en bruker nå tokens fra `@sb1/indeks-tokens` i stedet for tall.
  
  Linjehøyden i `data-long` på `.ix-text` går fra `1.4` til `1.5`.
- b97bb72: TextField kan høyrejustere teksten i feltet, for eksempel et beløp med `suffix="kr"`, eller kroner og øre i hvert sitt felt. I React setter du `align="end"`, og i HTML `data-align="end"` på `.ix-text-field`.
- 4c0e9c9: Ny komponent: ToggleSwitch slår en innstilling av eller på med en gang. I HTML er det `.ix-toggle-switch` med `<input type="checkbox" role="switch">` og en label. I React er det `<ToggleSwitch>`. Labelen kan stå til venstre eller høyre, eller være skjult med `aria-label`, og hjelpetekst støttes.

### Patch Changes

- 5b26734: Secondary- og tertiary-knapper med `data-danger="true"` har fått transparent bakgrunn, som de vanlige variantene. Før hadde de en lys rødtone (`danger-0`) som skilte seg ut på farget bakgrunn. Hover og active er uendret.
- a982446: `<a class="ix-button">` får ikke lenger understrek fra sidens egne lenkestiler, for eksempel `a:hover`.
- 11a7b21: Combobox viser «Ingen treff» i et panel under feltet, der lista ellers står. Før ble den tomme lista liggende som en smal ramme oppå meldingen. Ved 0 treff setter `<ix-combobox>` nå `data-empty` på `.ix-combobox__listbox`, og plasserer `.ix-combobox__no-hits` med `position: fixed` på samme måte som lista.
  
  Skjermlesere får nå med seg «Ingen treff». Teksten annonseres fra den samme skjulte statusregionen som antall treff, og den synlige meldingen har `aria-hidden="true"`. Ved 0 treff blir `aria-expanded` `false`, som i APG-eksempelet. Annonseringen venter 1400 ms i stedet for 250 ms, fordi VoiceOver ellers avbryter meldingen med ekkoet av ordet brukeren skrev, og «Ingen treff» gjentas ikke for hvert tegn. Søkefeltet har fått `spellcheck="false"`.
  
  Treffer søket bare deaktiverte alternativer, vises de som deaktiverte, uten «Ingen treff». Antall treff som annonseres, teller også deaktiverte alternativer, så det stemmer med det som vises.
  
  Åpnes lista igjen med et søk som ikke gir treff, for eksempel etter Escape, vises «Ingen treff» i stedet for en tom ramme. Når lista åpnes, annonseres også antall treff, eller «Ingen treff».
- cabf70f: Combobox: lista holder seg innenfor skjermen på smale skjermer og ved zoom. Før gikk den utenfor høyre kant, for eksempel ved 200 % zoom på mobil, og det som havnet utenfor, kunne ikke scrolles fram. Lista er fortsatt minst 16rem bred når det er plass.
  
  Combobox: chevronen i en combobox lenger ned legger seg ikke lenger over en åpen liste.
- 99bd1c3: Fokusringen er skjult i hvile med Windows høykontrast (tvungne farger). Før ble den gjennomsiktige ringen en synlig ramme på knapper, chips, faner og skjemafelt hele tiden, så fokus så nesten likt ut som hvile. Ved fokus er ringen nå i systemets `Highlight` i alle komponenter, ikke bare i noen av dem. Uten tvungne farger er ingenting endret.
  
  Har du egne komponenter med `outline: … solid transparent` i hvile, bytt `solid` med `var(--ix-outline-style-default, solid)`, og sett `outline-style: solid` og `outline-color: var(--ix-outline-color-focus, var(--ix-color-border-focus-default))` ved fokus. `.ix-outline-default` gjør dette for deg.
- c640605: Row: ikonet i `Row.Leading` med `variant="icon"` er nå 24 × 24 px, som i Figma. Før var det 20 × 20. Ikonet på flaten i `icon-background` er fortsatt 20 × 20.

## 0.28.0

### Minor Changes

- ce79987: ListCard: ny komponent som samler rader (Row) i et kort, med valgfri header med tittel og tekst til høyre. Tittelen er `h3` som standard og gir lista navn.
- ef23c9f: Table: ny komponent for strukturerte data i rader og kolonner, med variantene Basic, Single select, Multi select og Expandable, og sortering per kolonne. Tabellen kan ha tittel, toolbar med søk, filtre og handlinger, footer og paginering, og har tilstander for loading, skeleton og ingen treff. `data-sticky` fester første kolonne eller handlingskolonnen ved vannrett rulling, og `data-density` gir compact eller comfortable.
  
  Web componenten `<ix-table>` eier atferden: sorteringssyklusen med `aria-sort`, utvalget med velg alle og indeterminate, telling og opplesning av utvalget, klikk på raden, ekspandering, justering per kolonne og rulleområdet. Utvalget gjelder på tvers av filtre og sider og kan settes med `setSelection()` og `clearSelection()`. I HTML sorterer den radene selv og sender `sort-change`. Med `data-sort-controlled` sender den `sort-request`, og den som eier radene sorterer. Endringen leses opp med tekster konsumenten sender inn (`sortLabels` i React, `sort-*-label` i HTML). Den sender også `selection-change` og `expand-change`. Mens en DropdownMenu i en celle er åpen, har cellen og rulleområdet `data-menu-open`, så menyen ikke havner under faste celler eller innhold lenger ned på siden.
  
  **Breaking:** React-komponenten `Table` erstatter placeholderen med samme navn. `size`-propen og det hardkodede innholdet er borte, og tabellen bygges nå med `Table.Header`, `Table.HeaderCell`, `Table.Body`, `Table.Row` og `Table.Cell`. I CSS er `.ix-table__row`, `.ix-table__cell` og `.ix-table[data-size]` fjernet, og `.ix-table` står nå på wrapperen rundt tabellen, ikke på `<table>`. Markup fra placeholderen må skrives om etter eksemplene i docs.
  
  Radio: ny frittstående `.ix-radio` for radioer utenfor `ix-radio-group`. Radiogruppen bruker samme indikator, uten endringer i utseende eller markup.
  
  Icon: ikoner vises nå i forced-colors (høykontrast) og får systemfargen til teksten rundt seg, også i lenker og deaktiverte knapper. De var en maske over bakgrunnsfargen, og den byttes til Canvas, så ikonene ble usynlige.

### Patch Changes

- c0b86a8: Overskrift og Chip: lange ord gir ikke lenger horisontal scroll ved 320 px (WCAG 1.4.10). `.ix-heading` bryter ord som ikke får plass på linja (`overflow-wrap: anywhere`). `.ix-chip` har ikke lenger `white-space: nowrap`, men `max-width: 100%`, så lang tekst brytes over flere linjer inne i chipen. Korte overskrifter og chips ser ut som før.

## 0.27.0

### Minor Changes

- d7c401b: Ny Row-komponent for informasjon, navigasjon og handlinger i lister. Raden har Leading, Content (tittel, subtitle og description), Trailing og navigasjonsikon, og alle unntatt tittelen kan utelates. Er raden for trang, legger Trailing seg under innholdet.
  
  Hele raden kan være én lenke eller knapp (`href` eller `onClick` i React, `.ix-row__action` i HTML), eller være passiv med én kontroll i `trailingControl` (`.ix-row__control`). React-typene hindrer at de to kombineres. Router-lenker settes med `linkAs` og `linkProps`, og `titleId` lar en kontroll vise til raden med `aria-describedby`. `Row.Leading` gir ikon, ikon på flate med valgfritt badge-ikon, illustrasjon eller bilde, og `Row.TrailingLabel` gir verdi med subtitle eller Tag.

### Patch Changes

- 38a6915: Combobox: i flervalg har hvert alternativ i lista en checkbox i stedet for en hake. Lista har også mer luft rundt alternativene, `--ix-spacing-xs` (8px) i stedet for `--ix-spacing-2xs` (4px).
- e016c9d: Combobox og DropdownMenu: alternativene i lista har padding `--ix-spacing-xs` oppe og nede og `--ix-spacing-2xs` på sidene. I Combobox er avstanden fra haken til teksten `--ix-spacing-xs`, og haken har samme farge som teksten i stedet for grønt.
- 4f28f69: Message: lukkeknappen har like stor avstand til kanten til høyre som oppe.

## 0.26.0

### Minor Changes

- 389f6ec: Skjemafelt, Chip, DropdownMenu, hover på Tabs og nøytral statuskant (Tag) bruker nå `--ix-color-border-main-emphasis`. Accordion, Card, Modal, Popover, Surface, Table, Divider, ReadMore og den passive understreken i Tabs beholder `default` og får lysere kant.
  
  Nye utility-klasser `.ix-border-emphasis` (og `-top`/`-right`/`-bottom`/`-left`), custom property `--ix-border-emphasis` og `border="emphasis"` på Surface.
- 87f3013: Ingen `:where()` i Button, InteractiveIcon, Spinner, Tag, Icon, Surface og Heading (ADR-DS-009). Komponentene vinner nå over vertens elementregler, for eksempel `a { color }` på en lenke med `ix-button`. Utility-klasser på ytterste element vinner fortsatt, bortsett fra der en størrelse eller variant setter samme egenskap, for eksempel `font-size` på `.ix-heading[data-size]`.
  
  Breaking: `--ix-message-icon-size` heter nå `--ii-message-icon-size` og er intern.
- 0c9716a: Ny Card-komponent som erstatter den tidligere plassholderen. Card presenterer innhold og navigasjon i én klikkbar flate: hele kortet er én lenke (tittelen), og et navigasjonsikon viser intern (`arrow_forward`) eller ekstern (`open_in_new`) navigasjon.
  
  - Varianter: `small` (med `appearance="default"` eller `"dashed"` og valgfri leading — ikon, ikon med bakgrunn eller illustrasjon), `large-vertical` og `large-horizontal` (med media, beskrivelse og tag).
  - Ren HTML: `<div class="ix-card" data-variant="…">` med `.ix-card__link` inni `.ix-card__title`.
  - React: `<Card href title subtitle variant … />`. Ved `external` er `externalLabel` påkrevd (skjult tekst, f.eks. «(åpnes i ny fane)»). Med `linkAs` brukes routerens lenke i stedet for `<a>` (f.eks. `<Card linkAs={Link} linkProps={{ to: '/konto' }} … />`), så navigasjonen skjer uten full sidelasting. `linkProps` er påkrevd når lenkekomponenten har påkrevde props, som `to` i React Router.
  
  Den gamle Card-komponenten er fjernet. `children`, `chevronIcon`, `openInNewTab`, spacing-props og `Card.Action` finnes ikke lenger, og `href` og `title` er nå påkrevd. CSS-klassene `.ix-card--clickable` og `.ix-card__chevron` er fjernet. Bruk `Surface` (`<Surface border="default" radius="md">` / `.ix-surface`) der Card ble brukt som ren innholdsflate uten lenke.
- 329f308: Én hook per del og ingen `:where()` i combobox og date-field (ADR-DS-009).
  
  Breaking: chips-wrapperen i combobox styles fra `data-field="chips"`, ikke `ix-combobox__chips`. Toggle, listbox og option styles bare fra BEM-klassene, ikke fra `role` eller `.ix-text-field > button`. `ix-combobox` finner inputen med `.ix-text-field > input`.
- 11a12f1: Divider rendres nå som `<hr>` og har fått varianten Emphasis (`variant="emphasis"` i React, `data-variant="emphasis"` i HTML) for et tydeligere skille. `.ix-divider` tegner streken med `border-top` og nullstiller resten av kanten, så den gir én strek også på `<hr>`.
  
  Migrering: Divider tar ikke lenger barn, og `size` er fjernet fordi den ikke gjorde noe. Bruker du `<Divider>` med innhold, flytt innholdet ut. Trenger du et annet element enn `<hr>`, bruk `as`. Elementet får da `role="separator"`.
- 250261e: Én hook per del og ingen `:where()` i accordion, read-more og tabs (ADR-DS-009).
  
  Breaking: Accordion styler `<details>` og `<summary>` direkte, og innholdet må ha `ix-accordion__content`. Tabs styler `<ix-tab-list>`, `<ix-tab>` og `<ix-tab-panel>` inni `.ix-tabs`. `ix-accordion__item`, `ix-accordion__header`, `ix-tabs__list`, `ix-tabs__tab` og `ix-tabs__panel` styles ikke lenger, og React setter dem ikke.
- 140b0cb: Én hook per del og ingen `:where()` i checkbox, checkbox-group, chip og modal (ADR-DS-009).
  
  Breaking: `ix-checkbox--disabled` er fjernet. Bruk `disabled` på inputen. `ix-checkbox__input` og `ix-checkbox__label` styles ikke lenger, men gjør ingen skade i markupen.
- 62b0cca: Ingen `:where()` i dropdown-menu, message, pagination, popover og progress-bar (ADR-DS-009). Delene har samme BEM-klasser som før, men reglene har nå spesifisitet over 0, så de vinner over vertens elementregler.
- 4dd8253: Ingen `:where()` i Grid og Stack (ADR-DS-009). Utility-klasser på containeren vinner fortsatt over attributtene, også responsive som `ix-md-grid-cols-3`. Det samme gjelder `ix-col-span-*` og `ix-row-span-*` mot `colspan` og `rowspan`.
  
  Breaking: retnings- og modifierklassene i Stack (`ix-stack-horizontal`, `ix-stack-reverse` osv.) virker bare sammen med `ix-stack`.
- 87323f8: De siste BEM-modifierne i Table, LinkText og Text er byttet ut med dataattributter (ADR-DS-009). React-komponentene setter dem selv.
  
  Breaking for håndskrevet HTML:
  
  | Før | Etter |
  |---|---|
  | `ix-table--sm`, `ix-table--lg` | `data-size="sm"`, `data-size="lg"` på `.ix-table` |
  | `ix-link-text--active` | `data-active` på `.ix-link-text` |
  | `ix-link-text--no-underline` | `data-no-underline` på `.ix-link-text` |
  | `ix-text--long` | `data-long` på `.ix-text` |
  
  `:where()` er også fjernet fra `text.css`, så `.ix-text` vinner over vertens `p {}`.
- 04e6c71: ProgressBar viser nå status som i Figma. I `success` og `error` ser støtteteksten under baren ut som en ValidationMessage, med statusikonet foran. Ikonet vises også uten støttetekst.
  
  **Breaking:** Statusikonet er flyttet fra headeren til støtteteksten, og feilikonet heter nå `close` i stedet for `priority_high`. Har du stylet `.ix-progress-bar__header ix-icon`, eller lett etter ikonet med navn, må du bruke `.ix-progress-bar__support ix-icon[data-badge]`. Meldingen bruker ikke `data-field="error"`, så et `<ix-field>` rundt en ProgressBar tar den ikke for sin egen feilmelding.
- 636e79c: Én hook per del og ingen `:where()` i radio-group (ADR-DS-009).
  
  Breaking: `ix-radio-button`, `ix-radio-button__input` og `ix-radio-button__label` er fjernet. Radio styles bare inni `ix-radio-group` eller `.ix-radio-group`, og klassene gjør ingen skade i markupen. `ix-radio-group` finner labelen i inputens forelder.
- cbe7a83: Én hook per del og ingen `:where()` i skjemafeltene (ADR-DS-009): field, label, form, validation-message, text-field, text-area, select og phone-number-field.
  
  Breaking: `ix-text-field__input`, `ix-text-area__textarea`, `ix-field--disabled` og `ix-field--readonly` er fjernet. Bruk `.ix-text-field > input`, `.ix-text-area > textarea` og `data-disabled`/`data-readonly` på `ix-field`. Klassene gjør ingen skade om de står igjen i markupen.
- 4152382: Surface: med både `status` og `border` får kanten statusfargen (`--ix-color-status-border`), som i Figma. Uten `border` er det fortsatt ingen kant, og `neutral` beholder den vanlige kantfargen.
- 04e6c71: ValidationMessage har fått en suksessvariant: `data-status="success"` i HTML og `status="success"` i React gir grønn tekst og en sirkel med hake. `<ix-field>`, `<ix-checkbox-group>`, `<ix-radio-group>` og `<ix-phone-number-field>` setter ikke `aria-invalid` for en suksessmelding, og `<ix-phone-number-field>` setter heller ikke `data-state="error"`.
  
  Feilmeldingen i `<ix-phone-number-field>` har nå samme avstand mellom ikon og tekst som i de andre skjemafeltene (`xs` i stedet for `2xs`).

### Patch Changes

- 5cd2d1d: Button: avstanden mellom ikon og tekst er nå `--ix-spacing-xs` (8px) i alle størrelser, som i Figma. Den var `--ix-spacing-sm` (12px) i md og lg.
- db575b4: Legger til `user-select: none` på knapper for å hindre utilsiktet tekstmarkering ved klikk.
- a0b31bf: Checkbox og radio står nå ved første linje når labelen brytes over flere linjer, ikke midt på labelen. Chip-variantene er uendret.
- 9557308: Legger til readonly-styling for checkbox, inkludert riktig bakgrunn, border og hakemerke-farge når checkboxen er avkrysset i readonly-tilstand.
  
  Reduserer avstanden mellom legend og description i checkbox-group og radio-group.
- c9ceadf: TextField og TextArea: description har `line-height: 1.2` som label, ikke 150 %. Avstanden til label og felt blir som i Figma.
- 267258d: `.ix-link-text` har fått Indeks-fokusringen og transition, i stedet for nettleserens hvite og blå standardring. Gjelder alle lenker med klassen, også i Message.
- d20935a: Message: lukkeknappen står nå på linje med tittelen og statusikonet, og lenker i meldingen strekkes ikke lenger til full bredde.
- 50331e8: RadioGroup: hover og active ved feil har egne danger-farger på ring, flate og prikk, som i Figma og Checkbox. Legend og description har `line-height: 1.2`, så avstanden mellom dem er 2xs uansett linjehøyden på siden rundt.
- f2a368b: Spinner: buen har runde ender og er 150°, som i Figma. Den tegnes nå med en maske i stedet for en border. Markupen og klassene er de samme. Tykkelsen er 1/8 av størrelsen, så lg går fra 7 til 8px. `--ii-spinner-border` er fjernet.

## 0.25.0

### Minor Changes

- a193f07: `VStack` og `HStack` (og `<ix-stack>`) støtter nå `align="stretch"`, slik at barn strekker seg til full bredde/høyde. Nyttig for skjemafelt som `Select` som skal fylle containeren sin.

### Patch Changes

- 4f7a493: Fjerner overflødig styling for disabled indeterminate checkbox som overstyrte riktig visuell tilstand.
- beeb0de: Endrer `transition: var(--ix-transition-all)` til eksplisitte transition-properties i alle komponenter. Dette gir bedre ytelse (nettleseren slipper å sjekke alle properties) og forutsigbarhet (unngår uventede animasjoner ved fremtidige CSS-endringer).
- e0b1b9a: Avstanden fra label til feltet er nå 8px (`--ix-spacing-xs`) også når feltet ikke har description. Label til description er fortsatt 4px. Gjelder alle felt som bruker `ix-field`, og PhoneNumberField.
- bafec44: Legger til `color` i transition-properties for text-field og text-area, slik at tekstfargen animeres jevnt ved tilstandsendringer i likhet med andre komponenter.

## 0.24.0

### Minor Changes

- 19d07c5: Resetten er flyttet fra `@sb1/indeks-utils` til `@sb1/indeks-css`, og utilities lastes nå etter komponentene. Utility-klasser kan dermed overstyre komponentene. Bruker du `@sb1/indeks-utils` alene, får du ikke lenger resetten.
  
  CDN-fila `index.css` er nå en liste med imports: tokens, `components.css` og utils. URL-en er den samme som før.

## 0.23.0

### Patch Changes

- 1e51aa3: Fikser at Checkbox mistet all tilstandsstyling (checked, indeterminate, feil, disabled, fokus) når den brukes med `description`, `errorMessage` eller `tooltip`. `<ix-field>` flyttet labelen bort fra inputen, så `input + label`-selektorene sluttet å treffe. Labelen blir nå stående, og tooltip-knappen legges rett etter den.
- 1e51aa3: Retter hover- og active-farger på Checkbox etter Figma:
  
  - Indeterminate bruker samme hover/active som checked, i stedet for den uvalgte hoveren.
  - Feil-tilstand har egne danger-farger for hover og active.
  - Indeterminate i feil-tilstand er nå rød, som checked.
  - CheckboxGroup med feilmelding viser nå feil-tilstand på boksene.
- 3bff705: Fikser fokusring på checkbox chip: ringen går nå rundt hele pillen i stedet for bare checkbox. Fikser også en bug der radio chip fikk pill-radius ved fokus i stedet for å beholde sin opprinnelige radius.
- 9c66ad2: Rett `var()`-referanser som pekte på tokennavn som ikke finnes.
  
  Fem steder i CSS-en refererte navn som aldri defineres. En slik `var()` feiler
  stille: deklarasjonen blir ugyldig ved beregning av verdien, og egenskapen faller
  til arv eller initialverdi, uten konsollfeil og uten at stylelint sier noe.
  
  To av dem endrer utseende, fordi de nå faktisk virker. En deaktivert checkbox i
  delvis avkrysset tilstand fikk ingen fyllfarge og står nå grå, og beskrivelsen i
  en Modal var like mørk som brødteksten og er nå dempet.
  
  Spinneren og Popover mistet en deklarasjon hver. Spinneren skulle hatt et dempet
  spor bak buen og Popover en skygge, men systemet har verken en dempet
  border-farge eller en shadow-skala å gi dem. Ingen av dem er malt i dag, så
  fjerningen endrer ingenting visuelt — den gjør bare intensjonen ærlig, slik at
  den kan tas som et designvalg senere.
  
  Tooltip-pilen leser to variabler som settes fra JavaScript. De har nå samme
  fallback som Popover alt hadde, så pilen står midtstilt i stedet for å miste
  posisjonen sin hvis stilen rekker frem før skriptet.
- 7efc477: Fikser fokus-outline for skjemakomponenter. Komponentene setter nå base outline med transparent farge, og endrer kun `outline-color` på focus. Dette sikrer at fargen oppdateres korrekt i dark mode, og at animasjonen ikke hakker.
  
  **indeks-utils:**
  - `--ix-outline-default` er nå base outline med transparent farge
  - `.ix-outline-default` utility-klassen setter base + offset, og viser farge på `:focus-visible`
  
  **indeks-css:**
  - TextField, TextArea, Select, Combobox, DateField og Field bruker nå `outline-color` på focus i stedet for full outline-shorthand
- 63c7b22: Fikser 1px-hopp på knapper i modal ved første hover i Chromium. Problemet skyldes at modal-animasjonens `scale()` trigger subpixel-artefakter når nettleseren oppretter GPU-lag ved hover. Løst ved å tvinge GPU-lag fra start med `transform: translateZ(0)` på elementer i `.ix-modal__button-group`.
- 416ccd6: Justerer plassering av lukkeknappen i Modal.
- b262fba: Fikser chevron-ikonet i Select som hadde feil farge i dark mode. Ikonet bruker nå CSS mask i stedet for background-image, slik at fargen følger `currentColor` og oppdateres korrekt ved bytte av fargemodus.
  
  **HTML-brukere:** Select må nå wrappes i `<div class="ix-select-wrapper">` for at chevron-ikonet skal vises.
- 9269858: Fikser hakkete fokus-outline-animasjon og klipping av outline i visse komponenter.
  
  **Jevnere fokus-outline-transition:**
  Flytter `outline` og `outline-offset` til base-elementet med `transparent` farge, slik at `transition: all` kun animerer `outline-color` ved fokus og ikke tegner opp outline på nytt hver gang staten endres. Påvirker: Accordion, Button, Card, Chip, Checkbox, Radio, InteractiveIcon, Modal, Pagination, ReadMore og Tabs.
  
  **Fikser klipping av fokus-outline:**
  - **Accordion:** Legger til `border-radius` på første og siste summary slik at innvendig outline følger containerens avrundede hjørner og ikke klippes av `overflow: hidden`.
  - **Pagination:** Legger til padding/margin for å gi plass til outline innenfor `overflow-x: auto`.
- 18bfb09: `indeks-react sync-cdn` rapporterer nå hva den faktisk fant
  
  Tidligere endte kommandoen på «Ingen drift funnet.» både når alle CDN-URL-er var i takt og når den ikke hadde funnet en eneste URL — to helt ulike situasjoner med samme grønne svar. Nå skiller den mellom utfallene:
  
  - **URL-er funnet, alle i takt:** `Alle 5 CDN-URL-er i 2 fil(er) bruker samme versjon som installert @sb1/indeks-react (0.22.0).`
  - **Ingen URL-er funnet:** sier det eksplisitt, forklarer at det er forventet i et npm-basert prosjekt, og skriver ut et ferdig CDN-oppsett med installert versjon pluss lenke til utvikler-guiden.
  - **Ingen filer skannet:** advarer om at `--root`/`--include`/`--exclude` kan være feil, i stedet for å melde at alt er i orden.
  - **Ulik versjon:** viser hvilken versjon hver URL gikk fra og til.
  
  I tillegg kommer en `Pakkestatus` for de tre versjonslåste pakkene (`@sb1/indeks-react`, `@sb1/indeks-css`, `@sb1/indeks-web`): versjon i bruk, om den hentes fra CDN eller npm, om du er på siste versjon på npm, og om CDN-en har artefaktene for versjonen ennå. Nettverksoppslagene er «best effort», påvirker aldri exit-koden, og kan skrus av med `--offline`.
  
  Ligger du bak siste versjon, skrives oppgraderingen ut ferdig utfylt — `npm install @sb1/indeks-react@<ny> && npm run <ditt sync-script>`. Kommandoen oppgraderer ikke avhengigheten selv og skriver aldri en URL til en versjon som ikke er installert; da ville nettleseren kjørt CSS og web components fra en annen versjon enn React-koden. Scriptnavnet leses fra `scripts` i konsumentens `package.json` i stedet for å gjette på «sync-indeks», med `npx indeks-react sync-cdn` som fallback.
  
  Nytt flagg `--require-urls` gir exit 1 når ingen CDN-URL-er blir funnet, for prosjekter som vet at de bruker CDN. Ugyldig `--root` gir nå exit 2 i stedet for å passere stille på null filer.
  
  URL-er på den gamle formen `…/indeks/css/<versjon>.css` blir gjenkjent og migrert til `…/indeks/css/<versjon>/index.css`. Den flate formen finnes ikke på CDN-en (den svarer 403), men var dokumentert i READMEene våre — de er nå rettet i `indeks-css`, `indeks-react`, `indeks-tokens`, `indeks-utils` og `indeks-web`. Merk at `--check` derfor kan feile i et prosjekt som tidligere passerte; i så fall lastet ikke stilarket, og `npm run sync-indeks` retter det.
  
  `@sb1/indeks-tokens` og `@sb1/indeks-utils` har egne versjoner og blir aldri skrevet om til react-versjonen. De blir nå rapportert til slutt i stedet for å forsvinne i stillhet.
- b71d4c7: Endrer formen på badge-ikonet i ValidationMessage fra sirkel til oktagon. Øker også gap mellom ikon og tekst fra `--ix-spacing-2xs` til `--ix-spacing-xs`.

## 0.22.1

### Patch Changes

- d1af84a: Button beholder nå bredden i loading state — viser kun spinner, ikke loadingLabel-tekst

## 0.22.0

### Minor Changes

- 785c7b9: Fjern «uten pil»-varianten av Popover — pilmarkøren vises nå alltid
  
  **Breaking:** `arrow`-propen er fjernet fra `Popover` i `@sb1/indeks-react`, og attributtet `data-arrow="false"` på `<ix-popover>` har ingen effekt lenger. Fjern `arrow={false}` / `data-arrow="false"` fra kallene dine — popoveren får pil. Pilen er selve koblingen til trigger-elementet, og vi holder oss til én variant for konsistens.
- be6e6bb: Oppdater ikonstørrelser i Icon: sm (18px), md (20px), lg (24px), xl (32px)
- 7d253af: Legg til flere størrelser for InteractiveIcon: xs (24px), sm (26px), md (36px), lg (48px)
- f9f462c: Nøytral status-fyll går fra brand-blå til grå, og `default` er fjernet som statusverdi.
  
  **Nøytralt fyll er nå grått.** `--ix-color-status-fill*` i nøytral-gruppen hentes fra `neutral`-tieren i stedet for `main`-tieren, som er brand-blå. Det gjør en nøytral flate faktisk nøytral — mest synlig i Tag, der `neutral` er standardverdien. `--ix-color-status-surface*` og `--ix-color-status-border` er uendret; de peker fortsatt på `main`-tieren, som allerede er nøytral i verdi (hvit flate, grå kantlinje), og det finnes ingen `surface-neutral-*`/`border-neutral-*` å bytte til.
  
  Endringen er WCAG-nøytral: nøytral Tag går fra 5.09:1 til 5.05:1 for emphasis-tekst og fra 13.14:1 til 13.18:1 for subtle-tekst, godt innenfor 1.4.3 (4.5:1). Emphasis-flaten holder 5.32:1 mot hvit side (1.4.11, 3:1).
  
  **Breaking: `default` er borte som statusverdi.** `neutral` er nå det eneste navnet på nøytral status.
  
  - `[data-status="default"]` gir ikke lenger noen `--ix-color-status-*`-verdier. Bytt til `data-status="neutral"`, eller fjern attributtet helt — elementer uten `data-status` faller fortsatt tilbake på de nøytrale verdiene via `:root`.
  - `InteractiveIconStatus` er nå `'neutral' | 'info' | 'success' | 'warning' | 'danger'`. `status="default"` blir en typefeil; bruk `status="neutral"`.
  - `InteractiveIcon` har ingen standardverdi for `status` lenger. Utelater du propen, arver ikonet status fra nærmeste `data-status`-forelder og er nøytralt uten en slik forelder — akkurat som før, siden `status="default"` også utelot attributtet. Ny mulighet: `status="neutral"` setter `data-status="neutral"` eksplisitt og bryter arven, slik at ikonet kan holdes nøytralt inne i en farget kontekst.
- 11e39df: Juster ReadMore etter Figma: labelen bruker tertiary-knappens tekst- og hover/active-farger, paddingen er redusert til 8px (12px til høyre), avstanden mellom chevron og tekst er 4px, border-radiusen er strammet inn til `sm` (8px), det er 4px luft mellom labelen og innholdet i tillegg til 4px over og under selve innholdet, og streken langs åpent innhold er sentrert rett under chevronen med innholdsteksten i flukt med label-teksten
- 85dc7e7: Generer Tailwind 4-tema fra tokens. Ny fil `tailwind.css` i hver pakke kobler Tailwinds navnerom til `--ix-`-variablene, slik at `bg-fill-main-default`, `p-md`, `rounded-md` og `text-lg` gir Indeks-verdier. Importer `@sb1/indeks-css/tailwind.css` for hele settet. Temaet legger seg oppå Tailwinds egne skalaer, men overstyrer breakpointene: `sm:` blir 768px, ikke 640px.

### Patch Changes

- 36b63ea: Button: høyden er nå 36 / 26 og lik chip
  
  Knappen satte ingen `line-height` og arvet 1,2 fra `.ix-body`. Høyden var derfor ikke bare feil, den var ustabil: 39,19px inne i `.ix-body`, 44px utenfor, 58,39px i en container som setter 2,4. Design-spec sier 36 / 26.
  
  To endringer:
  
  - `line-height: 1.125` i base-regelen, samme forholdstall som chip
  - Kanten flyttes fra layout til maling. `border-width` går fra `bold` (2px) til `default` (1px), og de manglende pikslene males som `inset box-shadow` i samme farge. Kanten ser fortsatt 2px tykk ut, men tar bare 1px i høyden. Samme oppskrift som chip, TextField og Select
  
  Kantfargen leses nå av begge halvdelene fra `--ii-button-border-color`, satt i base og overstyrt per variant og tilstand, slik at border og skygge ikke kan komme i utakt. Tertiær reserverer plassen fra base i stedet for å sette en gjennomsiktig kant selv, så alle variantene har samme kantbredde og dermed samme høyde.
  
  Målt: 36 / 25,98 ved standard tetthet, 28 / 21,98 i compact, 44 / 33,98 i comfortable — likt chip på pikselen i alle tre. Ikon-knapper er fortsatt 38 / 28, fordi `ix-icon` er 20/18px og gulver linjeboksen. Det er et eget designvalg.
- 36b63ea: Checkbox chip er ikke lenger pilleformet. Etter design-spec bytter den til `--ix-border-radius-sm` (8px), mens radio chip beholder `--ix-border-radius-pill`. De tre andre chip-variantene er urørt.
  
  Radien går nå via en intern variabel, `--ii-chip-radius`, som leses både av den passive regelen og av focus-regelen for gruppe-armene. Uten den kunne en fokusert checkbox chip fått pille-radius tilbake.
- 36b63ea: Chip: feiltilstand og skrivebeskyttet for alle fire chip-varianter
  
  Etter design-spec. Skrevet én gang i `chip.css` og gjelder derfor button chip, removable chip, radio chip og checkbox chip likt.
  
  - **Feil, uvalgt**: rød kant (`border-danger-default`) på gjennomsiktig flate, så chipen har ikke eget fyll i feiltilstand. Den visuelle 2px-kanten lages med 1px `border-color` + `inset box-shadow`, samme oppskrift som TextField, TextArea, Select og Checkbox, slik at kanten ikke reflower chip-raden når validering slår inn. Hover og active svarer fortsatt med `fill-interactive-hover`/`-active`. Removable chip er unntaket: den er alltid i valgt tilstand og beholder det mørkerøde fyllet.
  - **Feil, valgt**: `fill-danger-default` med `foreground-inverse-default` på tekst og indikator. Kanten kollapses til fyllfargen. Hover og active bruker `-hover`/`-active`-variantene.
  - **Skrivebeskyttet**: `fill-interactive-read-only`, `border-main-default` og `foreground-main-read-only` — samme grå flate for valgt og uvalgt. Nedtonet fyll, ikke `opacity`. På en uvalgt chip står radioringen og checkbox-boksen uten eget fyll, så den grå flaten går helt inn til kanten av indikatoren. Ringen får da lavere kontrast enn før mot flaten den ligger på; det er ført opp som issue i tilgjengelighetstabellen, med henvisning til unntaket for inaktive komponenter i SC 1.4.11.
  
  Tilstanden kan komme fra chipen selv, fra gruppen (`ix-radio-group`/`ix-checkbox-group` med `data-variant="chip"`) eller fra en multiselect-combobox i feil/skrivebeskyttet tilstand — chipene arver feltets `data-state` uten at du setter noe på dem.
  
  `Chip` og `RemovableChip` får to nye props: `error` og `readOnly`. `readOnly` setter `aria-disabled` og kortslutter `onClick`/`onRemove`, siden en `<button>` ikke har native read-only.
  
  Kjent avvik dokumentert som issue i tilgjengelighetstabellen: `--ix-color-border-danger-default` gir ca. 2,5:1 mot hvitt, under 3:1 i SC 1.4.11. Tokenet er hus-standard for feilkant i fem komponenter og gjennomgås samlet.
- 36b63ea: Chip har fått eksplisitt `line-height`, slik at alle fire variantene er like høye. Med standard tetthet er en chip nå 36px på `md` og 26px på `sm` — tallene fra design-spec.
  
  Verdien er `1.125`, samme forholdstall som font-skalaen trapper med, og ligger i den interne variabelen `--ii-chip-line-height`. To ting var galt før:
  
  - `.ix-chip` satte ingen `line-height` i det hele tatt, så høyden på en chip avhang av hva konsumentens side arvet ned.
  - Checkbox chip arvet `line-height: 1.5` fra `checkbox.css` og ble 42px, mens de tre andre variantene lå på 37px.
  
  Chips i en multiselect-combobox er `.ix-chip[data-removable]` og blir 1px lavere de også.
  
  Merk at Button ikke er 36px i kode, men 39px, fordi Button bruker `--ix-border-width-bold` (2px) mot chipens 1px. Spec-en ber om at chip skal matche Button, men de to tallene kan ikke begge stemme. Chip følger her spec-tallet 36/26.
- 36b63ea: Samle chip-pillen i `components/chip.css`. Ingen visuell endring er tilsiktet — pillens form, størrelser, fyll, kant og tilstander er identiske før og etter.
  
  Tidligere bygget `radio-group.css` og `checkbox-group.css` hver sin kopi av pillen, uten å bruke `.ix-chip`. Nå eier `chip.css` pillen for alle fire chip-typene, og gruppefilene beholder bare indikator-geometrien som faktisk er ulik (radio: ring + prikk, checkbox: boks + glyf).
  
  For konsumenter som overstyrer chip-styling med egen CSS: selektorene for radio- og checkbox-chip har fått ett klassenivå mer spesifisitet (`[data-variant='chip']` ligger utenfor `:where()`), så en overstyring kan trenge én klasse mer for å vinne.
- 36b63ea: Chip: horisontal padding ned fra 16px til 12px
  
  Etter design-spec, og likt for alle fire variantene. Siden med ikon er strammere enn den nakne siden, så paddingen er nå to variabler i stedet for én:
  
  | Variabel | md | sm | Brukes av |
  |---|---|---|---|
  | `--ii-chip-padding-inline` | 12px | 12px | Nakne siden: begge sider på button chip, venstre på removable, høyre på gruppe-armene |
  | `--ii-chip-indicator-inset` | 12px | 8px | Ikon-siden: høyre på removable, innrykket til radioringen og checkbox-boksen |
  
  Målt ved standard tetthet: button chip 12/12, removable 12/12 på `md` og 12/8 på `sm`, radio og checkbox 38/12 på `md` og 28/12 på `sm` med indikatoren 12px respektive 8px inn. Høyden er uendret (36 / 25,98), og alt skalerer videre med tetthetstokenene.
  
  Chipene blir 8px smalere på `md`. Korteste realistiske label gir fortsatt rundt 44px bredde, godt over de 24px SC 2.5.8 krever.
- 36b63ea: Juster farger på valgt tilstand for alle chip-varianter etter design:
  
  - Kant på valgt chip bruker nå `--ix-color-component-button-secondary-border-*` i stedet for `--ix-color-fill-main-default`.
  - Valgt chip beholder aksentfargen i hover og active (`--ix-color-fill-main-subtle-hover` / `-active`) — tidligere falt en valgt radio- eller checkbox-chip tilbake til nøytralt fyll ved hover.
  - Removable chip går fra fylt aksentfarge med lys tekst til samme lyse aksent-fyll som radio- og checkbox-chip. Dette gjelder også chips i multiselect-combobox, som gjenbruker `.ix-chip[data-removable]`.
- feffcf3: Reduser ikonstørrelse i Message fra 32px til 20px
- 95afb04: Fiks: flytende paneler ble feilplassert inne i en modal
  
  Combobox-lista og dropdown-menyen la seg forskjøvet ned og til høyre når de ble åpnet inne i en `Modal`, og ble i tillegg klippet av modalens `overflow: hidden`.
  
  Årsaken var at `.ix-modal[open]` beholdt `transform: scale(1)` som hvileverdi etter åpne-animasjonen. En transform som ikke er `none` gjør elementet til containing block for `position: fixed`-etterkommere, og panelene posisjoneres med viewport-koordinater — som nettleseren da tolket relativt til modalen. Hvileverdien er nå `transform: none`. Animasjonen er uendret: `none` interpolerer mot identitetsmatrisen, så både inn- og ut-toningen ser likt ut.
- 36b63ea: Radio: prikken står nå midt i ringen i alle motorer
  
  Prikken var `50 %` av ringen. På radio chip `md` ga det 9px i en 18px ring, og et odde tall kan ikke sentreres i et jevnt uten en halv piksel: ringen landet på hele piksler, prikken på halve, i begge akser. Firefox snapper bakgrunner til enhetspiksler og flyttet prikken en halv til én piksel; Chromium kantutjevnet i stedet, så der ble den bare litt uskarp. Samme CSS-feil, to malestrategier.
  
  Prikken avledes nå av et heltalls innrykk i stedet: `--ii-radio-dot-size: calc(var(--ii-radio-size) - 2 * var(--ii-radio-dot-inset))`. Da er avstanden mellom de to boksene et heltall ved konstruksjon, i alle størrelser og alle tettheter.
  
  - Vanlig radio: uendret, 12px prikk i 24px ring
  - Radio chip `md`: prikken går fra 9px til **10px**
  - Radio chip `sm`: uendret, 8px prikk i 16px ring
  
  Labelen på vanlig radio setter i tillegg `line-height: var(--ii-radio-size)`. Den arvet 1,2 fra `.ix-body`, som ga en linjeboks på 19,2px og en ring på y = −2,4 med kanten på tvers av en enhetspiksel. Linjeboksen er en lengde og ikke et forholdstall, fordi font-skalaen er flytende: `1.5 × 15,6px` er 23,4, og da er brøkdelene tilbake i en annen tetthet. Radiogrupper blir med dette 24px høye per rad der de før var 19,2px. Chip-varianten setter sin egen linjeboks og er upåvirket.
- f9f462c: Tag får smalere sidepadding: `--ix-spacing-xs` i stedet for `--ix-spacing-sm`. Koden lå ett steg over designet i Figma; nå er de like.
- d0eead5: Gi tooltip-info-ikonet i skjemafelt sterkere farge (`--ix-color-foreground-main-default`) og fjern hovereffekten

## 0.21.0

### Minor Changes

-   3a2deb1: Ny komponent: Pagination

    Pagination brukes for å dele inn større mengder innhold i flere sider og gjøre det enklere å navigere mellom dem. Komponenten viser sidetall, forrige/neste-knapper og ellipsis ved mange sider.

    **CSS-klasser:**

    -   `.ix-pagination` — rot-nav-element
    -   `.ix-pagination__list` — liste med knapper
    -   `.ix-pagination__button` — sideknapp
    -   `.ix-pagination__ellipsis` — ellipsis-element

    **React-komponent:**

    -   `<Pagination>` med props for `page`, `count`, `onPageChange`, `siblingCount`, `boundaryCount`, `prevNextTexts`, og i18n-labels

## 0.20.0

### Minor Changes

-   a64a806: Ny Popover-komponent for kontekstuell informasjon og handlinger

    -   CSS: `.ix-popover`, `.ix-popover__content`, `.ix-popover__heading`, `.ix-popover__body`, `.ix-popover__actions`
    -   Web component: `<ix-popover>` med ARIA-lim, posisjonering og fokushåndtering
    -   React: `<Popover>` med sub-komponenter `Popover.Trigger`, `Popover.Content`, `Popover.Heading`, `Popover.Body`, `Popover.Actions`

### Patch Changes

-   b71ecc3: Fiks heading i Popover og åpning av submenyer på hover i DropdownMenu

    -   Popover: Heading er nå stylet som en overskrift
    -   DropdownMenu: Submenyer åpnes nå ved hover i tillegg til tastatur (ArrowRight)

## 0.19.0

### Minor Changes

-   ef4f6e2: Ny DropdownMenu-komponent for handlingsmenyer og navigasjon. Komponenten følger APG Menu Button-mønsteret med full tastaturstøtte (piltaster, Home/End, Escape, typeahead), submenyer, og automatisk ARIA-oppsett. CSS-laget definerer `.ix-dropdown__menu`, `.ix-dropdown__item`, `.ix-dropdown__divider` og `.ix-dropdown__group`. Web component `<ix-dropdown>` håndterer åpne/lukke, posisjonering og fokusstyring. React-wrapperen `<DropdownMenu>` eksponerer `<DropdownMenu.Trigger>`, `<DropdownMenu.Menu>`, `<DropdownMenu.Item>`, `<DropdownMenu.Divider>` og `<DropdownMenu.Group>`.

## 0.18.1

### Patch Changes

-   4a61dd5: Ny release av `@sb1/indeks-css`, `@sb1/indeks-web` og `@sb1/indeks-react` (fixed-gruppen) slik at taggene deres peker på en commit som inneholder `tsc`-fiksen fra `@sb1/indeks-tokens@0.8.1`. Taggene for 0.18.0 peker på en commit der `build:types` feilet (`sh: 1: tsc: not found`), noe som gjør at CDN-sync ikke klarer å bygge dem. Ingen endring i publisert output.

## 0.18.0

### Minor Changes

-   4d69f00: Forbedringer i DateField og live input-formatering.

    **Separator dukker opp med én gang gruppen er full (live-formatene).** Den delte pattern-formatteren (`data-format` for `phone`, `ssn`, `account`, `orgnr`) setter nå inn separatoren så snart gruppen foran er fylt — `24` → `24.`, `2412` → `24.12.` — i stedet for å vente på neste siffer. Det gjør at brukeren aldri trenger å taste skilletegnet selv (å taste `.` blir en ufarlig no-op), og fjerner den forvirrende «henger ett tegn etter»-følelsen. Separatoren dobles ikke ved innliming av allerede formatert tekst, og dikter seg ikke opp for en halvfylt gruppe. Markøren hopper forbi den auto-innsatte separatoren når en gruppe fylles, så neste tegn havner rett — mens sletting (backspace) fortsatt kommer forbi separatoren som før.

    **`date` godtar fleksibel inntasting og formaterer på blur.** `data-format="date"` er ikke lenger en live posisjonsmaske, men en skilletegn-bevisst formatter i blur-modus: brukeren kan taste `1.1.2026` like gjerne som `01.01.2026` (eller `01012026` uten skilletegn), teksten står urørt mens man skriver, og feltet normaliserer/nullutfyller til `dd.mm.åååå` når det mister fokus. Det tastede punktumet tolkes som en meningsfull segment-grense — ingen tegn strippes eller omrokeres — så `1.1.2026` blir korrekt `01.01.2026`, ikke `11.20.26`. Året kan tastes med 4 sifre (`2026`) eller 2 sifre som utvides til `20xx` (`1.1.26` → `01.01.2026`); ufullstendige/tvetydige verdier (`1.1.`, `112026`) vises verbatim og gir ingen ISO-verdi. `phone`/`ssn`/`account`/`orgnr`/`amount` er fast-bredde og formaterer fortsatt live.

    **Kalenderknappen virker nå i Firefox med peker.** På desktop lar den gjennomsiktige native date-inputen pekeren gå gjennom til knappen (`pointer-events: none`), som kaller `showPicker()`. Firefox åpner ikke kalenderen ved klikk i «kroppen» av en `opacity:0` date-input, så knappen var tidligere effektivt utilgjengelig for peker der. Web-komponenten reflekterer nå touch-plattform som `data-touch` på verten; på touch beholdes tap-på-native-overlay som før.

    **Nytt opt-in-flagg `nativePickerOnMobile` (HTML: `data-native-picker-mobile`).** Lar et tapp hvor som helst i feltet åpne enhetens innebygde datovelger. Kun aktivt på touch-enheter; standard av, så desktop og eksisterende bruk er uendret.

    **Feltet kappes til innholdsbredde.** Datoen har fast lengde (`dd.mm.åååå`), så `.ix-date-field` har nå et `max-width`-tak i stedet for å flyte ut i full bredde med mye luft. I en smalere beholder krymper feltet fortsatt, og konsumenten kan overstyre med egen `width`/`max-width` (React: `className`).

    Docs: eksemplene ligger i en stack, og et nytt mobilvelger-eksempel er lagt til.

-   4d69f00: Legg til DateField — et datofelt der brukeren taster i norsk format (`dd.mm.åååå`) eller åpner enhetens innebygde kalender via en knapp i feltet. Verdien utad er alltid ISO (`åååå-mm-dd`), både gjennom `onChange`, `value` og ved skjema-innsending, så den amerikanske `mm/dd/åååå`-tvetydigheten unngås samtidig som datoen er maskinlesbar.

    Ny `<ix-date-field>`-web component er en hybrid: den nøstes inne i `ix-field` (som `ix-combobox`) og lar `ix-field` gjøre ARIA-limet og formateringen (`data-format="date"` → normaliserer til `dd.mm.åååå` på blur; brukeren kan taste `1.1.2026` like gjerne som `01.01.2026`, og teksten står urørt mens man skriver), mens den selv genererer to instrumentelle elementer inn i `.ix-text-field` (idempotent): en kalenderknapp (`.ix-date-field__toggle`) og en overlagt gjennomsiktig native `<input type="date">` (`.ix-date-field__native`) som bærer ISO-verdien, gir `min`/`max`-validering og åpner OS-kalenderen. Komponenten synkroniserer den synlige `dd.mm.åååå`-verdien og den native ISO-verdien begge veier med guard mot event-løkke, speiler `min`/`max`/`disabled`/`readonly` til den native inputen, flytter `name` til den native inputen (så innsending gir ISO), og emitter én `change` per faktisk endring.

    Kalenderen åpnes robust helt ned til nettleser-baselinen (Safari 15.4 / Firefox 100): der `showPicker()` finnes brukes den, ellers fanger den overlagte native-inputen tap/klikk direkte. På desktop er kalenderknappen et eget tab-stopp, så tastaturbrukere kan tabbe til den og åpne kalenderen med Enter/Mellomrom (i tillegg til å taste datoen direkte). På touch-enheter skjules knappen fra skjermleser og tas ut av tab-rekkefølgen (`IS_TOUCH` → `aria-hidden` + `tabindex="-1"`) så en swipe ikke treffer to mål — der er tasting og tap primærveien. Den overlagte native inputen er alltid `tabindex="-1"`.

    React via `<DateField label="…" openLabel="…" />` med kontrollert (`value` + `onChange`) eller ukontrollert (`defaultValue`) verdi i ISO. CSS via `ix-date-field`/`.ix-date-field` (dual-target); den synlige inputen gjenbruker `.ix-text-field`-stilen. Ingen hardkodet tekst — `openLabel` (HTML: `data-open-label`) er påkrevd i18n-tekst for kalenderknappens tilgjengelige navn.

    Kjent begrensning (fase 1): støtter `min`/`max`, men ikke sperring av enkeltdager eller helger, og bruker enhetens innebygde kalender. En egen kalendervelger for desktop er planlagt i en senere fase.

-   dd6ebf8: Tag er redesignet til å bruke `data-status`-farge-kaskaden (samme mønster som Message, ProgressBar m.fl.) i stedet for BEM-modifikatorer. Farge velges nå med `data-status` (`neutral | info | success | warning | danger`), visuell profil med `data-variant` (`emphasis | subtle`) og størrelse med `data-size` (`sm | lg`). I React er dette henholdsvis `variant`-, `type`- og `size`-props. Emphasis bruker invers tekst på mettet flate; subtle bruker mørk tekst på pastell-flate med farget border — begge profiler verifisert mot WCAG 1.4.3 (4.5:1). Tag er nå polymorf via `as`-prop (Aksel `OverridableComponent`-mønster) slik at den kan rendres som f.eks. `<a>` eller `<button>` ved behov.

### Patch Changes

-   ecbb4e8: Fiks: kalenderikonet i DateField stakk opp OVER en åpen Combobox-nedtrekksliste når datofeltet lå under comboboxen i skjemaet. Både comboboxens liste og datofeltets kalenderknapp lå på `--ix-z-index-overlay` i samme (rot-)stacking-kontekst, så DOM-rekkefølgen avgjorde hvem som malte øverst. `.ix-date-field` får nå `isolation: isolate`, som holder feltets interne z-index (kalenderknapp + overlagt native-input) inne i feltet; en søsken-komponent med positivt z-index maler nå korrekt over hele datofeltet. Intern rekkefølge (native-input over knapp) er upåvirket.
-   c1bfb1b: Fiks visuelt hopp i modalens lukke-animasjon. `flex-direction: column` lå på `.ix-modal[open]`, mens `display: flex` holdes gjennom hele fade-en via den diskrete `display`-transisjonen (`allow-discrete`). Ved lukking ble `[open]` fjernet momentant, slik at kolonneretningen falt bort mens boksen fortsatt var flex — seksjonene reflowet da som en rad, innholdet kollapset og knapperaden hoppet opp i høyre hjørne i et kort øyeblikk. `flex-direction: column` er flyttet til basisregelen så retningen overlever exit-transisjonen; `[open]` styrer nå kun `display`.

## 0.17.0

### Minor Changes

-   4435532: ValidationMessage viser nå et dekorativt feilikon (badge — hvit glyf på rød sirkel) foran teksten, i tråd med designet. Ny `showIcon`-prop (standard `true`) lar deg skjule ikonet. Feilmeldings-CSS-en (`[data-field="error"]`) er samlet i en ny delt fil `form/validation-message.css` — tidligere lå den spredt i `field.css`, `radio-group.css` og `checkbox-group.css`. `Field` (og dermed `TextField`, `TextArea`, `Select`) rendrer nå feilmeldingen via `<ValidationMessage>` slik at ikonet blir konsistent på tvers av alle feltkomponenter.

## 0.16.0

### Minor Changes

-   14f0782: Legg til CheckboxGroup — en gruppe relaterte checkboxer der flere kan velges samtidig. Ny `<ix-checkbox-group>`-web component eier ARIA-limet (role=group, legend via `aria-labelledby`, description/error via `aria-describedby`, `aria-invalid` på host, id+`htmlFor`-kobling, disabled/readonly-propagering med per-knapp-bevaring og observer for dynamisk tilføyde valg). React via `<CheckboxGroup legend="…">` med `<CheckboxButton value="…" label="…">`; `value` er et array (flervalg). Bruker `role="group"` framfor `<fieldset>` for å unngå Safari-layoutbugger, på linje med RadioGroup. CSS via `ix-checkbox-group` (container/legend/description/error/items + disabled/readonly-tilstand); checkbox-itemene gjenbruker eksisterende `.ix-checkbox`-styling. Ingen hardkodet tekst — `legend`/`label` er påkrevde i18n-props.

    Checkbox-CSS støtter nå også naken `<input type="checkbox">` inni `.ix-checkbox` — `.ix-checkbox__input`-klassen på inputen er valgfri (dual-targeting, som radio-group). Rettet samtidig en feil der deaktivert checkbox-label refererte et udefinert token (`--ix-color-foreground-main-readonly`); deaktiverte labels får nå korrekt dempet farge via `--ix-color-foreground-main-read-only`.

    Checkbox-indikatoren tegnes nå med CSS-pseudo-elementer på `<label>` (boks + hake/strek via `mask-image`), togglet av nabo-kombinatoren `input:checked`/`:indeterminate` — samme modell som radio-group. Det dekorative `.ix-checkbox__box`-spanet er fjernet, og `.ix-checkbox__label`-spanet er erstattet av en ren `<label>` som søsken til inputen (`.ix-checkbox__label` beholdes som valgfri styling-hook). Strukturen er nå `<div class="ix-checkbox"><input type="checkbox"><label></label></div>`. Konsumenter som skrev egne `.ix-checkbox`-spans i håndskrevet HTML må oppdatere markupen til denne flate strukturen.

-   14f0782: Legg til Chip (button chip) — en liten, interaktiv komponent for raske handlinger og hurtigvalg, presentert kompakt i en pill-form. Button chip fungerer som en knapp og har ingen vedvarende valgt tilstand. Tilgjengelig som CSS-klasse `.ix-chip` (med `data-size="sm"` for liten størrelse) og React-komponent `<Chip>` med polymorfisk `as`-prop (f.eks. `as="a"` for lenke-chips). Etablerer den felles chip-grunnmuren som removable, radio og checkbox chip bygger videre på.
-   9e32c0c: Ny Modal-komponent — et dialogvindu som krever brukerens oppmerksomhet. Bygger på native `<dialog>` åpnet med `showModal()`, som gir fokus-trap, Escape-lukking, top-layer-rendering, fokus-retur til trigger og inert bakgrunn gratis.

    -   **CSS** (`@sb1/indeks-css`): `.ix-modal` med sub-regioner (`__header`, `__title`, `__close`, `__body`, `__footer`, `__button-group`), størrelser via `data-size` (`small`/`medium`/`large`/`full`), dempet `::backdrop`, mobile-first (nær full bredde på mobil, `max-width` fra 768px), og fade/scale-inn som progressiv forbedring som respekterer `prefers-reduced-motion`.
    -   **Web** (`@sb1/indeks-web`): atferds-modul (ikke en web component) som gir ren-HTML-brukere deklarativ åpning/lukking via `data-modal-open`/`data-modal-close`, bakgrunnslukking som standard (slå av med `data-no-close-on-backdrop`), og scroll-lås på `<body>`.
    -   **React** (`@sb1/indeks-react`): `Modal` i Radix-stil med underkomponentene `Modal.Header`, `Modal.Title`, `Modal.Description`, `Modal.Body`, `Modal.Footer`, `Modal.ButtonGroup` og `Modal.CloseButton`. Kan brukes både kontrollert (`open`/`onOpenChange`) og ukontrollert (`defaultOpen` — komponenten eier tilstanden selv), med `size` og `closeOnBackdropClick` (på som standard). `Modal.Title` kobles automatisk til dialogen via `aria-labelledby`, og valgfri `Modal.Description` via `aria-describedby`.
    -   **Åpningsfokus** (React + Web): ved åpning settes fokus på selve dialogen, ikke på lukk-knappen (som ellers ville fått `showModal()`-auto-fokuset). Sett `autofocus` på et element inni modalen for å fokusere det i stedet.

-   97d39ef: Ny ProgressBar-komponent — viser fremdrift i én sammenhengende prosess (opplasting, validering, onboarding). Rent informativ og ikke-interaktiv, med tre tilstander: `active` (pågående 0–100 %), `success` (fullført) og `error` (feilet).

    -   **CSS** (`@sb1/indeks-css`): `.ix-progress-bar` (dual-target `:where(ix-progress-bar, .ix-progress-bar)`) med sub-regioner (`__header`, `__label`, `__value`, `__track`, `__fill`, `__support`). Fyllgrad via lokal `--ii-progress-bar-fill`, linjehøyde via `--ii-progress-bar-height` (fast, reduseres ikke på noen skjerm). `active` bruker `--ix-color-fill-main-default` på fyllet; `success`/`error` kobler `--ix-color-status-fill` via `data-status`-kaskaden. Mobile-first (full bredde, fungerer fra 320 px), myk overgang på fyllet som respekterer `prefers-reduced-motion`.
    -   **Web** (`@sb1/indeks-web`): `<ix-progress-bar>` DOM-generator som eier og genererer all indre struktur — forfatteren skriver kun host-elementet med attributter (`value`, `data-state`, `label`, `data-support-text`, `data-show-value`, `data-value-text`). Klamper ugyldige verdier (< 0 → 0, > 100 → 100, ikke-numerisk → 0). I `active` settes `role="progressbar"` med `aria-valuenow`/`aria-valuemin`/`aria-valuemax` og `aria-labelledby`/`aria-describedby`; i `success`/`error` fjernes rollen og value-attributtene, `data-status` (success/danger) settes, og et dekorativt `<ix-icon data-badge>` (check/priority_high) vises alltid. Støtteteksten er en stabil `role="status"`-live-region så overgangen annonseres uten å flytte fokus.
    -   **React** (`@sb1/indeks-react`): `ProgressBar` — tynn wrapper som rendrer `<ix-progress-bar>` og mapper props (`value`, `state`, `label`, `supportText`, `showValue`, `valueText`, `className`) til attributter. All logikk (klamping, ARIA, ikon) eies av web componenten.

    Tilgjengelighet: web componenten advarer i dev når `active` mangler tilgjengelig navn (`label`/`aria-label`) og når `success`/`error` mangler støttetekst (stille overgang). På iOS byttes `active`-rollen til `role="img"` med verdien bakt inn i `aria-label`, siden VoiceOver ikke leser løpende `aria-valuenow`-endringer på en `progressbar` — gjenbrukbar `isIOS()` i `indeks-web/lib/utils/platform.ts`.

-   2aa00ff: Ny ReadMore-komponent — én frittstående vis/skjul-seksjon for utdypende, sekundær informasjon. Bygger på native `<details>`/`<summary>`, så tastatur, fokus og åpen/lukket-annonsering kommer gratis uten JavaScript eller ekstra ARIA. Til forskjell fra Accordion (en gruppe seksjoner) er ReadMore én enkelt seksjon med en venstrestilt label og chevron _foran_ teksten.

    -   **CSS** (`@sb1/indeks-css`): `.ix-read-more` på `<details>` med `__label` (`<summary>`, chevron via `::before`) og `__content`. Hover/active-flate rundt labelen, `:focus-visible`-fokusring, 44 px touch-mål, og myk åpne/lukke-animasjon som progressiv forbedring (`::details-content` + `interpolate-size`) som respekterer `prefers-reduced-motion`.
    -   **React** (`@sb1/indeks-react`): `<ReadMore label="…" defaultOpen>…</ReadMore>` — en tynn `forwardRef`-wrapper over native `<details>`. `label` tar `ReactNode` (kan inneholde et prefiks-ikon), `children` er innholdet som avsløres, `defaultOpen` speiler `<details open>`. Ingen hardkodet tekst — all tekst sendes inn av konsumenten (i18n).

-   14f0782: Legg til Removable chip — en chip som representerer et aktivt valg og kan fjernes. Hele chipen er fjern-knappen (klikk / Enter / Mellomrom fjerner), og krysset er et dekorativt CSS-ikon. CSS via `.ix-chip[data-removable]` (krysset legges til med `::after`, ingen ekstra markup); React via `<RemovableChip removeLabel="..." onRemove={...}>`. Det tilgjengelige navnet komponeres som «[label] [removeLabel]» — `removeLabel` er påkrevd og må sendes inn på brukerens språk (i18n, ingen hardkodet fallback).
-   bee3cd1: Forenklet spacing- og font-systemet betraktelig. Spacing bruker nå faste px-verdier på tre mobile-first breakpoints (mobil, tablet fra `768px`, desktop fra `1024px`) i stedet for kontinuerlig fluid `clamp()`-skalering. De minste verdiene (`2xs`–`lg`) er like på alle breakpoints; kun `xl`–`5xl` øker på tablet og desktop. Ny `5xl`-spacing-token med tilhørende utility-klasser (`.ix-{m,p,gap}-5xl` + responsive varianter og `ix-stack`/`ix-grid` `gap="5xl"`), og `GapSize`-typen i React inkluderer nå `5xl`.

    Fontstørrelsen er nå fast 16px (`1rem`) og skalerer ikke lenger opp til 18px med skjermbredden. Overskriftsstørrelsene beholder samme modulære skala, men er nå faste rem-verdier. Alle spacing- og fontstørrelser er dermed endret — dobbeltsjekk flater på flere skjermstørrelser og density-moduser.

-   c411121: Legg til Tabs — faner som lar brukeren veksle mellom likeverdige innholdsseksjoner på samme side uten navigasjon. Supplerer SegmentedControl (som brukes til gjensidig utelukkende tilstander/filtre).

    -   **@sb1/indeks-web**: fire nye custom elements (`<ix-tabs>`, `<ix-tab-list>`, `<ix-tab>`, `<ix-tab-panel>`) som ARIA-lim i light DOM. `<ix-tabs>` er koordinatoren som setter `role="tablist"/"tab"/"tabpanel"`, `aria-selected`, `aria-controls`/`aria-labelledby` og `aria-orientation`, genererer stabile IDer, og eier manuell aktivering: roving `tabindex` (én tab-stopp), pil venstre/høyre + Home/End flytter kun fokus og hopper over deaktiverte faner, Enter/Mellomrom (og klikk) aktiverer. Fane kobles til panel via delt `data-value` (ellers `aria-controls`, ellers posisjon), så koblingen er uavhengig av DOM-rekkefølge. Panelet gjøres ikke fokuserbart — det er ikke en egen tab-stopp. Ekte brukeraktivering sender et bubbling `change`-event; init og ekstern (kontrollert) synk gjør det ikke. En MutationObserver re-wirer ved struktur-endring og reconcile-r ved ekstern `aria-selected`-endring. `disabled`-attributt på `<ix-tab>` speiles til `aria-disabled` slik at ren HTML-bruk får konsistent dempet styling og skjermleser-tilstand. `disconnectedCallback` rydder observers og lyttere.
    -   **@sb1/indeks-css**: ny `tabs.css` med dual-target (`:where(ix-tabs, .ix-tabs)` osv.). Understrek-indikator på hver fane som er synlig i alle tilstander: passiv er en tynn (1 px) grå linje (`--ix-color-border-main-default`), hover og aktiv blir tykkere (2 px) — hover mørkere grå (`--ix-color-border-main-hover`), aktiv i brand-farge (`--ix-color-fill-main-default`). Padding kompenserer for tykkelses-endringen så etiketten ikke hopper. Passiv tekst via `--ix-color-foreground-main-subtle`. Horisontal scroll ved overflow (én rad, siden får ingen horisontal scroll ned til 320 px), 44×44 px touch-mål, fokusring med offset innover, og `prefers-reduced-motion`-håndtering.
    -   **@sb1/indeks-react**: compound `Tabs` / `Tabs.List` / `Tabs.Tab` / `Tabs.Panel` — tynt lag over web componentene. Kontrollert (`value` + `onChange`) og ukontrollert (`defaultValue`); `onChange` bygges bro fra WC-ens `change`-event via `aria-selected`. Ingen hardkodet tekst — `ariaLabel` er påkrevd for kun-ikon-faner (i18n).

-   c581479: Input-formatering på TextField / `ix-field` — viser en formatert versjon av verdien (beløp, telefon, kontonummer, fødselsnummer) mens den rå verdien er tilgjengelig for lagring, validering og innsending.

    -   **Vi formaterer, vi masker ikke.** Uansett modus vises ALT brukeren skriver — også ekstra tegn og tegn som ikke «hører hjemme» (en bokstav i et sifferfelt). Feil fanges av validering, ikke ved å droppe/avvise tastetrykk. `parse` er derfor tapsfri: den fjerner kun separatorene `format` setter inn.
    -   **To moduser, styrt av et `live`-flagg på formatteren:**
        -   **Blur (standard):** feltet viser formatert verdi når det ikke har fokus, og rå (redigerbar) verdi ved fokus — ingen caret-hopp mens man skriver (a11y-drevet, jf. GOV.UK). Egne pattern-strenger og `{format,parse}`-objekter er blur med mindre de setter `live: true`.
        -   **Live (opt-in):** separatorene bygger seg opp mens man skriver, med caret-styring i selve inputen. De seks innebygde variantene (`phone`, `amount`, `account`, `orgnr`, `ssn`, `date`) formaterer live.
    -   **Arkitektur — synlig input + skjult rå-mirror.** Den synlige `<input>` viser tekst for mennesker; en skjult `<input type="hidden">` bærer den rå verdien og feltets `name`. Synlig input får `${name}_formatted`. Dermed sender `<form>`-submit / `new FormData(form)` rå verdi under opprinnelig navn, og JS henter den formaterte visningen via `${name}_formatted`. `ix-field.rawValue` gir alltid rå verdi. (Erstatter det tidligere read-only overlayet — fjerner samtidig alignment-glipp for svært lange, horisontalt scrollende verdier.)
    -   **Web component** (`ix-field`): opt-in formatering som kun aktiveres når en formatter er satt. Tre måter å angi formatter, i presedens: `.formatter`-property (på `ix-field`) → `data-format="navn"` (registry) → `data-format-pattern="000 00 000"`. `data-format`/`data-format-pattern` settes på `<input>`, ikke på `<ix-field>`. Ny statisk `IxField.registerFormatter(navn, {format, parse, live?})` for delbare, team-egne varianter. `refreshFormat(raw?)` re-formaterer fra en rå verdi (brukes av controlled React); `rawValue`-getter for enkel avlesning. `disconnectedCallback` fjerner mirror, gjenoppretter `name` og setter synlig input tilbake til rå verdi.
    -   **Ny `formats`-modul** (eksportert fra `@sb1/indeks-web`): rene `{format, parse, live?}`-funksjoner, `createPatternFormatter` (`0`=siffer, `a`=bokstav, `*`=hva som helst, resten separatorer), `createAmountFormatter`/`amountFormatterForLocale` (tusenskille via `Intl.NumberFormat`), `registerFormat`/`resolveFormat`. Innebygde varianter: `phone`, `amount`, `account`, `orgnr`, `ssn`, `date` — alle `live`.
    -   **CSS** (`ix-text-field`): skjuler den skjulte rå-mirror-inputen (`input[type="hidden"]`). Overlay-reglene (`.ix-text-field__format` / `.ix-text-field__format-display`) er fjernet.
    -   **Per-felt modus-override:** `formatLive` (React) / `data-format-live` (HTML) overstyrer formatterens `live`-flagg på det enkelte feltet — slå live av på en innebygd variant, eller på for en egen pattern, uten å skrive en formatter. Utelatt = formatterens egen default.
    -   **React** (`TextField`): nye props `format` (variant-navn eller `{format, parse}`-objekt), `formatPattern` (pattern-streng — påvirker ikke det native `pattern`-valideringsattributtet) og `formatLive` (modus-override). `onChange` og controlled `value` er alltid rå (uten separatorer). Støtter både uncontrolled (`defaultValue`) og controlled (`value`); i formatter-modus eier `ix-field` DOM-verdien, og React seeder rå via `defaultValue`, reconcilerer controlled `value` via `refreshFormat()`, og leverer rå `onChange` via en native input-lytter.
    -   **A11y:** aldri `type="number"` (gir tom `.value` med separatorer) — bruk `type="text"`/`"tel"` + `inputMode`; format oppgis som tekst i `description`, ikke placeholder; formatering er visuell, ikke validering. Erstatter utdatert Cleave.js / react-number-format for felt-formatering.

### Patch Changes

-   14f0782: Legg til Checkbox chip — en gruppe chips der brukeren kan velge ett eller flere alternativer samtidig. Gjenbruker `ix-checkbox-group` (role=group, name-propagering, htmlFor-kobling og ARIA) med pill-styling via `data-variant="chip"` og firkant-indikator (tom firkant → fylt med hake + aksent på valgt). React via `<CheckboxGroup variant="chip" legend="…">` med `<CheckboxButton value="…" label="…">` (`value` er et array — flervalg). CSS via `ix-checkbox-group[data-variant="chip"]` (+ `data-size="sm"`). `CheckboxGroup` fikk `variant`/`size`-props som chip-wrapperne låser. Ingen ny ARIA-logikk eller hardkodet tekst — `legend`/`label` er påkrevde i18n-props.
-   adffd40: InteractiveIcon arver nå status-farge fra nærmeste `data-status`-forelder når `status` ikke er satt på knappen selv. En ikon-knapp inne i en status-kontekst (f.eks. en `Message`) får dermed hover/trykk-farge fra konteksten automatisk. Et frittstående ikon uten status-forelder er uendret (nøytral farge), og en eksplisitt `status` på knappen overstyrer arven.
-   adffd40: Message: lukkeknappen bruker nå `InteractiveIcon` (`.ix-interactive-icon`) i «sm» i stedet for en egen implementasjon. Krysset rendres via `ix-icon` (`lukk`), og touch-mål, hover og fokusring arves fra InteractiveIcon. Lukkeknappen har litt luft mot meldingens kant, og følger meldingens status i hover (arves via `data-status`). `.ix-message__close` beholdes kun for plassering. Ingen API-endring — `closeLabel` (React) / `aria-label` (HTML) fungerer som før.
-   3139022: `neutral` er den eksplisitte nøytral-verdien i status-farge-systemet — samme main-flate
    som ellers, ingen nye fargetokens.

    -   **`--ix-color-status-*`** har `neutral` i samme selektor-gruppe som `:root`, så nøytral
        virker i ren HTML/CSS uten `data-status` (fallback fra `:root`).
    -   **Delt `Status`-type** (`'neutral' | 'info' | 'success' | 'warning' | 'danger'`)
        eksporteres fra `@sb1/indeks-react`. `Surface` bruker den med `neutral` som default og
        setter `data-status` direkte.

    For ren HTML: et `.ix-surface` uten `data-status` inni en `[data-status]`-forelder
    arver forelderens statusfarge — sett `data-status="neutral"` for å bryte arven.

-   14f0782: Legg til Radio chip — en gruppe chips der brukeren velger nøyaktig ett alternativ. Gjenbruker `ix-radio-group` (role=radiogroup, name-synkronisering, piltast-navigasjon og ARIA) med pill-styling via `data-variant="chip"` og sirkel-indikator (tom sirkel → fylt prikk + aksent på valgt). React via `<RadioGroup variant="chip" legend="…">` med `<RadioButton value="…" label="…">`. CSS via `ix-radio-group[data-variant="chip"]` (+ `data-size="sm"`). `RadioGroup` fikk `variant`/`size`-props. Ingen ny ARIA-logikk eller hardkodet tekst — `legend`/`label` er påkrevde i18n-props.
-   2aa00ff: ReadMore: vertikal skillelinje langs venstre kant av innholdet når seksjonen er åpen, som skiller det avdekkede innholdet visuelt fra labelen (`border-inline-start` på `.ix-read-more__content`, scopet til `[open]`). Fjernet den dokumenterte prefiks-ikon-varianten (story, docs-seksjon, a11y-omtale og test) — labelen er nå ren tekst.
-   3139022: Renamer `Box` til `Surface`, og ferdigstiller og dokumenterer komponenten. `Surface` er en enkel visuell flate for gruppering av innhold — bevisst enklere enn `Card` (ingen elevation eller klikk-affordanse), og bygget i sin helhet på utility-klasser med et godt React-API på toppen.

    Nytt:

    -   **Statusfarge via `data-status`.** `.ix-surface` gir nå main-flaten alene, og statusfargene (`info`/`success`/`warning`/`danger`) settes med `data-status` i HTML og `status`-prop i React — samme status-system som `Message` (`--ix-color-status-*`). Erstatter den tidligere `surfaceColor`-propen / `.ix-color-surface-*`-klassene på flaten.
    -   **`radius`-prop** på `Surface` og tilhørende `ix-radius-*`-utility-klasser (`xs`/`sm`/`md`/`lg`/`xl`/`pill`/`circle`) i `@sb1/indeks-utils`, basert på de eksisterende border-radius-tokenene.
    -   **`direction`-prop** (`row`/`column`, standard `column`) for å legge innhold ved siden av hverandre uten egen CSS.

    **Breaking:** `Box`-eksporten er fjernet fra `@sb1/indeks-react` — bruk `Surface` i stedet, og CSS-klassen `.ix-box` er erstattet av `.ix-surface`. `surfaceColor`-propen er byttet ut med `status` (`neutral`/`info`/`success`/`warning`/`danger`); `neutral` gir den nøytrale main-flaten.

-   c411121: Tabs — justert understrek-indikator og fjernet deaktivert-tilstand (basert på design-tilbakemelding).

    -   **@sb1/indeks-css**: understreken tegnes nå med inset `box-shadow` i stedet for `border-bottom`, så den ikke tar layout-plass — etiketten står helt stille når linja endrer tykkelse. Passiv er 1 px, hover og aktiv/valgt er 3 px (tydeligere enn før). Padding-kompensasjonen og disabled-stilene (`opacity`/`cursor`/`pointer-events`) er fjernet. Fokusringen tegnes nå utover fanen (system-standard) i stedet for innover og avrundet — den doble linja mot understreken på en valgt+fokusert fane er borte; tablisten reserverer vertikal plass så ringen ikke klippes.
    -   **@sb1/indeks-web**: `<ix-tab>` støtter ikke lenger `disabled`/`aria-disabled` — speiling, hopp-over ved piltast-navigasjon og aktiverings-guard er fjernet. Piltast/Home/End navigerer over alle faner med loop rundt endene.
    -   **@sb1/indeks-react**: `Tabs.Tab` har ikke lenger `disabled`-prop.

## 0.15.0

## 0.14.0

### Minor Changes

-   a73dbc2: Card: byttbart chevron-ikon på klikkbart kort.

    -   **`chevronIcon`-prop** lar deg bytte ut chevronen som viser at kortet er klikkbart.
        Chevronen er et ekte `ix-icon` (klassen `.ix-card__chevron`) med `pil-hoyre` som standard,
        i stedet for et hardkodet tegn.

-   a73dbc2: Gjør det tydelig at et `Card` er klikkbart, også på touch. Før viste `.ix-card--clickable` at kortet var klikkbart kun ved `:hover` — men hover finnes ikke på mobil, så et klikkbart kort så helt likt ut som et statisk. Nå har klikkbart kort alltid en synlig chevron som viser at det kan trykkes. Kortet er flatt (ingen skygge): `:hover` gir en bakgrunnstone, `:active` viser at kortet trykkes (viktig på touch, der `:hover` mangler), og `:focus-visible` gir en fokusring. Hover-overgangen er konsistent for alle klikkbare varianter — også `<a>` — uavhengig av global anker-styling (f.eks. en `a { transition: color }`-regel fra en CSS-reset). `prefers-reduced-motion` respekteres.

    React-wrapperen `<Card>` rendrer nå et ekte semantisk element — `<a>` ved `href`, `<button>` ved `onClick`, ellers `<div>` — i stedet for en `<div>` med `role`/`onClick`/`window.location.href`. Dette gir korrekt rolle, tastaturstøtte og fokus gratis, og fjerner den tidligere `javascript:`-XSS-risikoen.

## 0.13.0

### Minor Changes

-   3e5f688: Ny komponent: Accordion

    Accordion viser og skjuler innhold i seksjoner. Den bygger på native `<details>`/`<summary>`, så tastatur (Tab, Enter/Space) og skjermleser-semantikk (disclosure med åpen/lukket-tilstand) fungerer uten ekstra ARIA — og uten JavaScript.

    -   Ren CSS: ingen web-komponent. Seksjonene er uavhengige (flere kan stå åpne samtidig). Den myke åpne/lukke-animasjonen er en progressiv CSS-enhancement (`interpolate-size` + `::details-content`); nettlesere uten støtte hopper bare åpent/lukket, fortsatt fullt funksjonelt.
    -   React-laget er et tynt, compound-API: `Accordion` (en `<div class="ix-accordion">`) med `Accordion.Item` (→ `<details>`), `Accordion.Header` (→ `<summary>`) og `Accordion.Content`. `defaultOpen` på `Accordion.Item` speiler native `<details open>`.
    -   Fullt brukbar uten React via klassene `.ix-accordion`, `.ix-accordion__item`, `.ix-accordion__header` og `.ix-accordion__content` på native `<details>`/`<summary>`.
    -   Visuelle states (default, hover, active, focus, expanded) er definert; en chevron roterer for å vise tilstand, og animasjonen respekterer `prefers-reduced-motion`. Fokusring kun på header.
    -   Bevisst avvik fra akseptansekriteriene: header er `<summary>` framfor `<button aria-expanded aria-controls>`. Native disclosure oppfyller samme intensjon (fokuserbar knapp, Enter/Space, annonsert tilstand) uten eksplisitt aria-kobling, siden innholdet ligger inne i samme `<details>`. Dokumentert i tilgjengelighets-tabellen.

## 0.12.0

### Minor Changes

-   16d448a: Ny Grid-komponent for todimensjonal layout

    Grid er en layout-primitiv for å stable innhold i to dimensjoner. Den finnes som:

    -   Custom element: `<ix-grid cols="3" gap="md">`
    -   CSS-klasse: `.ix-grid` med modifier-klasser
    -   React-komponent: `<Grid cols={3} gap="md">`

    Støtter faste kolonner (1-12), responsiv layout (auto-fit/auto-fill), align/justify, og colspan/rowspan på barn.

## 0.11.0

### Minor Changes

-   bae9da7: Legg til InteractiveIcon — en klikkbar ikon-flate (icon button) som wrapper et `ix-icon` i et native `<button>`. Gir visuell feedback ved hover, trykk og fokus, med fargetone styrt av `status` (`default` | `info` | `success` | `warning` | `danger`). Krever `aria-label`. Tilgjengelig som CSS-klasse `.ix-interactive-icon` og React-komponent `<InteractiveIcon>`.

    I tillegg eksponerer status-fargesystemet (`@sb1/indeks-utils`) nå `--ix-color-status-fill-subtle-hover` og `--ix-color-status-fill-subtle-active`, slik at subtle-fyll kan reagere på hover/trykk per status.

## 0.10.0

### Minor Changes

-   abb20ac: Ny `data-badge`-variant på `ix-icon`

    `<ix-icon data-badge>` rendrer ikonet som en badge — en glyf på en farget sirkel.
    Selve elementet blir sirkelen, og glyfen flyttes til `::before` (to paint-lag fordi
    ett `mask-image` kun gir ett lag). Variabler for tilpasning:
    `--ix-icon-badge-background` (sirkel, default `currentColor`),
    `--ix-icon-badge-foreground` (glyf, default `--ix-color-foreground-inverse-default`),
    `--ix-icon-badge-size` (default 32px) og `--ix-icon-badge-glyph-size`
    (default `--ix-font-size-lg`). Glyfen leser `--ii-icon-url`, så badgen virker både
    navn/web-component-drevet og rent CSS-drevet. Settes `data-status` på elementet,
    bruker sirkelen statusfargen (`--ix-color-status-fill`) automatisk.

-   abb20ac: Ny komponent: Message

    Message formidler status eller resultatet av en handling (info, success, warning, danger) inline, tett på relevant innhold. Komponenten støtter valgfri tittel og lukkeknapp, og kan strekkes til full bredde av forelderen.

    -   HTML-først og CSS-drevet — fullt brukbar uten React via `.ix-message`-klassen (ingen web component).
    -   Status settes med `status`-prop / `data-status`, som kobler fargevariablene (`--ix-color-status-*`) automatisk; meldingsflaten bruker status-`surface`. Statusikon injiseres av CSS per `data-status`; farge er aldri eneste signal.
    -   Statusikonet vises som en `ix-icon`-badge (`data-badge`): en sirkel i status-`fill` med en lys glyf oppå. Sirkelfargen følger `data-status`, og glyfen settes med det semantiske navnet `name` (`info`, `hake`, `utropstegn`).
    -   Full bredde (`fullWidth` / `data-full-width`): meldingen strekker seg til full bredde av forelderen i stedet for å krympe til innholdsbredden (f.eks. i en vertikal `VStack`/`ix-stack`). Avrundede hjørner beholdes.
    -   Annonsering for skjermlesere skjer via den obligatoriske `MessageRegion`-wrapperen (se eget changeset) — det synlige elementet har ingen `role`/`aria-live`.
    -   React skjuler meldingen selv når lukkeknappen klikkes; `onClose` kalles i tillegg for ev. opprydding.
    -   Innhold (inkl. lenker via Indeks-lenken `LinkText`) skrives som children; tittelen bruker «headline xs»-typografi og samme tekstfarge som brødteksten.

### Patch Changes

-   abb20ac: Fiks lenkefarge i `.ix-link-text`

    `.ix-link-text` pekte på et udefinert token (`--ix-color-foreground-interactive-link`) og
    arvet derfor brødtekstfargen i stedet for lenkefargen. Bruker nå
    `--ix-color-foreground-link-default` (og `--ix-color-foreground-link-active` for `--active`),
    og legger til en `:hover`-regel med `--ix-color-foreground-link-hover`.

-   abb20ac: Sentrer Message-innhold vertikalt mot statusikonet

    `.ix-message` brukte `align-items: flex-start`, så en kort melding (kun tittel
    eller én linje) ble toppjustert mens det 32px høye statusikonet stakk ut under.
    Roten sentrerer nå innholdet vertikalt (`align-items: center`), mens statusikonet
    og lukkeknappen selv-justerer til toppen (`align-self: flex-start`) slik at de
    fortsatt flukter med tittelen når meldingen går over flere linjer.

## 0.9.1

### Patch Changes

-   d2ab9f9: `ix-icon` viser ikke lenger en farget boks før web-componenten laster. Masken har nå en gjennomsiktig fallback (`--ii-icon-url` ikke satt), så ikonet er usynlig til `<ix-icon>` oppgraderes og setter ikon-URL-en.

## 0.9.0

### Minor Changes

-   f0707b4: Legg til `RadioGroup` og `RadioButton` med full støtte for tilstander, orientering og a11y.

    -   `@sb1/indeks-css`: `radio-group.css` skrevet om — alle tilstander (default, hover, focus, selected, error, readOnly, disabled), vertikal/horisontal orientering, touch-mål 44×44 px, `prefers-reduced-motion`.
    -   `@sb1/indeks-web`: ny `<ix-radio-group>` web component (ARIA-lim) som setter `role="radiogroup"`, `aria-labelledby`, `aria-describedby`, `aria-live="polite"` og synkroniserer `aria-invalid`, `name`, `disabled`, `required` og `aria-required` på riktig nivå. Blokkerer tastatur-endringer i `readonly`-tilstand.
    -   `@sb1/indeks-react`: `RadioGroup` skrevet om til compound-mønster med `RadioButton`-barn. Støtter kontrollert/ukontrollert bruk, `legend`, `description`, `errorMessage`, `orientation`, `hideLegend`, `disabled`, `readOnly`, `required`. Erstatter den gamle flat-array-API-en (breaking endring i komponentens API, men ikke i typenavn).

## 0.8.0

### Minor Changes

-   8a3159e: Ny komponent - checkbox

## 0.7.0

### Minor Changes

-   2acdfbd: Button viser nå en spinner ved `loading=true`. Spinneren skalerer automatisk
    med knappens font-size og erstatter eventuelle ikoner i `children`. Ved bruk
    direkte i HTML må konsumenten selv plassere `<span class="ix-spinner" aria-hidden>`
    inni knappen og sette `disabled` + `data-loading="true"`.

## 0.6.0

### Minor Changes

-   2348f42: Legg til ix-icon komponent

## 0.5.0

### Minor Changes

-   9a41a0e: Legg til tooltip

## 0.4.0

### Minor Changes

-   8dabdba: Inline `@sb1/indeks-tokens` og `@sb1/indeks-utils` i den bygde CSS-filen
    (`dist/npm/index.css`). Konsumenter trenger nå kun å installere
    `@sb1/indeks-css` — tokens og utils er ikke lenger separate
    `dependencies`, men er bundlet inn i hoved-CSS-en.

    Dette forenkler også oppsett av VSCode-autocomplete: peker man til
    `node_modules/@sb1/indeks-css/dist/npm/index.css`, får man alle
    klassenavn og CSS-variabler i én fil.

    CDN-bygget er uendret — det beholder fortsatt `@import` mot
    `cdn.sparebank1.no/indeks/tokens/<v>/index.css` og tilsvarende for utils
    slik at nettleseren kan parallellaste og cache dem granulært.

    Bundle-størrelsen for `@sb1/indeks-css`-npm-pakken øker fra ~21 KB til
    ~130 KB fordi tokens (~37 KB) og utils (~72 KB) nå inngår. Brotli-
    komprimert leveranse i produksjon tar seg av størrelsen.

## 0.3.1

### Patch Changes

-   Updated dependencies [bc00000]
    -   @sb1/indeks-tokens@0.5.1
    -   @sb1/indeks-utils@0.2.1

## 0.3.0

### Minor Changes

-   31fea2e: Legg til TextArea og oppdater TextField

    Gå mer bort fra BEM der det ikke trengs.
    Implementer IxField som wrapper inputkomponentene

### Patch Changes

-   Updated dependencies [31fea2e]
    -   @sb1/indeks-tokens@0.5.0
    -   @sb1/indeks-utils@0.2.0

## 0.2.21

## 0.2.20

### Patch Changes

-   Updated dependencies [090d027]
    -   @sb1/indeks-tokens@0.4.18
    -   @sb1/indeks-utils@0.1.22

## 0.2.19

### Patch Changes

-   Updated dependencies [52b0118]
    -   @sb1/indeks-tokens@0.4.17
    -   @sb1/indeks-utils@0.1.21

## 0.2.18

### Patch Changes

-   Updated dependencies [88af357]
    -   @sb1/indeks-tokens@0.4.16
    -   @sb1/indeks-utils@0.1.20

## 0.2.17

### Patch Changes

-   Updated dependencies [954ac6e]
    -   @sb1/indeks-tokens@0.4.15
    -   @sb1/indeks-utils@0.1.19

## 0.2.16

### Patch Changes

-   Updated dependencies [5b6e379]
    -   @sb1/indeks-tokens@0.4.14
    -   @sb1/indeks-utils@0.1.18

## 0.2.15

### Patch Changes

-   Updated dependencies [59fa1cc]
    -   @sb1/indeks-tokens@0.4.13
    -   @sb1/indeks-utils@0.1.17

## 0.2.14

### Patch Changes

-   Updated dependencies [c4da976]
    -   @sb1/indeks-tokens@0.4.12
    -   @sb1/indeks-utils@0.1.16

## 0.2.13

### Patch Changes

-   Updated dependencies [f869f4e]
    -   @sb1/indeks-tokens@0.4.11
    -   @sb1/indeks-utils@0.1.15

## 0.2.12

### Patch Changes

-   Updated dependencies [aaab805]
    -   @sb1/indeks-tokens@0.4.10
    -   @sb1/indeks-utils@0.1.14

## 0.2.11

### Patch Changes

-   Updated dependencies [f695cb3]
    -   @sb1/indeks-tokens@0.4.9
    -   @sb1/indeks-utils@0.1.13

## 0.2.10

### Patch Changes

-   Updated dependencies [93b4c27]
    -   @sb1/indeks-tokens@0.4.8
    -   @sb1/indeks-utils@0.1.12

## 0.2.9

### Patch Changes

-   Updated dependencies [b5e9699]
    -   @sb1/indeks-tokens@0.4.7
    -   @sb1/indeks-utils@0.1.11

## 0.2.8

### Patch Changes

-   Updated dependencies [52af259]
    -   @sb1/indeks-tokens@0.4.6
    -   @sb1/indeks-utils@0.1.10

## 0.2.7

### Patch Changes

-   eef074e: trigge bygg

## 0.2.6

### Patch Changes

-   880bf55: trigger build

## 0.2.5

### Patch Changes

-   Updated dependencies [455a8ad]
    -   @sb1/indeks-tokens@0.4.5
    -   @sb1/indeks-utils@0.1.9

## 0.2.4

### Patch Changes

-   Updated dependencies [9270342]
    -   @sb1/indeks-tokens@0.4.4
    -   @sb1/indeks-utils@0.1.8

## 0.2.3

### Patch Changes

-   Updated dependencies [fa9392c]
    -   @sb1/indeks-tokens@0.4.3
    -   @sb1/indeks-utils@0.1.7

## 0.2.2

### Patch Changes

-   Updated dependencies [b4570a0]
    -   @sb1/indeks-tokens@0.4.2
    -   @sb1/indeks-utils@0.1.6

## 0.2.1

### Patch Changes

-   Updated dependencies [9fce105]
    -   @sb1/indeks-tokens@0.4.1
    -   @sb1/indeks-utils@0.1.5

## 0.2.0

### Patch Changes

-   Updated dependencies [77fdff6]
-   Updated dependencies [a24b3f8]
-   Updated dependencies [3a4b45d]
    -   @sb1/indeks-tokens@0.4.0
    -   @sb1/indeks-utils@0.1.4

## 0.1.3

### Patch Changes

-   Updated dependencies [01a700c]
    -   @sb1/indeks-tokens@0.3.0
    -   @sb1/indeks-utils@0.1.3

## 0.1.2

### Patch Changes

-   Updated dependencies [288ea64]
    -   @sb1/indeks-tokens@0.2.0
    -   @sb1/indeks-utils@0.1.2

## 0.1.1

### Patch Changes

-   Updated dependencies [0c13f36]
    -   @sb1/indeks-tokens@0.1.1
    -   @sb1/indeks-utils@0.1.1

## 0.1.0

### Minor Changes

-   4ee4990: Trigge release riktig

### Patch Changes

-   Updated dependencies [4ee4990]
    -   @sb1/indeks-tokens@0.1.0
    -   @sb1/indeks-utils@0.1.0
