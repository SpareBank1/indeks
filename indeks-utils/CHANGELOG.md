# @sb1/indeks-utils

## 0.11.4

### Patch Changes

- 4b407c1: Indeks virker nå i en shadow root. Variablene for font-størrelse, border, spacing, overganger og fokusring i høykontrast settes på `:host` i tillegg til `:root`, slik tokens allerede gjør. Last CSS-en inne i shadow rooten og legg `ix-body` på en wrapper. Sett også `data-density` på wrapperen, siden den ikke arves fra host-elementet eller elementer utenfor rooten.

## 0.11.3

### Patch Changes

- 99bd1c3: Fokusringen er skjult i hvile med Windows høykontrast (tvungne farger). Før ble den gjennomsiktige ringen en synlig ramme på knapper, chips, faner og skjemafelt hele tiden, så fokus så nesten likt ut som hvile. Ved fokus er ringen nå i systemets `Highlight` i alle komponenter, ikke bare i noen av dem. Uten tvungne farger er ingenting endret.
  
  Har du egne komponenter med `outline: … solid transparent` i hvile, bytt `solid` med `var(--ix-outline-style-default, solid)`, og sett `outline-style: solid` og `outline-color: var(--ix-outline-color-focus, var(--ix-color-border-focus-default))` ved fokus. `.ix-outline-default` gjør dette for deg.
- Updated dependencies [aa691d0]
- Updated dependencies [6009fc9]
  - @sb1/indeks-tokens@0.13.0

## 0.11.2

### Patch Changes

- Updated dependencies [1767e7c]
- Updated dependencies [25e84ed]
- Updated dependencies [3da249b]
- Updated dependencies [4ad8a3a]
  - @sb1/indeks-tokens@0.12.0

## 0.11.1

### Patch Changes

- Updated dependencies [0380431]
  - @sb1/indeks-tokens@0.11.0

## 0.11.0

### Minor Changes

- 389f6ec: Skjemafelt, Chip, DropdownMenu, hover på Tabs og nøytral statuskant (Tag) bruker nå `--ix-color-border-main-emphasis`. Accordion, Card, Modal, Popover, Surface, Table, Divider, ReadMore og den passive understreken i Tabs beholder `default` og får lysere kant.
  
  Nye utility-klasser `.ix-border-emphasis` (og `-top`/`-right`/`-bottom`/`-left`), custom property `--ix-border-emphasis` og `border="emphasis"` på Surface.

### Patch Changes

- Updated dependencies [389f6ec]
  - @sb1/indeks-tokens@0.10.0

## 0.10.0

### Minor Changes

- 19d07c5: Resetten er flyttet fra `@sb1/indeks-utils` til `@sb1/indeks-css`, og utilities lastes nå etter komponentene. Utility-klasser kan dermed overstyre komponentene. Bruker du `@sb1/indeks-utils` alene, får du ikke lenger resetten.
  
  CDN-fila `index.css` er nå en liste med imports: tokens, `components.css` og utils. URL-en er den samme som før.

## 0.9.2

### Patch Changes

- Updated dependencies [25a96bd]
  - @sb1/indeks-tokens@0.9.2

## 0.9.1

### Patch Changes

- 7efc477: Fikser fokus-outline for skjemakomponenter. Komponentene setter nå base outline med transparent farge, og endrer kun `outline-color` på focus. Dette sikrer at fargen oppdateres korrekt i dark mode, og at animasjonen ikke hakker.
  
  **indeks-utils:**
  - `--ix-outline-default` er nå base outline med transparent farge
  - `.ix-outline-default` utility-klassen setter base + offset, og viser farge på `:focus-visible`
  
  **indeks-css:**
  - TextField, TextArea, Select, Combobox, DateField og Field bruker nå `outline-color` på focus i stedet for full outline-shorthand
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
- Updated dependencies [cd5d0f5]
- Updated dependencies [0fb6ad2]
- Updated dependencies [18bfb09]
  - @sb1/indeks-tokens@0.9.1

## 0.9.0

### Minor Changes

