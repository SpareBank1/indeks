# @sb1/indeks-react

## 0.30.0

### Patch Changes

- 49cbde9: Typene for `ix-*`-elementene følger nå med pakka. Før lå de i en fil som ikke kom med i bygget, så `tsc` feilet med React 19 uten `skipLibCheck` (`Type '"ix-icon"' does not satisfy the constraint 'ElementType'`). Typen `IndeksIntrinsicElements` er eksportert, og `ix-calendar` er med. Typesjekken virker med både React 18 og 19.
- fe38206: `ref` virker nå i React 18 på Form, ProgressBar, Table.Row, Table.Cell og Table.HeaderCell.
- abaf039: `ref` virker nå i React 18 på Icon, Divider og ListElement.
- 61b1502: README-en anbefaler nå å legge `sync-cdn --check` i `build`, ikke i `prebuild`. Med `ignore-scripts` hopper npm over `prebuild`, og Yarn Berry kjører den ikke, så sjekken stoppet aldri bygget. Har du `prebuild` i dag, flytt sjekken inn i `build`:
  
  ```json
  "build": "indeks-react sync-cdn --check && vite build"
  ```
- Updated dependencies [92e90f8]
  - @sb1/indeks-locale@0.1.1

## 0.29.0

### Minor Changes

- 36a2481: Accordion, alle delene av den, og ReadMore tar imot standard HTML-attributter som `id`, `lang`, `data-*` og `aria-*` og setter dem på elementet de rendrer.
- 039e92f: **Breaking:** `ariaLabel` er fjernet fra Checkbox, TextField, TextArea, Select, ToggleSwitch, Combobox, DateField og Table. Bruk det vanlige attributtet `aria-label`, som komponenten setter på feltet eller tabellen.
- 5354019: Combobox har innebygde tekster på bokmål, nynorsk og engelsk, valgt fra nærmeste `lang`. `noHitsText` er ikke lenger påkrevd, og `data-no-hits-text`, `data-remove-chip-label`, `data-chips-label`, `data-arrow-hint-text`, `data-results-text` og `toggleLabel` overstyrer standardteksten. Antall treff leses nå alltid opp for skjermleser, også uten `data-results-text`. Dev-advarslene for manglende tekster er fjernet.
- 41ff312: DateField åpner `<ix-calendar>` i en popup når brukeren har mus eller styreflate og vinduet er minst 768 px bredt. På touch, i smale vinduer og ved 400 % zoom brukes nettleserens egen velger som før.
  
  - `data-picker` (React: `picker`) velger kalender: `auto` (standard), `calendar` eller `native`. Vil du beholde nettleserens velger overalt, sett `native`.
  - `data-disabled-dates` (React: `disabledDates`) sperrer enkeltdatoer i kalenderen. Nettleserens velger kjenner dem ikke, så valider dem også.
  - Kalenderknappen og popupen har innebygde navn på bokmål, nynorsk og engelsk. `openLabel` er ikke lenger påkrevd, og `dialogLabel` (HTML: `data-dialog-label`) er ny.
- 500ec63: Field: info-knappen (med labelteksten i navnet) og tegntelleren har innebygde tekster på bokmål, nynorsk og engelsk, valgt fra `lang`. `tooltip-label` / `tooltipLabel` er nå valgfri og overstyrer standardteksten.
- 705ff87: Modal, Popover, DropdownMenu (og `DropdownMenu.Sub`) og MessageRegion tar imot standard HTML-attributter som `id`, `lang`, `data-*` og `aria-*` og setter dem på elementet de rendrer.
- 5bd5fef: Pagination har innebygde tekster på bokmål, nynorsk og engelsk, valgt ut fra nærmeste `lang`. `previousLabel`, `nextLabel` og `pageLabel` er nå valgfrie og overstyrer de innebygde tekstene.
  
  **Breaking:** `ariaLabel` er fjernet. Bruk det vanlige attributtet `aria-label`. Pagination sender også HTML-attributter som `id`, `lang` og `data-*` videre til `<nav>`.
  
  `createTexts`, `useLocale`, `LocaleProvider`, `resolveLocale`, `normalizeLocale` og `intlLocale` eksporteres nå fra `@sb1/indeks-react`, så appens egne tekster kan følge samme språk uten at du installerer `@sb1/indeks-locale` selv.
- 2c3f445: **Breaking:** PhoneNumberField viser én feilmelding om gangen, under begge feltene. Har både `countryErrorMessage` og `errorMessage` innhold, vises bare feilen for landkoden, og bare landvelgeren markeres som ugyldig. Meldingene sto før under hvert sitt felt, og den for landkoden fikk bare plass til et par ord per linje i den smale kolonnen. Propene er de samme, men meldingen ligger nå i gruppens `[data-field="error"]`, ikke i de indre feltene. Bruker du HTML, flytter du feilmeldingen dit.
  
  I HTML angir `data-error-field="country"` eller `"number"` på `<ix-phone-number-field>` hvilket felt gruppefeilen gjelder. Det feltet får `aria-invalid="true"` og meldingen i `aria-describedby`.
- 80711cc: PhoneNumberField: landnavnene følger `lang`, på bokmål, nynorsk og engelsk. **Breaking:** `data-locale` er fjernet. Sett `lang` på komponenten eller et element rundt. I React er `locale`-propen fjernet (og typen `CountryLocale`), sett `lang` på komponenten.
- 470197c: Apper får nå bare med seg komponentene de importerer. Før fulgte rundt 80 % av biblioteket med selv om appen bare brukte `Button`. Pakken bygges nå med én fil per modul og har `"sideEffects": false`. Importene er de samme som før.
- 6082f8a: Button, Spinner, RemovableChip og Card har innebygde tekster på bokmål, nynorsk og engelsk, valgt fra nærmeste `lang`. `loadingLabel`, `removeLabel` og `externalLabel` er valgfrie overstyringer. Spinner tar nå imot `ref`.
  
  **Breaking:** RemovableChip har nå komma i navnet: «Sparing, fjern» i stedet for «Sparing fjern», også når du sender inn `removeLabel`. Tester som finner chipen på navn, må oppdateres.
- 0d1606c: `Table.Header`, `Table.Body`, `Table.Empty`, `Table.Toolbar`, `Row.Leading`, `Icon` og `ListElement` sender standard HTML-attributter videre til elementet de rendrer.
  
  **Breaking:** `ariaLabel` er fjernet fra Icon. Bruk det vanlige attributtet `aria-label`.
- 152ce79: Table har innebygde tekster for sortering og loading på bokmål, nynorsk og engelsk, valgt fra `lang`. `sort-ascending-label`, `sort-descending-label`, `sort-none-label` og `loading-label` (`sortLabels` og `loadingLabel` i React) er valgfrie overstyringer. Dev-advarslene om manglende tekster er fjernet.
- 40031db: Tabs og delene av den tar imot standard HTML-attributter som `id`, `lang`, `data-*` og `aria-*` og setter dem på elementet de rendrer.
  
  **Breaking:** `ariaLabel` er fjernet fra `Tabs.List` og `Tabs.Tab`. Bruk det vanlige attributtet `aria-label`.
