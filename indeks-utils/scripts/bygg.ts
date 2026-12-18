// Bygger dist/index.css og dist/tailwind.css fra token-modellen i indeks-tokens og css/.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';
import postcssConfig from '../../postcss.config.js';
import light from '../../indeks-tokens/tokens/colors/from-figma/02 Semantic colors.Light.json';
import { lesTokens } from '../../indeks-tokens/scripts/les';
import { flatSemantisk, topptekst } from '../../indeks-tokens/scripts/tokens';
import { fargeklasser, TAILWINDSKALAER, tailwindTema, tokenKlasser } from './klasser';

const pakke = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fra = (...deler: string[]) => join(pakke, ...deler);
const tokens = fra('../indeks-tokens');
const versjon: string = JSON.parse(readFileSync(join(tokens, 'package.json'), 'utf-8')).version;

// index.css i pakkeroten importerer denne og css/index.css, så postcss-import kan slå dem sammen.
const generert = [topptekst(versjon), ...fargeklasser(flatSemantisk(light)), ...tokenKlasser(lesTokens(join(tokens, 'tokens')))];
rmSync(fra('.build'), { recursive: true, force: true });
mkdirSync(fra('.build/css'), { recursive: true });
writeFileSync(fra('.build/css/index.css'), generert.join('\n'));

const skalaer = TAILWINDSKALAER.map((s) => ({ ...s, css: readFileSync(fra(s.fil), 'utf-8') }));

const { plugins } = postcssConfig({ env: process.env.NODE_ENV });
const css = async (innhold: string, ut: string) =>
    (await postcss(plugins).process(innhold, { from: fra('index.css'), to: fra(ut), map: false })).css;

// dist skrives først når begge har gått bra.
const [index, tailwind] = await Promise.all([
    css(readFileSync(fra('index.css'), 'utf-8'), 'dist/index.css'),
    // Tailwind-temaet holdes utenfor index.css, så @theme ikke lekker til alle konsumenter.
    css(tailwindTema(versjon, skalaer), 'dist/tailwind.css'),
]);
rmSync(fra('dist'), { recursive: true, force: true });
mkdirSync(fra('dist'));
writeFileSync(fra('dist/index.css'), index);
writeFileSync(fra('dist/tailwind.css'), tailwind);
