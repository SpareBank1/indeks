#!/usr/bin/env node

/* Sjekker at linjehøyder som har et token, bruker tokenet.
 *
 * Feiler på `line-height: 1.2` eller `120%`, som skal være var(--ix-line-height-short),
 * og `line-height: 1.5` eller `150%`, som skal være var(--ix-line-height-long). Andre
 * verdier, som 1.375rem på sm i Button, Chip og Tag og 1.3 i ProgressBar, står med vilje
 * og har en kommentar som forklarer dem.
 *
 * reset.css sjekkes ikke. Den normaliserer nettleseren og skal virke uten tokens.
 *
 * --fix bytter tallene med tokenet. Labels i komponenter bruker --ix-line-height-component,
 * men det må vurderes for hånd, så --fix velger alltid short eller long.
 *
 * Bruk: node ../scripts/check-css-linjehoyde.ts [--fix] <css-mappe...>
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import postcss, { type Root } from 'postcss';

export type Brudd = { fil: string; linje: number; verdi: string; token: string };

const TOKENS: Record<string, string> = {
    '1.2': 'var(--ix-line-height-short)',
    '120%': 'var(--ix-line-height-short)',
    '1.5': 'var(--ix-line-height-long)',
    '150%': 'var(--ix-line-height-long)',
};

/** Finner brudd i én fil. Med fiks = true byttes tallene, og ingen brudd returneres. */
export function sjekk(root: Root, fil: string, fiks = false): Brudd[] {
    const brudd: Brudd[] = [];
    root.walkDecls('line-height', (decl) => {
        const token = TOKENS[decl.value.trim()];
        if (!token) return;
        if (fiks) decl.value = token;
        else brudd.push({ fil, linje: decl.source?.start?.line ?? 0, verdi: decl.value, token });
    });
    return brudd;
}

function cssFiler(mappe: string): string[] {
    return readdirSync(mappe).flatMap((navn) => {
        const sti = join(mappe, navn);
        if (statSync(sti).isDirectory()) return cssFiler(sti);
        return navn.endsWith('.css') && navn !== 'reset.css' ? [sti] : [];
    });
}

function main(args: string[]): number {
    const fiks = args.includes('--fix');
    const mapper = args.filter((a) => a !== '--fix');
    if (mapper.length === 0) {
        console.error('Bruk: node check-css-linjehoyde.ts [--fix] <css-mappe...>');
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

    for (const b of alle) console.error(`${b.fil}:${b.linje}  line-height: ${b.verdi} skal være ${b.token}`);
    if (alle.length > 0) {
        console.error(`\n${alle.length} linjehøyder uten token. Se scripts/${basename(import.meta.filename)}.`);
        return 1;
    }
    return 0;
}

if (import.meta.main) {
    // exitCode, ikke exit(): exit() kutter stderr når utskriften er lang.
    process.exitCode = main(process.argv.slice(2));
}
