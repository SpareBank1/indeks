// Bygger hele pakken: CSS, Tailwind, Figma-JSON, CLI, generate og typer.

import { spawn } from 'child_process';
import { build, type BuildOptions } from 'esbuild';
import { readFileSync, renameSync, rmSync } from 'fs';
import { dirname, join, resolve } from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';
import postcssConfig from '../../postcss.config.js';
import { themes } from '../themes';
import { buildTheme } from './colors';
import { colorFiles, writeFiles } from './colorFiles';
import type { OutputFiles } from './platforms';
import { readTokens } from './read';
import { tailwindTokens, tokenCssBlocks } from './web';

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fromPackage = (...parts: string[]) => join(packageDir, ...parts);
const version: string = JSON.parse(readFileSync(fromPackage('package.json'), 'utf-8')).version;

// Alt lages før noe skrives, så et bygg som feiler ikke etterlater halve resultater.
const tokensByType = readTokens(fromPackage('tokens'));
const builtThemes = themes.map(buildTheme);
const webFiles = colorFiles('web', builtThemes, version);
const figmaFiles = colorFiles('figma', builtThemes, version);

function requireFile(files: OutputFiles, name: string): string {
    const content = files[name];
    if (content === undefined) throw new Error(`Bygget mangler ${name}. Finnes temaet i themes/?`);
    return content;
}

// TypeScript er det tyngste å laste, så typene lages i en egen prosess mens resten bygger.
// De legges i .build først og flyttes til dist når alt har gått bra.
const typesDir = fromPackage('.build/types');
rmSync(typesDir, { recursive: true, force: true });
const tsc = spawn(fromPackage('node_modules/.bin/tsc'), ['-p', fromPackage('scripts/tsconfig.json'), '--outDir', typesDir], {
    stdio: 'inherit',
});
const typesBuilt = new Promise<void>((ok, error) => {
    tsc.on('error', error);
    tsc.on('exit', (code, signal) => (code === 0 ? ok() : error(new Error(`tsc feilet (${signal ?? code})`))));
});

// Den felles postcss-configen gir nettleserstøtte etter .browserslistrc og minifisering.
// `from` brukes bare til å finne .browserslistrc oppover fra pakka.
const { plugins } = postcssConfig({ env: process.env.NODE_ENV });
const css = async (content: string[], out: string) =>
    (await postcss(plugins).process(content.join('\n'), { from: fromPackage(out), to: fromPackage(out), map: false })).css;

const bundle = async (opts: BuildOptions) => (await build({ ...opts, bundle: true, format: 'esm', write: false, logLevel: 'warning' })).outputFiles[0].text;

let distFiles: OutputFiles;
try {
    const [index, tailwind, cli, generate] = await Promise.all([
        // index.css har alltid sb1 som standardtema.
        css([...tokenCssBlocks(version, tokensByType), requireFile(webFiles, 'themes/sb1.css'), requireFile(webFiles, 'colors.css')], 'dist/index.css'),
        // Tailwind-temaet holdes utenfor index.css, så @theme ikke lekker til alle konsumenter.
        css([tailwindTokens(version, tokensByType), requireFile(webFiles, 'tailwind-colors.css')], 'dist/tailwind.css'),
        bundle({
            entryPoints: [fromPackage('scripts/cli.ts')],
            platform: 'node',
            banner: { js: '#!/usr/bin/env node' },
            define: { __PKG_VERSION__: JSON.stringify(version) },
        }),
        bundle({ entryPoints: [fromPackage('scripts/generate.ts')], platform: 'neutral' }),
        typesBuilt,
    ]);
    distFiles = { 'index.css': index, 'tailwind.css': tailwind, 'cli.js': cli, 'generate.js': generate };
} catch (error) {
    // Ellers skriver tsc typene etter at bygget har feilet.
    tsc.kill();
    throw error;
}

rmSync(fromPackage('dist'), { recursive: true, force: true });
rmSync(fromPackage('.build/css'), { recursive: true, force: true });
writeFiles(fromPackage('dist'), distFiles);
renameSync(typesDir, fromPackage('dist/types'));
// Temafilene leses av indeks-eksempel, og Figma-JSON-en er versjonskontrollert.
writeFiles(fromPackage('.build/css'), Object.fromEntries(Object.entries(webFiles).filter(([file]) => file.startsWith('themes/'))));
writeFiles(fromPackage('tokens/colors/from-code'), figmaFiles);