- b97bb72: TextField kan høyrejustere teksten i feltet, for eksempel et beløp med `suffix="kr"`, eller kroner og øre i hvert sitt felt. I React setter du `align="end"`, og i HTML `data-align="end"` på `.ix-text-field`.
- 4c0e9c9: Ny komponent: ToggleSwitch slår en innstilling av eller på med en gang. I HTML er det `.ix-toggle-switch` med `<input type="checkbox" role="switch">` og en label. I React er det `<ToggleSwitch>`. Labelen kan stå til venstre eller høyre, eller være skjult med `aria-label`, og hjelpetekst støttes.

### Patch Changes

- c81fdfd: Combobox: når `value` endres i kontrollert modus, oppdateres nå feltet, chipene og verdien skjemaet sender. Før ble bare alternativene i lista markert, så feltet viste det forrige valget og skjemaet sendte den gamle verdien. Et søk som står i feltet, nullstilles også.
- ad91c82: `ref` virker nå i React 18 på Grid, Grid.Item, HStack, VStack og Surface.
- 0ef581d: `types` i `package.json` peker nå på `dist/main.d.ts`, der typefila faktisk ligger. Før pekte den på `dist/lib/main.d.ts`, som ikke finnes, og TypeScript fant typene bare fordi den falt tilbake til fila ved siden av `dist/main.js`.
- 5878ca5: `sync-indeks` sier fra når nyeste versjon er publisert den siste uka: har organisasjonen karantene på nye versjoner, feiler installasjonen til den er over.
- 66bbaaa: `ref` virker nå i React 18 på Heading, Text og LinkText.
- Updated dependencies [5bd5fef]
  - @sb1/indeks-locale@0.1.0

## 0.28.0

### Minor Changes

- ce79987: ListCard: ny komponent som samler rader (Row) i et kort, med valgfri header med tittel og tekst til høyre. Tittelen er `h3` som standard og gir lista navn.
- ef23c9f: Table: ny komponent for strukturerte data i rader og kolonner, med variantene Basic, Single select, Multi select og Expandable, og sortering per kolonne. Tabellen kan ha tittel, toolbar med søk, filtre og handlinger, footer og paginering, og har tilstander for loading, skeleton og ingen treff. `data-sticky` fester første kolonne eller handlingskolonnen ved vannrett rulling, og `data-density` gir compact eller comfortable.
  
  Web componenten `<ix-table>` eier atferden: sorteringssyklusen med `aria-sort`, utvalget med velg alle og indeterminate, telling og opplesning av utvalget, klikk på raden, ekspandering, justering per kolonne og rulleområdet. Utvalget gjelder på tvers av filtre og sider og kan settes med `setSelection()` og `clearSelection()`. I HTML sorterer den radene selv og sender `sort-change`. Med `data-sort-controlled` sender den `sort-request`, og den som eier radene sorterer. Endringen leses opp med tekster konsumenten sender inn (`sortLabels` i React, `sort-*-label` i HTML). Den sender også `selection-change` og `expand-change`. Mens en DropdownMenu i en celle er åpen, har cellen og rulleområdet `data-menu-open`, så menyen ikke havner under faste celler eller innhold lenger ned på siden.
  
  **Breaking:** React-komponenten `Table` erstatter placeholderen med samme navn. `size`-propen og det hardkodede innholdet er borte, og tabellen bygges nå med `Table.Header`, `Table.HeaderCell`, `Table.Body`, `Table.Row` og `Table.Cell`. I CSS er `.ix-table__row`, `.ix-table__cell` og `.ix-table[data-size]` fjernet, og `.ix-table` står nå på wrapperen rundt tabellen, ikke på `<table>`. Markup fra placeholderen må skrives om etter eksemplene i docs.
  
  Radio: ny frittstående `.ix-radio` for radioer utenfor `ix-radio-group`. Radiogruppen bruker samme indikator, uten endringer i utseende eller markup.
  
  Icon: ikoner vises nå i forced-colors (høykontrast) og får systemfargen til teksten rundt seg, også i lenker og deaktiverte knapper. De var en maske over bakgrunnsfargen, og den byttes til Canvas, så ikonene ble usynlige.

### Patch Changes

- 131c187: Modal: Escape og klikk utenfor lukker nå via `cancel`-hendelsen. En `setOpen(true)` rett etter Escape eller klikk utenfor holder modalen åpen, og i ren HTML kan `preventDefault()` på `cancel` stoppe lukking ved klikk utenfor. I kontrollert modus lukkes modalen først når `open` settes til `false`. Nestede modaler: `cancel` og `close` fra en indre modal varsler ikke lenger den ytre.

## 0.27.0

### Minor Changes

- d7c401b: Ny Row-komponent for informasjon, navigasjon og handlinger i lister. Raden har Leading, Content (tittel, subtitle og description), Trailing og navigasjonsikon, og alle unntatt tittelen kan utelates. Er raden for trang, legger Trailing seg under innholdet.
  
  Hele raden kan være én lenke eller knapp (`href` eller `onClick` i React, `.ix-row__action` i HTML), eller være passiv med én kontroll i `trailingControl` (`.ix-row__control`). React-typene hindrer at de to kombineres. Router-lenker settes med `linkAs` og `linkProps`, og `titleId` lar en kontroll vise til raden med `aria-describedby`. `Row.Leading` gir ikon, ikon på flate med valgfritt badge-ikon, illustrasjon eller bilde, og `Row.TrailingLabel` gir verdi med subtitle eller Tag.

## 0.26.0

### Minor Changes

- 389f6ec: Skjemafelt, Chip, DropdownMenu, hover på Tabs og nøytral statuskant (Tag) bruker nå `--ix-color-border-main-emphasis`. Accordion, Card, Modal, Popover, Surface, Table, Divider, ReadMore og den passive understreken i Tabs beholder `default` og får lysere kant.
  
  Nye utility-klasser `.ix-border-emphasis` (og `-top`/`-right`/`-bottom`/`-left`), custom property `--ix-border-emphasis` og `border="emphasis"` på Surface.
- 0c9716a: Ny Card-komponent som erstatter den tidligere plassholderen. Card presenterer innhold og navigasjon i én klikkbar flate: hele kortet er én lenke (tittelen), og et navigasjonsikon viser intern (`arrow_forward`) eller ekstern (`open_in_new`) navigasjon.
  
  - Varianter: `small` (med `appearance="default"` eller `"dashed"` og valgfri leading — ikon, ikon med bakgrunn eller illustrasjon), `large-vertical` og `large-horizontal` (med media, beskrivelse og tag).
  - Ren HTML: `<div class="ix-card" data-variant="…">` med `.ix-card__link` inni `.ix-card__title`.
  - React: `<Card href title subtitle variant … />`. Ved `external` er `externalLabel` påkrevd (skjult tekst, f.eks. «(åpnes i ny fane)»). Med `linkAs` brukes routerens lenke i stedet for `<a>` (f.eks. `<Card linkAs={Link} linkProps={{ to: '/konto' }} … />`), så navigasjonen skjer uten full sidelasting. `linkProps` er påkrevd når lenkekomponenten har påkrevde props, som `to` i React Router.
  
  Den gamle Card-komponenten er fjernet. `children`, `chevronIcon`, `openInNewTab`, spacing-props og `Card.Action` finnes ikke lenger, og `href` og `title` er nå påkrevd. CSS-klassene `.ix-card--clickable` og `.ix-card__chevron` er fjernet. Bruk `Surface` (`<Surface border="default" radius="md">` / `.ix-surface`) der Card ble brukt som ren innholdsflate uten lenke.
