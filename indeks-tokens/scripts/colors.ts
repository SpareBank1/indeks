// Fargemodellen: skalaer fra temaets basisfarger, og semantiske farger som peker inn i dem.

import { ColorSpace, get, HSL, OKLab, OKLCH, parse, serialize, set, sRGB, sRGB_Linear, to, XYZ_D65 } from 'colorjs.io/fn';
import { DEFAULT_STEPS } from '../themes/types';
import type { OriginColor, OriginScaleNames, Theme, ThemeableProperties } from '../themes/types';
import { isColorValue, type SemanticRefs } from './tokens';

// Bare rommene vi trenger: input og output i sRGB (hex, rgb, hsl), skalaen i OKLCH, og veien mellom dem.
// Resten av colorjs blir da ikke med i generate.js og cli.js.
for (const space of [XYZ_D65, sRGB_Linear, sRGB, HSL, OKLab, OKLCH]) ColorSpace.register(space);

type Step = (typeof DEFAULT_STEPS)[number];
/** Én skala: trinn → hex, som `{ 0: '#fffaf9', 50: '#…', …, 950: '#…' }`. */
export type Scale = Record<Step, OriginColor>;

export const DEFAULT_CHROMA = {
    0: 0.01,
    50: 0.02,
    100: 0.03,
    150: 0.05,
    200: 0.08,
    250: 0.14,
    300: 0.21,
    350: 0.29,
    400: 0.39,
    450: 0.49,
    500: 0.59,
    550: 0.65,
    600: 0.68,
    650: 0.65,
    700: 0.58,
    750: 0.48,
    800: 0.36,
    850: 0.22,
    900: 0.1,
    950: 0.03,
};

export const DEFAULT_LIGHTNESS = {
    '0': 0.99,
    '50': 0.9820951504625667,
    '100': 0.9693508410453796,
    '150': 0.9508844480599062,
    '200': 0.9258814729177034,
    '250': 0.8936370469937818,
    '300': 0.8506516916419451,
    '350': 0.7988509641666537,
    '400': 0.7364798645152209,
    '450': 0.6674381446838379,
    '500': 0.5968936773446889,
    '550': 0.5264686441729561,
    '600': 0.46159937419212205,
    '650': 0.4032662729116586,
    '700': 0.3500117288322116,
    '750': 0.3040197173871386,
    '800': 0.265156466960907,
    '850': 0.22874000701811523,
    '900': 0.19738369594328103,
    '950': 0.17,
};

/** Valgfrie justeringer av en skala. Uten dem bygges skalaen som i temaet. */
export type ColorScaleOptions = {
    /** Overstyrer lysstyrken (OKLCH L, 0–1) per trinn. */
    lightness?: Partial<Record<Step, number>>;
    /** Erstatter basisfargens chroma som toppverdi for hele kurven. */
    chroma?: number;
    /** Faktor som ganges inn i chroma per trinn. Standard 1. */
    chromaFactor?: Partial<Record<Step, number>>;
};

/** Navnet på en primitiv: `brand.200` → `--ii-primitive-brand-200`. Eneste stedet prefikset står. */
export const primitiveVariable = (name: string) => `--ii-primitive-${name.replace(/\./g, '-')}`;

function parseColor(input: string) {
    try {
        return parse(input);
    } catch {
        throw new Error(`Fargen «${input}» har et format vi ikke støtter. Bruk hex, rgb() eller hsl().`);
    }
}

/** Chroma (OKLCH C) for en basisfarge, altså startverdien for `ColorScaleOptions.chroma`. */
export function getOriginChroma(originColor: OriginColor): number {
    return get(to(parseColor(originColor), 'oklch'), 'c') || 0;
}

/**
 * Lysstyrken settes per trinn, chroma følger en sinuskurve, og fargetonen beholdes.
 * gray-0 er alltid hvit, uansett basisfarge.
 */
