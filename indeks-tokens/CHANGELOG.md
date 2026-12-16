# @sb1/indeks-tokens

## 0.13.0

### Minor Changes

- 6009fc9: Nye tokens for linjehøyde: `--ix-line-height-short` (1.2) er standard, `--ix-line-height-long` (1.5) er for brødtekst over flere linjer, og `--ix-line-height-component` (1.5) er for labels i komponenter, som knapper og faner. I Tailwind heter de `leading-short`, `leading-long` og `leading-component`.

### Patch Changes

- aa691d0: `--ix-color-background-tinted` i lys modus er nå brand-200 (`#d3e9ff`), som i Figma. Mørk modus er uendret.

## 0.12.0

### Minor Changes

- 3da249b: `buildColorScaleVariables` tar nå valgfrie `options` som justerer lysstyrke per trinn, topp-chroma og chroma-faktor per trinn. `@sb1/indeks-tokens/generate` eksporterer også `DEFAULT_LIGHTNESS`, `DEFAULT_CHROMA`, `DEFAULT_STEPS` og `getOriginChroma`. Uten options blir skalaen som før.

### Patch Changes

- 1767e7c: `brand-himmel` genereres nå fra `#4D9ABC` i stedet for `#6C97A8`. Skalaen blir blåere og mer mettet, og trinn 200 blir `#D8EAF3`. Ingen semantiske tokens bruker skalaen ennå.
- 25e84ed: Mørk modus setter nå `color-scheme: dark`, og lys modus `color-scheme: light`. Rullefelt, datovelger, autofyll og native kontroller tegnes dermed mørke i mørk modus, både med `.ix-dark-mode` og med `prefers-color-scheme` bak `.regard-color-scheme-preference`.
- 4ad8a3a: Fontstørrelsene bruker ikke lenger `pow()`, som mangler i Chrome før 120 og Firefox før 118. Der falt hele typeskalaen tilbake til arvet størrelse. Faktorene er nå ferdig utregnet, og `--ii-font-base-size` kan fortsatt overstyres. De interne trinnene som ingen `--ix-font-size-*` brukte, er fjernet.

## 0.11.0

### Minor Changes

- 0380431: Ny fargeskala `brand-himmel` i SpareBank 1-temaet, generert fra basisfargen `#6C97A8`. Skalaen gir primitivene `--ii-primitive-brand-himmel-0` til `-950`, og ingen semantiske tokens bruker den ennå. I egne temaer er `brand-himmel` valgfri, så eksisterende theme-filer virker som før.

## 0.10.0

### Minor Changes

- 389f6ec: Synker border-farger med Figma. `--ix-color-border-main-default` er nå den lyse kanten (gray-250 / gray-750), og ny `--ix-color-border-main-emphasis` er den tydelige (gray-500).
  
  **Breaking:** `--ix-color-border-main-hover` og `--ix-color-border-main-active` er fjernet. Bruk `emphasis-hover`/`emphasis-active` for tydelig kant, eller `default-hover`/`default-active` for lys kant.

## 0.9.2

### Patch Changes

- 25a96bd: Overskrifter i sb1-temaet bruker nå SpareBank 1-fonten, ikke SpareBank 1 Title.

## 0.9.1

### Patch Changes

- cd5d0f5: Font-tokens har nå sans-serif-fallback, så tekst ikke vises i serif mens fonten lastes.
- 0fb6ad2: Synker semantiske farger med Figma. I lys modus er hover og active på lysblå flater ett trinn mørkere, så de synes på tinted bakgrunn (`fill-interactive-hover/active`, `surface-main-hover`, `component-button-tertiary-fill-default-hover/active`). Link-hover og -active har fått mer kontrast i begge moduser (`foreground-link-hover/active`).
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

## 0.9.0

### Minor Changes