- 11a12f1: Divider rendres nå som `<hr>` og har fått varianten Emphasis (`variant="emphasis"` i React, `data-variant="emphasis"` i HTML) for et tydeligere skille. `.ix-divider` tegner streken med `border-top` og nullstiller resten av kanten, så den gir én strek også på `<hr>`.
  
  Migrering: Divider tar ikke lenger barn, og `size` er fjernet fordi den ikke gjorde noe. Bruker du `<Divider>` med innhold, flytt innholdet ut. Trenger du et annet element enn `<hr>`, bruk `as`. Elementet får da `role="separator"`.
- 250261e: Én hook per del og ingen `:where()` i accordion, read-more og tabs (ADR-DS-009).
  
  Breaking: Accordion styler `<details>` og `<summary>` direkte, og innholdet må ha `ix-accordion__content`. Tabs styler `<ix-tab-list>`, `<ix-tab>` og `<ix-tab-panel>` inni `.ix-tabs`. `ix-accordion__item`, `ix-accordion__header`, `ix-tabs__list`, `ix-tabs__tab` og `ix-tabs__panel` styles ikke lenger, og React setter dem ikke.
- 140b0cb: Én hook per del og ingen `:where()` i checkbox, checkbox-group, chip og modal (ADR-DS-009).
  
  Breaking: `ix-checkbox--disabled` er fjernet. Bruk `disabled` på inputen. `ix-checkbox__input` og `ix-checkbox__label` styles ikke lenger, men gjør ingen skade i markupen.
- 87323f8: De siste BEM-modifierne i Table, LinkText og Text er byttet ut med dataattributter (ADR-DS-009). React-komponentene setter dem selv.
  
  Breaking for håndskrevet HTML:
  
  | Før | Etter |
  |---|---|
  | `ix-table--sm`, `ix-table--lg` | `data-size="sm"`, `data-size="lg"` på `.ix-table` |
  | `ix-link-text--active` | `data-active` på `.ix-link-text` |
  | `ix-link-text--no-underline` | `data-no-underline` på `.ix-link-text` |
  | `ix-text--long` | `data-long` på `.ix-text` |
  
  `:where()` er også fjernet fra `text.css`, så `.ix-text` vinner over vertens `p {}`.
- 04e6c71: ValidationMessage har fått en suksessvariant: `data-status="success"` i HTML og `status="success"` i React gir grønn tekst og en sirkel med hake. `<ix-field>`, `<ix-checkbox-group>`, `<ix-radio-group>` og `<ix-phone-number-field>` setter ikke `aria-invalid` for en suksessmelding, og `<ix-phone-number-field>` setter heller ikke `data-state="error"`.
  
  Feilmeldingen i `<ix-phone-number-field>` har nå samme avstand mellom ikon og tekst som i de andre skjemafeltene (`xs` i stedet for `2xs`).

### Patch Changes

- dc9139a: Modal: lukkes nå før den fjernes, så du kan rendre den betinget (`{valgt && <Modal open …>}`) uten egen `useEffect`. Fokus går tilbake til triggeren, og scroll-låsen slippes.
- cbe7a83: Én hook per del og ingen `:where()` i skjemafeltene (ADR-DS-009): field, label, form, validation-message, text-field, text-area, select og phone-number-field.
  
  Breaking: `ix-text-field__input`, `ix-text-area__textarea`, `ix-field--disabled` og `ix-field--readonly` er fjernet. Bruk `.ix-text-field > input`, `.ix-text-area > textarea` og `data-disabled`/`data-readonly` på `ix-field`. Klassene gjør ingen skade om de står igjen i markupen.

## 0.25.0

### Minor Changes

- a193f07: `VStack` og `HStack` (og `<ix-stack>`) støtter nå `align="stretch"`, slik at barn strekker seg til full bredde/høyde. Nyttig for skjemafelt som `Select` som skal fylle containeren sin.

### Patch Changes

- a9b06b0: `Icon` har fått JSDoc på `ariaLabel` og `aria-hidden`: med `ariaLabel` setter ikonet selv `role="img"`, uten blir det `aria-hidden`.

## 0.24.0

No changes in this release.

## 0.23.0

### Minor Changes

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

### Patch Changes

- 9eff1d6: `indeks-react sync-cdn --check` fanger nå npm-versjonsavvik i css/web, ikke bare i CDN-URL-er
  
  Versjonen til `@sb1/indeks-css` og `@sb1/indeks-web` «bor» i tre steder: installert `@sb1/indeks-react`, CDN-URL-ene i kildekoden, og den faktiske versjonen i `node_modules/<pkg>` hvis pakken også er npm-installert. `--check` sammenlignet tidligere kun de to første — hvis alle CDN-URL-er allerede pekte på riktig versjon (fordi noen hadde limt dem inn riktig manuelt), meldte kommandoen «alt OK» selv om den npm-installerte web- eller css-pakken sto på en helt annen versjon. I CI ga det et falskt grønt lys.
  
  `--check` sjekker nå også npm-installert versjon og feiler (exit 1) hvis den avviker fra installert `@sb1/indeks-react`, uansett om CDN-URL-ene i seg selv matcher. Er pakken bare deklarert i `package.json` uten å være faktisk installert, er det ikke noe konkret versjonstall å sammenligne mot — det telles ikke som avvik.
  
  Oppslaget følger nå samme oppgang som Node sin egen modulresolusjon, slik at npm/yarn/pnpm-hoisting til et workspace-rot lenger opp enn `--root` ikke lenger skjuler et reelt avvik. Feilmeldingen forklarer hvor pakken ble funnet når det ikke var i `--root` selv, f.eks. `web: npm 0.1.0 installert (funnet i ../../node_modules), forventet 0.4.0 ✗`. Nytt flagg `--node-modules-root <path>` er en unntaksventil for oppsett der selv den oppgangen ikke finner pakken. Npm-avviksrapporten er også tydeligere merket (`FEIL: ...`), så den ikke kan mistolkes som en fortsettelse av en «alt matcher»-linje.
- b262fba: Fikser chevron-ikonet i Select som hadde feil farge i dark mode. Ikonet bruker nå CSS mask i stedet for background-image, slik at fargen følger `currentColor` og oppdateres korrekt ved bytte av fargemodus.
  
  **HTML-brukere:** Select må nå wrappes i `<div class="ix-select-wrapper">` for at chevron-ikonet skal vises.