export function buildScale(name: string, origin: OriginColor, options: ColorScaleOptions = {}): Scale {
    checkOptions(options);
    const base = parseColor(origin);
    const scale = {} as Scale;
    for (const step of DEFAULT_STEPS) {
        const stepColor = set(to(base, 'oklch'), {
            l: options.lightness?.[step] ?? DEFAULT_LIGHTNESS[step],
            c: (c: number) =>
                Math.sin(DEFAULT_CHROMA[step] * Math.PI) * (options.chroma ?? c) * (options.chromaFactor?.[step] ?? 1),
        });
        scale[step] = serialize(to(stepColor, 'srgb'), { format: 'hex' }) as OriginColor;
    }
    if (name === 'gray') scale[0] = '#FFFFFF';
    return scale;
}

/** Ellers blir ugyldige tall til NaN eller stille feil farger. */
function checkOptions({ lightness = {}, chroma, chromaFactor = {} }: ColorScaleOptions) {
    const checkNumber = (field: string, v: unknown, max = Infinity) => {
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max)
            throw new Error(`${field} må være et tall fra 0${max === Infinity ? ' og oppover' : ` til ${max}`}, fikk ${v}.`);
    };
    const checkSteps = (field: string, values: object, max?: number) => {
        for (const [step, v] of Object.entries(values)) {
            if (!DEFAULT_STEPS.map(String).includes(step))
                throw new Error(`${field} har trinnet «${step}», som ikke finnes. Trinnene er ${DEFAULT_STEPS.join(', ')}.`);
            checkNumber(`${field}[${step}]`, v, max);
        }
    };
    checkSteps('lightness', lightness, 1);
    checkSteps('chromaFactor', chromaFactor);
    if (chroma !== undefined) checkNumber('chroma', chroma);
}

/**
 * Et tema med ferdige skalaer: basisfargene er bygget ut til 20 trinn hver.
 *
 * @example
 * { name: 'sb1', figmaName: 'SpareBank 1', scales: { brand: { 0: '#fffaf9', …, 950: '#0b1d33' }, … }, themeable: {} }
 */
export type GeneratedTheme = {
    name: string;
    figmaName?: string;
    scales: Partial<Record<OriginScaleNames, Scale>>;
    themeable: ThemeableProperties;
};

export function buildTheme(theme: Theme): GeneratedTheme {
    const scales: GeneratedTheme['scales'] = {};
    for (const [name, baseColor] of Object.entries(theme.colors) as [OriginScaleNames, OriginColor][]) {
        if (baseColor) scales[name] = buildScale(name, baseColor);
    }
    if (!scales.gray) throw new Error(`Temaet «${theme.name}» mangler skalaen gray.`);
    return { name: theme.name, figmaName: theme.figmaName, scales, themeable: theme.themeable ?? {} };
}

/**
 * De semantiske fargene med hex i stedet for referanser, for ett tema.
 *
 * @example
 * { 'background.default': '#fffbf9', 'fill.main.default': '#0058a6' }
 */
export type ResolvedColors = Record<string, string>;

/** Slår opp referansene i temaets skalaer. Direkte fargeverdier står som de er. */
export function resolveRefs(refs: SemanticRefs, theme: GeneratedTheme): ResolvedColors {
    const hexByPrimitive: Record<string, string> = {};
    for (const [scaleName, scale] of Object.entries(theme.scales))
        for (const [step, hex] of Object.entries(scale)) hexByPrimitive[`${scaleName}.${step}`] = hex;

    const hexByName: ResolvedColors = {};
    for (const [name, ref] of Object.entries(refs)) {
        const direct = isColorValue(ref);
        if (!direct && !hexByPrimitive[ref])
            throw new Error(`Den semantiske fargen «${name}» peker på «${ref}», som ikke finnes i temaet «${theme.name}».`);
        hexByName[name] = direct ? ref : hexByPrimitive[ref];
    }
    return hexByName;
}
