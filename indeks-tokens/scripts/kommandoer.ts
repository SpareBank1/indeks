// Kommandoene i CLI-en: `build-colors` for et helt tema og `build-scale` for én skala.
// `main` returnerer exit-koden i stedet for å avslutte prosessen, så den kan testes direkte.

import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { themes } from '../themes';
import { sb1 } from '../themes/sb1';
import { OPTIONAL_SCALE_NAMES, REQUIRED_SCALE_NAMES, type OriginColor, type OriginScaleNames, type Theme } from '../themes/types';
import { byggTema } from './farger';
import { fargefiler, PLATTFORMER, skriv } from './fargefiler';
import { buildColorScaleVariables, colorScaleVariablesToCss, colorScaleVariablesToStyle } from './generate';

const SKALAER: readonly OriginScaleNames[] = [...REQUIRED_SCALE_NAMES, ...OPTIONAL_SCALE_NAMES];
const FORMATER = ['css', 'style', 'json'] as const;
export const BRUK = [
    `Usage: build-colors platform=<${PLATTFORMER.join('|')}> path=<output-path> [theme=<theme-file-path>]`,
    `       build-scale color=<hex|rgb()|hsl()> [name=<${SKALAER.join('|')}>] [selector=<css-selector>] [format=<${FORMATER.join('|')}>] [path=<output-file>]`,
].join('\n');

/** En feil brukeren kan rette. `main` viser meldingen og gir exit 1. */
const stopp = (melding: string): never => {
    throw new Error(melding);
};

type Miljø = { cwd: string; versjon: string; stdout: (tekst: string) => void };

/** Delt på første `=`, så verdier som `[data-ix-theme="a"]` beholder sine egne. */
function lesArgumenter(args: string[]): Record<string, string> {
    const arg: Record<string, string> = {};
    for (const a of args) {
        const i = a.indexOf('=');
        if (i > 0 && i < a.length - 1) arg[a.slice(0, i)] = a.slice(i + 1);
    }
    return arg;
}

/** Konsumentens tema er JSON, så CLI-en ikke trenger en TypeScript-runtime. Et navn som ikke er en sti, gir sb1. */
function lastTema(sti: string, cwd: string): Theme {
    if (!sti.includes('.') && !sti.includes('/')) return sb1;
    let tema: Theme | undefined;
    try {
        tema = JSON.parse(readFileSync(resolve(cwd, sti), 'utf-8'));
    } catch (feil) {
        stopp(`Failed to load theme from ${sti}: ${feil}`);
    }
    if (!tema?.colors) stopp(`Invalid theme file: ${sti}. Must be JSON with a "colors" object.`);
    return tema!;
}

function buildColors(arg: Record<string, string>, { cwd, versjon }: Miljø): void {
    if (!arg.platform || !arg.path) stopp(BRUK);
    if (!(PLATTFORMER as readonly string[]).includes(arg.platform)) stopp(`Ukjent plattform: ${arg.platform}\n${BRUK}`);
    const temaer = arg.theme ? [byggTema(lastTema(arg.theme, cwd))] : themes.map(byggTema);
    skriv(resolve(cwd, arg.path), fargefiler(arg.platform, temaer, versjon, { bareTema: Boolean(arg.theme) }));
}

/** Én skala, til en visning eller seksjon som skal ha en annen farge enn temaet. */
function buildScale(arg: Record<string, string>, { cwd, stdout }: Miljø): void {
    if (!arg.color) stopp(BRUK);
    const navn = (arg.name ?? 'brand') as OriginScaleNames;
    if (!SKALAER.includes(navn)) stopp(`Ukjent skala: ${navn}. Bruk ${SKALAER.join(', ')}.`);
    const format = arg.format ?? 'css';
    if (!(FORMATER as readonly string[]).includes(format)) stopp(`Ukjent format: ${format}. Bruk ${FORMATER.join(', ')}.`);

    const vars = buildColorScaleVariables(navn, arg.color as OriginColor);
    const ut =
        format === 'json'
            ? JSON.stringify(vars, null, 2)
            : format === 'style'
              ? colorScaleVariablesToStyle(vars)
              : colorScaleVariablesToCss(vars, { selector: arg.selector ?? ':root' });
    if (!arg.path) return stdout(`${ut}\n`);
    const fil = resolve(cwd, arg.path);
    mkdirSync(dirname(fil), { recursive: true });
    writeFileSync(fil, `${ut}\n`);
}

const KOMMANDOER: Record<string, (arg: Record<string, string>, miljø: Miljø) => void> = {
    'build-colors': buildColors,
    'build-scale': buildScale,
};

/** Alt lages før noe skrives, så en feil ikke etterlater halve resultater. Feil skrives til stderr. */
export function main(args: string[], miljø: Partial<Miljø> = {}): number {
    const m: Miljø = { cwd: process.cwd(), versjon: 'dev', stdout: (t) => process.stdout.write(t), ...miljø };
    const [verb, ...rest] = args;
    try {
        if (!verb || !KOMMANDOER[verb]) stopp(`Ukjent kommando: ${verb ?? '(ingen)'}\n${BRUK}`);
        KOMMANDOER[verb](lesArgumenter(rest), m);
        return 0;
    } catch (feil) {
        console.error(feil instanceof Error ? feil.message : String(feil));
        return 1;
    }
}