- efef69c: Fikser manglende prop/rest-videresending i flere skjemakomponenter.
  
  - **Checkbox:** `className` forsvant stille når komponenten rendres uten field-wrapper (ingen `description`/`errorMessage`/`tooltip`). Legges nå på `.ix-checkbox`-wrapperen i det tilfellet.
  - **Combobox, DateField, PhoneNumberField:** hadde ingen rest-props-spredning i det hele tatt — vilkårlige native/aria/data-attributter (f.eks. `data-testid`, ekstra `aria-*`) forsvant. Spres nå på host-elementet (`<ix-combobox>`, `<ix-date-field>`, `<ix-phone-number-field>`), som eier ARIA/tastatur/state for disse web component-baserte feltene.
  - **Field:** typen tillot ikke ekstra HTML-attributter selv om implementasjonen allerede videresendte dem i praksis. `FieldProps` utvider nå riktig type slik at TypeScript ikke lenger avviser gyldige rest-props.
  
  Dokumentasjonen for Checkbox, Combobox, DateField og PhoneNumberField er oppdatert til å beskrive den faktiske (nå rettede) oppførselen.

## 0.22.1

### Patch Changes

- d1af84a: Button beholder nå bredden i loading state — viser kun spinner, ikke loadingLabel-tekst
- 8683dd6: Button setter ikke lenger `type="button"` når den rendres som lenke
  
  `<Button as="a">` sendte `type="button"` videre til `<a>`-elementet. Attributtet er ikke gyldig på et anker, så markupen ble flagget av HTML-validatorer, og det kunne ikke fjernes fra utsiden: `type={undefined}` traff default-verdien i komponenten og attributtet kom likevel med.
  
  `type` settes nå bare når komponenten faktisk rendrer et `<button>`. Samme mønster som `Chip` allerede bruker.
  
  Ingen funksjonell endring: en `<button>` får fortsatt `type="button"` som før, og nettlesere ignorerte allerede det ugyldige attributtet på anker — rollen var `link` hele veien.

## 0.22.0

### Minor Changes

- 36b63ea: Chip: feiltilstand og skrivebeskyttet for alle fire chip-varianter
  
  Etter design-spec. Skrevet én gang i `chip.css` og gjelder derfor button chip, removable chip, radio chip og checkbox chip likt.
  
  - **Feil, uvalgt**: rød kant (`border-danger-default`) på gjennomsiktig flate, så chipen har ikke eget fyll i feiltilstand. Den visuelle 2px-kanten lages med 1px `border-color` + `inset box-shadow`, samme oppskrift som TextField, TextArea, Select og Checkbox, slik at kanten ikke reflower chip-raden når validering slår inn. Hover og active svarer fortsatt med `fill-interactive-hover`/`-active`. Removable chip er unntaket: den er alltid i valgt tilstand og beholder det mørkerøde fyllet.
  - **Feil, valgt**: `fill-danger-default` med `foreground-inverse-default` på tekst og indikator. Kanten kollapses til fyllfargen. Hover og active bruker `-hover`/`-active`-variantene.
  - **Skrivebeskyttet**: `fill-interactive-read-only`, `border-main-default` og `foreground-main-read-only` — samme grå flate for valgt og uvalgt. Nedtonet fyll, ikke `opacity`. På en uvalgt chip står radioringen og checkbox-boksen uten eget fyll, så den grå flaten går helt inn til kanten av indikatoren. Ringen får da lavere kontrast enn før mot flaten den ligger på; det er ført opp som issue i tilgjengelighetstabellen, med henvisning til unntaket for inaktive komponenter i SC 1.4.11.
  
  Tilstanden kan komme fra chipen selv, fra gruppen (`ix-radio-group`/`ix-checkbox-group` med `data-variant="chip"`) eller fra en multiselect-combobox i feil/skrivebeskyttet tilstand — chipene arver feltets `data-state` uten at du setter noe på dem.
  
  `Chip` og `RemovableChip` får to nye props: `error` og `readOnly`. `readOnly` setter `aria-disabled` og kortslutter `onClick`/`onRemove`, siden en `<button>` ikke har native read-only.
  
  Kjent avvik dokumentert som issue i tilgjengelighetstabellen: `--ix-color-border-danger-default` gir ca. 2,5:1 mot hvitt, under 3:1 i SC 1.4.11. Tokenet er hus-standard for feilkant i fem komponenter og gjennomgås samlet.
- 785c7b9: Fjern «uten pil»-varianten av Popover — pilmarkøren vises nå alltid
  
  **Breaking:** `arrow`-propen er fjernet fra `Popover` i `@sb1/indeks-react`, og attributtet `data-arrow="false"` på `<ix-popover>` har ingen effekt lenger. Fjern `arrow={false}` / `data-arrow="false"` fra kallene dine — popoveren får pil. Pilen er selve koblingen til trigger-elementet, og vi holder oss til én variant for konsistens.
- f8d0fcf: `Message`, `RadioGroup` og `CheckboxGroup` sender nå øvrige HTML-attributter videre til rot-elementet, slik `Card`, `Button`, `Tag` og `Chip` alltid har gjort. Det gir `id`, `tabIndex`, `role`, `aria-*`, `data-*` og øvrige event-handlere, som er det en feiloppsummering trenger for å kunne peke på og flytte fokus til et felt eller en gruppe. `Message` har i tillegg fått `announce={false}` for å slå av opplesningen i live-regionen når noe annet — typisk en fokusflytting — allerede får meldingen lest opp. To attributter kommer bevisst ikke gjennom på gruppene: `aria-describedby` eies av web-komponenten (bruk `description`), og attributtene som utledes av props (`data-state`, `disabled`, `readonly`, `required`) kan ikke overstyres
- 7d253af: Legg til flere størrelser for InteractiveIcon: xs (24px), sm (26px), md (36px), lg (48px)
- f9f462c: Nøytral status-fyll går fra brand-blå til grå, og `default` er fjernet som statusverdi.
  
  **Nøytralt fyll er nå grått.** `--ix-color-status-fill*` i nøytral-gruppen hentes fra `neutral`-tieren i stedet for `main`-tieren, som er brand-blå. Det gjør en nøytral flate faktisk nøytral — mest synlig i Tag, der `neutral` er standardverdien. `--ix-color-status-surface*` og `--ix-color-status-border` er uendret; de peker fortsatt på `main`-tieren, som allerede er nøytral i verdi (hvit flate, grå kantlinje), og det finnes ingen `surface-neutral-*`/`border-neutral-*` å bytte til.
  
  Endringen er WCAG-nøytral: nøytral Tag går fra 5.09:1 til 5.05:1 for emphasis-tekst og fra 13.14:1 til 13.18:1 for subtle-tekst, godt innenfor 1.4.3 (4.5:1). Emphasis-flaten holder 5.32:1 mot hvit side (1.4.11, 3:1).
  
  **Breaking: `default` er borte som statusverdi.** `neutral` er nå det eneste navnet på nøytral status.
  
  - `[data-status="default"]` gir ikke lenger noen `--ix-color-status-*`-verdier. Bytt til `data-status="neutral"`, eller fjern attributtet helt — elementer uten `data-status` faller fortsatt tilbake på de nøytrale verdiene via `:root`.
  - `InteractiveIconStatus` er nå `'neutral' | 'info' | 'success' | 'warning' | 'danger'`. `status="default"` blir en typefeil; bruk `status="neutral"`.
  - `InteractiveIcon` har ingen standardverdi for `status` lenger. Utelater du propen, arver ikonet status fra nærmeste `data-status`-forelder og er nøytralt uten en slik forelder — akkurat som før, siden `status="default"` også utelot attributtet. Ny mulighet: `status="neutral"` setter `data-status="neutral"` eksplisitt og bryter arven, slik at ikonet kan holdes nøytralt inne i en farget kontekst.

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

