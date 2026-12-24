# @sb1/indeks-tokens

Design tokens for Indeks designsystemet. Denne pakken inneholder farger, spacing, typografi og andre designtokens som brukes i hele designsystemet.

## 📦 Del av Indeks

Denne pakken er en del av [Indeks designsystemet](https://github.com/SpareBank1/indeks) og brukes under bygging av:

- **@sb1/indeks-css** - CSS-biblioteket (inlines tokens inn i bundlet CSS)
- **@sb1/indeks-utils** - CSS utility-klasser

## 💡 Bør du installere denne pakken?

**Nei, sannsynligvis ikke.** I de fleste tilfeller bør du bruke pakken `indeks-css` (se under for installasjon)

`@sb1/indeks-css` inkluderer allerede alle tokens og utils, så du trenger ikke å installere dem separat.

## ⚙️ Når bør du installere denne pakken?

Du trenger kun å installere `@sb1/indeks-tokens` hvis du:

1. **Skal bruke tokens direkte** i dine egne CSS-filer
2. **Bygger egne verktøy** som trenger tilgang til token-data
3. **Trenger TypeScript-typer** for tokens

**OBS:** Du trenger ikke installere pakken for å generere fargetokens. Kommandoene kjøres direkte med `npx` (se [under](#generér-fargetokens)).

## 📥 Installasjon

Via CDN (anbefalt):

```html
<link rel="stylesheet" href="https://cdn.sparebank1.no/indeks/css/<versjon>/index.css" />
```

Via npm:

```bash
npm install @sb1/indeks-tokens
```

## 🎨 Bruk

### Importer CSS-tokens

```css
@import '@sb1/indeks-tokens';
```

### Generér fargetokens

`build-colors` lager fargene for en plattform, og `build-scale` lager én fargeskala:

```bash
npx @sb1/indeks-tokens@<versjon> build-colors platform=<figma|web|android|ios> path=<utmappe> [theme=<temafil.json>]
npx @sb1/indeks-tokens@<versjon> build-scale color=<hex|rgb()|hsl()> [name=<skala>] [selector=<css-selektor>] [format=<css|style|json>] [path=<fil>]
```

Uten `theme=` brukes SpareBank 1-temaet. Se [Egne temaer](https://beta.design.sparebank1.no/docs/grunnleggende/tokens/egne-temaer), [Farger for Web](https://beta.design.sparebank1.no/docs/grunnleggende/tokens/farger-web) og [Farger for Native](https://beta.design.sparebank1.no/docs/grunnleggende/tokens/farger-native).

## 🔗 Relaterte pakker

- [@sb1/indeks-css](https://www.npmjs.com/package/@sb1/indeks-css) - Komplett CSS-bibliotek (anbefalt)
- [@sb1/indeks-utils](https://www.npmjs.com/package/@sb1/indeks-utils) - CSS utility-klasser
- [@sb1/indeks-react](https://www.npmjs.com/package/@sb1/indeks-react) - React-komponenter

## 📚 Dokumentasjon

Full dokumentasjon finnes på:
**[beta.design.sparebank1.no](https://beta.design.sparebank1.no)**

## 📄 Lisens

MIT