- f9f462c: Nøytral status-fyll går fra brand-blå til grå, og `default` er fjernet som statusverdi.
  
  **Nøytralt fyll er nå grått.** `--ix-color-status-fill*` i nøytral-gruppen hentes fra `neutral`-tieren i stedet for `main`-tieren, som er brand-blå. Det gjør en nøytral flate faktisk nøytral — mest synlig i Tag, der `neutral` er standardverdien. `--ix-color-status-surface*` og `--ix-color-status-border` er uendret; de peker fortsatt på `main`-tieren, som allerede er nøytral i verdi (hvit flate, grå kantlinje), og det finnes ingen `surface-neutral-*`/`border-neutral-*` å bytte til.
  
  Endringen er WCAG-nøytral: nøytral Tag går fra 5.09:1 til 5.05:1 for emphasis-tekst og fra 13.14:1 til 13.18:1 for subtle-tekst, godt innenfor 1.4.3 (4.5:1). Emphasis-flaten holder 5.32:1 mot hvit side (1.4.11, 3:1).
  
  **Breaking: `default` er borte som statusverdi.** `neutral` er nå det eneste navnet på nøytral status.
  
  - `[data-status="default"]` gir ikke lenger noen `--ix-color-status-*`-verdier. Bytt til `data-status="neutral"`, eller fjern attributtet helt — elementer uten `data-status` faller fortsatt tilbake på de nøytrale verdiene via `:root`.
  - `InteractiveIconStatus` er nå `'neutral' | 'info' | 'success' | 'warning' | 'danger'`. `status="default"` blir en typefeil; bruk `status="neutral"`.
  - `InteractiveIcon` har ingen standardverdi for `status` lenger. Utelater du propen, arver ikonet status fra nærmeste `data-status`-forelder og er nøytralt uten en slik forelder — akkurat som før, siden `status="default"` også utelot attributtet. Ny mulighet: `status="neutral"` setter `data-status="neutral"` eksplisitt og bryter arven, slik at ikonet kan holdes nøytralt inne i en farget kontekst.
- f9f462c: Status-foreground-settet er fullført, og foreground er koblet inn i status-kaskaden.
  
  **Nye tokens fra Figma.** `--ix-color-foreground-info-default` og `--ix-color-foreground-warning-default` finnes nå, i tillegg til `success` og `danger`. Lysmodus bruker `-600`-nivået, mørkmodus `-400` — samme nivå som de eksisterende. Util-klassene `ix-color-foreground-info-default` og `ix-color-foreground-warning-default` genereres automatisk.
  
  **Ny variabel `--ix-color-status-foreground`.** Den settes av `[data-status]` sammen med resten av `--ix-color-status-*`, slik at en komponent kan hente tekst-/ikonfargen for sin status uten å velge token selv. Util-klassen `ix-color-status-foreground` leser den. `neutral` — og elementer uten `data-status` — får `foreground-main-default`, siden det ikke finnes en `foreground-neutral-*`.
  
  **Merk hvor fargene er trygge.** De er kalibrert for vanlig bakgrunn (6.7–7.6:1 mot hvit) og for `status-surface` (5.4–6.5:1), men ikke for pastell-fyllet `fill-*-subtle`: der gir `info` 4.49:1 og `success` 4.36:1, som bryter WCAG 1.4.3 (4.5:1). Bruk `foreground-main-default` på subtle fyll. Kombinasjonen med `surface-*-active` er også stram (4.36–4.87:1).
- 85dc7e7: Generer Tailwind 4-tema fra tokens. Ny fil `tailwind.css` i hver pakke kobler Tailwinds navnerom til `--ix-`-variablene, slik at `bg-fill-main-default`, `p-md`, `rounded-md` og `text-lg` gir Indeks-verdier. Importer `@sb1/indeks-css/tailwind.css` for hele settet. Temaet legger seg oppå Tailwinds egne skalaer, men overstyrer breakpointene: `sm:` blir 768px, ikke 640px.

### Patch Changes

- Updated dependencies [f9f462c]
- Updated dependencies [85dc7e7]
  - @sb1/indeks-tokens@0.9.0

## 0.8.2

### Patch Changes

-   Updated dependencies [174fd7e]
    -   @sb1/indeks-tokens@0.8.1

## 0.8.1

### Patch Changes

-   Updated dependencies [09cda01]
    -   @sb1/indeks-tokens@0.8.0

## 0.8.0

### Minor Changes