## 0.19.0

### Minor Changes

-   ef4f6e2: Ny DropdownMenu-komponent for handlingsmenyer og navigasjon. Komponenten følger APG Menu Button-mønsteret med full tastaturstøtte (piltaster, Home/End, Escape, typeahead), submenyer, og automatisk ARIA-oppsett. CSS-laget definerer `.ix-dropdown__menu`, `.ix-dropdown__item`, `.ix-dropdown__divider` og `.ix-dropdown__group`. Web component `<ix-dropdown>` håndterer åpne/lukke, posisjonering og fokusstyring. React-wrapperen `<DropdownMenu>` eksponerer `<DropdownMenu.Trigger>`, `<DropdownMenu.Menu>`, `<DropdownMenu.Item>`, `<DropdownMenu.Divider>` og `<DropdownMenu.Group>`.

## 0.18.1

## 0.18.0

### Minor Changes

-   e42af9e: `CheckboxGroup` fungerer nå med React Hook Form `register()`, ikke bare `<Controller>`.

    CheckboxGroup rendrer ekte native `<input type="checkbox">` (alle med samme `name`), så `register`-objektet (`ref`/`onChange`/`onBlur`) rutes rett ned på hver input — akkurat slik `register()` er bygget for checkbox-grupper. RHF akkumulerer refene, eier `checked` via dem, og samler de avmerkede verdiene til et `string[]` ved å lese `checked`+`value` fra alle inputs som deler `name` (og skriver `defaultValues` inn ved mount, så du trenger ingen egen `defaultValue` i register-modus). Spre `{...register('felt')}` rett på `<CheckboxGroup>`. Etter dette er hele form-settet på `register()`; ingen komponent krever `<Controller>`.

    **Breaking (React):** `onChange` er nå event-basert (`ChangeEventHandler<HTMLInputElement>`) — den får det native change-eventet (toggl-verdien i `event.target.value`, av/på i `event.target.checked`) i stedet for å kalles med hele det oppdaterte `string[]`-arrayet. En ny `onBlur`-prop videresendes til hver input (RHF touched-state), og komponenten er nå `forwardRef` som ruter `ref` ned på inputene.

    -   Med `register()` eller `<Controller>` spres/bindes koblingen rett på — RHF bygger `string[]` selv.
    -   Bygde du selv arrayet i kontrollert modus, bytt `onChange={(values) => setVals(values)}` til `onChange={(e) => setVals((prev) => e.target.checked ? [...prev, e.target.value] : prev.filter((v) => v !== e.target.value))}`.

-   e42af9e: Nye eksporter for kontrollert `CheckboxGroup` uten React Hook Form: `toggleValue` og `useCheckboxGroup`.

    -   `toggleValue(prev, event)` — ren funksjon som legger til eller fjerner `event.target.value` i et `string[]` basert på `event.target.checked`. Brukes internt av `CheckboxGroup` som eneste kilde til sannhet, og kan brukes direkte i egne event-handlere.
    -   `useCheckboxGroup(initial?)` — hook som returnerer `{ value, setValue, onChange }` klart til å spres på `<CheckboxGroup>` i kontrollert modus. Dekker use-caset «skjul/vis seksjoner basert på hvilke checkboxer som er valgt» uten RHF.

    Med RHF er `watch('felt')` fortsatt den idiomatiske veien til skjul/vis — hooken er for kontrollert bruk _uten_ RHF.

-   bb77cc9: Ny intern `cn`-util erstatter den eksterne `clsx`-avhengigheten. `cn` bor i `@sb1/indeks-web` (`lib/utils/cn.ts`), re-eksporteres fra pakken og eksponeres på `globalThis.cn` slik at den er tilgjengelig i web components og for andre konsumenter — også uten import når indeks-web er lastet. `@sb1/indeks-react` får en bevisst duplisert kopi (React runtime-importerer ikke web) som holdes i synk via `cn.sync.test.ts`, re-eksporterer `cn` fra sitt public API, og har fjernet `clsx` som avhengighet. `ProgressBarState` er nå eksportert fra web og synk-testet mot React-kopien.
-   e42af9e: Combobox fungerer nå med React Hook Form `register()`, ikke bare `<Controller>` — og form-innsending blir mer robust for alle rammeverk.

    -   **indeks-web:** `ix-combobox` fyrer nå et native `change`-event på det skjulte, navngitte `<select>`-feltet (i tillegg til host-eventet), slik at lyttere på form-elementet (ren HTML, Vue, Angular, RHF `register`) hører verdiendringer. `focus()` på elementet delegerer nå til det synlige søkefeltet, så «fokusér første felt med feil» fungerer.
    -   **indeks-react:** `Combobox` sin `onChange` sender nå et syntetisk change-event på RHF-form (`{ target: { name, value } }`) i stedet for å kalles med verdien direkte, og en ny `onBlur`-prop fyrer når fokus forlater komponenten. Sammen med web-endringene lar dette `{...register('felt')}` binde direkte.

        **Breaking (React):** `onChange` får nå et event, ikke verdien. Med `<Controller>` binder du `field.onChange` direkte (uendret). Leste du verdien selv, bytt `onChange={(value) => …}` til `onChange={(e) => { const value = e.target.value; … }}`.

-   4d69f00: Forbedringer i DateField og live input-formatering.

    **Separator dukker opp med én gang gruppen er full (live-formatene).** Den delte pattern-formatteren (`data-format` for `phone`, `ssn`, `account`, `orgnr`) setter nå inn separatoren så snart gruppen foran er fylt — `24` → `24.`, `2412` → `24.12.` — i stedet for å vente på neste siffer. Det gjør at brukeren aldri trenger å taste skilletegnet selv (å taste `.` blir en ufarlig no-op), og fjerner den forvirrende «henger ett tegn etter»-følelsen. Separatoren dobles ikke ved innliming av allerede formatert tekst, og dikter seg ikke opp for en halvfylt gruppe. Markøren hopper forbi den auto-innsatte separatoren når en gruppe fylles, så neste tegn havner rett — mens sletting (backspace) fortsatt kommer forbi separatoren som før.

    **`date` godtar fleksibel inntasting og formaterer på blur.** `data-format="date"` er ikke lenger en live posisjonsmaske, men en skilletegn-bevisst formatter i blur-modus: brukeren kan taste `1.1.2026` like gjerne som `01.01.2026` (eller `01012026` uten skilletegn), teksten står urørt mens man skriver, og feltet normaliserer/nullutfyller til `dd.mm.åååå` når det mister fokus. Det tastede punktumet tolkes som en meningsfull segment-grense — ingen tegn strippes eller omrokeres — så `1.1.2026` blir korrekt `01.01.2026`, ikke `11.20.26`. Året kan tastes med 4 sifre (`2026`) eller 2 sifre som utvides til `20xx` (`1.1.26` → `01.01.2026`); ufullstendige/tvetydige verdier (`1.1.`, `112026`) vises verbatim og gir ingen ISO-verdi. `phone`/`ssn`/`account`/`orgnr`/`amount` er fast-bredde og formaterer fortsatt live.

    **Kalenderknappen virker nå i Firefox med peker.** På desktop lar den gjennomsiktige native date-inputen pekeren gå gjennom til knappen (`pointer-events: none`), som kaller `showPicker()`. Firefox åpner ikke kalenderen ved klikk i «kroppen» av en `opacity:0` date-input, så knappen var tidligere effektivt utilgjengelig for peker der. Web-komponenten reflekterer nå touch-plattform som `data-touch` på verten; på touch beholdes tap-på-native-overlay som før.

    **Nytt opt-in-flagg `nativePickerOnMobile` (HTML: `data-native-picker-mobile`).** Lar et tapp hvor som helst i feltet åpne enhetens innebygde datovelger. Kun aktivt på touch-enheter; standard av, så desktop og eksisterende bruk er uendret.

    **Feltet kappes til innholdsbredde.** Datoen har fast lengde (`dd.mm.åååå`), så `.ix-date-field` har nå et `max-width`-tak i stedet for å flyte ut i full bredde med mye luft. I en smalere beholder krymper feltet fortsatt, og konsumenten kan overstyre med egen `width`/`max-width` (React: `className`).

    Docs: eksemplene ligger i en stack, og et nytt mobilvelger-eksempel er lagt til.

