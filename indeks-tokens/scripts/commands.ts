// Kommandoene i CLI-en: `build-colors` for et helt tema og `build-scale` for én skala.
// `main` returnerer exit-koden i stedet for å avslutte prosessen, så den kan testes direkte.

import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { themes } from '../themes';
import { sb1 } from '../themes/sb1';
import { OPTIONAL_SCALE_NAMES, REQUIRED_SCALE_NAMES, type OriginColor, type OriginScaleNames, type Theme } from '../themes/types';
import { buildTheme } from './colors';
import { colorFiles, PLATFORMS, writeFiles } from './colorFiles';
import { buildColorScaleVariables, colorScaleVariablesToCss, colorScaleVariablesToStyle } from './generate';

const SCALES: readonly OriginScaleNames[] = [...REQUIRED_SCALE_NAMES, ...OPTIONAL_SCALE_NAMES];
const FORMATS = ['css', 'style', 'json'] as const;
export const USAGE = [
    `Usage: build-colors platform=<${PLATFORMS.join('|')}> path=<output-path> [theme=<theme-file-path>]`,
    `       build-scale color=<hex|rgb()|hsl()> [name=<${SCALES.join('|')}>] [selector=<css-selector>] [format=<${FORMATS.join('|')}>] [path=<output-file>]`,
].join('\n');

/** En feil brukeren kan rette. `main` viser meldingen og gir exit 1. */
const fail = (message: string): never => {
    throw new Error(message);
};

type Env = { cwd: string; version: string; stdout: (text: string) => void };

/** Delt på første `=`, så verdier som `[data-ix-theme="a"]` beholder sine egne. */
function parseArgs(args: string[]): Record<string, string> {
    const arg: Record<string, string> = {};
    for (const a of args) {
        const i = a.indexOf('=');
        if (i > 0 && i < a.length - 1) arg[a.slice(0, i)] = a.slice(i + 1);
    }
    return arg;
}

/** Konsumentens tema er JSON, så CLI-en ikke trenger en TypeScript-runtime. Et navn som ikke er en sti, gir sb1. */
function loadTheme(path: string, cwd: string): Theme {
    if (!path.includes('.') && !path.includes('/')) return sb1;
    let theme: Theme | undefined;
    try {
        theme = JSON.parse(readFileSync(resolve(cwd, path), 'utf-8'));
    } catch (error) {
        fail(`Failed to load theme from ${path}: ${error}`);
    }
    if (!theme?.colors) fail(`Invalid theme file: ${path}. Must be JSON with a "colors" object.`);
    return theme!;
}

function runBuildColors(arg: Record<string, string>, { cwd, version }: Env): void {
    if (!arg.platform || !arg.path) fail(USAGE);
    const builtThemes = arg.theme ? [buildTheme(loadTheme(arg.theme, cwd))] : themes.map(buildTheme);
    writeFiles(resolve(cwd, arg.path), colorFiles(arg.platform, builtThemes, version, { themeOnly: Boolean(arg.theme) }));
}

/** Én skala, til en visning eller seksjon som skal ha en annen farge enn temaet. */
function runBuildScale(arg: Record<string, string>, { cwd, stdout }: Env): void {
    if (!arg.color) fail(USAGE);
    const name = (arg.name ?? 'brand') as OriginScaleNames;
    if (!SCALES.includes(name)) fail(`Ukjent skala: ${name}. Bruk ${SCALES.join(', ')}.`);
    const format = arg.format ?? 'css';
    if (!(FORMATS as readonly string[]).includes(format)) fail(`Ukjent format: ${format}. Bruk ${FORMATS.join(', ')}.`);

    const vars = buildColorScaleVariables(name, arg.color as OriginColor);
    const out =
        format === 'json'
            ? JSON.stringify(vars, null, 2)
            : format === 'style'
              ? colorScaleVariablesToStyle(vars)
              : colorScaleVariablesToCss(vars, { selector: arg.selector ?? ':root' });
    if (!arg.path) return stdout(`${out}\n`);
    const file = resolve(cwd, arg.path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${out}\n`);
}

const COMMANDS: Record<string, (arg: Record<string, string>, env: Env) => void> = {
    'build-colors': runBuildColors,
    'build-scale': runBuildScale,
};

/** Alt lages før noe skrives, så en feil ikke etterlater halve resultater. Feil skrives til stderr. */
export function main(args: string[], env: Partial<Env> = {}): number {
    const m: Env = { cwd: process.cwd(), version: 'dev', stdout: (t) => process.stdout.write(t), ...env };
    const [verb, ...rest] = args;
    try {
        if (!verb || !COMMANDS[verb]) fail(`Ukjent kommando: ${verb ?? '(ingen)'}\n${USAGE}`);
        COMMANDS[verb](parseArgs(rest), m);
        return 0;
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        return 1;
    }
}
