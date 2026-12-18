// Fargefilene per plattform. Delt av bygget og CLI-en, så begge gir det samme.

import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import dark from '../tokens/colors/from-figma/02 Semantic colors.Dark.json';
import light from '../tokens/colors/from-figma/02 Semantic colors.Light.json';
import { løsOpp, type ByggetTema } from './farger';
import { flatSemantisk, sjekkSammeNøkler } from './tokens';
import { android, figma, ios, type Filer } from './plattformer';
import { semantiskCss, tailwindFarger, temaCss } from './web';

// Leses først når de trengs, så Figma-temaene ikke avhenger av de semantiske fargene.
// Sjekken gjelder alle plattformer: en farge som bare finnes i én modus, gir ellers stille feil.
function semantisk({ light, dark }: SemantiskeFiler) {
    const lys = flatSemantisk(light);
    const mørk = flatSemantisk(dark);
    sjekkSammeNøkler(lys, mørk);
    return { lys, mørk };
}

type SemantiskeFiler = { light: { color?: unknown }; dark: { color?: unknown } };

export const PLATTFORMER = ['figma', 'web', 'android', 'ios'] as const;

/**
 * Native-plattformene får det første temaet med ferdige hex-verdier, web og Figma får alle.
 * `bareTema` gir bare temafilene på web, til et eget tema: det semantiske laget kommer da fra
 * pakken eller CDN, så det følger versjonen siden bruker. `semantiske` er for testene.
 */
export function fargefiler(
    plattform: string,
    temaer: ByggetTema[],
    versjon: string,
    { bareTema = false, semantiske = { light, dark } as SemantiskeFiler } = {},
): Filer {
    const native = () => {
        const [tema] = temaer;
        const { lys, mørk } = semantisk(semantiske);
        return { light: løsOpp(lys, tema), dark: løsOpp(mørk, tema) };
    };
    switch (plattform) {
        case 'figma':
            return figma(temaer);
        case 'web': {
            const temafiler = Object.fromEntries(temaer.map((t) => [`themes/${t.name}.css`, temaCss(t)]));
            if (bareTema) return temafiler;
            const { lys, mørk } = semantisk(semantiske);
            return { ...temafiler, 'colors.css': semantiskCss(lys, mørk), 'tailwind-colors.css': tailwindFarger(lys) };
        }
        case 'android':
            return android(native(), versjon);
        case 'ios':
            return ios(native(), versjon);
        default:
            throw new Error(`Ukjent plattform: ${plattform}. Bruk ${PLATTFORMER.join(', ')}.`);
    }
}

export function skriv(mappe: string, filer: Filer): void {
    for (const [fil, innhold] of Object.entries(filer)) {
        const sti = join(mappe, fil);
        mkdirSync(dirname(sti), { recursive: true });
        writeFileSync(sti, innhold);
    }
}