-   ecbb4e8: `DateField` fungerer nå med React Hook Form `register()`, ikke bare `<Controller>`.

    ISO-verdien eies av web-komponenten (den synlige `dd.mm.åååå`-inputen er formatert, og en generert `<input type="date">` bærer ISO), så `register` sin ref-sentriske lesing/skriving kan ikke peke på et enkelt native element. `DateField` videresender derfor en proxy til `ref` — samme grep som `TextField` i formatter-modus: `ref.value` gir ISO (`åååå-mm-dd`), `ref.value = '1990-05-17'` seeder både synlig og native input, og `ref.focus()` fokuserer den synlige inputen. Spre `{...register('felt')}` rett på `<DateField>`.

    **Breaking (React):** `onChange` er nå event-basert — den får et syntetisk change-event med ISO-verdien i `event.target.value` (tom streng når datoen er ufullstendig) i stedet for å kalles med ISO-strengen direkte. En ny `onBlur`-prop emitteres når fokus forlater hele feltet (RHF touched-state, `mode: 'onBlur'`), og `ref` gir nå proxy-en, ikke `ix-date-field`-elementet.

    -   Med `<Controller>` binder du `field.onChange` direkte (uendret — RHF bygger samme event-form).
    -   Leste du verdien selv, bytt `onChange={(iso) => …}` til `onChange={(e) => { const iso = e.target.value; … }}`.

-   4d69f00: Legg til DateField — et datofelt der brukeren taster i norsk format (`dd.mm.åååå`) eller åpner enhetens innebygde kalender via en knapp i feltet. Verdien utad er alltid ISO (`åååå-mm-dd`), både gjennom `onChange`, `value` og ved skjema-innsending, så den amerikanske `mm/dd/åååå`-tvetydigheten unngås samtidig som datoen er maskinlesbar.

    Ny `<ix-date-field>`-web component er en hybrid: den nøstes inne i `ix-field` (som `ix-combobox`) og lar `ix-field` gjøre ARIA-limet og formateringen (`data-format="date"` → normaliserer til `dd.mm.åååå` på blur; brukeren kan taste `1.1.2026` like gjerne som `01.01.2026`, og teksten står urørt mens man skriver), mens den selv genererer to instrumentelle elementer inn i `.ix-text-field` (idempotent): en kalenderknapp (`.ix-date-field__toggle`) og en overlagt gjennomsiktig native `<input type="date">` (`.ix-date-field__native`) som bærer ISO-verdien, gir `min`/`max`-validering og åpner OS-kalenderen. Komponenten synkroniserer den synlige `dd.mm.åååå`-verdien og den native ISO-verdien begge veier med guard mot event-løkke, speiler `min`/`max`/`disabled`/`readonly` til den native inputen, flytter `name` til den native inputen (så innsending gir ISO), og emitter én `change` per faktisk endring.

    Kalenderen åpnes robust helt ned til nettleser-baselinen (Safari 15.4 / Firefox 100): der `showPicker()` finnes brukes den, ellers fanger den overlagte native-inputen tap/klikk direkte. På desktop er kalenderknappen et eget tab-stopp, så tastaturbrukere kan tabbe til den og åpne kalenderen med Enter/Mellomrom (i tillegg til å taste datoen direkte). På touch-enheter skjules knappen fra skjermleser og tas ut av tab-rekkefølgen (`IS_TOUCH` → `aria-hidden` + `tabindex="-1"`) så en swipe ikke treffer to mål — der er tasting og tap primærveien. Den overlagte native inputen er alltid `tabindex="-1"`.

    React via `<DateField label="…" openLabel="…" />` med kontrollert (`value` + `onChange`) eller ukontrollert (`defaultValue`) verdi i ISO. CSS via `ix-date-field`/`.ix-date-field` (dual-target); den synlige inputen gjenbruker `.ix-text-field`-stilen. Ingen hardkodet tekst — `openLabel` (HTML: `data-open-label`) er påkrevd i18n-tekst for kalenderknappens tilgjengelige navn.

    Kjent begrensning (fase 1): støtter `min`/`max`, men ikke sperring av enkeltdager eller helger, og bruker enhetens innebygde kalender. En egen kalendervelger for desktop er planlagt i en senere fase.

-   e42af9e: Eksporterer nå `TextFieldProps` og `TextAreaProps` fra pakkeroten, på linje med de øvrige skjemakomponentene (`CheckboxProps`, `SelectProps`, `RadioGroupProps` osv.). Typene fantes allerede internt, men var ikke re-eksportert — konsumenter måtte inline-type props eller importere fra interne stier. Nyttig bl.a. for typede feltwrappere over React Hook Form.
-   e42af9e: `Form` godtar nå native `<form>`-attributter (`onSubmit`, `noValidate`, `id`, `aria-*`, ...) via props. Komponenten videresendte disse til `<form>` allerede, men typen tillot bare `children`/`className`. `FormProps` utvides nå med `FormHTMLAttributes<HTMLFormElement>` slik at f.eks. `onSubmit={handleSubmit(...)}` fra React Hook Form kan brukes uten typefeil.
-   ecbb4e8: `PhoneNumberField` fungerer nå med React Hook Form `register()` som to uavhengige felt (landkode + nummer), ikke bare `<Controller>`.

    Komponenten er to felt i én: en landvelger og et nummerfelt. Begge de indre komponentene (`Combobox` og `TextField`) er allerede register-kompatible, så bindingen skjer via to register-spread-props — `countryField={register('landkode')}` og `numberField={register('tlf')}` — som spres rett på hvert delfelt. `countryField.onChange` får landkoden (uten `+`) i `event.target.value`; `numberField.onChange` får det RÅ nummeret (uten separatorer).

    Feilmeldinger er nå per felt: `errorMessage` vises under nummeret, `countryErrorMessage` under landvelgeren, hver med egen `aria-invalid`. En latent feil der den indre landvelgerens `onChange` behandlet event-objektet som en verdi er samtidig rettet.

    **Breaking (React):** verdi-baserte props er fjernet til fordel for de to register-gruppene:

    -   `name` → `numberField={{ name: 'tlf' }}` (eller `register('tlf')`).
    -   `countryName` → `countryField={{ name: 'landkode' }}`.
    -   `onChange={(value) => …}` → `numberField={{ onChange: (e) => { const raw = e.target.value; … } }}`.
    -   `onCountryCodeChange={(code) => …}` → `countryField={{ onChange: (e) => { const code = e.target.value; … } }}`.
    -   `value` / `countryCode` (kontrollerte verdier) er borte — bruk `<Controller>` for kontrollert bruk, eller `defaultValue` / `defaultCountryCode` for forhåndsvalg.
    -   `errorMessage` gjelder nå kun nummer-feltet (var felles gruppe-melding); bruk `countryErrorMessage` for landkode.