- f9f462c: Status-foreground-settet er fullført, og foreground er koblet inn i status-kaskaden.
  
  **Nye tokens fra Figma.** `--ix-color-foreground-info-default` og `--ix-color-foreground-warning-default` finnes nå, i tillegg til `success` og `danger`. Lysmodus bruker `-600`-nivået, mørkmodus `-400` — samme nivå som de eksisterende. Util-klassene `ix-color-foreground-info-default` og `ix-color-foreground-warning-default` genereres automatisk.
  
  **Ny variabel `--ix-color-status-foreground`.** Den settes av `[data-status]` sammen med resten av `--ix-color-status-*`, slik at en komponent kan hente tekst-/ikonfargen for sin status uten å velge token selv. Util-klassen `ix-color-status-foreground` leser den. `neutral` — og elementer uten `data-status` — får `foreground-main-default`, siden det ikke finnes en `foreground-neutral-*`.
  
  **Merk hvor fargene er trygge.** De er kalibrert for vanlig bakgrunn (6.7–7.6:1 mot hvit) og for `status-surface` (5.4–6.5:1), men ikke for pastell-fyllet `fill-*-subtle`: der gir `info` 4.49:1 og `success` 4.36:1, som bryter WCAG 1.4.3 (4.5:1). Bruk `foreground-main-default` på subtle fyll. Kombinasjonen med `surface-*-active` er også stram (4.36–4.87:1).
- 85dc7e7: Generer Tailwind 4-tema fra tokens. Ny fil `tailwind.css` i hver pakke kobler Tailwinds navnerom til `--ix-`-variablene, slik at `bg-fill-main-default`, `p-md`, `rounded-md` og `text-lg` gir Indeks-verdier. Importer `@sb1/indeks-css/tailwind.css` for hele settet. Temaet legger seg oppå Tailwinds egne skalaer, men overstyrer breakpointene: `sm:` blir 768px, ikke 640px.

## 0.8.1

### Patch Changes

-   174fd7e: Legg `typescript` til som `devDependency` i `@sb1/indeks-tokens`. `build:types`-steget (`tsc -p tsconfig.generate.json`) feilet med `sh: 1: tsc: not found` i en ren install, fordi TypeScript ikke lå i pakkens egne avhengigheter. Ingen endring i publisert output.

## 0.8.0

### Minor Changes