-   bee3cd1: Forenklet spacing- og font-systemet betraktelig. Spacing bruker nå faste px-verdier på tre mobile-first breakpoints (mobil, tablet fra `768px`, desktop fra `1024px`) i stedet for kontinuerlig fluid `clamp()`-skalering. De minste verdiene (`2xs`–`lg`) er like på alle breakpoints; kun `xl`–`5xl` øker på tablet og desktop. Ny `5xl`-spacing-token med tilhørende utility-klasser (`.ix-{m,p,gap}-5xl` + responsive varianter og `ix-stack`/`ix-grid` `gap="5xl"`), og `GapSize`-typen i React inkluderer nå `5xl`.

    Fontstørrelsen er nå fast 16px (`1rem`) og skalerer ikke lenger opp til 18px med skjermbredden. Overskriftsstørrelsene beholder samme modulære skala, men er nå faste rem-verdier. Alle spacing- og fontstørrelser er dermed endret — dobbeltsjekk flater på flere skjermstørrelser og density-moduser.

### Patch Changes

-   3139022: `neutral` er den eksplisitte nøytral-verdien i status-farge-systemet — samme main-flate
    som ellers, ingen nye fargetokens.

    -   **`--ix-color-status-*`** har `neutral` i samme selektor-gruppe som `:root`, så nøytral
        virker i ren HTML/CSS uten `data-status` (fallback fra `:root`).
    -   **Delt `Status`-type** (`'neutral' | 'info' | 'success' | 'warning' | 'danger'`)
        eksporteres fra `@sb1/indeks-react`. `Surface` bruker den med `neutral` som default og
        setter `data-status` direkte.

    For ren HTML: et `.ix-surface` uten `data-status` inni en `[data-status]`-forelder
    arver forelderens statusfarge — sett `data-status="neutral"` for å bryte arven.

-   3139022: Renamer `Box` til `Surface`, og ferdigstiller og dokumenterer komponenten. `Surface` er en enkel visuell flate for gruppering av innhold — bevisst enklere enn `Card` (ingen elevation eller klikk-affordanse), og bygget i sin helhet på utility-klasser med et godt React-API på toppen.

    Nytt:

    -   **Statusfarge via `data-status`.** `.ix-surface` gir nå main-flaten alene, og statusfargene (`info`/`success`/`warning`/`danger`) settes med `data-status` i HTML og `status`-prop i React — samme status-system som `Message` (`--ix-color-status-*`). Erstatter den tidligere `surfaceColor`-propen / `.ix-color-surface-*`-klassene på flaten.
    -   **`radius`-prop** på `Surface` og tilhørende `ix-radius-*`-utility-klasser (`xs`/`sm`/`md`/`lg`/`xl`/`pill`/`circle`) i `@sb1/indeks-utils`, basert på de eksisterende border-radius-tokenene.
    -   **`direction`-prop** (`row`/`column`, standard `column`) for å legge innhold ved siden av hverandre uten egen CSS.

    **Breaking:** `Box`-eksporten er fjernet fra `@sb1/indeks-react` — bruk `Surface` i stedet, og CSS-klassen `.ix-box` er erstattet av `.ix-surface`. `surfaceColor`-propen er byttet ut med `status` (`neutral`/`info`/`success`/`warning`/`danger`); `neutral` gir den nøytrale main-flaten.

-   Updated dependencies [bee3cd1]
    -   @sb1/indeks-tokens@0.7.0

## 0.7.0

### Minor Changes

-   a73dbc2: Nye `ix-radius-*`-utility-klasser (`xs`/`sm`/`md`/`lg`/`xl`/`pill`/`circle`) i `@sb1/indeks-utils`, basert på de eksisterende border-radius-tokenene.

## 0.6.0

### Minor Changes

-   bae9da7: Legg til InteractiveIcon — en klikkbar ikon-flate (icon button) som wrapper et `ix-icon` i et native `<button>`. Gir visuell feedback ved hover, trykk og fokus, med fargetone styrt av `status` (`default` | `info` | `success` | `warning` | `danger`). Krever `aria-label`. Tilgjengelig som CSS-klasse `.ix-interactive-icon` og React-komponent `<InteractiveIcon>`.

    I tillegg eksponerer status-fargesystemet (`@sb1/indeks-utils`) nå `--ix-color-status-fill-subtle-hover` og `--ix-color-status-fill-subtle-active`, slik at subtle-fyll kan reagere på hover/trykk per status.

## 0.5.1

### Patch Changes

-   abb20ac: Legg til hover- og active-trinn for status-`surface`

    `data-status` kobler nå også `--ix-color-status-surface-hover` og
    `--ix-color-status-surface-active` (med tilhørende
    `.ix-color-status-surface-hover`- og `.ix-color-status-surface-active`-utilities)
    for hver status, slik at komponenter kan bruke hover-/active-trinnet av
    status-`surface` uten å mappe det selv. Additiv endring — eksisterende variabler
    er uendret.