-   e42af9e: `RadioGroup` fungerer nå med React Hook Form `register()`, ikke bare `<Controller>`.

    RadioGroup rendrer ekte native `<input type="radio">`, så `register`-objektet (`ref`/`onChange`/`onBlur`) rutes rett ned på hver input — akkurat slik `register()` er bygget for radios. RHF akkumulerer refene og eier `checked` via dem, og skriver `defaultValues` inn ved mount (så du trenger ingen egen `defaultValue` i register-modus). Spre `{...register('felt')}` rett på `<RadioGroup>`.

    **Breaking (React):** `onChange` er nå event-basert — den får det native change-eventet (verdien ligger i `event.target.value`) i stedet for å kalles med verdien direkte. En ny `onBlur`-prop videresendes til hver input (RHF touched-state), og komponenten er nå `forwardRef` som ruter `ref` ned på inputene.

    -   Med `<Controller>` binder du `field.onChange` direkte (uendret — RHF bygger samme event-form).
    -   Leste du verdien selv, bytt `onChange={(value) => …}` til `onChange={(e) => { const value = e.target.value; … }}`.

-   dd6ebf8: Tag er redesignet til å bruke `data-status`-farge-kaskaden (samme mønster som Message, ProgressBar m.fl.) i stedet for BEM-modifikatorer. Farge velges nå med `data-status` (`neutral | info | success | warning | danger`), visuell profil med `data-variant` (`emphasis | subtle`) og størrelse med `data-size` (`sm | lg`). I React er dette henholdsvis `variant`-, `type`- og `size`-props. Emphasis bruker invers tekst på mettet flate; subtle bruker mørk tekst på pastell-flate med farget border — begge profiler verifisert mot WCAG 1.4.3 (4.5:1). Tag er nå polymorf via `as`-prop (Aksel `OverridableComponent`-mønster) slik at den kan rendres som f.eks. `<a>` eller `<button>` ved behov.
-   e42af9e: `TextField`-propen `format` er nå typet med navnene på de innebygde variantene (`"phone"`, `"amount"`, `"account"`, `"orgnr"`, `"ssn"`, `"date"`) i stedet for bare `string`. Du får autocomplete på dem, men kan fortsatt sende egne navn registrert via `registerFormat` (typen er `BuiltInFormatName | (string & {})`, så vilkårlige strenger godtas uten runtime-validering).

    `indeks-web` eksporterer nå `BUILTIN_FORMAT_NAMES` (og typen `BuiltInFormatName`) som registreringene drives fra, slik at React-lagets dupliserte liste holdes i synk via en sync-test.

-   e42af9e: `TextField` i formatter-modus (`format`/`formatPattern`) fungerer nå med React Hook Form `register()`, ikke bare `<Controller>`.

    Et formatert felt bindes nå identisk med et uformatert — spre `{...register('felt')}` rett på `<TextField>`. Tidligere krevde formatering `<Controller>` fordi den underliggende `ix-field` eier den synlige DOM-verdien og den rå verdien lever i en skjult mirror.

    For å få dette til videresender `TextField` i formatter-modus et lite **proxy-objekt** til `ref` i stedet for den native `<input>`: proxyens `value` er alltid den rå verdien (så RHF leser/validerer rå), `set value` re-formaterer via `ix-field` (så `reset`/`setValue`/defaultValues virker), og `focus()` delegerer til den synlige inputen (fokus-ved-feil). `onChange`/`onBlur` er syntetiske events der verdien ligger i `event.target.value` under det opprinnelige feltnavnet.

    **Breaking (React):** I formatter-modus er den videresendte `ref` nå et proxy-objekt (`{ value, focus(), name }`), ikke `<input>`-elementet. Trenger du verdien selv, les den via `onChange` eller `ix-field.rawValue` — ikke `ref.value` direkte. Uformaterte felt er uendret (`ref` er fortsatt den native `<input>`).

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

-   adffd40: Card har ny `openInNewTab`-prop som åpner href-lenken i ny fane (`target="_blank"` + `rel="noopener noreferrer"`). Dokumentasjonens "Eget chevron-ikon"-eksempel var misvisende — det viste `open_in_new`-ikon uten faktisk ny-fane-oppførsel, og er nå rettet. HTML-eksempel for statisk vs. klikkbart bruker `ix-stack` i stedet for inline flex.
-   14f0782: Legg til Checkbox chip — en gruppe chips der brukeren kan velge ett eller flere alternativer samtidig. Gjenbruker `ix-checkbox-group` (role=group, name-propagering, htmlFor-kobling og ARIA) med pill-styling via `data-variant="chip"` og firkant-indikator (tom firkant → fylt med hake + aksent på valgt). React via `<CheckboxGroup variant="chip" legend="…">` med `<CheckboxButton value="…" label="…">` (`value` er et array — flervalg). CSS via `ix-checkbox-group[data-variant="chip"]` (+ `data-size="sm"`). `CheckboxGroup` fikk `variant`/`size`-props som chip-wrapperne låser. Ingen ny ARIA-logikk eller hardkodet tekst — `legend`/`label` er påkrevde i18n-props.
-   adffd40: Message og Card brukte fortsatt semantiske ikonnavn etter overgangen til Material Design-navn, noe som ga 403 på ikonet i runtime. Message-lukkeknappen bruker nå `close` (var `lukk`), og Card-chevronen defaulter til `chevron_right` (var `pil-hoyre`). Dokumentasjon og eksempler er oppdatert tilsvarende (`open_in_new` i stedet for `apne-ekstern`).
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

### Minor Changes

