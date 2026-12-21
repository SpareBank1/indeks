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
    const options: Record<string, string> = {};
    for (const arg of args) {
        const i = arg.indexOf('=');
        if (i > 0 && i < arg.length - 1) options[arg.slice(0, i)] = arg.slice(i + 1);
    }
    return options;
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

function runBuildColors(options: Record<string, string>, { cwd, version }: Env): void {
    if (!options.platform || !options.path) fail(USAGE);
    const builtThemes = options.theme ? [buildTheme(loadTheme(options.theme, cwd))] : themes.map(buildTheme);
    writeFiles(resolve(cwd, options.path), colorFiles(options.platform, builtThemes, version, { themeOnly: Boolean(options.theme) }));
}

/** Én skala, til en visning eller seksjon som skal ha en annen farge enn temaet. */
function runBuildScale(options: Record<string, string>, { cwd, stdout }: Env): void {
    if (!options.color) fail(USAGE);
    const name = (options.name ?? 'brand') as OriginScaleNames;
    if (!SCALES.includes(name)) fail(`Ukjent skala: ${name}. Bruk ${SCALES.join(', ')}.`);
    const format = options.format ?? 'css';
    if (!(FORMATS as readonly string[]).includes(format)) fail(`Ukjent format: ${format}. Bruk ${FORMATS.join(', ')}.`);

    const scaleVariables = buildColorScaleVariables(name, options.color as OriginColor);
    const output =
        format === 'json'
            ? JSON.stringify(scaleVariables, null, 2)
            : format === 'style'
              ? colorScaleVariablesToStyle(scaleVariables)
              : colorScaleVariablesToCss(scaleVariables, { selector: options.selector ?? ':root' });
    if (!options.path) return stdout(`${output}\n`);
    const file = resolve(cwd, options.path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${output}\n`);
}

const COMMANDS: Record<string, (options: Record<string, string>, env: Env) => void> = {
    'build-colors': runBuildColors,
    'build-scale': runBuildScale,
};

/** Alt lages før noe skrives, så en feil ikke etterlater halve resultater. Feil skrives til stderr. */
export function main(args: string[], overrides: Partial<Env> = {}): number {
    const env: Env = { cwd: process.cwd(), version: 'dev', stdout: (t) => process.stdout.write(t), ...overrides };
    const [verb, ...rest] = args;
    try {
        if (!verb || !COMMANDS[verb]) fail(`Ukjent kommando: ${verb ?? '(ingen)'}\n${USAGE}`);
        COMMANDS[verb](parseArgs(rest), env);
        return 0;
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        return 1;
    }
}
