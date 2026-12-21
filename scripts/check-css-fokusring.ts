#!/usr/bin/env node

/* Sjekker at fokusringen er usynlig i hvile også med tvungne farger (ADR-DS-015).
 *
 * Med tvungne farger får outline systemets tekstfarge, også når den er `transparent`.
 * En ring som ligger klar i hvile, blir da en synlig ramme hele tiden. Derfor leser
 * outline-stilen i hvile --ix-outline-style-default, som er `none` med tvungne farger
 * (se reset.css), og fokusregelen setter `outline-style: solid` selv.
 *
 * Feiler på:
 *   hvile        `outline: … solid transparent`. Bruk var(--ix-outline-style-default, solid)
 *   fokusfarge   `outline-color: var(--ix-color-border-focus-default)` uten
 *                --ix-outline-color-focus foran, som gir Highlight med tvungne farger
 *   fokusstil    fokusfargen satt uten `outline-style: solid` i samme regel. Da får
 *                komponenten ingen ring med tvungne farger
 *   transparent  `outline-color: transparent`. Den blir synlig med tvungne farger.
 *                Bruk `outline-style: none`
 *
 * --fix retter de tre første. `transparent` må vurderes for hånd.
 *
 * Bruk: node ../scripts/check-css-fokusring.ts [--fix] <css-mappe...>
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import postcss, { type Declaration, type Root } from 'postcss';

export type Regel = 'hvile' | 'fokusfarge' | 'fokusstil' | 'transparent';

export type Brudd = { fil: string; linje: number; regel: Regel; verdi: string };

const MELDING: Record<Regel, string> = {
    hvile: 'outline i hvile skal bruke var(--ix-outline-style-default, solid)',
    fokusfarge: 'fokusfargen skal være var(--ix-outline-color-focus, var(--ix-color-border-focus-default))',
    fokusstil: 'regelen som setter fokusfargen, må også sette outline-style: solid',
    transparent: 'outline-color: transparent blir synlig med tvungne farger, bruk outline-style: none',
};

const FOKUS = 'var(--ix-color-border-focus-default)';
const FOKUS_NY = `var(--ix-outline-color-focus, ${FOKUS})`;
const STIL_NY = 'var(--ix-outline-style-default, solid)';
const HVILE = /(^|\s)solid(\s+transparent)(\s|$)/;

/** Uten mellomrom rundt komma og parenteser, så formateringen ikke avgjør. */
export const normaliser = (verdi: string) =>
    verdi
        .replace(/\s+/g, ' ')
        .replace(/\s*([(),])\s*/g, '$1')
        .trim();

function harSolidStil(decl: Declaration): boolean {
    let funnet = false;
    decl.parent?.each((node) => {
        if (node.type === 'decl' && node.prop === 'outline-style' && normaliser(node.value) === 'solid') funnet = true;
    });
    return funnet;
}

/** Finner brudd i én fil. Med fiks = true rettes de som kan rettes, og bare resten returneres. */
export function sjekk(root: Root, fil: string, fiks = false): Brudd[] {
    const brudd: Brudd[] = [];
    const meld = (decl: Declaration, regel: Regel) =>
        brudd.push({ fil, linje: decl.source?.start?.line ?? 0, regel, verdi: `${decl.prop}: ${decl.value}` });

    root.walkDecls((decl) => {
        if (decl.prop === 'outline' && HVILE.test(decl.value)) {
            if (fiks) decl.value = decl.value.replace(HVILE, `$1${STIL_NY}$2$3`);
            else meld(decl, 'hvile');
        }

        if (decl.prop !== 'outline-color') return;
        const verdi = normaliser(decl.value);

        if (verdi === 'transparent') {
            meld(decl, 'transparent');
            return;
        }

        if (verdi === normaliser(FOKUS)) {
            if (fiks) decl.value = FOKUS_NY;
            else meld(decl, 'fokusfarge');
        }

        if (normaliser(decl.value) === normaliser(FOKUS_NY) && !harSolidStil(decl)) {
            if (fiks) decl.cloneBefore({ prop: 'outline-style', value: 'solid' });
            else meld(decl, 'fokusstil');
        }
    });

    return brudd;
}

function cssFiler(mappe: string): string[] {
    return readdirSync(mappe).flatMap((navn) => {
        const sti = join(mappe, navn);
        if (statSync(sti).isDirectory()) return cssFiler(sti);
        return navn.endsWith('.css') ? [sti] : [];
    });
}

function main(args: string[]): number {
    const fiks = args.includes('--fix');
    const mapper = args.filter((a) => a !== '--fix');
    if (mapper.length === 0) {
        console.error('Bruk: node check-css-fokusring.ts [--fix] <css-mappe...>');
        return 2;
    }

    const alle: Brudd[] = [];
    for (const mappe of mapper) {
        for (const sti of cssFiler(mappe)) {
            const kilde = readFileSync(sti, 'utf8');
            const root = postcss.parse(kilde, { from: sti });
            const brudd = sjekk(root, relative(process.cwd(), sti), fiks);
            if (fiks) {
                const ut = root.toString();
                if (ut !== kilde) writeFileSync(sti, ut);
            }
            alle.push(...brudd);
        }
    }

    for (const b of alle) console.error(`${b.fil}:${b.linje}  ${MELDING[b.regel]}\n    ${b.verdi}`);
    if (alle.length > 0) {
        console.error(`\n${alle.length} brudd på fokusringen. Se scripts/check-css-fokusring.ts.`);
        return 1;
    }
    return 0;
}

if (import.meta.main) {
    // exitCode, ikke exit(): exit() kutter stderr når utskriften er lang.
    process.exitCode = main(process.argv.slice(2));
}
