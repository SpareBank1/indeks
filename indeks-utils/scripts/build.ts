// Bygger dist/index.css og dist/tailwind.css fra token-modellen i indeks-tokens og css/.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';
import postcssConfig from '../../postcss.config.js';
import light from '../../indeks-tokens/tokens/colors/from-figma/02 Semantic colors.Light.json';
import { readTokens } from '../../indeks-tokens/scripts/read';
import { flattenSemantic, generatedHeader } from '../../indeks-tokens/scripts/tokens';
import { colorClasses, TAILWIND_SCALES, tailwindTheme, tokenClasses } from './classes';

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fromPackage = (...parts: string[]) => join(packageDir, ...parts);
const tokensPackageDir = fromPackage('../indeks-tokens');
const version: string = JSON.parse(readFileSync(join(tokensPackageDir, 'package.json'), 'utf-8')).version;

// index.css i pakkeroten importerer denne og css/index.css, så postcss-import kan slå dem sammen.
const utilityCss = [generatedHeader(version), ...colorClasses(flattenSemantic(light)), ...tokenClasses(readTokens(join(tokensPackageDir, 'tokens')))];
rmSync(fromPackage('.build'), { recursive: true, force: true });
mkdirSync(fromPackage('.build/css'), { recursive: true });
writeFileSync(fromPackage('.build/css/index.css'), utilityCss.join('\n'));

const scales = TAILWIND_SCALES.map((scale) => ({ ...scale, css: readFileSync(fromPackage(scale.file), 'utf-8') }));

const { plugins } = postcssConfig({ env: process.env.NODE_ENV });
const css = async (content: string, out: string) =>
    (await postcss(plugins).process(content, { from: fromPackage('index.css'), to: fromPackage(out), map: false })).css;

// dist skrives først når begge har gått bra.
const [index, tailwind] = await Promise.all([
    css(readFileSync(fromPackage('index.css'), 'utf-8'), 'dist/index.css'),
    // Tailwind-temaet holdes utenfor index.css, så @theme ikke lekker til alle konsumenter.
    css(tailwindTheme(version, scales), 'dist/tailwind.css'),
]);
rmSync(fromPackage('dist'), { recursive: true, force: true });
mkdirSync(fromPackage('dist'));
writeFileSync(fromPackage('dist/index.css'), index);
writeFileSync(fromPackage('dist/tailwind.css'), tailwind);
