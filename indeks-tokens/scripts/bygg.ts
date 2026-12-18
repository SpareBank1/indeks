// Bygger hele pakken: CSS, Tailwind, Figma-JSON, CLI, generate og typer.

import { spawn } from 'child_process';
import { build, type BuildOptions } from 'esbuild';
import { readFileSync, renameSync, rmSync } from 'fs';
import { dirname, join, resolve } from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';
import postcssConfig from '../../postcss.config.js';
import { themes } from '../themes';
import { byggTema } from './farger';
import { fargefiler, skriv } from './fargefiler';
import type { Filer } from './plattformer';
import { lesTokens } from './les';
import { tailwindTokens, tokenCss } from './web';

const pakke = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fra = (...deler: string[]) => join(pakke, ...deler);
const versjon: string = JSON.parse(readFileSync(fra('package.json'), 'utf-8')).version;

// Alt lages før noe skrives, så et bygg som feiler ikke etterlater halve resultater.
const trær = lesTokens(fra('tokens'));
const temaer = themes.map(byggTema);
const web = fargefiler('web', temaer, versjon);
const figmafiler = fargefiler('figma', temaer, versjon);

function hent(filer: Filer, navn: string): string {
    const innhold = filer[navn];
    if (innhold === undefined) throw new Error(`Bygget mangler ${navn}. Finnes temaet i themes/?`);
    return innhold;
}

// TypeScript er det tyngste å laste, så typene lages i en egen prosess mens resten bygger.
// De legges i .build først og flyttes til dist når alt har gått bra.
const typemappe = fra('.build/types');
rmSync(typemappe, { recursive: true, force: true });
const tsc = spawn(fra('node_modules/.bin/tsc'), ['-p', fra('scripts/tsconfig.json'), '--outDir', typemappe], {
    stdio: 'inherit',
});
const typer = new Promise<void>((ok, feil) => {
    tsc.on('error', feil);
    tsc.on('exit', (kode, signal) => (kode === 0 ? ok() : feil(new Error(`tsc feilet (${signal ?? kode})`))));
});

// Den felles postcss-configen gir nettleserstøtte etter .browserslistrc og minifisering.
// `from` brukes bare til å finne .browserslistrc oppover fra pakka.
const { plugins } = postcssConfig({ env: process.env.NODE_ENV });
const css = async (innhold: string[], ut: string) =>
    (await postcss(plugins).process(innhold.join('\n'), { from: fra(ut), to: fra(ut), map: false })).css;

const bundle = async (opsjoner: BuildOptions) => (await build({ ...opsjoner, bundle: true, format: 'esm', write: false, logLevel: 'warning' })).outputFiles[0].text;

let dist: Filer;
try {
    const [index, tailwind, cli, generate] = await Promise.all([
        // index.css har alltid sb1 som standardtema.
        css([...tokenCss(versjon, trær), hent(web, 'themes/sb1.css'), hent(web, 'colors.css')], 'dist/index.css'),
        // Tailwind-temaet holdes utenfor index.css, så @theme ikke lekker til alle konsumenter.
        css([tailwindTokens(versjon, trær), hent(web, 'tailwind-colors.css')], 'dist/tailwind.css'),
        bundle({
            entryPoints: [fra('scripts/cli.ts')],
            platform: 'node',
            banner: { js: '#!/usr/bin/env node' },
            define: { __PKG_VERSION__: JSON.stringify(versjon) },
        }),
        bundle({ entryPoints: [fra('scripts/generate.ts')], platform: 'neutral' }),
        typer,
    ]);
    dist = { 'index.css': index, 'tailwind.css': tailwind, 'cli.js': cli, 'generate.js': generate };
} catch (feil) {
    // Ellers skriver tsc typene etter at bygget har feilet.
    tsc.kill();
    throw feil;
}

rmSync(fra('dist'), { recursive: true, force: true });
rmSync(fra('.build/css'), { recursive: true, force: true });
skriv(fra('dist'), dist);
renameSync(typemappe, fra('dist/types'));
// Temafilene leses av indeks-eksempel, og Figma-JSON-en er versjonskontrollert.
skriv(fra('.build/css'), Object.fromEntries(Object.entries(web).filter(([fil]) => fil.startsWith('themes/'))));
skriv(fra('tokens/colors/from-code'), figmafiler);