-   09cda01: `@sb1/indeks-tokens` kan nå kjøres direkte som CLI: `npx @sb1/indeks-tokens build-colors platform=<figma|web|android|ios> path=<utmappe> [theme=<theme.json>]`. Pakken shipper et kompilert, selvstendig CLI (`dist/cli.js`, bundlet med esbuild) med `bin`-oppføring, så kommandoen virker fra en ren install uten `tsx`.

    Egne themes oppgis nå som en `.json`-fil (tidligere `.ts`), slik at CLI-et kan laste dem uten en TypeScript-runtime. Filen må ha et `colors`-objekt med de sju basisfargene; `identityColor` og `themeable` er valgfrie.

    Ny dokumentasjon for [web-farger](https://sparebank1.github.io/designsystem/?path=/docs/design-farger-web--docs) beskriver hvordan du genererer egen web-CSS fra et eget theme.

    Nytt subpath-eksport `@sb1/indeks-tokens/generate` lar deg generere fargeskalaer i runtime — både i nettleseren og i en Node-backend — for å rethem-e farger «on-the-fly» (typisk `brand`). API-et: `buildColorScaleVariables(navn, farge)` gir en ferdig CSS-variabel-map for primitivene, `applyColorScaleVariables(element, variabler)` setter dem på et element, og `colorScaleVariablesToCss(variabler, { selector })` serialiserer dem til en CSS-streng. `colorjs.io` bundles inn, så eksporten har ingen ekstra runtime-avhengigheter. Typene `OriginColor` og `OriginScaleNames` re-eksporteres fra samme subpath, så du kan type dine egne kall uten å grave i interne stier. Merk: bruker du dette, blir `@sb1/indeks-tokens` en ekte `dependency` (ikke bare `devDependency`).

## 0.7.0

### Minor Changes

-   bee3cd1: Forenklet spacing- og font-systemet betraktelig. Spacing bruker nå faste px-verdier på tre mobile-first breakpoints (mobil, tablet fra `768px`, desktop fra `1024px`) i stedet for kontinuerlig fluid `clamp()`-skalering. De minste verdiene (`2xs`–`lg`) er like på alle breakpoints; kun `xl`–`5xl` øker på tablet og desktop. Ny `5xl`-spacing-token med tilhørende utility-klasser (`.ix-{m,p,gap}-5xl` + responsive varianter og `ix-stack`/`ix-grid` `gap="5xl"`), og `GapSize`-typen i React inkluderer nå `5xl`.

    Fontstørrelsen er nå fast 16px (`1rem`) og skalerer ikke lenger opp til 18px med skjermbredden. Overskriftsstørrelsene beholder samme modulære skala, men er nå faste rem-verdier. Alle spacing- og fontstørrelser er dermed endret — dobbeltsjekk flater på flere skjermstørrelser og density-moduser.

## 0.6.0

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

## 0.5.1

### Patch Changes

-   bc00000: Oppdater dark mode input farge

## 0.5.0

### Minor Changes

-   31fea2e: Legg til TextArea og oppdater TextField

    Gå mer bort fra BEM der det ikke trengs.
    Implementer IxField som wrapper inputkomponentene

## 0.4.18

### Patch Changes

-   090d027: Trigge bygg

## 0.4.17

### Patch Changes

-   52b0118: Trigg bygg

## 0.4.16

### Patch Changes

-   88af357: trigge bygg

## 0.4.15

### Patch Changes

-   954ac6e: Trigge bygg

## 0.4.14

### Patch Changes

-   5b6e379: Trigg bygg

## 0.4.13

### Patch Changes

-   59fa1cc: Trigg bygg

## 0.4.12

### Patch Changes

-   c4da976: Trigge bygg

## 0.4.11

### Patch Changes

-   f869f4e: trigge bygg

## 0.4.10

### Patch Changes

-   aaab805: Trigg bygg

## 0.4.9

### Patch Changes

-   f695cb3: trigg bygg

## 0.4.8

### Patch Changes

-   93b4c27: Trigger bygg

## 0.4.7

### Patch Changes

-   b5e9699: Trigg bygg

## 0.4.6

### Patch Changes

-   52af259: trigg build

## 0.4.5

### Patch Changes

-   455a8ad: Trigge bygg

## 0.4.4

### Patch Changes

-   9270342: Endre hvem som oppretter og godkjenner

## 0.4.3

### Patch Changes

-   fa9392c: Fix automerge and trigger build

## 0.4.2

### Patch Changes

-   b4570a0: Trigge bygg

## 0.4.1

### Patch Changes

-   9fce105: Trigge bygg for å se at release pipeline fungerer igjen

## 0.4.0

### Minor Changes

-   77fdff6: Fix npm publish
-   3a4b45d: Fix npm publish

### Patch Changes

-   a24b3f8: Fikse npm bygg

## 0.3.0

### Minor Changes

-   01a700c: Fikser publisering til npm

## 0.2.0

### Minor Changes

-   288ea64: Sette opp release til npm

## 0.1.1

### Patch Changes

-   0c13f36: Endring i tokens for å trigge utils og css?

## 0.1.0

### Minor Changes

-   4ee4990: Trigge release riktig

## 0.0.6

### Patch Changes

-   7b77949: Trigge bygg

## 0.0.5

### Patch Changes

-   3fcb365: Test 2

## 0.0.4

### Patch Changes

-   d73596a: Trigger release

## 0.0.3

### Patch Changes

-   fda6a83: Trigger bygg for å teste deploy
