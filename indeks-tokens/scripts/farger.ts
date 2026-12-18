// Fargemodellen: skalaer fra temaets basisfarger, og semantiske farger som peker inn i dem.

import { ColorSpace, get, HSL, OKLab, OKLCH, parse, serialize, set, sRGB, sRGB_Linear, to, XYZ_D65 } from 'colorjs.io/fn';
import { DEFAULT_STEPS } from '../themes/types';
import type { OriginColor, OriginScaleNames, Theme, ThemeableProperties } from '../themes/types';
import { erDirekte, type Semantisk } from './tokens';

// Bare rommene vi trenger: input og output i sRGB (hex, rgb, hsl), skalaen i OKLCH, og veien mellom dem.
// Resten av colorjs blir da ikke med i generate.js og cli.js.
for (const rom of [XYZ_D65, sRGB_Linear, sRGB, HSL, OKLab, OKLCH]) ColorSpace.register(rom);

type Steg = (typeof DEFAULT_STEPS)[number];
export type Skala = Record<Steg, OriginColor>;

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
    lightness?: Partial<Record<Steg, number>>;
    /** Erstatter basisfargens chroma som toppverdi for hele kurven. */
    chroma?: number;
    /** Faktor som ganges inn i chroma per trinn. Standard 1. */
    chromaFactor?: Partial<Record<Steg, number>>;
};

/** Navnet på en primitiv: `brand.200` → `--ii-primitive-brand-200`. Eneste stedet prefikset står. */
export const primitivVariabel = (navn: string) => `--ii-primitive-${navn.replace(/\./g, '-')}`;

function lesFarge(farge: string) {
    try {
        return parse(farge);
    } catch {
        throw new Error(`Fargen «${farge}» har et format vi ikke støtter. Bruk hex, rgb() eller hsl().`);
    }
}

/** Chroma (OKLCH C) for en basisfarge, altså startverdien for `ColorScaleOptions.chroma`. */
export function getOriginChroma(originColor: OriginColor): number {
    return get(to(lesFarge(originColor), 'oklch'), 'c') || 0;
}

/**
 * Lysstyrken settes per trinn, chroma følger en sinuskurve, og fargetonen beholdes.
 * gray-0 er alltid hvit, uansett basisfarge.
 */
export function byggSkala(navn: string, origin: OriginColor, valg: ColorScaleOptions = {}): Skala {
    sjekkValg(valg);
    const basis = lesFarge(origin);
    const skala = {} as Skala;
    for (const steg of DEFAULT_STEPS) {
        const farge = set(to(basis, 'oklch'), {
            l: valg.lightness?.[steg] ?? DEFAULT_LIGHTNESS[steg],
            c: (c: number) =>
                Math.sin(DEFAULT_CHROMA[steg] * Math.PI) * (valg.chroma ?? c) * (valg.chromaFactor?.[steg] ?? 1),
        });
        skala[steg] = serialize(to(farge, 'srgb'), { format: 'hex' }) as OriginColor;
    }
    if (navn === 'gray') skala[0] = '#FFFFFF';
    return skala;
}

/** Ellers blir ugyldige tall til NaN eller stille feil farger. */
function sjekkValg({ lightness = {}, chroma, chromaFactor = {} }: ColorScaleOptions) {
    const tall = (felt: string, v: unknown, maks = Infinity) => {
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > maks)
            throw new Error(`${felt} må være et tall fra 0${maks === Infinity ? ' og oppover' : ` til ${maks}`}, fikk ${v}.`);
    };
    const trinn = (felt: string, verdier: object, maks?: number) => {
        for (const [steg, v] of Object.entries(verdier)) {
            if (!DEFAULT_STEPS.map(String).includes(steg))
                throw new Error(`${felt} har trinnet «${steg}», som ikke finnes. Trinnene er ${DEFAULT_STEPS.join(', ')}.`);
            tall(`${felt}[${steg}]`, v, maks);
        }
    };
    trinn('lightness', lightness, 1);
    trinn('chromaFactor', chromaFactor);
    if (chroma !== undefined) tall('chroma', chroma);
}

export type ByggetTema = {
    name: string;
    figmaName?: string;
    skalaer: Partial<Record<OriginScaleNames, Skala>>;
    themeable: ThemeableProperties;
};

export function byggTema(tema: Theme): ByggetTema {
    const skalaer: ByggetTema['skalaer'] = {};
    for (const [navn, farge] of Object.entries(tema.colors) as [OriginScaleNames, OriginColor][]) {
        if (farge) skalaer[navn] = byggSkala(navn, farge);
    }
    if (!skalaer.gray) throw new Error(`Temaet «${tema.name}» mangler skalaen gray.`);
    return { name: tema.name, figmaName: tema.figmaName, skalaer, themeable: tema.themeable ?? {} };
}

/** Slår opp referansene i temaets skalaer. Direkte fargeverdier står som de er. */
export function løsOpp(semantisk: Semantisk, tema: ByggetTema): Record<string, string> {
    const primitiver: Record<string, string> = {};
    for (const [skala, steg] of Object.entries(tema.skalaer))
        for (const [trinn, hex] of Object.entries(steg)) primitiver[`${skala}.${trinn}`] = hex;

    const ut: Record<string, string> = {};
    for (const [navn, ref] of Object.entries(semantisk)) {
        const direkte = erDirekte(ref);
        if (!direkte && !primitiver[ref])
            throw new Error(`Den semantiske fargen «${navn}» peker på «${ref}», som ikke finnes i temaet «${tema.name}».`);
        ut[navn] = direkte ? ref : primitiver[ref];
    }
    return ut;
}