-   129ee83: Ikon: `name` bruker nå Material Design-navn direkte, norsk-alias-mappingen er fjernet

    Ikoner identifiseres nå med Material Design-navnet (= SVG-filnavnet) direkte, både i `<Icon>` (React) og `<ix-icon>` (web component). Den norske alias-mappingen (`ICON_NAMES`) er fjernet.

    **Migrering — bytt norsk alias til Material Design-navn:**

    | Før (`name`)    | Etter (`name`)        |
    | --------------- | --------------------- |
    | `hjem`          | `home`                |
    | `meny`          | `menu`                |
    | `sparing`       | `savings`             |
    | `lukk`          | `close`               |
    | `pil-hoyre`     | `chevron_right`       |
    | `pil-venstre`   | `chevron_left`        |
    | `pil-ned`       | `keyboard_arrow_down` |
    | `legg-til`      | `add`                 |
    | `hake`          | `check`               |
    | `apne-ekstern`  | `open_in_new`         |
    | `bankkonto`     | `account_balance`     |
    | `rediger`       | `edit`                |
    | `betalingskort` | `credit_card`         |
    | `slett`         | `delete`              |
    | `last-ned`      | `download`            |
    | `e-post`        | `mail`                |
    | `betaling`      | `payments`            |
    | `info`          | `info_i`              |
    | `sok`           | `search`              |
    | `innstillinger` | `settings`            |
    | `bil`           | `directions_car`      |
    | `feil`          | `error`               |
    | `utropstegn`    | `priority_high`       |

    **Andre breaking changes:**

    -   **`materialDesignName`-propen (React) og `materialdesignname`-attributtet (web) er fjernet.** Bruk `name` — det tar nå det samme Material Design-navnet. Erstatt `materialDesignName="foo"` med `name="foo"`.
    -   **`ICON_NAMES` og typen `IconValue` er fjernet.** For autocomplete på de vanligste ikonene, bruk den nye `COMMON_ICON_NAMES` / `CommonIconName`. `name` godtar fortsatt hvilken som helst Material Design-streng.
    -   **`availableMaterialDesignIconNames` (runtime-array) er fjernet** fra `@sb1/indeks-react` (fjerner ~100 kB fra bundelen). Typen `MaterialDesignIconName` beholdes.

    Typen `IconName` er nå `CommonIconName | (string & {})`: de mest brukte SB1-ikonene autofullføres, mens alle andre Material Design-navn godtas uten typefeil.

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

-   abb20ac: Semantiske navn for `info_i` og `priority_high`

    `ICON_NAMES` får to nye semantiske navn slik at statusikonene kan brukes uten å oppgi det rå Material Design-navnet:

    -   `info` peker nå på `info_i`-glyfen (kanonisk, slått sammen med `info` per ikonbruksanalysen).
    -   `utropstegn` peker på `priority_high` (slått sammen med `exclamation`).

    Message bruker disse semantiske navnene internt (`name` i stedet for `materialdesignname`), og dokumentasjon/eksempler er oppdatert tilsvarende.

-   abb20ac: Ny komponent: Message

    Message formidler status eller resultatet av en handling (info, success, warning, danger) inline, tett på relevant innhold. Komponenten støtter valgfri tittel og lukkeknapp, og kan strekkes til full bredde av forelderen.

    -   HTML-først og CSS-drevet — fullt brukbar uten React via `.ix-message`-klassen (ingen web component).
    -   Status settes med `status`-prop / `data-status`, som kobler fargevariablene (`--ix-color-status-*`) automatisk; meldingsflaten bruker status-`surface`. Statusikon injiseres av CSS per `data-status`; farge er aldri eneste signal.
    -   Statusikonet vises som en `ix-icon`-badge (`data-badge`): en sirkel i status-`fill` med en lys glyf oppå. Sirkelfargen følger `data-status`, og glyfen settes med det semantiske navnet `name` (`info`, `hake`, `utropstegn`).
    -   Full bredde (`fullWidth` / `data-full-width`): meldingen strekker seg til full bredde av forelderen i stedet for å krympe til innholdsbredden (f.eks. i en vertikal `VStack`/`ix-stack`). Avrundede hjørner beholdes.
    -   Annonsering for skjermlesere skjer via den obligatoriske `MessageRegion`-wrapperen (se eget changeset) — det synlige elementet har ingen `role`/`aria-live`.
    -   React skjuler meldingen selv når lukkeknappen klikkes; `onClose` kalles i tillegg for ev. opprydding.
    -   Innhold (inkl. lenker via Indeks-lenken `LinkText`) skrives som children; tittelen bruker «headline xs»-typografi og samme tekstfarge som brødteksten.

-   abb20ac: Ny `MessageRegion`-wrapper for pålitelig skjermleser-annonsering av `Message`. `Message` setter ikke lenger `role`/`aria-live` på det synlige elementet — i stedet annonseres meldingsteksten gjennom én stabil, alltid-tilstedeværende `polite` live-region som `MessageRegion` eier. Hver melding legges til som en egen node (`aria-atomic="false"`), slik at flere meldinger som dukker opp tett etter hverandre alle leses opp fortløpende i tur i stedet for at den siste overskriver de andre. Dynamisk innsatte meldinger annonseres automatisk; meldinger til stede ved sidelast er stille med mindre den nye `announceOnPageLoad`-propen er satt. Ny `announceText`-prop overstyrer den opplest teksten.

## 0.9.1

## 0.9.0

### Minor Changes

-   f0707b4: Legg til `RadioGroup` og `RadioButton` med full støtte for tilstander, orientering og a11y.

    -   `@sb1/indeks-css`: `radio-group.css` skrevet om — alle tilstander (default, hover, focus, selected, error, readOnly, disabled), vertikal/horisontal orientering, touch-mål 44×44 px, `prefers-reduced-motion`.
    -   `@sb1/indeks-web`: ny `<ix-radio-group>` web component (ARIA-lim) som setter `role="radiogroup"`, `aria-labelledby`, `aria-describedby`, `aria-live="polite"` og synkroniserer `aria-invalid`, `name`, `disabled`, `required` og `aria-required` på riktig nivå. Blokkerer tastatur-endringer i `readonly`-tilstand.
    -   `@sb1/indeks-react`: `RadioGroup` skrevet om til compound-mønster med `RadioButton`-barn. Støtter kontrollert/ukontrollert bruk, `legend`, `description`, `errorMessage`, `orientation`, `hideLegend`, `disabled`, `readOnly`, `required`. Erstatter den gamle flat-array-API-en (breaking endring i komponentens API, men ikke i typenavn).

-   f0707b4: Legg til `ValidationMessage`-komponent for feilmeldinger i form-komponenter. Rendrer `<span data-field="error">` slik at den styles av Indeks-CSS og kobles automatisk via `aria-describedby` når den ligger inne i `<ix-field>` eller `<ix-radio-group>`.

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

## 0.3.1

## 0.3.0

### Minor Changes

-   31fea2e: Legg til TextArea og oppdater TextField

    Gå mer bort fra BEM der det ikke trengs.
    Implementer IxField som wrapper inputkomponentene

## 0.2.21

## 0.2.20

## 0.2.19

## 0.2.18

## 0.2.17

## 0.2.16

## 0.2.15

## 0.2.14

## 0.2.13

## 0.2.12

## 0.2.11

## 0.2.10

## 0.2.9

## 0.2.8

## 0.2.7

## 0.2.6

## 0.2.5

## 0.2.4

## 0.2.3

## 0.2.2

## 0.2.1

## 0.2.0

### Minor Changes

-   2efc4fc: Fiks bygg

## 0.1.3

## 0.1.2

## 0.1.1

## 0.1.0
