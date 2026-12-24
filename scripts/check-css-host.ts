#!/usr/bin/env node

/* Sjekker at selektorer med :root også har :host.
 *
 * :root treffer ingenting inne i en shadow root. Apper som legger seg i en shadow root,
 * laster Indeks-CSS-en der, og da må variablene settes på :host for å arves ned.
 * Tokens-pakka gjør det samme.
 *
 * Bruk: node ../scripts/check-css-host.ts <css-mappe...>
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import postcss, { type Root } from 'postcss';

export type Brudd = { fil: string; linje: number; selektor: string };

export function sjekk(root: Root, fil: string): Brudd[] {
    const brudd: Brudd[] = [];
    root.walkRules((rule) => {
        if (rule.selector.includes(':root') && !rule.selector.includes(':host')) {
            brudd.push({ fil, linje: rule.source?.start?.line ?? 0, selektor: rule.selector });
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

function main(mapper: string[]): number {
    if (mapper.length === 0) {
        console.error('Bruk: node check-css-host.ts <css-mappe...>');
        return 2;
    }

    const alle = mapper.flatMap((mappe) =>
        cssFiler(mappe)
            .map((sti) => sjekk(postcss.parse(readFileSync(sti, 'utf8'), { from: sti }), relative(process.cwd(), sti)))
            .flat()
    );

    for (const b of alle) console.error(`${b.fil}:${b.linje}  ${b.selektor} mangler :host`);
    if (alle.length > 0) {
        console.error(
            `\n${alle.length} selektorer med :root uten :host. Se scripts/${basename(import.meta.filename)}.`
        );
        return 1;
    }
    return 0;
}

if (import.meta.main) {
    // exitCode, ikke exit(): exit() kutter stderr når utskriften er lang.
    process.exitCode = main(process.argv.slice(2));
}