## 0.5.0

### Minor Changes

-   8a3159e: Ny komponent - checkbox

## 0.4.0

### Minor Changes

-   9a41a0e: Legg til tooltip

## 0.3.0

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

### Patch Changes

-   Updated dependencies [8dabdba]
    -   @sb1/indeks-tokens@0.6.0

## 0.2.1

### Patch Changes

-   Updated dependencies [bc00000]
    -   @sb1/indeks-tokens@0.5.1

## 0.2.0

### Minor Changes

-   31fea2e: Legg til TextArea og oppdater TextField

    Gå mer bort fra BEM der det ikke trengs.
    Implementer IxField som wrapper inputkomponentene

### Patch Changes

-   Updated dependencies [31fea2e]
    -   @sb1/indeks-tokens@0.5.0

## 0.1.22

### Patch Changes

-   Updated dependencies [090d027]
    -   @sb1/indeks-tokens@0.4.18

## 0.1.21

### Patch Changes

-   Updated dependencies [52b0118]
    -   @sb1/indeks-tokens@0.4.17

## 0.1.20

### Patch Changes

-   Updated dependencies [88af357]
    -   @sb1/indeks-tokens@0.4.16

## 0.1.19

### Patch Changes

-   Updated dependencies [954ac6e]
    -   @sb1/indeks-tokens@0.4.15

## 0.1.18

### Patch Changes

-   Updated dependencies [5b6e379]
    -   @sb1/indeks-tokens@0.4.14

## 0.1.17

### Patch Changes

-   Updated dependencies [59fa1cc]
    -   @sb1/indeks-tokens@0.4.13

## 0.1.16

### Patch Changes

-   Updated dependencies [c4da976]
    -   @sb1/indeks-tokens@0.4.12

## 0.1.15

### Patch Changes

-   Updated dependencies [f869f4e]
    -   @sb1/indeks-tokens@0.4.11

## 0.1.14

### Patch Changes

-   Updated dependencies [aaab805]
    -   @sb1/indeks-tokens@0.4.10

## 0.1.13

### Patch Changes

-   Updated dependencies [f695cb3]
    -   @sb1/indeks-tokens@0.4.9

## 0.1.12

### Patch Changes

-   Updated dependencies [93b4c27]
    -   @sb1/indeks-tokens@0.4.8

## 0.1.11

### Patch Changes

-   Updated dependencies [b5e9699]
    -   @sb1/indeks-tokens@0.4.7

## 0.1.10

### Patch Changes

-   Updated dependencies [52af259]
    -   @sb1/indeks-tokens@0.4.6

## 0.1.9

### Patch Changes

-   Updated dependencies [455a8ad]
    -   @sb1/indeks-tokens@0.4.5

## 0.1.8

### Patch Changes

-   Updated dependencies [9270342]
    -   @sb1/indeks-tokens@0.4.4

## 0.1.7

### Patch Changes

-   Updated dependencies [fa9392c]
    -   @sb1/indeks-tokens@0.4.3

## 0.1.6

### Patch Changes

-   Updated dependencies [b4570a0]
    -   @sb1/indeks-tokens@0.4.2

## 0.1.5

### Patch Changes

-   Updated dependencies [9fce105]
    -   @sb1/indeks-tokens@0.4.1

## 0.1.4

### Patch Changes

-   Updated dependencies [77fdff6]
-   Updated dependencies [a24b3f8]
-   Updated dependencies [3a4b45d]
    -   @sb1/indeks-tokens@0.4.0

## 0.1.3

### Patch Changes

-   Updated dependencies [01a700c]
    -   @sb1/indeks-tokens@0.3.0

## 0.1.2

### Patch Changes

-   Updated dependencies [288ea64]
    -   @sb1/indeks-tokens@0.2.0

## 0.1.1

### Patch Changes

-   Updated dependencies [0c13f36]
    -   @sb1/indeks-tokens@0.1.1

## 0.1.0

### Minor Changes

-   4ee4990: Trigge release riktig

### Patch Changes

-   Updated dependencies [4ee4990]
    -   @sb1/indeks-tokens@0.1.0

## 0.0.3

### Patch Changes

-   fda6a83: Trigger bygg for å teste deploy
-   Updated dependencies [fda6a83]
    -   @sb1/indeks-tokens@0.0.3
